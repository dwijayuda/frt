"""Evaluate a one-file upstream Nanoda backport, not release assurance.

Retain the original diagnostic resource cap, sandbox and exact archive verifier.
No changes to the original proof checker, toolchain, exports, or acceptance rules.
"""
import json
import re
import zipfile
from pathlib import Path
import importlib.util
spec = importlib.util.spec_from_file_location("ra01_diagnostic", Path(__file__).with_name("ra01-nanoda-diagnostic.py"))
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

# The imported helper runs no prior causal experiments. Its resource policy
# and paths are reused; all receipts belong to this new diagnostic run.
PARENT = "b8f663cbf93c3a7c3ac6e981e1389e5f5d754ed3"
PR = "fb997a619d006b0065d5dabd9f22839e78e931ed"
BASE = "4c544ed4099c8227f07d5de77ad1e69fb0740a27"
FIX = "9f2b66cfc5adca90231a863a16fc06226bed8f6a"
BINARY = d.work / "checker" / "bin" / "nanoda_bin"

def exact_project(artifact, archive_hash, member, export_hash, source, roots, count):
    p, receipt = d.checked_export(artifact, archive_hash, member, export_hash)
    with zipfile.ZipFile(d.work / (str(artifact) + ".zip")) as z:
        cov = json.loads(z.read("project-coverage.json"))
        prep = json.loads(z.read("prepared.json"))
    d.require(cov["file"] == member and cov["source"] == source
              and cov["required"] == cov["covered"] == roots
              and cov["missing"] == [] and cov["export_sha256"] == export_hash
              and cov["declarations"] == count and set(cov["axioms"]) <= d.ALLOWED,
              "project scope mismatch")
    d.require(prep["rc"] == d.RC and prep["tree"] == d.TREE
              and any(v["head"] == source and v["status"] == ""
                      for v in prep["states"].values()), "prepared source mismatch")
    receipt["coverage"] = cov
    return p, receipt

def run(name, export, threads, seconds):
    cfg = {"use_stdin": False, "export_file_path": str(export),
           "permitted_axioms": ["propext", "Classical.choice", "Quot.sound"],
           "unpermitted_axiom_hard_error": False, "num_threads": threads,
           "nat_extension": True, "string_extension": True,
           "print_success_message": True}
    config = d.work / (name + ".json")
    config.write_text(json.dumps(cfg, separators=(",", ":")))
    d.save(name + ".config.json", cfg)
    before = d.sha(export)
    binary_hash = d.sha(BINARY)
    result = d.bounded(name, d.sandbox(BINARY.parent, export, config), seconds)
    d.require(d.sha(export) == before and d.sha(BINARY) == binary_hash, "input changed")
    log = (d.out / (name + ".log")).read_text(errors="replace")
    matches = re.findall(r"Checked (\d+) declarations with no errors(?:, skipping exported but unpermitted axioms ([^\r\n]*))?", log)
    result.update({"export_sha256": before, "binary_sha256": binary_hash,
                   "config_sha256": d.sha(config), "counts": matches,
                   "accepted": result["exit"] == 0 and result["stop_reason"] is None
                               and len(matches) == 1 and int(matches[0][0]) > 0
                               and matches[0][1] in ("", '["sorryAx"]')})
    d.save(name + ".result.json", result)
    return result

def negative(source):
    # Same complete small, previously accepted export. Change exactly one
    # theorem proof pointer to its own proposition, a type, not a proof.
    # All other serialized records remain byte-identical.
    dest = d.work / "invalid-proof-control.ndjson"
    mutation = None
    with source.open("rb") as src, dest.open("wb") as out:
        for number, row in enumerate(src, 1):
            if mutation is None:
                item = json.loads(row)
                t = item.get("thm")
                if t and t["type"] != t["value"]:
                    old = t["value"]
                    t["value"] = t["type"]
                    mutation = {"line": number, "theorem_name_index": t["name"],
                                "original_proof": old, "replacement": t["type"]}
                    row = json.dumps(item, separators=(",", ":")).encode() + b"\n"
            out.write(row)
    d.require(mutation is not None, "no theorem control")
    mutation.update({"source_sha256": d.sha(source), "mutant_sha256": d.sha(dest)})
    d.save("negative-mutation.json", mutation)
    return dest

