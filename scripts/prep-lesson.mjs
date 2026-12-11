#!/usr/bin/env node
// Видео-сабақ: lesson.json → әр слайдқа дауыс (ElevenLabs) → voice.mp3 + timeline.json.
// slide.pauseAfter (сек) — дикторлық мәтіннен кейін қосымша үнсіздік (тест үшін ойлану уақыты).
// Әр слайдтың аудиосы мәтін хэші бойынша кэштеледі: мәтін өзгермесе — қайта синтезделмейді (кредит кетпейді).
//   node scripts/prep-lesson.mjs public/inf09_sec --dry     # тегін: payload + таңба саны, API шақырылмайды
//   node scripts/prep-lesson.mjs public/inf09_sec --draft   # тегін: болжамды timeline (превью кадрлар үшін), voice жоқ
//   node scripts/prep-lesson.mjs public/inf09_sec           # ақылы: синтез (тек жаңа/өзгерген слайдтар)
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = resolve(process.argv[2]);
const DRY = process.argv.includes("--dry");
const DRAFT = process.argv.includes("--draft");
const lesson = JSON.parse(readFileSync(join(PUB, "lesson.json"), "utf8"));
const id = lesson.id ?? basename(PUB);
const CACHE = resolve(ROOT, "..", "..", "materials", "lessons", id, "tts");
mkdirSync(CACHE, { recursive: true });

const { voice, model = "eleven_v4", settings = { stability: 0.5, similarity_boost: 0.8 } } = lesson.tts;
const LEAD = 0.5, GAP = 0.8, TAIL = 1.5;

const hashOf = (text) =>
  createHash("sha1").update(JSON.stringify({ text, voice, model, settings })).digest("hex").slice(0, 10);

const segs = lesson.slides.map((s, i) => ({
  id: `s${String(i + 1).padStart(2, "0")}-${hashOf(s.text)}`,
  voice,
  model,
  text: s.text,
  settings,
  ...(i > 0 ? { prev: lesson.slides[i - 1].text } : {}),
  ...(i < lesson.slides.length - 1 ? { next: lesson.slides[i + 1].text } : {}),
}));
const chars = segs.reduce((n, s) => n + [...s.text].length, 0);
const todo = segs.filter((s) => !existsSync(join(CACHE, `${s.id}.mp3`)));
const todoChars = todo.reduce((n, s) => n + [...s.text].length, 0);
writeFileSync(join(CACHE, "payload.json"), JSON.stringify(segs, null, 2));
console.log(`voice=${voice} model=${model} slides=${segs.length} chars=${chars} toSynthesize=${todo.length} (${todoChars} chars)`);
console.log(`payload → ${join(CACHE, "payload.json")}`);
if (DRY) process.exit(0);

const words = [];
const slides = [];
const writeTimeline = (duration, draft) =>
  writeFileSync(join(PUB, "timeline.json"), JSON.stringify({ draft, duration: +duration.toFixed(3), slides, words }, null, 1));

if (DRAFT) {
  // Болжам: ~14 таңба/с, сөз ұзындығы таңба санына пропорционал
  let t = LEAD;
  lesson.slides.forEach((s, i) => {
    const toks = s.text.split(/\s+/).filter(Boolean);
    const st = t;
    for (const w of toks) {
      const d = Math.max(0.18, [...w].length / 14) + (/[.!?,:;—]$/.test(w) ? 0.25 : 0);
      words.push({ word: w, start: +t.toFixed(3), end: +(t + d * 0.9).toFixed(3), slide: i });
      t += d;
    }
    slides.push({ start: +(i === 0 ? 0 : st - GAP / 2).toFixed(3), speechStart: +st.toFixed(3), speechEnd: +t.toFixed(3) });
    t += (i < lesson.slides.length - 1 ? GAP : TAIL) + (s.pauseAfter ?? 0);
  });
  writeTimeline(t, true);
  console.log(`draft timeline: ${t.toFixed(1)} s (estimated)`);
  process.exit(0);
}

if (todo.length) {
  writeFileSync(join(CACHE, "todo.json"), JSON.stringify(todo, null, 2));
  execFileSync("node", [join(ROOT, "scripts", "tts.mjs"), join(CACHE, "todo.json"), CACHE], { stdio: "inherit" });
}

const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim());
const sil = (name, sec) => {
  const f = join(CACHE, `${name}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(sec), "-c:a", "pcm_s16le", f]);
  return f;
};
const parts = [sil("lead", LEAD)];
let t = LEAD;
segs.forEach((s, i) => {
  const wav = join(CACHE, `${s.id}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(CACHE, `${s.id}.mp3`), "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", wav]);
  const d = dur(wav);
  const ws = JSON.parse(readFileSync(join(CACHE, `${s.id}.words.json`), "utf8"));
  slides.push({ start: +(i === 0 ? 0 : t - GAP / 2).toFixed(3), speechStart: +t.toFixed(3), speechEnd: +(t + d).toFixed(3), audio: +d.toFixed(3) });
  for (const w of ws) words.push({ word: w.word, start: +(t + w.start).toFixed(3), end: +(t + w.end).toFixed(3), slide: i });
  parts.push(wav);
  t += d;
  const g = (i < segs.length - 1 ? GAP : TAIL) + (lesson.slides[i].pauseAfter ?? 0);
  parts.push(sil(`gap${i}`, g));
  t += g;
});
const list = join(CACHE, "concat.txt");
writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
const out = join(PUB, "voice.mp3");
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c:a", "libmp3lame", "-b:a", "160k", out]);
const total = dur(out);
writeTimeline(total, false);
console.log(`✓ ${id}: ${total.toFixed(1)} s, ${words.length} words → ${out}`);
slides.forEach((s, i) => console.log(`  slide ${i + 1}: ${s.speechStart}–${s.speechEnd} (${s.audio} s)`));
