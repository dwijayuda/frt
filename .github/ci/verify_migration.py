"""Frozen SR5 migration audit; standard library only. No test bypass."""
import csv
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".github/workflows"
M = json.loads((ROOT / ".github/ci/migration.json").read_text())

def require(ok, message):
    if not ok:
        raise SystemExit(message)

def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)

def job(text, name):
    match = re.search(r"^  " + re.escape(name) + r":\n", text, re.M)
    require(match is not None, "Missing job " + name)
    rest = text[match.start():]
    end = re.search(r"^  [a-z][a-z0-9_-]*:\n", rest[1:], re.M)
    return (rest[:end.start()+1] if end else rest).rstrip() + "\n"

def steps(text):
    return [x.rstrip()+"\n" for x in re.split(r"(?=^      - )", text, flags=re.M)[1:]]

def classify(entries):
    # Exact reviewed paths only; additions, deletions, renames, unknown and shared changes fail closed.
    pure = set(M["pure_science_paths"])
    return "science-only" if entries and all(status == "M" and len(paths) == 1 and paths[0] in pure for status, paths in entries) else "full"

def parse_diff(data):
    fields = data.decode("utf-8", errors="strict").split("\0")
    if fields[-1] != "":
        raise ValueError("Incomplete name-status stream")
    fields.pop()
    entries = []
    while fields:
        status = fields.pop(0)
        n = 2 if status.startswith(("R", "C")) else 1
        if not re.fullmatch(r"(?:[AMDTUXB]|[RC]\d{1,3})", status) or len(fields) < n:
            raise ValueError("Invalid name-status stream")
        entries.append((status, fields[:n]))
        del fields[:n]
    return entries

def routing_tests():
    path = "FRT/Research/Lifecycle.lean"
    cases = [
        ([("M", [path])], "science-only"),
        ([("A", [path])], "full"),
        ([("D", [path])], "full"),
        ([("R100", [path, "FRT/Research/New.lean"])], "full"),
        ([("M", [path]), ("M", ["worlds/src/town.ts"])], "full"),
        ([("M", ["worlds/tests/browser/town-product-navigation.spec.mjs"])], "full"),
        ([("M", ["playground/release-models.mjs"])], "full"),
        ([("M", ["lean-toolchain"])], "full"),
        ([("M", ["worlds/package-lock.json"])], "full"),
        ([("M", [".github/workflows/ci.yml"])], "full"),
        ([("M", ["explorable/new.ts"])], "full"),
        ([], "full"),
    ]
    for entries, expected in cases:
        require(classify(entries) == expected, f"Routing regression: {entries}")
    require(parse_diff(b"M\0FRT.lean\0R100\0a\0b\0") == [("M", ["FRT.lean"]), ("R100", ["a", "b"])], "Diff parser")
    try:
        parse_diff(b"R100\0a\0")
    except ValueError:
        pass
    else:
        raise SystemExit("Truncated rename accepted")
    print(f"Routing negative/positive cases: {len(cases)+2} passed")


def gate_tests():
    # Execute the actual workflow shell gate bodies, not a separate permissive oracle.
    source = (WORK/"frt-integration.yml").read_text()
    env = {"ROUTING":"success","THEORY":"success","SCIENCE":"success","SCOPE":"full","REQUIRED":"true","PRODUCT":"success","ADAPTER":"success"}
    cases = []
    for name in ("scientific_evidence","semantic_applicability","integration"):
        cases.append((name, {}, True))
    for status in ("failure","cancelled","skipped",""):
        for field in ("ROUTING","THEORY","SCIENCE"):
            cases.append(("scientific_evidence",{field:status},False))
        for scope,required in (("full","true"),("science-only","false")):
            cases.append(("semantic_applicability",{"SCOPE":scope,"REQUIRED":required,"PRODUCT":status},False))
        cases.append(("integration",{"PRODUCT":status},False))
        cases.append(("integration",{"ADAPTER":status},False))
    cases += [
        ("semantic_applicability",{"SCOPE":"","REQUIRED":""},False),
        ("semantic_applicability",{"SCOPE":"full","REQUIRED":"false"},False),
        ("semantic_applicability",{"SCOPE":"science-only","REQUIRED":"false"},True),
        ("scientific_evidence",{"PRODUCT":"failure"},True),
    ]
    for name,changes,expected in cases:
        body=job(source,name).split("        run: |\n",1)[1]
        script="\n".join(line[10:] for line in body.splitlines())+"\n"
        result=subprocess.run(["bash","-e","-o","pipefail","-c",script],env={**os.environ,**env,**changes},capture_output=True,text=True)
        require((result.returncode==0)==expected,f"Actual gate body mismatch: {name} {changes}: {result.stdout} {result.stderr}")
    print(f"Actual gate shell negative/positive cases: {len(cases)} passed")

