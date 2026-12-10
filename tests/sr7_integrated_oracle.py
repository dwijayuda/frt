"""Independent SR7 actual-prefix oracle.
No Lean evaluator imports; discrete records, serial ledger and integer forward
mass propagation from independently constructed initial report/device seeds.
"""
import csv
import hashlib
import itertools as it
import sys
from collections import defaultdict
from pathlib import Path

def ints(xs):
    return ".".join(str(int(x)) for x in xs)

def record(state,i):
    reports, receipts = state["reports"][i],state["receipts"][i]
    return ":".join(("~".join(ints((0,0,0,0,7,rev,val)) for rev,val in reports),
                     "~".join(ints((k,1)) for k in receipts),""))

def material(s):
    return ints((s["stock"],s["used"],s["in"],0,s["g1"],s["g2"],
                 s["d1"],s["d2"],s["count"],0))

def state_code(s):
    return "/".join([material(s)]+[record(s,i) for i in range(5)])

def new_state(stock,grants,seed):
    return dict(stock=stock,used=0,**{"in":0},g1=bool(grants&2),g2=bool(grants&4),
                d1=False,d2=False,count=0,reports=[[(1,seed)],[],[(1,False)],[],[]],
                receipts=[[] for _ in range(5)])

def bit(s,i):
    rs=s["reports"][i]
    if not rs: return False
    highest=max(r for r,v in rs)
    vs={v for r,v in rs if r==highest}
    return vs=={True}

def transition(s0,t,device,coin,noise,grants,flags):
    # Independent reference state with immutable prefix snapshots.
    s={**s0,"reports":[list(r) for r in s0["reports"]],
       "receipts":[list(r) for r in s0["receipts"]]}
    k=int(bit(s0,0)!=coin)
    revoke=coin and (bit(s0,2) or device)
    commands=[f"B{k}","R1" if revoke else "A",f"P{t+2}.{int(noise)}.{int(coin)}"]
    if t==0 and coin and noise:
        commands.append("F")
    order=(["R1"] if revoke else [])+[c for c in commands if c!="R1"]
    effects=[]
    for cmd in order:
        code=0
        if cmd=="R1":
            s["g2"]=False
        elif cmd.startswith("B"):
            recipient=k+1
            allowed=bool(grants&1) and s["g"+str(recipient)] and flags==3 and s["stock"]>0
            code=2 if allowed else 1
            if allowed:
                s["stock"]-=1
                s["used"]+=1
                s["d"+str(recipient)]=True
                s["count"]+=1
                for i in (0,recipient):
                    s["receipts"][i].insert(0,k)
        elif cmd.startswith("P"):
            code=2
            for i in ([0,2] if coin else [2]):
                s["reports"][i].insert(0,(t+2,noise))
        elif cmd=="F":
            code=2
            s["stock"]+=1
            s["in"]+=1
        elif cmd!="A":
            raise AssertionError(cmd)
        assert s["stock"]+s["used"]==s0["stock"]+s0["used"]+s["in"]-s0["in"]
        effects.append(f"{cmd}:{code}:{state_code(s)}")
    return s,"|".join((".".join(commands),";".join(effects),state_code(s)))

def signature(device,initial,rounds,s):
    return "#".join((ints([device]*(len(rounds)+1)),initial,"!".join(rounds),state_code(s)))

def joint_rows():
    for stock,grants,flags in it.product(range(3),(1,7),(0,3)):
        masses={}
        for device in (False,True):
            s=new_state(stock,grants,device)
            init=state_code(s)
            masses[signature(device,init,[],s)]=(device,init,[],s,2)
        for n in range(3):
            assert sum(x[4] for x in masses.values())==4*2**n
            for key,(*_,mass) in masses.items():
                yield ("joint",str(stock),str(grants),str(flags),str(n),key,str(mass),str(mass),str(4*2**n))
            if n==2: break
            nexts={}
            for device,init,rounds,s,mass in masses.values():
                for c,z in it.product((False,True),repeat=2):
                    if (c==z)!=device: continue
                    new,round_code=transition(s,n,device,c,z,grants,flags)
                    rs=rounds+[round_code]
                    key=signature(device,init,rs,new)
                    old=nexts.get(key)
                    nexts[key]=(device,init,rs,new,mass+(old[4] if old else 0))
            masses=nexts

