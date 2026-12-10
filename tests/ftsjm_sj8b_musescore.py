"""Actual MuseScore import/save/re-export. Preserve raw derivatives and all
failures. Only explicitly allowed layout normalization; no pitch rounding,
lyric loss, untrusted DOCTYPE parsing or status substitution.
"""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools/ftsjm_sj8b"))
import reader
import schema

MUSE_DIGEST="193daa0ea18bcfa90a47145a842275b8069b7b2b8d153e562b15fab5fe50fcaf"
MUSE_VERSION="4.6.5"

def main(evidence,schemas,app):
    app=app.resolve()
    require=app.is_file() and hashlib.file_digest(app.open("rb"),"sha256").hexdigest()==MUSE_DIGEST
    if not require:raise AssertionError("pinned MuseScore AppImage digest")
    home=evidence/"muse-config-temp"
    home.mkdir()
    env=os.environ.copy()
    env.update(HOME=str(home),XDG_CONFIG_HOME=str(home/"config"),XDG_DATA_HOME=str(home/"data"),
               XDG_CACHE_HOME=str(home/"cache"),QT_QPA_PLATFORM="offscreen",APPIMAGE_EXTRACT_AND_RUN="1")
    def run(args,tag):
        result=subprocess.run([str(app),"-platform","offscreen",*args],env=env,cwd=home,capture_output=True,timeout=180)
        (evidence/(tag+".stdout")).write_bytes(result.stdout)
        (evidence/(tag+".stderr")).write_bytes(result.stderr)
        return result
    version=run(["--long-version"],"musescore-version")
    v=(version.stdout+version.stderr).decode("utf-8","replace")
    if version.returncode or MUSE_VERSION not in v:raise AssertionError("actual version: "+v[:2000])
    rows=[]
    # Do not pass untrusted XML or external score to MuseScore. Only our
    # already schema/semantic-verified synthetic pristine files are used.
    for name in ("p6-c0-00","p6-c0-11","p6-c1-11"):
        dest=evidence/name
        original=dest/"score.musicxml"
        native=dest/"musescore-import.mscz";derivative=dest/"musescore-derivative.musicxml"
        row={"fixture":name,"toolVersion":v.strip(),"appImageSha256":MUSE_DIGEST,
             "settings":{"qt":"offscreen-explicit-argument-and-env","display":"isolated-Xvfb-no-TCP","home":"isolated","appimage":"extract-and-run","command":"-o","noForce":True}}
        try:
            first=run(["-o",str(native),str(original)],name+"-import")
            row["importExit"]=first.returncode
            if first.returncode or not native.is_file():raise ValueError("ConsumerFailure: import/save")
            row["nativeSha256"]=hashlib.sha256(native.read_bytes()).hexdigest()
            second=run(["-o",str(derivative),str(native)],name+"-reexport")
            row["exportExit"]=second.returncode
            if second.returncode or not derivative.is_file():raise ValueError("ConsumerFailure: re-export")
            raw=derivative.read_bytes()
            row["derivativeSha256"]=hashlib.sha256(raw).hexdigest()
            expected=reader.read(original.read_bytes())["projection"]
            actual=reader.read(raw,pristine=False)["projection"]
            schema.validate_xml(raw,schemas)
            (dest/"musescore-projection.json").write_text(json.dumps(actual,indent=2,ensure_ascii=False)+"\n")
            row["semanticEqual"]=actual==expected
            if not row["semanticEqual"]:raise ValueError("ConsumerMismatch: independent projection")
            row["status"]="exact"
        except (OSError,ValueError,subprocess.TimeoutExpired) as e:
            row["status"]="failed";row["diagnostic"]=str(e)
        rows.append(row)
        print("SJ8_MUSESCORE",json.dumps(row,ensure_ascii=False),flush=True)
    (evidence/"musescore-comparison.json").write_text(json.dumps(rows,indent=2,ensure_ascii=False)+"\n")
    # Keep raw evidence, fail closed. No acceptance from process exit alone.
    if not all(row["status"]=="exact" for row in rows):raise AssertionError("actual consumer compatibility incomplete")

if __name__=="__main__":
    main(Path(sys.argv[1]).resolve(),Path(sys.argv[2]).resolve(),Path(sys.argv[3]))