def inventory():
    original = (WORK / "ci.yml").read_text()
    actual_blob = git("hash-object", ".github/workflows/ci.yml").decode().strip()
    require(actual_blob == M["legacy_blob"], "Legacy CI modified; reviewed migration manifest required")
    legacy = steps(job(original, "lean"))
    require(len(legacy) == M["legacy_lean_step_count"], "Legacy Lean step count changed")
    a, b = M["theory_indexes"], M["scientific_indexes"]
    require(sorted(a+b) == list(range(3,len(legacy))), "Missing or duplicated Lean checks")
    new_theory = (WORK / "frt-theory.yml").read_text()
    new_science = (WORK / "frt-scientific-verification.yml").read_text()
    new_worlds = (WORK / "frt-worlds.yml").read_text()
    require(steps(job(new_theory, "theory")) == legacy[:3]+[legacy[i] for i in a], "Theory step changed")
    require(steps(job(new_science, "scientific"))[:3+len(b)] == legacy[:3]+[legacy[i] for i in b], "Scientific step changed")
    require(job(new_science, "browser") == job(original, "browser"), "Static lab changed")
    require(job(new_worlds, "worlds").startswith(job(original,"worlds")), "Worlds product step changed")
    # This is a frozen migration contract, not an assertion that future research cannot change tests.
    tracked = {}
    for line in git("ls-files", "-s", "-z").decode().split("\0"):
        if not line:
            continue
        meta, path = line.split("\t",1)
        mode, sha, stage = meta.split()
        if stage == "0":
            tracked[path] = sha
    protected = {p:s for p,s in tracked.items() if p.startswith(("tests/","worlds/tests/")) or re.fullmatch(r"playground/.*test\.mjs",p)}
    old_pins = M["protected_test_blobs"]
    extra_pins = M["sr6_test_blobs"]
    require(not set(old_pins) & set(extra_pins), "SR6 must not replace accepted test pins")
    sr7_pins = M["sr7_test_blobs"]
    require(not (set(old_pins) | set(extra_pins)) & set(sr7_pins), "SR7 must not replace any accepted test pin")
    require(protected == {**old_pins, **extra_pins, **sr7_pins}, "Test inventory differs from accepted SR5/SR6 plus SR7")
    extra = steps(job(new_science, "scientific"))[3+len(b):]
    require(extra[:len(M["sr6_scientific_steps"])] == M["sr6_scientific_steps"], "SR6 scientific steps absent or changed")
    require({"sr6-v1.csv", "sr6-bridges-v1.csv", "sr6-ports-v1.csv"} <= set(M["expected_csv"]), "Missing SR6 receipt contract")
    sr7_start = len(M["sr6_scientific_steps"])
    require(extra[sr7_start:sr7_start+len(M["sr7_scientific_steps"])] == M["sr7_scientific_steps"], "SR7 scientific steps absent or changed")
    require("sr7-v1.csv" in M["expected_csv"], "Missing SR7 receipt contract")
    print("SR6 additive pins and exact oracle/archive steps verified")
    print("SR7 additive pins and exact oracle/archive steps verified")
    require(json.loads((ROOT/"worlds/package.json").read_text())["scripts"]["test"] == "node --experimental-strip-types --test tests/*.test.mjs", "Worlds test discovery changed")
    require(json.loads((ROOT/"worlds/package.json").read_text())["scripts"]["test:e2e"] == "playwright test", "Worlds browser discovery changed")
    require(json.loads((ROOT/"playground/package.json").read_text())["scripts"]["test:browser"] == "node --test browser.test.mjs", "Lab discovery changed")
    require(not any(x.startswith(("explorable/",".github/workflows/explorable-")) for x in tracked), "Explorable integration present: wire the real E-owned workflows before accepting; no synthetic green check")
    routing_tests()
    gate_tests()
    print(f"Verified all {len(legacy)} original Lean steps, {len(steps(job(original,'browser')))} lab steps, {len(steps(job(original,'worlds')))} Worlds steps and {len(protected)} exact test blobs.")

