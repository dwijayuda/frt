"""Independent SR4 guard/withdrawal reference; no FRT imports."""
import csv
import itertools
import sys
HEADER="stock,grants,flags,variant,withdrawal,withhold,allowed,grantB,remaining,used,receipts".split(",")
def expected():
    for stock,g,f,v,r,w in itertools.product(range(3),range(4),range(128),range(4),range(3),(False,True)):
        b=bool(g&2) and r!=1
        allowed=stock>0 and bool(g&1) and b and f==127 and v==0
        accepted=allowed and not w
        yield tuple(str(x).lower() for x in (stock,g,f,v,r,w,allowed,b,stock-int(accepted),int(accepted),int(accepted)))
def main(path):
    count=admitted=0
    with open(path,newline="",encoding="utf8") as stream:
        rows=csv.reader(stream)
        assert next(rows)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(rows,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            count+=1
            admitted+=int(a[-1])
    assert count==36864,count
    print(f"SR4 guarded regime parity: {count} rows; {admitted} admitted")
if __name__=="__main__":
    main(sys.argv[1])
