// Информатика 9-сынып: «Ақпараттық қауіпсіздік және деректерді қорғау» (inf09_sec).
// Ақ (жарық) тема, проекторға арналған жоғары контраст; мұғалім жоқ — тек фондағы дауыс (Adi) + субтитр.
// Деректер: public/inf09_sec/lesson.json, timeline.json (draft немесе нақты), assets.json (imgs/ ішіндегі суреттер).
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import React from "react";
import { AbsoluteFill, Audio, Composition, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import assets from "../../../public/inf09_sec/assets.json";
import lessonJson from "../../../public/inf09_sec/lesson.json";
import timelineJson from "../../../public/inf09_sec/timeline.json";
import { ap, Captions, Ctx, Icon, isNow, Lesson, makeCue, pop, Timeline } from "../sabak/Lesson";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["cyrillic", "cyrillic-ext", "latin"] });
const { fontFamily: mono } = loadMono("normal", { weights: ["500", "700"], subsets: ["latin", "cyrillic"] });

const FPS = 25;
const X0 = 90;
const X1 = 1830;
const BLUE = "#1858C4";
const BLUE_L = "#EAF1FD";
const INK = "#141B2D";
const MUTED = "#4E586C";
const LINE = "#D5DDEA";
const GREEN = "#13804F";
const RED = "#C62E2E";
const AMBER = "#B26A00";
const PDIR = "inf09_sec";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const L = lessonJson as unknown as Lesson & { tts: Any };
const T = timelineJson as unknown as Timeline & { draft?: boolean };
const IMGS = new Set<string>((assets as { imgs: string[] }).imgs);

