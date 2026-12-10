"""Independent exact SR7 finite fixture oracle (Python standard library only).
Reference uses declarative transition tables, graph sets and forward mass
propagation, not Lean execution, and checks complete keys including absences.
"""
import csv
import hashlib
import itertools
import sys
from collections import defaultdict
from pathlib import Path

def bit(n,i):
    return bool(n & (1 << i))

def yn(x):
    return int(bool(x))

def row(kind,*fields):
    return (kind, *(str(int(x)) for x in fields))

def deterministic():
    for f in range(625):
        successors=[f//5**i%5 for i in range(4)]
        for k in range(9):
            reduced=[k//3**i%3 for i in range(2)]
            p=lambda x: 0 if x==0 else (x-1)//2+1
            ok=all(p(successors[x])==reduced[x//2] for x in range(4))
            path_ok=True
            for x in range(1,5):
                a,b=x,p(x)
                for _ in range(5):
                    path_ok &= p(a)==b
                    a=successors[a-1] if a else 0
                    b=reduced[b-1] if b else 0
            assert path_ok==ok
            yield row("trace",f,k,ok,path_ok)

def knowledge():
    worlds=set(range(4))
    reduced=set(range(2))
    def closure(cells,x):
        found={x}
        todo=[x]
        while todo:
            w=todo.pop()
            for c in cells:
                for z in c[w]-found:
                    found.add(z)
                    todo.append(z)
        return found
    def cells(ws,obs):
        return {w:{z for z in ws if obs(z)==obs(w)} for w in ws}
    def mask(s):
        return sum(1<<x for x in s)
    for a,b,c,d in itertools.product(range(16),range(16),range(2),range(2)):
        fa,fb=(cells(worlds,lambda x:bit(k,x)) for k in (a,b))
        ra,rb=(cells(reduced,lambda x:bool(k and x)) for k in (c,d))
        fit=all({z//2 for z in f[x]}==r[x//2] for f,r in ((fa,ra),(fb,rb)) for x in worlds)
        for x in range(4):
            y=x//2
            left=all(all(z//2==1 for z in fb[w]) for w in fa[x])
            right=all(all(z==1 for z in rb[w]) for w in ra[y])
            fm=mask({z//2 for z in closure((fa,fb),x)})
            rm=mask(closure((ra,rb),y))
            if fit:
                assert left==right and fm==rm
            yield row("knowledge",a,b,c,d,x,fit,mask({z//2 for z in fa[x]}),
                mask({z//2 for z in fb[x]}),mask(ra[y]),mask(rb[y]),left,right,fm,rm)

def laws():
    rows=[(a,b,c,2-a-b-c) for a in range(3) for b in range(3-a) for c in range(3-a-b)]
    for (i,r0),(j,r1),adaptive in itertools.product(enumerate(rows),enumerate(rows),range(2)):
        # Prefix-state dynamic programming on reduced visible state with
        # the two actor-local records and complete ordered transcript.
        mass={(0,0,0,0):2,(1,1,1,3):2}
        for t in range(3):
            nxt=defaultdict(int)
            for (v,oa,ob,path),w in mass.items():
                for (dev,noise),weight in zip(itertools.product(range(2),repeat=2),(r0,r1)[v]):
                    if not weight: continue
                    act_a=dev^oa if adaptive else dev
                    act_b=dev^ob if adaptive else dev
                    successor=v^act_a^act_b^noise
                    event=act_a&act_b
                    obs_b=act_b^noise
                    record=(act_a,act_b,event,successor,obs_b)
                    label=sum(v<<(4-i) for i,v in enumerate(record))
                    nxt[successor,successor,obs_b,path*32+label]+=w*weight
            mass=nxt
        hist=defaultdict(int)
        for (_,_,_,path),w in mass.items():
            hist[path]+=w
        assert sum(hist.values())==32
        for code,w in sorted(hist.items()):
            yield row("law",i,j,adaptive,code,w,w,32)
    for n,target in itertools.product(range(5),range(2)):
        count=(3 if (target^(n%2))==0 else 1)*2**n
        yield row("kernel",n,target,count,count,4*2**n)

def ledger(stock,grants,willing,flags,actions):
    # Each event is a typed tag. Required principals derive from catalog;
    # controller/institution are separate, and material state is a single book.
    # Full lists of report audiences are not returned to unauthorized readers.
    live={(i,k):bit(grants,i) for i in range(3) for k in range(2)}
    remaining,used,inflow,outflow=stock,0,0,0
    delivered=set()
    receipts=[]
    reports=[]
    projects=old_receipts=0
    order=[e for e in actions if e[0]=="revoke"]+[e for e in actions if e[0]!="revoke"]
    for e in order:
        tag,*args=e
        if tag=="revoke":
            actor,k=args
            if actor in (0,k+1):
                live[actor,k]=False
        elif tag=="report":
            authorized,origin=args
            if authorized and origin:
                reports.append({0})
        elif tag=="bundle":
            k,valid=args
            required={0,k+1}
            if (valid and flags==3 and remaining>=1 and
                all(live[i,k] and bit(willing,i) for i in required)):
                remaining-=1
                used+=1
                delivered.add(k+1)
                receipts.append(required)
        elif tag=="project":
            if remaining>=1 and bit(willing,2):
                remaining-=1
                used+=1
                projects+=1
                old_receipts+=1
        elif tag=="in":
            inflow+=1
            remaining+=1
        elif tag=="out":
            if remaining>=1:
                outflow+=1
                remaining-=1
        else:
            raise AssertionError(tag)
    assert remaining+used+outflow==stock+inflow
    return (remaining,used,inflow,outflow,live[1,0],live[2,1],1 in delivered,2 in delivered,
            len(receipts),*(sum(i in a for a in reports) for i in range(3)),
            *(sum(i in a for a in receipts) for i in range(3)),projects,old_receipts)

def mixed():
    for stock,g,w,rev,report,reverse in itertools.product(range(3),range(8),range(8),range(2),range(2),range(2)):
        order=[("bundle",k,True) for k in ([1,0] if reverse else [0,1])]
        order += [("report",bool(report),True)]
        if rev: order.append(("revoke",1,0))
        result=ledger(stock,g,w,3,order)
        if rev:
            assert not result[4] and not result[6]
        yield row("mixed",stock,g,w,rev,report,reverse,*result)
    for stock,flags,v in itertools.product(range(3),range(4),range(8)):
        b=("bundle",0,True); p=("project",); r=("report",True,v!=5)
        events=[
            [b,p,r],[p,b,r],[("in",),b,p,r],
            [b,("out",),p,r],[b,("revoke",4,0),r],[b,r],
            [("bundle",0,False),r],[("bundle",0,False),r],
        ][v]
        yield row("ports",stock,flags,v,*ledger(stock,7,7,flags,events))


def bridge_rows():
    for a,b in itertools.product(range(1,4),repeat=2):
        yield row("policy",a,b,1,bool(a&b))
    # Both initial records aligned and two equiprobable correlated
    # device/environment draws; adaptive actors keep their own records.
    for n in range(4):
        for target in range(4):
            v=(2*2**n) if target in (0,3) else 0
            yield row("scaled",n,target,v,v,v*2**(n+1),4*2**n,8*4**n)
    # Persistent device: initial bit plus two chronological action bits.
    for n,target in itertools.product(range(3),range(8)):
        reachable={4*c+2*c*(n>=1)+c*(n>=2) for c in range(2)}
        v=2*2**n if target in reachable else 0
        yield row("persistent",n,target,v,v,4*2**n)

def lifecycle_rows():
    # Actual initial live AB episode, independent duty, private endorsement.
    # Close runs first. Only current authenticated member may close.
    for stock,variant,roleOK in itertools.product(range(4),range(4),range(2)):
        closed=variant==0
        remaining=stock; used=0; old_receipts=0
        audit=[0]
        # contact, bundle, report, project, role, duty, endorsement
        contact=not closed and remaining>0
        if contact:
            remaining-=1; used+=1; old_receipts+=1
        audit.append(2 if contact else 1)
        bundle=remaining>0
        if bundle:
            remaining-=1; used+=1
        audit += [2 if bundle else 1,0]
        project=remaining>0
        if project:
            remaining-=1; used+=1; old_receipts+=1
        audit += [2 if project else 1,0]
        duty=remaining>0
        if duty:
            remaining-=1; used+=1; old_receipts+=1
        audit += [2 if duty else 1,0]
        code=0
        for a in audit:code=3*code+a
        assert remaining+used==stock
        fields=(remaining,used,0,0,1,1,bundle,0,bundle,1,0,0,bundle,bundle,0,project,old_receipts)
        yield row("lifecycle",stock,variant,roleOK,*fields,closed,not closed,1,roleOK,1,roleOK,code)
    for stock,variant in itertools.product(range(3),range(4)):
        grant=variant==1
        bundle=grant and stock>0
        # report, optional explicit grant, bundle
        code=2 if bundle else 1
        fields=(stock-int(bundle),bundle,0,0,grant,0,bundle,0,bundle,1,0,0,bundle,bundle,0,0,0)
        yield row("grant",stock,variant,*fields,code)

KEYLEN={"trace":3,"knowledge":6,"law":5,"kernel":3,"mixed":7,"ports":4,"policy":3,"scaled":3,"persistent":3,"lifecycle":4,"grant":3}

def indexed(rows):
    out={}
    for r in rows:
        r=tuple(r)
        key=r[:KEYLEN[r[0]]]
        if key in out: raise AssertionError(("duplicate",key))
        out[key]=r
    return out

def main():
    path=Path(sys.argv[1])
    expected=indexed(itertools.chain(deterministic(),knowledge(),laws(),mixed(),bridge_rows(),lifecycle_rows()))
    with path.open(newline="",encoding="utf-8") as f:
        actual=indexed(csv.reader(f))
    missing=expected.keys()-actual.keys()
    extra=actual.keys()-expected.keys()
    unequal=[(k,expected[k],actual[k]) for k in expected.keys()&actual.keys() if expected[k]!=actual[k]]
    if missing or extra or unequal:
        raise AssertionError(f"missing={len(missing)} extra={len(extra)} unequal={len(unequal)} examples={unequal[:5]} missingExamples={sorted(missing)[:3]} extraExamples={sorted(extra)[:3]}")
    counts={kind:sum(k[0]==kind for k in actual) for kind in KEYLEN}
    print("SR7 exact finite rows",len(actual),counts)
    print("SR7 raw SHA256",hashlib.sha256(path.read_bytes()).hexdigest())
    print("SR7 canonical SHA256",hashlib.sha256(("".join(",".join(actual[k])+"\n" for k in sorted(actual))).encode()).hexdigest())
if __name__=="__main__":
    main()
