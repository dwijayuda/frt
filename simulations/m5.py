"""Synthetic multi-round recovery and dyad-randomized design sensitivity."""
import argparse
import json
import math
import random
from pathlib import Path
from statistics import mean, variance

from simulations.run import wilson


def reports(seed, n_dyads, rounds, override_rate, error, truth):
    """Each dyad supplies two reports per round under a known open-loop action history."""
    rng = random.Random(seed)
    for dyad in range(n_dyads):
        entry = rng.random() < 0.5
        for time in range(rounds):
            action = entry ^ (rng.random() < override_rate)
            state = action if truth == "transformation" else entry
            for _ in range(2):
                flip = rng.random() < error
                # Changing the reporting channel can reproduce the transformation law.
                if truth == "reporting_shift":
                    flip = flip ^ (action != entry)
                yield dyad, time, entry, action, state ^ flip


def holdout(rows, cut_dyad, cut_time):
    """Keep only early training records and later records of entirely new dyads."""
    train, test = [], []
    for dyad, time, entry, action, report in rows:
        if dyad < cut_dyad and time < cut_time:
            train.append((entry, action, report))
        elif dyad >= cut_dyad and time >= cut_time:
            test.append((entry, action, report))
    return train, test


def mismatch(rows, mechanism):
    index = {"discovery": 0, "transformation": 1, "reporting_shift": 1}[mechanism]
    return sum(row[index] != row[2] for row in rows)


def binary_scores(probability, observed_rate):
    return (
        -observed_rate * math.log(probability) - (1 - observed_rate) * math.log1p(-probability),
        observed_rate * (1 - probability)**2 + (1 - observed_rate) * probability**2,
    )


def fitted_scores(train, test, mechanism):
    if mechanism == "prevalence":
        probability = (sum(row[2] for row in train) + 1) / (len(train) + 2)
        rate = mean(row[2] for row in test)
    else:
        probability = min(0.5, (mismatch(train, mechanism) + 1) / (len(train) + 2))
        rate = mismatch(test, mechanism) / len(test)
    return binary_scores(probability, rate)


def recovery_grid(seed, n_dyads, replications):
    results = []
    names = ("discovery", "transformation", "reporting_shift", "prevalence")
    for truth in names[:3]:
        for override in (0.0, 0.05, 0.2):
            for error in (0.1, 0.4, 0.49, 0.5):
                wins = {name: 0 for name in names}
                losses = {name: [] for name in names}
                briers = {name: [] for name in names}
                singleton_wins = 0
                for k in range(replications):
                    rows = reports(seed + k, n_dyads, 6, override, error, truth)
                    train, test = holdout(rows, n_dyads // 2, 4)
                    scores = {name: fitted_scores(train, test, name) for name in names}
                    best = min(score[0] for score in scores.values())
                    winners = [name for name, (loss, _) in scores.items() if abs(loss - best) < 1e-12]
                    singleton_wins += int(winners == [truth])
                    for name, (loss, brier) in scores.items():
                        wins[name] += int(name in winners)
                        losses[name].append(loss)
                        briers[name].append(brier)
                results.append({
                    "truth": truth, "override": override, "report_error": error,
                    "best_or_tied": wins,
                    "true_candidate_best_wilson_95": wilson(wins[truth], replications),
                    "unique_true_wins": singleton_wins,
                    "mean_heldout_log_loss": {name: mean(values) for name, values in losses.items()},
                    "mean_heldout_brier": {name: mean(values) for name, values in briers.items()},
                })
    return results


def dyad_outcome(rng, probability, intradyad_correlation):
    first = rng.random() < probability
    second = first if rng.random() < intradyad_correlation else rng.random() < probability
    return (first + second) / 2


def missing_bounds(control, treatment, n_arm):
    """Worst-case ITT contrast assuming each missing dyad outcome lies in [0, 1]."""
    c_lower = sum(control) / n_arm
    c_upper = c_lower + (n_arm - len(control)) / n_arm
    t_lower = sum(treatment) / n_arm
    t_upper = t_lower + (n_arm - len(treatment)) / n_arm
    return t_lower - c_upper, t_upper - c_lower


def difference_ci(control, treatment):
    """Unadjusted complete-case dyad mean difference and normal interval."""
    if min(len(control), len(treatment)) < 2:
        return None
    effect = mean(treatment) - mean(control)
    se = math.sqrt(variance(control) / len(control) + variance(treatment) / len(treatment))
    return effect, effect - 1.959963984540054 * se, effect + 1.959963984540054 * se


def trial(seed, n_dyads, effect, rho, missing):
    rng = random.Random(seed)
    arms = ([], [])
    for arm in (0, 1):
        for _ in range(n_dyads // 2):
            outcome = dyad_outcome(rng, 0.45 + arm * effect, rho)
            rate = {
                "none": 0.0, "mcar": 0.15,
                "mnar": 0.10 + 0.25 * (1 - outcome if arm else outcome),
            }[missing]
            if rng.random() >= rate:
                arms[arm].append(outcome)
    return difference_ci(*arms), missing_bounds(*arms, n_dyads // 2)


def planning_grid(seed, replications):
    results = []
    for n in (80, 160, 320, 640):
        for effect in (0.0, 0.10, 0.15):
            for rho in (0.2, 0.6):
                for missing in ("none", "mcar", "mnar"):
                    trials = [trial(seed + k, n, effect, rho, missing) for k in range(replications)]
                    intervals = [interval for interval, _ in trials if interval is not None]
                    positive = sum(lo > 0 for _, lo, _ in intervals)
                    covers = sum(lo <= effect <= hi for _, lo, hi in intervals)
                    robust = sum(lo > 0 for _, (lo, _) in trials)
                    results.append({
                        "dyads": n, "effect": effect, "intradyad_correlation": rho,
                        "missingness": missing, "analyzable": len(intervals),
                        "mean_complete_case_difference": mean(point for point, _, _ in intervals)
                            if intervals else None,
                        "positive_intervals": positive, "covers_truth": covers,
                        "positive_rate_wilson_95": wilson(positive, len(intervals)) if intervals else None,
                        "positive_worst_case_point_bounds": robust,
                    })
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seed", type=int, default=20261206)
    parser.add_argument("--dyads", type=int, default=240)
    parser.add_argument("--recovery-reps", type=int, default=48)
    parser.add_argument("--planning-reps", type=int, default=240)
    parser.add_argument("--check", type=Path, help="verify a saved result file")
    args = parser.parse_args()
    if args.dyads < 4 or min(args.recovery_reps, args.planning_reps) < 1:
        parser.error("at least four dyads and positive replication counts are required")
    recovery = recovery_grid(args.seed, args.dyads, args.recovery_reps)
    planning = planning_grid(args.seed, args.planning_reps)
    generated = json.dumps({
        "settings": {"seed": args.seed, "dyads": args.dyads, "recovery_reps": args.recovery_reps,
                     "planning_reps": args.planning_reps},
        "recovery": recovery,
        "planning": planning,
    }, indent=2, sort_keys=True, allow_nan=False)
    if args.check is None:
        print(generated)
        return
    # Compare counts exactly and allow insignificant library rounding in scores.
    def read_float(value):
        return round(float(value), 10)

    expected = json.loads(args.check.read_text(encoding="utf-8"), parse_float=read_float)
    actual = json.loads(generated, parse_float=read_float)
    if expected != actual:
        raise SystemExit(f"Synthetic results differ from {args.check}")
    print(f"Verified {len(recovery)} recovery conditions and {len(planning)} planning conditions.")


if __name__ == "__main__":
    main()
