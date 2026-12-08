"""Stage a verified online Worlds preview without modifying the research site."""
import argparse
import hashlib
import json
import re
import stat
from pathlib import Path
from zipfile import ZipFile

def require(ok, message):
    if not ok:
        raise ValueError(message)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("expected_sha")
    parser.add_argument("source_commit")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    require(re.fullmatch(r"[0-9a-f]{64}", args.expected_sha), "Invalid archive digest")
    require(re.fullmatch(r"[0-9a-f]{40}", args.source_commit), "Invalid source SHA")
    require(digest(args.archive.read_bytes()) == args.expected_sha, "Archive digest mismatch")
    require(not args.output.exists(), "Use a fresh staging directory")
    files = {}
    with ZipFile(args.archive) as z:
        entries = z.infolist()
        require(sum(e.file_size for e in entries) < 11959758, "Hosted budget exceeded")
        require(z.testzip() is None, "ZIP CRC failure")
        for entry in entries:
            name = entry.filename
            require(not entry.is_dir() and not any(p in ("", ".", "..") for p in name.split("/")) and
                    not any(c in name for c in ("\\", ":", "\x00")) and
                    stat.S_IFMT(entry.external_attr >> 16) in (0, stat.S_IFREG), "Unsafe ZIP entry")
            require(name not in files, "Duplicate file")
            files[name] = z.read(entry)
    required = {"index.html", "mark.svg", "LICENSE", "LICENSE-CC-BY-4.0", "LICENSING.md",
                "dm-sans-OFL.txt", "instrument-serif-OFL.txt", "evidence/index.html",
                "evidence/styles.css", "evidence/app.mjs"}
    require(required <= files.keys(), "Missing game, evidence or license files")
    require(all(name in required or name.startswith(("assets/", "evidence/")) for name in files),
            "Unexpected hosted content")
    approved = {name: {"bytes":len(data), "sha256":digest(data)} for name,data in sorted(files.items())}
    # Only compatibility metadata is added. No offline payload or stale assets.
    files["source-commit.txt"] = (args.source_commit+"\n").encode("ascii")
    files["fieldwork.html"] = b'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FRT Worlds</title><main><h1>FRT Worlds online</h1><p>The current preview is published online. A public offline download is deferred.</p><p><a href="./">Play FRT Worlds</a> | <a href="../../">Research documentation</a></p></main></html>\n'
    total = sum(map(len, files.values()))
    require(total < 11959758 and total < 12000000, "Publication exceeds accepted size budget")
    args.output.mkdir(parents=True)
    for name,data in sorted(files.items()):
        target = args.output / name
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(data)
    require(all(digest((args.output/name).read_bytes()) == row["sha256"] for name,row in approved.items()),
            "Staging changed approved bytes")
    manifest = {"source_commit":args.source_commit, "archive_sha256":args.expected_sha,
                "hosted_bytes":sum(row["bytes"] for row in approved.values()),
                "published_bytes":total, "approved_files":approved,
                "compatibility_files":{name:{"bytes":len(files[name]),"sha256":digest(files[name])}
                                       for name in ("source-commit.txt","fieldwork.html")}}
    print(json.dumps(manifest,indent=2))

if __name__ == "__main__":
    main()
