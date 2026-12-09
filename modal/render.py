"""Remotion композициясын Modal-да параллель рендерлеу (мұғалім/lip-sync жоқ — тек слайд + дауыс).

  python -m modal run modal/render.py --comp Inf09Sec --pub public/inf09_sec --out ../../final/inf09-sec-v1.mp4 [--workers 10]

1) Бір контейнерде `remotion bundle` (bundle Volume-ға жазылады).
2) Кадрлар N бөлікке бөлінеді → әр бөлік өз контейнерінде `remotion render --muted` (h264).
3) Бөліктер ffmpeg concat (-c copy) + voice.mp3 қосылады → MP4 жергілікті дискке түседі.
Барлық функциялар `modal run` біткенде өшеді (app ephemeral) — бос контейнер қалмайды.
"""
import os
import subprocess
from pathlib import Path

import modal

HERE = Path(__file__).resolve().parent.parent  # work/video
NODE_IMG = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("curl", "ca-certificates", "ffmpeg", "fonts-noto-core",
                 "libnss3", "libdbus-1-3", "libatk1.0-0", "libgbm-dev", "libasound2", "libxrandr2",
                 "libxkbcommon-dev", "libxfixes3", "libxcomposite1", "libxdamage1", "libatk-bridge2.0-0",
                 "libpango-1.0-0", "libcairo2", "libcups2")
    .run_commands("curl -fsSL https://deb.nodesource.com/setup_22.x | bash -", "apt-get install -y nodejs")
    .add_local_file(HERE / "package.json", "/app/package.json", copy=True)
    .add_local_file(HERE / "package-lock.json", "/app/package-lock.json", copy=True)
    .run_commands("cd /app && npm ci --no-audit --no-fund", "cd /app && npx remotion browser ensure")
    .add_local_file(HERE / "remotion.config.ts", "/app/remotion.config.ts")
    .add_local_file(HERE / "tsconfig.json", "/app/tsconfig.json")
    .add_local_dir(HERE / "src", "/app/src")
)
app = modal.App("lesson-render")
vol = modal.Volume.from_name("lesson-render", create_if_missing=True)


def _pub_image(pub: str):
    # тек осы сабақтың public папкасы (басқа сабақтардың үлкен файлдары жүктелмейді)
    # + басқа композициялар import ететін JSON-дар (Root.tsx бәрін жинайды), бірақ олардың медиасы емес
    rel = Path(pub).as_posix().split("public/", 1)[1]
    return NODE_IMG.add_local_dir(
        HERE / "public", "/app/public", ignore=lambda p: Path(p).suffix not in ("", ".json")
    ).add_local_dir(HERE / pub, f"/app/public/{rel}")


PUB = os.environ.get("LESSON_PUB", "public/inf09_sec")
IMG = _pub_image(PUB)


def sh(cmd: str):
    print("$", cmd, flush=True)
    subprocess.run(cmd, shell=True, check=True, cwd="/app")


@app.function(image=IMG, volumes={"/vol": vol}, cpu=4, memory=8192, timeout=1800)
def bundle(job: str) -> None:
    sh(f"npx remotion bundle --out-dir /vol/{job}/build")
    vol.commit()


@app.function(image=IMG, volumes={"/vol": vol}, cpu=8, memory=16384, timeout=3600)
def render_part(job: str, comp: str, i: int, a: int, b: int) -> str:
    vol.reload()
    out = f"/vol/{job}/part{i:03d}.mp4"
    sh(f"npx remotion render /vol/{job}/build {comp} {out} --frames={a}-{b} --muted --codec=h264 --crf=18 --concurrency=8 --log=warn")
    vol.commit()
    return out


@app.function(image=IMG, volumes={"/vol": vol}, cpu=4, memory=4096, timeout=1800)
def join(job: str, parts: list[str], voice_rel: str) -> bytes:
    vol.reload()
    lst = f"/vol/{job}/list.txt"
    Path(lst).write_text("".join(f"file '{p}'\n" for p in parts))
    sh(f"ffmpeg -v error -y -f concat -safe 0 -i {lst} -i /app/{voice_rel} -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart /vol/{job}/final.mp4")
    data = Path(f"/vol/{job}/final.mp4").read_bytes()
    sh(f"rm -rf /vol/{job}")
    vol.commit()
    return data


@app.local_entrypoint()
def main(comp: str = "Inf09Sec", pub: str = PUB, out: str = "", workers: int = 10, frames: int = 0):
    import json, math, time

    tl = json.loads((HERE / pub / "timeline.json").read_text(encoding="utf-8"))
    assert not tl.get("draft"), "timeline.json is a draft — run prep-lesson.mjs (TTS) first"
    job = f"{comp}-{int(time.time())}"
    total = math.ceil(tl["duration"] * 25)
    bundle.remote(job)
    if frames:
        total = min(total, frames)
    n = max(1, min(workers, total // 250))
    step = -(-total // n)
    ranges = [(i, i * step, min(total, (i + 1) * step) - 1) for i in range(n)]
    print(f"{comp}: {total} frames → {n} containers × ~{step}", flush=True)
    parts = list(render_part.starmap([(job, comp, i, a, b) for i, a, b in ranges]))
    data = join.remote(job, sorted(parts), f"{Path(pub).as_posix()}/voice.mp3")
    dst = Path(out or f"{comp}.mp4").resolve()
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(data)
    print(f"✓ {dst} ({len(data) / 1e6:.1f} MB)")
