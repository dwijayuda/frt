"""SJ8b v1 strict transport. CPython JSON parser and serializer are trusted
runtime components; no formal verification of these external components.
All keys are fixed ASCII, so Python key order equals UTF-16 JCS key order.
No JSON numbers are admitted. Decimal Nat/Int strings are exact.
"""
from __future__ import annotations

import json
import os
import re
import resource
import subprocess
import tempfile
from pathlib import Path

SOURCE_COMMIT = "bd60ff777f7da3525cf5405d03c7b4bbb0e05825"
SCHEMA = "FTSJM.SJ7.Profile+Arrangement/v1"
MAX_BYTES = 262144
MAX_DEPTH = 16
MAX_LIST = 256
MAX_NODES = 16384
MAX_STRING_BYTES = 4096
MAX_DIGITS = 128
CERT_HORIZON = 128
CERT_GRID = 128
CERT_LIST = 128
CERT_NODES = 8192
CERT_BITS = 32
CERT_WORK = 16_000_000
ROOT = Path(__file__).resolve().parents[2]

# Independently transcribed closed record schema; actual Lean source field types
# are compared by the test oracle. Prefix * means list; ? means option.
RECORDS = {
    "EventId": "role:R serial:N",
    "Event": "key:EventId start:N stop:N pitch:?P attack:B origin:?EventId carrier:?N",
    "Plan": "role:R choice:N events:*Event",
    "Marker": "key:EventId atTick:N ownerCycle:N closing:B",
    "PhoneWindow": "syllable:N phase:T startMs:N stopMs:N voiced:B",
    "ContourPiece": "startMs:N stopMs:N fromCents:I toCents:I",
    "VocalPayload": (
        "horizon:N sourceVersion:T evidenceVersion:T contextVersion:T syllables:*T "
        "carriers:**EventId alignment:*N phones:*PhoneWindow contour:*ContourPiece "
        "dynamics:N,N pitchAllowance:I,I occupancyBand:I,I occupancyFraction:N,N "
        "resourceCapacity:N resourceInitial:N resourceDeltas:*I resourceTrace:*N"
    ),
    "VocalProjection": "events:*Event clock:*N,N payload:VocalPayload",
    "Demand": "key:EventId amount:N",
    "Resource": "id:N capacities:*N demands:*Demand batches:*N,N",
    "Arrangement": "grid:N horizon:N context:N plans:*Plan markers:*Marker clock:*N,N vocal:VocalPayload",
    "Profile": (
        "grid:N horizon:N context:N evidence:E roles:*R domains:*Plan cycleStart:N "
        "period:N slots0:*N slots1:*N slots:*N pulses:*N,N resources:*Resource "
        "allowedPairs:*N,N markers:*Marker clock:*N,N vocal:VocalProjection "
        "closeMs:N arrivalPitch:I lagLow:I lagHigh:I"
    ),
    "Source": "commit:T schema:T label:T provenanceKind:T producerRevision:T",
    "Envelope": "format:T version:T source:Source profile:Profile arrangement:Arrangement",
}
FIELDS = {k: dict(item.split(":") for item in v.split()) for k, v in RECORDS.items()}
NAT = re.compile(r"(?:0|[1-9][0-9]*)\Z", re.ASCII)
INT = re.compile(r"(?:0|-?[1-9][0-9]*)\Z", re.ASCII)

class TransportError(ValueError):
    """Code is a stage-specific diagnostic; never a scientific result."""
    def __init__(self, code, detail):
        self.code = code
        super().__init__(f"{code}: {detail}")

def fail(code, path):
    raise TransportError(code, path)

def scalar_string(v, path):
    if type(v) is not str:
        fail("Type", path)
    for c in v:
        n = ord(c)
        if 0xD800 <= n <= 0xDFFF or 0xFDD0 <= n <= 0xFDEF or n % 65536 in (65534, 65535):
            fail("CharacterDomain", path)
    if len(v.encode("utf-8")) > MAX_STRING_BYTES:
        fail("ResourceLimit", path)

def scan_depth(text):
    depth = 0
    quoted = False
    escaped = False
    for ch in text:
        if quoted:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                quoted = False
        elif ch == '"':
            quoted = True
        elif ch in "[{":
            depth += 1
            if depth > MAX_DEPTH:
                fail("ResourceLimit", "JSON depth")
        elif ch in "]}":
            depth -= 1
            if depth < 0:
                fail("Syntax", "unbalanced JSON")
    # Full syntax and escape checking is the parser's task.

