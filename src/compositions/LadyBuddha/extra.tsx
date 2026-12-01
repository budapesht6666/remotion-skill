/** Сцены «Леди Будды», которых нет в «Лаосской визе»: карта Сон Тра, погода Москва/Дананг, рост статуи,
 *  рецепт яичного кофе, счётчик «зверинца». Палитра и шрифты — общие с LaosVisa (theme.ts). */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { getLength, getPointAtLength } from "@remotion/paths";
import { C, F, H, W } from "../LaosVisa/theme";
import { FilmLook, Warmth } from "../LaosVisa/fx";
import { GEO } from "./geo";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const pop = (f: number, at: number) => interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });

/* ---------- Карта: Дананг -> Сон Тра -> кафе ---------- */
const Bike: React.FC<{ x: number; y: number; flip: boolean }> = ({ x, y, flip }) => (
  <g transform={`translate(${x},${y - 18}) scale(${flip ? -1.3 : 1.3},1.3)`}>
    <circle cx={-16} cy={10} r={9} fill={C.ink} />
    <circle cx={16} cy={10} r={9} fill={C.ink} />
    <circle cx={-16} cy={10} r={4} fill={C.cream} />
    <circle cx={16} cy={10} r={4} fill={C.cream} />
    <path d="M-20,2 L-4,-4 L14,-4 L20,4 L-20,6 Z" fill={C.brick} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M14,-4 L18,-16 L24,-17" stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx={-4} cy={-18} r={7} fill={C.mustard} stroke={C.ink} strokeWidth={2.5} />
  </g>
);

const Pin: React.FC<{ x: number; y: number; label: string; dx: number; dy: number; o?: number; color?: string }> = ({ x, y, label, dx, dy, o = 1, color = C.brick }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={13} fill={color} stroke={C.ink} strokeWidth={4} />
    <text x={x + dx} y={y + dy} fontFamily={F.hand} fontSize={52} fill={C.ink} stroke={C.paper} strokeWidth={8} paintOrder="stroke">
      {label}
    </text>
  </g>
);

