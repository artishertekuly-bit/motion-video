// РњТ±Т“Р°Р»С–РјРЅС–ТЈ СЃР°Р±Р°Т›-РїСЂРµР·РµРЅС‚Р°С†РёСЏСЃС‹: Р°Т› СЃР»Р°Р№Рґ, 4 РЅУ©РјС–СЂР»С– РєР°СЂС‚РѕС‡РєР°, РѕТЈ Р¶Р°Т› С‚У©РјРµРЅРґРµ СЃУ©Р№Р»РµР№С‚С–РЅ РјТ±Т“Р°Р»С–Рј,
// Р°СЃС‚С‹РЅРґР° Т›Р°Р·Р°Т›С€Р° СЃСѓР±С‚РёС‚СЂ (Р°Р№С‚С‹Р»С‹Рї Р¶Р°С‚Т›Р°РЅ СЃУ©Р· РєУ©РєРїРµРЅ). РўРµСЃС‚: 9-С‚Р°Т›С‹СЂС‹РїС‚С‹ТЈ РєС–СЂС–СЃРїРµСЃС–, ~15 СЃ.
import { loadFont } from "@remotion/google-fonts/Inter";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import words from "../../../public/sabak/t01.words.json";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["cyrillic", "cyrillic-ext", "latin"] });

const FPS = 30;
const AUDIO_END = 15.2;
const TOTAL = Math.ceil((AUDIO_END + 0.6) * FPS);
const BLUE = "#1A5FC8";
const INK = "#1D2433";
const TEACHER_VIDEO = false; // false вЂ” Р±Т±Р»С‚С‚Р°РЅ РІРёРґРµРѕ РєРµР»РіРµРЅС€Рµ С„РѕС‚Рѕ

type W = { word: string; start: number; end: number };
const W_ALL = (words as W[]).filter((w) => !/^[вЂ”вЂ“-]+$/.test(w.word));

