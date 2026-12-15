"""Finite reference oracles and exact synthetic release comparisons."""
import argparse
import json
from fractions import Fraction
from itertools import product
from pathlib import Path


def visible_links(visible, proposed):
    shown = set(visible)
    return [edge for edge in proposed if edge["parent"] in shown
            and edge["child"] in shown and edge["parent"] < edge["child"]]


def origin_flags(roster, copies):
    """Map each registered origin to presence of positive and negative copies."""
    records = {source: set() for source in roster}
    for source, bit in copies:
        if source in records:
            records[source].add(bit)
    return [[True in records[source], False in records[source]] for source in roster]


def mass_from_flags(flags):
    yes = no = 1
    for positive, negative in flags:
        if positive != negative:
            yes *= 3 if positive else 1
            no *= 1 if positive else 3
    return [yes, no]


def schedule(offers, active, grants, credits):
    """Allocate indivisible synthetic task slots against an execution-time snapshot."""
    remaining = list(credits)
    accepted = []
    for left, right, window in offers:
        key = (left, right, window)
        if left == right:
            continue
        if not all(active[i] and remaining[i] > 0 and (i, *key) in grants
                   for i in (left, right)):
            continue
        remaining[left] -= 1
        remaining[right] -= 1
        accepted.append([left, right])
    return accepted, remaining


def classify(bools):
    values = set(bools)
    if not values:
        return "inconsistent"
    if len(values) > 1:
        return "ambiguous"
    return "supported" if True in values else "excluded"


def expected_brier(shared, duplicate_aware):
    """Exact expectation over the binary truth and one or two 3:1 noisy sensors."""
    loss = Fraction(0)
    for truth in (False, True):
        for a, b in product((False, True), repeat=2):
            first = Fraction(3 if a == truth else 1, 4)
            second = Fraction(3 if b == truth else 1, 4)
            weight = first * int(a == b) if shared else first * second
            copies = [a] if shared and duplicate_aware else [a, b]
            yes, no = mass_from_flags([[bit, not bit] for bit in copies])
            estimate = Fraction(yes, yes + no)
            loss += weight * (int(truth) - estimate)**2 / 2
    return loss


def annotation_summary(annotations):
    """Score a fixed nearest-visible baseline against constructor-known links."""
    labelled = [row for row in annotations if row["status"] == "labelled"]
    scored = len(labelled)
    hits = 0
    disclosed = 0
    for row in labelled:
        child = row["child"]
        previous = [turn for turn in row["visible"] if turn < child]
        guess = max(previous, default=None)
        hits += guess == row["parent"]
        checked = visible_links(row["visible"], row["proposed"])
        expected = [] if row["parent"] is None else [
            {"parent": row["parent"], "child": child, "kind": row["kind"]}]
        if checked != expected:
            raise ValueError(f"Authored label disagrees with structural fixture {row['id']}")
        disclosed += len(checked)
    return {
        "labelled": scored, "uncertain": len(annotations) - scored,
        "verified_fixture_links": disclosed, "nearest_visible_hits": hits,
        "nearest_visible_accuracy": str(Fraction(hits, scored)) if scored else None,
    }


def results(annotations):
    offers = [(0, 1, 0), (0, 2, 0), (1, 3, 0)]
    grants = {(agent, *offer) for offer in offers for agent in offer[:2]}
    active = [True] * 4
    normal, _ = schedule(offers, active, grants, [1] * 4)
    reordered, _ = schedule(offers[1:] + offers[:1], active, grants, [1] * 4)
    exit_first, _ = schedule(offers, [False, *active[1:]], grants, [1] * 4)
    return {
        "annotation_screen": annotation_summary(annotations),
        "calibration": {
            "duplicate_aware_shared_brier": str(expected_brier(True, True)),
            "naive_shared_brier": str(expected_brier(True, False)),
            "independent_brier": str(expected_brier(False, True)),
        },
        "scheduler": {"offered": len(offers), "ordered": normal,
                      "reordered": reordered, "agent_zero_exits": exit_first},
    }


def support_comparison():
    """Compare separate joint-conversation and support scopes in one window."""
    joint = (0, 1, 0)
    support = (0, 2, 0)
    offers = [joint, support]
    grants = {(person, *offer) for offer in offers for person in offer[:2]}
    joint_paused = grants - {(0, *joint)}
    cases = (
        ("jointOnly", grants - {(0, *support)}, [1, 1, 1]),
        ("supportOnly", joint_paused, [1, 1, 1]),
        ("supportDeclined", joint_paused - {(0, *support)}, [1, 1, 1]),
        ("supportUnavailable", joint_paused, [1, 1, 0]),
    )
    comparison = {}
    for name, case_grants, credits in cases:
        accepted, remaining = schedule(offers, [True, True, True], case_grants, credits)
        comparison[name] = {"accepted": accepted, "remaining": remaining}
    return comparison


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", type=Path, help="compare output with a committed archive")
    mode.add_argument("--support", action="store_true", help="print the RB42 appointment comparison")
    parser.add_argument("--annotations", type=Path,
                        default=Path("research/communication-annotation-fixtures.json"))
    args = parser.parse_args()
    if args.support:
        print(json.dumps(support_comparison(), indent=2, sort_keys=True))
        return
    source = json.loads(args.annotations.read_text(encoding="utf-8"))
    output = json.dumps(results(source), indent=2, sort_keys=True) + "\n"
    if args.check:
        if args.check.read_text(encoding="utf-8") != output:
            parser.exit(1, f"Synthetic archive differs from {args.check}.\n")
        print(f"Reproduced {args.check}.")
    else:
        print(output, end="")


if __name__ == "__main__":
    main()
