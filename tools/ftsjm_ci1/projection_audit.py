"""CI1 M3 shadow: exact frozen-input projection, never an active exemption.

Demonstrate a strictly closed, separately reviewed additions-only manifest.
This is a proof of projected tree identity, NOT a proof that an arbitrary
full candidate's game behavior is unchanged. Full CI remains required.
No checkout modifications, refs, private data or policy authority.
"""
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile

BASE="ad13f30a6309f251e7860fe32986e226886912d9"
BASE_TREE="e523e326c572ae2286883b7f879ed37a3fae87cf"
PILOT="a0762f4b1d55ae55dc1e652fae1a471842e239e3"
PILOT_PATH="docs/ftsjm/SJ9-SJ10-PRIVATE-PILOT-CHECKPOINT.md"
PILOT_BLOB="fdee371b477fe4758332eb34f035ec4b08faace0"
G6="3e0d4b8d4a2abb86be8152639b8bc75d8e4d68c6"
G6_BASE="66460a9f5dc92e82bfa3d2addcf782a2ecdecba9"
PROBE="ftsjm-workbench/ci1-probe.json"

def require(x,msg):
    if not x: raise ValueError(msg)

def git(*args,env=None,data=None):
    return subprocess.run(["git",*args],input=data,env=env,check=True,
                          stdout=subprocess.PIPE,stderr=subprocess.PIPE).stdout

def sha(s):
    require(isinstance(s,str) and re.fullmatch("[0-9a-f]{40}",s),"invalid git identity")
    return s

def tree_id(ref):
    return sha(git("rev-parse",sha(ref)+"^{tree}").decode().strip())

def inventory(ref):
    raw=git("ls-tree","-r","-z","--full-tree",sha(ref))
    require(raw.endswith(b"\0"),"incomplete inventory")
    result={}
    for row in raw[:-1].split(b"\0"):
        header,name=row.split(b"\t",1)
        mode,kind,blob=header.decode("ascii").split()
        path=name.decode("utf8","strict")
        require(path and path not in result and not path.startswith("/") and
                "\\" not in path and all(p not in ("",".","..") for p in path.split("/")),
                "invalid inventory path")
        result[path]=(mode,kind,sha(blob))
    return result

def inv_hash(inv):
    return hashlib.sha256(json.dumps(sorted(inv.items()),ensure_ascii=False,
        separators=(",",":")).encode()).hexdigest()

def index_env(root):
    return {**os.environ,"GIT_INDEX_FILE":str(pathlib.Path(root)/"index")}

def exact_projection(base,target,allowed):
    """allowed is an exact external review manifest, not a path-prefix guess."""
    require(isinstance(allowed,dict) and allowed,"empty reviewed manifest")
    old,new=inventory(base),inventory(target)
    changed={p:(old.get(p),new.get(p)) for p in old.keys()|new.keys()
             if old.get(p)!=new.get(p)}
    require(set(changed)==set(allowed),"unreviewed change, missing addition or deletion")
    for p,want in allowed.items():
        before,after=changed[p]
        require(before is None and after==want and after[:2]==("100644","blob"),
                "not exact reviewed new regular file")
        require(not any(part.startswith(".") for part in p.split("/")),"hidden path")
    kept={p:v for p,v in new.items() if p not in allowed}
    require(kept==old,"complete retained inventory differs")
    with tempfile.TemporaryDirectory(prefix="ci1-project-") as tmp:
        env=index_env(tmp)
        git("read-tree",tree_id(target),env=env)
        for p in sorted(allowed):
            git("update-index","--force-remove","--",p,env=env)
        projected=sha(git("write-tree",env=env).decode().strip())
    require(projected==tree_id(base),"projected Git tree differs")
    return {"status":"PROJECTED_TREE_EQUAL","base":base,"target":target,
            "baseTree":tree_id(base),"fullTargetTree":tree_id(target),
            "projectedTree":projected,"retainedEntries":len(kept),
            "retainedInventorySha256":inv_hash(kept),
            "exactReviewedAdditions":allowed,"scopeAuthority":"NONE",
            "fullCandidateReadiness":"NOT_ESTABLISHED"}