// РЎУ©Р·РґРµСЂРґС– СЃСѓР±С‚РёС‚СЂ Р¶РѕР»РґР°СЂС‹РЅР° Р±У©Р»Сѓ: С‚С‹РЅС‹СЃ Р±РµР»РіС–СЃС–РЅРґРµ РЅРµРјРµСЃРµ 6 СЃУ©Р·РґРµ ТЇР·С–Р»РµРґС–
const chunks: W[][] = [];
{
  let cur: W[] = [];
  for (const w of W_ALL) {
    cur.push(w);
    if (/[.!?,]$/.test(w.word) || cur.length >= 6) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
}

const tOf = (re: RegExp) => W_ALL.find((w) => re.test(w.word))?.start ?? 99;
// РљР°СЂС‚РѕС‡РєР° Т›Р°Р№ СЃУ™С‚С‚Рµ В«Р±РµР»СЃРµРЅРґС–В» Р±РѕР»Р°РґС‹ (РґР°СѓС‹СЃРїРµРЅ СЃРёРЅС…СЂРѕРЅ)
const CARD_T = [tOf(/^С‚ТЇСЃС–Рј/i), tOf(/^РїР°Р№РґР°РЅС‹ТЈ/i), tOf(/^СЂРµРЅС‚Р°Р±РµР»СЊ/i), tOf(/^Р·Р°Р»Р°Р»СЃС‹Р·/i)];

const Icon: React.FC<{ i: number }> = ({ i }) => {
  const p = { fill: "none", stroke: BLUE, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0)
    return (
      <svg width="92" height="92" viewBox="0 0 64 64">
        <ellipse cx="26" cy="20" rx="16" ry="6" {...p} />
        <path d="M10 20v8c0 3.3 7.2 6 16 6s16-2.7 16-6v-8" {...p} />
        <path d="M10 28v8c0 3.3 7.2 6 16 6" {...p} />
        <circle cx="44" cy="42" r="13" {...p} />
        <path d="M44 35v14M40 38.5h6a2.5 2.5 0 010 5h-4a2.5 2.5 0 000 5h6" {...p} strokeWidth={3} />
      </svg>
    );
  if (i === 1)
    return (
      <svg width="92" height="92" viewBox="0 0 64 64">
        <path d="M32 8l24 11-24 11L8 19z" {...p} />
        <path d="M8 31l24 11 24-11" {...p} />
        <path d="M8 43l24 11 24-11" {...p} />
      </svg>
    );
  if (i === 2)
    return (
      <svg width="92" height="92" viewBox="0 0 64 64">
        <path d="M8 56h48" {...p} />
        <rect x="12" y="38" width="8" height="18" rx="1.5" {...p} />
        <rect x="28" y="28" width="8" height="28" rx="1.5" {...p} />
        <rect x="44" y="16" width="8" height="40" rx="1.5" {...p} />
        <path d="M10 26l14-12 10 6 18-14" {...p} />
        <path d="M44 6h8v8" {...p} />
      </svg>
    );
  return (
    <svg width="92" height="92" viewBox="0 0 64 64">
      <path d="M8 8v48h48" {...p} />
      <path d="M12 46L54 14" {...p} />
      <path d="M12 26c14 2 26 8 42 24" {...p} />
      <circle cx="33.5" cy="30" r="5" fill={BLUE} />
    </svg>
  );
};

const CARDS = ["РўТЇСЃС–Рј, С‚Р°Р±С‹СЃ\nР¶У™РЅРµ РїР°Р№РґР°", "Р–Р°Р»РїС‹, РѕРїРµСЂР°С†РёСЏР»С‹Т›\nР¶У™РЅРµ С‚Р°Р·Р° РїР°Р№РґР°", "Р РµРЅС‚Р°Р±РµР»СЊРґС–Р»С–Рє\nРєУ©СЂСЃРµС‚РєС–С€С‚РµСЂС–", "Р—Р°Р»Р°Р»СЃС‹Р·РґС‹Т›\nРЅТЇРєС‚РµСЃС–"];

const CARD_X0 = 80;
const CARD_GAP = 28;
const CARD_W = (1300 - CARD_X0 - CARD_GAP * 3) / 4;
const CARD_TOP = 330;
const CARD_H = 400;

const Slide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const titleIn = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 18 });
  const lineW = interpolate(frame, [8, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const active = CARD_T.reduce((a, ct, i) => (t >= ct - 0.15 ? i : a), -1);
  return (
    <AbsoluteFill style={{ background: "#FFFFFF", fontFamily, color: INK }}>
      <div
        style={{
          position: "absolute",
          left: CARD_X0,
          top: 70,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 20}px)`,
        }}
      >
        <div style={{ fontSize: 26, fontWeight: 600, color: BLUE, letterSpacing: 2 }}>9-РўРђТљР«Р Р«Рџ</div>
        <div style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.15, marginTop: 10, width: 1240 }}>
          РљУ™СЃС–РїРѕСЂС‹РЅРЅС‹ТЈ С‚Р°Р±С‹СЃС‹ Р¶У™РЅРµ Т›Р°СЂР¶С‹Р»С‹Т› РЅУ™С‚РёР¶РµР»РµСЂС–
        </div>
      </div>
      {/* РќУ©РјС–СЂР»РµСЂ СЃС‹Р·С‹Т“С‹ */}
      <div
        style={{
          position: "absolute",
          left: CARD_X0 + CARD_W / 2,
          top: CARD_TOP - 46,
          height: 3,
          width: (1300 - CARD_X0 - CARD_W / 2) * lineW,
          background: "#C9D3E3",
        }}
      />
      {CARDS.map((txt, i) => {
        const appear = spring({ frame: frame - 14 - i * 6, fps, config: { damping: 18, stiffness: 120 } });
        const isOn = i === active;
        const done = i < active;
        const hl = spring({ frame: frame - Math.round((CARD_T[i] - 0.15) * fps), fps, config: { damping: 200 }, durationInFrames: 10 });
        const on = isOn ? hl : 0;
        const x = CARD_X0 + i * (CARD_W + CARD_GAP);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x + CARD_W / 2 - 25,
                top: CARD_TOP - 71,
                width: 50,
                height: 50,
                borderRadius: 25,
                background: BLUE,
                color: "#fff",
                fontSize: 24,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${appear * (1 + on * 0.15)})`,
                boxShadow: on > 0 ? `0 0 0 ${8 * on}px rgba(26,95,200,0.18)` : undefined,
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                position: "absolute",
                left: x,
                top: CARD_TOP,
                width: CARD_W,
                height: CARD_H,
                boxSizing: "border-box",
                border: `3px solid ${BLUE}`,
                background: `rgba(26,95,200,${0.07 * on + (done ? 0.02 : 0)})`,
                padding: "70px 26px 0",
                opacity: appear,
                transform: `translateY(${(1 - appear) * 40}px) scale(${1 + on * 0.03})`,
                boxShadow: on > 0 ? `0 ${18 * on}px ${40 * on}px rgba(26,95,200,${0.18 * on})` : undefined,
              }}
            >
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Icon i={i} />
              </div>
              <div style={{ marginTop: 66, fontSize: 29, fontWeight: 600, lineHeight: 1.25, whiteSpace: "pre-line" }}>{txt}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const idx = chunks.findIndex((c, i) => t < (chunks[i + 1]?.[0].start ?? 999) - 0.05);
  const c = chunks[Math.max(0, idx)];
  if (!c || t < c[0].start - 0.2 || t > AUDIO_END + 0.3) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: 1340,
        top: 800,
        display: "flex",
        justifyContent: "center",
        fontFamily,
      }}
    >
      <div
        style={{
          fontSize: 40,
          fontWeight: 500,
          padding: "14px 30px",
          borderRadius: 14,
          background: "rgba(255,255,255,0.94)",
          boxShadow: "0 6px 24px rgba(20,40,80,0.10)",
          display: "flex",
          gap: 13,
          maxWidth: 1240,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {c.map((w, i) => {
          const spoken = t >= w.start - 0.03;
          const now = spoken && t < (c[i + 1]?.start ?? w.end + 0.25);
          return (
            <span key={i} style={{ color: now ? BLUE : spoken ? INK : "#7D8699", fontWeight: now ? 700 : 500 }}>
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Teacher: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: frame - 4, fps, config: { damping: 200 }, durationInFrames: 16 });
  const H = 820; // РјТ±Т“Р°Р»С–РјРЅС–ТЈ РєУ©СЂС–РЅРµС‚С–РЅ Р±РёС–РєС‚С–РіС–
  const W = (H * 959) / 1280;
  return (
    <div
      style={{
        position: "absolute",
        right: -30,
        bottom: -70,
        width: W,
        height: H,
        opacity: inn,
        transform: `translateX(${(1 - inn) * 60}px)`,
        filter: "drop-shadow(0 10px 30px rgba(20,40,80,0.18))",
      }}
    >
      {TEACHER_VIDEO ? (
        <OffthreadVideo transparent muted src={staticFile("sabak/teacher-t01.webm")} style={{ width: "100%", height: "100%" }} />
      ) : (
        <Img src={staticFile("sabak/teacher.jpg")} style={{ width: "100%", height: "100%" }} />
      )}
    </div>
  );
};

const Sabak: React.FC = () => (
  <AbsoluteFill>
    <Slide />
    <Teacher />
    <Captions />
    <Audio src={staticFile("sabak/t01.mp3")} />
  </AbsoluteFill>
);

export const SabakComposition: React.FC = () => (
  <Composition id="SabakTest" component={Sabak} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
);
