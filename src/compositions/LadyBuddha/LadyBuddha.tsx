/** «Леди Будда, или Руссо туристо в сезон дождей» — выпуск 2 серии «Новые приключения Павлика» (1920x1080, 30 fps).
 *  Стиль «Бриллиантовой руки» поверх приёмов «Лаосской визы» (общие компоненты берутся из ../LaosVisa).
 *  Монтаж — public/clips/LadyBuddha/timeline.json (`python scripts/travel-build.py LadyBuddha` из beats.json),
 *  звук — одна дорожка audio.wav. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Intertitle, IrisCard, TitleScene, TvQuote } from "../LaosVisa/parts";
import { Badge, Caption, ClipSeg, EndScene, NoteScene, StillSeg, Subscribe, TopTitle } from "../LaosVisa/scenes";
import { Iris } from "../LaosVisa/fx";
import { HeightScene, LocalMap, RecipeScene, WeatherScene, ZooBadge, ZooSum } from "./extra";

export type Seg = { f: number; d: number; k: string; beat: string; src?: string; vertical?: boolean; [key: string]: unknown };
export type Timeline = { fps: number; frames: number; segs: Seg[] };
export type LadyBuddhaProps = { timeline: Timeline | null };

const FILM = "«Бриллиантовая рука», 1968";

const IrisEnd: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return <Iris p={interpolate(f, [d - 16, d - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
};

/** Графика без движения читается как зависшее видео — медленный наезд камеры (урок LaosVisa). */
const DRIFT = new Set(["note", "intertitle", "end", "weather", "height", "recipe", "zoosum"]);
const Drift: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, d], [1, 1.06]);
  const x = interpolate(f, [0, d], [0, -18]);
  return <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${z})` }}>{children}</AbsoluteFill>;
};

const SegView: React.FC<{ s: Seg; zooNames: string[] }> = ({ s, zooNames }) => {
  const p = s as Record<string, unknown>;
  switch (s.k) {
    case "clip":
      return <ClipSeg src={s.src!} vertical={s.vertical} d={s.d} fast={Boolean(p.fast)} />;
    case "still":
      return (
        <StillSeg src={s.src!} d={s.d} vertical={s.vertical} push={p.push as number | undefined} pan={p.pan as [number, number] | undefined} gen={Boolean(p.gen)} />
      );
    case "title":
      return <TitleScene art={s.src!} dur={s.d} title="Леди Будда" sub="или Руссо туристо в сезон дождей" titleSize={170} textLeft={40} />;
    case "intertitle":
      return <Intertitle kicker={p.kicker as string} lines={p.lines as string[]} sub={p.sub as string} />;
    case "card":
      return (
        <IrisCard
          src={s.src!}
          face={p.face as [number, number]}
          radius={p.r as number}
          name={p.name as string}
          sub={p.sub as string}
          wide={Boolean(p.wide)}
          side={(p.side as "left" | "right") ?? "right"}
        />
      );
    case "map":
      return <LocalMap leg={p.leg as 1 | 2} from={p.from as number} to={p.to as number} dur={s.d} label={p.label as string | undefined} />;
    case "weather":
      return <WeatherScene dur={s.d} done={Boolean(p.done)} />;
    case "height":
      return <HeightScene dur={s.d} />;
    case "recipe":
      return <RecipeScene dur={s.d} />;
    case "zoosum":
      return <ZooSum names={zooNames} />;
    case "note":
      return <NoteScene title={p.title as string} lines={p.lines as string[]} />;
    case "tv":
      return <TvQuote quote={p.quote as string} video={s.src} film={FILM} />;
    case "end":
      return <EndScene d={s.d} />;
    default:
      return <AbsoluteFill style={{ background: "#300" }} />;
  }
};

export const LadyBuddha: React.FC<LadyBuddhaProps> = ({ timeline }) => {
  if (!timeline) {
    return (
      <AbsoluteFill style={{ background: "#000", color: "#fff", fontSize: 48, justifyContent: "center", alignItems: "center" }}>
        нет timeline.json — python scripts/travel-build.py LadyBuddha
      </AbsoluteFill>
    );
  }
  // счётчик зверинца: номер вида по порядку появления
  const zooNames: string[] = [];
  const zooN = new Map<number, number>();
  timeline.segs.forEach((s, i) => {
    if (typeof s.zoo === "string" && !zooNames.includes(s.zoo)) {
      zooNames.push(s.zoo);
      zooN.set(i, zooNames.length);
    }
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {timeline.segs.map((s, i) => (
        <Sequence key={i} from={s.f} durationInFrames={s.d} premountFor={30}>
          {DRIFT.has(s.k) ? (
            <Drift d={s.d}>
              <SegView s={s} zooNames={zooNames} />
            </Drift>
          ) : (
            <SegView s={s} zooNames={zooNames} />
          )}
          {typeof s.cap === "string" && <Caption text={s.cap} />}
          {typeof s.badge === "string" && <Badge text={s.badge} />}
          {typeof s.top === "string" && <TopTitle text={s.top} />}
          {zooN.has(i) && <ZooBadge n={zooN.get(i)!} name={s.zoo as string} d={s.d} />}
          {Boolean(s.subscribe) && <Subscribe d={s.d} />}
          {Boolean(s.iris) && <IrisEnd d={s.d} />}
        </Sequence>
      ))}
      <Audio src={staticFile("clips/LadyBuddha/audio.wav")} />
    </AbsoluteFill>
  );
};
