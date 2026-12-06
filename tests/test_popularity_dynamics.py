import unittest
from fractions import Fraction
from itertools import product
from math import comb
from simulations.popularity_dynamics import urn_distribution, dominance_probability, adaptive_kernel, observed_weights, trace_probability


class PopularityDynamicsTest(unittest.TestCase):
    def test_uniform_and_binomial(self):
        for n in range(11):
            self.assertEqual(urn_distribution(n),{(a,n-a):Fraction(1,n+1) for a in range(n+1)})
            self.assertEqual(urn_distribution(n,reinforcement=0),{(a,n-a):Fraction(comb(n,a),2**n) for a in range(n+1)})
        self.assertEqual(dominance_probability(urn_distribution(20)),Fraction(10,21))
        self.assertEqual(dominance_probability(urn_distribution(20,reinforcement=0)),Fraction(12392,1048576))

    def test_mass_symmetry_and_mean(self):
        for n,r,p in product(range(7),(0,Fraction(1,2),1),(0,Fraction(1,3),1)):
            dist=urn_distribution(n,reinforcement=r,response=p)
            self.assertEqual(sum(dist.values()),1)
            self.assertEqual(dist,{(b,a):w for (a,b),w in dist.items()})
            self.assertEqual(sum(w*a for (a,b),w in dist.items()),Fraction(n)*p/2)
        for seed in ((1,3),(2,5),(7,1)):
            for n in range(9):
                dist=urn_distribution(n,seed=seed,response=Fraction(2,3))
                self.assertEqual(sum(w*Fraction(seed[0]+a,sum(seed)+a+b) for (a,b),w in dist.items()),Fraction(seed[0],sum(seed)))

    def test_adaptive_equivalence(self):
        for favored in (False,True):
            x,y=adaptive_kernel("X",favored),adaptive_kernel("Y",favored)
            self.assertGreater(x[2],x[3])
            self.assertLess(y[2],y[3])
            self.assertEqual(observed_weights("X",favored),observed_weights("Y",favored))
            self.assertEqual(sum(observed_weights("X",favored).values()),48)
            for n in range(6):
                self.assertEqual(sum(trace_probability("X",favored,o) for o in product((None,True,False),repeat=n)),1)
                for o in product((None,True,False),repeat=n):
                    self.assertEqual(trace_probability("X",favored,o),trace_probability("Y",favored,o))

    def test_no_response_and_validation(self):
        self.assertEqual(urn_distribution(10,response=0),{(0,0):Fraction(1)})
        self.assertEqual(dominance_probability(urn_distribution(10,response=0)),0)
        for kwargs in ({"seed":(0,1)},{"response":2},{"reinforcement":-1}):
            with self.assertRaises(ValueError):
                urn_distribution(2,**kwargs)