export const LocalMap: React.FC<{ leg: 1 | 2; from: number; to: number; dur: number; label?: string }> = ({ leg, from, to, dur, label }) => {
  const f = useCurrentFrame();
  const route = leg === 1 ? GEO.route1 : GEO.route2;
  const len = getLength(route);
  const p = interpolate(f, [10, dur - 12], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const L = len * p;
  const pt = getPointAtLength(route, Math.max(1, L)) ?? { x: 0, y: 0 };
  const pt2 = getPointAtLength(route, Math.max(0, L - 30)) ?? pt;
  const flip = pt.x < pt2.x;
  const z = interpolate(f, [0, dur], [1.02, 1.07]);
  const P = GEO.pts;
  const monkey = label === "monkey" ? interpolate(f, [12, 26], [0, 1], { ...clamp, easing: ease }) : 0;
  const tag = leg === 2 ? interpolate(f, [dur - 30, dur - 18], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: C.sea }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ transform: `scale(${z})`, transformOrigin: "60% 45%" }}>
        <defs>
          <pattern id="lb-waves" width="90" height="40" patternUnits="userSpaceOnUse">
            <path d="M5,25 q10,-10 20,0 t20,0" stroke="#5f9c92" strokeWidth={3} fill="none" />
          </pattern>
          <pattern id="lb-forest" width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx="8" cy="8" r="5" fill={C.olive} opacity={0.55} />
            <circle cx="20" cy="19" r="4" fill={C.teal} opacity={0.45} />
          </pattern>
          <clipPath id="lb-sontra">
            <ellipse cx={P.sontra[0] + 60} cy={P.sontra[1] - 40} rx={420} ry={230} />
          </clipPath>
          <mask id="lb-reveal">
            <path d={route} stroke="#fff" strokeWidth={14} fill="none" strokeDasharray={len} strokeDashoffset={len - L} />
          </mask>
        </defs>
        <rect width={W} height={H} fill="url(#lb-waves)" opacity={0.6} />
        {GEO.land.map((d, i) => (
          <path key={i} d={d} fill={C.paper} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        ))}
        <g clipPath="url(#lb-sontra)">
          {GEO.land.map((d, i) => (
            <path key={i} d={d} fill="url(#lb-forest)" />
          ))}
        </g>
        <text x={1120} y={660} fontFamily={F.title} fontSize={54} letterSpacing={16} fill={C.ink} opacity={0.3}>
          ВОСТОЧНОЕ МОРЕ
        </text>
        <text x={330} y={330} fontFamily={F.title} fontSize={44} letterSpacing={12} fill={C.ink} opacity={0.3}>
          ЗАЛИВ ДАНАНГ
        </text>
        <text x={P.sontra[0] - 30} y={P.sontra[1] - 120} fontFamily={F.title} fontSize={54} letterSpacing={8} fill={C.ink} opacity={0.55}>
          СОН ТРА
        </text>
        <path d={route} stroke={C.brick} strokeWidth={7} fill="none" strokeDasharray="18 13" strokeLinecap="round" mask="url(#lb-reveal)" />
        <Pin x={P.city[0]} y={P.city[1]} label="Дананг" dx={-200} dy={70} />
        <Pin x={P.pagoda[0]} y={P.pagoda[1]} label="Леди Будда" dx={20} dy={70} color={C.cream} />
        <g>
          <rect x={P.banco[0] - 16} y={P.banco[1] - 16} width={32} height={32} fill="url(#lb-chess)" stroke={C.ink} strokeWidth={3} />
          <pattern id="lb-chess" width="16" height="16" patternUnits="userSpaceOnUse" x={P.banco[0] - 16} y={P.banco[1] - 16}>
            <rect width="8" height="8" fill={C.ink} />
            <rect x="8" y="8" width="8" height="8" fill={C.ink} />
            <rect x="8" width="8" height="8" fill={C.cream} />
            <rect y="8" width="8" height="8" fill={C.cream} />
          </pattern>
          <text x={P.banco[0] + 30} y={P.banco[1] - 18} fontFamily={F.hand} fontSize={44} fill={C.ink} stroke={C.paper} strokeWidth={7} paintOrder="stroke">
            пик Бан Ко
          </text>
        </g>
        {leg === 2 && <Pin x={P.cafe[0]} y={P.cafe[1]} label="Annap Coffee" dx={-330} dy={-24} color={C.mustard} />}
        {monkey > 0 && (
          <g opacity={monkey} transform={`translate(${P.sontra[0] - 330},${P.sontra[1] + 10}) rotate(-6) scale(${0.85 + 0.15 * monkey})`}>
            <rect x={0} y={-62} width={560} height={84} rx={12} fill={C.cream} stroke={C.ink} strokeWidth={4} />
            <text x={280} y={0} textAnchor="middle" fontFamily={F.hand} fontSize={60} fill={C.brick}>
              «Обезьянья гора»
            </text>
          </g>
        )}
        <Bike x={pt.x} y={pt.y} flip={flip} />
      </svg>
      {tag > 0 && (
        <div style={{ position: "absolute", left: 90, bottom: 90, opacity: tag, background: C.ink, color: C.cream, borderRadius: 16, padding: "10px 30px", fontFamily: F.mono, fontSize: 60, border: `4px solid ${C.cream}` }}>
          10 км · 21 мин
        </div>
      )}
      <div style={{ position: "absolute", right: 24, bottom: 10, fontFamily: F.hand, fontSize: 24, color: C.ink, opacity: 0.6 }}>© OpenStreetMap</div>
      <FilmLook grain={0.1} vignette={0.4} scratches={0.12} />
    </AbsoluteFill>
  );
};

/* ---------- Погода: Москва против Дананга ---------- */
const Snow: React.FC<{ n: number; w: number }> = ({ n, w }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const x0 = random(`sx${i}`) * w;
        const sp = 2 + random(`ss${i}`) * 3;
        const y = (random(`sy${i}`) * H + f * sp) % (H + 40) - 20;
        const x = x0 + Math.sin((f + i * 17) / 30) * 14;
        const r = 3 + random(`sr${i}`) * 6;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: "#fff", opacity: 0.85 }} />;
      })}
    </>
  );
};

