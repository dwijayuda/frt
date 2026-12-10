"""Adversarial SR7 reference sensitivity on actual exported rows.
These are explicit alternative semantics, not compiled-source mutations.
Every required discriminator must alter at least one checked result.
"""
import csv
import itertools
import json
import sys
from collections import Counter, defaultdict

def bit(n,i):
    return bool(n&(1<<i))

def projected(x):
    return 0 if x==0 else (x-1)//2+1

def check(path):
    data=defaultdict(list)
    with open(path,newline="",encoding="utf-8") as f:
        for r in csv.reader(f):
            data[r[0]].append(tuple(map(int,r[1:])))
    out=Counter()
    for f,k,compatible,runs in data["trace"]:
        # Mutant ignores abstract steps with no concrete lift.
        forward=all(not (v:=f//5**x%5) or projected(v)==k//3**(x//2)%3 for x in range(4))
        out["missing_back_lift"]+=forward and not compatible
        assert compatible==runs
    for a,b,c,d,x,fit,fa,fb,ka,kb,l,r,cl,cr in data["knowledge"]:
        if x==0 and fa==ka and fb==kb and not fit:
            out["initial_cell_only"]+=int(l!=r or cl!=cr)
    for a,b,worldwise,uniform in data["policy"]:
        out["pointwise_as_uniform"]+=worldwise and not uniform
    for stock,g,w,rev,report,reverse,*state in data["mixed"]:
        old=stock
        # Mutant postpones withdrawal until all material acts execute.
        admits=[0,0]
        for k in ([1,0] if reverse else [0,1]):
            needed=(0,k+1)
            if old and all(bit(g,i) and bit(w,i) for i in needed):
                old-=1
                admits[k]=1
        out["late_withdrawal"]+=rev and admits[0]!=state[6]
        # Mutant creates independently writable stocks for the two ports.
        both=sum(bool(stock and all(bit(g,i) and bit(w,i) for i in (0,k+1))
                      and not (rev and k==0)) for k in range(2))
        out["duplicate_stock"]+=both!=state[1]
        out["unrelated_capacity_veto"]+=stock==0 and rev and bit(g,1) and state[4]==0
        out["hidden_report_leak"]+=report and state[10]==0 and state[11]==0
        out["preparation_as_achievement"]+=state[7] and state[15]==0
    for stock,flags,v,*state in data["ports"]:
        if stock>0 and flags==3:
            out["extra_principal_ignored"]+=v==6 and state[8]==0
            out["stale_scope_ignored"]+=v==7 and state[8]==0
        out["unresolved_origin_visible"]+=v==5 and state[9]==0
    for stock,v,*state in data["grant"]:
        out["report_as_grant"]+=v==0 and stock>0 and state[8]==0 and state[9]==1
        out["forged_grant"]+=v==2 and stock>0 and state[8]==0
        out["stale_grant"]+=v==3 and stock>0 and state[8]==0
    for stock,v,role,*state in data["lifecycle"]:
        out["unrelated_close_veto"]+=stock==0 and v==0 and state[17]==1
        out["stale_or_outsider_close"]+=v!=0 and state[17]==0
        out["close_erases_duty"]+=v==0 and state[19]==1 and state[21]==1
        out["forged_endorsement"]+=not role and state[22]==0
    for n,code,h,k,total in data["persistent"]:
        if n==2:
            # Fresh independent fair coins instead of the shared persistent one.
            out["persistent_replaced_by_fresh"]+=k!=total//8
        assert h==k
    for n,code,h,k,scaled,den,den2 in data["scaled"]:
        assert h*den2==scaled*den and h==k
        out["raw_weight_as_probability"]+=h!=scaled
    actual=defaultdict(dict)
    for i,j,adaptive,code,f,r,den in data["law"]:
        assert f==r and den==32
        actual[i,j,adaptive][code]=r
    draws=[(a,b,c,2-a-b-c) for a in range(3) for b in range(3-a) for c in range(3-a-b)]
    for (i,j,mode),real in actual.items():
        # Same support initially but shifted probability from second to first.
        groups=Counter()
        for code,w in real.items():
            groups[code//32**3]+=w
        assert groups=={0:16,3:16}
        out["initial_mass_mismatch"]+=groups!={0:24,3:8}
        # Factor only the marginals of the joint device/environment row.
        table=[]
        for row in (draws[i],draws[j]):
            md=(row[0]+row[1],row[2]+row[3])
            mz=(row[0]+row[2],row[1]+row[3])
            table.append([md[d]*mz[z] for d,z in itertools.product(range(2),repeat=2)])
        mass={(0,0,0,0):2,(1,1,1,3):2}
        for _ in range(3):
            nxt=defaultdict(int)
            for (v,oa,ob,code),w in mass.items():
                for k,m in enumerate(table[v]):
                    if not m:continue
                    d,z=divmod(k,2)
                    a=d^oa if mode else d
                    b=d^ob if mode else d
                    v1=v^a^b^z
                    b1=b^z
                    code1=code*32+16*a+8*b+4*(a&b)+2*v1+b1
                    nxt[v1,v1,b1,code1]+=w*m
            mass=nxt
        factored=Counter()
        for (*_,code),w in mass.items():
            factored[code]+=w
        assert sum(factored.values())==256
        out["independent_marginals"]+=any(real.get(k,0)*256!=factored[k]*32 for k in real.keys()|factored.keys())
    required=("missing_back_lift","initial_cell_only","pointwise_as_uniform","late_withdrawal",
              "duplicate_stock","unrelated_capacity_veto","hidden_report_leak","preparation_as_achievement",
              "extra_principal_ignored","stale_scope_ignored","unresolved_origin_visible","report_as_grant",
              "forged_grant","stale_grant","unrelated_close_veto","stale_or_outsider_close","close_erases_duty",
              "forged_endorsement","persistent_replaced_by_fresh","raw_weight_as_probability",
              "initial_mass_mismatch","independent_marginals")
    missing=[k for k in required if not out[k]]
    if missing:
        raise AssertionError(f"Missing SR7 discriminators {missing}; observed={dict(out)}")
    print("SR7 reference mutation witnesses "+json.dumps(dict(out),sort_keys=True))
if __name__=="__main__":
    check(sys.argv[1])
