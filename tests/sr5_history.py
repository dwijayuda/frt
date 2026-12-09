"""SR5 independent dictionary/set history oracle; no FRT imports."""
import csv
import hashlib
import itertools
import sys

PAIRS = {0: (0, 1), 1: (1, 2)}
OPS = [
    ("close",0,1,0),("close",1,1,2),("revoke",0,1,1),("revoke",1,1,1),
    ("form",0,1,0),("form",1,1,1),("propose",0,2,0),
    ("contact",0,1,0),("contact",1,1,1),("duty",0,0,0),
    ("support",0,0,0),("project",1,0,1),("indrev",1,0,1),
    ("indrev",2,1,1),("role",2,1,0),("role",1,0,2),
    ("propose",2,1,1),("revoke",2,1,1),("indrev",0,2,1),
    ("close",0,1,2),("revoke",0,2,1),("excess",0,1,0),
    ("wrongscope",0,1,0),("contact",2,1,1),
]

def state(stock):
    return dict(ep={k:(0,0,0,0) for k in range(3)}, grants=set(),
        ind={(i,k,s) for i,k,s in itertools.product(range(3),range(3),range(3))
             if (k==2 and i==s) or (k!=2 and s in PAIRS and i in PAIRS[s])},
        rem=stock, used=0, receipts=0, delivered=False, projects=0,
        ties={1:True,2:False})

def clone(s):
    return dict(s, ep=s["ep"].copy(), grants=s["grants"].copy(),
                ind=s["ind"].copy(), ties=s["ties"].copy())

def conflict(mask, slot, j):
    return bool(set(PAIRS[slot]) & set(PAIRS[j])) and bool(mask & ((1<<slot)|(1<<j)))

def check(s, mask, stock):
    assert s["rem"]+s["used"]==stock and s["used"]==s["receipts"]
    assert s["ep"][2]==(0,0,0,0)
    assert not any(slot==2 or ident>s["ep"][slot][0]+1 for _,slot,ident in s["grants"])
    assert not any(k!=2 and slot==2 for _,k,slot in s["ind"])
    assert not (s["ep"][0][1]==2 and s["ep"][1][1]==2 and conflict(mask,0,1))

def step(s, e, mask, flags):
    t=clone(s)
    kind,k,ident,i=e
    if kind in {"grant","revoke","close","propose","left","right","form"}:
        if k not in PAIRS or i not in PAIRS[k]:
            return t
        n,phase,l,r=t["ep"][k]
        if ident!=n+1:
            return t
        p=PAIRS[k]
        if kind=="grant":
            t["grants"].add((i,k,ident))
            return t
        if kind=="revoke":
            t["grants"].discard((i,k,ident))
            if phase==1:
                t["ep"][k]=(n+1,0,0,0)
            return t
        if kind=="close":
            if phase:
                t["ep"][k]=(n+1,0,0,0)
            return t
        if (kind=="left" and i!=p[0]) or (kind=="right" and i!=p[1]):
            return t
        if kind=="form" and any(j!=k and t["ep"][j][1]==2 and conflict(mask,k,j)
                               for j in PAIRS):
            return t
        if not all((a,k,ident) in t["grants"] for a in p):
            if phase==1:
                t["ep"][k]=(n+1,0,0,0)
            return t
        if kind=="propose" and phase==0:
            t["ep"][k]=(n,1,0,0)
        elif phase==1:
            if kind=="left":
                t["ep"][k]=(n,1,1,r)
            elif kind=="right":
                t["ep"][k]=(n,1,l,1)
            elif kind=="form" and l and r:
                t["ep"][k]=(n,2,0,0)
        return t
    if kind in {"indrev","indgrant"}:
        if (k==2 and i==ident) or (k!=2 and ident in PAIRS and i in PAIRS[ident]):
            if kind=="indrev":
                t["ind"].discard((i,k,ident))
            else:
                t["ind"].add((i,k,ident))
        return t
    if kind=="role":
        if i==0:
            t["ties"][k]=bool(ident)
        return t
    if kind in {"excess","wrongscope"}:
        return t
    if kind=="contact":
        ok=k in PAIRS and t["ep"][k][1]==2 and ident==t["ep"][k][0]+1 and all(
            (a,k,ident) in t["grants"] for a in PAIRS[k])
    elif kind=="project":
        ok=i==k and (i,2,k) in t["ind"] and bool(flags&2) and (bool(flags&1) or t["delivered"])
    else:
        which=0 if kind=="duty" else 1
        ok=k in PAIRS and (kind!="duty" or k==0) and all((a,which,k) in t["ind"] for a in PAIRS[k])
    if ok and t["rem"]>0:
        t["rem"]-=1
        t["used"]+=1
        t["receipts"]+=1
        if kind=="support":
            t["delivered"]=True
        if kind=="project":
            t["projects"]+=1
    return t

def initial(mask, stock, flags, order):
    s=state(stock)
    for k,(l,r) in PAIRS.items():
        for e in (("grant",k,1,l),("grant",k,1,r),("propose",k,1,l),
                  ("left",k,1,l),("right",k,1,r)):
            s=step(s,e,mask,flags)
    for k in (order,1-order):
        s=step(s,("form",k,1,PAIRS[k][0]),mask,flags)
    return s

