// Мұғалімнің сабақ-презентациясы (толық тақырып): lesson.json (слайдтар) + timeline.json (дауыс уақыты).
// Ақ слайд, оң жақ төменде сөйлейтін мұғалім (Modal SadTalker → мөлдір WebM), астында көк белгілі субтитр.
import { loadFont } from "@remotion/google-fonts/Inter";
import React from "react";
import { AbsoluteFill, Audio, Composition, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame } from "remotion";
import t09lesson from "../../../public/sabak/t09/lesson.json";
import t09time from "../../../public/sabak/t09/timeline.json";
import t10lesson from "../../../public/sabak/t10/lesson.json";
import t10time from "../../../public/sabak/t10/timeline.json";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["cyrillic", "cyrillic-ext", "latin"] });

const FPS = 25;
const BLUE = "#1A5FC8";
const BLUE_D = "#123F8C";
const INK = "#1D2433";
const MUTED = "#5B6478";
const GREEN = "#1E8E5A";
const RED = "#D0473B";
const X0 = 80;
const X1 = 1300;

export type W = { word: string; start: number; end: number; slide: number };
export type Timeline = { duration: number; slides: { start: number; speechStart: number; speechEnd: number }[]; words: W[] };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export type Lesson = { id: string; label: string; title: string; slides: Any[] };

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");

// ---------- контекст: уақыт пен cue ----------
export type Ctx = { t: number; frame: number; cue: (c: string | undefined) => number; slideIdx: number; L: Lesson; T: Timeline };

export const makeCue = (T: Timeline, slideIdx: number) => (c: string | undefined) => {
  const s = T.slides[slideIdx];
  if (!c) return s.speechStart;
  const [w, nStr] = c.split("#");
  let n = Number(nStr ?? 1);
  const target = norm(w);
  for (const word of T.words) {
    if (word.slide !== slideIdx) continue;
    if (norm(word.word).startsWith(target) && --n === 0) return word.start;
  }
  return s.speechStart;
};

export const ap = (ctx: Ctx, at: number, dur = 0.45) =>
  spring({ frame: ctx.frame - Math.round((at - 0.12) * FPS), fps: FPS, config: { damping: 200 }, durationInFrames: Math.round(dur * FPS) });

export const pop = (ctx: Ctx, at: number) =>
  spring({ frame: ctx.frame - Math.round((at - 0.12) * FPS), fps: FPS, config: { damping: 16, stiffness: 140 } });

// «қазір айтылып жатқан» элементті белгілеу: at ≤ t < next
export const isNow = (ctx: Ctx, at: number, next: number) => ctx.t >= at - 0.12 && ctx.t < next - 0.12;

