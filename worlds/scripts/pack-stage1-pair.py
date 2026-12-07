"""Pack a 4×4 RGBA source sheet into two Riverside runtime art sets."""

import argparse
from collections import deque
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

FRAME_WIDTH, FRAME_HEIGHT = 96, 144
ANCHOR_X, ANCHOR_Y = 48, 140
POSES = ("idle", "travel-a", "pass", "travel-b", "read", "work", "greet", "listen")


def isolate(cel):
    """Keep the main opaque drawing and its antialiased fringe."""
    alpha = cel.getchannel("A")
    width, height = cel.size
    remaining = bytearray(alpha.point(lambda value: int(value >= 144)).tobytes())
    largest = []
    for index in range(len(remaining)):
        if not remaining[index]:
            continue
        remaining[index] = 0
        todo = deque([index])
        component = []
        while todo:
            pixel = todo.popleft()
            component.append(pixel)
            x, y = pixel % width, pixel // width
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                if 0 <= x + dx < width and 0 <= y + dy < height:
                    neighbor = pixel + dx + dy * width
                    if remaining[neighbor]:
                        remaining[neighbor] = 0
                        todo.append(neighbor)
        if len(component) > len(largest):
            largest = component
    if not largest:
        raise ValueError("No opaque character in source cell")
    mask = bytearray(width * height)
    for index in largest:
        mask[index] = 255
    core = Image.frombytes("L", cel.size, bytes(mask))
    bounds = core.getbbox()
    clean = cel.copy()
    clean.putalpha(ImageChops.multiply(alpha, core.filter(ImageFilter.MaxFilter(5))))
    return clean.crop(bounds)


def centered(cel, scale, anchor_fraction):
    width, height = (round(length * scale) for length in cel.size)
    resized = cel.resize((width, height), Image.Resampling.LANCZOS)
    frame = Image.new("RGBA", (FRAME_WIDTH, FRAME_HEIGHT))
    x = min(FRAME_WIDTH - 2 - width, max(2, ANCHOR_X - round(width * anchor_fraction)))
    frame.paste(resized, (x, ANCHOR_Y - height))
    return frame