export const WeatherScene: React.FC<{ dur: number; done?: boolean }> = ({ dur, done }) => {
  const f = useCurrentFrame();
  const right = done ? 1 : interpolate(f, [dur * 0.55, dur * 0.55 + 14], [0, 1], { ...clamp, easing: ease });
  const a = pop(f, done ? -20 : 4);
  const rays = (f * 0.6) % 360;
  return (
    <AbsoluteFill style={{ background: "#26384f", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, background: "linear-gradient(#3b5878, #9db3c8)", overflow: "hidden" }}>
        <Snow n={70} w={W / 2} />
        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", color: C.cream, transform: `scale(${a})` }}>
          <div style={{ fontFamily: F.title, fontSize: 84, letterSpacing: 10 }}>МОСКВА</div>
          <div style={{ fontFamily: F.deco, fontSize: 250, lineHeight: 1 }}>−2°</div>
          <div style={{ fontFamily: F.hand, fontSize: 64 }}>снег, 5 см за день</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, background: "linear-gradient(#f6c75b, #f2e6c9)", transform: `translateX(${(1 - right) * W / 2}px)`, overflow: "hidden" }}>
        <svg width={W / 2} height={H} style={{ position: "absolute" }}>
          <g transform={`translate(${W / 4},${150}) rotate(${rays})`}>
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} x={-6} y={-260} width={12} height={110} rx={6} fill={C.brick} opacity={0.35} transform={`rotate(${(i * 360) / 14})`} />
            ))}
            <circle r={110} fill={C.brick} opacity={0.75} />
          </g>
        </svg>
        <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", color: C.ink }}>
          <div style={{ fontFamily: F.title, fontSize: 84, letterSpacing: 10 }}>ДАНАНГ</div>
          <div style={{ fontFamily: F.deco, fontSize: 250, lineHeight: 1, color: C.brick }}>+28°</div>
          <div style={{ fontFamily: F.hand, fontSize: 64 }}>солнце! (наконец-то)</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: W / 2 - 3, top: 0, width: 6, height: H, background: C.ink, opacity: right }} />
      <div style={{ position: "absolute", bottom: 30, right: 60, fontFamily: F.hand, fontSize: 36, color: C.ink, opacity: 0.7 * right }}>
        24 ноября 2026
      </div>
      <FilmLook grain={0.1} vignette={0.4} scratches={0.1} />
    </AbsoluteFill>
  );
};

