"""Extract the verified hosted Canvas build for GitHub Pages."""
import argparse
import hashlib
import json
import re
import stat
from pathlib import Path
from zipfile import ZipFile


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def stage(archive, expected_sha, source, tree, output):
    require(digest(archive.read_bytes()) == expected_sha, "Archive digest mismatch")
    require(not output.exists(), "Use a fresh staging directory")
    prefix = "dist/hosted/"
    required = {"index.html", "LICENSE", "LICENSE-CC-BY-4.0", "LICENSING.md", "dm-sans-OFL.txt",
                "instrument-serif-OFL.txt"}
    files = {}
    with ZipFile(archive) as bundle:
        names = bundle.namelist()
        require(len(names) == len(set(names)), "Duplicate ZIP entry")
        require(bundle.read("evidence/build-source.txt").decode().splitlines() == [source, tree],
                "Archive source or source tree does not match")
        manifest = {}
        for line in bundle.read("evidence/build-sha256.txt").decode().splitlines():
            sha, name = line.split("  ", 1)
            require(re.fullmatch(r"[0-9a-f]{64}", sha) and name not in manifest,
                    "Invalid build manifest entry")
            manifest[name] = sha
        standalone = "dist/living-town.html"
        hosted = [entry for entry in bundle.infolist() if entry.filename.startswith(prefix)]
        require(sum(entry.file_size for entry in hosted) < 11_959_758, "Hosted package exceeds budget")
        require({entry.filename for entry in hosted} == {name for name in manifest if name.startswith(prefix)},
                "Hosted file set differs from build manifest")
        require({name for name in names if name.startswith("dist/")} ==
                {entry.filename for entry in hosted} | {standalone},
                "Unexpected playable archive contents")
        require(set(manifest) == {entry.filename for entry in hosted} | {standalone},
                "Playable archive differs from build manifest")
        offline_entry = bundle.getinfo(standalone)
        offline = bundle.read(offline_entry)
        require(stat.S_IFMT(offline_entry.external_attr >> 16) in (0, stat.S_IFREG)
                and digest(offline) == manifest[standalone] and b'<canvas aria-hidden="true">' in offline,
                "Standalone digest or entry mismatch")
        require(b'id="offline-research"' not in offline and b'id="offline-evidence"' not in offline,
                "Retired companion embedded in standalone")
        for entry in hosted:
            name = entry.filename.removeprefix(prefix)
            require(all(re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9_.-]*", part) for part in name.split("/"))
                    and stat.S_IFMT(entry.external_attr >> 16) in (0, stat.S_IFREG), "Unsafe hosted entry")
            require(name in required or name.startswith("assets/"),
                    "Unexpected hosted path: " + name)
            data = bundle.read(entry)
            require(digest(data) == manifest[entry.filename], "Hosted digest mismatch: " + name)
            files[name] = data
    require(required <= files.keys() and b'<canvas aria-hidden="true">' in files["index.html"],
            "Missing Canvas game or license files")
    release = {"format": "town-inquiry", "source": source, "source_tree": tree, "artifact_sha256": expected_sha,
               "files": {name: digest(data) for name, data in sorted(files.items())}}
    files["canvas-release.json"] = (json.dumps(release, indent=2) + "\n").encode()
    files["source-commit.txt"] = (source + "\n").encode("ascii")
    require(sum(map(len, files.values())) < 11_959_758, "Published package exceeds budget")
    for name, data in files.items():
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    print(f"Staged {len(release['files'])} verified hosted files ({sum(map(len, files.values()))} bytes with markers)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("expected_sha")
    parser.add_argument("source")
    parser.add_argument("tree")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    stage(args.archive, args.expected_sha, args.source, args.tree, args.output)
