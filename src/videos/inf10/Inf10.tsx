// Информатика 10-сынып: «§2. Компьютерлік желілердің жұмыс жасау принциптері: IP-мекенжай» (inf10_ip).
// Ақ тема + көгілдір «blueprint» торы; мұғалім жоқ — тек фондағы дауыс (Myrza) + субтитр.
// 10 және 12-слайдта дикторлық мәтіннен кейін 5 секундтық кері санақ (lesson.json → pauseAfter).
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import React from "react";
import { AbsoluteFill, Audio, Composition, interpolate, staticFile, useCurrentFrame } from "remotion";
import lessonJson from "../../../public/inf10_ip/lesson.json";
import timelineJson from "../../../public/inf10_ip/timeline.json";
import { Box, card, Ico, IconTile, nowList } from "../inf09/Inf09";
import { ap, Captions, Ctx, isNow, Lesson, makeCue, pop, Timeline } from "../sabak/Lesson";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["cyrillic", "cyrillic-ext", "latin"] });
const { fontFamily: mono } = loadMono("normal", { weights: ["500", "700"], subsets: ["latin", "cyrillic"] });

const FPS = 25;
const X0 = 90;
const X1 = 1830;
const W = X1 - X0;
const BLUE = "#1858C4";
const BLUE_L = "#EAF1FD";
const TEAL = "#0B7A84";
const TEAL_L = "#E3F4F5";
const INK = "#141B2D";
const MUTED = "#4E586C";
const LINE = "#D5DDEA";
const GREEN = "#13804F";
const GREEN_L = "#EAF7EF";
const RED = "#C62E2E";
const RED_L = "#FDEFEF";
const ORANGE = "#C25E00";
const ORANGE_L = "#FFF2E5";
const PDIR = "inf10_ip";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const L = lessonJson as unknown as Lesson & { tts: Any };
const T = timelineJson as unknown as Timeline & { draft?: boolean };

// ---------- қосымша иконкалар ----------
const Ic: React.FC<{ name: string; size?: number; color?: string; sw?: number }> = ({ name, size = 64, color = BLUE, sw = 3.4 }) => {
  const p = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<string, React.ReactNode> = {
    router: (<><rect x="6" y="34" width="52" height="18" rx="4" {...p} /><path d="M16 34l-6-16M48 34l6-16M32 34V14" {...p} /><circle cx="16" cy="43" r="2.4" fill={color} /><circle cx="25" cy="43" r="2.4" fill={color} /><path d="M38 43h12" {...p} /></>),
    route: (<><circle cx="12" cy="50" r="6" {...p} /><circle cx="52" cy="14" r="6" {...p} /><path d="M18 50h16a10 10 0 000-20H30a10 10 0 010-20h16" {...p} /></>),
    layers: (<><path d="M32 8l26 13-26 13L6 21z" {...p} /><path d="M6 32l26 13 26-13M6 43l26 13 26-13" {...p} /></>),
    envelope: (<><rect x="6" y="14" width="52" height="36" rx="4" {...p} /><path d="M6 18l26 18 26-18" {...p} /></>),
    pc: (<><rect x="6" y="10" width="52" height="34" rx="4" {...p} /><path d="M24 56h16M32 44v12" {...p} /></>),
    laptop: (<><rect x="12" y="14" width="40" height="28" rx="3" {...p} /><path d="M4 50h56l-4-8H8z" {...p} /></>),
    phone: (<><rect x="18" y="6" width="28" height="52" rx="5" {...p} /><path d="M28 50h8" {...p} /></>),
    server: (<><rect x="10" y="6" width="44" height="16" rx="3" {...p} /><rect x="10" y="24" width="44" height="16" rx="3" {...p} /><rect x="10" y="42" width="44" height="16" rx="3" {...p} /><circle cx="18" cy="14" r="2.2" fill={color} /><circle cx="18" cy="32" r="2.2" fill={color} /><circle cx="18" cy="50" r="2.2" fill={color} /></>),
    printer: (<><rect x="16" y="6" width="32" height="14" {...p} /><rect x="6" y="20" width="52" height="24" rx="4" {...p} /><rect x="16" y="36" width="32" height="20" {...p} /></>),
    camera: (<><path d="M6 20l36-8 4 14-36 8z" {...p} /><path d="M24 30l4 14h-14M14 44v12" {...p} /><circle cx="38" cy="20" r="3" {...p} /></>),
    anchor: (<><circle cx="32" cy="12" r="6" {...p} /><path d="M32 18v38M20 28h24M10 38c2 12 12 18 22 18s20-6 22-18" {...p} /></>),
    timer: (<><circle cx="32" cy="36" r="20" {...p} /><path d="M32 36V24M26 6h12M32 6v10" {...p} /></>),
    ticket: (<><path d="M6 18h52v10a6 6 0 000 12v10H6V40a6 6 0 000-12z" {...p} /><path d="M24 18v32" {...p} strokeDasharray="4 4" /></>),
    globe: (<><circle cx="32" cy="32" r="24" {...p} /><path d="M8 32h48M32 8c8 8 8 40 0 48M32 8c-8 8-8 40 0 48" {...p} /></>),
    house: (<><path d="M8 30L32 10l24 20" {...p} /><path d="M14 26v28h36V26" {...p} /><path d="M27 54V40h10v14" {...p} /></>),
    packet: (<><rect x="6" y="14" width="52" height="36" rx="4" {...p} /><path d="M6 26h52M20 14v12" {...p} /></>),
    target: (<><circle cx="32" cy="32" r="22" {...p} /><circle cx="32" cy="32" r="12" {...p} /><circle cx="32" cy="32" r="3" fill={color} /></>),
    book: (<><path d="M8 12h18a6 6 0 016 6v36a5 5 0 00-5-5H8zM56 12H38a6 6 0 00-6 6v36a5 5 0 015-5h19z" {...p} /></>),
  };
  if (!g[name]) return <Ico name={name} size={size} color={color} sw={sw} />;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {g[name]}
    </svg>
  );
};
const Tile: React.FC<{ name: string; size?: number; color?: string; bg?: string }> = ({ name, size = 84, color = BLUE, bg = BLUE_L }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <Ic name={name} size={size * 0.66} color={color} />
  </div>
);
void IconTile;

// ---------- жалпы ----------
const st0 = (ctx: Ctx) => ctx.T.slides[ctx.slideIdx].start;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const Mono: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = INK, size = 28, style }) => (
  <span style={{ fontFamily: mono, fontWeight: 700, color, fontSize: size, ...style }}>{children}</span>
);