// ---------- иконкалар ----------
export const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 72, color = BLUE }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 3.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<string, React.ReactNode> = {
    coins: (
      <>
        <ellipse cx="26" cy="20" rx="16" ry="6" {...p} />
        <path d="M10 20v8c0 3.3 7.2 6 16 6s16-2.7 16-6v-8M10 28v8c0 3.3 7.2 6 16 6" {...p} />
        <circle cx="44" cy="42" r="13" {...p} />
        <path d="M44 35v14M40 38.5h6a2.5 2.5 0 010 5h-4a2.5 2.5 0 000 5h6" {...p} strokeWidth={3} />
      </>
    ),
    layers: <path d="M32 8l24 11-24 11L8 19zM8 31l24 11 24-11M8 43l24 11 24-11" {...p} />,
    chart: (
      <>
        <path d="M8 56h48" {...p} />
        <rect x="12" y="38" width="8" height="18" rx="1.5" {...p} />
        <rect x="28" y="28" width="8" height="28" rx="1.5" {...p} />
        <rect x="44" y="16" width="8" height="40" rx="1.5" {...p} />
        <path d="M10 26l14-12 10 6 18-14M44 6h8v8" {...p} />
      </>
    ),
    breakeven: (
      <>
        <path d="M8 8v48h48M12 46L54 14M12 26c14 2 26 8 42 24" {...p} />
        <circle cx="33.5" cy="30" r="5" fill={color} />
      </>
    ),
    cash: (
      <>
        <rect x="6" y="16" width="52" height="32" rx="4" {...p} />
        <circle cx="32" cy="32" r="8" {...p} />
        <path d="M14 24v16M50 24v16" {...p} />
      </>
    ),
    wallet: (
      <>
        <path d="M10 18h40a4 4 0 014 4v26a4 4 0 01-4 4H14a4 4 0 01-4-4z" {...p} />
        <path d="M10 18l30-8 4 8M40 30h14v10H40a5 5 0 010-10z" {...p} />
      </>
    ),
    piggy: (
      <>
        <path d="M12 34c0-10 9-17 21-17 9 0 15 3 19 8l6-1-2 8c2 3 2 7 0 10h-5l-3 8h-7l-1-4H27l-1 4h-7l-3-8c-3-2-4-5-4-8z" {...p} />
        <path d="M28 17l3-7 6 7" {...p} />
        <circle cx="44" cy="30" r="1.8" fill={color} />
      </>
    ),
    sources: (
      <>
        <circle cx="32" cy="32" r="8" {...p} />
        <path d="M32 6v10M32 48v10M6 32h10M48 32h10M14 14l7 7M43 43l7 7M50 14l-7 7M21 43l-7 7" {...p} />
      </>
    ),
    scale: (
      <>
        <path d="M32 8v46M18 54h28M12 16h40M12 16L4 34h16zM52 16l-8 18h16z" {...p} />
        <path d="M4 34a8 5 0 0016 0M44 34a8 5 0 0016 0" {...p} />
      </>
    ),
    bank: (
      <>
        <path d="M6 24L32 8l26 16zM10 52h44M6 58h52M14 28v20M26 28v20M38 28v20M50 28v20" {...p} />
      </>
    ),
    gov: (
      <>
        <path d="M14 58V8M14 10h34l-6 9 6 9H14" {...p} />
        <path d="M6 58h20" {...p} />
      </>
    ),
    home: <path d="M8 30L32 10l24 20M14 26v28h36V26M26 54V38h12v16" {...p} />,
    globe: (
      <>
        <circle cx="32" cy="32" r="24" {...p} />
        <path d="M8 32h48M32 8c8 8 8 40 0 48M32 8c-8 8-8 40 0 48" {...p} />
      </>
    ),
    user: (
      <>
        <circle cx="32" cy="22" r="11" {...p} />
        <path d="M10 56c2-12 11-18 22-18s20 6 22 18" {...p} />
      </>
    ),
    truck: (
      <>
        <path d="M6 16h32v28H6zM38 26h12l8 10v8H38z" {...p} />
        <circle cx="16" cy="48" r="5" {...p} />
        <circle cx="48" cy="48" r="5" {...p} />
      </>
    ),
    handshake: (
      <>
        <path d="M4 24l10-6 10 4 8-4 10 2 10-4 8 6M4 24v14l8 6M60 22v16l-10 8" {...p} />
        <path d="M24 22l-6 8c2 3 6 3 8 0l6-6 14 14c2 2 0 5-3 4M42 40l-4 4M36 38l-6 6M30 36l-6 6" {...p} />
      </>
    ),
    gift: (
      <>
        <rect x="8" y="24" width="48" height="12" rx="2" {...p} />
        <path d="M12 36v20h40V36M32 24v32M32 24c-4-10-16-12-16-4 0 4 8 4 16 4zM32 24c4-10 16-12 16-4 0 4-8 4-16 4z" {...p} />
      </>
    ),
    people: (
      <>
        <circle cx="22" cy="22" r="8" {...p} />
        <circle cx="44" cy="24" r="7" {...p} />
        <path d="M6 52c1-10 8-15 16-15s15 5 16 15M36 38c8-1 18 3 20 14" {...p} />
      </>
    ),
    check: <path d="M14 33l11 11 25-25" {...p} strokeWidth={6} />,
    book: (
      <>
        <path d="M32 14c-6-4-16-5-24-3v40c8-2 18-1 24 3 6-4 16-5 24-3V11c-8-2-18-1-24 3zM32 14v40" {...p} />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {g[name] ?? g.book}
    </svg>
  );
};

