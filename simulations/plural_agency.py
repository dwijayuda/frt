"""Finite reference experiment for qualitative priority conflicts."""

import json


def diagnose(menu, cited_priorities):
    """Close only edges between eligible alternatives and inspect one-way chains."""
    alternatives = tuple(dict.fromkeys(menu))
    reach = {a: set() for a in alternatives}
    for higher, lower in cited_priorities:
        if higher in reach and lower in reach:
            reach[higher].add(lower)
    for pivot in alternatives:
        for source in alternatives:
            if pivot in reach[source]:
                reach[source].update(reach[pivot])

    return {
        "preserves_all": all(a not in reach[a] for a in alternatives),
        "retained": [
            a
            for a in alternatives
            if all(a not in reach[b] or b in reach[a] for b in alternatives)
        ],
    }


def library_scenarios():
    actions = ("repair", "keep-promise", "urgent-shift")
    reasons = (
        ("repair", "keep-promise"),
        ("keep-promise", "urgent-shift"),
        ("urgent-shift", "repair"),
    )
    return {
        "initial": diagnose(actions, reasons),
        "recipient_withdraws": diagnose(actions[1:], reasons),
        "no_eligible_action": diagnose((), reasons),
    }


if __name__ == "__main__":
    print(json.dumps(library_scenarios(), indent=2))
