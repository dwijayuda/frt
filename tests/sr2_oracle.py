"""Independent finite SR2 oracle; no FRT implementation imports."""
import csv
import itertools
import sys

HEADER = "b0,b1,grants,flags,menu,action,variant,actual,perceived,allowed,remaining0,remaining1,used0,used1,receipts".split(",")

def expected():
    costs = ((1,0),(2,0),(0,1),(0,0))
    participants = ({0,1},{0},{1},{0})
    for b0,b1,g,f,m,a,v in itertools.product(range(3),range(2),range(4),range(16),range(4),range(4),range(4)):
        n0,n1 = costs[a]
        actual = not (m == 1 and a == 0) and not (m == 2 and a == 1) and n0 <= b0 and n1 <= b1
        perceived = m != 3
        required = participants[a]
        claimed = {0} if v == 1 else required
        grants = {i for i in range(2) if g & (1<<i)}
        # Flags 0 and 2 are vacuous for the resource-free independent action.
        external = bool(f & 2) and (a == 3 or ((f & 7) == 7 and not (f & 8)))
        ok = actual and v not in (2,3) and claimed == required and required <= grants and external
        u0,u1 = (n0,n1) if ok else (0,0)
        yield tuple(str(x).lower() for x in (b0,b1,g,f,m,a,v,actual,perceived,ok,b0-u0,b1-u1,u0,u1,int(ok)))

def main(path):
    n = accepted = 0
    with open(path,newline="",encoding="utf-8") as f:
        rows = csv.reader(f)
        assert next(rows) == HEADER
        for line,(actual,wanted) in enumerate(itertools.zip_longest(rows,expected()),2):
            assert actual is not None and wanted is not None and tuple(actual) == wanted, (line,actual,wanted)
            n += 1
            accepted += actual[9] == "true"
    assert n == 24576,n
    print(f"SR2 stock/menu parity: {n} rows; {accepted} admitted")

if __name__ == "__main__":
    main(sys.argv[1])
