"""Independent SR6 finite oracle, schema sr6-v1. No FRT imports.

The enumeration order is part of the fixture contract; independently derive
sets, capacities, weak-choice witnesses and event histories, then compare every
row, not just aggregate counts. Reference mutants are not compiled source
mutants; they demonstrate discriminating witnesses in the actual fixture.
"""
from __future__ import annotations
import csv
import hashlib
import itertools as it
from collections import Counter
from pathlib import Path
import sys

def check(ok, message):
    if not ok:
        raise SystemExit(message)

WEIGHTS = tuple(it.product(range(-1,3), repeat=2))
ROWS = tuple(it.product(range(-1,2),range(-1,2),range(3),range(2)))

def weak(z,label):
    return z >= 0 if label else z <= 0

def compatible(theta, rows, domain, budget, mutant=None):
    for nuisance in domain:
        if len(nuisance)!=len(rows):
            continue
        # Enumerate corrected label vectors, not a copied minimum-flip recurrence.
        scores = tuple(sum(a*b for a,b in zip(theta,r[:2],strict=True))-r[2]+e
                       for r,e in zip(rows,nuisance,strict=True))
        for labels in it.product((0,1),repeat=len(rows)):
            errors = sum(y!=r[3] for y,r in zip(labels,rows,strict=True))
            if mutant=="separate_budgets":
                errors = max((y!=r[3] for y,r in zip(labels,rows,strict=True)),default=0)
            if errors > budget:
                continue
            if all((z>0 if b else z<0) if mutant=="strict_tie" else weak(z,b)
                   for z,b in zip(scores,labels,strict=True)):
                return True
    return False

def motive(i,j,mode,budget,mutant=None):
    ds = tuple(it.product((-1,0,1),repeat=2))
    if mode==1 and mutant!="rectangularize":
        ds = ((-1,-1),(0,0),(1,1))
    return sum(1<<k for k,t in enumerate(WEIGHTS)
               if compatible(t,(ROWS[i],ROWS[j]),ds,budget,mutant))

def graph(edges, menu, mutant=None):
    eligible = {i for i in range(3) if menu & (1<<i)}
    universe = set(range(3)) if mutant=="unavailable_mediator" else eligible
    adjacency={i:{j for j in universe if edges & (1<<(3*i+j))}
               for i in universe}
    reach={}
    for start in universe:
        seen=set()
        pending=list(adjacency[start])
        while pending:
            v=pending.pop()
            if v not in seen:
                seen.add(v)
                pending.extend(adjacency[v]-seen)
        reach[start]=seen
    options={a for a in eligible if not any(
        a in reach[b] and (b not in reach[a] or mutant=="rank_cycle")
        for b in eligible)}
    return (1,sum(1<<i for i in options),int(any(a in reach[a] for a in eligible)))

RECIPIENTS=((1,),(2,),(1,2),(1,2,3))
DEMANDS=((0,),(1,),(0,0,1),(0,1,1))

def required(kind):
    return {0,*RECIPIENTS[min(kind,3)], *([4] if kind==3 else [])}

def bits(xs):
    return sum(1<<i for i in set(xs))

def from_bits(mask):
    return {i for i in range(10) if mask & (1<<i)}

def need(kind):
    return Counter(DEMANDS[min(kind,3)])

def allowed(kind,claim,variant,active,grant,willing,flags,s0,s1,mutant=None):
    if kind>=4:
        return False
    principals=required(kind)
    claims=from_bits(claim)
    actor={1:None,2:8,3:1}.get(variant,0)
    if actor!=0 and mutant!="observer_initiates":
        return False
    if actor is None:
        return False
    if variant in (4,5) and mutant!="stale_scope":
        return False
    if mutant=="omitted_principal":
        if not claims<=principals: return False
    elif mutant=="excess_principal":
        if not principals<=claims: return False
    elif claims!=principals:
        return False
    if not principals<=from_bits(active):
        return False
    if mutant!="ignore_grant" and not principals<=from_bits(grant):
        return False
    if mutant!="ignore_refusal" and not principals<=from_bits(willing):
        return False
    if flags & 0b100111 != 0b100111: # structural, offered, access, institution
        return False
    counts=need(kind)
    for k,n in counts.items():
        if not (flags & (1<<(3+k))) and mutant!="controller_bypass":
            return False
        if not (flags & (1<<(6+k))) and mutant!="key_bypass":
            return False
        if (s0,s1)[k] < (1 if mutant=="individual_fits" else n):
            return False
    return True