def trial_tree(base,updates=(),removals=()):
    # Only temporary index + unreachable local Git objects; no commits or refs.
    with tempfile.TemporaryDirectory(prefix="ci1-trial-") as tmp:
        env=index_env(tmp)
        git("read-tree",tree_id(base),env=env)
        for path in removals:
            git("update-index","--force-remove","--",path,env=env)
        for path,mode,blob in updates:
            git("update-index","--add","--cacheinfo",mode+","+blob+","+path,env=env)
        return sha(git("write-tree",env=env).decode().strip())

def check_negative(label,fn):
    try: fn()
    except ValueError as e: return {"id":label,"expected":"REJECT","actual":"REJECT","reason":str(e)}
    raise ValueError("unsafe projection accepted: "+label)

def source_references(base):
    # Inventory explicit source references for further review, not a proof of
    # non-consumption by arbitrary scripts, packages or generated inputs.
    p=subprocess.run(["git","grep","-n","-I","-E",
       "docs/ftsjm|SJ9-SJ10-PRIVATE-PILOT-CHECKPOINT|ftsjm-workbench",
       base,"--","worlds","playground","simulations","tests","FRT",
       ".github/workflows","lakefile.toml","lean-toolchain"],
       stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    require(p.returncode in (0,1),"source reference inventory failed")
    return p.stdout.decode("utf8","strict").splitlines()

def main():
    require(tree_id(BASE)==BASE_TREE,"frozen base tree identity")
    git("merge-base","--is-ancestor",BASE,PILOT)
    pilot=exact_projection(BASE,PILOT,{PILOT_PATH:("100644","blob",PILOT_BLOB)})
    blob=sha(git("hash-object","-w","--stdin",data=b'{"probe":"CI1 public synthetic non-musical data"}\n').decode().strip())
    other=sha(git("hash-object","-w","--stdin",data=b'{"probe":"changed"}\n').decode().strip())
    allowed={PROBE:("100644","blob",blob)}
    positive=trial_tree(BASE,[(PROBE,"100644",blob)])
    controls=[{"id":"P01","expected":"EQUAL","actual":exact_projection(BASE,positive,allowed)["status"]}]
    controls.extend([
       check_negative("P02-extra-game-file",lambda:exact_projection(BASE,
          trial_tree(BASE,[(PROBE,"100644",blob),("worlds/ci1-probe.json","100644",blob)]),allowed)),
       check_negative("P03-existing-source-replaced",lambda:exact_projection(BASE,
          trial_tree(BASE,[(PROBE,"100644",blob),("lakefile.toml","100644",blob)]),allowed)),
       check_negative("P04-existing-source-deleted",lambda:exact_projection(BASE,
          trial_tree(BASE,[(PROBE,"100644",blob)],["FTSJM.lean"]),allowed)),
       check_negative("P05-executable-mode",lambda:exact_projection(BASE,
          trial_tree(BASE,[(PROBE,"100755",blob)]),allowed)),
       check_negative("P06-symlink-mode",lambda:exact_projection(BASE,
          trial_tree(BASE,[(PROBE,"120000",blob)]),allowed)),
       check_negative("P07-changed-reviewed-bytes",lambda:exact_projection(BASE,
          trial_tree(BASE,[(PROBE,"100644",other)]),allowed)),
       check_negative("P08-missing-reviewed-addition",lambda:exact_projection(BASE,BASE,allowed)),
       check_negative("P09-actual-G6-mixed-change",lambda:exact_projection(G6_BASE,G6,allowed)),
       check_negative("P10-actual-policy-amendment",lambda:exact_projection(G6,BASE,allowed)),
       check_negative("P11-current-verifier-change",lambda:exact_projection(BASE,
          git("rev-parse","HEAD").decode().strip(),allowed)),
    ])
    report={"schema":"ci1-projection-shadow-1","historicalPilot":pilot,
      "controlledActualGitTreeCases":controls,"sourceReferenceInventory":source_references(BASE),
      "closureBoundary":"Exact projected input tree only. Non-consumption and trust of full-candidate execution not inferred.",
      "prospectiveScope":"Standalone workbench, reviewed additions only; excludes shared code, integration, release and private artifacts.",
      "activeCheckExclusions":[],"accepted":False,"authority":"NONE"}
    pathlib.Path(sys.argv[1]).write_text(json.dumps(report,indent=2)+"\n")
    print("CI1_PROJECTION",json.dumps({"pilot":pilot,"controls":controls,
        "sourceReferenceCount":len(report["sourceReferenceInventory"]),
        "authority":"NONE","activeCheckExclusions":[]}))
if __name__=="__main__":main()
