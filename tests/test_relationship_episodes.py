import unittest
from simulations.relationship_episodes import Ledger, step, renewal_example


class RelationshipEpisodesTest(unittest.TestCase):
    def test_renewal(self):
        s=renewal_example()
        self.assertEqual(s[4].phase,"active")
        self.assertEqual(s[5],Ledger(1))
        self.assertEqual(s[6],Ledger(1,"proposed"))
        self.assertEqual(s[7],s[6])  # stale approval
        self.assertEqual(s[8],s[7])  # no approval
        self.assertEqual(s[10].phase,"proposed")  # only one approval
        self.assertEqual(s[12],Ledger(1,"active"))

    def test_reachable_histories(self):
        states={Ledger()}
        for _ in range(9):
            next_states=set(states)
            for s in states:
                for e in range(1,s.next_id+2):
                    for kind,side in (("propose",None),("approve","left"),
                                      ("approve","right"),("form",None),("close",None)):
                        t=step(s,kind,e,side)
                        self.assertGreaterEqual(t.closed_through,s.closed_through)
                        if e != s.next_id:
                            self.assertEqual(t,s)
                        if t.phase=="active" and s.phase!="active":
                            self.assertEqual(kind,"form")
                            self.assertTrue(s.left and s.right)
                        if t.closed_through>s.closed_through:
                            self.assertEqual(t,Ledger(s.closed_through+1))
                        if t.phase!="proposed":
                            self.assertFalse(t.left or t.right)
                        next_states.add(t)
            states=next_states

    def test_cancel_proposal(self):
        s=step(Ledger(),"propose",1)
        s=step(s,"approve",1,"left")
        s=step(s,"close",1)
        self.assertEqual(s,Ledger(1))
        for kind,side in (("propose",None),("approve","right"),("form",None),("close",None)):
            self.assertEqual(step(s,kind,1,side),s)
        self.assertEqual(step(s,"propose",2),Ledger(1,"proposed"))