def unique_members(pairs):
    result = {}
    for key, val in pairs:
        scalar_string(key, "member")
        if key in result:
            fail("DuplicateMember", key)
        result[key] = val
    return result

def no_number(token):
    fail("Type", "JSON numeric/nonfinite token forbidden: " + token[:32])

def parse_transport(data):
    if type(data) is not bytes:
        fail("Type", "bytes required")
    if len(data) > MAX_BYTES:
        fail("ResourceLimit", "input bytes")
    if data.startswith(b"\xef\xbb\xbf"):
        fail("Encoding", "BOM")
    try:
        text = data.decode("utf-8", "strict")
    except UnicodeError as e:
        raise TransportError("Encoding", str(e)) from e
    scan_depth(text)
    try:
        return json.loads(text, object_pairs_hook=unique_members, parse_int=no_number,
                          parse_float=no_number, parse_constant=no_number)
    except json.JSONDecodeError as e:
        raise TransportError("Syntax", str(e)) from e

def validate(value, kind="Envelope", *, cert=False):
    """Returns the unchanged value; validates exact typed shapes and limits."""
    nodes = 0
    def visit(v, t, path, depth):
        nonlocal nodes
        nodes += 1
        if nodes > (CERT_NODES if cert else MAX_NODES) or depth > MAX_DEPTH:
            fail("ExecutionLimit" if cert else "ResourceLimit", path)
        if t.startswith("?"):
            if v is not None:
                visit(v, t[1:], path, depth)
        elif t.startswith("*"):
            if type(v) is not list:
                fail("Type", path)
            if len(v) > (CERT_LIST if cert else MAX_LIST):
                fail("ExecutionLimit" if cert else "ResourceLimit", path)
            for i, item in enumerate(v):
                visit(item, t[1:], f"{path}[{i}]", depth+1)
        elif "," in t:
            if type(v) is not list or len(v) != 2:
                fail("Type", path)
            for i, st in enumerate(t.split(",")):
                visit(v[i], st, f"{path}[{i}]", depth+1)
        elif t in ("N","I","R","P","E"):
            scalar_string(v, path)
            if len(v.lstrip("-")) > MAX_DIGITS:
                fail("ResourceLimit", path)
            if not (INT if t == "I" else NAT).fullmatch(v):
                fail("NumericLexical", path)
            n = int(v)
            if t in ("R","P","E") and n >= {"R":7,"P":5,"E":4}[t]:
                fail("FiniteRange", path)
            if cert and abs(n).bit_length() > CERT_BITS:
                fail("ExecutionLimit", path)
        elif t == "B":
            if type(v) is not bool:
                fail("Type", path)
        elif t == "T":
            scalar_string(v, path)
        else:
            if type(v) is not dict or set(v) != set(FIELDS[t]):
                fail("FieldSet", path)
            for key, subtype in FIELDS[t].items():
                visit(v[key], subtype, path+"."+key, depth+1)
    visit(value, kind, "$", 1)
    if kind == "Envelope":
        if value["format"] != "ftsjm-interchange" or value["version"] != "1":
            fail("Version", "$")
        source = value["source"]
        if (source["commit"] != SOURCE_COMMIT or source["schema"] != SCHEMA
                or not source["label"] or not source["producerRevision"]
                or source["provenanceKind"] not in ("synthetic","declared-unverified","unknown")):
            fail("SourceGrammar", "$.source")
    return value

def encode(value):
    validate(value)
    # This restricted JCS representation has fixed ASCII keys, exact strings,
    # nulls, booleans and arrays only. No numeric binary64 issue.
    data = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",",":"),
                      allow_nan=False).encode("utf-8")
    if len(data) > MAX_BYTES:
        fail("ResourceLimit", "canonical output bytes")
    scan_depth(data.decode("utf-8"))
    return data

def decode(data):
    value = parse_transport(data)
    if encode(value) != data:
        fail("NonCanonical", "input differs from exact canonical re-encoding")
    return value