/* ---------- Рост статуи: 67 м против 20-этажного дома ---------- */
export const HeightScene: React.FC<{ dur: number; img?: string }> = ({ dur, img = "clips/LadyBuddha/img/statue_full.jpg" }) => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [4, 36], [0, 1], { ...clamp, easing: ease });
  const base = 960;
  const mPx = 12.4; // пикселей на метр
  const facts = [
    { at: 36, big: "67 м", small: "как 20-этажный дом" },
    { at: 120, big: "Ø 35 м", small: "лотос-постамент" },
    { at: 192, big: "17 × 21", small: "этажей внутри × статуй Будды на каждом" },
  ];
  const floors = Math.round(20 * grow);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={120} y1={base} x2={980} y2={base} stroke={C.ink} strokeWidth={5} />
        {/* линейка */}
        <line x1={170} y1={base} x2={170} y2={base - 67 * mPx * grow} stroke={C.brick} strokeWidth={6} />
        {[0, 10, 20, 30, 40, 50, 60].map((m) => (
          <g key={m} opacity={67 * grow >= m ? 1 : 0}>
            <line x1={155} y1={base - m * mPx} x2={185} y2={base - m * mPx} stroke={C.brick} strokeWidth={4} />
            <text x={140} y={base - m * mPx + 12} textAnchor="end" fontFamily={F.mono} fontSize={30} fill={C.brick}>
              {m}
            </text>
          </g>
        ))}
        {/* дом 20 этажей по 3.3 м */}
        {Array.from({ length: floors }, (_, i) => (
          <g key={i}>
            <rect x={300} y={base - (i + 1) * 3.3 * mPx} width={220} height={3.3 * mPx} fill={C.paperDark} stroke={C.ink} strokeWidth={2.5} />
            <rect x={322} y={base - (i + 1) * 3.3 * mPx + 10} width={40} height={18} fill={C.cream} stroke={C.ink} strokeWidth={1.5} />
            <rect x={390} y={base - (i + 1) * 3.3 * mPx + 10} width={40} height={18} fill={C.cream} stroke={C.ink} strokeWidth={1.5} />
            <rect x={458} y={base - (i + 1) * 3.3 * mPx + 10} width={40} height={18} fill={C.cream} stroke={C.ink} strokeWidth={1.5} />
          </g>
        ))}
        <text x={410} y={base + 60} textAnchor="middle" fontFamily={F.hand} fontSize={42} fill={C.ink}>
          20 этажей
        </text>
        <text x={820} y={base + 60} textAnchor="middle" fontFamily={F.hand} fontSize={42} fill={C.ink}>
          Леди Будда
        </text>
      </svg>
      {/* настоящая статуя (кадр 3383, от макушки до основания) — высота на линейке 67 м; <Img> ждёт загрузку, svg <image> нет */}
      <Img
        src={staticFile(img)}
        style={{
          position: "absolute",
          left: 820 - (67 * mPx * 520) / 880 / 2,
          top: base - 67 * mPx,
          height: 67 * mPx,
          width: (67 * mPx * 520) / 880,
          clipPath: `inset(${(1 - grow) * 100}% 0 0 0)`,
          borderRadius: 8,
          boxShadow: "0 0 0 4px #1d1a16",
        }}
      />
      <div style={{ position: "absolute", left: 1080, top: 170, width: 760 }}>
        {facts.map((x, i) => {
          const o = pop(f, x.at * (dur / 260 > 1 ? 1 : dur / 260));
          return (
            <div key={i} style={{ marginBottom: 54, transform: `scale(${o})`, transformOrigin: "left center", opacity: Math.min(1, o) }}>
              <div style={{ fontFamily: F.deco, fontSize: 130, color: C.brick, lineHeight: 1 }}>{x.big}</div>
              <div style={{ fontFamily: F.hand, fontSize: 52, color: C.ink, lineHeight: 1.05 }}>{x.small}</div>
            </div>
          );
        })}
      </div>
      <Warmth />
      <FilmLook grain={0.1} vignette={0.4} scratches={0.1} />
    </AbsoluteFill>
  );
};

