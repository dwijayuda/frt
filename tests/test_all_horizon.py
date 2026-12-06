import itertools
import random
import unittest
from dataclasses import replace
from fractions import Fraction as Q

from simulations.all_horizon import (
    ControlledModel, equivalence, verify_certificate, max_adaptive_tv,
)


def coin(p):
    return ControlledModel((1,), (((1-p,),), ((p,),)), 1, 2)


def random_model(rng, n, actions=2, observations=2):
    rows = {}
    for a in range(actions):
        for i in range(n):
            values = [rng.randrange(4) for _ in range(n*observations)]
            if not any(values):
                values[0] = 1
            rows[a, i] = [Q(v, sum(values)) for v in values]
    matrices = tuple(tuple(tuple(rows[a, i][o*n+j] for j in range(n))
                           for i in range(n))
                     for a in range(actions) for o in range(observations))
    return ControlledModel((Q(1,n),)*n, matrices, actions, observations)


class AllHorizonTests(unittest.TestCase):
    def test_scale_and_redundant_state_equivalence(self):
        a = coin(Q(3,4))
        b = ControlledModel.from_weights((1,1),
            (((1,0),(0,1)), ((3,0),(0,3))), 1, 2, 2, 4)
        result = equivalence(a, b)
        self.assertTrue(result.equivalent)
        self.assertTrue(verify_certificate(a,b,result))
        self.assertFalse(verify_certificate(a,b,replace(result,basis=())))
        self.assertFalse(verify_certificate(a,b,replace(result,basis=((Q(1),Q(0),Q(0)),))))
        self.assertEqual(max_adaptive_tv(a,b,4),0)

    def test_distinguishing_delayed_observation(self):
        # Both initially report zero. In the second round the first changes.
        a = ControlledModel((1,0), (((0,1),(0,0)), ((0,0),(0,1))), 1, 2)
        b = coin(Q(0))
        result = equivalence(a,b)
        self.assertFalse(result.equivalent)
        self.assertEqual(len(result.witness),2)
        self.assertTrue(verify_certificate(a,b,result))
        self.assertFalse(verify_certificate(a,b,replace(result,masses=(0,0))))
        self.assertEqual(max_adaptive_tv(a,b,1),0)
        self.assertEqual(max_adaptive_tv(a,b,2),1)

    def test_exact_tv(self):
        a,b = coin(Q(3,4)),coin(Q(1,4))
        self.assertEqual(max_adaptive_tv(a,b,0),0)
        self.assertEqual(max_adaptive_tv(a,b,1),Q(1,2))
        self.assertEqual(max_adaptive_tv(a,b,2),Q(1,2))
        self.assertEqual(max_adaptive_tv(a,b,3),Q(11,16))

    def test_span_vs_exhaustive_cutoff(self):
        rng = random.Random(20261206)
        symbols = list(itertools.product(range(2),range(2)))
        for i in range(48):
            a = random_model(rng,2)
            b = a if i%4==0 else random_model(rng,2)
            result = equivalence(a,b)
            exhaustive = all(a.trace_mass(w)==b.trace_mass(w)
                             for k in range(4) for w in itertools.product(symbols,repeat=k))
            self.assertEqual(result.equivalent, exhaustive)
            self.assertTrue(verify_certificate(a,b,result))
            if not result.equivalent:
                self.assertLessEqual(len(result.witness),3)

    def test_adaptive_vs_policy_enumeration(self):
        rng = random.Random(42)
        # All deterministic two-round policy trees, two actions/observations.
        for _ in range(12):
            a,b = random_model(rng,2),random_model(rng,2)
            expected = max(sum(abs(a.trace_mass(((root,o),(nexts[o],p))) -
                                   b.trace_mass(((root,o),(nexts[o],p))))
                               for o,p in itertools.product(range(2),repeat=2))/2
                           for root in range(2)
                           for nexts in itertools.product(range(2),repeat=2))
            self.assertEqual(max_adaptive_tv(a,b,2),expected)

    def test_invalid_inputs(self):
        with self.assertRaises(ValueError):
            coin(0.5)
        with self.assertRaises(ValueError):
            ControlledModel((1,), (((1,),), ((1,),)),1,2)
        with self.assertRaises(ValueError):
            equivalence(coin(Q(1,2)),ControlledModel((1,),(((1,),),),1,1))
        with self.assertRaises(RuntimeError):
            max_adaptive_tv(coin(Q(3,4)),coin(Q(1,4)),3,max_nodes=1)


if __name__ == "__main__":
    unittest.main()