def portrait(idle):
    head_height = round(idle.height * 0.43)
    head = idle.crop((0, 0, idle.width, head_height))
    head = head.crop(head.getbbox())
    head.thumbnail((116, 116), Image.Resampling.LANCZOS)
    result = Image.new("RGBA", (128, 128))
    result.paste(head, ((128 - head.width) // 2, 128 - head.height))
    return result


def pack(source, output, keys, target_heights):
    with Image.open(source) as sheet:
        if sheet.mode != "RGBA":
            raise ValueError("Expected the original RGBA source")
        xs = [round(sheet.width * i / 4) for i in range(5)]
        ys = [round(sheet.height * i / 4) for i in range(5)]
        for n, (key, target) in enumerate(zip(keys, target_heights, strict=True)):
            cels = [
                isolate(sheet.crop((xs[col], ys[row], xs[col + 1], ys[row + 1])))
                for row in (n * 2, n * 2 + 1)
                for col in range(4)
            ]
            # One scale preserves body proportions across all eight drawings.
            scale = min(
                target / cels[0].height,
                (FRAME_WIDTH - 4) / max(cel.width for cel in cels),
                (ANCHOR_Y - 3) / max(cel.height for cel in cels),
            )
            for kind, start in (("walk", 0), ("activities", 4)):
                atlas = Image.new("RGBA", (FRAME_WIDTH * 4, FRAME_HEIGHT))
                for index, cel in enumerate(cels[start:start + 4]):
                    # Anchor seated figures between their torso and the chair.
                    anchor_fraction = 0.46 if start == 4 and index < 2 else 0.5
                    frame = centered(cel, scale, anchor_fraction)
                    atlas.paste(frame, (FRAME_WIDTH * index, 0))
                atlas.save(output / f"{key}-{kind}.png")
            portrait(cels[0]).save(output / f"{key}-portrait.png")
            sizes = ", ".join(f"{pose} {round(cel.height * scale)}px" for pose, cel in zip(POSES, cels, strict=True))
            print(f"{key}: {sizes}")


def revise(source, output, originals, keys, travel, activities, listen):
    """Apply selected redraws, leaving unrelated atlas cels byte-for-byte intact."""
    with Image.open(source) as sheet:
        if sheet.mode != "RGBA":
            raise ValueError("Expected the original RGBA source")
        xs = [round(sheet.width * i / 4) for i in range(5)]
        ys = [round(sheet.height * i / 4) for i in range(5)]
        for row, key in enumerate(keys):
            cels = [
                isolate(sheet.crop((xs[col], ys[row], xs[col + 1], ys[row + 1])))
                for col in range(4)
            ]
            walk = Image.open(originals / f"{key}-walk.png").convert("RGBA")
            idle = walk.crop((0, 0, FRAME_WIDTH, FRAME_HEIGHT))
            _, top, _, bottom = idle.getchannel("A").point(lambda a: int(a >= 32)).getbbox()
            # Scale against the redraw's standing cel. Shorter seated cels then
            # retain their drawn relationship to the standing body.
            stand = bottom - top
            scale = min(
                stand / cels[3].height,
                (FRAME_WIDTH - 4) / max(cel.width for cel in cels),
                (ANCHOR_Y - 3) / max(cel.height for cel in cels),
            )
            if key in travel:
                walk.paste(centered(cels[0], scale, 0.5), (FRAME_WIDTH * 2, 0))
                walk.save(output / f"{key}-walk-r2.png")
            if key in activities:
                art = Image.open(originals / f"{key}-activities.png").convert("RGBA")
                for index in (0, 1):
                    art.paste(centered(cels[index + 1], scale, 0.46), (FRAME_WIDTH * index, 0))
                if key in listen:
                    art.paste(centered(cels[3], scale, 0.5), (FRAME_WIDTH * 3, 0))
                art.save(output / f"{key}-activities-r2.png")
            print(f"{key}: original idle {stand}px, redraw read/work "
                  f"{round(cels[1].height * scale)}px/{round(cels[2].height * scale)}px")


def revise_passing(source, output, originals, key):
    """Use the approved top-left variant in a 2×2 passing-pose redraw."""
    with Image.open(source) as sheet:
        if sheet.mode != "RGBA":
            raise ValueError("Expected the original RGBA source")
        cel = isolate(sheet.crop((0, 0, sheet.width // 2, sheet.height // 2)))
    with Image.open(originals / f"{key}-walk.png") as published:
        walk = published.convert("RGBA")
    idle = walk.crop((0, 0, FRAME_WIDTH, FRAME_HEIGHT))
    _, top, _, bottom = idle.getchannel("A").point(lambda a: int(a >= 32)).getbbox()
    scale = min((bottom - top) / cel.height, (FRAME_WIDTH - 4) / cel.width)
    walk.paste(centered(cel, scale, 0.5), (FRAME_WIDTH * 2, 0))
    walk.save(output / f"{key}-walk-r2.png")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("keys", nargs="+")
    parser.add_argument("--heights", nargs=2, type=int, default=(128, 128))
    parser.add_argument("--revise-from", type=Path, help="Read original art from this directory, with one resident per source row")
    parser.add_argument("--travel", nargs="*", default=[])
    parser.add_argument("--activities", nargs="*", default=[])
    parser.add_argument("--listen", nargs="*", default=[])
    parser.add_argument("--passing-only", action="store_true", help="Pack the top-left pass variant for one resident")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if args.passing_only:
        if not args.revise_from or len(args.keys) != 1:
            parser.error("Passing redraws require --revise-from and one resident key")
        revise_passing(args.source, args.output, args.revise_from, args.keys[0])
    elif args.revise_from:
        if len(args.keys) != 4:
            parser.error("Revision sheets require four resident keys")
        revise(args.source, args.output, args.revise_from, args.keys, args.travel, args.activities, args.listen)
    else:
        if len(args.keys) != 2:
            parser.error("Paired sheets require two resident keys")
        pack(args.source, args.output, args.keys, args.heights)
