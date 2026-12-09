"""Independent finite two-step regime oracle; uniform exogenous atom lists."""
import csv
import itertools
import sys
from collections import Counter, defaultdict
from fractions import Fraction

HEADER = "regime,mechanism,initial,draw0,draw1,record0,record1,latent0,latent1".split(",")

def round_(r,m,local,old,z,prev):
    peers=z&3
    candidates=sum(1<<j for j in (0,1) if local==bool(peers&(1<<j)) or old&(1<<j))
    context=0 if r==3 else candidates
    offered=context if m==2 else candidates
    withheld=r in (1,3,4) or r==2 and prev
    realized=0 if withheld else offered
    new=bool(realized if m==0 else candidates if m==1 else context)
    measured=new!=(bool(z&4) if r==4 else z//4==3)
    return new,realized,realized+4*measured

def expected():
    for r,m,s,z0,z1 in itertools.product(range(5),range(3),range(8),range(16),range(16)):
        x,edges,a=round_(r,m,bool(s&4),s&3,z0,False)
        y,_,b=round_(r,m,x,edges,z1,bool(a&4))
        yield tuple(str(t).lower() for t in (r,m,s,z0,z1,a,b,x,y))

def main(path):
    count=0
    laws=defaultdict(Counter)
    outcomes=Counter()
    with open(path,newline="",encoding="utf8") as stream:
        actual=csv.reader(stream)
        assert next(actual)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(actual,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            count+=1
            r,m=map(int,a[:2])
            laws[r,m][tuple(a[5:7])]+=1
            outcomes[r,m]+=a[8]=="true"
    assert count==30720,count
    assert all(sum(c.values())==2048 for c in laws.values())
    assert laws[0,0]==laws[0,1]==laws[0,2]
    assert laws[1,0]!=laws[1,1] and laws[3,1]!=laws[3,2]
    assert laws[4,0]==laws[4,1]==laws[4,2] and outcomes[4,0]!=outcomes[4,1]
    print(f"SR4 coevolution regime parity: {count} rows; ordinary joint laws equal")
    print("SR4 terminal latent probabilities:",sorted((k,str(Fraction(v,2048))) for k,v in outcomes.items()))

if __name__=="__main__":
    main(sys.argv[1])
