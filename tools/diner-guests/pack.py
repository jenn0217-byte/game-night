"""Turns the pictures of make.js into the small files the app loads: python3 tools/diner-guests/pack.py <folder>"""
import sys
from pathlib import Path

from PIL import Image

target = Path(__file__).resolve().parents[2] / "gi" / "diner"
target.mkdir(exist_ok=True)
for picture in Path(sys.argv[1]).glob("guests-*.png"):
    Image.open(picture).save(target / (picture.stem + ".webp"), quality=82, alpha_quality=80, method=6)
