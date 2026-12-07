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


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("keys", nargs=2)
    parser.add_argument("--heights", nargs=2, type=int, default=(128, 128))
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    pack(args.source, args.output, args.keys, args.heights)
