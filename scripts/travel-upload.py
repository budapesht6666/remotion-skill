"""Пакет на выкатку длинного тревел-ролика -> out/<Comp>/upload.md: названия, описание с главами, атрибуция, теги, настройки.

    python scripts/travel-upload.py LadyBuddha

Тексты — src/compositions/<Comp>/upload.json (titles, about, chapters {beat: название}, film, tags, hashtags, notes).
Главы — начала битов из timeline.json; авторы стока — из public/clips/<Comp>/stock/manifest.json по фактически
использованным файлам; музыка — по трекам из beats.json (CC BY 4.0 требует строку атрибуции в описании).
Обобщённая копия scripts/laos-upload.py.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMP = sys.argv[1]
PUB = ROOT / f"public/clips/{COMP}"
OUT = ROOT / f"out/{COMP}"
TL = json.loads((PUB / "timeline.json").read_text(encoding="utf-8"))
BEATS = json.loads((ROOT / f"src/compositions/{COMP}/beats.json").read_text(encoding="utf-8"))["beats"]
U = json.loads((ROOT / f"src/compositions/{COMP}/upload.json").read_text(encoding="utf-8"))

# ключ трека в travel.json -> название у Kevin MacLeod (incompetech.com, CC BY 4.0)
MUSIC_TITLES = {"duck": "Fluffing a Duck", "monkeys": "Monkeys Spinning Monkeys", "snitch": "Sneaky Snitch",
                "villagers": "Thatched Villagers", "wallpaper": "Wallpaper", "rag": "Maple Leaf Rag", "wholesome": "Wholesome"}


def ts(frame):
    s = int(frame / TL["fps"])
    return f"{s // 60}:{s % 60:02d}"


def main():
    starts = {}
    for s in TL["segs"]:
        starts.setdefault(s["beat"], s["f"])
    chapters = "\n".join(f"{ts(starts[b])} {name}" for b, name in U["chapters"].items() if b in starts)
    used_stock = {v["src"].split(":", 1)[1] for b in BEATS for v in b["v"] if str(v.get("src", "")).startswith("stock:")}
    stock = []
    if used_stock:
        manifest = json.loads((PUB / "stock/manifest.json").read_text(encoding="utf-8"))
        stock = sorted({f"{m['credit']} — {m['creditUrl']}" for m in manifest if m["file"] in used_stock})
    tracks = [b["music"]["track"] for b in BEATS if b.get("music")]
    music = "\n".join(f'Music: "{MUSIC_TITLES[k]}" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0 — '
                      "https://creativecommons.org/licenses/by/4.0/" for k in dict.fromkeys(tracks))
    dur = TL["frames"] / TL["fps"]
    titles = "\n".join(f"{i + 1}. {t}" for i, t in enumerate(U["titles"]))
    extra = "\n".join(U.get("credits", []))
    text = f"""# {U['name']} — пакет на выкатку

- Канал: {U['channel']}
- Видео: `out/{COMP}/<имя>-vN.mp4` (последняя версия), длина {int(dur // 60)}:{int(dur % 60):02d}
- Субтитры: `public/clips/{COMP}/subs.ru.srt` — загрузить в Студии как русские субтитры
- Обложка: `out/{COMP}/cover.jpg`

## Название (варианты, до 100 знаков, хэштеги в конце)
{titles}

## Описание
{U['about']}

Главы:
{chapters}

{U['film']}

{music}

{"Сток: " + "; ".join(stock) if stock else ""}
{extra}

{U['hashtags']}

## Теги
{U['tags']}

## Настройки
{U['notes']}
"""
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "upload.md").write_text(text, encoding="utf-8")
    print(chapters)


if __name__ == "__main__":
    main()