// ---------- жалпы бөліктер ----------
const Header: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const a = ap(ctx, ctx.T.slides[ctx.slideIdx].start + 0.15, 0.5);
  return (
    <div style={{ position: "absolute", left: X0, top: 58, opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      <div style={{ fontSize: 22, fontWeight: 600, color: BLUE, letterSpacing: 2 }}>
        {ctx.L.label}
        {s.num ? ` · ${s.num}-БӨЛІМ` : ""}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
        {s.num ? (
          <div
            style={{
              width: 56, height: 56, borderRadius: 28, background: BLUE, color: "#fff", fontSize: 28, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}
          >
            {s.num}
          </div>
        ) : null}
        <div style={{ fontSize: 48, fontWeight: 600, color: INK, lineHeight: 1.1, maxWidth: X1 - X0 - 80 }}>{s.heading}</div>
      </div>
      <div style={{ width: 140 * a, height: 4, background: BLUE, borderRadius: 2, marginTop: 18 }} />
    </div>
  );
};

const Box: React.FC<{ ctx: Ctx; at: number; now?: boolean; style?: React.CSSProperties; children: React.ReactNode; dy?: number }> = ({
  ctx, at, now, style, children, dy = 26,
}) => {
  const a = ap(ctx, at);
  return (
    <div
      style={{
        position: "absolute",
        opacity: a,
        transform: `translateY(${(1 - a) * dy}px)`,
        transition: "none",
        ...(now ? { boxShadow: "0 14px 34px rgba(26,95,200,0.18)" } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Frac: React.FC<{ num: string; den: string; size?: number; tail?: string }> = ({ num, den, size = 26, tail = "× 100%" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "center" }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: size, fontWeight: 600 }}>
      <div style={{ padding: "0 8px 6px" }}>{num}</div>
      <div style={{ alignSelf: "stretch", height: 3, background: INK, borderRadius: 2 }} />
      <div style={{ padding: "6px 8px 0" }}>{den}</div>
    </div>
    {tail ? <div style={{ fontSize: size, fontWeight: 600, color: MUTED }}>{tail}</div> : null}
  </div>
);

// ---------- слайд түрлері ----------
const Cards4: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const st = ctx.T.slides[ctx.slideIdx].start;
  const titleIn = ap(ctx, st + 0.1, 0.6);
  const lineW = interpolate(ctx.t, [st + 0.3, st + 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const times = s.cards.map((c: Any) => ctx.cue(c.cue));
  const CW = (X1 - X0 - 28 * 3) / 4;
  const TOP = 340;
  return (
    <>
      <div style={{ position: "absolute", left: X0, top: 70, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 20}px)` }}>
        <div style={{ fontSize: 26, fontWeight: 600, color: BLUE, letterSpacing: 2 }}>{ctx.L.label}</div>
        <div style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.15, marginTop: 10, width: 1220, color: INK }}>{ctx.L.title}</div>
      </div>
      <div style={{ position: "absolute", left: X0 + CW / 2, top: TOP - 46, height: 3, width: (X1 - X0 - CW) * lineW, background: "#C9D3E3" }} />
      {s.cards.map((c: Any, i: number) => {
        const appear = spring({ frame: ctx.frame - Math.round((st + 0.5 + i * 0.25) * FPS), fps: FPS, config: { damping: 18, stiffness: 120 } });
        const on = isNow(ctx, times[i], times[i + 1] ?? 1e9) ? ap(ctx, times[i], 0.35) : 0;
        const x = X0 + i * (CW + 28);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute", left: x + CW / 2 - 25, top: TOP - 71, width: 50, height: 50, borderRadius: 25, background: BLUE,
                color: "#fff", fontSize: 24, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                transform: `scale(${appear * (1 + on * 0.15)})`, boxShadow: on > 0 ? `0 0 0 ${8 * on}px rgba(26,95,200,0.18)` : undefined,
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                position: "absolute", left: x, top: TOP, width: CW, height: 400, boxSizing: "border-box", border: `3px solid ${BLUE}`,
                background: `rgba(26,95,200,${0.1 * on + (ctx.t > times[i] ? 0.025 : 0)})`, padding: "70px 26px 0", opacity: appear,
                transform: `translateY(${(1 - appear) * 40}px) scale(${1 + on * 0.03})`,
                boxShadow: on > 0 ? `0 ${18 * on}px ${40 * on}px rgba(26,95,200,${0.18 * on})` : undefined,
              }}
            >
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Icon name={c.icon} size={92} />
              </div>
              <div style={{ marginTop: 66, fontSize: 29, fontWeight: 600, lineHeight: 1.25, whiteSpace: "pre-line", color: on > 0.5 ? BLUE : INK }}>
                {c.title}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const Defs: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.rows.map((r: Any) => ctx.cue(r.cue));
  const exT = ctx.cue(s.example.cue);
  const end = ctx.T.slides[ctx.slideIdx].speechEnd + 1;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.rows.map((r: Any, i: number) => {
        const now = isNow(ctx, times[i], times[i + 1] ?? exT);
        return (
          <Box key={i} ctx={ctx} at={times[i]} now={now} style={{
            left: X0, top: 240 + i * 176, width: 680, height: 162, boxSizing: "border-box", borderRadius: 16, padding: "16px 22px",
            background: now ? "#EEF4FF" : "#F7F9FC", border: `2px solid ${now ? BLUE : "#E1E7F0"}`, display: "flex", gap: 20,
          }}>
            <div style={{ width: 84, height: 84, borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "2px solid #DCE5F3" }}>
              <Icon name={r.icon} size={58} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: BLUE }}>{r.term}</div>
              <div style={{ fontSize: 22, color: INK, lineHeight: 1.28, marginTop: 2 }}>{r.desc}</div>
              {r.formula ? (
                <div style={{ display: "inline-block", marginTop: 8, fontSize: 21, fontWeight: 600, color: BLUE_D, background: "#DCE8FB", padding: "3px 12px", borderRadius: 8 }}>
                  {r.formula}
                </div>
              ) : null}
            </div>
          </Box>
        );
      })}
      <Box ctx={ctx} at={exT} now={isNow(ctx, exT, end)} style={{
        left: 800, top: 240, width: 500, boxSizing: "border-box", borderRadius: 18, padding: "26px 28px", background: "#fff",
        border: `3px dashed ${BLUE}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Icon name="book" size={40} />
          <div style={{ fontSize: 27, fontWeight: 700, color: BLUE }}>{s.example.title}</div>
        </div>
        {s.example.lines.map((l: Any, i: number) => {
          const lt = ctx.cue(l.cue);
          const a = ap(ctx, lt);
          return (
            <div key={i} style={{ marginTop: 26, opacity: a, transform: `translateX(${(1 - a) * 20}px)` }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>{l.text}</div>
              <div style={{ display: "inline-block", marginTop: 8, fontSize: 21, fontWeight: 600, color: "#fff", background: i === 0 ? BLUE : GREEN, padding: "3px 14px", borderRadius: 20 }}>
                {l.tag}
              </div>
            </div>
          );
        })}
      </Box>
    </>
  );
};

const Ladder: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.steps.map((r: Any) => ctx.cue(r.cue));
  const RH = 64;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.steps.map((r: Any, i: number) => {
        const now = isNow(ctx, times[i], times[i + 1] ?? 1e9);
        const minus = r.kind === "minus";
        const fin = r.kind === "final";
        const res = r.kind === "result";
        const bg = fin ? BLUE : res ? "#E6EFFD" : "#F7F9FC";
        const col = fin ? "#fff" : minus ? RED : INK;
        return (
          <Box key={i} ctx={ctx} at={times[i]} dy={-14} style={{
            left: minus ? X0 + 220 : X0 + 160, top: 236 + i * (RH + 10), width: minus ? 760 : 820, height: RH, boxSizing: "border-box",
            borderRadius: 12, background: bg, border: `2px solid ${now ? BLUE : fin ? BLUE : res ? "#B9CEF2" : "#E1E7F0"}`,
            display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px",
            boxShadow: now ? "0 10px 26px rgba(26,95,200,0.20)" : undefined,
          }}>
            <div style={{ fontSize: 28, fontWeight: fin || res ? 700 : 500, color: col }}>
              {minus ? "− " : res || fin ? "= " : ""}
              {r.label}
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, color: col }}>{r.value}</div>
          </Box>
        );
      })}
    </>
  );
};

const Formulas: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const lt = ctx.cue(s.lead.cue);
  const times = s.items.map((r: Any) => ctx.cue(r.cue));
  const exT = ctx.cue(s.example.cue);
  const CW = (X1 - X0 - 2 * 26) / 3;
  const order = [...times].sort((a, b) => a - b);
  const nextAfter = (t0: number) => [...order, exT, 1e9].filter((x) => x > t0 + 0.01).sort((a, b) => a - b)[0];
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} at={lt} style={{ left: X0, top: 236, fontSize: 28, color: MUTED, fontWeight: 500 }}>
        {s.lead.text}
      </Box>
      {s.items.map((r: Any, i: number) => {
        const now = isNow(ctx, times[i], nextAfter(times[i]));
        return (
          <Box key={i} ctx={ctx} at={times[i]} now={now} style={{
            left: X0 + i * (CW + 26), top: 300, width: CW, height: 250, boxSizing: "border-box", borderRadius: 18, padding: "24px 18px",
            background: now ? "#EEF4FF" : "#fff", border: `3px solid ${now ? BLUE : "#C9D6EC"}`, textAlign: "center",
          }}>
            <div style={{ fontSize: 27, fontWeight: 700, color: BLUE, marginBottom: 30 }}>{r.name}</div>
            <Frac num={r.num} den={r.den} size={27} />
          </Box>
        );
      })}
      <Box ctx={ctx} at={exT} now={isNow(ctx, exT, nextAfter(exT))} style={{
        left: X0, top: 580, width: X1 - X0, boxSizing: "border-box", borderRadius: 16, padding: "20px 28px", background: "#F1F7F3",
        border: `2px solid ${GREEN}`, display: "flex", alignItems: "center", gap: 26,
      }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#fff", background: GREEN, padding: "4px 14px", borderRadius: 20 }}>Мысал</div>
        <div style={{ fontSize: 32, fontWeight: 700, color: INK }}>{s.example.text}</div>
        <div style={{ fontSize: 24, color: MUTED }}>{s.example.note}</div>
      </Box>
    </>
  );
};

