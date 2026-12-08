#!/usr/bin/env python3
"""Generate verified build-only derivatives; never write to canonical art."""
import hashlib
import io
import json
from pathlib import Path
from PIL import Image, features, __version__

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art/characters/production"
DEST = ROOT / ".generated/character-webp"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    if (__version__, features.version("webp")) != ("12.3.0", "1.6.0"):
        raise RuntimeError("Require Pillow 12.3.0 / libwebp 1.6.0")
    files = sorted(SOURCE.glob("*.png"))
    if len(files) != 140:
        raise RuntimeError(f"Expected 140 canonical PNGs, got {len(files)}")
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = DEST / "manifest.json"
    manifest.unlink(missing_ok=True)
    rows = []
    for path in files:
        source = path.read_bytes()
        with Image.open(io.BytesIO(source)) as im:
            if getattr(im, "n_frames", 1) != 1:
                raise ValueError(f"Animated image: {path.name}")
            rgba = im.convert("RGBA")
            icc = im.info.get("icc_profile")
            out = io.BytesIO()
            rgba.save(out, "WEBP", lossless=True, quality=80, method=4,
                      exact=True, icc_profile=icc)
        derivative = out.getvalue()
        with Image.open(io.BytesIO(derivative)) as decoded:
            if (decoded.size != rgba.size or
                    decoded.convert("RGBA").tobytes() != rgba.tobytes() or
                    decoded.info.get("icc_profile") != icc):
                raise ValueError(f"Decoded pixels/profile differ: {path.name}")
        if len(derivative) >= len(source):
            raise ValueError(f"Derivative not smaller: {path.name}")
        name = path.with_suffix(".webp").name
        (DEST / name).write_bytes(derivative)
        rows.append(dict(source=path.name, derivative=name,
                         source_sha256=digest(source),
                         derivative_sha256=digest(derivative),
                         rgba_sha256=digest(rgba.tobytes()),
                         width=rgba.width, height=rgba.height,
                         source_bytes=len(source), derivative_bytes=len(derivative)))
    data = dict(pillow=__version__, libwebp=features.version("webp"), assets=rows)
    manifest.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print("CHARACTER_WEBP " + json.dumps(dict(count=len(rows),
          source_bytes=sum(r["source_bytes"] for r in rows),
          derivative_bytes=sum(r["derivative_bytes"] for r in rows))))

if __name__ == "__main__":
    main()