/* ---------- Рецепт яичного кофе ---------- */
export const RecipeScene: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const steps = [
    { at: 18, t: "желток" },
    { at: 54, t: "сахар" },
    { at: 90, t: "немного сгущёнки" },
    { at: 126, t: "взбить в крем" },
    { at: 162, t: "снизу — крепкий кофе" },
  ];
  const k = Math.min(1, dur / 210);
  const coffee = interpolate(f, [162 * k, 190 * k], [0, 1], clamp);
  const cream = interpolate(f, [18 * k, 140 * k], [0, 1], clamp);
  const whisk = Math.sin(f / 2.2) * 18 * (f > 126 * k - 30 && f < 162 * k ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: C.teal }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform="translate(560,170)">
          {/* стакан */}
          <path d="M-210,0 L-170,720 L170,720 L210,0 Z" fill="rgba(255,255,255,0.18)" stroke={C.cream} strokeWidth={8} strokeLinejoin="round" />
          <clipPath id="lb-glass">
            <path d="M-206,4 L-167,716 L167,716 L206,4 Z" />
          </clipPath>
          <g clipPath="url(#lb-glass)">
            <rect x={-230} y={720 - 330 * coffee} width={460} height={330} fill="#3b2216" />
            <rect x={-230} y={390 - 300 * cream - (1 - coffee) * 0} width={460} height={300 * cream + 4} fill="#f2c45a" />
            <path d={`M-230,${390 - 300 * cream} q60,-30 115,0 t115,0 t115,0 t115,0`} fill="#f7d98a" opacity={cream} />
          </g>
          {/* венчик */}
          <g transform={`translate(${whisk},-60) rotate(${whisk / 2})`} opacity={f > 120 * k && f < 165 * k ? 1 : 0}>
            <line x1={0} y1={-200} x2={0} y2={60} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
            <ellipse cx={0} cy={110} rx={40} ry={70} fill="none" stroke={C.ink} strokeWidth={5} />
            <ellipse cx={0} cy={110} rx={18} ry={70} fill="none" stroke={C.ink} strokeWidth={5} />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 980, top: 150, width: 860, color: C.cream }}>
        <div style={{ fontFamily: F.title, fontSize: 80, marginBottom: 24 }}>Кофе с яйцом</div>
        {steps.map((s, i) => {
          const o = pop(f, s.at * k);
          return (
            <div key={i} style={{ fontFamily: F.hand, fontSize: 70, lineHeight: 1.15, transform: `scale(${o})`, transformOrigin: "left center", opacity: Math.min(1, o) }}>
              {i + 1}. {s.t}
            </div>
          );
        })}
      </div>
      <FilmLook grain={0.1} vignette={0.4} scratches={0.1} />
    </AbsoluteFill>
  );
};

/* ---------- Зверинец: счётчик в углу и итог ---------- */
export const ZooBadge: React.FC<{ n: number; name: string; d: number }> = ({ n, name, d }) => {
  const f = useCurrentFrame();
  const show = Math.min(d, 96);
  const o = interpolate(f, [0, 8, show - 10, show], [0, 1, 1, 0], clamp);
  const s = pop(f, 0);
  return (
    <div style={{ position: "absolute", right: 50, top: 46, opacity: o, transform: `rotate(3deg) scale(${0.85 + 0.15 * s})`, transformOrigin: "right top" }}>
      <div style={{ background: C.cream, border: `5px solid ${C.ink}`, borderRadius: 14, padding: "8px 26px", boxShadow: "0 10px 24px rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: F.title, fontSize: 34, color: C.ink, letterSpacing: 4 }}>ЗВЕРИНЕЦ ЛЕДИ БУДДЫ</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <div style={{ fontFamily: F.deco, fontSize: 92, color: C.brick, lineHeight: 1 }}>{n}</div>
          <div style={{ fontFamily: F.hand, fontSize: 52, color: C.ink }}>+ {name}</div>
        </div>
      </div>
    </div>
  );
};

export const ZooSum: React.FC<{ names: string[] }> = ({ names }) => {
  const f = useCurrentFrame();
  const stamp = interpolate(f, [names.length * 5 + 10, names.length * 5 + 18], [2.4, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: C.olive, justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 1240, padding: "50px 70px", background: "#fff6c8", transform: "rotate(-1.5deg)", boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: F.title, fontSize: 76, color: C.brick, marginBottom: 14 }}>Зверинец Леди Будды</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "4px 30px" }}>
          {names.map((n, i) => (
            <div key={n} style={{ fontFamily: F.hand, fontSize: 60, color: C.ink, opacity: interpolate(f, [i * 5, i * 5 + 6], [0, 1], clamp) }}>
              • {n}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: F.deco, fontSize: 100, color: C.ink }}>{names.length} видов</div>
          <div style={{ fontFamily: F.title, fontSize: 58, color: C.brick, border: `6px solid ${C.brick}`, borderRadius: 12, padding: "4px 24px", transform: `rotate(-8deg) scale(${stamp})`, opacity: stamp < 2.3 ? 1 : 0 }}>
            лангуров: 0
          </div>
        </div>
      </div>
      <FilmLook grain={0.1} vignette={0.4} scratches={0.08} />
    </AbsoluteFill>
  );
};
