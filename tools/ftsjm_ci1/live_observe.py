"""Pinned CI1 live shadow observer. Read-only, never grants acceptance.
The caller is still candidate-controlled until separate scoped activation.
No candidate module imports, artifact execution, token forwarding, or writes
to remote configuration. A green observer is evidence, not an active gate.
"""
import csv, hashlib, io, json, os, pathlib, re, stat, subprocess, sys
import urllib.request, urllib.error, urllib.parse, zipfile

REPO="dwijayuda/frt"
RID=1484996755
BASE="ad13f30a6309f251e7860fe32986e226886912d9"
TREE="e523e326c572ae2286883b7f879ed37a3fae87cf"
FLOOR=["general.lean","general.browser","general.worlds"]
WORKFLOW=".github/workflows/ftsjm-ci1-shadow.yml"
ROUTING="ci1-shadow-routing"
SCIENCE="ci1-shadow-sj7-science"
OBSERVER="ci1-shadow-live-observer"
CSV_SHA="0639f98321b8ee4aef7109b4b283b26e78cb358c90b04e8321358a7a12728e86"
AUDIT_SHA="1de74e249ddfd542a4e9c633f7eed0b63ad3036cb56bad8f94be13e7b6243a9e"
PROJECTION_SHA="62f7edca7febd2ab6a6787cccf39069e7013fba629d437a9b3f9b0f08a67de1e"
ROUTE_MEMBERS={"historical-aggregation.json","historical.json","historical.log","controls.log","projection.json","projection.log","routing.json","routing.log"}
SCI_MEMBERS={"sj7-axioms.log","sj7-actual.csv","ci1-science-tested-commit.txt"}
ROOT="https://api.github.com/repos/"+REPO

def need(ok,msg):
    if not ok: raise ValueError(msg)
def digest(raw): return hashlib.sha256(raw).hexdigest()
def oid(s):
    need(isinstance(s,str) and re.fullmatch(r"[0-9a-f]{40}",s) and s!="0"*40,"invalid SHA")
    return s
def git(*args):
    return subprocess.run(["git",*args],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE).stdout
