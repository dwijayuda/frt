"""Conservative FTVG development routing; never a release acceptance receipt."""
import json
import os
import re
import subprocess
from pathlib import Path

PREFIX = b"projects/ftvg/"
SHA = re.compile(r"[0-9a-f]{40}")

def git(*args):
    return subprocess.check_output(["git", *args], stderr=subprocess.DEVNULL)

def sha(value):
    if not isinstance(value, str) or not SHA.fullmatch(value) or value == "0"*40:
        raise ValueError("missing/invalid commit")
    return value

def ancestor(a, b):
    return subprocess.run(["git", "merge-base", "--is-ancestor", a, b],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0

def paths(a, b):
    return git("diff", "--no-renames", "--name-only", "-z", a, b, "--").split(b"\0")[:-1]

def project_only(changed):
    return bool(changed) and all(p.startswith(PREFIX) and len(p) > len(PREFIX) for p in changed)

def classify(event, payload, ref, actual, repository):
    actual = sha(actual)
    if git("rev-parse", "HEAD").decode().strip() != actual:
        return "full"
    if event == "push" and ref.startswith("refs/heads/ftvg/"):
        before, after = sha(payload["before"]), sha(payload["after"])
        if payload.get("ref") != ref or after != actual or payload.get("forced") or not ancestor(before, after):
            return "full"
        return "ftvg-only" if project_only(paths(before, after)) else "full"
    if event == "pull_request":
        pr = payload["pull_request"]
        head, base = pr["head"], pr["base"]
        if not all(x["repo"]["full_name"] == repository and x["ref"].startswith("ftvg/") for x in (head, base)):
            return "full"
        h, b = sha(head["sha"]), sha(base["sha"])
        mb = git("merge-base", "--all", b, h).decode().splitlines()
        parents = git("rev-list", "--parents", "-n", "1", actual).decode().split()
        if len(mb) != 1 or parents != [actual, b, h]:
            return "full"
        # Candidate and actual merge tree must both be project-only.
        if project_only(paths(sha(mb[0]), h)) and project_only(paths(b, actual)):
            return "ftvg-only"
    return "full"

def main():
    result = "full"
    try:
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
        result = classify(os.environ["GITHUB_EVENT_NAME"], event, os.environ["GITHUB_REF"],
                          os.environ["GITHUB_SHA"], os.environ["GITHUB_REPOSITORY"])
    except (OSError, ValueError, KeyError, TypeError, subprocess.SubprocessError) as exc:
        print("Scope uncertain; full verification:", type(exc).__name__)
    print("FTVG_SCOPE=" + result)
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
        out.write("scope=" + result + "\n")

if __name__ == "__main__":
    main()
