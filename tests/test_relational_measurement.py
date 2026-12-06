import unittest
from itertools import product
from simulations.relational_measurement import (
    interval_willingness, evaluation_fiber, rectangle_diagnostics,
    additive_graph, partial_matchings, additive_intervals, minimum_uniform_error,
)


class RelationalMeasurementTest(unittest.TestCase):
    def test_interval_willingness(self):
        for n in range(7):
            tables = [(j+l,j,j+r) for j,l,r,z in product(range(n+1),repeat=4) if j+l+r+z==n]
            for al,au,jl,ju in product(range(n+1),repeat=4):
                if al>au or jl>ju:
                    continue
                possible = {b for a,j,b in tables if al<=a<=au and jl<=j<=ju}
                if possible:
                    lo,hi = interval_willingness(n,al,au,jl,ju)
                    self.assertEqual(possible,set(range(lo,hi+1)))
                else:
                    with self.assertRaises(ValueError):
                        interval_willingness(n,al,au,jl,ju)

    def test_evaluation_fibers(self):
        for m in range(11):
            for d in range(-m,m+1):
                states = evaluation_fiber(m,d)
                self.assertEqual({min(p,q) for p,q in states},set(range(m-abs(d)+1)))
                for p,q in states:
                    self.assertEqual(evaluation_fiber(m,d,p+q),[(p,q)])
        self.assertEqual(evaluation_fiber(10,0,15,error=1,total_error=0),[(7,8),(8,7)])
        self.assertEqual(evaluation_fiber(10,11),[])

    def test_rectangles(self):
        obs = {(0,0):8,(0,1):2,(1,0):2,(1,1):8}
        self.assertEqual(rectangle_diagnostics(obs),[(0,1,0,1,12)])
        self.assertEqual(rectangle_diagnostics(obs,3),[])
        for vals in product(range(-2,3),repeat=4):
            d = dict(zip(obs,vals))
            self.assertEqual(additive_graph(d) is None, bool(rectangle_diagnostics(d)))
        self.assertIsNone(additive_graph(obs))

    def test_missing_cycle(self):
        # A six-cycle without a complete 2x2 rectangle.
        obs = {(0,0):0,(0,1):0,(1,1):0,(1,2):0,(2,2):0,(2,0):1}
        self.assertEqual(rectangle_diagnostics(obs),[])
        self.assertIsNone(additive_graph(obs))
        del obs[(2,0)]
        a,b = additive_graph(obs)
        self.assertTrue(all(a[i]+b[j]==v for (i,j),v in obs.items()))

    def test_abstention(self):
        yes = lambda i,j: True
        same = lambda i,j: i%2==j%2
        a = set(partial_matchings(3,2,same,yes))
        b = set(partial_matchings(3,2,yes,same))
        self.assertEqual(a,b)
        self.assertIn((None,None,None),a)
        self.assertEqual(len(set(partial_matchings(2,2,yes,yes))),7)
        self.assertTrue(all(len([x for x in m if x is not None]) ==
                            len({x for x in m if x is not None}) for m in a))
        self.assertEqual(list(partial_matchings(2,0,yes,yes)),[(None,None)])


    def test_interval_graph(self):
        obs = {(0,0):8,(0,1):2,(1,0):2,(1,1):8}
        self.assertEqual(minimum_uniform_error(obs),3)
        for e in range(5):
            intervals = {k:(v-e,v+e) for k,v in obs.items()}
            witness = additive_intervals(intervals)
            self.assertEqual(witness is not None,e>=3)
            if witness is not None:
                a,b = witness
                self.assertTrue(all(lo<=a[i]+b[j]<=hi for (i,j),(lo,hi) in intervals.items()))
        # Six-cycle with no rectangles: mismatch too large for error 1.
        cycle = {(0,0):0,(0,1):0,(1,1):0,(1,2):0,(2,2):0,(2,0):7}
        self.assertEqual(rectangle_diagnostics(cycle,1),[])
        self.assertEqual(minimum_uniform_error(cycle),2)
        self.assertEqual(additive_intervals({}),({},{}))
        self.assertEqual(minimum_uniform_error({}),0)
        with self.assertRaises(ValueError):
            additive_intervals({(0,0):(2,1)})

    def test_interval_graph_against_brute(self):
        keys = [(0,0),(0,1),(1,0),(1,1)]
        # Anchor actor 0 at zero. b0,b1 in [-1,1]; a1 in [-2,2].
        choices = [(-1,-1),(-1,0),(-1,1),(0,0),(0,1),(1,1)]
        for iv in product(choices,repeat=4):
            intervals = dict(zip(keys,iv))
            possible = any(all(lo<=a[i]+b[j]<=hi for (i,j),(lo,hi) in intervals.items())
                           for a1,b0,b1 in product(range(-2,3),range(-1,2),range(-1,2))
                           for a,b in [((0,a1),(b0,b1))])
            witness = additive_intervals(intervals)
            self.assertEqual(witness is not None,possible)
            if witness is not None:
                a,b = witness
                self.assertTrue(all(lo<=a[i]+b[j]<=hi for (i,j),(lo,hi) in intervals.items()))
