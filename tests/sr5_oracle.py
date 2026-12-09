"""SR5 authenticated local ledger: independent tuple/set oracle."""
import sys
from itertools import product

def states():
    for n in range(2):
        yield n, 0, 0, 0
        for l, r in product(range(2), repeat=2):
            yield n, 1, l, r
        yield n, 2, 0, 0

def transition(s, left, right, policy, actor, claimed, ident, event):
    n, phase, l, r = s
    if actor not in {0, 1} or (event == 1 and actor != 0) or (event == 2 and actor != 1):
        return s
    if ident != n + 1:
        return s
    if event == 4:
        return (n + 1, 0, 0, 0) if phase else s
    if set(claimed) != {0, 1} or not policy:
        return s
    if not (left and right):
        return (n + 1, 0, 0, 0) if phase == 1 else s
    if event == 0 and phase == 0:
        return n, 1, 0, 0
    if phase == 1:
        if event == 1:
            return n, 1, 1, r
        if event == 2:
            return n, 1, l, 1
        if event == 3 and l and r:
            return n, 2, 0, 0
    return s

def expected():
    claims = [(), (0,), (1,), (0,1), (0,1,2), (1,0,1)]
    for s in states():
        for left,right,policy,actor,claimed,ident,event in product(
            range(2),range(2),range(2),(None,0,1,2),claims,range(4),range(5)
        ):
            out = transition(s,left,right,policy,actor,claimed,ident,event)
            assert out[0] >= s[0]
            if ident <= s[0] or actor in (None,2):
                assert out == s
            if event == 4 and ident == s[0]+1 and actor in (0,1) and s[1]:
                assert out == (s[0]+1,0,0,0)
            yield ",".join(map(str,out))

if __name__ == "__main__":
    rows = list(expected())
    assert len(rows) == 46080
    with open(sys.argv[1],encoding="utf-8") as stream:
        actual = stream.read().splitlines()
    assert actual == rows, next(((i,a,b) for i,(a,b) in enumerate(zip(actual,rows)) if a!=b),
                               ("length",len(actual),len(rows)))
    print(f"SR5: {len(rows)} authenticated local ledger rows match")
