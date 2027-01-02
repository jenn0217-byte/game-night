"""
Puts the pictures of make.js, ../diner-guests/make.js and ../diner-guests/chef.js close together for the app:
python3 tools/diner-art/pack.py <folder> [guests]
Writes gi/diner/*.webp, a smaller copy of each for phones, and src/js/games/diner-rush/picture-places.js, which says
where every picture is and where its origin is. With `guests` only the pictures of the guests and the places are new.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

source = Path(sys.argv[1])
root = Path(__file__).resolve().parents[2]
target = root / "gi" / "diner"
(target / "phone").mkdir(parents=True, exist_ok=True)
AIR = 6
LOOKS = ["0", "1", "2", "3", "4", "mint", "berry", "sunny", "night"]
# pieces that are laid side by side keep their edges
WHOLE = {"floor", "carpet", "wall", "kitchen"}
POSES = (
    ["stand", "cross", "tired"]
    + [f"walk{k}" for k in range(6)]
    + [f"{way}{k}" for way in ("front", "back") for k in range(4)]
    + [f"{place}-{pose}" for pose in ("sit", "read", "eat", "dip", "cross", "call", "down", "tired") for place in ("side", "rear")]
)
CELL = {"left": -0.56, "top": 1.25, "scale": 240, "wide": 254, "high": 348}


def shelves(sizes, width):
    """places rectangles {name: (w, h)} in rows, the high ones first; returns {name: (x, y)} and the height"""
    places, x, y, row = {}, 0, 0, 0
    for name, (w, h) in sorted(sizes.items(), key=lambda item: (-item[1][1], item[0])):
        if x + w > width:
            x, y, row = 0, y + row + AIR, 0
        places[name] = (x, y)
        x += w + AIR
        row = max(row, h)
    return places, y + row


def tightest(sizes):
    area = sum((w + AIR) * (h + AIR) for w, h in sizes.values())
    widest = max(w for w, _ in sizes.values())
    options = [max(widest, int(area**0.5 * part / 20)) for part in range(16, 44)]
    return min(
        ((*shelves(sizes, width), width) for width in options),
        key=lambda found: (found[1] * found[2]) * (1.25 if max(found[1], found[2]) > 2000 else 1),
    )


def save(sheet, name, small, quality=84, on_phones=(78, 78)):
    sheet.save(target / f"{name}.webp", quality=quality, alpha_quality=quality, method=6)
    phone = sheet.resize((round(sheet.width * small), round(sheet.height * small)), Image.LANCZOS)
    phone.save(target / "phone" / f"{name}.webp", quality=on_phones[0], alpha_quality=on_phones[1], method=6)


def pack(pictures, name, small):
    """pictures: {name: (image, left, top)}, left and top from the origin of the thing"""
    cut = {}
    for key, (image, left, top) in pictures.items():
        box = (0, 0, *image.size) if key in WHOLE else image.getchannel("A").point(lambda a: 255 * (a > 5)).getbbox()
        cut[key] = (image.crop(box), left + box[0], top + box[1])
    spots, high, _ = tightest({key: piece[0].size for key, piece in cut.items()})
    wide = max(spots[key][0] + piece[0].width for key, piece in cut.items())
    sheet = Image.new("RGBA", (wide, high))
    places = {}
    for key, (image, left, top) in cut.items():
        if key in ("floor", "carpet", "wall"):
            # their own other edge around them, so that a smaller copy still joins without a seam
            x, y = spots[key]
            w, h = image.size
            around = Image.new("RGBA", (w + 6, h + 6))
            for dx in (-w, 0, w):
                for dy in (-h, 0, h):
                    around.paste(image, (3 + dx, 3 + dy))
            sheet.paste(around.crop((3 - min(3, x), 3 - min(3, y), w + 6, h + 6)), (max(0, x - 3), max(0, y - 3)))
        sheet.paste(image, spots[key])
        places[key] = [*spots[key], *image.size, round(left, 1), round(top, 1)]
    save(sheet, name, small)
    print(name, sheet.size)
    return {"wide": wide, "scale": 220, "places": places}


places_file = root / "src/js/games/diner-rush/picture-places.js"
START = "const PICTURE_PLACES = "
places = {}
if places_file.exists():
    # the formatter writes it as JavaScript
    as_json = ["node", "-e", f"{places_file.read_text()};console.log(JSON.stringify(PICTURE_PLACES))"]
    places = json.loads(subprocess.run(as_json, capture_output=True, text=True, check=True).stdout)


def clean(image):
    """the faintest grey around a shadow would end in a straight line at the edge of the picture"""
    image.putalpha(image.getchannel("A").point(lambda a: max(0, round((a - 14) * 255 / 241))))
    return image


def art(folder):
    corners = json.loads((source / f"art-{folder}" / "places.json").read_text())
    return {
        key: (picture if key in WHOLE else clean(picture), left, top)
        for key, (left, top) in corners.items()
        for picture in [Image.open(source / f"art-{folder}" / f"{key}.png").convert("RGBA")]
    }


if "guests" not in sys.argv:
    places["things"] = pack(art("common"), "things", 0.8)
    for r in range(5):
        places[f"place-{r}"] = pack(art(r), f"place-{r}", 0.8)
    for look in (look for look in LOOKS if (source / f"art-room-{look}" / "places.json").exists()):
        places[f"room-{look}"] = pack(art(f"room-{look}"), f"room-{look}", 0.8)
    chef = json.loads((source / "chef.json").read_text())
    sheet = Image.open(source / "chef.png").convert("RGBA")
    cell = chef["cell"]
    wide = round((cell["right"] - cell["left"]) * cell["scale"])
    places["chef"] = pack(
        {
            name: (sheet.crop((k * wide, 0, (k + 1) * wide, sheet.height)), cell["left"] * 220, -cell["top"] * 220)
            for k, name in enumerate(chef["names"])
        },
        "chef",
        0.8,
    )
    places["chef"]["hands"] = {name: [round(v * 220) for v in hand] for name, hand in chef["hands"].items()}

# the pictures of the menus: squares in rows of eight, so a page can show one with nothing but its place
ICON, ROW = 128, 8
icons = sorted((source / "art-icons").glob("*.png"))
if icons:
    board = Image.new("RGBA", (ICON * ROW, ICON * -(-len(icons) // ROW)))
    for k, picture in enumerate(icons):
        board.paste(Image.open(picture).convert("RGBA"), (k % ROW * ICON, k // ROW * ICON))
    save(board, "icons", 0.75)
    places["icons"] = [picture.stem for picture in icons]

# the restaurants and styles as small pictures, taken by views.js
views = [source / "art-views" / f"{look}.png" for look in LOOKS]
if all(view.exists() for view in views):
    first = Image.open(views[0])
    board = Image.new("RGB", (first.width * 3, first.height * 3))
    for k, view in enumerate(views):
        board.paste(Image.open(view).convert("RGB"), (k % 3 * first.width, k // 3 * first.height))
    save(board, "views", 0.75)

sheets = {picture.stem[7:]: Image.open(picture).convert("RGBA") for picture in sorted(source.glob("guests-*.png"))}
boxes = {}
for column, pose in enumerate(POSES):
    found = []
    for sheet in sheets.values():
        for row in range(sheet.height // CELL["high"]):
            corner = (column * CELL["wide"], row * CELL["high"])
            cell = sheet.crop((*corner, corner[0] + CELL["wide"], corner[1] + CELL["high"]))
            found.append(cell.getchannel("A").point(lambda a: 255 * (a > 5)).getbbox())
    found = [box for box in found if box]
    boxes[pose] = (*(min(box[k] for box in found) for k in (0, 1)), *(max(box[k] for box in found) for k in (2, 3)))
spots, high, _ = tightest({pose: (box[2] - box[0], box[3] - box[1]) for pose, box in boxes.items()})
wide = max(spots[pose][0] + box[2] - box[0] for pose, box in boxes.items())
places["guest"] = {
    "wide": wide,
    "scale": CELL["scale"],
    "places": {
        pose: [
            *spots[pose],
            box[2] - box[0],
            box[3] - box[1],
            round(box[0] + CELL["left"] * CELL["scale"], 1),
            round(box[1] - CELL["top"] * CELL["scale"], 1),
        ]
        for pose, box in boxes.items()
    },
    # the top of the head in every pose, for hats: [x, y, tilt]
    "heads": {
        kind: json.loads((source / f"heads-{kind}.json").read_text())
        for kind in ("lady", "teen", "senior")
        if (source / f"heads-{kind}.json").exists()
    },
}
print("guest", wide, high)
for kind, sheet in sheets.items():
    for row in range(sheet.height // CELL["high"]):
        picture = Image.new("RGBA", (wide, high))
        for column, pose in enumerate(POSES):
            x, y = column * CELL["wide"], row * CELL["high"]
            left, top, right, bottom = boxes[pose]
            picture.paste(sheet.crop((x + left, y + top, x + right, y + bottom)), spots[pose])
        save(picture, f"guests-{kind}-{'pgyb'[row]}", 0.7, 80, (62, 40))
places_file.write_text(
    "/* Diner Rush: where every picture is in its sheet, made by tools/diner-art/pack.py.\n"
    " * [x, y, width, height, left, top]: left and top are measured from the spot on the floor. `scale` is pixels per metre. */\n"
    + START
    + json.dumps(places)
    + ";\n"
)
