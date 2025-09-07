#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent / "out" / "media"
OUT.mkdir(parents=True, exist_ok=True)

def gen_placeholder(name: str, color=(14,165,233)):
    img = Image.new('RGB', (1024, 768), color)
    d = ImageDraw.Draw(img)
    d.text((20, 20), name, fill=(255,255,255))
    p = OUT / f"{name}.jpg"
    img.save(p, quality=88)
    print("wrote", p)

if __name__ == "__main__":
    gen_placeholder("panel_good")
    gen_placeholder("panel_fail", (220,38,38))


