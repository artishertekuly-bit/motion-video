#!/usr/bin/env node
// Сабақ видеосы: lesson.json → әр слайдқа дауыс (ElevenLabs, Lily) → бір voice.mp3 + timeline.json
//   node scripts/prep-sabak.mjs t09
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const PUB = join(ROOT, "public", "sabak", id);
const lesson = JSON.parse(readFileSync(join(PUB, "lesson.json"), "utf8"));
const TTS = resolve(ROOT, "..", "..", "materials", "sabak", id, "tts");
mkdirSync(TTS, { recursive: true });

const VOICE = "pFZP5JQG7iQjIQuC4Bku"; // Lily
const LEAD = 0.4; // басындағы үнсіздік
const GAP = 0.7; // слайдтар арасындағы үзіліс
const TAIL = 1.2;

const segs = lesson.slides.map((s, i) => ({
  id: `s${i}`,
  voice: VOICE,
  text: s.text,
  settings: { stability: 0.5, similarity_boost: 0.8 },
  ...(i > 0 ? { prev: lesson.slides[i - 1].text } : {}),
  ...(i < lesson.slides.length - 1 ? { next: lesson.slides[i + 1].text } : {}),
}));
writeFileSync(join(TTS, "segments.json"), JSON.stringify(segs, null, 2));
execFileSync("node", [join(ROOT, "scripts", "tts.mjs"), join(TTS, "segments.json"), TTS], { stdio: "inherit" });

const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim());

// Біріктіру: 44.1 кГц моно wav-тар + үнсіздік
const parts = [];
const sil = (name, sec) => {
  const f = join(TTS, `${name}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(sec), "-c:a", "pcm_s16le", f]);
  return f;
};
const slides = [];
const words = [];
let t = LEAD;
parts.push(sil("lead", LEAD));
segs.forEach((s, i) => {
  const mp3 = join(TTS, `${s.id}.mp3`);
  const wav = join(TTS, `${s.id}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", wav]);
  const d = dur(wav);
  const ws = JSON.parse(readFileSync(join(TTS, `${s.id}.words.json`), "utf8"));
  slides.push({ start: +(t - (i === 0 ? LEAD : GAP / 2)).toFixed(3), speechStart: +t.toFixed(3), speechEnd: +(t + d).toFixed(3) });
  for (const w of ws) words.push({ word: w.word, start: +(t + w.start).toFixed(3), end: +(t + w.end).toFixed(3), slide: i });
  parts.push(wav);
  t += d;
  const g = i < segs.length - 1 ? GAP : TAIL;
  parts.push(sil(`gap${i}`, g));
  t += g;
});
slides[0].start = 0;
const list = join(TTS, "concat.txt");
writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
const out = join(PUB, "voice.mp3");
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c:a", "libmp3lame", "-b:a", "160k", out]);
const total = dur(out);
writeFileSync(join(PUB, "timeline.json"), JSON.stringify({ duration: +total.toFixed(3), slides, words }, null, 1));
console.log(`✓ ${id}: ${total.toFixed(1)} s, ${words.length} words → ${out}`);
slides.forEach((s, i) => console.log(`  slide ${i}: ${s.speechStart}–${s.speechEnd}`));