def main():
    d.require(d.git("rev-parse", "HEAD^") == PARENT, "unexpected diagnostic parent")
    d.require(d.git("rev-parse", d.RC + "^{tree}") == d.TREE, "RC tree mismatch")
    d.require(d.git("rev-parse", PR + "^{tree}") == "0d955e7a529c671f2cba99f264e378117b8a97d8",
              "PR41 tree mismatch")
    d.require(d.git("rev-parse", d.HEAD + ":docs/rc1/ra01-verify.py") ==
              d.git("rev-parse", "HEAD:docs/rc1/ra01-verify.py"), "original verifier changed")
    d.require(BINARY.is_file(), "missing isolated checker build")
    original, orig = d.checked_export(16447541973,
        "1ac2e52f50758e729a6e6234a5cb0f6ee36661deb1b66581368325560deb6c87",
        "original-exact-export.ndjson",
        "436c57398392a7db4f998243f001c480b8988b1d230b96dd4989aab0c9f99191")
    pr, p = exact_project(16456789294,
        "de1060bfdd8f0afe1600110001a17034724585201dc0a8f6428da3dfde241ee6",
        "pr41-default-environment.ndjson",
        "54fcf4201654b6c51468660704104d613d855aa1b7d814d2e9721bcf80f39366", PR, 302, 107487)
    rc, r = exact_project(16457205562,
        "053c3fe4f879601d5d00626eba62f9806b33baad7d5ade80cc009172e4ec1d68",
        "rc1-default-environment.ndjson",
        "9300324135f57ba8ac8d1fb2d7637e37cda5e8b60ee7c36ca236c6da20e2be92", d.RC, 641, 109179)
    d.save("input-receipts.json", {"inputs": [orig, p, r], "patched_binary_sha256": d.sha(BINARY),
           "upstream_base": BASE, "upstream_fix": FIX, "head": d.git("rev-parse", "HEAD"),
           "rc": d.RC, "tree": d.TREE, "scope": "diagnostic only"})
    # A changed checker requires a positive and a negative control.
    positive = run("original-positive", original, 1, 180)
    d.require(positive["accepted"], "patched checker failed positive control")
    invalid = run("invalid-proof-negative", negative(original), 1, 180)
    log = (d.out / "invalid-proof-negative.log").read_text(errors="replace")
    negative_ok = (invalid["exit"] != 0 and invalid["stop_reason"] is None
                   and not invalid["accepted"] and "assertion failed: self.def_eq" in log)
    d.require(negative_ok, "no demonstrated type rejection on negative control")
    # One run per missing full export, under the original four-thread
    # settings and same sandbox. No prefix/filtered project input.
    results = {}
    for name, export in (("pr41-complete", pr), ("rc1-complete", rc)):
        results[name] = run(name, export, 4, 1200)
    d.save("backport-summary.json", {"positive": positive, "negative_type_rejected": negative_ok,
          "projects": results, "complete_export_diagnostic_success":
              all(v["accepted"] for v in results.values()),
          "independent_release_replay_completed": False,
          "original_monolithic_obligation_completed": False,
          "owner_substitution_authorized": False, "release_acceptance": False})
    d.require(all(v["accepted"] for v in results.values()), "full export diagnostic incomplete")

if __name__ == "__main__":
    try:
        main()
    finally:
        (d.out / "SHA256SUMS").write_text("".join(d.sha(p) + "  " + p.name + "\n"
            for p in sorted(d.out.iterdir()) if p.is_file() and p.name != "SHA256SUMS"))
