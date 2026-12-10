"""Read-only historical replay. Candidate-controlled shadow, not trusted enforcement.
Only fixed, public, accepted run/artifact IDs; no current candidate receipt trusted.
"""
import csv, datetime, hashlib, io, json, os, pathlib, re, stat, sys
import urllib.request, urllib.error, urllib.parse, zipfile

REPO="dwijayuda/frt"
RID=1484996755
ROOT="https://api.github.com/repos/"+REPO
H73="3e0d4b8d4a2abb86be8152639b8bc75d8e4d68c6"
B73="66460a9f5dc92e82bfa3d2addcf782a2ecdecba9"
T73="bcf861ca2be410a3c7ceaac2881b20b789cd4dea"
H76="ad13f30a6309f251e7860fe32986e226886912d9"
M76="3221efbefd8a390fe684728f71eaa3a69e8dd818"
G6=".github/workflows/ftsjm-sj8b-g6.yml"
GENERAL=".github/workflows/ci.yml"
PINS=[
 (48630495532,149452788218,"push",H73,16449668173,1773898,"3d17d742f698c3568ba35bb7f538899848c8a69ba35fb01ddb4a2a74ba762d97"),
 (48630508943,149452832988,"pull_request","4853cdcbd936636493e555892577dab61c9ff80f",16451792397,1774373,"24556114b37961ee8e8870510a63dc2f4c620f54dbc9413c0d2ad9d2858dc9f7"),
]
BASELINES=[
 (48650389390,"push",H76,{"lean":149523893311,"browser":149523893981,"worlds":149523893977}),
 (48650418214,"pull_request",M76,{"lean":149524001665,"browser":149524002256,"worlds":149524002620}),
]
CSV_SHA="0639f98321b8ee4aef7109b4b283b26e78cb358c90b04e8321358a7a12728e86"
AUDIT_SHA="1de74e249ddfd542a4e9c633f7eed0b63ad3036cb56bad8f94be13e7b6243a9e"
def require(ok,label):
    if not ok: raise ValueError(label)
def digest(b): return hashlib.sha256(b).hexdigest()
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
OPENER=urllib.request.build_opener(NoRedirect())
def api_req(path):
    require(path.startswith("/actions/"),"fixed Actions API path")
    token=os.environ.get("CI1_READ_TOKEN")
    require(bool(token),"missing read-only token")
    return urllib.request.Request(ROOT+path,headers={"Authorization":"Bearer "+token,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"ftsjm-ci1-shadow"})
def get_json(path):
    with OPENER.open(api_req(path),timeout=60) as r: raw=r.read(8*1024*1024+1)
    require(len(raw)<=8*1024*1024,"metadata exceeds bound")
    return json.loads(raw)
def archive(aid,size):
    # Do not forward GitHub's read token to a storage redirect.
    try:
        with OPENER.open(api_req("/actions/artifacts/%d/zip"%aid),timeout=60) as r:
            raw=r.read(size+1)
    except urllib.error.HTTPError as e:
        require(e.code in (301,302,303,307,308),"artifact redirect unavailable")
        dest=e.headers.get("Location","")
        require(urllib.parse.urlsplit(dest).scheme=="https","non-HTTPS artifact redirect")
        with urllib.request.urlopen(urllib.request.Request(dest,headers={"User-Agent":"ftsjm-ci1-shadow"}),timeout=90) as r:
            raw=r.read(size+1)
    require(len(raw)==size,"archive byte length")
    return raw
def run_and_jobs(run_id,event,head,tested,path,expected):
    run=get_json("/actions/runs/%d"%run_id)
    require(run.get("id")==run_id and run.get("repository",{}).get("id")==RID,"run/repository")
    require(run.get("head_sha") in (head,tested) and run.get("event")==event and run.get("path")==path,"run head/event/source")
    require(run.get("run_attempt")==1 and run.get("status")=="completed" and run.get("conclusion")=="success","historical terminal run/attempt")
    jobs=[]; page=1; total=None
    while True:
        r=get_json("/actions/runs/%d/attempts/1/jobs?per_page=100&page=%d"%(run_id,page))
        n=r.get("total_count")
        require(type(n) is int and n>=0 and (total is None or total==n),"job count")
        total=n
        batch=r.get("jobs")
        require(isinstance(batch,list),"job page")
        jobs.extend(batch)
        if len(jobs)==total:break
        require(len(jobs)<total and len(batch)>0 and page<20,"incomplete job pagination")
        page+=1
    require(len(jobs)==len(expected) and len({j["id"] for j in jobs})==len(jobs),"job inventory")
    require({j["name"]:j["id"] for j in jobs}==expected,"unexpected job/check source")
    for j in jobs:
        require(j.get("run_id")==run_id and j.get("head_sha") in (head,tested) and j.get("run_attempt",1)==1,"job identity")
        require(j.get("status")=="completed" and j.get("conclusion")=="success","job not successful")
        steps=j.get("steps")
        require(isinstance(steps,list) and len(steps)>0,"missing actual steps")
        require(all(s.get("status")=="completed" and s.get("conclusion")=="success" for s in steps),"non-success or skipped original step")
    return run,jobs
def time(s):
    return datetime.datetime.fromisoformat(s.replace("Z","+00:00"))
def durations(run,jobs):
    rows=[]
    for j in jobs:
        start,end=time(j["started_at"]),time(j["completed_at"])
        elapsed=(end-start).total_seconds()
        delay=(start-time(run["created_at"])).total_seconds()
        require(elapsed>=0 and delay>=0,"negative elapsed")
        rows.append({"id":j["id"],"name":j["name"],"seconds":elapsed,"runToStartSeconds":delay})
    return rows
