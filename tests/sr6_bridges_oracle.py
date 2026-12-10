"""Independent bridge fixture oracle. No FRT code imports."""
import csv
import hashlib
import itertools as it
from collections import Counter
from pathlib import Path
import sys

def require(ok, msg):
    if not ok: raise SystemExit(msg)

def bits(xs):
    return sum(1 << i for i in set(xs))

INTERVALS = ((-1,1),(0,0),(1,-1),(1,2),(-2,-1))
WINDOWS = list(it.product(range(-1,2),range(2),INTERVALS))
BLOCKS = [[]] + [[(cost,label)] for cost,label in it.product(range(-1,2),range(2))] + [[(1,1),(-1,0)],[(0,1),(0,0)]]

def weak(z,label):
    return z >= 0 if label else z <= 0

def rectangle(i,j,k,mutant=False):
    windows=(WINDOWS[i],WINDOWS[j])
    admitted=[]
    for index,theta in enumerate(range(-2,3)):
        domains=[range(lo,hi+1) for _,_,(lo,hi) in windows]
        found=False
        for eta in it.product(*domains):
            scores=[theta-cost+e for (cost,_,_),e in zip(windows,eta,strict=True)]
            for labels in it.product(range(2),repeat=2):
                changes=[y!=r[1] for y,r in zip(labels,windows,strict=True)]
                budget=max(changes) if mutant else sum(changes)
                if budget<=k and all(weak(z,y) for z,y in zip(scores,labels,strict=True)):
                    found=True
                    break
            if found:break
        if found:admitted.append(index)
    return bits(admitted)

def scalar(i,j,d):
    b=[s for s in range(-2,3) if all(weak(s-c,y) for c,y in BLOCKS[i])]
    a=[s for s in range(-2,3) if all(weak(s-c,y) for c,y in BLOCKS[j])]
    return bits(r+6 for r in range(-6,7) if any(abs(y-x-r)<=d for x,y in it.product(b,a)))

def pair_row(slot,a,claim,active,grants,willing,flags,stock):
    yes=int(slot==0 and a==1 and claim==3 and active==3 and grants==3 and willing==3 and flags==31 and stock>=2)
    projection=(stock-2*yes,2*yes,1,0,yes,0,1+yes,yes,yes,1,int(bool(grants&2)))
    return ("pair",slot,a,claim,active,grants,willing,flags,stock,yes,yes,*projection,*projection)

def eligibility(n):
    stock=n&1
    other=n&2
    grant=n&4
    own=n&8
    return {i for i,ok in enumerate((stock and grant, other and own, stock)) if ok}

def retained(menu):
    edges={(0,1),(1,2),(2,0)}
    reach={}
    for start in menu:
        todo=[b for a,b in edges if a==start and b in menu]
        seen=set()
        while todo:
            v=todo.pop()
            if v in seen:continue
            seen.add(v)
            todo.extend(b for a,b in edges if a==v and b in menu and b not in seen)
        reach[start]=seen
    return bits(a for a in menu if not any(a in reach[b] and b not in reach[a] for b in menu)),int(any(a in reach[a] for a in menu))

def menu_row(n,m,mode,o):
    x,y=eligibility(n),eligibility(m)
    cell=[eligibility(v) for v in (n,m) if v&16 and (int(bool(v&4)) if mode else 0)==o]
    if not cell:return ("menu",n,m,mode,o,bits(x),bits(y),0,0,0,0,0)
    common=set.intersection(*cell)
    keep,cycle=retained(common)
    return ("menu",n,m,mode,o,bits(x),bits(y),1,bits(common),1,keep,cycle)

def expected():
    for i,j,k in it.product(range(30),range(30),range(3)):
        z=rectangle(i,j,k)
        yield ("rect",i,j,k,z,z)
    for i,j,d in it.product(range(9),range(9),range(3)):
        yield ("scalar",i,j,d,scalar(i,j,d))
    for slot,a,claim,active,grants,willing,stock in it.product(range(2),range(4),range(4),range(4),range(4),range(4),range(3)):
        yield pair_row(slot,a,claim,active,grants,willing,31,stock)
    for flags,claim in it.product(range(32),(3,7)):
        yield pair_row(0,1,claim,3,3,3,flags,2)
    for n,m,mode,o in it.product(range(32),range(32),range(2),range(2)):
        yield menu_row(n,m,mode,o)
    for t,cond,status in it.product(range(5),range(2),range(2)):
        live=int(bool(cond and status and 1<=t<=3))
        yield ("commit",t,cond,status,live,1,3 if live else 2,live)

