import json
import unittest
from fractions import Fraction
from itertools import product
from pathlib import Path
from simulations.endogenous_dynamics import (
    effect_bounds, contact_trace, feedback_step, trajectory,
    distance_envelope, switching_witness, separation_comparison,
)


class EndogenousDynamicsTest(unittest.TestCase):
    def test_sharp_effect(self):
        for counts in product(range(4),repeat=4):
            if not sum(counts):
                continue
            a,b,c,d = counts
            possible = {Fraction(x+w-y-z,sum(counts))
                        for x,y,z,w in product(range(a+1),range(b+1),range(c+1),range(d+1))}
            self.assertEqual(effect_bounds(*counts),(min(possible),max(possible)))
            self.assertEqual(len(possible),sum(counts)+1)
        self.assertEqual(effect_bounds(40,10,10,40),(Fraction(-1,5),Fraction(4,5)))
        for counts in ((0,0,0,0),(1,-1,2,2),(True,0,1,1)):
            with self.assertRaises(ValueError):
                effect_bounds(*counts)

    def test_observational_equivalence(self):
        for n in range(9):
            for u in product((False,True),repeat=n):
                self.assertEqual(contact_trace(u,"influence"),contact_trace(u,"selection"))
        self.assertNotEqual(contact_trace([True],"influence",[False]),
                            contact_trace([True],"selection",[False]))

    def test_separation_comparison_registry(self):
        path = Path(__file__).resolve().parents[1] / "research" / "relationship-benchmarks.json"
        records = json.loads(path.read_text(encoding="utf-8"))["benchmarks"]
        benchmark = next(row for row in records if row["id"] == "RB39")
        self.assertEqual(separation_comparison(), benchmark["separationComparison"])

    def test_switching(self):
        a=((0,2),(0,0))
        b=((0,0),(2,0))
        for matrix in (a,b):
            self.assertEqual(trajectory((1,1),[(matrix,(0,0))]*2)[-1],(0,0))
        self.assertEqual(switching_witness()[-1],(0,64))
        self.assertEqual(switching_witness(6,10)[-1],(0,10))
        self.assertEqual(switching_witness(7,10)[-1],(10,0))

    def test_envelope(self):
        matrices = [((Fraction(1,2),Fraction(-1,4)),(0,Fraction(1,2))),
                    ((0,2),(2,0)),((0,0),(0,0))]
        for matrices_seq in product(matrices,repeat=3):
            u=[(m,(1,-1)) for m in matrices_seq]
            v=[(m,(0,0)) for m in matrices_seq]
            for cap in (None,2):
                x=trajectory((1,-1),u,cap)
                y=trajectory((0,0),v,cap)
                bounds=distance_envelope(1,[(m,1) for m in matrices_seq])
                self.assertTrue(all(max(abs(a-b) for a,b in zip(p,q))<=z
                                    for p,q,z in zip(x,y,bounds)))

    def test_inputs(self):
        with self.assertRaises(ValueError):
            feedback_step((0,1),((1,0),(0,1)),clip=-1)
        with self.assertRaises(ValueError):
            contact_trace([True],"selection",[True,False])
        with self.assertRaises(ValueError):
            distance_envelope(-1,[])