// ---------- қосымша иконкалар (жоғын Lesson.Icon-нан алады) ----------
export const Ico: React.FC<{ name: string; size?: number; color?: string; sw?: number }> = ({ name, size = 64, color = BLUE, sw = 3.6 }) => {
  const p = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<string, React.ReactNode> = {
    lock: (<><rect x="12" y="28" width="40" height="28" rx="5" {...p} /><path d="M20 28v-8a12 12 0 0124 0v8M32 39v7" {...p} /></>),
    integrity: (<><path d="M8 18h48v32H8z" {...p} /><path d="M18 34l9 9 19-19" {...p} strokeWidth={sw + 1} /></>),
    access: (<><circle cx="32" cy="32" r="22" {...p} /><path d="M32 18v14l10 6" {...p} /><path d="M50 10l6 6" {...p} /></>),
    storm: (<><path d="M18 34a10 10 0 010-20 14 14 0 0127 3 9 9 0 011 18H18z" {...p} /><path d="M32 38l-6 10h8l-5 10" {...p} /></>),
    disk: (<><rect x="10" y="12" width="44" height="40" rx="5" {...p} /><circle cx="32" cy="30" r="10" {...p} /><path d="M32 30l12 14M16 46h6" {...p} /></>),
    hacker: (<><path d="M12 54c2-12 10-18 20-18s18 6 20 18" {...p} /><path d="M18 26c0-10 6-16 14-16s14 6 14 16c-4 4-9 6-14 6s-10-2-14-6z" {...p} /><path d="M24 26h6M34 26h6" {...p} /></>),
    bug: (<><ellipse cx="32" cy="36" rx="12" ry="16" {...p} /><path d="M32 20v32M20 30H8M20 42H10M44 30h12M44 42h10M24 18l-6-8M40 18l6-8" {...p} /></>),
    virus: (<><circle cx="32" cy="32" r="13" {...p} /><path d="M32 6v10M32 48v10M6 32h10M48 32h10M14 14l7 7M43 43l7 7M50 14l-7 7M21 43l-7 7" {...p} /><circle cx="28" cy="29" r="2.5" fill={color} /><circle cx="37" cy="35" r="2.5" fill={color} /></>),
    trojan: (<><path d="M14 54V36l6-14 10-6 4-8 4 8h8l4 8-6 4-6-2-2 10 6 6v12" {...p} /><path d="M10 54h44" {...p} /></>),
    worm: (<><path d="M8 40c6-12 12-12 16 0s10 12 16 0 10-12 16 0" {...p} /><circle cx="56" cy="38" r="2.5" fill={color} /></>),
    spy: (<><path d="M4 32s10-16 28-16 28 16 28 16-10 16-28 16S4 32 4 32z" {...p} /><circle cx="32" cy="32" r="8" {...p} /></>),
    ransom: (<><rect x="10" y="30" width="30" height="24" rx="4" {...p} /><path d="M16 30v-6a9 9 0 0118 0v6" {...p} /><circle cx="48" cy="20" r="10" {...p} /><path d="M48 14v12M45 17h5a2 2 0 010 4h-4a2 2 0 000 4h5" {...p} strokeWidth={2.4} /></>),
    network: (<><circle cx="32" cy="12" r="6" {...p} /><circle cx="12" cy="50" r="6" {...p} /><circle cx="52" cy="50" r="6" {...p} /><path d="M29 17L15 45M35 17l14 28M18 50h28" {...p} /></>),
    hook: (<><path d="M38 6v30a12 12 0 01-24 0v-4l-6 6" {...p} /><path d="M32 6h12" {...p} /></>),
    ddos: (<><rect x="22" y="22" width="20" height="28" rx="3" {...p} /><path d="M26 30h12M26 38h12M6 10l12 10M58 10L46 20M6 58l14-10M58 58L44 48M32 4v12" {...p} /></>),
    law: (<><path d="M32 8v46M18 54h28M12 16h40M12 16L4 34h16zM52 16l-8 18h16z" {...p} /><path d="M4 34a8 5 0 0016 0M44 34a8 5 0 0016 0" {...p} /></>),
    org: (<><rect x="12" y="10" width="26" height="46" rx="2" {...p} /><path d="M38 26h14v30H38M18 18h4M28 18h4M18 28h4M28 28h4M18 38h4M28 38h4M22 56v-8h6v8" {...p} /></>),
    ups: (<><rect x="14" y="8" width="36" height="48" rx="4" {...p} /><path d="M34 16l-8 14h12l-8 14" {...p} /></>),
    firewall: (<><path d="M32 6l22 8v16c0 14-10 22-22 28C20 52 10 44 10 30V14z" {...p} /><path d="M18 28h28M18 38h28M32 18v10M26 28v10M38 28v10" {...p} strokeWidth={2.6} /></>),
    idcard: (<><rect x="6" y="14" width="52" height="36" rx="5" {...p} /><circle cx="22" cy="30" r="6" {...p} /><path d="M12 44c2-5 6-7 10-7s8 2 10 7M38 26h12M38 34h10" {...p} /></>),
    key: (<><circle cx="20" cy="32" r="10" {...p} /><path d="M30 32h26M48 32v8M54 32v6" {...p} /></>),
    userok: (<><circle cx="26" cy="22" r="10" {...p} /><path d="M6 54c2-12 10-18 20-18 5 0 9 1 12 4" {...p} /><path d="M38 46l6 6 12-14" {...p} strokeWidth={sw + 0.8} /></>),
    phone: (<><rect x="18" y="6" width="28" height="52" rx="5" {...p} /><path d="M28 50h8" {...p} /></>),
    fingerprint: (<><path d="M20 50c-4-6-6-12-6-18a18 18 0 0136 0M26 54c-4-6-6-14-6-22a12 12 0 0124 0c0 4 0 8-1 12M32 32c0 8 2 16 6 22M38 32a6 6 0 00-12 0c0 6 1 12 4 18M50 40c0 6-1 10-2 14" {...p} strokeWidth={2.8} /></>),
    face: (<><path d="M8 20V12a4 4 0 014-4h8M44 8h8a4 4 0 014 4v8M56 44v8a4 4 0 01-4 4h-8M20 56h-8a4 4 0 01-4-4v-8" {...p} /><path d="M24 24v4M40 24v4M32 26v10h-3M24 42c4 4 12 4 16 0" {...p} /></>),
    iris: (<><path d="M4 32s10-16 28-16 28 16 28 16-10 16-28 16S4 32 4 32z" {...p} /><circle cx="32" cy="32" r="10" {...p} /><circle cx="32" cy="32" r="4" fill={color} /></>),
    palm: (<><path d="M20 58V30M20 30V12a4 4 0 018 0v16M28 28V8a4 4 0 018 0v20M36 28V10a4 4 0 018 0v22M44 32v-12a4 4 0 018 0v18c0 12-8 20-18 20h-4c-6 0-10-4-14-10l-8-12a4 4 0 016-5l6 7" {...p} strokeWidth={2.8} /></>),
    wave: (<path d="M4 32h6l4-10 6 22 6-30 6 36 6-28 6 18 4-8h10" {...p} />),
    signature: (<><path d="M6 44c6-14 10-22 14-22s-2 22 4 22 8-18 12-18 0 14 6 14 6-6 10-6" {...p} /><path d="M6 54h52" {...p} /></>),
    keyboard: (<><rect x="4" y="18" width="56" height="30" rx="4" {...p} /><path d="M12 26h4M22 26h4M32 26h4M42 26h4M52 26h0M12 34h4M22 34h4M32 34h4M42 34h4M18 42h28" {...p} /></>),
    https: (<><rect x="4" y="16" width="56" height="32" rx="16" {...p} /><rect x="14" y="28" width="12" height="10" rx="2" {...p} strokeWidth={2.4} /><path d="M16 28v-3a4 4 0 018 0v3M32 32h20" {...p} strokeWidth={2.4} /></>),
    chat: (<><path d="M8 12h48v30H26l-12 10V42H8z" {...p} /><rect x="26" y="20" width="12" height="10" rx="2" {...p} strokeWidth={2.4} /><path d="M28 20v-3a4 4 0 018 0v3" {...p} strokeWidth={2.4} /></>),
    token: (<><rect x="20" y="4" width="24" height="12" rx="2" {...p} /><rect x="14" y="16" width="36" height="44" rx="6" {...p} /><path d="M22 34l7 7 13-14" {...p} /></>),
    link: (<><path d="M27 37a10 10 0 0014 0l9-9a10 10 0 00-14-14l-4 4" {...p} /><path d="M37 27a10 10 0 00-14 0l-9 9a10 10 0 0014 14l4-4" {...p} /></>),
    wifi: (<><path d="M6 24a38 38 0 0152 0M14 32a26 26 0 0136 0M22 40a14 14 0 0120 0" {...p} /><circle cx="32" cy="48" r="3.5" fill={color} /></>),
    backup: (<><path d="M52 30a20 20 0 10-6 16M52 18v12H40" {...p} /><path d="M32 22v12l8 4" {...p} /></>),
    shield: (<path d="M32 6l22 8v16c0 14-10 22-22 28C20 52 10 44 10 30V14z" {...p} />),
    x: (<path d="M18 18l28 28M46 18L18 46" {...p} strokeWidth={sw + 1.4} />),
    check: (<path d="M14 33l11 11 25-25" {...p} strokeWidth={sw + 1.4} />),
  };
  if (!g[name]) return <Icon name={name} size={size} color={color} />;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {g[name]}
    </svg>
  );
};

// ---------- жалпы бөліктер ----------
const slideStart = (ctx: Ctx) => ctx.T.slides[ctx.slideIdx].start;
const auto = (ctx: Ctx, i: number, base = 0.5, step = 0.35) => slideStart(ctx) + base + i * step;
const at = (ctx: Ctx, cue: string | undefined, fallback: number) => (cue ? ctx.cue(cue) : fallback);

