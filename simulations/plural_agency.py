"""Finite reference experiment for qualitative priority conflicts."""

import argparse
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


def memorial_scenarios():
    """Compare stated priorities and the eligible menu in a fictional memorial."""
    actions = ("share-story", "general-thanks", "postpone")
    continuity = ("share-story", "general-thanks")
    acknowledgement = ("general-thanks", "postpone")
    discretion = ("postpone", "share-story")
    all_priorities = (continuity, acknowledgement, discretion)
    return {
        "continuityAndAcknowledgement": diagnose(actions, (continuity, acknowledgement)),
        "discretionAndAcknowledgement": diagnose(actions, (discretion, acknowledgement)),
        "allPriorities": diagnose(actions, all_priorities),
        "storyPermissionWithdrawn": diagnose(actions[1:], all_priorities),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--memorial", action="store_true", help="print the RB57 comparison")
    args = parser.parse_args()
    print(json.dumps(memorial_scenarios() if args.memorial else library_scenarios(), indent=2))
