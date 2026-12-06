import itertools
import unittest
from fractions import Fraction

from simulations.preference_probability import (belief, choose, enumerate_formation,
    conditional_trace_mass, fixture, confidence_grid, binomial_mass)
import os
import json


class ProbabilisticPreferenceTests(unittest.TestCase):
    def test_lean_fixture(self):
        if "FRT_PROBABILISTIC_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(fixture(),json.loads(os.environ["FRT_PROBABILISTIC_FIXTURES"]))

    def test_bayes_order_and_formation_mass(self):
        for length in range(8):
            for seq in itertools.product((False,True),repeat=length):
                for m,f in ((1,1),(3,1),(1,3)):
                    self.assertEqual(belief(seq,m,f),belief(sorted(seq),m,f))
                for c,r in ((0,1),(1,0),(1,1),(2,3)):
                    self.assertEqual(sum(enumerate_formation(seq,c,r)),(c+r)**length)

    def test_all_short_report_traces_normalize(self):
        for length in range(4):
            for seq in itertools.product((False,True),repeat=length):
                for mode in ("fixed","transformation","reportingShift"):
                    mass=sum(conditional_trace_mass(seq,path,mode)
                        for path in itertools.product((False,True,None),repeat=length))
                    self.assertEqual(mass,2**length)

    def test_exact_grid_coverage(self):
        # Exact sum of probabilities of accepted latent counts; no simulation.
        D=10
        alpha=Fraction(1,20)
        for n in range(11):
            acceptance=[confidence_grid(n,k,k,D,alpha) for k in range(n+1)]
            for a in range(D+1):
                covered=sum(binomial_mass(n,a,D,k) for k in range(n+1) if a in acceptance[k])
                self.assertGreaterEqual(Fraction(covered,D**n),1-alpha)
            for lo in range(n+1):
                for hi in range(lo,n+1):
                    widened=set(confidence_grid(n,lo,hi,D,alpha))
                    for k in range(lo,hi+1):
                        self.assertTrue(set(acceptance[k])<=widened)

    def test_missing_interval_expands_confidence_set(self):
        self.assertEqual(confidence_grid(0,0,0,10),list(range(11)))
        self.assertEqual(confidence_grid(100,0,100,100),list(range(101)))
        self.assertTrue(set(confidence_grid(100,50,50,100))<=set(confidence_grid(100,35,65,100)))


    def test_exact_adjacent_swap_gain(self):
        for c,r in ((0,1),(1,0),(1,1),(2,3)):
            for length in range(5):
                for suffix in itertools.product((False,True),repeat=length):
                    for initial in (False,True):
                        x=enumerate_formation((False,True)+suffix,c,r,initial)[0]
                        y=enumerate_formation((True,False)+suffix,c,r,initial)[0]
                        self.assertEqual(x-y,c*c*r**length)
