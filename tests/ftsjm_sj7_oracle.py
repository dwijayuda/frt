"""Independent exact P6 table and resource oracle. No Lean source imports."""
from fractions import Fraction as Q
from collections import Counter
import csv
import sys

def ticks(x):
    t = Q(x) * 4
    assert t.denominator == 1
    return t.numerator

def expected(i,j):
    # Read the frozen SJ6 section 9 tables as rational score spans, not Lean ticks.
    rows = []
    def add(r,k,s,e,p,attack=True,origin=None,carrier=-1):
        rows.append((r,k,ticks(s),ticks(e),p,str(attack).lower(),
                     k if attack else (-1 if origin is None else origin),carrier))
    for k,p in enumerate([0,170,170,430,-1,170,430,690]):
        add(0,k,Q(k,2),Q(k+1,2),p,k not in (2,4),
            1 if k==2 else None,[0,1,1,2,-1,3,4,5][k])
    add(1,0,0,4,930)
    for k,p in enumerate([0,170,430,170,690]):
        add(2,k,k,Q(k)+Q(1,4),p)
    for r,offset,pitches in [(3,Q(0),[0,170,430,430] if i==0 else [0,430,170,430]),
                            (4,Q(1,2),[170,430,170,690] if j==0 else [430,170,430,690])]:
        for k,p in enumerate(pitches):
            add(r,k,Q(k)+offset,Q(k)+offset+Q(3,4),p)
    add(5,2,2,Q(9,4),430)
    add(6,4,4,Q(17,4),690)
    assert len({(r,k) for r,k,*_ in rows}) == len(rows)==24
    assert sum(x[4]!=-1 for x in rows)==23
    assert sum(x[5]=="true" for x in rows)==22
    slots=[Q(x[2],4) for x in rows if x[0] in (3,4) and x[5]=="true"]
    assert sorted(slots)==[Q(k,2) for k in range(8)]
    return rows

def asrow(*xs): return tuple(map(str,xs))
def rows():
    out=[]
    for i in range(2):
        for j in range(2):
            es=expected(i,j)
            allowed=(i,j) in {(0,0),(1,1)}
            out.append(asrow("variant",i,j,str(allowed).lower(),7,24,23,22))
            out.extend(asrow("event",i,j,*e) for e in es)
            for resource in range(8):
                for t in range(17):
                    # Independent rational midpoint query; every endpoint on grid.
                    point=Q(2*t+1,8)
                    members=[e for e in es if e[4]!=-1 and
                             (e[0]==resource if resource<7 else e[0] in (3,4))]
                    load=sum(Q(e[2],4)<=point<Q(e[3],4) for e in members)
                    cap=1 if resource<7 else 2
                    assert load<=cap
                    out.append(asrow("load",i,j,resource,t,load,cap))
    for i in range(2):
        for j in range(2):
            out.append(asrow("context1",i,j,str((i,j)==(1,1)).lower()))
    out.append(asrow("split","reference-valid","attack-preserved","projection-rejected"))
    for r,k,t,owner,closing in [(2,2,8,0,False),(5,2,8,0,False),(2,4,16,0,True),(6,4,16,0,True)]:
        out.append(asrow("marker",r,k,t,owner,str(closing).lower()))
    for t,ms in zip([0,2,4,6,8,10,12,14,16,17],[0,250,500,750,1050,1400,1700,1950,2300,2475]):
        out.append(asrow("clock",t,ms))
    phones=[(0,"onset",0,50,False),(0,"nucleus",50,250,True),
            (1,"onset",250,300,False),(1,"nucleus",300,1050,True),
            (2,"onset",1400,1450,False),(2,"nucleus",1450,1700,True),
            (3,"onset",1700,1750,False),(3,"nucleus",1750,2200,True),
            (3,"coda",2200,2300,True)]
    out.extend(asrow("phone",s,k,t,e,str(v).lower()) for s,k,t,e,v in phones)
    contour=[(50,250,0,0),(300,400,170,190),(400,500,190,170),(500,600,170,150),
             (600,700,150,170),(700,750,170,170),(750,850,170,430),(850,1050,430,430),
             (1450,1700,170,170),(1750,1950,430,430),(1950,2100,430,690),(2100,2300,690,690)]
    out.extend(asrow("contour",*c) for c in contour)
    duration=sum(e-s for s,e,_,_ in contour)
    assert duration==1750
    band=Q(0)
    for s,e,a,b in contour:
        if a==b: band += (e-s) if 100<=a<=500 else 0
        else: band += Q((e-s)*max(0,min(max(a,b),500)-max(min(a,b),100)),abs(a-b))
    assert band/duration==Q(129,182)
    assert -250<=contour[-1][0]-2300<=100
    for i,group in enumerate([[0],[1,2],[3],[5],[6],[7]]):
        out.extend(asrow("carrier",i,0,k) for k in group)
    out.extend(asrow("syllable",i,s) for i,s in enumerate(["ra","tri","we","ning"]))
    out.extend(asrow("alignment",i,s) for i,s in enumerate([0,1,1,2,3,3]))
    b=5; trace=[]
    for delta in (-3,2,-3):
        b=min(6,b+delta); trace.append(b)
    assert trace==[2,4,1]
    out.append(asrow("vocal-resource",6,5,-3,2,-3,*trace))
    out.append(asrow("vocal-target",16,1,2,-20,710,100,500,129,182))
    controls={
      "bad-origin-admitted-domain":"reference","duplicate-id-admitted-domain":"reference",
      "zero-span-admitted-domain":"reference","broken-tie-admitted-domain":"reference",
      "mixed01":"joint","mixed10":"joint","short-horizon":"reference",
      "capacity-one":"resources","zero-grid":"reference","missing-plan":"reference",
      "duplicated-plan":"reference","closing-marker-lost":"reference",
      "wrong-cycle-owner":"reference","unknown":"evidence","conflict":"evidence",
      "refuted":"evidence","phonetic-loss":"vocal-projection","alignment-loss":"vocal-projection",
      "carrier-loss":"vocal-projection","resource-history-loss":"vocal-projection",
      "wrong-evidence-snapshot":"vocal-projection","clock-change":"clock","lag-too-tight":"arrival",
      "wrong-plateau":"arrival","missing-slot":"slots","atomic-overload":"resources",
      "dangling-demand":"resources","duplicate-demand":"resources"}
    out.extend(asrow("mutation",k,v) for k,v in controls.items())
    out.append(asrow("selection","earliest-tie","empty-none"))
    for clause,name in [("evidence","unknown"),("reference","closing-marker-lost"),
                        ("slots","missing-slot"),("resources","capacity-one"),
                        ("joint","mixed01"),("vocal-projection","phonetic-loss"),
                        ("clock","clock-change"),("arrival","lag-too-tight")]:
        out.append(asrow("omission",clause,name,"killed"))
    out.append(asrow("cycle",16,1,0,"closing-owner-0"))
    return out

if __name__=="__main__":
    want=rows()
    if len(sys.argv)==1:
        print("Oracle-only self-check",dict(Counter(r[0] for r in want)))
    else:
        with open(sys.argv[1],newline="",encoding="utf-8") as f:
            got=list(map(tuple,csv.reader(f)))
        if got!=want:
            for i,(a,b) in enumerate(zip(got,want)):
                if a!=b: raise SystemExit(f"row {i}: actual={a!r}, expected={b!r}")
            raise SystemExit(f"row count {len(got)} != {len(want)}")
        print("SJ7_ORACLE_MATCH",len(got),dict(Counter(r[0] for r in got)))
