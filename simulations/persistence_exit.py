"""Synthetic sharp bounds for physical separation after opening access."""
from collections.abc import Iterable
from typing import NamedTuple


class Observation(NamedTuple):
    feasible_left: bool
    feasible_right: bool
    moved: bool


class SelectiveOpening(NamedTuple):
    observed: Observation
    feasible_left_after: bool
    feasible_right_after: bool


def selective_additional_moves_bounds(openings: Iterable[SelectiveOpening]) -> tuple[int, int]:
    """Exact cohort range with fixed intent and no constraints linking records."""
    upper = 0
    for observation, left_after, right_after in openings:
        left_before, right_before, moved = observation
        if moved and not (left_before or right_before):
            raise ValueError("A recorded move requires at least one feasible participant")
        if (left_before and not left_after) or (right_before and not right_after):
            raise ValueError("An opening must retain existing feasibility")
        newly_feasible = (left_after and not left_before) or (right_after and not right_before)
        upper += not moved and newly_feasible
    return 0, upper


def additional_moves_bounds(observations: Iterable[Observation]) -> tuple[int, int]:
    """Return the exact range under fixed intentions and no cross-pair capacity."""
    return selective_additional_moves_bounds(SelectiveOpening(o, True, True) for o in observations)


def synthetic_study() -> dict:
    strata = [
        (Observation(True, False, True), 10),
        (Observation(True, True, True), 5),
        (Observation(True, True, False), 50),
        (Observation(True, False, False), 20),
        (Observation(False, False, False), 15),
    ]
    cohort = [obs for obs, count in strata for _ in range(count)]
    moves = sum(o.moved for o in cohort)
    low, high = additional_moves_bounds(cohort)
    return {
        "cohort_size": len(cohort),
        "observed_physical_moves": moves,
        "additional_moves_after_opening": [low, high],
        "physical_moves_after_opening": [moves + low, moves + high],
    }


if __name__ == "__main__":
    import json

    print(json.dumps(synthetic_study(), indent=2))
