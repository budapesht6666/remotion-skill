"""Проверка готового длинного ролика перед показом.

    python scripts/travel-qa.py LadyBuddha out/LadyBuddha/lady-buddha-v3.mp4

Что меряет: фризы (freezedetect ≥1.5 c), уникальные кадры (mpdecimate), громкость (цель −16 LUFS),
синхрон звука рендера с audio.wav (ожидается +42.7 мс: дорожка заранее сдвинута на задержку Remotion),
планы со скоростью < 0.98 (замедленный клип = повтор кадров, микрофризы), повторы исходников в beats.json,
контактный лист out/<Comp>/_render_sheet*.jpg (кадр раз в 3 c) — смотреть глазами.
"""
import collections
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
COMP, VIDEO = sys.argv[1], ROOT / sys.argv[2]
PUB = ROOT / f"public/clips/{COMP}"
OUT = VIDEO.parent


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, errors="ignore")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    t = json.loads((PUB / "timeline.json").read_text(encoding="utf-8"))
    beats = json.loads((ROOT / f"src/compositions/{COMP}/beats.json").read_text(encoding="utf-8"))["beats"]

    fr = run(["ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vf", "freezedetect=n=0.002:d=1.5", "-map", "0:v", "-f", "null", "-"]).stderr
    freezes = [l.split("freeze_start: ")[1].strip() for l in fr.splitlines() if "freeze_start" in l]
    print(f"фризы ≥1.5 c: {len(freezes)} {freezes[:10]}")

    md = run(["ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vf", "mpdecimate", "-map", "0:v", "-f", "null", "-"]).stderr
    uniq = int(md.rsplit("frame=", 1)[1].split()[0])
    print(f"уникальных кадров: {uniq} из {t['frames']} ({uniq / t['frames'] * 100:.1f} %; картинки с медленным наездом дают «дубли» — это норма)")

    ld = run(["ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vn", "-af", "loudnorm=print_format=summary", "-f", "null", "-"]).stderr
    print("громкость:", " | ".join(l.strip() for l in ld.splitlines() if "Input Integrated" in l or "Input True Peak" in l))

    def pcm(p, ss, d):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(d), "-i", str(p), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                             capture_output=True).stdout
        return np.frombuffer(raw, np.float32)
    lags = []
    for ss in (30, t["frames"] / 60, t["frames"] / 30 - 40):
        a, b = pcm(VIDEO, ss - 1, 12), pcm(PUB / "audio.wav", ss, 8)   # окно длиннее шаблона, иначе 'valid' меняет их местами
        lags.append(round((np.argmax(np.correlate(a, b, "valid")) / 16000 - 1) * 1000, 1))
    print(f"синхрон (мс, ожидается +42.7): {lags}")

    slow = [(s["beat"], s["src"].split("/")[-1], round(s["speed"], 2)) for s in t["segs"] if s["k"] == "clip" and s.get("speed", 1) < 0.98]
    print(f"замедленные планы: {slow}")

    use = collections.defaultdict(list)
    for b in beats:
        for v in b["v"]:
            if v.get("src"):
                use[v["src"]].append((v["t"][0], v["t"][1] or 999, b["id"]) if v["k"] == "clip" else (None, None, b["id"]))
    rep = []
    for src, lst in use.items():
        for i in range(len(lst)):
            for j in range(i + 1, len(lst)):
                a, b = lst[i], lst[j]
                if a[0] is None or min(a[1], b[1]) - max(a[0], b[0]) > 0.05:
                    rep.append(f"{src}: {a[2]} & {b[2]}")
    print(f"повторы исходников: {len(rep)} {rep}")

    sheet = OUT / "sheet"
    sheet.mkdir(exist_ok=True)
    for f in sheet.glob("*.jpg"):
        f.unlink()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(VIDEO), "-vf", "fps=1/3,scale=320:180", str(sheet / "%04d.jpg")], check=True)
    fs = sorted(sheet.glob("*.jpg"))
    for part in range(0, len(fs), 80):
        sub = fs[part:part + 80]
        c = Image.new("RGB", (8 * 320, ((len(sub) + 7) // 8) * 180))
        d = ImageDraw.Draw(c)
        for i, f in enumerate(sub):
            x, y = i % 8 * 320, i // 8 * 180
            c.paste(Image.open(f), (x, y))
            s = (part + i) * 3
            d.rectangle([x, y, x + 52, y + 16], fill="black")
            d.text((x + 2, y + 2), f"{s // 60}:{s % 60:02d}", fill="yellow")
        c.save(OUT / f"_render_sheet{part // 80 + 1}.jpg", quality=80)
    print(f"контактные листы: {OUT}/_render_sheet*.jpg")


if __name__ == "__main__":
    main()
