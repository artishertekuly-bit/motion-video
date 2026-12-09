#!/usr/bin/env node
// Cue тексеруші: әр слайдтағы *cue / *Cue өрістері сол слайдтың дикторлық мәтінінде (және бар болса,
// timeline.json сөздерінде) табыла ма. Сонымен қатар imgs/ ішіндегі бар суреттерді assets.json-ға жазады.
//   node scripts/check-cues.mjs public/inf09_sec      → соңғы жол: badCues=N
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const PUB = resolve(process.argv[2]);
const lesson = JSON.parse(readFileSync(join(PUB, "lesson.json"), "utf8"));
const tl = existsSync(join(PUB, "timeline.json")) ? JSON.parse(readFileSync(join(PUB, "timeline.json"), "utf8")) : null;
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");

const cuesOf = (obj, path = "") => {
  const out = [];
  if (Array.isArray(obj)) obj.forEach((v, i) => out.push(...cuesOf(v, `${path}[${i}]`)));
  else if (obj && typeof obj === "object")
    for (const [k, v] of Object.entries(obj)) {
      if (/(^cue$|Cue$)/.test(k) && typeof v === "string") out.push({ path: `${path}.${k}`, cue: v });
      else out.push(...cuesOf(v, `${path}.${k}`));
    }
  return out;
};
const find = (tokens, cue) => {
  const [w, n = "1"] = cue.split("#");
  let k = Number(n);
  const target = norm(w);
  for (let i = 0; i < tokens.length; i++) if (norm(tokens[i]).startsWith(target) && --k === 0) return i;
  return -1;
};

let bad = 0, total = 0;
lesson.slides.forEach((s, si) => {
  const textTokens = s.text.split(/\s+/).filter(Boolean);
  const tlWords = tl ? tl.words.filter((w) => w.slide === si) : null;
  for (const c of cuesOf(s)) {
    total++;
    const iText = find(textTokens, c.cue);
    const iTl = tlWords ? find(tlWords.map((w) => w.word), c.cue) : 0;
    if (iText < 0 || iTl < 0) {
      bad++;
      console.log(`✗ slide ${si + 1} ${c.path} = "${c.cue}" ${iText < 0 ? "(not in narration)" : "(not in timeline words)"}`);
    } else if (tlWords) {
      console.log(`  slide ${si + 1} ${c.path.padEnd(22)} "${c.cue}" @ ${tlWords[iTl].start.toFixed(2)} s`);
    }
  }
  if (tl && !tl.slides[si]) { bad++; console.log(`✗ slide ${si + 1}: no timeline entry`); }
});

// imgs/ ішіндегі суреттер (жоқ болса — SVG иконкаға қайтады)
const imgDir = join(PUB, "imgs");
const imgs = existsSync(imgDir) ? readdirSync(imgDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => `imgs/${f}`) : [];
writeFileSync(join(PUB, "assets.json"), JSON.stringify({ imgs }, null, 1));

console.log(`cues=${total} timeline=${tl ? (tl.draft ? "draft" : "real") : "none"} imgs=${imgs.length}`);
console.log(`badCues=${bad}`);
process.exit(bad ? 1 : 0);