def g(*args):return git(*args).decode("utf8","strict").strip()
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kw):return None
opener=urllib.request.build_opener(NoRedirect())
def request(path):
    need(path.startswith("/") and not path.startswith("//"),"invalid API path")
    token=os.environ.get("CI1_READ_TOKEN")
    need(bool(token),"no read token")
    return urllib.request.Request(ROOT+path,headers={"Authorization":"Bearer "+token,
       "Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"ftsjm-ci1-live-observer"})
def fetch(path):
    with opener.open(request(path),timeout=30) as r: raw=r.read(8*1024*1024+1)
    need(len(raw)<=8*1024*1024,"metadata bound")
    return json.loads(raw)
def fetch_optional(path):
    try:return {"http":200,"data":fetch(path)}
    except urllib.error.HTTPError as e:return {"http":e.code,"data":None}
    except (urllib.error.URLError,TimeoutError):return {"http":None,"data":None}
def pages(path,key):
    items=[];total=None
    for n in range(1,21):
        r=fetch(path+("&" if "?" in path else "?")+"per_page=100&page="+str(n))
        need(type(r.get("total_count")) is int and (total is None or total==r["total_count"]),"unstable total")
        total=r["total_count"]; batch=r.get(key)
        need(isinstance(batch,list),"missing page")
        items+=batch
        if len(items)==total:break
        need(len(items)<total and bool(batch),"incomplete pagination")
    need(total==len(items) and len({r["id"] for r in items})==len(items),"missing or duplicate metadata")
    return items
def download(a):
    size=a.get("size_in_bytes");sha=a.get("digest","")
    need(type(size) is int and 0<size<=4*1024*1024 and re.fullmatch(r"sha256:[0-9a-f]{64}",sha),"archive metadata bound")
    try:
        with opener.open(request("/actions/artifacts/%s/zip"%a["id"]),timeout=30) as r:raw=r.read(size+1)
    except urllib.error.HTTPError as e:
        need(e.code in (301,302,303,307,308),"artifact download unavailable")
        dest=e.headers.get("Location","")
        need(urllib.parse.urlsplit(dest).scheme=="https","non-HTTPS redirect")
        # Never attach a GitHub token to the redirected request.
        with urllib.request.urlopen(urllib.request.Request(dest,headers={"User-Agent":"ftsjm-ci1-live-observer"}),timeout=60) as r:raw=r.read(size+1)
    need(len(raw)==size and digest(raw)==sha[7:],"archive byte identity")
    return raw
def zip_members(raw,wanted):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        info=z.infolist()
        need(len(info)==len(wanted) and set(z.namelist())==wanted,"unexpected, missing or duplicate members")
        need(all(not x.is_dir() and not stat.S_ISLNK(x.external_attr>>16) for x in info),"unsafe archive member")
        need(sum(x.file_size for x in info)<=16*1024*1024,"expanded archive limit")
        need(z.testzip() is None,"archive CRC")
        return {n:z.read(n) for n in wanted}
def check_routing(m,identity,run,attempt):
    r=json.loads(m["routing.json"]);q=r["candidate"];p=json.loads(m["projection.json"])
    need(str(r["run"])==str(run) and int(r["attempt"])==attempt,"routing run/attempt")
    need(q["identity"]==identity and q["counts"]["headTested"]==0,"routing exact identity")
    need(r["originalSteps"]==99 and r["originalWorkflowCount"]==10,"original inventory")
    need(q["route"]["currentFloor"]==FLOOR and q["route"]["conservative"]==["D","S","I","W"],"unsafe routing")
    need(r["currentReadiness"]["status"]=="BLOCKED" and r["activation"]=="NOT_PERFORMED","self-acceptance")
    controls=[json.loads(s) for s in m["controls.log"].decode().splitlines() if s.startswith("{")]
    need(len(controls)==28 and {c["id"] for c in controls}=={"A%02d"%i for i in range(1,29)} and all(c["pass"] is True for c in controls),"CI07 coverage")
    need(digest(m["projection.json"])==PROJECTION_SHA,"frozen projection report differs")
    need(p["historicalPilot"]["retainedEntries"]==995 and p["historicalPilot"]["projectedTree"]==TREE and p["activeCheckExclusions"]==[] and p["authority"]=="NONE","projection boundary")
    cases=p["controlledActualGitTreeCases"]
    need(len(cases)==11 and cases[0]["actual"]=="PROJECTED_TREE_EQUAL" and all(c["actual"]=="REJECT" for c in cases[1:]),"projection controls")
    h=json.loads(m["historical-aggregation.json"])
    need(h["activation"]=="NOT_PERFORMED" and len(h["rows"])==2 and all(x["status"]=="TECHNICALLY_READY" and x["accepted"] is False and x["authority"]=="NONE" for x in h["rows"]),"historical scope")
    return {"modelControls":28,"projectionControls":11,"retainedEntries":995,"historicalRows":2}
def check_science(m,tested):
    need(m["ci1-science-tested-commit.txt"].decode().strip()==tested,"science tested receipt")
    need(digest(m["sj7-actual.csv"])==CSV_SHA and digest(m["sj7-axioms.log"])==AUDIT_SHA,"frozen SJ7 result bytes")
    need(len(list(csv.reader(io.StringIO(m["sj7-actual.csv"].decode()))))==741,"SJ7 rows")
    return {"oracleRows":741,"auditSha256":AUDIT_SHA,"csvSha256":CSV_SHA}
def validate_jobs(jobs,run,attempt,head,tested):
    need(len(jobs)==3 and {j["name"] for j in jobs}=={ROUTING,SCIENCE,OBSERVER},"job set")
    need(len({j["id"] for j in jobs})==3,"duplicate job")
    by={j["name"]:j for j in jobs}
    required={ROUTING:{"Execute CI07 adversarial controls","Exact trees and advisory routing report","Replay accepted historical job metadata and raw archives","Exact frozen-input projection controls","Archive advisory reports"},SCIENCE:{"Record actual checkout","Build exact certificate and audit roots","Archive independent science preview evidence"}}
    for name,j in by.items():
        need(j.get("run_id")==run and j.get("run_attempt",1)==attempt and j.get("head_sha") in (head,tested),"job producer identity")
        if name==OBSERVER:
            need(j.get("status")=="in_progress","observer not current")
            continue
        need(j.get("status")=="completed" and j.get("conclusion")=="success","producer not successful")
        steps=j.get("steps")
        need(isinstance(steps,list) and required[name]<={s["name"] for s in steps} and all(s["status"]=="completed" and s["conclusion"]=="success" for s in steps),"producer step evidence")
    return by
def public_configuration():
    # Report only public rule types/status and a sanitized protection summary.
    # An inaccessible endpoint is UNKNOWN, never evidence of absence.
    out={}
    for b in ("main","docs/ftsjm-ai-only-completion-scope","impl/ftsjm-ci1-shadow"):
        q=urllib.parse.quote(b,safe="")
        branch=fetch_optional("/branches/"+q)
        rules=fetch_optional("/rules/branches/"+q)
        prot=fetch_optional("/branches/"+q+"/protection")
        bd=branch["data"] if isinstance(branch["data"],dict) else {}
        pd=prot["data"] if isinstance(prot["data"],dict) else {}
        rd=rules["data"] if isinstance(rules["data"],list) else None
        out[b]={"branchHttp":branch["http"],"protected":bd.get("protected"),
          "rulesHttp":rules["http"],"activeRules":[x.get("type") for x in rd] if rd is not None else None,
          "classicProtectionHttp":prot["http"],"classicProtectionReadable":prot["http"]==200,
          "requiredCheckContexts":(pd.get("required_status_checks") or {}).get("contexts") if prot["http"]==200 else None}
    rs=fetch_optional("/rulesets?per_page=100&includes_parents=true")
    out["rulesets"]={"http":rs["http"],"returnedCount":len(rs["data"]) if isinstance(rs["data"],list) else None,
       "completeAdminSnapshot":False}
    return out
def main():
    ev=json.loads(pathlib.Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    need(ev["repository"]["id"]==RID and ev["repository"]["full_name"]==REPO,"repository")
    event=os.environ["GITHUB_EVENT_NAME"];tested=oid(os.environ["GITHUB_SHA"])
    run=int(os.environ["GITHUB_RUN_ID"]);attempt=int(os.environ["GITHUB_RUN_ATTEMPT"])
    need(attempt==1,"later attempt requires separate actual producing-attempt verification")
    if event=="push":
        head=oid(ev["after"]);need(head==tested and ev["ref"]=="refs/heads/impl/ftsjm-ci1-shadow","push event")
    elif event=="pull_request":
        pr=ev["pull_request"];head=oid(pr["head"]["sha"])
        need(pr["head"]["repo"]["id"]==RID and pr["head"]["ref"]=="impl/ftsjm-ci1-shadow" and pr["base"]["sha"]==BASE and ev["number"]==78,"PR event")
    else:raise ValueError("unsupported event")
    need(g("rev-parse","HEAD")==tested and g("rev-parse",head+"^{tree}")==g("rev-parse",tested+"^{tree}"),"tested tree differs")
    git("merge-base","--is-ancestor",BASE,head)
    need(g("rev-parse",BASE+"^{tree}")==TREE,"frozen base tree")
    # Compare every original tracked path. No dependency inference or
    # path-based exemption for full-candidate execution.
    delta=git("diff","--no-renames","--name-status","-z",BASE,tested).split(b"\0")
    need(delta[-1]==b"" and len(delta[:-1])%2==0,"diff inventory")
    approved={"tools/ftsjm_ci1/shadow.mjs","tools/ftsjm_ci1/runner.mjs","tools/ftsjm_ci1/original-workflow-inventory.json",
      "tools/ftsjm_ci1/historical_observe.py","tools/ftsjm_ci1/historical_replay.mjs","tools/ftsjm_ci1/projection_audit.py",
      "tools/ftsjm_ci1/live_observe.py","tests/ftsjm_ci1_shadow.test.mjs","docs/ftsjm/CI1-SHADOW-IMPLEMENTATION.md",WORKFLOW}
    need(all(delta[i]==b"A" for i in range(0,len(delta)-1,2)) and
      {delta[i].decode() for i in range(1,len(delta)-1,2)}==approved,"original source or scope changed")
    tree=g("rev-parse",tested+"^{tree}")
    identity={"repository":str(RID),"base":BASE,"head":head,"tested":tested,"tree":tree,"event":event,"policy":"shadow-untrusted-v1"}
    r=fetch("/actions/runs/%d"%run)
    need(r.get("id")==run and r.get("repository",{}).get("id")==RID and r.get("event")==event and r.get("path")==WORKFLOW and r.get("run_attempt")==attempt and r.get("head_sha") in (head,tested),"current run/source")
    jobs=validate_jobs(pages("/actions/runs/%d/attempts/%d/jobs"%(run,attempt),"jobs"),run,attempt,head,tested)
    artifacts=pages("/actions/runs/%d/artifacts"%run,"artifacts")
    wanted={"ci1-shadow-routing-evidence":ROUTING,"ci1-shadow-sj7-evidence":SCIENCE}
    need(len(artifacts)==2 and {a["name"] for a in artifacts}==set(wanted),"producer archive set")
    verified=[]
    for a in artifacts:
        meta=fetch("/actions/artifacts/%d"%a["id"])
        need(all(meta.get(k)==a.get(k) for k in ("id","name","size_in_bytes","digest","expired")) and meta.get("expired") is False and meta.get("workflow_run",{}).get("id")==run,"artifact provenance")
        raw=download(meta);name=wanted[a["name"]]
        details=check_routing(zip_members(raw,ROUTE_MEMBERS),identity,run,attempt) if name==ROUTING else check_science(zip_members(raw,SCI_MEMBERS),tested)
        verified.append({"job":jobs[name]["id"],"name":name,"artifact":a["id"],"sha256":a["digest"],"bytes":a["size_in_bytes"],"details":details})
    report={"identity":identity,"run":run,"attempt":attempt,"workflowBlob":g("rev-parse",tested+":"+WORKFLOW),
      "observerSha256":digest(pathlib.Path(__file__).read_bytes()),"verifiedProducerArchives":verified,
      "publicConfiguration":public_configuration(),"requiredFloor":FLOOR,"shadowReceiptStatus":"VERIFIED",
      "currentAcceptance":"BLOCKED_UNTRUSTED_CALLER_AND_POLICY","authority":"NONE","activation":"NOT_PERFORMED","activeExclusions":[]}
    pathlib.Path(sys.argv[1]).write_text(json.dumps(report,indent=2)+"\n")
    print("CI1_LIVE",json.dumps(report,sort_keys=True))
if __name__=="__main__":
    try:main()
    except (urllib.error.URLError,TimeoutError) as e:
        print("CI1_LIVE_BLOCKED network/API",type(e).__name__,file=sys.stderr);sys.exit(1)
    except (ValueError,KeyError,TypeError,subprocess.CalledProcessError,zipfile.BadZipFile) as e:
        print("CI1_LIVE_BLOCKED",type(e).__name__,str(e)[:240],file=sys.stderr);sys.exit(1)
