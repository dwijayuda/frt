"""Synthetic rival mechanisms with an optional independently calibrated anchor.

The task bit is not attraction, consent, or an empirical psychological scale.
"""
import json
from fractions import Fraction as Q

from simulations.all_horizon import ControlledModel, equivalence, max_adaptive_tv, verify_certificate


def rivals(ordinary_accuracy=Q(3,4), anchor_accuracy=Q(3,4), *, include_anchor=True):
    """Ordinary actions write 0/1 in the changing model. In the stable rival
    they affect reports only. Anchor action 2 observes the actual task state
    without changing it. Both start at task state zero.
    """
    for p in (ordinary_accuracy, anchor_accuracy):
        if not isinstance(p, Q) or not 0 <= p <= 1:
            raise ValueError("exact Fraction probability required")
    actions = 3 if include_anchor else 2
    def model(changing):
        matrices = []
        for a in range(actions):
            for o in range(2):
                rows = []
                for x in range(2):
                    destination = a if changing and a < 2 else x
                    bit = a if a < 2 else x
                    p = ordinary_accuracy if a < 2 else anchor_accuracy
                    rows.append(tuple((p if o == bit else 1-p) if y == destination else Q(0)
                                      for y in range(2)))
                matrices.append(tuple(rows))
        return ControlledModel((1,0), tuple(matrices), actions, 2)
    return model(False), model(True)


def report():
    a,b = rivals(include_anchor=False)
    ordinary = equivalence(a,b)
    assert ordinary.equivalent and verify_certificate(a,b,ordinary)
    results = []
    for accuracy in (Q(1,2), Q(3,5), Q(3,4), Q(1)):
        a,b = rivals(anchor_accuracy=accuracy)
        result = equivalence(a,b)
        assert verify_certificate(a,b,result)
        tv = [max_adaptive_tv(a,b,h) for h in range(5)]
        results.append({"anchor_accuracy": str(accuracy),
                        "all_horizon_equivalent": result.equivalent,
                        "witness": result.witness,
                        "witness_probabilities": None if result.masses is None else [str(x) for x in result.masses],
                        "horizons": list(range(5)),
                        "max_tv": [str(x) for x in tv],
                        "min_equal_prior_error": [str((1-x)/2) for x in tv]})
    return {"ordinary_actions_equivalent": ordinary.equivalent,
            "ordinary_certificate_rank": len(ordinary.basis),
            "anchor_sensitivity": results}


if __name__ == "__main__":
    print(json.dumps(report(), indent=2))
