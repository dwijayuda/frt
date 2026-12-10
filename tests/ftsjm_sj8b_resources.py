"""Exact transport/execution boundary witnesses; no certificate claim for
structurally valid resource stress fixtures. Controlled child exhaustion is
separate from a real SJ7 scientific result."""
import copy
import json
import os
import resource
import signal
import subprocess
import sys
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools/ftsjm_sj8b"))
import transport as t

def require(x,detail):
    if not x:raise AssertionError(detail)

def reject(rows,name,fn,code):
    try:fn()
    except t.TransportError as e:
        require(e.code==code,(name,e.code,code,str(e)))
        rows.append({"control":name,"observed":e.code,"detail":str(e)})
    else:raise AssertionError("unexpected pass: "+name)

def strip(v,ty):
    if ty.startswith("*"):return []
    if ty.startswith("?"):return None
    if ty in t.FIELDS:return {k:strip(v[k],s) for k,s in t.FIELDS[ty].items()}
    return copy.deepcopy(v)

# Independent count of grammar visits; a present optional contributes its
# wrapper and the child. It is not a call to the validator.
def count(v,ty):
    if ty.startswith("?"):return 1+(count(v,ty[1:]) if v is not None else 0)
    if ty.startswith("*"):return 1+sum(count(x,ty[1:]) for x in v)
    if "," in ty:return 1+sum(count(x,s) for x,s in zip(v,ty.split(",")))
    if ty in t.FIELDS:return 1+sum(count(v[k],s) for k,s in t.FIELDS[ty].items())
    return 1

def node_fixture(x,limit,array_cap):
    y=strip(x,"Envelope")
    resources=y["profile"]["resources"]
    missing=limit-count(y,"Envelope")
    # Each minimal resource contributes exactly five grammar visits;
    # capacities then contribute one visit per decimal element.
    n=(missing+array_cap+4)//(array_cap+5)
    require(0<n<=array_cap,"resource cardinality")
    for i in range(n):
        resources.append({"id":str(i),"capacities":[],"demands":[],"batches":[]})
    missing=limit-count(y,"Envelope")
    for r in resources:
        take=min(missing,array_cap)
        r["capacities"]=["0"]*take
        missing-=take
    require(missing==0 and count(y,"Envelope")==limit,"node fixture arithmetic")
    require(any(len(r["capacities"])<array_cap for r in resources),"one extra node possible")
    return y

def plus_node(y,array_cap):
    z=copy.deepcopy(y)
    next(r for r in z["profile"]["resources"] if len(r["capacities"])<array_cap)["capacities"].append("0")
    return z

def work_fixture(x,last):
    y=strip(x,"Envelope")
    y["arrangement"]["horizon"]="128"
    e=copy.deepcopy(x["arrangement"]["plans"][0]["events"][4])
    y["arrangement"]["plans"]=[{"role":"0","choice":"0","events":[dict(e,key={"role":"0","serial":str(i)}) for i in range(128)]}]
    # 7 full demand groups and one variable last group. All other lists empty.
    y["profile"]["resources"]=[{"id":str(i),"capacities":[],
         "demands":[{"key":{"role":"0","serial":str(j)},"amount":"1"}
                    for j in range(128 if i<7 else last)],"batches":[]} for i in range(8)]
    return y

def main(root):
    x=json.loads((root/"typed-fixtures.jsonl").read_text().splitlines()[0])["envelope"]
    rows=[]
    for cert,limit,array_cap in [(False,t.MAX_NODES,t.MAX_LIST),(True,t.CERT_NODES,t.CERT_LIST)]:
        name="certificate" if cert else "transport"
        y=node_fixture(x,limit,array_cap)
        data=t.encode(y)
        require(t.encode(t.bridge(y,"roundtrip"))==data,name+" bounded native")
        if cert:t.certificate_preflight(y)
        rows.append({"control":name+"-nodes-at-limit","nodes":limit,"observed":"exact native roundtrip"})
        z=plus_node(y,array_cap)
        require(count(z,"Envelope")==limit+1,"over node limit")
        reject(rows,name+"-nodes-over-limit",
               lambda z=z,cert=cert:t.certificate_preflight(z) if cert else t.encode(z),
               "ExecutionLimit" if cert else "ResourceLimit")
    for last in (56,57):
        y=work_fixture(x,last)
        # No earlier node/list/event limit may mask the work predicate.
        require(count(y,"Envelope")<=t.CERT_NODES,("work node count",count(y,"Envelope")))
        t.validate(y,cert=True)
        work=129**2+7*129**3+(last+1)*129**2
        if last==56:
            require(work<=t.CERT_WORK,"below")
            t.certificate_preflight(y)
            rows.append({"control":"work-below","work":work,"observed":"preflight"})
        else:
            require(work>t.CERT_WORK,"above")
            reject(rows,"work-above",lambda:t.certificate_preflight(y),"ExecutionLimit")
            require("work proxy" in rows[-1]["detail"],"work must be first failure")
            rows[-1]["work"]=work
    # Actual controlled benign child verifies the SAME production hard limits.
    # Replace only the trusted executable in the harness, never user input,
    # and shorten the wall deadline only in the timeout control.
    real_run=subprocess.run
    limits=real_run([sys.executable,"-c","import json,resource;print(json.dumps([resource.getrlimit(k) for k in (resource.RLIMIT_CPU,resource.RLIMIT_AS,resource.RLIMIT_FSIZE)]))"],
                    capture_output=True,preexec_fn=t._child_limits,timeout=5,check=True)
    actual=json.loads(limits.stdout)
    require(actual==[[30,31],[3*1024**3,3*1024**3],[4*1024**2,4*1024**2]],actual)
    rows.append({"control":"actual-child-limits","observed":actual})
    def timeout_probe(command,**kw):
        kw["timeout"]=0.05
        return real_run([sys.executable,"-c","import time;time.sleep(2)"],**kw)
    with patch.object(t.subprocess,"run",side_effect=timeout_probe):
        reject(rows,"controlled-wall-exhaustion",lambda:t.bridge(x,"roundtrip"),"ExecutionLimit")
    def file_probe(command,**kw):
        return real_run([sys.executable,"-c",
            "import os,signal;signal.signal(signal.SIGXFSZ,signal.SIG_DFL);b=b'x'*65536\nwhile True: os.write(1,b)"],**kw)
    with patch.object(t.subprocess,"run",side_effect=file_probe):
        reject(rows,"controlled-file-exhaustion",lambda:t.bridge(x,"roundtrip"),"ExecutionLimit")
        require("exit=-25" in rows[-1]["detail"],"actual SIGXFSZ")
    def invalid_probe(command,**kw):
        return real_run([sys.executable,"-c","raise SystemExit(7)"],**kw)
    with patch.object(t.subprocess,"run",side_effect=invalid_probe):
        reject(rows,"controlled-tool-failure",lambda:t.bridge(x,"certify"),"ToolFailure")
    (root/"resource-controls.json").write_text(json.dumps(rows,indent=2)+"\n")
    print("SJ8_RESOURCE",len(rows),"actual boundary/control results")
if __name__=="__main__":main(Path(sys.argv[1]))