const Header: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const a = ap(ctx, st0(ctx) + 0.15, 0.5);
  return (
    <div style={{ position: "absolute", left: X0, top: 50, opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: TEAL, letterSpacing: 2.5, fontFamily: mono }}>
        {L.label}
        {s.num ? ` · ${String(s.num).padStart(2, "0")}` : ""}
      </div>
      <div style={{ fontSize: 48, fontWeight: 700, color: INK, lineHeight: 1.1, marginTop: 8 }}>{s.heading}</div>
      <div style={{ width: 160 * a, height: 5, background: BLUE, borderRadius: 3, marginTop: 12 }} />
    </div>
  );
};

// ---------- 5 секундтық кері санақ ----------
const Countdown: React.FC<{ ctx: Ctx; s: Any; top: number }> = ({ ctx, s, top }) => {
  const sl = ctx.T.slides[ctx.slideIdx];
  const pause = s.pauseAfter ?? 5;
  const t0 = sl.speechEnd + 0.15;
  const k = lerp(ctx.t, t0, t0 + pause);
  const a = ap(ctx, t0 - 0.2, 0.35);
  const left = Math.max(0, Math.ceil(pause - (ctx.t - t0) - 1e-6));
  const n = Math.min(pause, left);
  const frac = ctx.t > t0 ? (ctx.t - t0) % 1 : 1;
  const pulse = 1 + 0.08 * Math.max(0, 1 - frac * 4);
  return (
    <div style={{
      position: "absolute", left: X0, top, width: W, height: 92, display: "flex", alignItems: "center", gap: 26, padding: "0 28px",
      borderRadius: 18, background: ORANGE_L, border: `3px solid ${ORANGE}`, boxSizing: "border-box", opacity: a, transform: `translateY(${(1 - a) * 18}px)`,
    }}>
      <div style={{ width: 66, height: 66, borderRadius: 33, background: ORANGE, color: "#fff", fontSize: 38, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pulse})`, flexShrink: 0 }}>
        {n || "✓"}
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, color: ORANGE, whiteSpace: "nowrap" }}>Ойлану уақыты</div>
      <div style={{ flex: 1, height: 18, borderRadius: 9, background: "#F6D9BD", overflow: "hidden" }}>
        <div style={{ width: `${(1 - k) * 100}%`, height: "100%", borderRadius: 9, background: ORANGE }} />
      </div>
      <Ic name="timer" size={52} color={ORANGE} />
    </div>
  );
};

// ---------- 1. Титул ----------
const TitleSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const st = st0(ctx);
  const a = ap(ctx, st + 0.2, 0.7);
  const subT = ctx.cue(s.subCue);
  const dev = [
    { x: 90, y: 90, i: "laptop" }, { x: 420, y: 70, i: "server" }, { x: 610, y: 270, i: "phone" },
    { x: 470, y: 500, i: "pc" }, { x: 110, y: 470, i: "printer" }, { x: 40, y: 280, i: "globe" },
  ];
  const C = { x: 330, y: 290 };
  const time = ctx.t - st;
  return (
    <>
      <div style={{ position: "absolute", left: X0, top: 120, width: 1000, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
        <div style={{ display: "inline-block", fontSize: 26, fontWeight: 700, color: "#fff", background: BLUE, padding: "8px 20px", borderRadius: 30 }}>{s.badge}</div>
        <div style={{ fontSize: 64, fontWeight: 800, color: INK, lineHeight: 1.12, marginTop: 28 }}>{s.title}</div>
      </div>
      {s.teacher ? (() => {
        const tT = ctx.cue(s.teacherCue);
        const inA = ap(ctx, tT - 0.2);
        const outA = ap(ctx, subT - 0.7, 0.4);
        return (
          <div style={{
            position: "absolute", left: X0, top: 590, width: 760, display: "flex", alignItems: "center", gap: 26, padding: "24px 30px",
            borderRadius: 22, background: BLUE_L, border: `3px solid ${BLUE}`, boxSizing: "border-box",
            opacity: inA * (1 - outA), transform: `translateY(${(1 - inA) * 24 - outA * 16}px)`,
          }}>
            <div style={{ width: 108, height: 108, borderRadius: 54, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width={66} height={66} viewBox="0 0 64 64">
                <circle cx="32" cy="22" r="11" fill="#fff" />
                <path d="M10 58c2-13 11-20 22-20s20 7 22 20z" fill="#fff" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: BLUE, letterSpacing: 2 }}>{s.teacherRole}</div>
              <div style={{ fontSize: 50, fontWeight: 800, color: INK, marginTop: 4 }}>{s.teacher}</div>
            </div>
          </div>
        );
      })() : null}
      <Box ctx={ctx} t={subT} style={{ left: X0, top: 600, width: 1000, display: "flex", alignItems: "center", gap: 20, padding: "22px 28px", borderRadius: 18, background: TEAL_L, borderLeft: `8px solid ${TEAL}`, boxSizing: "border-box" }}>
        <Ic name="globe" size={52} color={TEAL} />
        <div style={{ fontSize: 34, fontWeight: 700, color: INK }}>{s.subtitle}</div>
      </Box>
      <div style={{ position: "absolute", left: 1150, top: 160, transform: `scale(${pop(ctx, st + 0.4)})` }}>
        <svg width={700} height={620} viewBox="0 0 700 620">
          {dev.map((d, i) => {
            const k = lerp(ctx.t, st + 0.6 + i * 0.15, st + 1.0 + i * 0.15);
            const ph = ((time * 0.6 + i * 0.37) % 1);
            const px = C.x + (d.x + 40 - C.x) * ph;
            const py = C.y + (d.y + 40 - C.y) * ph;
            return (
              <g key={i}>
                <line x1={C.x} y1={C.y} x2={C.x + (d.x + 40 - C.x) * k} y2={C.y + (d.y + 40 - C.y) * k} stroke={BLUE} strokeWidth={3} strokeDasharray="8 6" opacity={0.7} />
                {k >= 1 ? <circle cx={px} cy={py} r={7} fill={TEAL} /> : null}
                <g transform={`translate(${d.x} ${d.y}) scale(${k})`} style={{ transformOrigin: "40px 40px" }}>
                  <rect x={0} y={0} width={80} height={80} rx={20} fill="#fff" stroke={BLUE} strokeWidth={3} />
                  <g transform="translate(12 12)">
                    <svg width={56} height={56} viewBox="0 0 64 64">
                      <Ic name={d.i} size={64} color={BLUE} />
                    </svg>
                  </g>
                </g>
              </g>
            );
          })}
          <circle cx={C.x} cy={C.y} r={68} fill={BLUE} />
          <g transform={`translate(${C.x - 40} ${C.y - 42})`}>
            <svg width={80} height={80} viewBox="0 0 64 64">
              <Ic name="router" size={64} color="#fff" />
            </svg>
          </g>
        </svg>
      </div>
    </>
  );
};

// ---------- 2. Мақсаттар ----------
const ObjectivesSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const gT = ctx.cue(s.goal.cue);
  const times = s.items.map((it: Any) => ctx.cue(it.cue));
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} t={gT} style={{ left: X0, top: 200, width: W, display: "flex", alignItems: "center", gap: 24, padding: "22px 30px", borderRadius: 18, background: BLUE, color: "#fff", boxSizing: "border-box" }}>
        <Ic name="target" size={60} color="#fff" />
        <div style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.3 }}>
          <Mono color="#fff" size={30} style={{ background: "rgba(255,255,255,0.18)", borderRadius: 8, padding: "2px 10px", marginRight: 12 }}>{s.goal.code}</Mono>
          оқу мақсаты: {s.goal.text}
        </div>
      </Box>
      {s.items.map((it: Any, i: number) => {
        const on = nowList(ctx, times, i);
        return (
          <Box key={i} ctx={ctx} t={times[i]} dx={-24} dy={0} style={{ left: X0, top: 350 + i * 160, width: W, height: 140, display: "flex", alignItems: "center", gap: 28, padding: "0 30px", ...card(on) }}>
            <div style={{ fontSize: 64, fontWeight: 800, color: on ? BLUE : "#C9D6EC", width: 60, fontFamily: mono }}>{i + 1}</div>
            <Tile name={it.icon} size={90} color={on ? "#fff" : BLUE} bg={on ? BLUE : BLUE_L} />
            <div style={{ fontSize: 38, fontWeight: 800, color: on ? BLUE : INK, width: 300 }}>{it.title}</div>
            <div style={{ fontSize: 30, color: INK, lineHeight: 1.3, flex: 1 }}>— {it.desc}</div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 3. Пошта ↔ IP ----------
const AnalogySlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const lT = ctx.cue(s.left.cue);
  const rT = ctx.cue(s.right.cue);
  const nT = ctx.cue(s.note.cue);
  const CW = 740;
  const arr = lerp(ctx.t, rT - 0.5, rT + 0.3);
  const side = (d: Any, t0: number, x: number, icon: string, color: string, bg: string, on: boolean, monoAddr: boolean) => (
    <Box ctx={ctx} t={t0} style={{ left: x, top: 210, width: CW, height: 470, padding: "28px 34px", ...card(on, color) }}>
      <div style={{ height: 170, borderRadius: 16, background: bg, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <Ic name={icon} size={120} color={color} sw={3} />
        {monoAddr ? <Mono size={44} color={color}>{d.addr}</Mono> : null}
      </div>
      <div style={{ fontSize: 38, fontWeight: 800, color, marginTop: 22 }}>{d.title}</div>
      {!monoAddr ? <div style={{ fontSize: 30, fontWeight: 700, color: INK, marginTop: 8 }}>{d.addr}</div> : null}
      <div style={{ fontSize: 28, color: INK, lineHeight: 1.35, marginTop: 10 }}>{d.desc}</div>
    </Box>
  );
  return (
    <>
      <Header ctx={ctx} s={s} />
      {side(s.left, lT, X0, "envelope", ORANGE, ORANGE_L, isNow(ctx, lT, rT), false)}
      {side(s.right, rT, X1 - CW, "pc", BLUE, BLUE_L, isNow(ctx, rT, nT), true)}
      <svg style={{ position: "absolute", left: X0 + CW + 10, top: 380 }} width={W - 2 * CW - 20} height={100} viewBox={`0 0 ${W - 2 * CW - 20} 100`}>
        <path d={`M14 50 H${14 + (W - 2 * CW - 70) * arr}`} stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
        <path d={`M${W - 2 * CW - 54} 26 L${W - 2 * CW - 30} 50 L${W - 2 * CW - 54} 74`} fill="none" stroke={TEAL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={arr} />
        <text x={(W - 2 * CW - 20) / 2} y={22} textAnchor="middle" fontFamily={fontFamily} fontSize={24} fontWeight={800} fill={TEAL} opacity={arr}>=</text>
      </svg>
      <Box ctx={ctx} t={nT} style={{ left: X0, top: 712, width: W, display: "flex", alignItems: "center", gap: 20, padding: "20px 28px", borderRadius: 16, background: TEAL_L, borderLeft: `8px solid ${TEAL}`, boxSizing: "border-box" }}>
        <Ic name="idcard" size={50} color={TEAL} />
        <div style={{ fontSize: 29, fontWeight: 600, color: INK, lineHeight: 1.3 }}>{s.note.text}</div>
      </Box>
    </>
  );
};

// ---------- 4. IPv4 октеттері ----------
const OctetsSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const oT = ctx.cue(s.octetsCue);
  const tT = ctx.cue(s.totalCue);
  const bT = s.bullets.map((b: Any) => ctx.cue(b.cue));
  const cT = ctx.cue(s.callout.cue);
  const BW = 300;
  const GAPX = 70;
  const totalW = 4 * BW + 3 * GAPX;
  const ox = X0 + (W - totalW) / 2;
  const brk = lerp(ctx.t, tT, tT + 0.8);
  return (
    <>
      <Header ctx={ctx} s={s} />
      {/* жалпы 32 бит жақшасы */}
      <div style={{ position: "absolute", left: ox, top: 200, width: totalW, opacity: brk }}>
        <div style={{ textAlign: "center", fontSize: 30, fontWeight: 800, color: TEAL }}>{s.total}</div>
        <svg width={totalW} height={34} viewBox={`0 0 ${totalW} 34`} style={{ display: "block", marginTop: 4 }}>
          <path d={`M4 32 V14 H${totalW / 2 - 14} L${totalW / 2} 2 L${totalW / 2 + 14} 14 H${totalW - 4} V32`} fill="none" stroke={TEAL} strokeWidth={4} strokeLinejoin="round" strokeDasharray={totalW * 1.2} strokeDashoffset={totalW * 1.2 * (1 - brk)} />
        </svg>
      </div>
      {s.octets.map((o: string, i: number) => {
        const k = pop(ctx, Math.min(oT, st0(ctx) + 0.6) + i * 0.25);
        const lit = ctx.t >= ctx.cue(s.bullets[1].cue) - 0.1;
        return (
          <React.Fragment key={i}>
            <div style={{
              position: "absolute", left: ox + i * (BW + GAPX), top: 290, width: BW, height: 150, borderRadius: 20, background: lit ? BLUE : "#fff",
              border: `4px solid ${BLUE}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, boxSizing: "border-box",
              boxShadow: "0 12px 30px rgba(24,88,196,0.14)",
            }}>
              <Mono size={88} color={lit ? "#fff" : BLUE}>{o}</Mono>
            </div>
            {i < 3 ? <div style={{ position: "absolute", left: ox + i * (BW + GAPX) + BW + GAPX / 2 - 12, top: 370, width: 24, height: 24, borderRadius: 12, background: INK, opacity: k }} /> : null}
            <div style={{ position: "absolute", left: ox + i * (BW + GAPX), top: 452, width: BW, textAlign: "center", fontSize: 24, fontWeight: 700, color: MUTED, opacity: ap(ctx, ctx.cue(s.bullets[2].cue) - 0.2) }}>
              <svg width={BW} height={18} viewBox={`0 0 ${BW} 18`} style={{ display: "block" }}>
                <path d={`M6 2 V10 H${BW - 6} V2`} fill="none" stroke={MUTED} strokeWidth={3} />
              </svg>
              {s.octetNote}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: X0, top: 540, width: 1000 }}>
        {s.bullets.map((b: Any, i: number) => {
          const on = nowList(ctx, [...bT, cT], i);
          return (
            <Box key={i} ctx={ctx} t={bT[i]} dx={-20} dy={0} style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, padding: "16px 24px", marginBottom: 14, ...card(on) }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: BLUE, flexShrink: 0 }} />
              <div style={{ fontSize: 29, color: INK }}>
                <b style={{ color: on ? BLUE : INK }}>{b.term}:</b> {b.text}
              </div>
            </Box>
          );
        })}
      </div>
      <Box ctx={ctx} t={cT} dx={24} dy={0} style={{ left: X0 + 1040, top: 540, width: W - 1040, height: 290, padding: "26px 30px", borderRadius: 18, background: ORANGE_L, border: `3px solid ${ORANGE}`, boxSizing: "border-box" }}>
        <div style={{ fontSize: 60, fontWeight: 800, color: ORANGE, fontFamily: mono }}>≈ 4,3 млрд</div>
        <div style={{ fontSize: 27, color: INK, lineHeight: 1.35, marginTop: 10 }}>{s.callout.text}</div>
      </Box>
    </>
  );
};

