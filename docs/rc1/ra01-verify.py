"""RA-01: replay frozen original and RC1 proofs; never accept on partial evidence."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import traceback

RC = "5659eae3e88899ae7f35c98cce1753d8165105b2"
PR = "fb997a619d006b0065d5dabd9f22839e78e931ed"
TREE = "9adae83d0a98c076a8b373d34334504985cf31f4"
ARCHIVE = "2b7ab1ed8b92d2e6abfaf41344823b510064dbc9c0260cac73eb496ab2dea6eb"
ORIGINAL = "436c57398392a7db4f998243f001c480b8988b1d230b96dd4989aab0c9f99191"
ROOTS = "a5b9992b527d311aac3d1a55d172f58455ed754db166157d85525fd51f2ba472"
BINARIES = {
    "lean": "db7f559d05795e7af52e42bc966c90240a39dcb9712161c54c97afa546e20c00",
    "lake": "42678ccbc2605e2f892540dc7236e009fdd1224e823d104dfd72725d2f1a52d2",
    "leanexport": "8298d4412a1f8986b5dbfd1d9925211778d8d320fc47b72040c8fdfdd5b603d5",
    "leanchecker": "2b2ff08805ace61c935b023f8114ac3f7f1d3bc79cb4e8c47ef7801a5af58798",
    "leanchecker-paranoid": "cd9a6ddb5fbf8f649c789dc905236e1ddee9fb32a323c141a4e63478f72e47b6",
    "lean4lean": "baaec030a70c78562ced2c75866ab0d2410e81ce680b835179ed16570ad5ef97",
    "nanoda_bin": "8241c5e6baa29490aa118d382f97961b208ae730fdb96545c2abed74c9ece5a8",
    "con-leche": "a6380d68b4fb364189821dd4692569c11536de0a1e3aaefea06028c0d67bb193",
    "con-ron": "4e5616d94374cae37324dad2594f6230c2bb2297240249fc78ff508f3bc5acef",
}
ROSTER = ["Lean paranoid", "lean4lean", "nanoda", "con-leche", "con-ron", "Lean default"]
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
repo = Path.cwd()
temp = Path(os.environ["RUNNER_TEMP"])
out = temp / "ra01-evidence"
work = temp / "ra01-work"
out.mkdir(exist_ok=True)
work.mkdir(exist_ok=True)
env = {"PATH": "/usr/bin:/bin", "HOME": os.environ["HOME"], "LANG": "C.UTF-8",
       "LC_ALL": "C.UTF-8", "TZ": "UTC", "NO_COLOR": "1"}
records = []
checks = {}
states = {}
def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1048576), b""):
            h.update(b)
    return h.hexdigest()
def save(name, value):
    (out / name).write_text(json.dumps(value, indent=2, sort_keys=True) + "\n")
def require(value, message):
    if not value:
        raise RuntimeError(message)
def git(*args, cwd=repo):
    return subprocess.check_output(["git", *args], cwd=cwd, env=env, text=True).strip()
def run(name, args, cwd=repo, export=None, check=True):
    args = list(map(str, args))
    log = out / (name + ".log")
    start = datetime.datetime.now(datetime.timezone.utc).isoformat()
    print("START", name, flush=True)
    with log.open("wb") as stream:
        if export is None and name in ('pr41-project', 'pr41-exact-export', 'rc1-project', 'rc1-supplemental', 'split-kernel'):
            result = subprocess.Popen(args, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            for line in iter(result.stdout.readline, b''):
                stream.write(line)
                stream.flush()
                sys.stdout.buffer.write(line)
                sys.stdout.buffer.flush()
            result.stdout.close()
            result.wait()
        elif export is None:
            result = subprocess.run(args, cwd=cwd, env=env, stdout=stream, stderr=subprocess.STDOUT)
        else:
            with export.open("wb") as raw:
                result = subprocess.run(args, cwd=cwd, env=env, stdout=raw, stderr=stream)
    entry = {"name": name, "argv": args, "cwd": str(cwd), "start": start,
             "end": datetime.datetime.now(datetime.timezone.utc).isoformat(),
             "exit": result.returncode, "log_sha256": sha(log)}
    if export is not None:
        entry["export_sha256"] = sha(export)
    records.append(entry)
    save("commands.json", records)
    print("END", name, result.returncode, flush=True)
    if check:
        require(result.returncode == 0, name + " failed")
    return result.returncode
def replay(name, args, cwd):
    code = run(name, args, cwd, check=False)
    log = (out / (name + ".log")).read_text(errors="replace")
    accepted = {n: log.count(n + " kernel accepts the solution") for n in ROSTER}
    # Lean v4.36.0 emits an unbraced, comma-separated axiom list.
    # Keep the receipt check fail-closed for absent, duplicate, or unknown axioms.
    matches = re.findall(r"^Uses axioms:[ \t]*([^\r\n]+)$", log, re.M)
    no_axioms = re.findall(r"^Uses no axioms[ \t]*$", log, re.M)
    axioms = set()
    axiom_receipt = False
    if len(matches) == 1 and not no_axioms:
        fields = [s.strip() for s in matches[0].split(",")]
        axioms = set(fields)
        axiom_receipt = all(fields) and len(axioms) == len(fields) and axioms <= ALLOWED
    elif len(no_axioms) == 1 and not matches:
        axiom_receipt = True
    ok = (code == 0 and all(n == 1 for n in accepted.values()) and axiom_receipt
          and axioms <= ALLOWED and "kernel rejected the solution" not in log)
    checks[name] = {"exit": code, "checker_acceptances": accepted, "axioms": sorted(axioms),
                    "axiom_receipt": axiom_receipt, "pass": ok}
    save("checker-results.json", checks)
    return ok
def inventory(path):
    # Pinned export format. Conservative incoming-reference superset of
    # Lake.Check.usedAxioms; declaration of an unused axiom is not its use.
    names = {0: ""}
    decls, thms, axiom_ids, references = set(), set(), set(), set()
    meta = None
    for line in path.open(encoding="utf-8"):
        j = json.loads(line)
        if "meta" in j:
            require(meta is None, "duplicate export metadata")
            meta = j["meta"]
        if "in" in j:
            part = j.get("str") or j.get("num")
            v = part.get("str", str(part.get("i")))
            prefix = names[part["pre"]]
            names[j["in"]] = prefix + "." + v if prefix else v
        if "const" in j:
            references.add(j["const"]["name"])
        if "proj" in j:
            references.add(j["proj"]["typeName"])
        for k in ("def", "thm", "opaque", "axiom", "quot"):
            if k in j:
                n = names[j[k]["name"]]
                decls.add(n)
                if k == "thm":
                    thms.add(n)
                if k == "axiom":
                    axiom_ids.add(j[k]["name"])
        if "inductive" in j:
            for d in j["inductive"]["types"]:
                decls.add(names[d["name"]])
                references.update(d["ctors"])
                references.update(d["all"])
            for d in j["inductive"]["ctors"]:
                decls.add(names[d["name"]])
                references.add(d["induct"])
            for d in j["inductive"]["recs"]:
                decls.add(names[d["name"]])
                references.update(rule["ctor"] for rule in d["rules"])
    require(meta is not None and meta["lean"]["version"] == "4.36.0" and
            meta["lean"]["githash"] == "611c117bfaf7b7ae1cfcf246ce6fba31e8f509e9" and
            meta["format"]["version"] == "3.1.0", "unexpected export format or toolchain")
    declared = {names[i] for i in axiom_ids}
    used = {names[i] for i in axiom_ids & references}
    save(path.name + ".axioms.json", {"declared": sorted(declared), "referenced": sorted(used),
         "unreferenced": sorted(declared - used), "method": "conservative incoming constant reference superset"})
    require(declared <= ALLOWED | {"sorryAx"}, "unexpected declared axiom")
    require(used <= ALLOWED, "unexpected referenced axiom")
    return decls, thms, used

def sandbox_base():
    # Pinned Lake.Check.buildSandboxArgs: retain mount order and isolation.
    return ["/usr/bin/env", "-i", "/usr/bin/bwrap",
        "--ro-bind", "/", "/", "--tmpfs", "/home", "--tmpfs", "/root",
        "--tmpfs", "/run/user", "--tmpfs", "/tmp", "--dir", "/tmp/home",
        "--dev", "/dev", "--proc", "/proc", "--clearenv",
        "--tmpfs", "/run", "--tmpfs", "/var"]

def sandbox_tail(cwd, command):
    return ["--setenv", "HOME", "/tmp/home", "--unshare-all", "--die-with-parent",
            "--new-session", "--chdir", str(cwd), "--", *map(str, command)]

def project_export(path, binary, cwd):
    # Capture the exact inner export algorithm of Lake v4.36.0 in its
    # native sandbox. LAKE_CHECK_EXPORT is set ONLY inside this export
    # child, never in a verification command. No checker acceptance here.
    prefix = binary.parent
    cmd = sandbox_base()
    for readable in (cwd, prefix, prefix):
        cmd += ["--ro-bind", str(readable), str(readable)]
    cmd += ["--bind", str(cwd / ".lake"), str(cwd / ".lake"),
            "--setenv", "PATH", env["PATH"], "--setenv", "LEAN_ABORT_ON_PANIC", "1",
            "--setenv", "LAKE_CHECK_EXPORT", "1"]
    cmd += sandbox_tail(cwd, [binary / "lake", "check"])
    run("official-project-export", cmd, cwd, path)

def split_checker(phase, checker):
    # Additional isolated evidence only: not a monolithic command receipt.
    inp = temp / "ra01-input"
    expected = {}
    for line in (inp / "SHA256SUMS").read_text().splitlines():
        digest, name = line.split("  ", 1)
        require(Path(name).name == name and name not in expected, "invalid input manifest")
        expected[name] = digest
    actual = {p.name: sha(p) for p in inp.iterdir() if p.is_file() and p.name != "SHA256SUMS"}
    require(actual == expected, "input manifest mismatch")
    prep = json.loads((inp / "prepared.json").read_text())
    result = json.loads((inp / "summary-prepare.json").read_text())
    source = RC if phase == "rc1-project" else PR
    require(prep["phase"] == phase and prep["rc"] == RC and prep["tree"] == TREE and result["pass"], "wrong preparation")
    require(git("rev-parse", RC + "^{tree}") == TREE and
            git("rev-parse", PR + "^{tree}") == "0d955e7a529c671f2cba99f264e378117b8a97d8", "source tree identity")
    require(any(v["head"] == source and v["status"] == "" for v in prep["states"].values()), "source preservation")
    cov = json.loads((inp / "project-coverage.json").read_text())
    export = inp / cov["file"]
    require(cov["source"] == source and cov["missing"] == [] and
            cov["covered"] == cov["required"] == (641 if phase == "rc1-project" else 302), "incomplete named-root coverage")
    require(sha(export) == cov["export_sha256"] and set(cov["axioms"]) <= ALLOWED, "export identity or referenced axioms")
    save("split-input.json", {"phase": phase, "checker": checker, "source": source,
         "coverage": cov, "input_manifest_sha256": sha(inp / "SHA256SUMS"),
         "verified_input_members": len(expected)})
    run("host", ["uname", "-a"])
    run("bubblewrap-version", ["bwrap", "--version"])
    run("sandbox-preflight", ["bwrap", "--unshare-all", "--ro-bind", "/", "/", "--proc", "/proc", "--dev", "/dev", "--", "/usr/bin/true"])
    archive = work / "lean-4.36.0-linux.tar.zst"
    run("download", ["curl", "-fL", "--retry", "3", "-o", archive,
         "https://github.com/leanprover/lean4/releases/download/v4.36.0/lean-4.36.0-linux.tar.zst"])
    require(sha(archive) == ARCHIVE, "archive digest mismatch")
    run("extract", ["tar", "--zstd", "-xf", archive, "-C", work])
    bins = list(work.glob("*/bin/lake"))
    require(len(bins) == 1, "toolchain identity")
    binary = bins[0].parent
    actual = {n: sha(binary / n) for n in BINARIES}
    require(actual == BINARIES, "checker binary mismatch")
    save("toolchain.json", {"archive": ARCHIVE, "binaries": actual})
    env["PATH"] = str(binary) + ":/usr/bin:/bin"
    if checker == "Lean default":
        # Official kernel plus the official used-axiom check on identical bytes.
        code = run("split-kernel", [binary / "lake", "check", "--from-export=" + str(export)], check=False)
        log = (out / "split-kernel.log").read_text(errors="replace")
        m = re.findall(r"^Uses axioms:[ \t]*([^\r\n]+)$", log, re.M)
        no = re.findall(r"^Uses no axioms[ \t]*$", log, re.M)
        fields = [v.strip() for v in m[0].split(",")] if len(m) == 1 else []
        receipt = (len(m) == 1 and not no and all(fields) and len(set(fields)) == len(fields) and set(fields) <= ALLOWED) or (len(no) == 1 and not m)
        require(code == 0 and log.count("Lean default kernel accepts the solution") == 1 and receipt, "default kernel or official axiom check failed")
    else:
        kernels = {"Lean paranoid": ("leanchecker-paranoid", ["--silent", "--from-export"]),
                   "lean4lean": ("lean4lean", ["--import"]), "nanoda": ("nanoda_bin", []),
                   "con-leche": ("con-leche", []), "con-ron": ("con-ron", [])}
        exe_name, args = kernels[checker]
        exe = binary / exe_name
        config = work / "kernel-config.json"
        config.write_text(json.dumps({"use_stdin": False, "export_file_path": str(export),
            "permitted_axioms": ["propext", "Classical.choice", "Quot.sound"],
            "unpermitted_axiom_hard_error": False, "num_threads": 4,
            "nat_extension": True, "string_extension": True}, separators=(",", ":")))
        save("kernel-config.json", json.loads(config.read_text()))
        cmd = sandbox_base()
        for readable in (config, export, exe, binary.parent):
            cmd += ["--ro-bind", str(readable), str(readable)]
        cmd += ["--setenv", "LEAN_ABORT_ON_PANIC", "1"]
        cmd += sandbox_tail("/tmp", [exe, *args, config if checker == "nanoda" else export])
        code = run("split-kernel", cmd, check=False)
        require(code == 0, "independent checker failed")
    require(sha(export) == cov["export_sha256"], "export changed during checker")
    checks[phase] = {"pass": True, "checker": checker, "exit": 0,
        "export_sha256": cov["export_sha256"], "source": source,
        "official_axiom_check": checker == "Lean default",
        "scope": "one isolated checker; not monolithic acceptance"}
    save("checker-results.json", checks)

def snapshot(path):
    return {"head": git("rev-parse", "HEAD", cwd=path),
            "tree": git("rev-parse", "HEAD^{tree}", cwd=path),
            "status": git("status", "--porcelain=v1", "--untracked-files=all", cwd=path)}

def manifest():
    (out / "SHA256SUMS").write_text("".join(sha(p) + "  " + p.name + "\n" for p in sorted(out.iterdir()) if p.is_file() and p.name != "SHA256SUMS"))

def verify_manifest():
    manifest_path = out / "SHA256SUMS"
    expected = {}
    for line in manifest_path.read_text().splitlines():
        digest, name = line.split("  ", 1)
        require(Path(name).name == name and name not in expected, "invalid preparation manifest")
        expected[name] = digest
    actual = {p.name: sha(p) for p in out.iterdir() if p.is_file() and p.name != "SHA256SUMS"}
    require(expected == actual, "preparation manifest mismatch")

def verify_preservation(refs, states):
    for path, state in states.items():
        require(snapshot(path) == state, "source state changed")
    require(git("for-each-ref", "--format=%(refname) %(objectname)") == refs, "ref state changed")

require(len(sys.argv) in (3, 4) and sys.argv[1] in ("prepare", "replay", "split") and
        sys.argv[2] in ("pr41-project", "pr41-exact-export", "rc1-project"), "usage: prepare|replay PHASE or split PHASE CHECKER")
mode, phase = sys.argv[1:3]
require((mode != "split" and len(sys.argv) == 3) or
        (mode == "split" and len(sys.argv) == 4 and phase != "pr41-exact-export" and sys.argv[3] in ROSTER), "invalid mode arguments")
error = None
refs = git("for-each-ref", "--format=%(refname) %(objectname)")
try:
    if mode == "split":
        split_checker(phase, sys.argv[3])
    elif mode == "prepare":
        require(git("rev-parse", RC + "^{tree}") == TREE, "RC tree changed")
        run("host", ["uname", "-a"])
        run("bubblewrap-version", ["bwrap", "--version"])
        run("sandbox-preflight", ["bwrap", "--unshare-all", "--ro-bind", "/", "/", "--proc", "/proc", "--dev", "/dev", "--", "/usr/bin/true"])
        archive = work / "lean-4.36.0-linux.tar.zst"
        run("download", ["curl", "-fL", "--retry", "3", "-o", archive,
             "https://github.com/leanprover/lean4/releases/download/v4.36.0/lean-4.36.0-linux.tar.zst"])
        require(sha(archive) == ARCHIVE, "archive digest mismatch")
        run("extract", ["tar", "--zstd", "-xf", archive, "-C", work])
        bins = list(work.glob("*/bin/lake"))
        require(len(bins) == 1, "toolchain identity")
        binary = bins[0].parent
        actual = {n: sha(binary / n) for n in BINARIES}
        require(actual == BINARIES, "checker binary mismatch")
        save("toolchain.json", {"archive": ARCHIVE, "binaries": actual})
        env["PATH"] = str(binary) + ":/usr/bin:/bin"
        lake, lean, exporter = map(str, (binary / "lake", binary / "lean", binary / "leanexport"))
        run("lean-version", [lean, "--version"])
        for label, commit in (("pr41", PR), ("rc1", RC)):
            path = work / label
            run("checkout-" + label, ["git", "worktree", "add", "--detach", path, commit])
            state = snapshot(path)
            require(state["head"] == commit and state["status"] == "", "dirty checkout")
            states[path] = state
        pr, rc = work / "pr41", work / "rc1"
        q = json.loads((rc / "docs/rc1/question-review.json").read_text())
        inv = json.loads((rc / "docs/rc1/theorem-inventory.json").read_text())
        prior = sorted({d["name"] for row in q["rows"] for d in row["prior_roots"]})
        later = {d["audit_matches"][0] for m in inv["modules"] for d in m["source_theorems"]}
        required = set(prior) | later
        require(len(prior) == 302 and len(later) == 339 and len(required) == 641, "root counts")
        rootfile = out / "original-ordered-roots.txt"
        rootfile.write_text("\n".join(prior) + "\n")
        require(sha(rootfile) == ROOTS, "original root order digest mismatch")
        save("required-roots.json", {"original": prior, "later": sorted(later)})
        if phase.startswith("pr41-"):
            run("pr41-build", [lake, "build"], pr)
            run("pr41-audit", [lake, "env", lean, "tests/Audit.lean"], pr)
            original = out / "original-exact-export.ndjson"
            run("original-export", [lake, "env", exporter, "FRT", "--", *prior], pr, original)
            require(sha(original) == ORIGINAL, "not byte-identical to recovered original export")
            ds, ths, ax = inventory(original)
            require(len(ds) == 4565 and set(prior) <= ths and ax <= ALLOWED, "original coverage")
            excluded = {
                "FRT.Continuation.Lifecycle.Material.duty_not_achievement",
                "FRT.Continuation.Lifecycle.Material.support_not_achievement",
                "FRT.Continuation.Lifecycle.episode_frame",
                "FRT.Continuation.Lifecycle.fresh_auth_clear",
                "FRT.Continuation.Lifecycle.history_clear",
                "FRT.Continuation.Lifecycle.history_old_control_inert",
                "FRT.Continuation.Lifecycle.history_old_episode_inert",
                "FRT.Continuation.Lifecycle.left_closes",
                "FRT.Continuation.Lifecycle.right_closes",
                "FRT.Continuation.Lifecycle.role_episode_frame",
                "FRT.Continuation.Lifecycle.role_step_commutes",
            }
            require(not excluded & ds and excluded <= later, "historical candidate boundary changed")
            save("original-coverage.json", {"count": len(ds), "roots": len(prior),
                 "excluded_present": sorted(excluded & ds), "excluded_later_accepted": sorted(excluded & later),
                 "axioms": sorted(ax)})
            if phase == "pr41-project":
                default = out / "pr41-default-environment.ndjson"
                project_export(default, binary, pr)
                ds, ths, ax = inventory(default)
                missing = sorted(set(prior) - ths)
                save("project-coverage.json", {"file": default.name, "source": PR,
                    "export_sha256": sha(default), "declarations": len(ds),
                    "required": len(prior), "covered": len(set(prior) & ths),
                    "missing": missing, "axioms": sorted(ax)})
                require(not missing and ax <= ALLOWED, "historical project export coverage")
        else:
            run("rc1-build", [lake, "build"], rc)
            run("rc1-audit", [lake, "env", lean, "tests/Audit.lean"], rc)
            audit_text = (out / "rc1-audit.log").read_text(errors="replace")
            expected = {n: sorted(a) for n, a in inv["audit_entries"].items()}
            # The strict audit pretty-printer wraps some long declaration axiom lists.
            marker = "Audited 2427 FRT theorem declarations."
            require(audit_text.count(marker) == 1, "missing or duplicate strict audit summary")
            block = audit_text.split(marker, 1)[0]
            rows = re.findall(r"^([^:\s]+):[ \t]*\[([^\]]*)\][ \t]*$", block, re.M)
            observed = {n: sorted(x for x in re.split(r"[,\s]+", values) if x)
                        for n, values in rows}
            require(len(rows) == len(observed) == 2427 and observed == expected,
                    "RC1 theorem/axiom audit differs from frozen inventory")
            save("rc1-audit-comparison.json", {"expected": len(expected), "matched": len(observed), "equal": observed == expected})
            default = out / "rc1-default-environment.ndjson"
            project_export(default, binary, rc)
            ds, ths, ax = inventory(default)
            missing = sorted(required - ths)
            save("rc1-coverage.json", {"export_sha256": sha(default), "declarations": len(ds),
                "required": len(required), "covered": len(required & ths), "missing": missing,
                "axioms": sorted(ax), "audit_entries_covered": len(set(inv["audit_entries"]) & ths)})
            require(ax <= ALLOWED, "unexpected axiom")
            save("project-coverage.json", {"file": default.name, "source": RC,
                "export_sha256": sha(default), "declarations": len(ds),
                "required": len(required), "covered": len(required & ths), "missing": missing,
                "axioms": sorted(ax), "audit_entries_covered": len(set(inv["audit_entries"]) & ths)})
        verify_preservation(refs, states)
        save("prepared.json", {"phase": phase, "rc": RC, "tree": TREE,
            "refs": refs, "states": {str(p): s for p,s in states.items()},
            "binary": str(binary)})
        save("preparation-result.json", {"pass": True, "phase": phase,
            "independent_replay_completed": False})
        print("PREPARATION COMPLETE:", phase, "no checker acceptance claimed", flush=True)
    else:
        verify_manifest()
        prepared = json.loads((out / "prepared.json").read_text())
        require(prepared["phase"] == phase and prepared["rc"] == RC and prepared["tree"] == TREE, "preparation scope mismatch")
        states = {Path(p): s for p,s in prepared["states"].items()}
        refs = prepared["refs"]
        verify_preservation(refs, states)
        records = json.loads((out / "commands.json").read_text())
        binary = Path(prepared["binary"])
        require({n: sha(binary / n) for n in BINARIES} == BINARIES, "checker identities changed since preparation")
        env["PATH"] = str(binary) + ":/usr/bin:/bin"
        lake, lean, exporter = map(str, (binary / "lake", binary / "lean", binary / "leanexport"))
        pr, rc = work / "pr41", work / "rc1"
        if phase.startswith("pr41-"):
            original = out / "original-exact-export.ndjson"
            require(sha(original) == ORIGINAL, "original export digest changed")
            args = [lake, "check", "--paranoid"] if phase == "pr41-project" else [
                lake, "check", "--from-export=" + str(original), "--paranoid"]
            require(replay(phase, args, pr), "original independent replay failed")
        else:
            inv = json.loads((rc / "docs/rc1/theorem-inventory.json").read_text())
            roots = json.loads((out / "required-roots.json").read_text())
            required = set(roots["original"]) | set(roots["later"])
            require(len(required) == 641, "accepted root coverage count changed")
            default = out / "rc1-default-environment.ndjson"
            coverage = json.loads((out / "rc1-coverage.json").read_text())
            require(sha(default) == coverage["export_sha256"], "default environment export changed")
            ds, ths, ax = inventory(default)
            missing = sorted(required - ths)
            require(missing == coverage["missing"] and ax <= ALLOWED, "default coverage changed")
            require(replay("rc1-project", [lake, "check", "--paranoid"], rc), "RC project replay failed")
            if missing:
                supplemental = out / "rc1-supplemental-roots.ndjson"
                run("rc1-supplemental-export", [lake, "env", exporter, "FRT", "--", *missing], rc, supplemental)
                sd, st, sa = inventory(supplemental)
                require(set(missing) <= st and sa <= ALLOWED, "supplemental export failed exact compiled-name coverage")
                require(replay("rc1-supplemental", [lake, "check", "--from-export=" + str(supplemental), "--paranoid"], rc), "supplemental independent replay failed")
                ths |= st
            require(required <= ths, "incomplete final proof-root coverage")
            save("final-coverage.json", {"covered": len(required & ths), "required": 641,
                 "missing": sorted(required - ths), "audit_entries_covered": len(set(inv["audit_entries"]) & ths),
                 "audit_entries_total": len(inv["audit_entries"])})
        require(checks.get(phase, {}).get("pass"), "required checker receipt absent")
except BaseException as exc:
    error = str(exc)
    (out / ("failure-" + mode + ".txt")).write_text(traceback.format_exc())
finally:
    try:
        verify_preservation(refs, states)
        save("preservation-" + mode + ".json", {"refs_unchanged": True, "worktrees": list(states.values())})
    except BaseException as exc:
        error = str(exc) if error is None else error + "; " + str(exc)
    ok = error is None and (mode == "prepare" or checks.get(phase, {}).get("pass"))
    save("summary-" + mode + ".json", {"pass": bool(ok), "phase": phase, "mode": mode, "error": error,
        "rc": RC, "tree": TREE, "checks": checks, "scope": "This phase only; all three phases required; no owner acceptance or merge"})
    print(json.dumps({"pass": bool(ok), "phase": phase, "mode": mode, "error": error, "checks": checks}, indent=2), flush=True)
    manifest()
sys.exit(0 if ok else 1)