def cells():
    for coin,noise in it.product((False,True),repeat=2):
        histories=[]
        for seed,hidden in it.product((False,True),repeat=2):
            start=new_state(1,7,seed)
            finish,_=transition(start,0,seed,coin,noise,7,3)
            histories.append((start,finish))
        for i,t,a in it.product(range(5),range(2),range(4)):
            recs=["|".join(record(s,i) for s in h[:t+1]) for h in histories]
            mask=sum(1<<j for j,r in enumerate(recs) if r==recs[a])
            yield ("cell",str(int(coin)),str(int(noise)),str(i),str(t),str(a),str(mask),str(mask),recs[a],recs[a])

def index(rows):
    out={}
    for row in rows:
        row=tuple(row)
        key=row[:6]
        if key in out: raise AssertionError(("duplicate",key))
        out[key]=row
    return out

def sensitivity(data):
    # Discriminate actual alternate semantics, not source mutation coverage.
    counts=defaultdict(int)
    for row in data.values():
        if row[0]=="cell":
            _,c,z,i,t,a,f,k,rec,_=row
            mask=int(f)
            counts["private_seed_as_public"]+=mask.bit_count()>1
            if int(i)==0 and int(t)==1 and int(c)==0:
                # Nonrecipient A must not be sent the round's new report.
                counts["unauthorized_report"]+=all("0.0.0.0.7.2." not in part for part in rec.split("|"))
            if int(t)==1 and int(i)==2:
                counts["erase_initial_record"]+=len(rec.split("|"))==2
        else:
            _,stock,g,flags,n,key,f,r,total=row
            rounds=key.split("#")[2].split("!") if key.split("#")[2] else []
            counts["persistent_device_replaced"]+=int(n)==2 and int(f)>0 and len(set(key.split("#")[0].split(".")))==1
            counts["drop_executed_outcome"]+=any(":1:" in rnd for rnd in rounds)
            counts["drop_successful_effect"]+=any(":2:" in rnd for rnd in rounds)
            counts["report_as_grant"]+=g=="1" and int(n)>0 and any("B" in rnd and ":1:" in rnd for rnd in rounds)
            counts["outcome_omits_withdrawal"]+=any("|R1:0:" in rnd for rnd in rounds)
    required=("private_seed_as_public","unauthorized_report","erase_initial_record",
              "persistent_device_replaced","drop_executed_outcome","drop_successful_effect",
              "report_as_grant","outcome_omits_withdrawal")
    assert all(counts[x]>0 for x in required),counts
    return dict(counts)

def main(path):
    expected=index(it.chain(joint_rows(),cells()))
    with open(path,newline="",encoding="utf8") as f:
        actual=index(csv.reader(f))
    missing=expected.keys()-actual.keys()
    extra=actual.keys()-expected.keys()
    bad=[k for k in expected.keys()&actual.keys() if expected[k]!=actual[k]]
    if missing or extra or bad:
        raise AssertionError(f"missing {len(missing)} extra {len(extra)} different {len(bad)} samples {[(k,expected[k],actual[k]) for k in sorted(bad)[:2]]} missing {sorted(missing)[:1]} extra {sorted(extra)[:1]}")
    print("SR7 integrated exact rows",len(actual),{kind:sum(k[0]==kind for k in actual) for kind in ("joint","cell")})
    print("SR7 integrated sensitivity",sensitivity(actual))
    print("SR7 integrated raw SHA256",hashlib.sha256(Path(path).read_bytes()).hexdigest())
    print("SR7 integrated canonical SHA256",hashlib.sha256("".join(",".join(actual[k])+"\n" for k in sorted(actual)).encode()).hexdigest())
if __name__=="__main__":
    main(sys.argv[1])
