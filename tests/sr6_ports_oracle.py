"""Independent SR6 supply/record oracle, without FRT imports."""
import csv
import hashlib
import itertools
import sys
from collections import Counter
from pathlib import Path

def require(ok, message):
    if not ok:
        raise SystemExit(message)

def initial(stock):
    return dict(book=[[stock,0,0,0],[1,0,0,0],[0,0,0,0]], grant=1, delivery=0, receipts=0)

def flow(state, actor, key, active, flags, amount, incoming, mutant=None):
    authorized = (key in (0,1) and actor==key+4 and
                  active & (1<<(actor-1)) and flags & (1 if incoming else 2) and amount<=2)
    if mutant=="wrong_controller" and actor and key in (0,1):
        authorized = bool(active & (1<<(actor-1)) and flags & (1 if incoming else 2) and amount<=2)
    if mutant=="ignore_permission":
        authorized = key in (0,1) and actor==key+4 and active & (1<<(actor-1)) and amount<=2
    if not authorized:
        return 0
    b=state["book"][key]
    if incoming:
        b[0]+=amount
        b[2]+=amount
    elif amount<=b[0]:
        b[0]-=amount
        b[3]+=amount
    else:
        if mutant=="overdraw":
            b[0]=0
            b[3]+=amount
        else:
            return 0
    return 1

def projection(s):
    return tuple(v for entry in s["book"] for v in entry)+(s["delivery"],s["receipts"],s["grant"],0,1)

def flowrow(k,a,act,p,s,n,inc,mutant=None):
    state=initial(s)
    admitted=flow(state,a,k,act,p,n,inc,mutant)
    return ("flow",k,a,act,p,s,n,inc,admitted,*projection(state))

def batchrow(stock,flags,a,b,mutant=None):
    s=initial(stock)
    seq=(a,b)
    if mutant!="late_revocation" and 3 in seq:
        s["grant"]=0
    for e in seq:
        if e==3:
            s["grant"]=0
        elif e==2:
            if s["grant"] and s["book"][0][0]>=2:
                s["book"][0][0]-=2
                s["book"][0][1]+=2
                s["delivery"]=1
                s["receipts"]+=1
        else:
            actor,key,amount,incoming={0:(4,0,2,1),1:(4,0,1,0),4:(3,0,2,1),5:(5,1,2,1),6:(5,1,2,0)}[e]
            flow(s,actor,key,31,flags,amount,incoming)
    if mutant is None:
        require(all(r+u+o==supply+i for (r,u,i,o),supply in zip(s["book"],(stock,1,0),strict=True)),"balance")
    return ("batch",stock,flags,a,b,*projection(s))

def aliasrow(mode,sel,mutant=None):
    return ("alias",mode,sel,sel if (mode==0 or (mutant=="aliased_action" and mode in (1,3))) and sel in (1,2) else 0)

def expected():
    for k,a,act,p,s,n,inc in itertools.product(range(3),range(7),(3,31),range(4),range(4),range(4),range(2)):
        yield flowrow(k,a,act,p,s,n,inc)
    for stock,flags,a,b in itertools.product(range(4),range(4),range(7),range(7)):
        yield batchrow(stock,flags,a,b)
    for mode,sel in itertools.product(range(4),range(4)):
        yield aliasrow(mode,sel)

def main(path):
    counts=Counter()
    positives=Counter()
    witnesses={}
    with path.open(newline="") as f:
        r=csv.reader(f)
        require(next(r,None)==["sr6-ports-v1"],"schema")
        for idx,(actual,want) in enumerate(itertools.zip_longest(r,expected()),2):
            require(actual is not None and want is not None,"row count")
            require(tuple(actual)==tuple(map(str,want)),f"SR6 port row {idx}: {actual!r} != {want!r}")
            tag=want[0]
            counts[tag]+=1
            if tag=="flow":
                if want[8]:positives[tag]+=1
                for m in ("wrong_controller","ignore_permission","overdraw"):
                    if m not in witnesses and flowrow(*want[1:8],mutant=m)!=want:witnesses[m]=idx
            elif tag=="batch":
                if want[18]:positives[tag]+=1
                if "late_revocation" not in witnesses and batchrow(*want[1:5],mutant="late_revocation")!=want:witnesses["late_revocation"]=idx
            else:
                if want[-1]:positives[tag]+=1
                if "aliased_action" not in witnesses and aliasrow(*want[1:3],mutant="aliased_action")!=want:witnesses["aliased_action"]=idx
    require(len(witnesses)==5,f"reference mutants not distinguished: {witnesses}")
    require(positives["flow"] and positives["batch"] and positives["alias"],"vacuous positives")
    print("SR6 ports row counts:",dict(counts))
    print("SR6 ports positive cases:",dict(positives))
    print("SR6 ports reference mutant witnesses:",witnesses)
    print("SR6 ports SHA256:",hashlib.sha256(path.read_bytes()).hexdigest())

if __name__=="__main__":
    main(Path(sys.argv[1]))