const Header: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const a = ap(ctx, slideStart(ctx) + 0.15, 0.5);
  return (
    <div style={{ position: "absolute", left: X0, top: 52, opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: BLUE, letterSpacing: 2.5 }}>
        {L.label}
        {s.num ? ` · ${s.num}` : ""}
      </div>
      <div style={{ fontSize: 50, fontWeight: 700, color: INK, lineHeight: 1.1, marginTop: 8 }}>{s.heading}</div>
      <div style={{ width: 160 * a, height: 5, background: BLUE, borderRadius: 3, marginTop: 14 }} />
    </div>
  );
};

export const Box: React.FC<{ ctx: Ctx; t: number; style?: React.CSSProperties; children?: React.ReactNode; dy?: number; dx?: number }> = ({
  ctx, t, style, children, dy = 24, dx = 0,
}) => {
  const a = ap(ctx, t);
  return (
    <div style={{ position: "absolute", opacity: a, transform: `translate(${(1 - a) * dx}px, ${(1 - a) * dy}px)`, ...style }}>{children}</div>
  );
};

export const card = (on: boolean, accent = BLUE): React.CSSProperties => ({
  boxSizing: "border-box",
  borderRadius: 18,
  background: on ? BLUE_L : "#FFFFFF",
  border: `3px solid ${on ? accent : LINE}`,
  boxShadow: on ? "0 16px 36px rgba(24,88,196,0.16)" : "0 4px 14px rgba(20,27,45,0.05)",
});

export const IconTile: React.FC<{ name: string; size?: number; color?: string; bg?: string }> = ({ name, size = 84, color = BLUE, bg = BLUE_L }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <Ico name={name} size={size * 0.66} color={color} />
  </div>
);

// cue уақыттары бойынша «қазір» белгісі
export const nowList = (ctx: Ctx, times: number[], i: number) => {
  const sorted = [...times, 1e9].filter((x) => x > times[i] + 0.01).sort((a, b) => a - b);
  return isNow(ctx, times[i], sorted[0]);
};