class World:
    def __init__(self,s0,s1,grant,own):
        self.stock=[s0,s1]
        self.used=[0,0]
        self.grants={k:from_bits(grant) for k in range(4)}
        self.delivered=set()
        self.projects=[0,0,0,0]
        self.new=[]
        self.old=[]
        self.own=bool(own)
        self.live=True
        self.closed=0
    def spend(self,keys):
        demand=Counter(keys)
        if any(self.stock[k]<v for k,v in demand.items()):
            return False
        for k,v in demand.items():
            self.stock[k]-=v
            self.used[k]+=v
        return True
    def support(self,k):
        if required(k)<=self.grants[k] and self.spend(DEMANDS[k]):
            self.delivered.update(RECIPIENTS[k])
            self.new.insert(0,k+1)
    def projection(self):
        def code(xs):
            n=0
            for x in xs:n=n*5+x
            return n
        return (*self.stock,*self.used,bits(self.delivered),self.projects[1],
                self.projects[2],code(self.new),code(self.old),len(self.new),0,
                int(1 in self.grants[0]),int(2 in self.grants[1]),
                2 if self.live else 0,self.closed,int(self.own),1)

def guard_row(kind,claim,variant,active,grant,willing,flags,s0,s1):
    yes=allowed(kind,claim,variant,active,grant,willing,flags,s0,s1)
    s=World(s0,s1,grant,True)
    if yes:s.support(kind)
    return ("guard",kind,claim,variant,active,grant,willing,flags,s0,s1,int(yes),*s.projection())

def batch_row(s0,s1,grant,own,outside,effort,a,b,c,mutant=None):
    w=World(s0,s1,grant,own)
    seq=(a,b,c)
    withdrawals={3,4,5,6,8,14}
    # Two passes through a completed equal-time list, independent of Lean's
    # filter/fold. Denied material changes never make a receipt.
    order=seq if mutant=="late_withdrawal" else tuple(
        e for e in seq if e in withdrawals)+tuple(e for e in seq if e not in withdrawals)
    for e in order:
        if e==3:w.grants[0].discard(1)
        elif e==4:w.grants[1].discard(2)
        elif e==5:
            if mutant=="forged_revoke":w.grants[0].discard(1)
        elif e==6:
            if mutant=="stale_revoke":w.grants[1].discard(2)
        elif e==8:
            if w.live:
                w.live=False
                w.closed=1
                if mutant=="close_erases_duty":w.own=False
        elif e==14:w.own=False
        elif e in (0,1,2,15):
            k=3 if e==15 else e
            before=len(w.new)
            w.support(k)
            if mutant=="support_achievement" and len(w.new)!=before:
                for i in RECIPIENTS[k]:w.projects[i]+=1
        elif e==7:
            if (w.own or mutant=="ignore_project_grant") and effort and (
                outside or 1 in w.delivered) and w.spend((1,)):
                w.projects[1]+=1
                w.old.insert(0,4)
        elif e in (9,10,11):
            if (e!=10 or w.live) and w.spend((0,)):
                w.old.insert(0,{9:2,10:1,11:3}[e])
                if e==11:w.delivered.add(1)
        elif e==12 and mutant=="offer_delivers":
            w.support(0)
    check(sum(w.stock)+sum(w.used)==s0+s1,"reference ledger total mismatch")
    check(w.stock[0]+w.used[0]==s0 and w.stock[1]+w.used[1]==s1,
          "reference keyed balance mismatch")
    return ("batch",s0,s1,grant,own,outside,effort,a,b,c,*w.projection())

