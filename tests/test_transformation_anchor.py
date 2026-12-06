import unittest
from fractions import Fraction as Q

from simulations.all_horizon import equivalence, max_adaptive_tv, verify_certificate
from simulations.transformation_anchor import rivals, report


class TransformationAnchorTests(unittest.TestCase):
    def test_ordinary_actions_cannot_identify_change(self):
        for p in (Q(1,2), Q(3,4), Q(1)):
            a,b = rivals(p, include_anchor=False)
            result = equivalence(a,b)
            self.assertTrue(result.equivalent)
            self.assertTrue(verify_certificate(a,b,result))
            self.assertEqual(max_adaptive_tv(a,b,4),0)

    def test_anchor_gain_and_minimum_horizon(self):
        for q in (Q(1,2), Q(3,5), Q(3,4), Q(1)):
            a,b = rivals(anchor_accuracy=q)
            result = equivalence(a,b)
            self.assertTrue(verify_certificate(a,b,result))
            self.assertEqual(result.equivalent, q == Q(1,2))
            if q > Q(1,2):
                self.assertEqual(len(result.witness),2)
            self.assertEqual(max_adaptive_tv(a,b,1),0)
            self.assertEqual(max_adaptive_tv(a,b,2),2*q-1)
            self.assertEqual(max_adaptive_tv(a,b,3),2*q-1)
            self.assertEqual(max_adaptive_tv(a,b,4),2*(3*q*q-2*q*q*q)-1)

    def test_report_reproduces(self):
        data = report()
        self.assertTrue(data["ordinary_actions_equivalent"])
        self.assertEqual(data["anchor_sensitivity"][2]["max_tv"], ["0","0","1/2","1/2","11/16"])
        self.assertEqual(data["anchor_sensitivity"][2]["min_equal_prior_error"][-1],"5/32")


if __name__ == "__main__":
    unittest.main()
