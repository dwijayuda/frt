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


def stage(archive, expected_sha, source, tree, output, artifact_prefix=""):
    require(digest(archive.read_bytes()) == expected_sha, "Archive digest mismatch")
    require(not output.exists(), "Use a fresh staging directory")
    hosted_path = "dist/hosted/"
    archive_hosted_path = artifact_prefix + hosted_path
    required = {"index.html", "LICENSE", "LICENSE-CC-BY-4.0", "LICENSING.md", "dm-sans-OFL.txt",
                "instrument-serif-OFL.txt", "research/index.html", "research/mark.svg",
                "evidence/index.html", "evidence/styles.css", "evidence/app.mjs"}
    files = {}
    with ZipFile(archive) as bundle:
        names = bundle.namelist()
        require(len(names) == len(set(names)), "Duplicate ZIP entry")
        require(bundle.read(artifact_prefix + "evidence/build-source.txt").decode().splitlines() == [source, tree],
                "Archive source or source tree does not match")
        manifest = {}
        for line in bundle.read(artifact_prefix + "evidence/build-sha256.txt").decode().splitlines():
            sha, name = line.split("  ", 1)
            require(re.fullmatch(r"[0-9a-f]{64}", sha) and name not in manifest,
                    "Invalid build manifest entry")
            manifest[name] = sha
        hosted = [entry for entry in bundle.infolist() if entry.filename.startswith(archive_hosted_path)]
        require(sum(entry.file_size for entry in hosted) < 11_959_758, "Hosted package exceeds budget")
        require({entry.filename.removeprefix(artifact_prefix) for entry in hosted}
                == {name for name in manifest if name.startswith(hosted_path)},
                "Hosted file set differs from build manifest")
        for entry in hosted:
            dist_name = entry.filename.removeprefix(artifact_prefix)
            name = dist_name.removeprefix(hosted_path)
            require(all(re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9_.-]*", part) for part in name.split("/"))
                    and stat.S_IFMT(entry.external_attr >> 16) in (0, stat.S_IFREG), "Unsafe hosted entry")
            require(name in required or name.startswith(("assets/", "evidence/", "research/assets/")),
                    "Unexpected hosted path: " + name)
            data = bundle.read(entry)
            require(digest(data) == manifest[dist_name], "Hosted digest mismatch: " + name)
            files[name] = data
    require(required <= files.keys() and b'<canvas aria-hidden="true">' in files["index.html"],
            "Missing Canvas game, research or license files")
    release = {"source": source, "source_tree": tree, "artifact_sha256": expected_sha,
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
    parser.add_argument("--artifact-prefix", choices=("", "experiments/stage36g/"), default="")
    args = parser.parse_args()
    stage(args.archive, args.expected_sha, args.source, args.tree, args.output, args.artifact_prefix)
