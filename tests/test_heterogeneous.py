import itertools
import json
import os
import unittest
from fractions import Fraction as F
from simulations.heterogeneous import (mixture_contrast, weighted_moments, drift_grid,
    reciprocal_step, reciprocal_run, fixture)


class HeterogeneousTests(unittest.TestCase):
    def test_lean_fixture(self):
        if "FRT_HETEROGENEOUS_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(fixture(),json.loads(os.environ["FRT_HETEROGENEOUS_FIXTURES"]))

    def test_general_finite_mixture_determinant(self):
        components=list(itertools.product(range(3),range(4)))
        for mixture in itertools.product(components,repeat=3):
            m=[weighted_moments(mixture,k) for k in range(3)]
            rhs=sum(a*b*(x-y)**2 for i,(a,x) in enumerate(mixture) for b,y in mixture[i+1:])
            self.assertEqual(m[0]*m[2]-m[1]**2,rhs)

    def test_drift_counterexample_and_grid(self):
        target=[F(1,5),F(1,10),F(1,20)]
        gains=[F(5,9),F(25,36),F(125,144)]
        self.assertEqual([mixture_contrast([(F(1),F(3,5),g)],k) for k,g in enumerate(gains)],target)
        self.assertEqual([mixture_contrast([(F(1),F(1,2),F(4,5))],k) for k in range(3)],target)
        intervals=[(k,v,v) for k,v in enumerate(target)]
        self.assertEqual(drift_grid(intervals,[(F(4,5),F(4,5))]*3),[F(1,2)])
        self.assertIn(F(3,5),drift_grid(intervals,[(F(0),F(1))]*3))

    def test_reciprocal_normalization_and_disagreement(self):
        for a,b,c,d in itertools.product(range(3),repeat=4):
            t=(a+b)*(c+d)
            if t==0: continue
            for masses in itertools.product(range(2),repeat=4):
                for accept in itertools.product((False,True),repeat=2):
                    out=reciprocal_step(masses,a,b,c,d,accept)
                    self.assertEqual(sum(out),sum(masses)*t)
                    self.assertEqual(out[1]+out[2],(masses[1]+masses[2])*(b*d+a*c if all(accept) else t))
                    if not all(accept):
                        self.assertEqual(out,[v*t for v in masses])

    def test_full_copy_and_asymmetry(self):
        start=[0,1,0,0]
        self.assertEqual(reciprocal_run(start,1,0,1,0,[(True,True)]*2),start)
        self.assertEqual(reciprocal_step(start,1,0,0,1),[0,0,0,1])
        self.assertEqual(reciprocal_step(start,0,1,1,0),[1,0,0,0])
