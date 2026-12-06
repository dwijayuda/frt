"""Independent AH04 targets for the browser game. No participant data."""
import json
from fractions import Fraction
from itertools import product

from simulations.transformation_anchor import report, rivals


def fixtures():
    letters = [(a, b) for a in range(3) for b in range(2)]
    words = [word for length in range(4) for word in product(letters, repeat=length)]
    values = []
    for q in (50, 60, 75, 100):
        left, right = rivals(anchor_accuracy=Fraction(q, 100))
        traces = [[str(left.trace_mass(word)), str(right.trace_mass(word))]
                  for word in words]
        values.append({"calibration": q, "traces": traces})
    return {"words": words, "checks": values, "reference": report()}


if __name__ == "__main__":
    print(json.dumps(fixtures(), separators=(",", ":"), sort_keys=True))
