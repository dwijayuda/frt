"""Independent four-agent feedback, correlated measurement and identified-set oracle."""
import csv
import itertools
import sys
from collections import Counter
from fractions import Fraction
HEADER="kind,regime,mechanism,initial,draw0,draw1,noise,record0,record1,latent0,latent1".split(",")
STARTS=(0,7,8,15)
def response(r,m,focal,edges,peers):
    candidates=0
    for j in range(3):
        if focal==bool(peers&(1<<j)) or edges&(1<<j):
            candidates|=1<<j
    context=0 if r==6 else candidates
    realized=(context if m==2 else candidates) if r==0 else 0
    return bool((realized,candidates,context)[m]),realized
def noise(r,p,n):
    bit=bool(n&1)
    if r==2:return bit,bool(n&2)
    if r==3:return bit,bit
    if r==4:return bit,not bit
    if r==5:return bool(p&1),bool(p&1)
    return False,False
def sample(r,m,s,p,q,n):
    x,e=response(r,m,bool(s&8),s&7,p)
    y,e2=response(r,m,x,e,q)
    a,b=noise(r,p,n)
    return e+8*(x!=a),e2+8*(y!=b),x,y
def expected():
    laws={}
    terminal={}
    for r,m in itertools.product(range(7),range(3)):
        law=Counter()
        final=0
        for s,p,q,n in itertools.product(STARTS,range(8),range(8),range(4)):
            a,b,x,y=sample(r,m,s,p,q,n)
            law[a,b]+=1
            final+=y
            yield tuple(str(z).lower() for z in ("history",r,m,s,p,q,n,a,b,x,y))
        assert sum(law.values())==1024
        assert sum(Fraction(v,1024) for v in law.values())==1
        laws[r,m]=law
        terminal[r,m]=final
    target={m:terminal[0,m]-terminal[1,m] for m in range(3)}
    assert target=={0:1016,1:120,2:120},target
    for r,m in itertools.product(range(7),range(3)):
        allowed=[k for k in range(3) if laws[r,m]==laws[r,k]]
        assert m in allowed
        mask=sum(1<<k for k in allowed)
        wanted=7 if r in (0,2) else (2 if m==1 else 5) if r==6 else (1 if m==0 else 6)
        assert mask==wanted,(r,m,mask,wanted)
        values=":".join(str(target[k]) for k in allowed)
        yield tuple(str(z).lower() for z in ("identified",r,m,0,0,0,0,mask,values,target[m],1024))
    # All three combined informative regime laws distinguish the rivals.
    for m in range(3):
        assert [k for k in range(3) if all(laws[r,m]==laws[r,k] for r in (0,1,6))]==[m]
    # SR0.7 independent negative witnesses: same initial support, identity
    # kernel and record, different initial mass. Local-policy enumeration.
    left=(0,0,0,1)
    right=(0,1,1,1)
    assert set(left)==set(right) and Fraction(sum(left),len(left))!=Fraction(sum(right),len(right))
    for constant in (False,True):
        assert not all(constant==hidden for hidden in (False,True))
    assert all(any(a==h for a in (False,True)) for h in (False,True))
    aligned=((0,0),(1,1))
    opposed=((0,1),(1,0))
    assert all(sum(a[i] for a in aligned)==sum(a[i] for a in opposed) for i in (0,1))
    assert sum(a==b for a,b in aligned)!=sum(a==b for a,b in opposed)

def main(path):
    rows=Counter()
    with open(path,newline="",encoding="utf8") as stream:
        actual=csv.reader(stream)
        assert next(actual)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(actual,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            rows[a[0]]+=1
    assert rows=={"history":21504,"identified":21},rows
    print(f"SR4 four-agent identification parity: {rows['history']} histories; {rows['identified']} identified sets")
if __name__=="__main__":
    main(sys.argv[1])
