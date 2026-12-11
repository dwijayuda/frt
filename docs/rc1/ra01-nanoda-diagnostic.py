"""Bounded causal diagnostics; no subset or modified scheduling satisfies RA-01."""
import ast
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import time
import zipfile

HEAD = "0d065d98657c29928bb17d932bc56bdaa00e0a07"
RC = "5659eae3e88899ae7f35c98cce1753d8165105b2"
TREE = "9adae83d0a98c076a8b373d34334504985cf31f4"
TARGET = "_private.Std.Time.Date.Unit.Week.0.Std.Time.Week.Offset.ofMilliseconds._proof_1"
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
temp = Path(os.environ["RUNNER_TEMP"])
work = temp / "ra01-diagnostic-work"
out = temp / "ra01-diagnostic-evidence"
work.mkdir(exist_ok=True)
out.mkdir(exist_ok=True)
ENV = {"PATH": "/usr/bin:/bin", "HOME": os.environ["HOME"], "LANG": "C.UTF-8",
       "LC_ALL": "C.UTF-8", "TZ": "UTC", "NO_COLOR": "1"}

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def sha(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1048576), b""):
            h.update(block)
    return h.hexdigest()

def save(name, data):
    (out / name).write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")

def git(*args):
    return subprocess.check_output(["git", *args], env=ENV, text=True).strip()

def checked_export(artifact, zip_digest, member, raw_digest):
    path = work / (str(artifact) + ".zip")
    require(sha(path) == zip_digest, "archive digest mismatch")
    target = work / member
    with zipfile.ZipFile(path) as z:
        members = z.namelist()
        require(len(members) == len(set(members)), "duplicate archive entries")
        expected = {}
        for row in z.read("SHA256SUMS").decode().splitlines():
            digest, name = row.split("  ", 1)
            require(Path(name).name == name and name not in expected, "invalid manifest")
            expected[name] = digest
        require(set(members) == set(expected) | {"SHA256SUMS"}, "archive members mismatch")
        for name, digest in expected.items():
            h = hashlib.sha256()
            with z.open(name) as src:
                if name == member:
                    with target.open("wb") as dst:
                        for block in iter(lambda: src.read(1048576), b""):
                            h.update(block)
                            dst.write(block)
                else:
                    for block in iter(lambda: src.read(1048576), b""):
                        h.update(block)
            require(h.hexdigest() == digest, "member digest mismatch: " + name)
        require(expected[member] == raw_digest and sha(target) == raw_digest, "raw input identity")
        if member == "rc1-default-environment.ndjson":
            cov = json.loads(z.read("project-coverage.json"))
            require(cov["source"] == RC and cov["required"] == cov["covered"] == 641
                    and cov["missing"] == [] and cov["export_sha256"] == raw_digest
                    and set(cov["axioms"]) <= ALLOWED, "RC1 coverage identity")
        return target, {"id": artifact, "zip_sha256": zip_digest, "export_sha256": raw_digest,
                        "verified_members": len(expected)}

def prefix_pair(source):
    # The two diagnostic files have identical bytes except the final complete
    # declaration record. No synthetic theorem/proof, no release coverage claim.
    before = work / "before.ndjson"
    after = work / "after.ndjson"
    names = {0: ""}
    found = None
    with source.open("rb") as src, before.open("wb") as dst:
        for line_number, line in enumerate(src, 1):
            if b'"in"' in line and (b'"str"' in line or b'"num"' in line):
                item = json.loads(line)
                if "in" in item:
                    part = item.get("str") or item.get("num")
                    val = part.get("str", str(part.get("i")))
                    pre = names[part["pre"]]
                    names[item["in"]] = pre + "." + val if pre else val
            if b'"thm"' in line:
                item = json.loads(line)
                if "thm" in item and names[item["thm"]["name"]] == TARGET:
                    found = (line_number, line, item["thm"])
                    break
            dst.write(line)
    require(found is not None and found[0] == 2678015, "target declaration position changed")
    shutil.copyfile(before, after)
    with after.open("ab") as f:
        f.write(found[1])
    info = {"target": TARGET, "line": found[0], "declaration": found[2],
            "record_sha256": hashlib.sha256(found[1]).hexdigest(),
            "before": {"sha256": sha(before), "bytes": before.stat().st_size},
            "after": {"sha256": sha(after), "bytes": after.stat().st_size},
            "scope": "prefix controls only, not a project export or assurance receipt"}
    save("prefix-controls.json", info)
    return before, after

