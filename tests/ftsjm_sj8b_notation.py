"""Actual pristine XSD, independent projection, manifest and consumer evidence.
No compatible derivative inferred from an output file or successful process.
"""
import copy
import json
import os
import re
import subprocess
import sys
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools/ftsjm_sj8b"))
import transport as t
import notation as n
import reader as r
import schema as s

def require(x,label):
    if not x:raise AssertionError(label)

def negative(rows,name,fn,prefix):
    try:fn()
    except (ValueError,t.TransportError) as e:
        require(str(e).startswith(prefix),(name,str(e),prefix))
        rows.append({"control":name,"observed":str(e)})
    else:raise AssertionError("accepted negative "+name)

def change(xml,fn):
    root=ET.fromstring(xml);fn(root)
    return ET.tostring(root,encoding="utf-8",xml_declaration=True)

def main(evidence,schemas):
    fixtures={v["name"]:v for v in map(json.loads,(evidence/"typed-fixtures.jsonl").read_text().splitlines())}
    rows=[]
    bundles={}
    for name in ("p6-c0-00","p6-c0-11","p6-c1-11"):
        x=fixtures[name]["envelope"];data=t.encode(x);dest=evidence/name
        projection=n.export_bundle(data,dest,schemas)
        independently=n.expected_projection(x["arrangement"])
        require(projection==independently,name)
        require(sum(len(p["attacks"]) for _,p in projection["roles"])==22,name+" attacks")
        manifest=json.loads((dest/"manifest.json").read_bytes())
        require(len(manifest["fields"])==79,"loss ledger")
        fs=manifest["fragments"]
        require(sum(int(f["stop"])-int(f["start"]) for f in fs if f["source"] is None)==56,"padding")
        require(sum(f["pitch"] is not None for f in fs)==24,"pitched fragments")
        require(sum(f["attack"] for f in fs)==22,"attacks")
        require(len({(f["source"]["role"],f["source"]["serial"]) for f in fs if f["source"]})==24,"source cover")
        require(projection["roles"][0][1]["lyrics"]==[["ra",0,2],["tri",2,8],["we",10,12],["ning",12,16]],"lyric extents")
        (dest/"independent-projection.json").write_text(json.dumps(projection,ensure_ascii=False,indent=2)+"\n")
        bundles[name]=dest
        rows.append({"control":name,"observed":"schema + independent projection + manifest verified"})
    # The two context witnesses have distinct canonical/pair identity but
    # exactly equal emitted notation and independently read projection.
    a,b=bundles["p6-c0-11"],bundles["p6-c1-11"]
    require((a/"canonical.json").read_bytes()!=(b/"canonical.json").read_bytes(),"canonical collision")
    require((a/"score.musicxml").read_bytes()==(b/"score.musicxml").read_bytes(),"notation context collision")
    x=copy.deepcopy(fixtures["p6-c0-11"]["envelope"]);x["source"]["label"]="different-synthetic-label"
    alt=evidence/"provenance-collision"
    n.export_bundle(t.encode(x),alt,schemas)
    require((alt/"canonical.json").read_bytes()!=(a/"canonical.json").read_bytes() and
            (alt/"score.musicxml").read_bytes()==(a/"score.musicxml").read_bytes(),"provenance collision")
    rows.append({"control":"INT08-context-and-provenance-collision","observed":"distinct source, equal XML and projection"})
    for name,code in [("p6-c0-01","Rejected"),("p6-c0-10","Rejected"),("p6-c1-00","Rejected"),
                      ("unknown","Unresolved"),("conflict","Unresolved"),("refuted","Unresolved"),
                      ("large-adjacent","ExecutionLimit")]:
        data=t.encode(fixtures[name]["envelope"]);dest=evidence/("prohibited-"+name)
        negative(rows,name,lambda data=data,dest=dest:n.export_bundle(data,dest,schemas),code)
        require(not dest.exists(),"partial published bundle")
    x=copy.deepcopy(fixtures["p6-c0-00"]["envelope"]);x["source"]["provenanceKind"]="unknown"
    negative(rows,"accepted-unsupported-provenance",lambda:n.preflight(t.encode(x)),"Unsupported")
    raw=(bundles["p6-c0-00"]/"score.musicxml").read_bytes()
    expected=r.read(raw)["projection"]
    # Each mutation reaches the intended independent layer. XSD-valid
    # semantic changes cannot be treated as equivalent simply by validation.
    def pitch_edit(root):
        root.find("./part/measure/note/pitch/step").text="D"
        root.find("./part/measure/note/pitch/alter").text="-0.3"
    wrong=change(raw,pitch_edit);s.validate_xml(wrong,schemas)
    require(r.read(wrong)["projection"]!=expected,"schema-valid pitch mutation")
    rows.append({"control":"schema-valid-pitch","observed":"semantic mismatch"})
    def duration_edit(root):
        root.find("./part/measure/note/duration").text="1"
    wrong=change(raw,duration_edit);s.validate_xml(wrong,schemas)
    negative(rows,"schema-valid-duration",lambda:r.read(wrong),"XMLSemantic")
    def lyric_edit(root):
        root.find(".//lyric/text").text="wrong"
    wrong=change(raw,lyric_edit);s.validate_xml(wrong,schemas)
    require(r.read(wrong)["projection"]!=expected,"lyric mutation")
    rows.append({"control":"schema-valid-lyric","observed":"semantic mismatch"})
    def tie_edit(root):
        note=next(z for z in root.findall(".//note") if z.find("tie") is not None)
        note.remove(note.find("tie"))
    wrong=change(raw,tie_edit);s.validate_xml(wrong,schemas)
    negative(rows,"tie-mismatch",lambda:r.read(wrong),"XMLSemantic")
    wrong=change(raw,lambda root:root.find(".//part-name").__setattr__("text","reference"))
    s.validate_xml(wrong,schemas)
    negative(rows,"ambiguous-role",lambda:r.read(wrong),"XMLSemantic")
    for name,data,code in [
        ("doctype",b'<!DOCTYPE score-partwise SYSTEM "file:///etc/passwd">'+raw,"Prohibited"),
        ("entity",b'<!DOCTYPE score-partwise [<!ENTITY x SYSTEM "https://example.invalid/x">]>'+raw,"Prohibited"),
        ("oversize",b" "*(r.MAX_XML+1),"ResourceLimit"),
        ("depth",b"<a>"*(r.MAX_DEPTH+1)+b"</a>"*(r.MAX_DEPTH+1),"ResourceLimit"),
        ("utf16-no-bom-entity",('<!DOCTYPE score-partwise [<!ENTITY sample "benign">]><score-partwise version="4.0">&sample;</score-partwise>').encode("utf-16le"),"Encoding"),
        ("compressed",b"PK\x03\x04","Syntax")]:
        negative(rows,name,lambda data=data:r.read(data),code)
    # Parser syntax limits are distinct from admitted P6 musical semantics.
    # Check positive exact boundaries, plus isolated element-node overflow.
    node_xml=b"<r>"+b"<n/>"*(r.MAX_NODES-1)+b"</r>"
    require(len(list(r.parse_safe(node_xml)))==r.MAX_NODES-1,"exact XML nodes")
    rows.append({"control":"xml-nodes-at-limit","observed":"bounded syntax","nodes":r.MAX_NODES})
    negative(rows,"xml-nodes-over-limit",
             lambda:r.parse_safe(b"<r>"+b"<n/>"*r.MAX_NODES+b"</r>"),"ResourceLimit")
    depth_xml=b"<a>"*r.MAX_DEPTH+b"</a>"*r.MAX_DEPTH
    require(r.parse_safe(depth_xml).tag=="a","exact XML depth")
    rows.append({"control":"xml-depth-at-limit","observed":"bounded syntax","depth":r.MAX_DEPTH})
    byte_xml=b"<r>"+b"x"*(r.MAX_XML-7)+b"</r>"
    require(len(byte_xml)==r.MAX_XML and r.parse_safe(byte_xml).tag=="r","exact XML bytes")
    rows.append({"control":"xml-bytes-at-limit","observed":"bounded syntax","bytes":r.MAX_XML})
    # Manifest tampering must fail after schema/semantic validation.
    dest=bundles["p6-c0-00"];path=dest/"manifest.json";pristine=path.read_bytes()
    for name,mutate in [
        ("digest-swap",lambda m:m.update(xmlSha256="0"*64)),
        ("forged-acceptance",lambda m:m.update(certificate={"status":"accepted","fake":True})),
        ("duplicate-fragment",lambda m:m["fragments"].append(m["fragments"][0])),
        ("wrong-owner",lambda m:m["markers"][0].update(ownerCycle="99")),
        ("stale-source",lambda m:m["source"].update(label="other"))]:
        m=json.loads(pristine);mutate(m)
        path.write_bytes(n.canonical(m))
        try:negative(rows,name,lambda:n.verify_bundle(dest,schemas),"Manifest")
        finally:path.write_bytes(pristine)
    # Manifest size and nesting must fail closed before reconstruction.
    for name,invalid in [
        ("manifest-bytes-over-limit",b" "*(n.MAX_MANIFEST+1)),
        ("manifest-depth-over-limit",b"["*(t.MAX_DEPTH+1)+b"]"*(t.MAX_DEPTH+1))]:
        path.write_bytes(invalid)
        try:negative(rows,name,lambda:n.verify_bundle(dest,schemas),"ResourceLimit")
        finally:path.write_bytes(pristine)
    (evidence/"notation-controls.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
    print("SJ8_NOTATION",len(rows),"controls; three accepted variants + provenance collision",flush=True)

if __name__=="__main__":
    main(Path(sys.argv[1]),Path(sys.argv[2]))
