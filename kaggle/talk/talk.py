# Kaggle GPU: фото + дауыс → ерні қозғалатын видео (SadTalker).
# Кіріс: жеке датасет arturshertekov/sabak-inputs (teacher.jpg + *.mp3). Нәтиже: /kaggle/working/<аты>.mp4
import glob, os, subprocess, sys, time

SIZE = "512"
ENHANCER = True
STILL = True
ONLY = os.environ.get("ONLY", "")  # бос — барлық mp3


def sh(c, cwd=None):
    print("$", c, flush=True)
    subprocess.run(c, shell=True, check=True, cwd=cwd)


t0 = time.time()
img = glob.glob("/kaggle/input/**/teacher.jpg", recursive=True)[0]
auds = sorted(glob.glob("/kaggle/input/**/*.mp3", recursive=True))
print("img", img, "auds", auds, flush=True)
sh("nvidia-smi --query-gpu=name,memory.total --format=csv || true")
sh("python -c 'import torch,numpy,sys;print(sys.version, torch.__version__, torch.cuda.is_available(), numpy.__version__)'")

ST = "/tmp/st"
sh(f"git clone --depth 1 https://github.com/OpenTalker/SadTalker.git {ST}")
sh(
    "pip install -q face_alignment==1.3.5 imageio imageio-ffmpeg 'librosa>=0.10' resampy pydub "
    "kornia==0.6.8 yacs==0.1.8 scikit-image facexlib==0.3.0 basicsr==1.4.2 gfpgan safetensors av"
)
# Жаңа кітапханаларға арналған түзетулер
sh(
    "f=$(python -c 'import basicsr,os;print(os.path.dirname(basicsr.__file__))')/data/degradations.py; "
    "sed -i 's/torchvision.transforms.functional_tensor/torchvision.transforms.functional/' $f"
)
sh(
    "sed -i 's/librosa.filters.mel(hp.sample_rate, hp.n_fft/librosa.filters.mel(sr=hp.sample_rate, n_fft=hp.n_fft/' src/utils/audio.py",
    cwd=ST,
)
sh(
    "sed -i 's/np.array(\\[w0, h0, s, t\\[0\\], t\\[1\\]\\])/np.array([w0, h0, s, float(t[0]), float(t[1])])/' src/face3d/util/preprocess.py",
    cwd=ST,
)

R = "https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc"
os.makedirs(f"{ST}/checkpoints", exist_ok=True)
os.makedirs(f"{ST}/gfpgan/weights", exist_ok=True)
for f in ["mapping_00109-model.pth.tar", "mapping_00229-model.pth.tar", f"SadTalker_V0.0.2_{SIZE}.safetensors"]:
    sh(f"wget -q -O checkpoints/{f} {R}/{f}", cwd=ST)
for url in [
    "https://github.com/xinntao/facexlib/releases/download/v0.1.0/alignment_WFLW_4HG.pth",
    "https://github.com/xinntao/facexlib/releases/download/v0.1.0/detection_Resnet50_Final.pth",
    "https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth",
    "https://github.com/xinntao/facexlib/releases/download/v0.2.2/parsing_parsenet.pth",
]:
    sh(f"wget -q -O gfpgan/weights/{url.rsplit('/', 1)[1]} {url}", cwd=ST)
print("setup seconds", round(time.time() - t0), flush=True)

# numpy-дің ескі атаулары (np.float т.б.) — SadTalker ішінде қолданылады
SHIM = "import numpy as np; [setattr(np, k, v) for k, v in dict(float=float, int=int, complex=complex, bool=bool, object=object).items() if not hasattr(np, k)]"
for a in auds:
    name = os.path.splitext(os.path.basename(a))[0]
    if ONLY and name != ONLY:
        continue
    t1 = time.time()
    sh(f"ffmpeg -v error -y -i {a} -ar 16000 -ac 1 /tmp/{name}.wav")
    args = ["--driven_audio", f"/tmp/{name}.wav", "--source_image", img, "--result_dir", f"/tmp/out_{name}",
            "--size", SIZE, "--preprocess", "full"]
    if STILL:
        args.append("--still")
    if ENHANCER:
        args += ["--enhancer", "gfpgan"]
    code = f"{SHIM}; import runpy, sys; sys.argv={['inference.py'] + args!r}; runpy.run_path('inference.py', run_name='__main__')"
    subprocess.run([sys.executable, "-c", code], check=True, cwd=ST)
    mp4s = [m for m in glob.glob(f"/tmp/out_{name}/**/*.mp4", recursive=True) if "##" not in m]
    src = max(mp4s, key=os.path.getmtime)
    sh(f"ffmpeg -v error -y -i '{src}' -an -c:v libx264 -crf 15 -pix_fmt yuv420p /kaggle/working/teacher-{name}.mp4")
    print(f"{name}: {round(time.time() - t1)} s", flush=True)

print("total seconds", round(time.time() - t0), flush=True)