// ---------- 1. Титул ----------
const TitleSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const st = slideStart(ctx);
  const a = ap(ctx, st + 0.2, 0.7);
  const sh = pop(ctx, st + 0.5);
  const gT = ctx.cue(s.goalsCue);
  const ring = (ctx.frame % 75) / 75;
  return (
    <>
      <div style={{ position: "absolute", left: X0, top: 110, width: 1080, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
        <div style={{ display: "inline-block", fontSize: 26, fontWeight: 700, color: "#fff", background: BLUE, padding: "8px 20px", borderRadius: 30 }}>{s.subtitle}</div>
        <div style={{ fontSize: 76, fontWeight: 800, color: INK, lineHeight: 1.08, marginTop: 26 }}>{s.title}</div>
      </div>
      {s.teacher ? (() => {
        const tT = ctx.cue(s.teacherCue);
        const inA = ap(ctx, tT - 0.2);
        const outA = ap(ctx, gT - 0.7, 0.4);
        return (
          <div style={{
            position: "absolute", left: X0, top: 500, width: 760, display: "flex", alignItems: "center", gap: 26, padding: "26px 30px",
            borderRadius: 22, background: BLUE_L, border: `3px solid ${BLUE}`, boxSizing: "border-box",
            opacity: inA * (1 - outA), transform: `translateY(${(1 - inA) * 24 - outA * 16}px)`,
          }}>
            <div style={{ width: 112, height: 112, borderRadius: 56, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width={70} height={70} viewBox="0 0 64 64">
                <circle cx="32" cy="22" r="11" fill="#fff" />
                <path d="M10 58c2-13 11-20 22-20s20 7 22 20z" fill="#fff" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: BLUE, letterSpacing: 2 }}>{s.teacherRole}</div>
              <div style={{ fontSize: 52, fontWeight: 800, color: INK, marginTop: 4 }}>{s.teacher}</div>
            </div>
          </div>
        );
      })() : null}
      <div style={{ position: "absolute", left: X0, top: 470, width: 1080 }}>
        <Box ctx={ctx} t={gT - 0.3} style={{ position: "relative", fontSize: 24, fontWeight: 700, color: MUTED, letterSpacing: 2, marginBottom: 14 }}>
          САБАҚ МАҚСАТТАРЫ
        </Box>
        {s.goals.map((g: Any, i: number) => (
          <Box key={i} ctx={ctx} t={gT + i * 0.6} dx={-20} dy={0} style={{
            position: "relative", display: "flex", alignItems: "center", gap: 18, padding: "16px 22px", marginBottom: 14, ...card(false),
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: BLUE, color: "#fff", fontWeight: 800, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1, fontSize: 28, fontWeight: 600, color: INK, lineHeight: 1.25 }}>{g.text}</div>
            <div style={{ fontFamily: mono, fontSize: 22, fontWeight: 700, color: BLUE, background: BLUE_L, padding: "4px 12px", borderRadius: 8 }}>{g.code}</div>
          </Box>
        ))}
      </div>
      <div style={{ position: "absolute", left: 1280, top: 150, width: 520, height: 600, transform: `scale(${sh})` }}>
        <svg width={520} height={600} viewBox="0 0 520 600">
          {[0, 1, 2].map((k) => {
            const r = 150 + ((ring + k / 3) % 1) * 150;
            return <circle key={k} cx={260} cy={290} r={r} fill="none" stroke={BLUE} strokeWidth={3} opacity={0.35 * (1 - (r - 150) / 150)} />;
          })}
          <path d="M260 70l170 62v124c0 110-78 172-170 214C168 428 90 366 90 256V132z" fill={BLUE_L} stroke={BLUE} strokeWidth={10} strokeLinejoin="round" />
          <rect x={192} y={250} width={136} height={110} rx={18} fill={BLUE} />
          <path d="M218 250v-34a42 42 0 0184 0v34" fill="none" stroke={BLUE} strokeWidth={16} strokeLinecap="round" />
          <circle cx={260} cy={295} r={14} fill="#fff" />
          <rect x={254} y={300} width={12} height={32} rx={5} fill="#fff" />
          <g fontFamily={mono} fontSize={22} fill={BLUE} opacity={0.5}>
            <text x={40} y={560}>01001011 01001111</text>
            <text x={300} y={40}>1010 0110</text>
          </g>
        </svg>
      </div>
    </>
  );
};

// ---------- 2. CIA үштігі ----------
const CiaSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.cards.map((c: Any) => ctx.cue(c.cue));
  const outT = ctx.cue(s.outroCue);
  const outro = ctx.t >= outT - 0.1;
  const pts = [
    [330, 90],
    [120, 430],
    [540, 430],
  ];
  const draw = interpolate(ctx.t, [slideStart(ctx) + 0.8, slideStart(ctx) + 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = outro ? 1 + 0.04 * Math.sin((ctx.frame / FPS) * 6) : 1;
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} t={slideStart(ctx) + 0.4} style={{ left: X0, top: 200, width: X1 - X0, padding: "16px 26px", borderLeft: `8px solid ${BLUE}`, background: "#F5F8FD", borderRadius: 10, boxSizing: "border-box" }}>
        <span style={{ fontSize: 28, fontWeight: 700, color: BLUE }}>Анықтама: </span>
        <span style={{ fontSize: 28, color: INK }}>{s.definition}</span>
      </Box>
      <div style={{ position: "absolute", left: X0 + 20, top: 310 }}>
        <svg width={680} height={560} viewBox="0 0 660 540">
          <path d={`M${pts[0]} L${pts[1]} L${pts[2]} Z`} fill={outro ? "#DCE8FB" : "#F3F7FD"} stroke={outro ? BLUE : "#9DB4DC"} strokeWidth={outro ? 7 : 5}
            strokeDasharray="1600" strokeDashoffset={1600 * (1 - draw)} strokeLinejoin="round" />
          <text x={330} y={318} textAnchor="middle" fontFamily={fontFamily} fontSize={27} fontWeight={700} fill={INK} opacity={draw}>Ақпараттық</text>
          <text x={330} y={352} textAnchor="middle" fontFamily={fontFamily} fontSize={27} fontWeight={700} fill={INK} opacity={draw}>қауіпсіздік</text>
          {pts.map(([x, y], i) => {
            const on = ctx.t >= times[i] - 0.12;
            const k = pop(ctx, times[i]);
            const lab = s.cards[i].title;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${(on ? 1 : 0.85) * pulse})`}>
                <circle r={50} fill={on ? BLUE : "#fff"} stroke={BLUE} strokeWidth={5} />
                <g transform="translate(-26 -26)">
                  <svg width={52} height={52} viewBox="0 0 64 64">
                    <Ico name={s.cards[i].icon} size={64} color={on ? "#fff" : BLUE} />
                  </svg>
                </g>
                <text y={i === 0 ? -66 : 84} textAnchor="middle" fontFamily={fontFamily} fontSize={28} fontWeight={800} fill={on ? BLUE : MUTED} opacity={0.4 + 0.6 * Math.max(k, on ? 1 : 0)}>{lab}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {s.cards.map((c: Any, i: number) => {
        const on = nowList(ctx, [...times, outT], i);
        return (
          <Box key={i} ctx={ctx} t={times[i]} dx={30} dy={0} style={{
            left: 830, top: 320 + i * 168, width: X1 - 830, height: 150, display: "flex", alignItems: "center", gap: 24, padding: "0 26px", ...card(on),
          }}>
            <IconTile name={c.icon} size={88} color={on ? "#fff" : BLUE} bg={on ? BLUE : BLUE_L} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 34, fontWeight: 800, color: on ? BLUE : INK }}>
                {i + 1}. {c.title}
              </div>
              <div style={{ fontSize: 26, color: INK, marginTop: 4 }}>— {c.desc}</div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: MUTED, background: "#F1F4F9", padding: "8px 14px", borderRadius: 10, whiteSpace: "nowrap" }}>{c.example}</div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 3. Қауіптер ----------
const ThreatsSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.cols.map((c: Any) => ctx.cue(c.cue));
  const CW = (X1 - X0 - 2 * 34) / 3;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.cols.map((c: Any, i: number) => {
        const on = nowList(ctx, times, i);
        const hasImg = IMGS.has(c.img);
        return (
          <Box key={i} ctx={ctx} t={times[i]} style={{ left: X0 + i * (CW + 34), top: 210, width: CW, height: 600, overflow: "hidden", ...card(on, c.color) }}>
            <div style={{ height: 230, background: `${c.color}14`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              {hasImg ? (
                <Img src={staticFile(`${PDIR}/${c.img}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Ico name={c.icon} size={150} color={c.color} sw={3} />
              )}
              <div style={{ position: "absolute", left: 22, top: 18, width: 48, height: 48, borderRadius: 24, background: c.color, color: "#fff", fontSize: 26, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {i + 1}
              </div>
            </div>
            <div style={{ padding: "24px 30px" }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: c.color }}>{c.title}</div>
              <div style={{ display: "inline-block", fontSize: 22, fontWeight: 700, color: c.color, border: `2px solid ${c.color}`, borderRadius: 20, padding: "2px 14px", marginTop: 8 }}>{c.sub}</div>
              <div style={{ marginTop: 18 }}>
                {c.desc.split(", ").map((d: string, k: number) => (
                  <div key={k} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 26, color: INK, lineHeight: 1.3, marginTop: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 5, background: c.color, marginTop: 12, flexShrink: 0 }} />
                    <div>{d}</div>
                  </div>
                ))}
              </div>
            </div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 4. Киберқауіптер ----------
const CyberSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const lT = ctx.cue(s.left.cue);
  const rT = ctx.cue(s.right.cue);
  const pT = ctx.cue(s.right.phish.cue);
  const LW = 1000;
  const itemT = (it: Any, i: number, base: number) => at(ctx, it.cue, base + i * 0.25);
  const lTimes = s.left.items.map((it: Any, i: number) => itemT(it, i, lT));
  const rTimes = s.right.items.map((it: Any, i: number) => itemT(it, i, rT));
  const rowsOf = (items: Any[], times: number[], color: string, w: number) =>
    items.map((it: Any, i: number) => {
      const on = it.cue ? nowList(ctx, [...lTimes, ...rTimes, pT].filter((x) => x !== times[i]).concat(times[i]), [...lTimes, ...rTimes, pT].filter((x) => x !== times[i]).length) : false;
      const a = ap(ctx, times[i]);
      return (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 18, padding: "10px 16px", marginTop: 10, borderRadius: 12, width: w - 52, boxSizing: "border-box",
          background: on ? BLUE_L : "#F7F9FC", border: `2px solid ${on ? color : "transparent"}`, opacity: a, transform: `translateX(${(1 - a) * -16}px)`,
        }}>
          <IconTile name={it.icon} size={60} color={color} bg="#fff" />
          <div style={{ fontSize: 25, color: INK, lineHeight: 1.25 }}>
            <b style={{ color, fontWeight: 800 }}>{it.term}</b> — {it.desc}
          </div>
        </div>
      );
    });
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} t={lT} style={{ left: X0, top: 200, width: LW, height: 640, padding: "18px 26px", ...card(false) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Ico name={s.left.icon} size={46} color={RED} />
          <div style={{ fontSize: 32, fontWeight: 800, color: RED }}>{s.left.title}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: MUTED, fontFamily: mono }}>/ {s.left.sub}</div>
        </div>
        {rowsOf(s.left.items, lTimes, RED, LW)}
      </Box>
      <Box ctx={ctx} t={rT} style={{ left: X0 + LW + 34, top: 200, width: X1 - X0 - LW - 34, height: 640, padding: "18px 26px", ...card(false) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Ico name={s.right.icon} size={46} color={AMBER} />
          <div style={{ fontSize: 32, fontWeight: 800, color: AMBER }}>{s.right.title}</div>
        </div>
        {rowsOf(s.right.items, rTimes, AMBER, X1 - X0 - LW - 34)}
        <div style={{ marginTop: 22, opacity: ap(ctx, pT), transform: `translateY(${(1 - ap(ctx, pT)) * 16}px)` }}>
          {[
            { url: s.right.phish.real, ok: true },
            { url: s.right.phish.fake, ok: false },
          ].map((b, k) => (
            <div key={k} style={{
              display: "flex", alignItems: "center", gap: 12, marginTop: 12, padding: "12px 16px", borderRadius: 30,
              border: `3px solid ${b.ok ? GREEN : RED}`, background: b.ok ? "#EEF8F2" : "#FDEEEE",
            }}>
              <Ico name={b.ok ? "lock" : "x"} size={32} color={b.ok ? GREEN : RED} />
              <div style={{ fontFamily: mono, fontSize: 27, fontWeight: 700, color: INK, flex: 1 }}>
                {b.ok ? (
                  <>
                    <span style={{ color: MUTED }}>https://</span>
                    {b.url}
                  </>
                ) : (
                  <>
                    <span style={{ color: MUTED }}>http://</span>kasp<span style={{ color: "#fff", background: RED, borderRadius: 4, padding: "0 3px" }}>1</span>-bonus.xyz
                  </>
                )}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: b.ok ? GREEN : RED }}>{b.ok ? "дұрыс" : "жалған"}</div>
            </div>
          ))}
        </div>
      </Box>
    </>
  );
};

