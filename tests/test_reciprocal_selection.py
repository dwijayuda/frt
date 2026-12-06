import unittest
from fractions import Fraction
from simulations.reciprocal_selection import willingness_bounds, contingency, contrast_bounds, pairing_distribution, sorting_witness, censored_willingness_bounds


class ReciprocalSelectionTest(unittest.TestCase):
    def test_exhaustive_contingencies(self):
        for n in range(13):
            for left in range(n+1):
                for joint in range(left+1):
                    possible = []
                    for right in range(n+1):
                        cells = (joint, left-joint, right-joint, n-left-right+joint)
                        if min(cells) >= 0:
                            possible.append(right)
                            self.assertEqual(contingency(n, left, joint, right), cells)
                        else:
                            with self.assertRaises(ValueError):
                                contingency(n, left, joint, right)
                    self.assertEqual(willingness_bounds(n, left, joint), (min(possible), max(possible)))

    def test_contrast_sharp(self):
        for n in range(1, 6):
            strata = [(n, a, j) for a in range(n+1) for j in range(a+1)]
            for up in strata:
                for down in strata:
                    lo, hi = willingness_bounds(*up)
                    dl, dh = willingness_bounds(*down)
                    possible = [Fraction(u,n)-Fraction(d,n) for u in range(lo,hi+1) for d in range(dl,dh+1)]
                    self.assertEqual(contrast_bounds(up, down), (min(possible), max(possible)))
        self.assertEqual(contrast_bounds((50,30,12),(50,20,8)), (Fraction(-13,25),Fraction(12,25)))

    def test_censored_sharp(self):
        for n in range(9):
            for a in range(n+1):
                for f in range(a+1):
                    for k in range(n+1):
                        possible = set()
                        for j in range(f, min(a,f+k)+1):
                            for b in range(n+1):
                                if min(j,a-j,b-j,n-a-b+j) >= 0:
                                    possible.add(b)
                        lo, hi = censored_willingness_bounds(n,a,f,k)
                        self.assertEqual(possible,set(range(lo,hi+1)))
        self.assertEqual(censored_willingness_bounds(50,30,12,0),(12,32))
        self.assertEqual(censored_willingness_bounds(50,30,12,5),(12,37))
        self.assertEqual(censored_willingness_bounds(50,30,12,50),(12,50))
        with self.assertRaises(ValueError):
            censored_willingness_bounds(50,30,12,-1)

    def test_sorting(self):
        self.assertEqual(sorting_witness(), {'open_neutral': {0:Fraction(1,6),2:Fraction(2,3),4:Fraction(1,6)}, 'segregated_neutral': {4:Fraction(1)}, 'open_same_type': {4:Fraction(1)}})

    def test_invalid(self):
        for args in [(3,4,1),(3,2,3),(-1,0,0),(3,True,0)]:
            with self.assertRaises(ValueError):
                willingness_bounds(*args)
        with self.assertRaises(ValueError):
            contrast_bounds((0,0,0),(1,0,0))
        with self.assertRaises(ValueError):
            pairing_distribution([0],[0],lambda i,j:False,lambda i,j:True)
