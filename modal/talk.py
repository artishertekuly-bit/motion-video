# Modal GPU: фото + дауыс → ерні қозғалатын видео (SadTalker).
# Дауыс үнсіз жерлерден ~CHUNK секундтық бөліктерге бөлінеді, бөліктер бірнеше видеокартада қатар жасалады,
# сосын біріктіріледі. Бөлік ұзындығы 0,04 с-қа (25 к/с бір кадр) еселі — ерін синхроны жылжымайды.
#   python -m modal run modal/talk.py --image public/sabak/teacher.jpg --audio public/sabak/t01.mp3 --out ../../materials/sabak/test/teacher-t01.mp4
import modal

R = "https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc"
FX = "https://github.com/xinntao/facexlib/releases/download"
GPU = "L4"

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
    # Бетті анықтағыш бүкіл суретті 2 есе үлкейтпесін (уақыттың көбі сонда кететін)
    .run_commands("grep -n 'upscale' /st/src/utils/face_enhancer.py; sed -i 's/upscale=2/upscale=1/g' /st/src/utils/face_enhancer.py")
)

app = modal.App("sabak-talk", image=image)


@app.function(gpu=GPU, timeout=3600)
def talk(img: bytes, wav: bytes, size: str = "512", enhancer: bool = True, still: bool = True, batch: int = 8) -> bytes:
    import glob, os, subprocess, time

    t0 = time.time()
    open("/tmp/in.jpg", "wb").write(img)
    open("/tmp/in.wav", "wb").write(wav)
    args = ["python", "inference.py", "--driven_audio", "/tmp/in.wav", "--source_image", "/tmp/in.jpg",
            "--result_dir", "/tmp/out", "--size", size, "--preprocess", "full", "--batch_size", str(batch)]
    if still:
        args.append("--still")
    if enhancer:
        args += ["--enhancer", "gfpgan"]
    subprocess.run(args, check=True, cwd="/st")
    src = max([m for m in glob.glob("/tmp/out/**/*.mp4", recursive=True) if "##" not in m], key=os.path.getmtime)
    subprocess.run(
        f"ffmpeg -v error -y -i '{src}' -an -vf 'scale=trunc(iw/2)*2:trunc(ih/2)*2' -r 25 -c:v libx264 -crf 15 -pix_fmt yuv420p /tmp/res.mp4",
        shell=True, check=True,
    )
    print(f"chunk generate seconds: {time.time() - t0:.0f}", flush=True)
    return open("/tmp/res.mp4", "rb").read()


@app.function(cpu=8, memory=4096, timeout=3600)
def key(mp4: bytes, color: str = "0x327ED2", w: int = 600, h: int = 800, bitrate: str = "700k") -> bytes:
    """Көк фонды мөлдір етеді → VP9 + alpha WebM (Remotion OffthreadVideo transparent)."""
    import subprocess

    open("/tmp/k.mp4", "wb").write(mp4)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", "/tmp/k.mp4", "-an", "-vf",
         f"scale={w}:{h}:flags=lanczos,chromakey={color}:0.13:0.06,despill=type=blue",
         "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", bitrate, "-maxrate", bitrate, "-bufsize", "2M", "-auto-alt-ref", "0",
         "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-threads", "8", "/tmp/k.webm"],
        check=True,
    )
    return open("/tmp/k.webm", "rb").read()


@app.local_entrypoint()
def rekey(src: str, webm: str, bitrate: str = "700k"):
    """Дайын mp4-тен WebM-ді қайта жасау: python -m modal run modal/talk.py::rekey --src ... --webm ..."""
    open(webm, "wb").write(key.remote(open(src, "rb").read(), bitrate=bitrate))
    print("saved", webm)


def split_wav(path: str, chunk: float):
    """16 кГц моно wav-ты үнсіз жерлерден бөледі; әр бөлік 640 үлгіге (0,04 с) еселі."""
    import array, wave

    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        data = array.array("h", w.readframes(w.getnframes()))
    F = 640  # бір кадр = 0,04 с
    nfr = len(data) // F
    energy = [sum(abs(x) for x in data[i * F:(i + 1) * F]) for i in range(nfr)]
    cuts, start = [0], 0
    per = int(chunk * 25)
    while nfr - start > per * 1.3:
        lo, hi = start + int(per * 0.7), start + per
        best = min(range(lo, hi), key=lambda i: energy[i])
        cuts.append(best)
        start = best
    cuts.append(nfr)
    parts = []
    for a, b in zip(cuts, cuts[1:]):
        import io

        buf = io.BytesIO()
        with wave.open(buf, "wb") as o:
            o.setnchannels(1)
            o.setsampwidth(2)
            o.setframerate(sr)
            o.writeframes(data[a * F:b * F].tobytes())
        parts.append(buf.getvalue())
    return parts, cuts


@app.local_entrypoint()
def main(image: str, audio: str, out: str, chunk: float = 8.0, size: str = "512", enhancer: bool = True,
         still: bool = True, batch: int = 8, webm: str = ""):
    import os, subprocess, tempfile, time

    t0 = time.time()
    tmp = tempfile.mkdtemp()
    wav = os.path.join(tmp, "in.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", audio, "-ar", "16000", "-ac", "1", wav], check=True)
    parts, cuts = split_wav(wav, chunk)
    print(f"{len(parts)} chunks, cut frames: {cuts}", flush=True)
    img = open(image, "rb").read()
    results = list(talk.starmap([(img, p, size, enhancer, still, batch) for p in parts]))
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        for i, r in enumerate(results):
            p = os.path.join(tmp, f"c{i:03d}.mp4")
            open(p, "wb").write(r)
            f.write(f"file '{p}'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)
    print(f"saved {out}  total wall seconds: {time.time() - t0:.0f}", flush=True)
    if webm:
        open(webm, "wb").write(key.remote(open(out, "rb").read()))
        print(f"saved {webm}  total wall seconds: {time.time() - t0:.0f}", flush=True)
