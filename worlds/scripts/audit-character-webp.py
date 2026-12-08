#!/usr/bin/env python3
"""Read-only Stage 3.5b experiment over an exact CI hosted build or combined ZIP.

Requires Pillow 12.3.0 with libwebp 1.6.0. No source/build files are modified.
Rejects any mismatch, animated input, unexpected asset count or larger output.
"""
import argparse
import hashlib
import io
import json
import re
import zipfile
from pathlib import Path
from PIL import Image, features, __version__

def audit(archive):
    if __version__ != "12.3.0" or features.version("webp") != "1.6.0":
        raise RuntimeError("Use Pillow 12.3.0 / libwebp 1.6.0")
    rows = []
    with zipfile.ZipFile(archive) as z:
        names = sorted(n for n in z.namelist() if re.fullmatch(
            r"assets/[^/]+-(?:portrait|activities|walk)(?:-r\d+)?-[^/]+\.png", n))
        if len(names) != 140 or len(set(names)) != 140:
            raise ValueError(f"Expected 140 unique production character images, got {len(names)}")
        for name in names:
            source = z.read(name)
            with Image.open(io.BytesIO(source)) as im:
                if getattr(im, "n_frames", 1) != 1:
                    raise ValueError(f"Animated image: {name}")
                rgba = im.convert("RGBA")
                icc = im.info.get("icc_profile")
                out = io.BytesIO()
                rgba.save(out, format="WEBP", lossless=True, quality=80,
                          method=4, exact=True, icc_profile=icc)
            derivative = out.getvalue()
            with Image.open(io.BytesIO(derivative)) as decoded:
                if (decoded.size != rgba.size or
                        decoded.convert("RGBA").tobytes() != rgba.tobytes() or
                        decoded.info.get("icc_profile") != icc):
                    raise ValueError(f"Decoded pixels/profile differ: {name}")
            if len(derivative) >= len(source):
                raise ValueError(f"Derivative not smaller: {name}")
            rows.append(dict(name=name, width=rgba.width, height=rgba.height,
                             source_bytes=len(source), derivative_bytes=len(derivative),
                             source_sha256=hashlib.sha256(source).hexdigest(),
                             derivative_sha256=hashlib.sha256(derivative).hexdigest(),
                             rgba_sha256=hashlib.sha256(rgba.tobytes()).hexdigest()))
        hosted = sum(i.file_size for i in z.infolist() if i.filename != "fieldwork.html")
    before = sum(r["source_bytes"] for r in rows)
    after = sum(r["derivative_bytes"] for r in rows)
    return dict(pillow=__version__, libwebp=features.version("webp"),
                archive_sha256=hashlib.file_digest(open(archive, "rb"), "sha256").hexdigest(),
                count=len(rows), source_bytes=before, derivative_bytes=after,
                hosted_bytes=hosted, projected_hosted_bytes=hosted-before+after,
                assets=rows)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    print(json.dumps(audit(args.archive), indent=2))
