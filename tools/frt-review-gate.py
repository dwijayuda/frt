"""Plan exact-revision FRT checks and validate an AI review receipt locally."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
MODES = ("development", "milestone", "release")
ALWAYS = {"scope", "independent-review"}
ALL = {
    "documentation", "formal-fixtures", "simulation-and-replay", "canvas",
    "research-browser", "art", "distribution", "integration",
}
UI = {"canvas", "distribution"}
RUNTIME = {"simulation-and-replay", "canvas", "research-browser"}
IMMUTABLE_GATE = ALWAYS | {"release"}
MODEL_INPUTS = {
    "town.ts", "town-affect.ts", "town-agreements.ts", "town-autonomy.ts", "town-calendar.ts",
    "town-chronicle.ts", "town-families.ts", "town-generations.ts", "town-geography.ts",
    "town-life-trace.ts", "town-lifecycle.ts", "town-model-registry.ts", "town-schedule.ts",
}


def git(*args):
    return subprocess.check_output(["git", "-C", ROOT, *args])


def revision(ref):
    return git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").decode().strip()


def checks_for(path):
    if path == "AGENTS.md" or path.startswith((".github/", "tools/")):
        return ALL
    if path.startswith(("worlds/play/", "worlds/scripts/")) or path == "CNAME":
        return ALL
    if path in {"README.md", "CHANGELOG.md", "worlds/README.md"} or path.startswith(("docs/", "paper/")):
        return {"documentation"} if path.endswith((".md", ".tex", ".bib")) else ALL
    if path.startswith(("FRT/", "simulations/")) or path in {"FRT.lean", "lean-toolchain", "lakefile.toml", "lake-manifest.json"}:
        return {"formal-fixtures", "simulation-and-replay"}
    if path.startswith(("tests/", "research/", "worlds/fixtures/")):
        return {"documentation"} if path.endswith(".md") else {"formal-fixtures", *RUNTIME}
    if path.startswith("worlds/art/"):
        return {"art", *UI}
    if path.startswith(("worlds/experiments/stage36g/", "worlds/experiments/stage7/")):
        return UI
    if path.startswith("worlds/src/features/research/atlas/"):
        return {"formal-fixtures", *RUNTIME, "distribution"}
    if path.startswith("worlds/src/") and path.removeprefix("worlds/src/") in MODEL_INPUTS:
        return {"formal-fixtures", *RUNTIME}
    if path.startswith(("worlds/src/", "worlds/tests/")):
        return RUNTIME
    if path.startswith("playground/"):
        return {"research-browser", "distribution"}
    return ALL


def plan(base_ref, head_ref, mode):
    base, head = revision(base_ref), revision(head_ref)
    if git("merge-base", base, head).decode().strip() != base:
        raise ValueError("Base must be an ancestor of the candidate. Fetch and choose the intended comparison.")
    paths = git("diff", "--name-only", "--no-renames", "-z", base, head).decode().split("\0")[:-1]
    gates = ALWAYS.union(*(checks_for(path) for path in paths))
    if mode == "milestone" and (gates - ALWAYS - {"documentation"}):
        gates.add("integration")
    if mode == "release":
        gates.update(ALL | {"release"})
    return {
        "base": base,
        "head": head,
        "tree": git("rev-parse", head + "^{tree}").decode().strip(),
        "policy_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        "mode": mode,
        "changed_paths": paths,
        "required_gates": sorted(gates),
    }


def present(value):
    return isinstance(value, str) and bool(value.strip())


def validate(expected, receipt):
    if not isinstance(receipt, dict):
        raise ValueError("Review receipt must be an object.")
    for key in ("base", "head", "tree", "policy_sha256", "mode"):
        if receipt.get(key) != expected[key]:
            raise ValueError(f"Review receipt has a different {key}.")
    implementation = receipt.get("implementation_session")
    reviewer = receipt.get("review_session")
    if not present(implementation) or not present(reviewer) or implementation == reviewer:
        raise ValueError("Record distinct implementation and AI review sessions.")
    if not present(receipt.get("review_model")):
        raise ValueError("Record the AI reviewer model identity.")
    checks = receipt.get("checks")
    if not isinstance(checks, dict):
        raise ValueError("Review receipt requires per-gate checks.")
    missing = set(expected["required_gates"]) - set(checks)
    if missing:
        raise ValueError("Missing gates: " + ", ".join(sorted(missing)))
    for name, item in checks.items():
        if not isinstance(item, dict) or not present(item.get("evidence")):
            raise ValueError(f"{name} needs a cited evidence record.")
        state = item.get("status")
        if state == "reused" and name not in IMMUTABLE_GATE:
            if not present(item.get("same_inputs")) or not present(item.get("prior_receipt")):
                raise ValueError(f"{name} needs matching inputs and the prior accepted receipt.")
        elif state != "passed":
            raise ValueError(f"{name} is not approved for this candidate.")
    if receipt.get("decision") != "pass":
        raise ValueError("The AI reviewer has not passed this candidate.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", required=True)
    parser.add_argument("--head", default="HEAD")
    parser.add_argument("--mode", choices=MODES, default="development")
    parser.add_argument("--check-receipt", type=Path)
    args = parser.parse_args()
    try:
        result = plan(args.base, args.head, args.mode)
        if args.check_receipt:
            validate(result, json.loads(args.check_receipt.read_text()))
            result["receipt"] = "structurally valid; verify identity and evidence via the trusted review channel"
        print(json.dumps(result, indent=2))
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        print(str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
