/** Обложка «Леди Будды» 1280x720: картина заставки (статуя справа, слева небо), название крупно,
 *  настоящий кофе с яйцом в кружке, штамп «67 м». Читается в превью 168x94. Стиль — общий с LaosThumb.
 *  v1 (кадр статуи + два кружка) забракован при проверке: статуя бледная, край картинки, кружки налезали. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "../LaosVisa/theme";

export const BuddhaThumb: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
    <Img src={staticFile("clips/LadyBuddha/img/gen_p14_title.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.12)", transformOrigin: "88% 30%" }} />
    <div style={{ position: "absolute", left: 30, top: 34, width: 760, textAlign: "center" }}>
      <div style={{ fontFamily: F.deco, fontSize: 150, lineHeight: 0.95, color: C.brick, letterSpacing: 2, WebkitTextStroke: `4px ${C.ink}`, textShadow: `7px 7px 0 ${C.ink}` }}>
        Леди
        <br />
        Будда
      </div>
    </div>
    <div style={{ position: "absolute", left: 120, top: 380, width: 300, height: 300, transform: "rotate(-4deg)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", border: `10px solid ${C.cream}`, boxShadow: `0 0 0 5px ${C.ink}, 0 14px 30px rgba(0,0,0,0.45)` }}>
        <Img src={staticFile("clips/LadyBuddha/img/photo_IMG_3390.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 70%" }} />
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: -26, transform: "translateX(-50%) rotate(-2deg)", whiteSpace: "nowrap", fontFamily: F.title, fontSize: 44, color: C.cream, background: C.brick, border: `4px solid ${C.ink}`, borderRadius: 10, padding: "0 20px 4px" }}>
        кофе с яйцом?!
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 520,
        top: 470,
        transform: "rotate(-9deg)",
        border: `8px solid ${C.brick}`,
        borderRadius: 16,
        padding: "4px 24px 10px",
        background: "rgba(251,246,234,0.94)",
        color: C.brick,
        fontFamily: F.title,
        textAlign: "center",
        boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ fontSize: 80, lineHeight: 1 }}>67 м</div>
      <div style={{ fontSize: 32, lineHeight: 1.05 }}>Дананг · Вьетнам</div>
    </div>
  </AbsoluteFill>
);
