"""Verify and stage ONLY the exact, approved Stage 3.5c artifacts for Pages rehearsal."""
import argparse
import hashlib
import json
import stat
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit
from zipfile import ZipFile

APPROVED = "e1aa14c2b8171af44fb8b821c302c29c7594f998"
HOSTED_SHA = "b7cf6d387789d34450bc73f6058754006d74dd9455951044a27abaafed309c94"
OFFLINE_SHA = "ded9292c147329707fe2094409d87993360a694add51ad02d46008a88a195164"
REQUIRED = {"index.html", "mark.svg", "LICENSE", "LICENSE-CC-BY-4.0", "LICENSING.md",
            "dm-sans-OFL.txt", "instrument-serif-OFL.txt", "evidence/index.html",
            "evidence/styles.css", "evidence/app.mjs"}

def require(condition, message):
    if not condition:
        raise ValueError(message)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def verify_zip(path, expected_hash, count, total):
    require(digest(path.read_bytes()) == expected_hash, f"Unapproved archive: {path}")
    with ZipFile(path) as archive:
        entries = archive.infolist()
        require(len(entries) == count and sum(e.file_size for e in entries) == total,
                "Unexpected archive inventory")
        require(archive.testzip() is None, "ZIP CRC failure")
        files = {}
        for entry in entries:
            name = entry.filename
            part = PurePosixPath(name)
            mode = stat.S_IFMT(entry.external_attr >> 16)
            require(not entry.is_dir() and not part.is_absolute() and
                    all(p not in ("", ".", "..") for p in name.split("/")) and
                    not any(c in name for c in ("\\", ":", "\x00")) and
                    mode in (0, stat.S_IFREG), f"Unsafe archive entry: {name}")
            require(name not in files, f"Duplicate file: {name}")
            files[name] = archive.read(entry)
        return files

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag in ("script", "img", "link"):
            target = values.get("href" if tag == "link" else "src")
            if target:
                self.refs.append(target)

def verify_html(files, name):
    parser = References()
    parser.feed(files[name].decode("utf-8"))
    for ref in parser.refs:
        parsed = urlsplit(ref)
        if parsed.scheme == "data":
            continue
        require(not parsed.scheme and not parsed.netloc and not parsed.path.startswith("/"),
                f"Non-relative dependency in {name}: {ref}")
        resolved = PurePosixPath(name).parent / parsed.path
        require(".." not in resolved.parts and resolved.as_posix() in files,
                f"Missing local dependency in {name}: {ref}")

def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("hosted", type=Path)
    cli.add_argument("offline", type=Path)
    cli.add_argument("output", type=Path)
    args = cli.parse_args()
    files = verify_zip(args.hosted, HOSTED_SHA, 184, 11756292)
    standalone = verify_zip(args.offline, OFFLINE_SHA, 1, 15402166)
    require(REQUIRED <= files.keys(), "Missing evidence or attribution")
    require(all(name in REQUIRED or name.startswith(("assets/", "evidence/")) for name in files),
            "Unexpected hosted root content")
    require("fieldwork.html" not in files and set(standalone) == {"fieldwork.html"},
            "Offline distribution must stay separate")
    require(sum(len(data) for data in files.values()) < 12000000, "Hosted size budget")
    verify_html(files, "index.html")
    # Evidence is the unchanged existing static laboratory; verify its module and stylesheet.
    for name in ("evidence/app.mjs", "evidence/styles.css"):
        require(files[name], f"Empty evidence asset: {name}")
    require(not args.output.exists(), "Output already exists; use a fresh staging directory")
    site = args.output / "frt" / "worlds" / "play"
    site.mkdir(parents=True)
    for name, data in sorted(files.items()):
        path = site / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    # Separate public download candidate; never include the standalone archive in the hosted game tree.
    downloads = site.parent / "downloads"
    downloads.mkdir()
    (downloads / "frt-worlds-offline.zip").write_bytes(args.offline.read_bytes())
    manifest = {"game_path": "/frt/worlds/play/",
                "offline_path": "/frt/worlds/downloads/frt-worlds-offline.zip",
                "approved_commit": APPROVED, "hosted_sha256": HOSTED_SHA,
                "offline_sha256": OFFLINE_SHA, "hosted_bytes": sum(map(len, files.values())),
                "files": {name: {"bytes": len(data), "sha256": digest(data)}
                          for name, data in sorted(files.items())}}
    (args.output / "release-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(json.dumps({k: v for k, v in manifest.items() if k != "files"}, indent=2))

if __name__ == "__main__":
    main()
