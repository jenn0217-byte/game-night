"""Turns the pictures of make.js into the small files the app loads: python3 tools/diner-guests/pack.py <folder>"""
import sys
from pathlib import Path

from PIL import Image

target = Path(__file__).resolve().parents[2] / "gi" / "diner"
# a phone shows a guest at two thirds of the full size at most: three quarters is enough and loads in half the time
phone = target / "phone"
phone.mkdir(parents=True, exist_ok=True)
for picture in Path(sys.argv[1]).glob("guests-*.png"):
    sheet = Image.open(picture)
    small = sheet.resize((sheet.width * 3 // 4, sheet.height * 3 // 4), Image.LANCZOS)
    for image, folder, quality in ((sheet, target, 82), (small, phone, 70)):
        image.save(folder / (picture.stem + ".webp"), quality=quality, alpha_quality=quality - 5, method=6)
cook = Path(sys.argv[1]) / "chef.png"
if cook.exists():
    Image.open(cook).save(target / "chef.webp", quality=85, alpha_quality=82, method=6)