def fields(s, flags):
    return ([x for k in range(3) for x in s["ep"][k]]
      + [int((i,k,n) in s["grants"]) for i,k,n in itertools.product(range(3),range(3),(1,2,3))]
      + [int((i,k,n) in s["ind"]) for i,k,n in itertools.product(range(3),range(3),range(3))]
      + [s["rem"],s["used"],s["receipts"],int(s["delivered"]),s["projects"],
         int(s["ties"][1]),int(s["ties"][2]),1,
         int((1,2,1) in s["ind"] and bool(flags&2) and (bool(flags&1) or s["delivered"]))])

def rows():
    stats={"order_diff":0,"contact_revoke_race":0,"unknown_rejections":0}
    for mask,stock,flags,order in itertools.product(range(4),range(3),range(4),range(2)):
        s=initial(mask,stock,flags,order)
        check(s,mask,stock)
        def row(mode,i,j,t):
            check(t,mask,stock)
            return list(map(str,[mask,stock,flags,order,mode,i,j]+fields(t,flags)))
        for i,x in enumerate(OPS):
            t=step(s,x,mask,flags)
            if x[0] in {"close","revoke","indrev","role"}:
                assert t["rem"]==s["rem"] and t["used"]==s["used"]
            yield row(0,i,0,t)
            for j,y in enumerate(OPS):
                normal=step(t,y,mask,flags)
                ordered=sorted((x,y),key=lambda e: e[0] not in {"close","revoke","indrev"})
                tie=step(step(s,ordered[0],mask,flags),ordered[1],mask,flags)
                check(normal,mask,stock)
                check(tie,mask,stock)
                assert all(normal["ep"][k][0]>=s["ep"][k][0] and tie["ep"][k][0]>=s["ep"][k][0]
                           for k in PAIRS)
                stats["order_diff"]+=normal!=tie
                if i==7 and j==2:
                    assert tie["receipts"]==s["receipts"]
                    stats["contact_revoke_race"]+=normal["receipts"]!=tie["receipts"]
                yield row(1,i,j,normal)
                yield row(2,i,j,tie)
        unknown=step(step(s,("grant",2,1,1),mask,flags),("indgrant",1,2,1),mask,flags)
        assert unknown==s
        stats["unknown_rejections"]+=1
        yield row(3,0,0,unknown)
        fresh=s
        for e in (("close",0,1,0),("grant",0,1,0),("grant",0,2,0),("grant",0,2,1),
                  ("propose",0,2,0),("left",0,2,0),("right",0,2,1),("form",0,2,0)):
            fresh=step(fresh,e,mask,flags)
        yield row(3,1,0,fresh)
        u=step(s,("grant",2,1,1),mask,flags)
        yield row(3,2,0,u)
        closed=step(s,OPS[0],mask,flags)
        stale=step(closed,("grant",0,1,0),mask,flags)
        assert stale==closed
        yield row(3,3,0,stale)
        one=step(stale,("grant",0,2,0),mask,flags)
        premature=step(one,("propose",0,2,0),mask,flags)
        assert premature["ep"][0][1]==0
        yield row(3,4,0,premature)
        wrong=step(s,("revoke",0,1,2),mask,flags)
        assert wrong==s
        yield row(3,5,0,wrong)
        idle=state(stock)
        for e in (("grant",0,1,0),("grant",0,1,1)):
            idle=step(idle,e,mask,flags)
        prop=("propose",0,1,0)
        rev=("revoke",0,1,1)
        proposed=step(idle,prop,mask,flags)
        normal=step(proposed,rev,mask,flags)
        tie=step(step(idle,rev,mask,flags),prop,mask,flags)
        assert normal["ep"][0]==(1,0,0,0) and tie["ep"][0]==(0,0,0,0)
        yield row(3,6,0,normal)
        yield row(3,7,0,tie)
        pending=step(step(proposed,("left",0,1,0),mask,flags),("right",0,1,1),mask,flags)
        blocked=step(step(pending,rev,mask,flags),("form",0,1,0),mask,flags)
        assert blocked["ep"][0]==(1,0,0,0)
        yield row(3,8,0,blocked)
        yield row(3,9,0,s)
        oldact=step(fresh,OPS[7],mask,flags)
        assert oldact==fresh
        yield row(3,10,0,oldact)
        supported=step(step(closed,OPS[10],mask,flags),OPS[11],mask,flags)
        yield row(3,11,0,supported)
        blocked_support=step(step(step(step(s,OPS[12],mask,flags),OPS[0],mask,flags),OPS[10],mask,flags),OPS[11],mask,flags)
        yield row(3,12,0,blocked_support)
        yield row(3,13,0,step(s,("close",2,1,1),mask,flags))
        wrong_side=step(proposed,("left",0,1,1),mask,flags)
        assert wrong_side==proposed
        yield row(3,14,0,wrong_side)
    print("SR5 history adversarial counts:",stats)

def main():
    digest=hashlib.sha256()
    n=0
    if len(sys.argv)>1:
        with open(sys.argv[1],newline="",encoding="utf-8") as f:
            for a,e in itertools.zip_longest(csv.reader(f),rows()):
                assert a==e,(n,a,e)
                digest.update((",".join(e)+"\n").encode())
                n+=1
    else:
        for e in rows():
            digest.update((",".join(e)+"\n").encode())
            n+=1
    assert n==114336,n
    print(f"SR5 histories: {n} rows; canonical expected SHA256 {digest.hexdigest()}")

if __name__=="__main__":
    main()