const Breakeven: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const ct = ctx.cue(s.chartCue);
  const ft = ctx.cue(s.fixed.cue);
  const vt = ctx.cue(s.variable.cue);
  const fo = ctx.cue(s.formula.cue);
  const ex = ctx.cue(s.example.cue);
  const draw = interpolate(ctx.t, [ct, ct + 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotA = pop(ctx, ct + 2.0);
  // график: 0..600 x 0..420; тұрақты y=300; жалпы шығын (0,300)->(600,60); түсім (0,420)->(600,0)
  const L = (x1: number, y1: number, x2: number, y2: number, color: string, w: number, dash?: string, k = draw) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    return (
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round"
        strokeDasharray={dash ?? `${len} ${len}`} strokeDashoffset={dash ? 0 : len * (1 - k)} opacity={dash ? k : 1} />
    );
  };
  // қиылысу: 420 - 0.7x = 300 - 0.4x → x = 400, y = 140
  const fixedOn = isNow(ctx, ft, vt);
  const varOn = isNow(ctx, vt, fo);
  return (
    <>
      <Header ctx={ctx} s={s} />
      <div style={{ position: "absolute", left: X0, top: 240, opacity: ap(ctx, ct) }}>
        <svg width={650} height={440} viewBox="-20 -30 740 500">
          <path d={`M400 140 L600 0 L600 60 Z`} fill={GREEN} opacity={0.14 * draw} />
          <path d={`M0 420 L0 300 L400 140 Z`} fill={RED} opacity={0.12 * draw} />
          {L(0, 300, 600, 300, fixedOn ? BLUE : "#8E99AD", fixedOn ? 5 : 3, "10 9")}
          {L(0, 300, 600, 60, varOn ? BLUE : "#E07A2E", varOn ? 6 : 4.5)}
          {L(0, 420, 600, 0, GREEN, 4.5)}
          <path d="M0 0V420H620" fill="none" stroke={INK} strokeWidth={3} />
          <circle cx={400} cy={140} r={11 * dotA} fill={BLUE} stroke="#fff" strokeWidth={3} />
          <line x1={400} y1={150} x2={400} y2={420} stroke={BLUE} strokeWidth={2} strokeDasharray="6 6" opacity={dotA} />
          <text x={400} y={444} textAnchor="middle" fontSize={20} fontWeight={700} fill={BLUE} opacity={dotA} fontFamily={fontFamily}>Q</text>
          <g fontFamily={fontFamily} fontSize={19} fontWeight={600} opacity={draw}>
            <text x={606} y={4} fill={GREEN}>Түсім</text>
            <text x={606} y={64} fill="#E07A2E">Жалпы</text>
            <text x={606} y={86} fill="#E07A2E">шығын</text>
            <text x={606} y={306} fill="#8E99AD">Тұрақты</text>
            <text x={440} y={40} fill={GREEN} fontSize={24} fontWeight={700}>ПАЙДА</text>
            <text x={18} y={334} fill={RED} fontSize={21} fontWeight={700}>ЗАЛАЛ</text>
            <text x={610} y={446} fill={MUTED} textAnchor="end">Сату көлемі →</text>
          </g>
          <text x={384} y={122} textAnchor="end" fontSize={21} fontWeight={700} fill={BLUE} opacity={dotA} fontFamily={fontFamily}>
            Залалсыздық нүктесі
          </text>
        </svg>
      </div>
      <Box ctx={ctx} at={ft} now={fixedOn} style={{
        left: 760, top: 246, width: 540, boxSizing: "border-box", borderRadius: 14, padding: "14px 20px", background: fixedOn ? "#EEF4FF" : "#F7F9FC",
        border: `2px solid ${fixedOn ? BLUE : "#E1E7F0"}`,
      }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: BLUE }}>{s.fixed.title}</div>
        <div style={{ fontSize: 22, color: INK, marginTop: 4 }}>{s.fixed.desc}</div>
      </Box>
      <Box ctx={ctx} at={vt} now={varOn} style={{
        left: 760, top: 356, width: 540, boxSizing: "border-box", borderRadius: 14, padding: "14px 20px", background: varOn ? "#FFF4EC" : "#F7F9FC",
        border: `2px solid ${varOn ? "#E07A2E" : "#E1E7F0"}`,
      }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#C7621B" }}>{s.variable.title}</div>
        <div style={{ fontSize: 22, color: INK, marginTop: 4 }}>{s.variable.desc}</div>
      </Box>
      <Box ctx={ctx} at={fo} now={isNow(ctx, fo, ex)} style={{
        left: 760, top: 470, width: 540, boxSizing: "border-box", borderRadius: 16, padding: "16px 12px", background: "#fff", border: `3px solid ${BLUE}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: BLUE }}>Q =</div>
          <Frac num={s.formula.num} den={s.formula.den} size={22} tail="" />
        </div>
      </Box>
      <Box ctx={ctx} at={ex} now={isNow(ctx, ex, 1e9)} style={{
        left: 760, top: 610, width: 540, boxSizing: "border-box", borderRadius: 16, padding: "14px 20px", background: "#F1F7F3", border: `2px solid ${GREEN}`,
      }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: INK }}>{s.example.text}</div>
        <div style={{ fontSize: 21, color: MUTED, marginTop: 4 }}>{s.example.note}</div>
      </Box>
    </>
  );
};

const Compare: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const CW = (X1 - X0 - 40) / 2;
  const all: number[] = [];
  s.cols.forEach((c: Any) => {
    all.push(ctx.cue(c.cue));
    c.items.forEach((it: Any) => all.push(ctx.cue(it.cue)));
    all.push(ctx.cue(c.plus.cue), ctx.cue(c.minus.cue));
  });
  if (s.rule) all.push(ctx.cue(s.rule.cue));
  const next = (t0: number) => [...all, 1e9].filter((x) => x > t0 + 0.01).sort((a, b) => a - b)[0];
  const RH = s.cols.some((c: Any) => c.items.length > 3) ? 50 : 66;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.cols.map((c: Any, ci: number) => {
        const x = X0 + ci * (CW + 40);
        const ht = ctx.cue(c.cue);
        let y = 316;
        const row = (key: string, txt: string, cue: string, kind: "item" | "plus" | "minus") => {
          const at = ctx.cue(cue);
          const now = isNow(ctx, at, next(at));
          const a = ap(ctx, at);
          const top = y;
          y += kind === "item" ? RH : RH + 6;
          const col = kind === "plus" ? GREEN : kind === "minus" ? RED : INK;
          return (
            <div key={key} style={{
              position: "absolute", left: 22, right: 22, top: top - 236, opacity: a, transform: `translateX(${(1 - a) * 18}px)`,
              display: "flex", alignItems: "flex-start", gap: 14, fontSize: kind === "item" ? 26 : 24, fontWeight: now ? 700 : 500, color: now ? (kind === "item" ? BLUE : col) : col,
              lineHeight: 1.25,
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: 15, flexShrink: 0, marginTop: 1, display: "flex", alignItems: "center", justifyContent: "center",
                background: kind === "item" ? (now ? BLUE : "#C9D6EC") : col, color: "#fff", fontSize: 22, fontWeight: 700,
              }}>
                {kind === "plus" ? "+" : kind === "minus" ? "−" : "•"}
              </div>
              <div>{txt}</div>
            </div>
          );
        };
        const rows = [
          ...c.items.map((it: Any, i: number) => row(`i${i}`, it.text, it.cue, "item")),
          (y += 10, null),
          row("p", c.plus.text, c.plus.cue, "plus"),
          row("m", c.minus.text, c.minus.cue, "minus"),
        ];
        const h = y - 236 + 20;
        return (
          <Box key={ci} ctx={ctx} at={ht} style={{
            left: x, top: 236, width: CW, height: h, boxSizing: "border-box", borderRadius: 18, background: "#fff",
            border: `3px solid ${ci === 0 ? BLUE : "#7A5AF8"}`,
          }}>
            <div style={{
              height: 68, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", borderRadius: "14px 14px 0 0",
              background: ci === 0 ? "#E6EFFD" : "#EFEAFE",
            }}>
              <Icon name={c.icon} size={44} color={ci === 0 ? BLUE : "#6A47E8"} />
              <div style={{ fontSize: 30, fontWeight: 700, color: ci === 0 ? BLUE : "#5A38D6" }}>{c.title}</div>
            </div>
            {rows}
          </Box>
        );
      })}
      {s.rule ? (
        <Box ctx={ctx} at={ctx.cue(s.rule.cue)} now={isNow(ctx, ctx.cue(s.rule.cue), 1e9)} style={{
          left: X0, top: 640, width: X1 - X0, boxSizing: "border-box", borderRadius: 16, padding: "18px 26px", background: "#FFF7E6",
          border: "2px solid #E5A100", fontSize: 29, fontWeight: 700, color: "#7A5200",
        }}>
          {s.rule.text}
        </Box>
      ) : null}
    </>
  );
};

const Trio: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const CW = (X1 - X0 - 2 * 26) / 3;
  const times = s.cards.map((c: Any) => ctx.cue(c.cue));
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.cards.map((c: Any, i: number) => {
        const now = isNow(ctx, times[i], times[i + 1] ?? 1e9);
        const et = ctx.cue(c.extraCue);
        const ea = ap(ctx, et);
        return (
          <Box key={i} ctx={ctx} at={times[i]} now={now} style={{
            left: X0 + i * (CW + 26), top: 240, width: CW, height: 470, boxSizing: "border-box", borderRadius: 20, padding: "30px 24px",
            background: now ? "#EEF4FF" : "#fff", border: `3px solid ${now ? BLUE : "#C9D6EC"}`,
          }}>
            <Icon name={c.icon} size={80} />
            <div style={{ fontSize: 36, fontWeight: 700, color: BLUE, marginTop: 14 }}>{c.title}</div>
            <div style={{ fontSize: 25, color: INK, marginTop: 12, lineHeight: 1.3 }}>{c.desc}</div>
            <div style={{
              position: "absolute", left: 20, right: 20, bottom: 22, opacity: ea, transform: `translateY(${(1 - ea) * 14}px)`,
              background: BLUE, color: "#fff", borderRadius: 12, padding: "12px 16px", fontSize: 22, fontWeight: 600, lineHeight: 1.3,
            }}>
              {c.extra}
            </div>
          </Box>
        );
      })}
    </>
  );
};

const List: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.items.map((c: Any) => ctx.cue(c.cue));
  const nt = ctx.cue(s.note.cue);
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.items.map((c: Any, i: number) => {
        const now = isNow(ctx, times[i], times[i + 1] ?? nt);
        return (
          <Box key={i} ctx={ctx} at={times[i]} now={now} style={{
            left: X0, top: 240 + i * 128, width: X1 - X0, height: 112, boxSizing: "border-box", borderRadius: 16, padding: "0 26px",
            background: now ? "#EEF4FF" : "#F7F9FC", border: `2px solid ${now ? BLUE : "#E1E7F0"}`, display: "flex", alignItems: "center", gap: 24,
          }}>
            <div style={{ width: 76, height: 76, borderRadius: 16, background: "#fff", border: "2px solid #DCE5F3", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={c.icon} size={54} />
            </div>
            <div>
              <div style={{ fontSize: 31, fontWeight: 700, color: BLUE }}>{c.title}</div>
              <div style={{ fontSize: 24, color: INK, marginTop: 4 }}>{c.desc}</div>
            </div>
          </Box>
        );
      })}
      <Box ctx={ctx} at={nt} style={{
        left: X0, top: 640, width: X1 - X0, boxSizing: "border-box", borderRadius: 14, padding: "16px 24px", background: "#FFF7E6",
        border: "2px solid #E5A100", fontSize: 25, fontWeight: 600, color: "#7A5200",
      }}>
        ⓘ {s.note.text}
      </Box>
    </>
  );
};

const Summary: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.points.map((c: Any) => ctx.cue(c.cue));
  const ht = ctx.cue(s.homework.cue);
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.points.map((c: Any, i: number) => {
        const now = isNow(ctx, times[i], times[i + 1] ?? ht);
        const a = pop(ctx, times[i]);
        return (
          <Box key={i} ctx={ctx} at={times[i]} style={{ left: X0, top: 240 + i * 86, width: X1 - X0, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{
              width: 50, height: 50, borderRadius: 25, background: now ? BLUE : "#DCE8FB", display: "flex", alignItems: "center", justifyContent: "center",
              transform: `scale(${a})`, flexShrink: 0,
            }}>
              <Icon name="check" size={32} color={now ? "#fff" : BLUE} />
            </div>
            <div style={{ fontSize: 30, fontWeight: now ? 700 : 500, color: now ? BLUE : INK }}>{c.text}</div>
          </Box>
        );
      })}
      <Box ctx={ctx} at={ht} style={{
        left: X0, top: 600, width: X1 - X0, boxSizing: "border-box", borderRadius: 18, padding: "22px 28px", background: BLUE,
        color: "#fff", display: "flex", alignItems: "center", gap: 20,
      }}>
        <Icon name="book" size={54} color="#fff" />
        <div>
          <div style={{ fontSize: 22, fontWeight: 600, opacity: 0.85, letterSpacing: 1 }}>ҮЙ ТАПСЫРМАСЫ</div>
          <div style={{ fontSize: 30, fontWeight: 700, marginTop: 4 }}>{s.homework.text}</div>
        </div>
      </Box>
    </>
  );
};

const KIND: Record<string, React.FC<{ ctx: Ctx; s: Any }>> = {
  cards4: Cards4, defs: Defs, ladder: Ladder, formulas: Formulas, breakeven: Breakeven, compare: Compare, trio: Trio, list: List, summary: Summary,
};

// ---------- субтитр ----------
const useChunks = (T: Timeline) =>
  React.useMemo(() => {
    const ws = T.words.filter((w) => !/^[—–-]+$/.test(w.word));
    const chunks: W[][] = [];
    let cur: W[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const nx = ws[i + 1];
      if (/[.!?,:;]$/.test(w.word) || cur.length >= 7 || !nx || nx.slide !== w.slide) {
        chunks.push(cur);
        cur = [];
      }
    });
    // өте қысқа (1 сөз) бөлікті алдыңғысына қосу
    const out: W[][] = [];
    chunks.forEach((c) => {
      const prev = out[out.length - 1];
      if (c.length === 1 && prev && prev.length < 7 && prev[0].slide === c[0].slide) prev.push(...c);
      else out.push(c);
    });
    return out;
  }, [T]);

export const Captions: React.FC<{ T: Timeline; t: number; top?: number; width?: number; size?: number }> = ({ T, t, top = 812, width = X1 + 40, size = 38 }) => {
  const chunks = useChunks(T);
  let c: W[] | undefined;
  for (let i = 0; i < chunks.length; i++) {
    const s = chunks[i][0].start - 0.15;
    const e = chunks[i + 1] ? Math.min(chunks[i + 1][0].start - 0.15, chunks[i][chunks[i].length - 1].end + 0.6) : chunks[i][chunks[i].length - 1].end + 0.6;
    if (t >= s && t < e) {
      c = chunks[i];
      break;
    }
  }
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 0, width, top, display: "flex", justifyContent: "center", fontFamily }}>
      <div style={{
        fontSize: size, fontWeight: 500, padding: "14px 30px", borderRadius: 14, background: "rgba(255,255,255,0.96)",
        boxShadow: "0 6px 24px rgba(20,40,80,0.10)", display: "flex", gap: 12, maxWidth: 1240, flexWrap: "wrap", justifyContent: "center",
      }}>
        {c.map((w, i) => {
          const spoken = t >= w.start - 0.03;
          const now = spoken && t < (c![i + 1]?.start ?? w.end + 0.25);
          return (
            <span key={i} style={{ color: now ? BLUE : spoken ? INK : "#8A93A6", fontWeight: now ? 700 : 500 }}>
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- бүкіл сабақ ----------
const LessonVideo: React.FC<{ L: Lesson; T: Timeline }> = ({ L, T }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  T.slides.forEach((s, i) => {
    if (t >= s.start) idx = i;
  });
  const prevIdx = idx > 0 && t < T.slides[idx].start + 0.45 ? idx - 1 : -1;
  const render = (i: number, opacity: number) => {
    const s = L.slides[i];
    const C = KIND[s.type];
    const ctx: Ctx = { t, frame, cue: makeCue(T, i), slideIdx: i, L, T };
    return (
      <AbsoluteFill key={i} style={{ opacity }}>
        <C ctx={ctx} s={s} />
      </AbsoluteFill>
    );
  };
  const fadeOut = prevIdx >= 0 ? interpolate(t, [T.slides[idx].start, T.slides[idx].start + 0.3], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const teacherIn = spring({ frame: frame - 3, fps: FPS, config: { damping: 200 }, durationInFrames: 16 });
  const prog = t / T.duration;
  return (
    <AbsoluteFill style={{ background: "#FFFFFF", fontFamily, color: INK }}>
      {prevIdx >= 0 ? render(prevIdx, fadeOut) : null}
      {render(idx, 1)}
      {/* сабақ барысы */}
      <div style={{ position: "absolute", left: X0, top: 1040, width: X1 - X0, height: 6, borderRadius: 3, background: "#E6EBF3" }}>
        <div style={{ width: `${prog * 100}%`, height: 6, borderRadius: 3, background: BLUE }} />
        {T.slides.slice(1).map((s, i) => (
          <div key={i} style={{ position: "absolute", left: `${(s.start / T.duration) * 100}%`, top: -3, width: 4, height: 12, borderRadius: 2, background: "#9FB3D6" }} />
        ))}
      </div>
      <div style={{
        position: "absolute", right: -30, bottom: -70, width: 615, height: 820, opacity: teacherIn,
        transform: `translateX(${(1 - teacherIn) * 60}px)`, filter: "drop-shadow(0 10px 30px rgba(20,40,80,0.18))",
      }}>
        <OffthreadVideo transparent muted src={staticFile(`sabak/${L.id}/teacher.webm`)} style={{ width: "100%", height: "100%" }} />
      </div>
      <Captions T={T} t={t} />
      <Audio src={staticFile(`sabak/${L.id}/voice.mp3`)} />
    </AbsoluteFill>
  );
};

const T09 = () => <LessonVideo L={t09lesson as Lesson} T={t09time as Timeline} />;
const T10 = () => <LessonVideo L={t10lesson as Lesson} T={t10time as Timeline} />;

export const LessonCompositions: React.FC = () => (
  <>
    <Composition id="SabakT09" component={T09} durationInFrames={Math.ceil((t09time as Timeline).duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="SabakT10" component={T10} durationInFrames={Math.ceil((t10time as Timeline).duration * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
