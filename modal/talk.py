# Modal GPU: фото + дауыс → ерні қозғалатын видео (SadTalker).
#   python -m modal run modal/talk.py --image public/sabak/teacher.jpg --audio public/sabak/t01.mp3 --out ../../materials/sabak/test/teacher-t01.mp4
import modal

R = "https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc"
FX = "https://github.com/xinntao/facexlib/releases/download"

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("git", "ffmpeg", "wget", "libgl1", "libglib2.0-0")
    .pip_install(
        "torch==2.0.1",
        "torchvision==0.15.2",
        "torchaudio==2.0.2",
        extra_index_url="https://download.pytorch.org/whl/cu118",
    )
    .pip_install(
        "numpy==1.23.5", "scipy==1.10.1", "numba==0.57.1", "llvmlite==0.40.1", "face_alignment==1.3.5",
        "imageio==2.31.6", "imageio-ffmpeg==0.4.9", "librosa==0.9.2", "resampy==0.4.2", "pydub==0.25.1",
        "kornia==0.6.8", "tqdm", "yacs==0.1.8", "pyyaml", "joblib", "scikit-image==0.21.0", "basicsr==1.4.2",
        "facexlib==0.3.0", "gfpgan==1.3.8", "av", "safetensors", "opencv-python-headless<4.9",
    )
    .run_commands(
        "pip install numpy==1.23.5",
        "git clone --depth 1 https://github.com/OpenTalker/SadTalker.git /st",
        "mkdir -p /st/checkpoints /st/gfpgan/weights",
        f"cd /st/checkpoints && for f in mapping_00109-model.pth.tar mapping_00229-model.pth.tar SadTalker_V0.0.2_256.safetensors SadTalker_V0.0.2_512.safetensors; do wget -q -O $f {R}/$f; done",
        f"cd /st/gfpgan/weights && wget -q {FX}/v0.1.0/alignment_WFLW_4HG.pth && wget -q {FX}/v0.1.0/detection_Resnet50_Final.pth "
        "&& wget -q https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth "
        f"&& wget -q {FX}/v0.2.2/parsing_parsenet.pth",
    )
)

app = modal.App("sabak-talk", image=image)


@app.function(gpu="T4", timeout=3600)
def talk(img: bytes, aud: bytes, size: str = "512", enhancer: bool = True, still: bool = True) -> bytes:
    import glob, os, subprocess, time

    t0 = time.time()
    open("/tmp/in.jpg", "wb").write(img)
    open("/tmp/in.mp3", "wb").write(aud)
    subprocess.run("ffmpeg -v error -y -i /tmp/in.mp3 -ar 16000 -ac 1 /tmp/in.wav", shell=True, check=True)
    args = ["python", "inference.py", "--driven_audio", "/tmp/in.wav", "--source_image", "/tmp/in.jpg",
            "--result_dir", "/tmp/out", "--size", size, "--preprocess", "full"]
    if still:
        args.append("--still")
    if enhancer:
        args += ["--enhancer", "gfpgan"]
    subprocess.run(args, check=True, cwd="/st")
    src = max([m for m in glob.glob("/tmp/out/**/*.mp4", recursive=True) if "##" not in m], key=os.path.getmtime)
    subprocess.run(f"ffmpeg -v error -y -i '{src}' -an -c:v libx264 -crf 15 -pix_fmt yuv420p /tmp/res.mp4", shell=True, check=True)
    print(f"generate seconds: {time.time() - t0:.0f}", flush=True)
    return open("/tmp/res.mp4", "rb").read()


@app.local_entrypoint()
def main(image: str, audio: str, out: str, size: str = "512", enhancer: bool = True, still: bool = True):
    data = talk.remote(open(image, "rb").read(), open(audio, "rb").read(), size, enhancer, still)
    open(out, "wb").write(data)
    print("saved", out, len(data))