def expected_rows():
    for i,j,mode,budget in it.product(range(54),range(54),range(2),range(2)):
        yield ("motive",i,j,mode,budget,motive(i,j,mode,budget))
    for e,m in it.product(range(512),range(8)):
        yield ("graph",e,m,*graph(e,m))
    for l,r in it.product(range(8),repeat=2):
        yield ("cell",l,r,l&r)
    for k,claim,a,g,w,s in it.product(range(3),range(8),range(8),range(8),range(8),range(3)):
        yield guard_row(k,claim,0,1016+a,1016+g,1016+w,255,s,1)
    for k in range(5):
        req=bits(required(k))
        for v,claim in it.product(range(8),(req,req-2,req+256,0)):
            yield guard_row(k,claim,v,1023,1023,1023,255,3,3)
        for f,s0,s1 in it.product((255,0,254,253,251,247,239,223,191,127,231,63),range(4),range(3)):
            yield guard_row(k,req,0,1023,1023,1023,f,s0,s1)
        for i in range(10):
            for j in range(3):
                a=[1023]*3
                a[j]-=1<<i
                yield guard_row(k,req,0,*a,255,3,3)
    for s0,s1,g,own,a,b,c in it.product(range(3),range(2),(1023,1021,1019,1017),range(2),
                                         range(8),range(8),range(8)):
        yield batch_row(s0,s1,g,own,0,1,a,b,c)
    for a,b,c in it.product(range(16),repeat=3):
        yield batch_row(2,2,1023,1,1,1,a,b,c)
    for own,outside,effort in it.product(range(2),repeat=3):
        yield batch_row(2,2,1023,own,outside,effort,0,7,7)
        yield batch_row(2,2,1023,own,outside,effort,12,7,13)
    # Three-dimensional independent witness calculation (no zip truncation).
    rows=(((1,0,0),1,1),((0,1,1),0,0))
    ts=((2,0,0),(0,1,1),(0,0,0),(2,0))
    n=sum(any(all(weak(sum(x*y for x,y in zip(t,d,strict=True))-cost+e,label)
                  for (d,cost,label),e in zip(rows,es,strict=True))
              for es in ((0,0),(1,-1)))
          for t in ts if len(t)==3)
    for k,v in (("three",n),("empty-domain",0),("empty-records",4),("bad-nuisance",0),
                ("blocked-label",0),("missing-label",0),("empty-cell",0),("empty-views",0),
                ("disagree-views",0),("dependent-views",1)):
        yield ("special",k,v)

MUTANTS={
    "motive":("strict_tie","separate_budgets","rectangularize"),
    "graph":("unavailable_mediator","rank_cycle"),
    "guard":("observer_initiates","stale_scope","omitted_principal","excess_principal",
             "ignore_grant","ignore_refusal","controller_bypass","key_bypass","individual_fits"),
    "batch":("late_withdrawal","forged_revoke","stale_revoke","close_erases_duty",
             "support_achievement","ignore_project_grant","offer_delivers")
}

def main(path):
    counts=Counter()
    distinguished={}
    witnesses={}
    data=path.read_bytes()
    with path.open(newline="") as handle:
        reader=csv.reader(handle)
        check(next(reader,None)==["sr6-v1"],"invalid or missing SR6 schema")
        for idx,(actual,expected) in enumerate(it.zip_longest(reader,expected_rows()),2):
            check(actual is not None and expected is not None,f"fixture truncated/extra row {idx}")
            row=tuple(str(x) for x in expected)
            check(tuple(actual)==row,f"SR6 row {idx}: got {actual!r}, expected {row!r}")
            tag=expected[0]
            counts[tag]+=1
            for m in MUTANTS.get(tag,()):
                if m in distinguished:continue
                if tag=="motive":different=motive(*expected[1:5],m)!=expected[5]
                elif tag=="graph":different=graph(*expected[1:3],m)!=expected[3:]
                elif tag=="guard":different=allowed(*expected[1:10],m)!=bool(expected[10])
                else:different=batch_row(*expected[1:10],m)!=expected
                if different:
                    distinguished[m]=idx
                    witnesses[m]=row
    all_mutants={m for ms in MUTANTS.values() for m in ms}
    check(set(distinguished)==all_mutants,f"undistinguished reference mutants {all_mutants-set(distinguished)}")
    print("SR6 exact cross-language row counts:",dict(counts))
    print("SR6 total rows:",sum(counts.values()))
    print("SR6 raw SHA256:",hashlib.sha256(data).hexdigest())
    print("SR6 reference mutants:",len(distinguished),"/",len(all_mutants))
    for m in sorted(distinguished):
        print("SR6 mutant witness",m,distinguished[m],",".join(witnesses[m]))

if __name__=="__main__":
    check(len(sys.argv)==2,"usage: python3.12 tests/sr6_oracle.py fixture.csv")
    main(Path(sys.argv[1]))