def certificate_preflight(value):
    validate(value, cert=True)
    p, a = value["profile"], value["arrangement"]
    for x in (p,a):
        if int(x["horizon"]) > CERT_HORIZON or int(x["grid"]) > CERT_GRID:
            fail("ExecutionLimit", "grid/horizon")
    # Conservative work proxy for the actual SJ7 nested scans. Independent
    # subprocess CPU/address-space/wall bounds are the hard resource boundary.
    events = sum(len(pl["events"]) for pl in a["plans"])
    domain_events = sum(len(pl["events"]) for pl in p["domains"])
    if events > 128 or domain_events > 256:
        fail("ExecutionLimit", "event cardinality")
    work = (events + domain_events + 1)**2
    work += sum((len(r["demands"])+1)*(events+1)*
                (int(a["horizon"])+len(r["batches"])+1) for r in p["resources"])
    if work > CERT_WORK:
        fail("ExecutionLimit", "certificate work proxy")
    return value

def _child_limits():
    resource.setrlimit(resource.RLIMIT_CPU, (30, 31))
    resource.setrlimit(resource.RLIMIT_AS, (3*1024**3, 3*1024**3))
    resource.setrlimit(resource.RLIMIT_FSIZE, (4*1024**2, 4*1024**2))

def bridge_environment():
    # Lean v4.36 defaults to 1 GiB of virtual stack per runtime thread.
    # Configure both the Lake wrapper and Lean child before runtime startup.
    # This reduces reservations without enlarging any hard resource limit.
    env = os.environ.copy()
    env["LEAN_NUM_THREADS"] = "1"
    env["LEAN_STACK_SIZE_KB"] = "65536"
    return env

def bridge(value, mode):
    """Internal Linux command boundary. No arbitrary path/executable from input."""
    if mode not in ("roundtrip","certify"):
        fail("ToolFailure", "unknown bridge mode")
    data = encode(value)
    if mode == "certify":
        certificate_preflight(value)
    with tempfile.TemporaryDirectory(prefix="sj8b-") as directory:
        path = Path(directory) / "canonical.json"
        path.write_bytes(data)
        try:
            # File-backed bounded output, so a child cannot grow the parent
            # through unbounded PIPE buffering. RLIMIT_FSIZE applies to both.
            with (Path(directory)/"stdout").open("w+b") as out, (Path(directory)/"stderr").open("w+b") as err:
                proc = subprocess.run(
                    [str(ROOT / ".lake" / "build" / "bin" / "ftsjm_sj8b_bridge"),mode,str(path)],
                    cwd=ROOT, env=bridge_environment(), stdout=out, stderr=err,
                    timeout=45, preexec_fn=_child_limits, check=False,
                )
                out.seek(0)
                err.seek(0)
                stdout = out.read(MAX_BYTES+1025)
                stderr = err.read(3000)
        except subprocess.TimeoutExpired as e:
            raise TransportError("ExecutionLimit", "bridge wall time") from e
        except OSError as e:
            raise TransportError("ToolFailure", str(e)) from e
        if proc.returncode != 0:
            # A nonzero tool result is never a rejected certificate.
            diagnostic = (f"mode={mode} exit={proc.returncode} "
                          f"stderr={stderr.decode('utf-8','replace')[:2000]!r} "
                          f"stdout={stdout.decode('utf-8','replace')[:500]!r}")
            if proc.returncode in (-9, -24, -25) or "failed to create thread" in diagnostic:
                fail("ExecutionLimit", diagnostic)
            fail("ToolFailure", diagnostic)
        if len(stdout) > MAX_BYTES + 1024:
            fail("ExecutionLimit", "bridge output")
        # Internal Lean AST serialization is not the public canonical byte form.
        try:
            output = json.loads(stdout.decode("utf-8","strict"),
                                object_pairs_hook=unique_members, parse_int=no_number,
                                parse_float=no_number, parse_constant=no_number)
        except (UnicodeError, json.JSONDecodeError) as e:
            raise TransportError("ToolFailure", "invalid bridge output") from e
        if mode == "roundtrip":
            if encode(output) != data:
                fail("Correspondence", "typed Lean re-encoding differs")
        else:
            if type(output) is not dict:
                fail("ToolFailure", "certificate shape")
            status = output.get("status")
            if status == "accepted" and set(output) == {"status"}:
                pass
            elif status == "rejected" and set(output) == {"status","clauses"} and type(output["clauses"]) is list and all(type(s) is str for s in output["clauses"]):
                pass
            elif status == "unresolved" and set(output) == {"status","evidence"} and output["evidence"] in ("1","2","3"):
                pass
            else:
                fail("ToolFailure", "certificate shape")
        return output
