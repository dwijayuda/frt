"""Synthetic FRT examples. Python executes outside the Lean trust boundary."""
import argparse
import json
import math
import random
from statistics import mean


def endpoint(mechanism, seed, action):
    """Post-action record for the one-action Lean experiment."""
    if mechanism == "discovery":
        return action, seed
    if mechanism == "transformation":
        return action, action
    raise ValueError(f"unknown mechanism: {mechanism}")


def trace_weight(states, reports, match_weight, flip_weight):
    """Integer numerator of the independent binary report law at a fixed horizon."""
    if len(states) != len(reports):
        return 0
    return math.prod(match_weight if state == report else flip_weight
                     for state, report in zip(states, reports, strict=True))


def knows(records, truths, actual):
    return all(truth for record, truth in zip(records, truths, strict=True)
               if record == records[actual])


def run_actions(actions):
    state = False
    for action in actions:
        state = not state if action else True
    return state


def finite_fixtures():
    truths = (True, False, False)
    own = ((True, True, False), (True, False, True))
    common_records = ((False, False, True), (True, False, False))
    proposition = (True, True, False)
    mutual_knowledge = tuple(knows(records, proposition, 0) for records in common_records)
    first_level = tuple(all(knows(records, proposition, h) for records in common_records)
                        for h in range(3))
    second_level = all(knows(records, first_level, 0) for records in common_records)
    return {
        "attraction": [knows(records, truths, 0) for records in own],
        "mutual_knowledge": list(mutual_knowledge),
        "modal_nested": [first_level[0], second_level],
        "selective_disclosure": [knows(records, (True, False), 0)
                                 for records in ((True, False), (None, None))],
        "order": [run_actions((False, True)), run_actions((True, False))],
        "noisy_trace_weights": [
            trace_weight((False, False), (False, True), 9, 1),
            trace_weight((False, True), (False, True), 9, 1),
        ],
        "mechanisms": [endpoint("discovery", True, True) == endpoint("transformation", True, True),
                       endpoint("discovery", False, True) == endpoint("transformation", False, True)],
    }


def feedback_paths(seed, dyads=4, rounds=8):
    """Paired illustration of fixed ranks and partner-dependent state/rank updates."""
    rng = random.Random(seed)
    results = []
    for _ in range(dyads):
        start = tuple(rng.choices((False, True), k=2))
        context = rng.choices((False, True), k=rounds)
        paths = {}
        for updates in (False, True):
            rank = start
            earlier = start
            rounds_out = []
            for opportunity in context:
                actions = tuple(wants_a and opportunity for wants_a in rank)
                state = tuple(a != old for a, old in zip(actions, earlier, strict=True))
                shared = actions[0] == actions[1]
                next_rank = ((actions[1] != state[0], actions[0] != state[1])
                             if updates else rank)
                rounds_out.append({"actions": actions, "individual_state": state,
                                   "shared": shared, "ranks": rank, "next_ranks": next_rank})
                earlier, rank = actions, next_rank
            paths["feedback" if updates else "fixed_ranks"] = rounds_out
        results.append({"initial_ranks": start, "opportunities": context, "paths": paths})
    return results


def generate(seed, size, override_rate, error_rate, truth):
    """Draw independent synthetic dyads. The analyst observes seed, action and report."""
    rng = random.Random(seed)
    rows = []
    for _ in range(size):
        latent_at_entry = rng.random() < 0.5
        action = latent_at_entry ^ (rng.random() < override_rate)
        _, prediction = endpoint(truth, latent_at_entry, action)
        report = prediction ^ (rng.random() < error_rate)
        rows.append((latent_at_entry, action, report))
    return rows


def wilson(success, total):
    z = 1.959963984540054
    p = success / total
    scale = 1 + z * z / total
    center = (p + z * z / (2 * total)) / scale
    margin = z * math.sqrt(p * (1 - p) / total + z * z / (4 * total**2)) / scale
    return [max(0.0, center - margin), min(1.0, center + margin)]


def fit_and_score(rows, mechanism):
    split = len(rows) // 2
    train, test = rows[:split], rows[split:]
    if mechanism == "prevalence":
        probability = (sum(report for _, _, report in train) + 1) / (len(train) + 2)
        predictions = [(probability, report) for _, _, report in test]
    else:
        errors = sum(endpoint(mechanism, seed, action)[1] != report
                     for seed, action, report in train)
        error = min(0.5, (errors + 1) / (len(train) + 2))
        predictions = [(1 - error if endpoint(mechanism, seed, action)[1] else error, report)
                       for seed, action, report in test]
    return {
        "log_loss": mean(-math.log(p if report else 1 - p) for p, report in predictions),
        "brier": mean((p - report)**2 for p, report in predictions),
    }


def sweep(seed, size):
    results = []
    for truth in ("discovery", "transformation"):
        for override in (0.0, 0.05, 0.2):
            for error in (0.0, 0.1, 0.4, 0.5):
                rows = generate(seed, size, override, error, truth)
                scores = {m: fit_and_score(rows, m)
                          for m in ("discovery", "transformation", "prevalence")}
                difference = scores["discovery"]["log_loss"] - scores["transformation"]["log_loss"]
                selected = ("tie" if abs(difference) < 1e-12
                            else "discovery" if difference < 0 else "transformation")
                separated = sum(entry != action for entry, action, _ in rows)
                results.append({
                    "truth": truth, "override_rate": override, "report_error": error,
                    "noiseless_disagreement": separated / size,
                    "disagreement_wilson_95": wilson(separated, size),
                    "scores": scores, "selected_mechanism": selected,
                })
    return results


def repeated_recovery(seed, size, repeats):
    # Use the same settings and matched draws for each truth within a replication.
    replications = [sweep(seed + k, size) for k in range(repeats)]
    summary = []
    for settings in zip(*replications, strict=True):
        first = settings[0]
        truth = first["truth"]
        correct = sum(row["selected_mechanism"] == truth for row in settings)
        tied = sum(row["selected_mechanism"] == "tie" for row in settings)
        summary.append({
            "truth": truth, "override_rate": first["override_rate"],
            "report_error": first["report_error"], "correct": correct, "ties": tied,
            "wrong": repeats - correct - tied, "correct_wilson_95": wilson(correct, repeats),
        })
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seed", type=int, default=20261206)
    parser.add_argument("--size", type=int, default=2000, help="independent dyads per setting")
    parser.add_argument("--repeats", type=int, default=16)
    args = parser.parse_args()
    if args.size < 4:
        parser.error("--size must be at least 4")
    if args.repeats < 1:
        parser.error("--repeats must be positive")
    print(json.dumps({
        "seed": args.seed,
        "size": args.size,
        "finite_fixtures": finite_fixtures(),
        "paired_feedback_paths": feedback_paths(args.seed),
        "repeats": args.repeats,
        "recovery": sweep(args.seed, args.size),
        "recovery_summary": repeated_recovery(args.seed, args.size, args.repeats),
    }, indent=2, sort_keys=True, allow_nan=False))


if __name__ == "__main__":
    main()