def memory():
    vals = {}
    for line in Path("/proc/meminfo").read_text().splitlines():
        k, _, v = line.partition(":")
        if k in ("MemTotal", "MemAvailable", "SwapTotal", "SwapFree"):
            vals[k] = int(v.split()[0]) * 1024
    return vals

def read_if(path):
    try:
        return Path(path).read_text().strip()
    except OSError:
        return None

def cgroup_paths():
    # Inspect the actual enclosing cgroup as well as the root if v2 is present.
    base = Path("/sys/fs/cgroup")
    paths = [base]
    for line in Path("/proc/self/cgroup").read_text().splitlines():
        if line.startswith("0::"):
            p = base / line.split("::", 1)[1].lstrip("/")
            while p != base and p.is_relative_to(base):
                paths.append(p)
                p = p.parent
    return list(dict.fromkeys(paths))

CG = cgroup_paths()
MEM = memory()
limits = [MEM["MemTotal"]]
for p in CG:
    v = read_if(p / "memory.max")
    if v and v.isdigit():
        limits.append(int(v))
LIMIT = min(12 * 1024**3, min(limits) * 3 // 4)
require(LIMIT >= 4 * 1024**3, "unexpectedly small diagnostic runner")
save("resource-policy.json", {"address_space_limit_bytes": LIMIT,
     "host_memory_bytes": MEM, "cgroup_limits_bytes": limits, "guard_min_available_bytes": 1536*1024**2,
     "scope": "diagnostic resource cap; failure is not proof rejection",
     "disk_free_bytes": shutil.disk_usage(work).free})

def sample():
    result = {"monotonic": time.monotonic(), "host": memory(), "processes": [],
              "cgroups": [{"path": str(p), "current": read_if(p / "memory.current"),
                          "peak": read_if(p / "memory.peak"), "events": read_if(p / "memory.events")}
                         for p in CG]}
    for p in Path("/proc").iterdir():
        if not p.name.isdigit():
            continue
        s = read_if(p / "status")
        if not s:
            continue
        fields = dict(line.split(":", 1) for line in s.splitlines() if ":" in line)
        if fields.get("Name", "").strip() not in {"nanoda_bin", "leanchecker", "lake"}:
            continue
        result["processes"].append({"pid": int(p.name),
            **{k: fields[k].strip() for k in ("Name", "VmRSS", "VmHWM", "VmSize", "Threads") if k in fields}})
    return result

def bounded(name, argv, seconds):
    log = out / (name + ".log")
    trace = out / (name + ".resources.jsonl")
    args = ["/usr/bin/prlimit", "--as=" + str(LIMIT), "--", *map(str, argv)]
    save(name + ".command.json", {"argv": args, "deadline_seconds": seconds})
    print("DIAGNOSTIC START", name, flush=True)
    start = time.monotonic()
    reason = None
    with log.open("wb") as stream, trace.open("w") as telemetry:
        proc = subprocess.Popen(args, env=ENV, stdout=stream, stderr=subprocess.STDOUT,
                                start_new_session=True)
        try:
            while proc.poll() is None:
                state = sample()
                state["elapsed_seconds"] = round(time.monotonic() - start, 2)
                row = json.dumps(state, separators=(",", ":"))
                telemetry.write(row + "\n")
                telemetry.flush()
                print("RESOURCE", name, row, flush=True)
                if state["host"]["MemAvailable"] < 1536 * 1024**2:
                    reason = "host-memory-pressure-guard"
                elif time.monotonic() - start > seconds:
                    reason = "diagnostic-deadline"
                if reason:
                    break
                time.sleep(3)
        finally:
            if proc.poll() is None:
                try:
                    os.killpg(proc.pid, signal.SIGTERM)
                except ProcessLookupError:
                    pass
                try:
                    proc.wait(timeout=15)
                except subprocess.TimeoutExpired:
                    try:
                        os.killpg(proc.pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
                    proc.wait(timeout=15)
            code = proc.wait()
    tail = log.read_text(errors="replace")[-6000:]
    print("DIAGNOSTIC END", name, code, reason, tail, flush=True)
    result = {"exit": code, "stop_reason": reason, "seconds": round(time.monotonic() - start, 2),
              "log_sha256": sha(log), "telemetry_sha256": sha(trace), "scope": "diagnostic only"}
    save(name + ".result.json", result)
    return result

def sandbox(binary, export, config):
    exe = binary / "nanoda_bin"
    cmd = ["/usr/bin/env", "-i", "/usr/bin/bwrap",
           "--ro-bind", "/", "/", "--tmpfs", "/home", "--tmpfs", "/root",
           "--tmpfs", "/run/user", "--tmpfs", "/tmp", "--dir", "/tmp/home",
           "--dev", "/dev", "--proc", "/proc", "--clearenv", "--tmpfs", "/run", "--tmpfs", "/var"]
    for path in (config, export, exe, binary.parent):
        cmd += ["--ro-bind", str(path), str(path)]
    cmd += ["--setenv", "LEAN_ABORT_ON_PANIC", "1", "--setenv", "HOME", "/tmp/home",
            "--unshare-all", "--die-with-parent", "--new-session", "--chdir", "/tmp", "--", str(exe), str(config)]
    return cmd

def nanoda(name, binary, export, seconds):
    config = work / (name + ".json")
    cfg = {"use_stdin": False, "export_file_path": str(export),
           "permitted_axioms": ["propext", "Classical.choice", "Quot.sound"],
           "unpermitted_axiom_hard_error": False, "num_threads": 1,
           "nat_extension": True, "string_extension": True}
    config.write_text(json.dumps(cfg, separators=(",", ":")))
    save(name + ".config.json", cfg)
    digest = sha(export)
    r = bounded(name, sandbox(binary, export, config), seconds)
    require(sha(export) == digest, "diagnostic input changed")
    r["export_sha256"] = digest
    r["config_sha256"] = sha(config)
    save(name + ".result.json", r)
    return r

def official_default(name, binary, export):
    digest = sha(export)
    r = bounded(name, [binary / "lake", "check", "--from-export=" + str(export)], 360)
    log = (out / (name + ".log")).read_text(errors="replace")
    m = re.findall(r"^Uses axioms:[ \t]*([^\r\n]+)$", log, re.M)
    no = re.findall(r"^Uses no axioms[ \t]*$", log, re.M)
    fields = [v.strip() for v in m[0].split(",")] if len(m) == 1 else []
    receipt = (len(m) == 1 and not no and all(fields) and len(set(fields)) == len(fields)
               and set(fields) <= ALLOWED) or (len(no) == 1 and not m)
    r["control_accepted"] = (r["exit"] == 0 and r["stop_reason"] is None
                            and log.count("Lean default kernel accepts the solution") == 1 and receipt)
    r["export_sha256"] = digest
    r["official_axioms"] = sorted(fields)
    require(sha(export) == digest, "diagnostic input changed")
    save(name + ".result.json", r)
    return r

def main():
    require(git("rev-parse", "HEAD^") == HEAD, "wrong assurance parent")
    require(git("rev-parse", RC + "^{tree}") == TREE, "wrong frozen RC1")
    require(git("rev-parse", HEAD + ":docs/rc1/ra01-verify.py") ==
            git("rev-parse", "HEAD:docs/rc1/ra01-verify.py"), "original verifier changed")
    # Read constants from the unchanged authorized verifier, not from a
    # separately chosen checker/toolchain release.
    constants = {}
    for node in ast.parse(Path("docs/rc1/ra01-verify.py").read_text()).body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            if node.targets[0].id in {"ARCHIVE", "BINARIES"}:
                constants[node.targets[0].id] = ast.literal_eval(node.value)
    require(set(constants) == {"ARCHIVE", "BINARIES"}, "missing verifier constants")
    original, orig_receipt = checked_export(16447541973,
        "1ac2e52f50758e729a6e6234a5cb0f6ee36661deb1b66581368325560deb6c87",
        "original-exact-export.ndjson",
        "436c57398392a7db4f998243f001c480b8988b1d230b96dd4989aab0c9f99191")
    rc1, rc_receipt = checked_export(16457205562,
        "053c3fe4f879601d5d00626eba62f9806b33baad7d5ade80cc009172e4ec1d68",
        "rc1-default-environment.ndjson",
        "9300324135f57ba8ac8d1fb2d7637e37cda5e8b60ee7c36ca236c6da20e2be92")
    save("inputs.json", {"assurance_parent": HEAD, "diagnostic_head": git("rev-parse", "HEAD"),
                         "rc": RC, "tree": TREE, "inputs": [orig_receipt, rc_receipt]})
    before, after = prefix_pair(rc1)
    archive = work / "lean-4.36.0-linux.tar.zst"
    subprocess.run(["curl", "-fL", "--retry", "3", "-o", str(archive),
        "https://github.com/leanprover/lean4/releases/download/v4.36.0/lean-4.36.0-linux.tar.zst"],
        check=True, env=ENV)
    require(sha(archive) == constants["ARCHIVE"], "toolchain archive mismatch")
    subprocess.run(["tar", "--zstd", "-xf", str(archive), "-C", str(work)], check=True, env=ENV)
    bins = list(work.glob("*/bin/lake"))
    require(len(bins) == 1, "toolchain identity")
    binary = bins[0].parent
    actual = {name: sha(binary / name) for name in constants["BINARIES"]}
    require(actual == constants["BINARIES"], "checker binary mismatch")
    save("toolchain.json", {"archive": constants["ARCHIVE"], "binaries": actual})
    ENV["PATH"] = str(binary) + ":/usr/bin:/bin"
    positive = nanoda("original-positive", binary, original, 180)
    require(positive["exit"] == 0 and positive["stop_reason"] is None, "positive control did not accept")
    d0 = official_default("before-lean-default", binary, before)
    d1 = official_default("after-lean-default", binary, after)
    require(d0["control_accepted"] and d1["control_accepted"], "prefix validity not established")
    n0 = nanoda("before-nanoda", binary, before, 720)
    n1 = nanoda("after-nanoda", binary, after, 720)
    save("diagnostic-summary.json", {"assurance_parent": HEAD, "rc": RC, "tree": TREE,
         "target": TARGET, "controls": {"positive": positive, "before_default": d0, "after_default": d1,
                                       "before_nanoda": n0, "after_nanoda": n1},
         "scope": "Resource-bounded, serial prefix controls only; not full project proof checking.",
         "independent_replay_completed": False, "monolithic_acceptance": False,
         "owner_substitution_authorized": False, "release_acceptance": False})
    require(git("rev-parse", "HEAD^") == HEAD and git("rev-parse", RC + "^{tree}") == TREE,
            "pinned identities changed")

if __name__ == "__main__":
    try:
        main()
    finally:
        (out / "SHA256SUMS").write_text("".join(sha(p) + "  " + p.name + "\n"
            for p in sorted(out.iterdir()) if p.is_file() and p.name != "SHA256SUMS"))