// ---------- 5. 2x2 қорғаныс деңгейлері ----------
const Grid4Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.cards.map((c: Any) => ctx.cue(c.cue));
  const CW = (X1 - X0 - 30) / 2;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.cards.map((c: Any, i: number) => {
        const on = nowList(ctx, times, i);
        return (
          <Box key={i} ctx={ctx} t={times[i]} style={{
            left: X0 + (i % 2) * (CW + 30), top: 210 + Math.floor(i / 2) * 318, width: CW, height: 296, padding: "26px 30px", display: "flex", gap: 26, ...card(on),
          }}>
            <div style={{ position: "relative" }}>
              <IconTile name={c.icon} size={110} color={on ? "#fff" : BLUE} bg={on ? BLUE : BLUE_L} />
              <div style={{ position: "absolute", left: -12, top: -12, width: 42, height: 42, borderRadius: 21, background: INK, color: "#fff", fontSize: 22, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 38, fontWeight: 800, color: on ? BLUE : INK }}>{c.title}</div>
              <div style={{ fontSize: 27, color: INK, lineHeight: 1.35, marginTop: 10 }}>{c.desc}</div>
            </div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 6. 3 кезең ----------
const Flow3Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.steps.map((c: Any) => ctx.cue(c.cue));
  const bT = ctx.cue(s.badge.cue);
  const GAP = 90;
  const CW = (X1 - X0 - 2 * GAP) / 3;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.steps.map((c: Any, i: number) => {
        const on = nowList(ctx, [...times, bT], i);
        const x = X0 + i * (CW + GAP);
        const nxt = times[i + 1] ?? bT;
        const arr = interpolate(ctx.t, [nxt - 0.6, nxt - 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <React.Fragment key={i}>
            <Box ctx={ctx} t={times[i]} style={{ left: x, top: 220, width: CW, height: 380, padding: "26px 28px", ...card(on) }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <IconTile name={c.icon} size={100} color={on ? "#fff" : BLUE} bg={on ? BLUE : BLUE_L} />
                <div style={{ fontSize: 80, fontWeight: 800, color: on ? BLUE : "#D9E2F1", lineHeight: 1 }}>{i + 1}</div>
              </div>
              <div style={{ fontSize: 38, fontWeight: 800, color: on ? BLUE : INK, marginTop: 20 }}>{c.title}</div>
              <div style={{ fontSize: 27, color: INK, marginTop: 6 }}>— {c.desc}</div>
              <div style={{ fontSize: 23, color: MUTED, marginTop: 16, background: "#F1F4F9", borderRadius: 10, padding: "10px 14px", lineHeight: 1.3 }}>{c.ex}</div>
            </Box>
            {i < 2 ? (
              <svg style={{ position: "absolute", left: x + CW + 8, top: 380 }} width={GAP - 16} height={60} viewBox="0 0 74 60">
                <path d={`M4 30 H${4 + 54 * arr}`} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
                <path d="M50 12 L70 30 L50 48" fill="none" stroke={BLUE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={arr} />
              </svg>
            ) : null}
          </React.Fragment>
        );
      })}
      <Box ctx={ctx} t={bT} style={{
        left: X0, top: 640, width: X1 - X0, height: 160, display: "flex", alignItems: "center", gap: 30, padding: "0 34px",
        borderRadius: 20, background: GREEN, color: "#fff", boxSizing: "border-box",
      }}>
        <div style={{ fontSize: 54, fontWeight: 800, background: "#fff", color: GREEN, borderRadius: 16, padding: "6px 18px" }}>2FA</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 34, fontWeight: 800 }}>{s.badge.title}</div>
          <div style={{ fontSize: 30, fontWeight: 600, marginTop: 6, opacity: 0.95 }}>= {s.badge.formula}</div>
        </div>
        <Ico name="key" size={74} color="#fff" />
        <div style={{ fontSize: 50, fontWeight: 800 }}>+</div>
        <Ico name="phone" size={74} color="#fff" />
      </Box>
    </>
  );
};

// ---------- 7. Құпиясөз ----------
const PasswordSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const rTimes = s.rules.map((r: Any, i: number) => at(ctx, r.cue, auto(ctx, i, 0.6, 0.4)));
  const wT = ctx.cue(s.weak.cue);
  const sT = ctx.cue(s.strong.cue);
  const LW = 830;
  const meter = (t0: number, pct: number, color: string) => {
    const k = interpolate(ctx.t, [t0 + 0.3, t0 + 1.3], [0, pct], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ height: 18, borderRadius: 9, background: "#E9EDF4", marginTop: 14, overflow: "hidden" }}>
        <div style={{ width: `${k}%`, height: "100%", borderRadius: 9, background: color }} />
      </div>
    );
  };
  return (
    <>
      <Header ctx={ctx} s={s} />
      <div style={{ position: "absolute", left: X0, top: 220, width: LW }}>
        {s.rules.map((r: Any, i: number) => {
          const on = r.cue ? nowList(ctx, [...rTimes, wT, sT], i) : false;
          return (
            <Box key={i} ctx={ctx} t={rTimes[i]} dx={-20} dy={0} style={{
              position: "relative", display: "flex", alignItems: "center", gap: 20, padding: "20px 24px", marginBottom: 16, ...card(on),
            }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: on ? BLUE : BLUE_L, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Ico name="check" size={30} color={on ? "#fff" : BLUE} />
              </div>
              <div style={{ fontSize: 30, fontWeight: 600, color: on ? BLUE : INK, lineHeight: 1.25 }}>{r.text}</div>
            </Box>
          );
        })}
      </div>
      {[
        { d: s.weak, t: wT, color: RED, bg: "#FDF0F0", pct: 14, icon: "x" },
        { d: s.strong, t: sT, color: GREEN, bg: "#EEF8F2", pct: 100, icon: "check" },
      ].map((b, k) => (
        <Box key={k} ctx={ctx} t={b.t} dx={30} dy={0} style={{
          left: X0 + LW + 40, top: 220 + k * 300, width: X1 - X0 - LW - 40, height: 276, padding: "22px 28px", borderRadius: 18, background: b.bg,
          border: `3px solid ${b.color}`, boxSizing: "border-box", boxShadow: isNow(ctx, b.t, k === 0 ? sT : 1e9) ? "0 14px 30px rgba(0,0,0,0.10)" : undefined,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Ico name={b.icon} size={40} color={b.color} />
            <div style={{ fontSize: 34, fontWeight: 800, color: b.color }}>{b.d.title}</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 14 }}>
            {b.d.samples.map((x: string) => (
              <div key={x} style={{ fontFamily: mono, fontSize: 32, fontWeight: 700, color: INK, background: "#fff", border: `2px solid ${b.color}55`, borderRadius: 10, padding: "6px 14px" }}>{x}</div>
            ))}
          </div>
          {meter(b.t, b.pct, b.color)}
          <div style={{ fontSize: 25, fontWeight: 600, color: b.color, marginTop: 12 }}>— {b.d.note}</div>
        </Box>
      ))}
    </>
  );
};

