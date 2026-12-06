"""Time-held-out recorded-proximity baselines for SocioPatterns HighSchool2013."""
import argparse
from collections import Counter, defaultdict
from datetime import datetime, timezone
import gzip
from hashlib import sha256
from itertools import combinations
import json
from math import log, log1p
from pathlib import Path


MODELS = (
    ("prevalence", ()),
    ("same_class", (0,)),
    ("previous_day", (1,)),
    ("class_and_previous_day", (0, 1)),
    ("class_previous_day_and_common_neighbor", (0, 1, 2)),
)


def read_contacts(raw: bytes):
    """Count observed 20-second windows per unordered pair and UTC date."""
    classes = {}
    dates = defaultdict(Counter)
    seen = set()
    for number, line in enumerate(raw.splitlines(), 1):
        timestamp, left, right, left_class, right_class = line.split()
        time = int(timestamp)
        if left == right:
            raise ValueError(f"Self-contact at row {number}")
        for student, group in ((left, left_class), (right, right_class)):
            if classes.setdefault(student, group) != group:
                raise ValueError(f"Inconsistent class at row {number}")
        pair = tuple(sorted((left, right)))
        if (time, pair) in seen:
            raise ValueError(f"Repeated time and pair at row {number}")
        seen.add((time, pair))
        date = datetime.fromtimestamp(time, timezone.utc).date().isoformat()
        dates[date][pair] += 1
    return classes, dict(sorted(dates.items()))


def transition_cells(roster, classes, previous, target):
    neighbors = {student: set() for student in roster}
    for first, second in previous:
        if first in neighbors and second in neighbors:
            neighbors[first].add(second)
            neighbors[second].add(first)
    cells = Counter()
    for first, second in combinations(sorted(roster), 2):
        pair = (first, second)
        predictors = (
            classes[first] == classes[second],
            pair in previous,
            not neighbors[first].isdisjoint(neighbors[second]),
        )
        cells[predictors, pair in target] += 1
    return cells


def score_models(train, test):
    def key(values, positions):
        return tuple(values[i] for i in positions)

    total = sum(train.values())
    if not total:
        raise ValueError("The training roster needs at least two observed individuals")
    prior = (sum(n for (_, observed), n in train.items() if observed) + 0.5) / (total + 1)
    total_test = sum(test.values())
    results = {}
    for model, positions in MODELS:
        train_totals, train_positives = Counter(), Counter()
        for (values, observed), n in train.items():
            group = key(values, positions)
            train_totals[group] += n
            train_positives[group] += n * observed

        brier, loss = 0.0, 0.0
        ranked = defaultdict(Counter)
        for (values, observed), n in test.items():
            group = key(values, positions)
            p = ((train_positives[group] + 0.5) / (train_totals[group] + 1)
                 if train_totals[group] else prior)
            brier += n * (p - observed) ** 2
            loss -= n * (log(p) if observed else log1p(-p))
            ranked[p][observed] += n
        positives = sum(hist[True] for hist in ranked.values())
        cumulative, true_positive, average_precision = 0, 0, 0.0
        for p in sorted(ranked, reverse=True):
            hist = ranked[p]
            cumulative += hist[True] + hist[False]
            true_positive += hist[True]
            average_precision += hist[True] * true_positive / cumulative
        results[model] = {
            "brier": brier / total_test if total_test else None,
            "log_loss": loss / total_test if total_test else None,
            "average_precision": average_precision / positives if positives else None,
        }
    return results


def evaluate_week(classes, dated, thresholds=(1, 3, 6)):
    days = list(dated)
    if len(days) != 5:
        raise ValueError("Expected five observation dates")
    first_three = [dated[day] for day in days[:3]]
    roster = {student for visits in first_three for pair in visits for student in pair}
    report = []
    for threshold in thresholds:
        edges = [{pair for pair, windows in dated[day].items() if windows >= threshold} for day in days]
        daily = [transition_cells(roster, classes, previous, target)
                 for previous, target in zip(edges, edges[1:])]
        for fit, training in (("first_two_transitions", daily[0] + daily[1]), ("second_transition_only", daily[1])):
            held_out = daily[2] + daily[3]
            test_without_lag = Counter({k: n for k, n in held_out.items() if not k[0][1]})
            report.append({
                "minimum_windows": threshold,
                "fit": fit,
                "test_days": days[3:],
                "test_pair_days": sum(held_out.values()),
                "test_contacts": sum(n for (_, y), n in held_out.items() if y),
                "test_cross_class_contacts": sum(n for (features, y), n in held_out.items()
                                                 if y and not features[0]),
                "test_contacts_without_previous_day": sum(n for (_, y), n in test_without_lag.items() if y),
                "scores": score_models(training, held_out),
                "scores_without_previous_day_contact": score_models(training, test_without_lag),
            })
    return {"days": days, "training_roster": len(roster), "classes_observed": len(set(classes.values())),
            "contact_rows": sum(sum(c.values()) for c in dated.values()), "comparisons": report}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Official HighSchool2013_proximity_net.csv.gz")
    args = parser.parse_args()
    compressed = args.source.read_bytes()
    result = evaluate_week(*read_contacts(gzip.decompress(compressed)))
    result["archive_sha256"] = sha256(compressed).hexdigest()
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