// ---------- 5. IPv4 vs IPv6 ----------
const V4V6Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const sT = ctx.cue(s.subCue);
  const gT = ctx.cue(s.scaleCue);
  const rT = s.rows.map((r: Any) => ctx.cue(r.cue));
  const grid = lerp(ctx.t, gT, gT + 2.2);
  const cols = 46;
  const rows = 9;
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} t={Math.min(sT, st0(ctx) + 0.6)} style={{ left: X0, top: 196, width: W, fontSize: 28, color: MUTED, fontWeight: 600 }}>{s.subtitle}</Box>
      {/* масштаб салыстыруы */}
      <div style={{ position: "absolute", left: X0, top: 250, width: W, height: 230, display: "flex", gap: 30, opacity: ap(ctx, gT - 0.4) }}>
        <div style={{ width: 300, borderRadius: 18, border: `3px solid ${LINE}`, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ width: 22, height: 22, background: BLUE, borderRadius: 4 }} />
          <div style={{ fontSize: 30, fontWeight: 800, color: BLUE }}>IPv4</div>
          <div style={{ fontSize: 22, color: MUTED }}>32 бит</div>
        </div>
        <div style={{ flex: 1, borderRadius: 18, border: `3px solid ${TEAL}`, background: TEAL_L, padding: "18px 24px", boxSizing: "border-box", position: "relative", overflow: "hidden" }}>
          <svg width={W - 330 - 48} height={190} viewBox={`0 0 ${cols * 30} ${rows * 20}`} preserveAspectRatio="none">
            {Array.from({ length: cols * rows }).map((_, k) => {
              const c = k % cols;
              const r = Math.floor(k / cols);
              const on = (c + r * 0.6) / (cols + rows * 0.6) <= grid;
              return <rect key={k} x={c * 30 + 4} y={r * 20 + 4} width={22} height={12} rx={3} fill={on ? TEAL : "#CDE7EA"} />;
            })}
          </svg>
          <div style={{ position: "absolute", right: 24, top: 18, fontSize: 30, fontWeight: 800, color: TEAL, background: "#fff", padding: "4px 16px", borderRadius: 12 }}>IPv6 · 128 бит</div>
        </div>
      </div>
      {/* кесте */}
      <div style={{ position: "absolute", left: X0, top: 510, width: W }}>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 800, color: "#fff", background: INK, borderRadius: "14px 14px 0 0", opacity: ap(ctx, rT[0] - 0.3) }}>
          {s.cols.map((c: string, i: number) => (
            <div key={i} style={{ padding: "14px 24px", width: i === 0 ? 300 : (W - 300) / 2, boxSizing: "border-box" }}>{c}</div>
          ))}
        </div>
        {s.rows.map((r: Any, i: number) => {
          const on = nowList(ctx, rT, i);
          const a = ap(ctx, rT[i]);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", background: on ? BLUE_L : i % 2 ? "#F7F9FC" : "#fff", borderBottom: `2px solid ${LINE}`, borderLeft: `2px solid ${LINE}`, borderRight: `2px solid ${LINE}`, opacity: a, transform: `translateY(${(1 - a) * 14}px)`, minHeight: 92 }}>
              <div style={{ width: 300, padding: "12px 24px", fontSize: 29, fontWeight: 800, color: on ? BLUE : INK, boxSizing: "border-box" }}>{r.k}</div>
              <div style={{ width: (W - 300) / 2, padding: "12px 24px", fontSize: 27, color: INK, boxSizing: "border-box" }}>{r.a}</div>
              <div style={{ width: (W - 300) / 2, padding: "12px 24px", fontSize: 27, color: TEAL, fontWeight: 700, boxSizing: "border-box" }}>{r.b}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------- 6. Желі маскасы ----------
const MaskSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const iT = Math.min(ctx.cue(s.ipCue), st0(ctx) + 0.8);
  const mT = ctx.cue(s.maskCue);
  const sT = ctx.cue(s.splitCue);
  const cT = s.cards.map((c: Any) => ctx.cue(c.cue));
  const BW = 210;
  const GX = 46;
  const ox = X0 + 260;
  const split = lerp(ctx.t, sT, sT + 1.2);
  const row = (vals: string[], top: number, t0: number, label: string, isMask: boolean) => (
    <>
      <div style={{ position: "absolute", left: X0, top: top + 30, width: 240, fontSize: 26, fontWeight: 800, color: MUTED, opacity: ap(ctx, t0) }}>{label}</div>
      {vals.map((v, i) => {
        const host = i === 3;
        const col = split > 0.5 ? (host ? ORANGE : BLUE) : isMask ? INK : BLUE;
        const bg = split > 0.5 ? (host ? ORANGE_L : BLUE_L) : "#fff";
        const k = pop(ctx, t0 + i * 0.15);
        return (
          <React.Fragment key={i}>
            <div style={{
              position: "absolute", left: ox + i * (BW + GX), top, width: BW, height: 104, borderRadius: 16, border: `4px solid ${col}`, background: bg,
              display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, boxSizing: "border-box",
            }}>
              <Mono size={60} color={col}>{v}</Mono>
            </div>
            {i < 3 ? <div style={{ position: "absolute", left: ox + i * (BW + GX) + BW + GX / 2 - 8, top: top + 60, width: 16, height: 16, borderRadius: 8, background: INK, opacity: k }} /> : null}
          </React.Fragment>
        );
      })}
    </>
  );
  const netW = 3 * BW + 2 * GX;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {/* жақшалар */}
      <div style={{ position: "absolute", left: ox, top: 196, width: 4 * BW + 3 * GX, height: 50, opacity: split }}>
        <div style={{ position: "absolute", left: 0, width: netW, textAlign: "center", fontSize: 26, fontWeight: 800, color: BLUE }}>{s.netLabel}</div>
        <div style={{ position: "absolute", left: netW + GX - 80, width: BW + 160, textAlign: "center", fontSize: 26, fontWeight: 800, color: ORANGE, whiteSpace: "nowrap" }}>{s.hostLabel}</div>
        <svg style={{ position: "absolute", top: 34 }} width={4 * BW + 3 * GX} height={18}>
          <path d={`M4 16 V4 H${netW - 4} V16`} fill="none" stroke={BLUE} strokeWidth={4} />
          <path d={`M${netW + GX + 4} 16 V4 H${netW + GX + BW - 4} V16`} fill="none" stroke={ORANGE} strokeWidth={4} />
        </svg>
      </div>
      {row(s.ip, 256, iT, "IP-мекенжай", false)}
      {/* нүктелі байланыстар */}
      <svg style={{ position: "absolute", left: ox, top: 360, opacity: ap(ctx, mT) }} width={4 * BW + 3 * GX} height={60}>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={i * (BW + GX) + BW / 2} y1={6} x2={i * (BW + GX) + BW / 2} y2={54} stroke={split > 0.5 ? (i === 3 ? ORANGE : BLUE) : MUTED} strokeWidth={4} strokeDasharray="4 8" strokeLinecap="round" />
        ))}
      </svg>
      {row(s.mask, 420, mT, "Маска", true)}
      <Box ctx={ctx} t={mT + 0.6} style={{ left: ox + 4 * BW + 3 * GX + 40, top: 420, width: X1 - (ox + 4 * BW + 3 * GX + 40), height: 104, borderRadius: 16, background: INK, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <Mono size={48} color="#fff">/24</Mono>
        <span style={{ fontSize: 22, fontWeight: 700, opacity: 0.8 }}>CIDR</span>
      </Box>
      {s.cards.map((c: Any, i: number) => {
        const on = nowList(ctx, cT, i);
        const CW = (W - 2 * 28) / 3;
        return (
          <Box key={i} ctx={ctx} t={cT[i]} style={{ left: X0 + i * (CW + 28), top: 570, width: CW, height: 300, padding: "22px 26px", ...card(on) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: on ? BLUE : INK, color: "#fff", fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: on ? BLUE : INK, lineHeight: 1.15 }}>{c.title}</div>
            </div>
            <div style={{ fontSize: 26, color: INK, lineHeight: 1.38, marginTop: 14 }}>{c.text}</div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 7. NAT топологиясы ----------
const NatSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const st = st0(ctx);
  const lT = ctx.cue(s.lanCue);
  const nT = ctx.cue(s.natCue);
  const wT = ctx.cue(s.wanCue);
  const cT = s.cols.map((c: Any) => ctx.cue(c.cue));
  const house = ap(ctx, st + 0.5);
  const lanA = ap(ctx, lT);
  const natA = pop(ctx, nT);
  const wanA = ap(ctx, wT);
  const flow = ctx.t > wT ? ((ctx.t - wT) * 0.7) % 1 : -1;
  const devs = ["laptop", "phone", "pc"];
  return (
    <>
      <Header ctx={ctx} s={s} />
      <svg style={{ position: "absolute", left: X0, top: 190 }} width={W} height={380} viewBox={`0 0 ${W} 380`}>
        {/* үй / жергілікті желі */}
        <g opacity={house}>
          <path d="M20 120 L300 20 L580 120 V360 H20 Z" fill="#F5F8FD" stroke={BLUE} strokeWidth={4} strokeLinejoin="round" />
          <text x={300} y={100} textAnchor="middle" fontFamily={fontFamily} fontSize={26} fontWeight={800} fill={BLUE}>Жергілікті желі (LAN)</text>
        </g>
        {devs.map((d, i) => {
          const y = 130 + i * 76;
          return (
            <g key={i} opacity={lanA}>
              <rect x={60} y={y} width={470} height={64} rx={14} fill="#fff" stroke={LINE} strokeWidth={2.5} />
              <g transform={`translate(72 ${y + 6})`}>
                <svg width={52} height={52} viewBox="0 0 64 64"><Ic name={d} size={64} color={BLUE} /></svg>
              </g>
              <text x={140} y={y + 42} fontFamily={mono} fontSize={28} fontWeight={700} fill={INK}>{s.lan[i]}</text>
              <line x1={530} y1={y + 32} x2={720} y2={200} stroke={BLUE} strokeWidth={3} strokeDasharray="7 6" opacity={natA} />
            </g>
          );
        })}
        {/* роутер NAT */}
        <g transform={`translate(800 200) scale(${natA})`}>
          <circle r={80} fill={TEAL} />
          <g transform="translate(-36 -48)"><svg width={72} height={72} viewBox="0 0 64 64"><Ic name="router" size={64} color="#fff" /></svg></g>
          <text y={50} textAnchor="middle" fontFamily={mono} fontSize={30} fontWeight={700} fill="#fff">NAT</text>
        </g>
        {/* сыртқы IP → ғаламтор */}
        <g opacity={wanA}>
          <line x1={880} y1={200} x2={1300} y2={200} stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
          <rect x={930} y={130} width={330} height={56} rx={28} fill={GREEN_L} stroke={GREEN} strokeWidth={3} />
          <text x={1095} y={168} textAnchor="middle" fontFamily={mono} fontSize={30} fontWeight={700} fill={GREEN}>{s.publicIp}</text>
          <text x={1095} y={250} textAnchor="middle" fontFamily={fontFamily} fontSize={24} fontWeight={700} fill={MUTED}>жалпы (сыртқы) IP</text>
          <g transform="translate(1310 80)"><svg width={240} height={240} viewBox="0 0 64 64"><Ic name="globe" size={64} color={BLUE} sw={2.4} /></svg></g>
          <text x={1430} y={350} textAnchor="middle" fontFamily={fontFamily} fontSize={26} fontWeight={800} fill={BLUE}>Ғаламтор</text>
          {flow >= 0 ? <circle cx={880 + 420 * flow} cy={200} r={11} fill={ORANGE} /> : null}
        </g>
      </svg>
      {s.cols.map((c: Any, i: number) => {
        const on = nowList(ctx, cT, i);
        const CW = (W - 2 * 28) / 3;
        const color = [BLUE, TEAL, GREEN][i];
        return (
          <Box key={i} ctx={ctx} t={cT[i]} style={{ left: X0 + i * (CW + 28), top: 600, width: CW, height: 270, padding: "20px 26px", ...card(on, color) }}>
            <div style={{ fontSize: 29, fontWeight: 800, color, lineHeight: 1.15 }}>{c.title}</div>
            <div style={{ fontSize: 26, color: INK, lineHeight: 1.38, marginTop: 12 }}>{c.text}</div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 8. Статикалық / динамикалық ----------
const StaticDynSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const lT = ctx.cue(s.left.cue);
  const rT = ctx.cue(s.right.cue);
  const li = s.left.items.map((x: Any) => ctx.cue(x.cue));
  const ri = s.right.items.map((x: Any) => ctx.cue(x.cue));
  const all = [...li, ...ri];
  const CW = (W - 34) / 2;
  const tick = (ctx.frame % 50) / 50;
  const col = (d: Any, t0: number, times: number[], x: number, color: string, bg: string, icons: string[], extra: React.ReactNode, offset: number) => (
    <Box ctx={ctx} t={t0} style={{ left: x, top: 200, width: CW, height: 680, padding: "22px 28px", ...card(isNow(ctx, t0, offset === 0 ? rT : 1e9), color) }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <div style={{ fontSize: 40, fontWeight: 800, color }}>{d.title}</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: MUTED }}>— {d.sub}</div>
      </div>
      <div style={{ height: 170, marginTop: 14, borderRadius: 16, background: bg, display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
        {icons.map((ic, k) => (
          <div key={k} style={{ transform: `scale(${pop(ctx, t0 + 0.2 + k * 0.15)})` }}>
            <Ic name={ic} size={100} color={color} sw={3} />
          </div>
        ))}
        {extra}
      </div>
      {d.items.map((it: Any, k: number) => {
        const on = nowList(ctx, all, offset + k);
        const a = ap(ctx, times[k]);
        return (
          <div key={k} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 18, padding: "14px 18px", borderRadius: 14, background: on ? bg : "#F7F9FC", border: `2px solid ${on ? color : "transparent"}`, opacity: a, transform: `translateX(${(1 - a) * -16}px)` }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: color, marginTop: 12, flexShrink: 0 }} />
            <div style={{ fontSize: 28, color: INK, lineHeight: 1.35 }}>{it.text}</div>
          </div>
        );
      })}
    </Box>
  );
  return (
    <>
      <Header ctx={ctx} s={s} />
      {col(s.left, lT, li, X0, BLUE, BLUE_L, ["server", "anchor", "camera"], null, 0)}
      {col(s.right, rT, ri, X0 + CW + 34, TEAL, TEAL_L, ["laptop", "router"], (
        <div style={{ position: "relative", transform: `scale(${pop(ctx, rT + 0.5)})` }}>
          <Ic name="ticket" size={100} color={ORANGE} sw={3} />
          <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", right: -8, top: -8 }}>
            <circle cx={20} cy={20} r={17} fill="#fff" stroke={ORANGE} strokeWidth={3} />
            <line x1={20} y1={20} x2={20 + 11 * Math.sin(tick * 2 * Math.PI)} y2={20 - 11 * Math.cos(tick * 2 * Math.PI)} stroke={ORANGE} strokeWidth={3} strokeLinecap="round" />
          </svg>
        </div>
      ), s.left.items.length)}
    </>
  );
};

// ---------- 9. Маршрутизация ----------
const RoutingSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const pT = ctx.cue(s.packetCue);
  const hT = ctx.cue(s.headerCue);
  const rT = ctx.cue(s.routeCue);
  const cT = s.cards.map((c: Any) => ctx.cue(c.cue));
  const st = st0(ctx);
  // түйіндер
  const N = {
    src: [120, 190], r1: [500, 190], r2: [860, 90], r3: [1240, 190], dst: [1620, 190],
    a1: [700, 320], a2: [1060, 320],
  } as Record<string, number[]>;
  const edges: [string, string, boolean][] = [
    ["src", "r1", true], ["r1", "r2", true], ["r2", "r3", true], ["r3", "dst", true],
    ["r1", "a1", false], ["a1", "a2", false], ["a2", "r3", false], ["r2", "a1", false], ["a2", "r2", false],
  ];
  const path = [N.src, N.r1, N.r2, N.r3, N.dst];
  const segLen = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  const tot = segLen.reduce((a, b) => a + b, 0);
  const hl = lerp(ctx.t, rT, rT + 1.2);
  const moveK = ctx.t >= pT ? ((ctx.t - pT) / 4.5) % 1 : -1;
  const at = (k: number) => {
    let d = k * tot;
    for (let i = 0; i < segLen.length; i++) {
      if (d <= segLen[i]) {
        const f = d / segLen[i];
        return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
      }
      d -= segLen[i];
    }
    return path[path.length - 1];
  };
  const pk = moveK >= 0 ? at(moveK) : null;
  const gA = ap(ctx, st + 0.4);
  return (
    <>
      <Header ctx={ctx} s={s} />
      <svg style={{ position: "absolute", left: X0, top: 196, opacity: gA }} width={W} height={400} viewBox={`0 0 ${W} 400`}>
        {edges.map(([a, b, main], i) => (
          <line key={i} x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} stroke={main ? (hl > 0 ? GREEN : "#AFC0DA") : "#D3DCEA"} strokeWidth={main ? 4 + 4 * hl : 4} strokeDasharray={main ? undefined : "8 8"} strokeLinecap="round" />
        ))}
        {(["r1", "r2", "r3", "a1", "a2"] as const).map((k, i) => {
          const main = k.startsWith("r");
          return (
            <g key={k} transform={`translate(${N[k][0]} ${N[k][1]})`}>
              <circle r={50} fill={main && hl > 0 ? GREEN : main ? BLUE : "#9AAAC4"} />
              <g transform="translate(-28 -32)"><svg width={56} height={56} viewBox="0 0 64 64"><Ic name="router" size={64} color="#fff" /></svg></g>
              {main ? <text y={36} textAnchor="middle" fontFamily={fontFamily} fontSize={18} fontWeight={800} fill="#fff">Роутер {i + 1}</text> : null}
            </g>
          );
        })}
        {[["src", "Жіберуші", s.src, "laptop"], ["dst", "Қабылдаушы", s.dst, "server"]].map(([k, lab, ip, ic]) => (
          <g key={k} transform={`translate(${N[k][0]} ${N[k][1]})`}>
            <rect x={-95} y={-60} width={190} height={120} rx={20} fill="#fff" stroke={INK} strokeWidth={3} />
            <g transform="translate(-26 -54)"><svg width={52} height={52} viewBox="0 0 64 64"><Ic name={ic} size={64} color={INK} /></svg></g>
            <text y={20} textAnchor="middle" fontFamily={fontFamily} fontSize={22} fontWeight={800} fill={INK}>{lab}</text>
            <text y={84} textAnchor="middle" fontFamily={mono} fontSize={22} fontWeight={700} fill={BLUE}>{ip}</text>
          </g>
        ))}
        {pk ? (
          <g transform={`translate(${pk[0]} ${pk[1] - 72})`}>
            <rect x={-70} y={-26} width={140} height={ctx.t >= hT ? 62 : 40} rx={8} fill={ORANGE} />
            <text y={0} textAnchor="middle" fontFamily={mono} fontSize={18} fontWeight={700} fill="#fff">ПАКЕТ</text>
            {ctx.t >= hT ? <text y={24} textAnchor="middle" fontFamily={mono} fontSize={15} fontWeight={700} fill="#fff">SRC → DST</text> : null}
          </g>
        ) : null}
      </svg>
      {s.cards.map((c: Any, i: number) => {
        const on = nowList(ctx, cT, i);
        const CW = (W - 2 * 28) / 3;
        return (
          <Box key={i} ctx={ctx} t={cT[i]} style={{ left: X0 + i * (CW + 28), top: 620, width: CW, height: 250, padding: "20px 26px", ...card(on) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Tile name={["packet", "envelope", "router"][i]} size={60} color={on ? "#fff" : BLUE} bg={on ? BLUE : BLUE_L} />
              <div style={{ fontSize: 28, fontWeight: 800, color: on ? BLUE : INK, lineHeight: 1.15 }}>{c.title}</div>
            </div>
            <div style={{ fontSize: 26, color: INK, lineHeight: 1.38, marginTop: 12 }}>— {c.text}</div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 10. 1-тапсырма ----------
const Quiz1Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const pT = Math.min(ctx.cue(s.promptCue), st0(ctx) + 0.8);
  const oT = ctx.cue(s.optionsCue);
  const OW = (W - 30) / 2;
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} t={pT} style={{ left: X0, top: 196, width: W, fontSize: 32, fontWeight: 600, color: INK }}>{s.prompt}</Box>
      {s.options.map((o: string, i: number) => (
        <div key={i} style={{
          position: "absolute", left: X0 + (i % 2) * (OW + 30), top: 270 + Math.floor(i / 2) * 200, width: OW, height: 176, display: "flex", alignItems: "center", gap: 28,
          padding: "0 34px", ...card(false), transform: `scale(${pop(ctx, oT + i * 0.3)})`,
        }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: BLUE, color: "#fff", fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
          <Mono size={56}>{o}</Mono>
          <div style={{ marginLeft: "auto", fontSize: 54, fontWeight: 800, color: "#C9D6EC" }}>?</div>
        </div>
      ))}
      <Countdown ctx={ctx} s={s} top={700} />
    </>
  );
};

// ---------- 11. 1-тапсырма жауабы ----------
const Answer1Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.results.map((r: Any) => ctx.cue(r.cue));
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.results.map((r: Any, i: number) => {
        const on = nowList(ctx, times, i);
        const color = r.ok ? GREEN : RED;
        return (
          <Box key={i} ctx={ctx} t={times[i]} dx={-24} dy={0} style={{
            left: X0, top: 205 + i * 165, width: W, height: 148, display: "flex", alignItems: "center", gap: 28, padding: "0 30px", borderRadius: 18, boxSizing: "border-box",
            background: r.ok ? GREEN_L : on ? RED_L : "#fff", border: `3px solid ${r.ok || on ? color : LINE}`,
          }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: r.ok ? GREEN : on ? RED : "#E7A4A4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Ico name={r.ok ? "check" : "x"} size={46} color="#fff" />
            </div>
            <Mono size={46} style={{ width: 520, flexShrink: 0 }}>{r.addr}</Mono>
            <div style={{ fontSize: 30, color: INK, lineHeight: 1.3 }}>
              <b style={{ color }}>{r.verdict}</b> {r.text}
            </div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 12. 2-тапсырма ----------
const Quiz2Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const tT = Math.min(ctx.cue(s.termsCue), st0(ctx) + 0.8);
  const dT = ctx.cue(s.defsCue);
  const hl = s.terms.map((x: Any) => ctx.cue(x.cue));
  const LW = 560;
  return (
    <>
      <Header ctx={ctx} s={s} />
      <Box ctx={ctx} t={tT} style={{ left: X0, top: 196, fontSize: 24, fontWeight: 800, color: MUTED, letterSpacing: 2 }}>{s.leftTitle.toUpperCase()}</Box>
      <Box ctx={ctx} t={dT} style={{ left: X0 + LW + 40, top: 196, fontSize: 24, fontWeight: 800, color: MUTED, letterSpacing: 2 }}>{s.rightTitle.toUpperCase()}</Box>
      {s.terms.map((x: Any, i: number) => {
        const sl = ctx.T.slides[ctx.slideIdx];
        const on = ctx.t < sl.speechEnd && nowList(ctx, [...hl, sl.speechEnd - 1.4], i);
        return (
          <Box key={i} ctx={ctx} t={tT + i * 0.25} dx={-20} dy={0} style={{ left: X0, top: 240 + i * 112, width: LW, height: 96, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", ...card(on) }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: on ? BLUE : INK, color: "#fff", fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: on ? BLUE : INK }}>{x.text}</div>
          </Box>
        );
      })}
      {s.defs.map((d: Any, i: number) => (
        <Box key={i} ctx={ctx} t={dT + i * 0.25} dx={20} dy={0} style={{ left: X0 + LW + 40, top: 240 + i * 112, width: W - LW - 40, height: 96, display: "flex", alignItems: "center", gap: 20, padding: "0 24px", ...card(false) }}>
          <div style={{ width: 52, height: 52, borderRadius: 12, background: TEAL, color: "#fff", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontFamily: mono }}>{d.letter}</div>
          <div style={{ fontSize: 27, color: INK, lineHeight: 1.25 }}>{d.text}</div>
        </Box>
      ))}
      <Countdown ctx={ctx} s={s} top={712} />
    </>
  );
};

// ---------- 13. 2-тапсырма жауабы ----------
const Answer2Slide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.rows.map((r: Any) => ctx.cue(r.cue));
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.rows.map((r: Any, i: number) => {
        const on = nowList(ctx, times, i);
        const link = lerp(ctx.t, times[i] + 0.1, times[i] + 0.7);
        return (
          <Box key={i} ctx={ctx} t={times[i]} dx={-24} dy={0} style={{
            left: X0, top: 205 + i * 165, width: W, height: 148, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", borderRadius: 18, boxSizing: "border-box",
            background: on ? GREEN_L : "#fff", border: `3px solid ${on ? GREEN : "#BFE3CC"}`,
          }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: INK, width: 400, flexShrink: 0 }}>{r.term}</div>
            <svg width={120} height={30} viewBox="0 0 120 30" style={{ flexShrink: 0 }}>
              <path d={`M4 15 H${4 + 96 * link}`} stroke={GREEN} strokeWidth={6} strokeLinecap="round" />
              <path d="M98 4 L114 15 L98 26" fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={link} />
            </svg>
            <div style={{ width: 74, height: 74, borderRadius: 16, background: GREEN, color: "#fff", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontFamily: mono, transform: `scale(${pop(ctx, times[i] + 0.4)})` }}>{r.letter}</div>
            <div style={{ fontSize: 28, color: INK, lineHeight: 1.3 }}>{r.text}</div>
          </Box>
        );
      })}
    </>
  );
};

// ---------- 14. Үй тапсырмасы ----------
const HomeworkSlide: React.FC<{ ctx: Ctx; s: Any }> = ({ ctx, s }) => {
  const times = s.steps.map((x: Any) => ctx.cue(x.cue));
  const cT = ctx.cue(s.closing.cue);
  const LW = 860;
  const typed = (txt: string, t0: number, cps = 22) => txt.slice(0, Math.max(0, Math.floor((ctx.t - t0) * cps)));
  const showIp = ctx.t >= times[1] + 1.6;
  return (
    <>
      <Header ctx={ctx} s={s} />
      {s.steps.map((x: Any, i: number) => {
        const on = nowList(ctx, [...times, cT], i);
        return (
          <Box key={i} ctx={ctx} t={times[i]} dx={-24} dy={0} style={{ left: X0, top: 205 + i * 168, width: LW, height: 152, display: "flex", gap: 22, padding: "18px 24px", ...card(on) }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: on ? BLUE : INK, color: "#fff", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div>
              <div style={{ fontSize: 30, fontWeight: 800, color: on ? BLUE : INK }}>{x.title}</div>
              <div style={{ fontSize: 25, color: INK, lineHeight: 1.32, marginTop: 4 }}>{x.text}</div>
            </div>
          </Box>
        );
      })}
      {/* телефон браузері */}
      <Box ctx={ctx} t={times[0]} dy={30} style={{ left: X0 + LW + 40, top: 200, width: 300, height: 520, borderRadius: 40, background: INK, padding: 14, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 28, background: "#fff", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ margin: "26px 14px 0", padding: "10px 12px", borderRadius: 20, background: "#EEF2F8", display: "flex", alignItems: "center", gap: 8 }}>
            <Ico name="lock" size={20} color={GREEN} />
            <Mono size={17}>{typed(s.site, times[0] + 0.4)}</Mono>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, opacity: ap(ctx, times[0] + 1.4) }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: MUTED }}>Your Public IP</div>
            <Mono size={26} color={GREEN}>{s.sitePublic}</Mono>
            <Ic name="globe" size={90} color={BLUE} sw={2.6} />
          </div>
        </div>
      </Box>
      {/* Windows терминалы */}
      <Box ctx={ctx} t={times[1]} dx={30} dy={0} style={{ left: X0 + LW + 370, top: 250, width: W - LW - 370, height: 420, borderRadius: 14, background: "#0C1222", overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,0.25)" }}>
        <div style={{ height: 40, background: "#E9EDF4", display: "flex", alignItems: "center", padding: "0 14px", gap: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: INK, fontFamily: mono }}>cmd</div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            {["#D4DAE4", "#D4DAE4", "#E36B6B"].map((c, k) => <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          </div>
        </div>
        <div style={{ padding: "18px 18px", fontFamily: mono, fontSize: 19, lineHeight: 1.55, color: "#D8E2F2" }}>
          <div>{typed(s.termCmd, times[1] + 0.3, 26)}<span style={{ opacity: ctx.frame % 25 < 13 ? 1 : 0 }}>▌</span></div>
          {showIp ? (
            <>
              <div style={{ color: "#8FA3C4" }}>Ethernet adapter:</div>
              <div style={{ background: "#1858C4", color: "#fff", borderRadius: 4, padding: "2px 6px", marginTop: 4, whiteSpace: "nowrap", fontSize: 19 }}>{s.termIp}</div>
              <div style={{ color: "#8FA3C4", fontSize: 17 }}>Subnet Mask . . . : 255.255.255.0</div>
            </>
          ) : null}
        </div>
      </Box>
      <Box ctx={ctx} t={cT} style={{ left: X0 + LW + 40, top: 750, width: W - LW - 40, height: 110, borderRadius: 18, background: BLUE, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, padding: "0 24px", boxSizing: "border-box" }}>
        <Ic name="globe" size={52} color="#fff" />
        <div style={{ fontSize: 30, fontWeight: 800 }}>{s.closing.text}</div>
      </Box>
    </>
  );
};

const KIND: Record<string, React.FC<{ ctx: Ctx; s: Any }>> = {
  title: TitleSlide, objectives: ObjectivesSlide, analogy: AnalogySlide, octets: OctetsSlide, v4v6: V4V6Slide, mask: MaskSlide,
  nat: NatSlide, staticdyn: StaticDynSlide, routing: RoutingSlide, quiz1: Quiz1Slide, answer1: Answer1Slide, quiz2: Quiz2Slide,
  answer2: Answer2Slide, homework: HomeworkSlide,
};

// blueprint торы
const Grid: React.FC = () => (
  <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
    <defs>
      <pattern id="g1" width={40} height={40} patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#EDF2F9" strokeWidth={1.2} />
      </pattern>
      <pattern id="g2" width={200} height={200} patternUnits="userSpaceOnUse">
        <rect width={200} height={200} fill="url(#g1)" />
        <path d="M200 0H0V200" fill="none" stroke="#E2EAF5" strokeWidth={1.6} />
      </pattern>
    </defs>
    <rect width={1920} height={1080} fill="url(#g2)" />
  </svg>
);

const Inf10: React.FC = () => {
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
      <Grid />
      {prevIdx >= 0 ? render(prevIdx, fadeOut) : null}
      {render(idx, 1)}
      <div style={{ position: "absolute", right: 60, top: 56, fontSize: 24, fontWeight: 700, color: MUTED, fontFamily: mono }}>
        {String(idx + 1).padStart(2, "0")} / {T.slides.length}
      </div>
      <div style={{ position: "absolute", left: X0, top: 1044, width: W, height: 6, borderRadius: 3, background: "#E6EBF3" }}>
        <div style={{ width: `${(t / T.duration) * 100}%`, height: 6, borderRadius: 3, background: BLUE }} />
      </div>
      <Captions T={T} t={t} top={906} width={1920} size={38} />
      {T.draft ? null : <Audio src={staticFile(`${PDIR}/voice.mp3`)} />}
    </AbsoluteFill>
  );
};

export const Inf10Composition: React.FC = () => (
  <Composition id="Inf10Ip" component={Inf10} durationInFrames={Math.ceil(T.duration * FPS)} fps={FPS} width={1920} height={1080} />
);
