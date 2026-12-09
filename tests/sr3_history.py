"""Independent SR3 prefix oracle; no FRT implementation imports."""
import csv
import itertools
import sys
from collections import Counter
HEADER = "stock,grants,config,scenario,index,remaining,used,inflow,grantB,receipts,endorsementA,endorsementE,viewA,viewB,flagsA,flagsB,origin1A,otherA,allowed0,allowed1".split(",")
def msg(group=0,origin=0,rev=0,value=True,aud=(0,1),relay=2,actor=2):
    return ("r",group,origin,rev,value,aud,relay,actor)
Y=msg()
N=msg(value=False)
def q(a): return ("q",a)
def e(actor,owner,v): return ("e",actor,owner,v)
def inst(v): return ("i",v)
V=("v",)
SCENARIOS=[
    [Y,q(0),q(0)], [N,q(0)], [e(4,4,False),q(0)], [e(4,4,True),q(0)],
    [Y,V,q(0)], [inst(True),Y,V,q(0)], [inst(False),N,q(0)],
    [msg(aud=(0,)),msg(rev=1,value=False,aud=(1,)),q(0)],
    [Y,msg(rev=1,value=False,aud=(0,)),Y,q(0)],
    [Y,msg(value=False,aud=(0,)),q(0)],
    [msg(origin=None,rev=9),q(0)], [msg(rev=1,relay=3,actor=2),q(0)],
    [msg(rev=1,aud=(2,)),q(0)], [msg(group=1,rev=1),q(0)],
    [e(4,0,True),q(0)], [e(0,0,False),Y,q(0)],
    [q(0),("s",),q(0)], [inst(True),q(1),("n",)],
    [msg(aud=(0,)),msg(aud=(0,),relay=3,actor=3)],
    [Y,msg(origin=1,value=False,aud=(0,)),V,q(0)]
]
def expected():
    for stock,g,f,scenario in itertools.product(range(3),range(4),range(16),range(20)):
        remaining,used,inflow,receipts=stock,0,0,0
        a_grant,b_grant=bool(g&1),bool(g&2)
        institution=bool(f&8)
        endorsements={}
        records={0:[],1:[]}
        def allowed(a):
            return a_grant and (a==1 or remaining>0 and b_grant and bool(f&1) and (not institution or bool(f&4)))
        def flags(i,group,origin):
            matched=[(v,b) for gg,o,v,b in records[i] if gg==group and o==origin]
            latest=max((v for v,b in matched),default=0)
            bs={b for v,b in matched if v==latest}
            return int(True in bs)+2*int(False in bs)
        for idx,event in enumerate([None]+SCENARIOS[scenario]):
            if event:
                kind,*args=event
                if kind=="r":
                    group,origin,rev,value,aud,relay,actor=args
                    if actor==relay and relay in (2,3) and f&2 and all(i<2 for i in aud):
                        for i in aud: records[i].append((group,origin,rev,value))
                elif kind=="q":
                    a,=args
                    if allowed(a):
                        receipts+=1
                        if a==0:
                            remaining-=1
                            used+=1
                elif kind=="e":
                    actor,owner,value=args
                    if actor==owner: endorsements[owner]=2 if value else 1
                elif kind=="i": institution=args[0]
                elif kind=="v": b_grant=False
                elif kind=="s":
                    remaining+=1
                    inflow+=1
            assert remaining>=0 and remaining+used==stock+inflow
            yield tuple(str(x).lower() for x in (
                stock,g,f,scenario,idx,remaining,used,inflow,b_grant,receipts,
                endorsements.get(0,0),endorsements.get(4,0),len(records[0]),len(records[1]),
                flags(0,0,0),flags(1,0,0),flags(0,0,1),flags(0,1,0),allowed(0),allowed(1)
            ))
def main(path):
    count=0
    counts=Counter()
    with open(path,newline="",encoding="utf8") as stream:
        actual=csv.reader(stream)
        assert next(actual)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(actual,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            count+=1
            counts[int(a[14])]+=1
    assert count==192*sum(len(x)+1 for x in SCENARIOS),count
    print(f"SR3 integrated prefix parity: {count} rows; flagsA {sorted(counts.items())}")
if __name__=="__main__":
    main(sys.argv[1])