def audit_row(slot,a,claimed,active,grants,willing,flags,stock,variant):
    principals={i for i in range(3) if claimed&(1<<i)}
    yes=lambda x,i: bool(x&(1<<i))
    authorized=bool(principals) and variant==0 and all(
        yes(active+4,i) and yes(grants,i) for i in principals)
    tests=(yes(flags,3),yes(flags,4),stock>=2,True,yes(flags,2),
           authorized,principals=={0,1},variant!=1,a==1,variant!=2,
           slot==0,yes(flags,0),yes(flags,1),all(yes(willing,i) for i in principals))
    fail=bits(i for i,t in enumerate(tests) if not t)
    return ("audit",slot,a,claimed,active,grants,willing,flags,stock,variant,int(all(tests)),fail,int(not fail))

def binary_row(n,offer,selection,i,complete,voluntary,mutant=None):
    offers=({0,2},{0},{0,1,2},{0,2})[offer]
    exposed={0,2}<=offers
    full=bool(complete and offers=={0,2})
    possible={0,2}<=eligibility(n) and i==0
    observed=selection in (1,2)
    if mutant=="ignore_actual":possible=True
    if mutant=="ignore_owner":possible={0,2}<=eligibility(n)
    if mutant=="incomplete_menu":full=bool(complete)
    if mutant=="involuntary_choice":voluntary_check=True
    else:voluntary_check=bool(voluntary)
    label=selection
    if mutant=="missing_as_decline" and not observed:observed=True;label=2
    flags=(exposed,full,possible,voluntary_check,observed)
    return (label if all(flags) else 0,bits(j for j,x in enumerate(flags) if not x))

def view_case(hm,vm,h,v,mutant=False):
    hs=[a for a in range(2) if hm&(1<<a)]
    vs=[b for b in range(2) if vm&(1<<b)]
    unanimous=all(a==b for a,b in it.product(hs,vs))
    return int(unanimous and (mutant or (h in hs and v in vs)))

def additional():
    for f,variant,slot in it.product(range(32),range(3),range(2)):
        yield audit_row(slot,1,3,3,3,3,f,2,variant)
    for a,cl,act,g,w,s in it.product(range(4),(0,1,2,3,7),(0,3),(0,3),(0,3),(0,2)):
        yield audit_row(0,a,cl,act,g,w,31,s,0)
    for n,offer,sel,i,c,v in it.product(range(16),range(4),range(4),range(2),range(2),range(2)):
        yield ("binary",n,offer,sel,i,c,v,*binary_row(n,offer,sel,i,c,v))
    for hm,vm,h,v in it.product(range(4),range(4),range(2),range(2)):
        yield ("views",hm,vm,h,v,view_case(hm,vm,h,v))

def main(path):
    counts=Counter()
    witness=None
    positives=Counter()
    mutants={}
    with path.open(newline="") as f:
        rows=csv.reader(f)
        require(next(rows,None)==["sr6-bridges-v1"],"Bridge schema")
        for index,(actual,want) in enumerate(it.zip_longest(rows,it.chain(expected(),additional())),2):
            require(actual is not None and want is not None,"Missing/extra bridge row")
            require(tuple(actual)==tuple(map(str,want)),f"Bridge row {index}: {actual!r} != {want!r}")
            tag=want[0]
            counts[tag]+=1
            if tag=="rect" and witness is None and rectangle(*want[1:4],mutant=True)!=want[4]:
                witness=index
            if tag=="pair" and want[9]: positives[tag]+=1
            if tag=="menu" and want[7] and want[8]:positives[tag]+=1
            if tag=="commit" and want[-1]:positives[tag]+=1
            if tag=="audit" and want[10]:positives[tag]+=1
            if tag=="binary":
                if want[7]:positives[tag]+=1
                for m in ("ignore_actual","ignore_owner","incomplete_menu","involuntary_choice","missing_as_decline"):
                    if m not in mutants and binary_row(*want[1:7],mutant=m)[0]!=want[7]:
                        mutants[m]=index
            if tag=="views":
                if want[-1]:positives[tag]+=1
                if "vacuous_view" not in mutants and view_case(*want[1:5],mutant=True)!=want[-1]:
                    mutants["vacuous_view"]=index
            if tag=="menu" and "union_instead_of_intersection" not in mutants:
                n,m,mode,o=want[1:5]
                cell=[eligibility(v) for v in (n,m) if v&16 and (int(bool(v&4)) if mode else 0)==o]
                if cell and bits(set.union(*cell))!=want[8]:
                    mutants["union_instead_of_intersection"]=index
    require(witness is not None,"No pooled budget mutation witness")
    require(len(mutants)==7,f"Undistinguished bridge reference mutants: {mutants}")
    print("SR6 bridge additional reference mutant witnesses:",mutants)
    require(all(positives[tag]>0 for tag in ("pair","menu","commit","audit","binary","views")),"Vacuous positive bridge corpus")
    print("SR6 bridge row counts:",dict(counts))
    print("SR6 bridge positives:",dict(positives))
    print("SR6 bridge pooled-error mutant witness row:",witness)
    print("SR6 bridge total rows:",sum(counts.values()))
    print("SR6 bridge SHA256:",hashlib.sha256(path.read_bytes()).hexdigest())

if __name__=="__main__":
    main(Path(sys.argv[1]))