def safe_name(n):
    p=pathlib.PurePosixPath(n)
    return bool(n) and not p.is_absolute() and "\\" not in n and "\x00" not in n and ".." not in p.parts and str(p)==n
def verify_raw(raw,sha,tested):
    require(digest(raw)==sha,"archive SHA256")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        info=z.infolist();names=[x.filename for x in info]
        require(len(names)==123 and len(set(names))==len(names),"archive member inventory")
        require(all(safe_name(x.filename) and not x.is_dir() and not stat.S_ISLNK(x.external_attr>>16) for x in info),"unsafe archive member")
        require(sum(x.file_size for x in info)<=64*1024*1024,"archive expansion bound")
        require(z.testzip() is None,"archive CRC")
        manifest={}
        for line in z.read("SHA256SUMS").decode("utf-8","strict").splitlines():
            m=re.fullmatch(r"([a-f0-9]{64})  \./(.+)",line)
            require(bool(m),"manifest row")
            h,n=m.groups()
            require(safe_name(n) and n not in manifest and n!="SHA256SUMS","manifest path/duplicate")
            manifest[n]=h
        require(len(manifest)==122 and set(manifest)==set(names)-{"SHA256SUMS"},"manifest coverage")
        require(all(digest(z.read(n))==h for n,h in manifest.items()),"internal digest")
        require(z.read("tested-commit.txt").decode().strip()==tested,"tested receipt")
        table=z.read("sj7-actual.csv");audit=z.read("sj7-axioms.log")
        require(digest(table)==CSV_SHA and digest(audit)==AUDIT_SHA,"frozen SJ7 result digest")
        require(len(list(csv.reader(table.decode().splitlines())))==741,"oracle row count")
        return {"members":len(names),"internalDigests":len(manifest),"csvSha256":CSV_SHA,"auditSha256":AUDIT_SHA}
def main():
    timing=[]
    for run_id,event,tested,expected in BASELINES:
        run,jobs=run_and_jobs(run_id,event,H76,tested,GENERAL,expected)
        timing.append({"run":run_id,"event":event,"jobs":durations(run,jobs)})
    replays=[]
    for run_id,job_id,event,tested,aid,size,sha in PINS:
        run,jobs=run_and_jobs(run_id,event,H73,tested,G6,{"interchange":job_id})
        require(any(s["name"]=="Re-execute unchanged SJ7 certificate and independent oracle" for s in jobs[0]["steps"]),"original scientific step missing")
        meta=get_json("/actions/artifacts/%d"%aid)
        require(meta.get("id")==aid and meta.get("name")=="ftsjm-sj8b-g6-evidence" and meta.get("size_in_bytes")==size and meta.get("digest")=="sha256:"+sha and meta.get("expired") is False and meta.get("workflow_run",{}).get("id")==run_id,"artifact provider metadata")
        raw=archive(aid,size);details=verify_raw(raw,sha,tested)
        identity={"repository":str(RID),"base":B73,"head":H73,"tested":tested,"tree":T73,"event":event,"policy":"historical-accepted-g6"}
        execution={"run":str(run_id),"job":str(job_id),"attempt":1,"source":G6,"event":event,"tested":tested}
        claim="historical-SJ7-certificate-within-accepted-G6"
        artifacts=[{"path":"github-actions-artifact-%d.zip"%aid,"size":size,"sha256":sha,"verifiedBytes":True}]
        receipt={"id":"sj7","identity":identity,"execution":execution,"claim":claim,"closure":T73,"status":"PASS","exit":0,"artifacts":artifacts}
        observed={**receipt,"verified":True,"executed":True,"semanticComplete":True}
        expected={"verified":True,"identity":identity,"execution":execution,"claim":claim,"closure":T73,"archiveRequired":True,"freshRequired":False,"kind":"science","artifacts":artifacts}
        context={"identity":identity,"claim":claim,"closure":T73,"requiredIds":["sj7"],"expectedSetVerified":True,"expected":{"sj7":expected},"activeDisposition":False}
        replays.append({"required":["sj7"],"receipts":[receipt],"observed":{"sj7":observed},"context":context,"rawArchiveVerification":details,"jobTiming":durations(run,jobs)})
    total=sum(j["seconds"] for r in timing for j in r["jobs"])
    worlds=sum(j["seconds"] for r in timing for j in r["jobs"] if j["name"]=="worlds")
    report={"mode":"HISTORICAL_ADVISORY_REPLAY","sourceTrust":"candidate-shadow; frozen prior run IDs and actual provider observations, not activation authority","timing":timing,"baselineTotalSeconds":total,"worldsSeconds":worlds,"hypotheticalRemovalSeconds":worlds,"realizedSavingsSeconds":0,"replays":replays}
    pathlib.Path(sys.argv[1]).write_text(json.dumps(report,indent=2)+"\n")
    print("CI1_HISTORICAL",json.dumps({"timing":timing,"total":total,"worlds":worlds,"replayArchives":[r["rawArchiveVerification"] for r in replays]}))
if __name__=="__main__":
    try:main()
    except Exception as e:
        # Network errors can contain signed URLs. Do not log raw exception text
        # for urllib errors; the typed failure remains fail closed.
        if isinstance(e,(urllib.error.URLError,urllib.error.HTTPError)):print("CI1_HISTORICAL_BLOCKED network/API error",type(e).__name__,file=sys.stderr)
        else:print("CI1_HISTORICAL_BLOCKED",type(e).__name__,str(e)[:300],file=sys.stderr)
        sys.exit(1)