def route():
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    try:
        if os.environ["GITHUB_EVENT_NAME"] == "pull_request":
            base = event["pull_request"]["base"]["sha"]
            head = event["pull_request"]["head"]["sha"]
        elif os.environ["GITHUB_EVENT_NAME"] == "push":
            base, head = event["before"], event["after"]
        else:
            raise ValueError("Manual run")
        if not all(re.fullmatch(r"[0-9a-f]{40}", v) and v != "0"*40 for v in (base,head)):
            raise ValueError("Missing base/head")
        entries = parse_diff(git("diff","--name-status","-z","-M",base,head,"--"))
        scope = classify(entries)
        print(json.dumps({"base":base,"head":head,"checked_tree":git("rev-parse","HEAD").decode().strip(),"changes":entries,"scope":scope}))
    except (KeyError, ValueError, UnicodeError, subprocess.CalledProcessError) as exc:
        scope = "full"
        print("Conservative full routing:", str(exc))
    with open(os.environ["GITHUB_OUTPUT"],"a") as f:
        f.write(f"scope={scope}\nrequires_product={'true' if scope=='full' else 'false'}\n")

def fixtures(directory):
    results = {}
    for name in M["expected_csv"]:
        path = directory / name
        require(path.is_file() and path.stat().st_size > 0, "Missing/empty fixture "+name)
        raw = hashlib.sha256(path.read_bytes()).hexdigest()
        with path.open(newline="") as f:
            rows = list(csv.reader(f))
        canonical = hashlib.sha256("".join(",".join(row)+"\n" for row in rows).encode()).hexdigest()
        results[name] = {"rows":len(rows),"sha256":raw,"canonical_sha256":canonical}
        if name in M["fixture_hashes"]:
            expected = M["fixture_hashes"][name]
            # Original episode evidence used raw sha256sum; history/audit used canonical CSV rows.
            require((raw if name=="sr5-episodes.csv" else canonical)==expected,"Accepted fixture digest differs: "+name)
    receipt = {"checkout":git("rev-parse","HEAD").decode().strip(),"baseline":M["baseline"],"fixtures":results}
    (directory/"frt-science-fixtures.json").write_text(json.dumps(receipt,indent=2)+"\n")
    print(json.dumps(receipt,indent=2))

def diagnostics():
    a=json.loads((ROOT/"worlds/town-baseline-audit.json").read_text())
    b=json.loads((ROOT/"worlds/social-lives-results.json").read_text())
    require(len(a["runs"])==8 and all(x["ticks"]==180 for x in a["runs"]),"Town baseline coverage")
    require(b["horizon"]==180 and len(b["seeds"])==8 and len(b["results"])==40,"Social life coverage")
    require(len({(x["seed"],x["label"]) for x in b["results"]})==40,"Missing/duplicate social life condition")
    print("Synthetic diagnostic coverage 8 Town runs and 40 matched conditions; not human evidence")

if __name__ == "__main__":
    require(len(sys.argv)>=2,"Missing command")
    cmd=sys.argv[1]
    if cmd=="inventory": inventory()
    elif cmd=="route": route()
    elif cmd=="fixtures": fixtures(Path(sys.argv[2]))
    elif cmd=="diagnostics": diagnostics()
    else: raise SystemExit("Unknown command")
