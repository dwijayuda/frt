#!/usr/bin/env python3
"""Recompress canonical PNG IDAT only; preserve filtered bytes and all metadata."""
import hashlib
import importlib.metadata
import io
import json
import struct
import zlib
from pathlib import Path
from PIL import Image, __version__
import zopfli.zlib

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art/characters/production"
DEST = ROOT / ".generated/character-png"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def chunks(data):
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("Not a PNG")
    offset = 8
    result = []
    while offset < len(data):
        size, kind = struct.unpack(">I4s", data[offset:offset + 8])
        end = offset + size + 12
        if end > len(data):
            raise ValueError("Truncated PNG chunk")
        payload = data[offset + 8:end - 4]
        if zlib.crc32(kind + payload) != struct.unpack(">I", data[end - 4:end])[0]:
            raise ValueError("PNG CRC mismatch")
        result.append((kind, payload, data[offset:end]))
        offset = end
    if not result or result[0][0] != b"IHDR" or result[-1][0] != b"IEND":
        raise ValueError("Invalid PNG structure")
    ids = [i for i, row in enumerate(result) if row[0] == b"IDAT"]
    if not ids or ids != list(range(ids[0], ids[-1] + 1)):
        raise ValueError("Invalid IDAT ordering")
    return result

def optimize_png(source):
    original = chunks(source)
    filtered = zlib.decompress(b"".join(row[1] for row in original if row[0] == b"IDAT"))
    compressed = zopfli.zlib.compress(filtered, numiterations=1)
    kind = b"IDAT"
    replacement = struct.pack(">I", len(compressed)) + kind + compressed + struct.pack(">I", zlib.crc32(kind + compressed))
    result = bytearray(source[:8])
    written = False
    for tag, _, raw in original:
        if tag != kind:
            result.extend(raw)
        elif not written:
            result.extend(replacement)
            written = True
    derivative = bytes(result)
    if len(derivative) >= len(source):
        derivative = source
    new = chunks(derivative)
    if [row[2] for row in original if row[0] != kind] != [row[2] for row in new if row[0] != kind]:
        raise ValueError("Non-IDAT bytes changed")
    if zlib.decompress(b"".join(row[1] for row in new if row[0] == kind)) != filtered:
        raise ValueError("Filtered scanline bytes changed")
    with Image.open(io.BytesIO(source)) as a, Image.open(io.BytesIO(derivative)) as b:
        if getattr(a, "n_frames", 1) != 1 or a.size != b.size or a.info != b.info:
            raise ValueError("PNG dimensions, frames or metadata changed")
        rgba = a.convert("RGBA").tobytes()
        if rgba != b.convert("RGBA").tobytes():
            raise ValueError("Decoded pixels changed")
        width, height = a.size
    return derivative, dict(filtered_sha256=digest(filtered), rgba_sha256=digest(rgba),
                            width=width, height=height)

def main():
    version = importlib.metadata.version("zopfli")
    if (__version__, version) != ("12.3.0", "0.4.2"):
        raise RuntimeError("Require Pillow 12.3.0 and zopfli 0.4.2")
    files = sorted(SOURCE.glob("*.png"))
    if len(files) != 140:
        raise RuntimeError(f"Expected 140 canonical PNGs, got {len(files)}")
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = DEST / "manifest.json"
    manifest.unlink(missing_ok=True)
    rows = []
    for path in files:
        source = path.read_bytes()
        derivative, proof = optimize_png(source)
        (DEST / path.name).write_bytes(derivative)
        rows.append(dict(source=path.name, derivative=path.name,
                         source_sha256=digest(source), derivative_sha256=digest(derivative),
                         source_bytes=len(source), derivative_bytes=len(derivative), **proof))
    data = dict(codec="png-idat-zopfli", pillow=__version__, zopfli=version, assets=rows)
    manifest.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print("CHARACTER_PNG " + json.dumps(dict(count=len(rows),
          source_bytes=sum(row["source_bytes"] for row in rows),
          derivative_bytes=sum(row["derivative_bytes"] for row in rows))))

if __name__ == "__main__":
    main()
