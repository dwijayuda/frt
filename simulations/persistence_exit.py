"""Synthetic sharp bounds for physical separation after removing barriers."""
from typing import NamedTuple


class Observation(NamedTuple):
    feasible_left: bool
    feasible_right: bool
    moved: bool


def additional_moves_bounds(observations: list[Observation]) -> tuple[int, int]:
    """Return the exact range under fixed intentions and no cross-pair capacity."""
    if any(o.moved and not (o.feasible_left or o.feasible_right) for o in observations):
        raise ValueError("A recorded move requires at least one feasible participant")
    return 0, sum(not o.moved and not (o.feasible_left and o.feasible_right) for o in observations)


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
