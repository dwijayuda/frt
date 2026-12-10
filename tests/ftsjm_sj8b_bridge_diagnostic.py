"""Diagnose the observed early bounded-child termination without accepting a
different resource policy. All probes keep the current hard CPU/AS/file limits.
The successful unbounded-in-transport fixture emitter is already independently
archived; this diagnostic uses its first exact P6 envelope as input."""
import json
import os
import resource
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "ftsjm_sj8b"))
import transport as t

def probe(name, command, env, expected=None):
    started = time.monotonic()
    try:
        proc = subprocess.run(command, cwd=ROOT, env=env, capture_output=True,
                              timeout=45, preexec_fn=t._child_limits, check=False)
        record = {"name":name,"returncode":proc.returncode,
                  "stderr":proc.stderr.decode("utf-8","replace")[:3000],
                  "stdout_prefix":proc.stdout.decode("utf-8","replace")[:300],
                  "stdout_bytes":len(proc.stdout),
                  "elapsed_ms":round((time.monotonic()-started)*1000),
                  "children_maxrss_kib":resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss}
        if expected is not None and proc.returncode == 0:
            try:
                record["exact_correspondence"] = t.encode(json.loads(proc.stdout)) == expected
            except Exception as e:
                record["correspondence_error"] = str(e)
    except (OSError, subprocess.TimeoutExpired) as e:
        record = {"name":name,"error":str(e)}
    print("SJ8_BRIDGE_DIAGNOSTIC",json.dumps(record,ensure_ascii=False),flush=True)
    return record

def main(directory):
    x=json.loads((directory/"typed-fixtures.jsonl").read_text().splitlines()[0])["envelope"]
    data=t.encode(x)
    rows=[]
    env=os.environ.copy()
    # Lake's environment is trusted runner setup, not user input. Never print
    # the environment or credentials. Resolve the same installed Lean binary.
    direct=subprocess.run(["lake","env","which","lean"],cwd=ROOT,capture_output=True,
                          text=True,check=True,timeout=15).stdout.strip()
    lake_env=subprocess.run(["lake","env","env","-0"],cwd=ROOT,capture_output=True,
                            check=True,timeout=15).stdout
    for item in lake_env.split(b"\0"):
        if b"=" in item:
            key,value=item.split(b"=",1)
            if key in (b"LEAN_PATH",b"LEAN_SRC_PATH",b"LEAN_SYSROOT",b"LD_LIBRARY_PATH",b"PATH"):
                env[key.decode()]=value.decode()
    one_thread=env.copy()
    one_thread["LEAN_NUM_THREADS"]="1"
    with tempfile.TemporaryDirectory(prefix="sj8b-diag-") as td:
        file=Path(td)/"input.json";file.write_bytes(data)
        run=["--run","FTSJM/SJ8/Bridge.lean","roundtrip",str(file)]
        rows.append(probe("lake-version",["lake","env","lean","--version"],env))
        rows.append(probe("direct-version",[direct,"--version"],env))
        rows.append(probe("original",["lake","env","lean",*run],os.environ.copy(),data))
        rows.append(probe("lake-single-thread",["lake","env","lean","-j","1",*run],one_thread,data))
        rows.append(probe("direct-single-thread",[direct,"-j","1",*run],one_thread,data))
        fixed=t.bridge_environment()
        rows.append(probe("bounded-stack-lake",["lake","env","lean","-j","1","-s","65536",*run],fixed,data))
        native=str(ROOT/".lake/build/bin/ftsjm_sj8b_bridge")
        rows.append(probe("bounded-native",[native,"roundtrip",str(file)],fixed,data))
        # The interpreter is retained as a diagnostic, not a required
        # execution implementation. The native executable is the actual
        # transport path; fail closed unless exact correspondence succeeds.
        assert rows[-1].get("returncode")==0 and rows[-1].get("exact_correspondence") is True, rows[-1]
    (directory/"bridge-launch-diagnostic.json").write_text(json.dumps(rows,indent=2)+"\n")
    # Diagnostic evidence alone cannot make the actual required bridge pass.
    # The required transport test executes the same repaired invocation next.

if __name__ == "__main__":
    main(Path(sys.argv[1]))
