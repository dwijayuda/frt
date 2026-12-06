import unittest
from fractions import Fraction as F
from itertools import product
from simulations.dyadic_inference import count_law, joint_grid, mean_grid


class DyadicInferenceTests(unittest.TestCase):
    def test_convolution_against_exhaustive_paths(self):
        for n in range(5):
            for p in product(range(3),repeat=3):
                if sum(p)==0: continue
                actual=[0]*(2*n+1)
                for path in product(range(3),repeat=n):
                    weight=1
                    for j in path: weight*=p[j]
                    actual[sum(path)]+=weight
                self.assertEqual(count_law(n,p),actual)
                self.assertEqual(sum(actual),sum(p)**n)

    def test_joint_exact_grid_coverage(self):
        D=5
        for n in range(6):
            accept=[set(joint_grid(n,k,k,D)) for k in range(2*n+1)]
            for p0 in range(D+1):
                for p1 in range(D-p0+1):
                    p=(p0,p1,D-p0-p1)
                    law=count_law(n,p)
                    covered=sum(w for k,w in enumerate(law) if p in accept[k])
                    self.assertGreaterEqual(F(covered,D**n),F(19,20))
            for lo in range(2*n+1):
                for hi in range(lo,2*n+1):
                    widened=set(joint_grid(n,lo,hi,D))
                    for k in range(lo,hi+1):
                        self.assertTrue(accept[k]<=widened)

    def test_dependent_members_and_missing(self):
        self.assertEqual(count_law(2,(1,0,1)),[1,0,2,0,1])
        self.assertEqual(mean_grid(10,0,20,5),[F(i,10) for i in range(11)])
        self.assertTrue(set(mean_grid(20,20,20))<=set(mean_grid(20,15,25)))

    def test_invalid(self):
        with self.assertRaises(ValueError): joint_grid(3,0,7)
        with self.assertRaises(ValueError): count_law(1,(0,0,0))