// ---------- 8. Биометрия ----------
const BiometricSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const lT = ctx.cue(s.left.cue);
  const rT = ctx.cue(s.right.cue);
  const pT = ctx.cue(s.plus.cue);
  const mT = ctx.cue(s.minus.cue);
  const CW = (X1 - X0 - 34) / 2;
  const col = (c: Any, t0: number, i: number, next: number, color: string) => {
    const on = isNow(ctx, t0, next);
    return (
      <Box key={i} ctx={ctx} t={t0} style={{ left: X0 + i * (CW + 34), top: 205, width: CW, height: 400, padding: "20px 26px", ...card(on, color) }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <div style={{ fontSize: 38, fontWeight: 800, color }}>{c.title}</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: MUTED }}>/ {c.sub}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 18 }}>
          {c.items.map((it: Any, k: number) => {
            const a = pop(ctx, t0 + 0.2 + k * 0.18);
            return (
              <div key={k} style={{
                width: c.items.length > 3 ? (CW - 76 - 16) / 2 : CW - 76, display: "flex", alignItems: "center", gap: 16, padding: "12px 14px", borderRadius: 14,
                background: "#F7F9FC", transform: `scale(${a})`, boxSizing: "border-box",
              }}>
                <IconTile name={it.icon} size={70} color={color} bg="#fff" />
                <div style={{ fontSize: 27, fontWeight: 600, color: INK, lineHeight: 1.2 }}>{it.text}</div>
              </div>
            );
          })}
        </div>
      </Box>
    );
  };
  return (
    <>
      <Header ctx={ctx} s={s} />
      {col(s.left, lT, 0, rT, BLUE)}
      {col(s.right, rT, 1, pT, "#6A3FD0")}
      {[
        { d: s.plus, t: pT, color: GREEN, bg: "#EEF8F2", sign: "+" },
        { d: s.minus, t: mT, color: RED, bg: "#FDF0F0", sign: "−" },
      ].map((b, k) => (
        <Box key={k} ctx={ctx} t={b.t} style={{
          left: X0 + k * (CW + 34), top: 630, width: CW, height: 170, padding: "18px 26px", borderRadius: 18, background: b.bg,
          border: `3px solid ${b.color}`, boxSizing: "border-box", display: "flex", gap: 20, alignItems: "center",
        }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: b.color, color: "#fff", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{b.sign}</div>
          <div>
            <div style={{ fontSize: 30, fontWeight: 800, color: b.color }}>{b.d.title}:</div>
            <div style={{ fontSize: 27, color: INK, marginTop: 4, lineHeight: 1.3 }}>{b.d.text}</div>
          </div>
        </Box>
      ))}
    </>
  );
};

