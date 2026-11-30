#!/usr/bin/env python3
"""
Два настроения Жильберки для калькулятора (из фото assets/img/gilberka-peek-full.webp):
  gilberka-happy.webp — улыбается (как на фото)
  gilberka-sad.webp   — грустит: настоящий вышитый рот вырезан и перевёрнут на 180°

Ничего не перерисовывается: участок с ртом и тканью вокруг поворачивается на месте,
края участка мягко растушёваны, глаза в него не попадают.

Нужен Pillow:  python3 -m pip install pillow
Запуск из папки сайта:  python3 tools/make_gilberka_moods.py
"""
import math, os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "img", "gilberka-peek-full.webp")
OUT = os.path.join(ROOT, "assets", "img")

img = Image.open(SRC).convert("RGBA")

# координаты на фото: глаза и концы вышитой улыбки
EYE_L, EYE_R = (111, 136), (193, 53)
MOUTH_L, MOUTH_R, MOUTH_BOTTOM = (138, 150), (213, 75), (188, 127)

# ось рта и центр поворота — середина дуги
ux, uy = MOUTH_R[0] - MOUTH_L[0], MOUTH_R[1] - MOUTH_L[1]
angle = math.degrees(math.atan2(uy, ux))
mid = ((MOUTH_L[0] + MOUTH_R[0]) / 2, (MOUTH_L[1] + MOUTH_R[1]) / 2)
cx, cy = (mid[0] + MOUTH_BOTTOM[0]) / 2, (mid[1] + MOUTH_BOTTOM[1]) / 2

# вырезаем рот вместе с тканью и поворачиваем на 180° вокруг центра дуги
flipped = img.rotate(180, center=(cx, cy), resample=Image.BICUBIC)

# маска участка: вытянутый овал вдоль рта, мягкие края
half_len = math.hypot(ux, uy) / 2 + 16
half_w = 31
SS = 4
m = Image.new("L", (img.width * SS, img.height * SS))
ImageDraw.Draw(m).ellipse(((cx - half_len) * SS, (cy - half_w) * SS, (cx + half_len) * SS, (cy + half_w) * SS), fill=255)
m = m.rotate(-angle, center=(cx * SS, cy * SS), resample=Image.BICUBIC).resize(img.size, Image.LANCZOS)
m = m.filter(ImageFilter.GaussianBlur(3))

for e in (EYE_L, EYE_R):
    assert m.getpixel(e) < 10, "в участок попал глаз — уменьшите half_w / half_len"

sad = img.copy()
sad.paste(Image.composite(flipped, img, m).convert("RGB"), (0, 0), m)
sad.putalpha(img.getchannel("A"))

img.save(os.path.join(OUT, "gilberka-happy.webp"), quality=88, method=6)
sad.save(os.path.join(OUT, "gilberka-sad.webp"), quality=88, method=6)
print("ok", img.size)
