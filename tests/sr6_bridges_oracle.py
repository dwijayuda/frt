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

def main(path):
    counts=Counter()
    witness=None
    positives=Counter()
    with path.open(newline="") as f:
        rows=csv.reader(f)
        require(next(rows,None)==["sr6-bridges-v1"],"Bridge schema")
        for index,(actual,want) in enumerate(it.zip_longest(rows,expected()),2):
            require(actual is not None and want is not None,"Missing/extra bridge row")
            require(tuple(actual)==tuple(map(str,want)),f"Bridge row {index}: {actual!r} != {want!r}")
            tag=want[0]
            counts[tag]+=1
            if tag=="rect" and witness is None and rectangle(*want[1:4],mutant=True)!=want[4]:
                witness=index
            if tag=="pair" and want[9]: positives[tag]+=1
            if tag=="menu" and want[7] and want[8]:positives[tag]+=1
            if tag=="commit" and want[-1]:positives[tag]+=1
    require(witness is not None,"No pooled budget mutation witness")
    require(all(positives[tag]>0 for tag in ("pair","menu","commit")),"Vacuous positive bridge corpus")
    print("SR6 bridge row counts:",dict(counts))
    print("SR6 bridge positives:",dict(positives))
    print("SR6 bridge pooled-error mutant witness row:",witness)
    print("SR6 bridge total rows:",sum(counts.values()))
    print("SR6 bridge SHA256:",hashlib.sha256(path.read_bytes()).hexdigest())

if __name__=="__main__":
    main(Path(sys.argv[1]))
