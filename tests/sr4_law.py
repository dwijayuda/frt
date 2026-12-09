"""Independent joint-policy, normalized seed and exposure oracle."""
import csv
import itertools
import sys
from collections import defaultdict, Counter
from fractions import Fraction
HEADER="kind,mode,initial,hidden,device0,env0,device1,env1,full,reduced".split(",")

def transcript(mode,x,d,e,d1,e1):
    a=d
    y=x^a^e
    a1=d1 if mode==0 else d1^y
    y1=y^a1^e1
    return f"{a+4*y}:{a1+4*y1}"

def expected():
    for m,x,h,d,e,d1,e1 in itertools.product(range(2),range(4),(False,True),range(4),range(4),range(4),range(4)):
        a=transcript(m,x,d,e,d1,e1)
        yield tuple(str(z).lower() for z in ("law",m,x,h,d,e,d1,e1,a,a))
    for ds,mp,out,w in itertools.product(range(8),range(2),range(4),(False,True)):
        pop=[]
        for n in range(16):
            a,b,c,d=(bool(n&(1<<i)) for i in range(4))
            peer=b or c or d
            keep=[True,a,not peer,peer,a==b,b==c,c==d,False][ds]
            if keep:pop.append((a,peer))
        den=sum((a if mp==0 else peer)==w for a,peer in pop)
        num=sum((a if mp==0 else peer)==w and (peer,a,a and peer,a or peer)[out] for a,peer in pop)
        count=f"{num}:{den}" if den else "-"
        yield tuple(str(z).lower() for z in ("exposure",ds,mp,w,out,0,0,0,count,len(pop)))

def main(path):
    rows=0
    hist=defaultdict(Counter)
    undefined=0
    with open(path,newline="",encoding="utf8") as stream:
        actual=csv.reader(stream)
        assert next(actual)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(actual,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            rows+=1
            if a[0]=="exposure":
                undefined+=a[8]=="-"
                continue
            m,x,d,e,d1,e1=(int(a[i]) for i in (1,2,4,5,6,7))
            # full initial support retained while changing masses; shared
            # device pair correlations changed without changing marginals.
            for design in range(4):
                if design==2 and d not in (0,3):continue
                if design==3 and d not in (1,2):continue
                weight=3 if design==1 and x==0 else 1
                for side in (8,9):
                    hist[m,design,side][a[side]]+=weight
    assert rows==4224,rows
    for m,design in itertools.product(range(2),range(4)):
        full,red=hist[m,design,8],hist[m,design,9]
        assert sum(full.values())==sum(red.values())>0 and full==red
        assert sum(Fraction(v,sum(full.values())) for v in full.values())==1
    for m in range(2):
        h0,h1=hist[m,0,8],hist[m,1,8]
        # Initial law mutation with all environment draws uniform can
        # be observationally masked; do not claim inequality here.
        assert sum(h0.values())!=sum(h1.values())
        for design,wanted in ((2,True),(3,False)):
            h=hist[m,design,8]
            # First action, encoded in low bits of the first record.
            equal=sum(v for k,v in h.items() if int(k.split(":")[0])%4 in (0,3))
            assert Fraction(equal,sum(h.values()))==int(wanted)
    print(f"SR4 joint-law/exposure parity: {rows} rows; {undefined} undefined exposure cells; 8 normalized law pairs")

if __name__=="__main__":
    main(sys.argv[1])