// ---------- 9. Шифрлау ----------
const KZ = "АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ";
const CipherSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const dT = Math.min(ctx.cue(s.diagramCue), slideStart(ctx) + 0.8);
  const mT = ctx.cue(s.mapCue);
  const tT = ctx.cue(s.typesCue);
  const uT = s.uses.map((u: Any) => ctx.cue(u.cue));
  const a1 = ap(ctx, dT);
  const flow = interpolate(ctx.t, [mT, mT + 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boxS = (color: string): React.CSSProperties => ({
    width: 320, height: 150, borderRadius: 18, border: `4px solid ${color}`, background: "#fff", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", boxSizing: "border-box",
  });
  return (
    <>
      <Header ctx={ctx} s={s} />
      {/* процесс: КОД → Цезарь +3 → МРЖ */}
      <div style={{ position: "absolute", left: X0, top: 200, width: X1 - X0, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, opacity: a1 }}>
        <div style={boxS(INK)}>
          <div style={{ fontSize: 22, fontWeight: 700, color: MUTED }}>Ашық мәтін</div>
          <div style={{ fontFamily: mono, fontSize: 60, fontWeight: 700, color: INK, letterSpacing: 8 }}>{s.plain}</div>
        </div>
        <svg width={90} height={40}><path d="M4 20H70M56 6l16 14-16 14" fill="none" stroke={BLUE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ ...boxS(BLUE), background: BLUE, width: 360 }}>
          <Ico name="key" size={44} color="#fff" />
          <div style={{ fontSize: 30, fontWeight: 800, color: "#fff" }}>{s.cipherName}</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#fff", opacity: 0.9 }}>{s.key}</div>
        </div>
        <svg width={90} height={40}><path d="M4 20H70M56 6l16 14-16 14" fill="none" stroke={BLUE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={boxS(GREEN)}>
          <div style={{ fontSize: 22, fontWeight: 700, color: MUTED }}>Шифрмәтін</div>
          <div style={{ fontFamily: mono, fontSize: 60, fontWeight: 700, color: GREEN, letterSpacing: 8, opacity: flow > 0.9 ? 1 : 0.15 }}>{s.result}</div>
        </div>
      </div>
      {/* әліпби бойынша +3 жылжу */}
      <div style={{ position: "absolute", left: X0, top: 385, width: X1 - X0, display: "flex", justifyContent: "center", gap: 40, opacity: ap(ctx, mT) }}>
        {s.pairs.map(([a, b]: string[], k: number) => {
          const i0 = KZ.indexOf(a);
          const strip = KZ.slice(i0, i0 + 4).split("");
          const kk = interpolate(flow, [k * 0.25, k * 0.25 + 0.5], [0, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, background: "#F5F8FD", borderRadius: 14, padding: "10px 14px" }}>
              {strip.map((ch, j) => {
                const lit = j <= kk;
                const end = j === 3 && kk >= 3;
                return (
                  <div key={j} style={{
                    width: 54, height: 60, borderRadius: 10, fontFamily: mono, fontSize: 32, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                    background: end ? GREEN : j === 0 ? INK : lit ? "#DCE8FB" : "#fff", color: end || j === 0 ? "#fff" : INK, border: `2px solid ${LINE}`,
                  }}>{ch}</div>
                );
              })}
              <div style={{ fontSize: 24, fontWeight: 800, color: GREEN, marginLeft: 6, opacity: kk >= 3 ? 1 : 0 }}>{a}→{b}</div>
            </div>
          );
        })}
      </div>
      {/* түрлері */}
      {s.types.map((ty: Any, k: number) => {
        const on = ty.title === "Асимметриялы" ? isNow(ctx, tT, uT[0]) : false;
        return (
          <Box key={k} ctx={ctx} t={tT + k * 0.3} style={{ left: X0, top: 500 + k * 150, width: 880, height: 134, padding: "16px 24px", display: "flex", alignItems: "center", gap: 20, ...card(on) }}>
            <div style={{ display: "flex", gap: 4 }}>
              <Ico name="key" size={52} color={BLUE} />
              {k === 1 ? <Ico name="key" size={52} color={AMBER} /> : null}
            </div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, color: on ? BLUE : INK }}>{ty.title}</div>
              <div style={{ fontSize: 26, color: INK, marginTop: 2 }}>— {ty.desc}</div>
            </div>
          </Box>
        );
      })}
      {/* қолданылуы */}
      <Box ctx={ctx} t={uT[0] - 0.3} style={{ left: X0 + 920, top: 500, fontSize: 24, fontWeight: 700, color: MUTED, letterSpacing: 2 }}>ӨМІРДЕ ҚОЛДАНЫЛУЫ</Box>
      {s.uses.map((u: Any, k: number) => {
        const on = isNow(ctx, uT[k], k === 2 ? 1e9 : uT[2]);
        return (
          <Box key={k} ctx={ctx} t={uT[k] + k * 0.25} dx={24} dy={0} style={{
            left: X0 + 920, top: 540 + k * 88, width: X1 - X0 - 920, height: 76, padding: "0 20px", display: "flex", alignItems: "center", gap: 18, ...card(on),
          }}>
            <Ico name={u.icon} size={48} color={u.icon === "https" ? GREEN : BLUE} />
            <div style={{ fontSize: 27, fontWeight: 700, color: INK }}>
              {u.icon === "https" ? <span style={{ fontFamily: mono, color: GREEN }}>https:// </span> : null}
              {u.text}
            </div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 10. Цифрлық гигиена ----------
const ChecklistSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times: number[] = [];
  s.items.forEach((it: Any, i: number) => times.push(it.cue ? ctx.cue(it.cue) : (times[i - 1] ?? slideStart(ctx)) + 0.9));
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.items.map((it: Any, i: number) => {
        const on = nowList(ctx, times, i);
        const a = pop(ctx, times[i]);
        return (
          <Box key={i} ctx={ctx} t={times[i]} dx={-24} dy={0} style={{
            left: X0, top: 205 + i * 122, width: X1 - X0, height: 106, padding: "0 28px", display: "flex", alignItems: "center", gap: 24, ...card(on),
          }}>
            <div style={{ width: 58, height: 58, borderRadius: 29, background: on ? BLUE : INK, color: "#fff", fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${a})`, flexShrink: 0 }}>{i + 1}</div>
            <IconTile name={it.icon} size={72} color={on ? "#fff" : BLUE} bg={on ? BLUE : BLUE_L} />
            <div style={{ fontSize: 34, fontWeight: 800, color: on ? BLUE : INK, width: 480, flexShrink: 0 }}>{it.title}</div>
            <div style={{ fontSize: 28, color: INK, lineHeight: 1.25 }}>— {it.desc}</div>
          </Box>
        );
      })}
    </>
  );
};

const KIND: Record<string, React.FC<{ ctx: Ctx; s: Any }>> = {
  title: TitleSlide, cia: CiaSlide, threats: ThreatsSlide, cyber: CyberSlide, grid4: Grid4Slide, flow3: Flow3Slide,
  password: PasswordSlide, biometric: BiometricSlide, cipher: CipherSlide, checklist: ChecklistSlide,
};

const Inf09: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  T.slides.forEach((s, i) => {
    if (t >= s.start) idx = i;
  });
  const prevIdx = idx > 0 && t < T.slides[idx].start + 0.45 ? idx - 1 : -1;
  const render = (i: number, opacity: number) => {
    const C = KIND[L.slides[i].type];
    const ctx: Ctx = { t, frame, cue: makeCue(T, i), slideIdx: i, L, T };
    return (
      <AbsoluteFill key={i} style={{ opacity }}>
        <C ctx={ctx} s={L.slides[i]} />
      </AbsoluteFill>
    );
  };
  const fadeOut = prevIdx >= 0 ? interpolate(t, [T.slides[idx].start, T.slides[idx].start + 0.3], [1, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ background: "#FFFFFF", fontFamily, color: INK }}>
      {prevIdx >= 0 ? render(prevIdx, fadeOut) : null}
      {render(idx, 1)}
      <div style={{ position: "absolute", right: 60, top: 58, fontSize: 24, fontWeight: 700, color: MUTED }}>
        {idx + 1} / {T.slides.length}
      </div>
      <div style={{ position: "absolute", left: X0, top: 1044, width: X1 - X0, height: 6, borderRadius: 3, background: "#E6EBF3" }}>
        <div style={{ width: `${(t / T.duration) * 100}%`, height: 6, borderRadius: 3, background: BLUE }} />
      </div>
      <Captions T={T} t={t} top={912} width={1920} size={40} />
      {T.draft ? null : <Audio src={staticFile(`${PDIR}/voice.mp3`)} />}
    </AbsoluteFill>
  );
};

export const Inf09Composition: React.FC = () => (
  <Composition id="Inf09Sec" component={Inf09} durationInFrames={Math.ceil(T.duration * FPS)} fps={FPS} width={1920} height={1080} />
);
