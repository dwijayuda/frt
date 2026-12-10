"""Bounded certified P6 notation projection; no general score importer.

Authoritative typed bytes remain independent of notation. The XML reader does
not import this emitter. Only exact pinned SJ7 P6 pair digests are admitted.
"""
import copy
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
from functools import lru_cache
from pathlib import Path
import xml.etree.ElementTree as ET
import transport as t
import reader
import schema

ROLES=("vocal","drone","reference","interlock0","interlock1","internal","closing")
SPELLINGS=(("C","0","4"),("D","-0.3","4"),("E","0.3","4"),("G","-0.1","4"),("A","0.3","4"))
TYPES={1:("16th",False),2:("eighth",False),3:("eighth",True),4:("quarter",False),
       6:("quarter",True),8:("half",False),12:("half",True),16:("whole",False)}
MEASURES=((0,16,4,4),(16,17,1,16))
MAX_MANIFEST=524288

def demand(ok,code,detail):
    if not ok:raise t.TransportError(code,detail)

def canonical(obj):
    return json.dumps(obj,sort_keys=True,ensure_ascii=False,separators=(",",":"),allow_nan=False).encode("utf-8")

def digest(b):
    return hashlib.sha256(b).hexdigest()

def pair_digest(x):
    return digest(canonical({"profile":x["profile"],"arrangement":x["arrangement"]}))

@lru_cache(maxsize=1)
def pinned_domain():
    # Trusted build output only, no fixture registry supplied by callers.
    exe=t.ROOT/".lake/build/bin/ftsjm_sj8b_bridge"
    with tempfile.TemporaryDirectory(prefix="sj8-domain-") as td:
        file=Path(td)/"fixtures.jsonl"
        with file.open("wb") as out:
            p=subprocess.run([str(exe),"fixtures"],stdout=out,stderr=subprocess.DEVNULL,
                             env=t.bridge_environment(),preexec_fn=t._child_limits,timeout=45)
        demand(p.returncode==0 and file.stat().st_size<=1048576,"ToolFailure","pinned fixture registry")
        rows=[json.loads(s) for s in file.read_text().splitlines()]
    expected={"p6-c0-00","p6-c0-11","p6-c1-11"}
    accepted={r["name"]:r for r in rows if r["certificate"]=={"status":"accepted"} and r["name"] in expected}
    demand(set(accepted)==expected,"ToolFailure","exact accepted fixture names")
    return frozenset(pair_digest(r["envelope"]) for r in accepted.values())

def preflight(data):
    x=t.decode(data)
    t.bridge(x,"roundtrip")
    result=t.bridge(x,"certify")
    if result["status"]=="unresolved":
        raise t.TransportError("Unresolved",result["evidence"])
    if result["status"]=="rejected":
        raise t.TransportError("Rejected",",".join(result["clauses"]))
    demand(pair_digest(x) in pinned_domain() and x["source"]["provenanceKind"]=="synthetic",
           "Unsupported","outside exact P6 export domain/provenance")
    a=x["arrangement"]
    demand(a["grid"]=="4" and a["horizon"]=="17" and [p["role"] for p in a["plans"]]==list(map(str,range(7))),
           "Unsupported","grid/horizon/roles")
    return x,result

def event_key(e):
    return (e["key"]["role"],e["key"]["serial"])

def origin_key(e):
    o=e["origin"]
    return None if o is None else (o["role"],o["serial"])

def source_groups(a):
    # Derive exact lyric occurrence membership from source carrier IDs and
    # alignment, not string equality or note count.
    v=a["vocal"]
    by_key={event_key(e):e for e in a["plans"][0]["events"]}
    groups=[[] for _ in v["syllables"]]
    demand(len(v["alignment"])==len(v["carriers"]),"Unsupported","carrier alignment")
    for ids,syllable in zip(v["carriers"],v["alignment"]):
        i=int(syllable)
        demand(i<len(groups),"Unsupported","syllable index")
        for k in ids:
            key=(k["role"],k["serial"])
            demand(key in by_key,"Unsupported","carrier reference")
            groups[i].append(by_key[key])
    mapping={}
    for i,(text,events) in enumerate(zip(v["syllables"],groups)):
        demand(bool(text) and all(not c.isspace() and ord(c)>=32 for c in text)
               and bool(events),"Unsupported","lyric token")
        demand(events[0]["attack"] and all(e["pitch"] is not None for e in events),
               "Unsupported","lyric attack/rest")
        demand(all(a["stop"]==b["start"] for a,b in zip(events,events[1:])),
               "Unsupported","discontiguous lyric")
        for j,e in enumerate(events):
            k=event_key(e)
            demand(k not in mapping,"Unsupported","duplicate lyric membership")
            mapping[k]=(i,text if j==0 else None,j,len(events))
    return mapping

def fragments(a):
    lyrics=source_groups(a)
    rows=[]
    for pl in a["plans"]:
        role=pl["role"]
        es=pl["events"]
        demand(all(e["key"]["role"]==role for e in es),"Unsupported","role reference")
        cursor=0
        for e in es:
            lo,hi=int(e["start"]),int(e["stop"])
            demand(cursor<=lo<hi<=17,"Unsupported","overlap/order/interval")
            cursor=hi
        for mi,(left,right,_,_) in enumerate(MEASURES,1):
            cursor=left;pad=0
            def gaps(stop):
                nonlocal cursor,pad
                while cursor<stop:
                    dur=next(n for n in (16,8,4,2,1) if n<=stop-cursor)
                    rows.append({"id":f"gap-{role}-{mi}-{pad}","role":role,"measure":str(mi),
                                 "start":str(cursor),"stop":str(cursor+dur),"pitch":None,
                                 "source":None,"sourceStart":None,"sourceStop":None,
                                 "origin":None,"carrier":None,"syntheticSplit":False,
                                 "attack":False,"ties":[],"lyric":None})
                    cursor+=dur;pad+=1
            for e in es:
                lo,hi=int(e["start"]),int(e["stop"])
                start,stop=max(lo,left),min(hi,right)
                if start>=stop:continue
                gaps(start)
                pitch=e["pitch"]
                demand(stop-start in TYPES,"Unsupported","fragment notation duration")
                k=event_key(e);origin=origin_key(e)
                split=start!=lo or stop!=hi
                tie=[]
                if pitch is not None:
                    if not e["attack"] or start!=lo:tie.append("stop")
                    future=any(q is not e and q["pitch"]==pitch and
                               origin_key(q)==origin and int(q["start"])==hi and not q["attack"] for q in es)
                    if stop!=hi or future:tie.append("start")
                lyric=None
                if k in lyrics:
                    i,text,j,n=lyrics[k]
                    first=j==0 and start==lo;last=j==n-1 and stop==hi
                    ext=None if first and last else "start" if first else "stop" if last else "continue"
                    lyric={"occurrence":str(i),"text":text if first else None,"extend":ext}
                frag_no=0 if start==lo else 1
                rows.append({"id":f"e-{role}-{k[1]}-{frag_no}","role":role,"measure":str(mi),
                             "start":str(start),"stop":str(stop),"pitch":pitch,
                             "source":e["key"],"sourceStart":e["start"],"sourceStop":e["stop"],
                             "origin":e["origin"],"carrier":e["carrier"],"syntheticSplit":split,
                             "attack":bool(e["attack"] and start==lo),"ties":tie,"lyric":lyric})
                cursor=stop
            gaps(right)
            demand(cursor==right,"Unsupported","measure coverage")
    demand(len({r["id"] for r in rows})==len(rows),"Unsupported","fragment identity")
    return rows

def add(parent,name,value=None,**attrs):
    e=ET.SubElement(parent,name,attrs)
    if value is not None:e.text=value
    return e

def render(a):
    rows=fragments(a)
    root=ET.Element("score-partwise",{"version":"4.0"})
    parts=add(root,"part-list")
    for i,name in enumerate(ROLES):
        add(add(parts,"score-part",id="P"+str(i)),"part-name",name)
    for i,role in enumerate(ROLES):
        part=add(root,"part",id="P"+str(i))
        for mi,(_,_,beats,beat_type) in enumerate(MEASURES,1):
            measure=add(part,"measure",number=str(mi))
            at=add(measure,"attributes")
            add(at,"divisions","4")
            time=add(at,"time");add(time,"beats",str(beats));add(time,"beat-type",str(beat_type))
            for r in rows:
                if r["role"]!=str(i) or r["measure"]!=str(mi):continue
                n=add(measure,"note",id=r["id"])
                if r["pitch"] is None:add(n,"rest")
                else:
                    p=add(n,"pitch");step,alter,octave=SPELLINGS[int(r["pitch"])]
                    add(p,"step",step);add(p,"alter",alter);add(p,"octave",octave)
                dur=int(r["stop"])-int(r["start"])
                add(n,"duration",str(dur))
                for tie in r["ties"]:add(n,"tie",type=tie)
                add(n,"voice","1")
                typ,dot=TYPES[dur];add(n,"type",typ)
                if dot:add(n,"dot")
                if r["ties"]:
                    notations=add(n,"notations")
                    for tie in r["ties"]:add(notations,"tied",type=tie)
                lyric=r["lyric"]
                if lyric is not None:
                    el=add(n,"lyric",number="1")
                    if lyric["text"] is not None:add(el,"text",lyric["text"])
                    if lyric["extend"] is not None:add(el,"extend",type=lyric["extend"])
    raw=ET.tostring(root,encoding="utf-8",xml_declaration=True)
    demand(len(raw)<=reader.MAX_XML,"ResourceLimit","XML output")
    return raw,rows

def expected_projection(a):
    """Independent source-side semantics (not emitter fragment or cursor data).
    Use origin equivalence classes and cell complement for logical attacks and
    silence; source alignment maps occurrence to the min/max occupied cells.
    """
    parts=[]
    for pl in a["plans"]:
        role=ROLES[int(pl["role"])]
        es=pl["events"]
        attacks=[]
        for e in es:
            if e["pitch"] is not None and e["attack"]:
                chain=[q for q in es if q["origin"]==e["key"]]
                attacks.append([int(e["start"]),max(int(q["stop"]) for q in chain),e["pitch"]])
        cells={k for e in es if e["pitch"] is not None for k in range(int(e["start"]),int(e["stop"]))}
        silence=[]
        for k in range(17):
            if k in cells:continue
            if silence and silence[-1][1]==k:silence[-1][1]=k+1
            else:silence.append([k,k+1])
        lyr=[]
        if role=="vocal":
            v=a["vocal"]
            for i,token in enumerate(v["syllables"]):
                keys=[k for j,ids in enumerate(v["carriers"]) if v["alignment"][j]==str(i) for k in ids]
                members=[e for e in es if e["key"] in keys]
                lyr.append([token,min(int(e["start"]) for e in members),max(int(e["stop"]) for e in members)])
        parts.append([role,{"attacks":attacks,"silence":silence,"lyrics":lyr}])
    return {"grid":4,"horizon":17,"measures":[list(x) for x in MEASURES],"roles":parts}

def field_dispositions():
    out=[]
    for record,fields in t.FIELDS.items():
        if record in ("Source","Envelope"):continue
        for name in fields:
            projected=(record,name) in {
                ("Event","start"),("Event","stop"),("Event","pitch"),("Event","attack"),
                ("Plan","role"),("EventId","role"),("Arrangement","grid"),("Arrangement","horizon"),
                ("VocalPayload","syllables"),("VocalPayload","carriers"),("VocalPayload","alignment")}
            sidecar=(record,name) in {("Event","key"),("Event","origin"),("Event","carrier"),
                ("EventId","serial"),("Marker","key"),("Marker","atTick"),("Marker","ownerCycle"),
                ("Marker","closing"),("Arrangement","markers")}
            mode="partial-notation" if projected else "manifest-binding" if sidecar else "canonical-only"
            reason={"partial-notation":"logical notation projection quotients raw segments/identity",
                    "manifest-binding":"paired source/fragment binding, not derivative XML identity",
                    "canonical-only":"not inferred or certified from notation"}[mode]
            out.append({"record":record,"field":name,"canonical":"exact","notation":mode,
                        "severity":"declared-information-loss","reason":reason})
    return out

def make_manifest(x,data,xml,rows,result):
    return {"format":"ftsjm-notation-manifest","version":"1","mapping":"p6-partwise-v1",
            "source":x["source"],"canonicalSha256":digest(data),"xmlSha256":digest(xml),
            "pairSha256":pair_digest(x),"certificate":result,
            "parts":[{"id":"P"+str(i),"role":str(i),"name":name} for i,name in enumerate(ROLES)],
            "measures":[list(map(str,m)) for m in MEASURES],
            "pitchMap":[{"pitch":str(i),"step":s,"alter":a,"octave":o} for i,(s,a,o) in enumerate(SPELLINGS)],
            "fragments":rows,"markers":x["arrangement"]["markers"],"fields":field_dispositions(),
            "tools":{"standard":"MusicXML 4.0","schemaCommit":schema.COMMIT,"sourceSchema":t.SCHEMA}}

def verify_fragments(a,rows,parsed):
    # Reconstruct each source occurrence via its interval intersection with
    # the declared measure partition. Compare independently parsed XML rows.
    by_id={r["id"]:r for r in rows}
    demand(len(by_id)==len(rows)==len(parsed),"Manifest","fragment cardinality")
    seen=set()
    covers={}
    for f in parsed:
        fid=f["id"]
        demand(fid in by_id and fid not in seen,"Manifest","fragment id");seen.add(fid)
        r=by_id[fid]
        role=str(ROLES.index(f["role"]))
        start,stop=f["start"],f["stop"]
        demand((r["role"],r["measure"],r["start"],r["stop"],r["pitch"],sorted(r["ties"]))==
               (role,str(f["measure"]),str(start),str(stop),f["pitch"],f["ties"]),"Manifest","XML fragment fields")
        raw_lyric=None if r["lyric"] is None else {"text":r["lyric"]["text"],"extend":r["lyric"]["extend"]}
        demand(raw_lyric==f["lyric"],"Manifest","actual pristine lyric text/extension mapping")
        events=a["plans"][int(role)]["events"]
        matches=[e for e in events if int(e["start"])<=start<stop<=int(e["stop"])]
        if not matches:
            demand(r["source"] is None and r["pitch"] is None and
                   all(stop<=int(e["start"]) or start>=int(e["stop"]) for e in events),
                   "Manifest","orphan/overlapping pad")
            demand(r["sourceStart"] is None and r["sourceStop"] is None and r["origin"] is None and
                   r["carrier"] is None and not r["attack"] and not r["syntheticSplit"] and r["lyric"] is None,
                   "Manifest","pad metadata")
        else:
            demand(len(matches)==1,"Manifest","ambiguous source")
            e=matches[0];k=event_key(e)
            left,right=MEASURES[f["measure"]-1][:2]
            demand((start,stop)==(max(left,int(e["start"])),min(right,int(e["stop"]))),
                   "Manifest","source intersection")
            demand(r["source"]==e["key"] and r["sourceStart"]==e["start"] and r["sourceStop"]==e["stop"]
                   and r["origin"]==e["origin"] and r["carrier"]==e["carrier"] and r["pitch"]==e["pitch"]
                   and r["attack"]==(e["attack"] and start==int(e["start"]))
                   and r["syntheticSplit"]==((str(start),str(stop))!=(e["start"],e["stop"])),
                   "Manifest","source fields")
            demand(fid==f"e-{role}-{k[1]}-{int(start!=int(e['start']))}","Manifest","generated source id")
            covers.setdefault(k,[]).append((start,stop))
    for pl in a["plans"]:
        for e in pl["events"]:
            intervals=sorted(covers.get(event_key(e),[]))
            demand(bool(intervals) and intervals[0][0]==int(e["start"]) and intervals[-1][1]==int(e["stop"])
                   and all(x[1]==y[0] for x,y in zip(intervals,intervals[1:])),
                   "Manifest","source disjoint interval cover")
    # Exact mapped lyric occurrence/extend and padding convention also bound
    # to source. This comparison is supplementary to independent XML semantics.
    demand(rows==fragments(a),"Manifest","complete pristine source mapping")

def verify_bundle(directory,schemas):
    directory=Path(directory)
    paths=[directory/n for n in ("canonical.json","score.musicxml","manifest.json")]
    limits=[t.MAX_BYTES,reader.MAX_XML,MAX_MANIFEST]
    for path,limit in zip(paths,limits):
        demand(path.is_file() and not path.is_symlink() and path.stat().st_size<=limit,"ResourceLimit","bundle files")
    data,xml,raw=[p.read_bytes() for p in paths]
    x,result=preflight(data)
    try:
        manifest_text=raw.decode("utf-8","strict")
        t.scan_depth(manifest_text)
        manifest=json.loads(manifest_text,object_pairs_hook=t.unique_members,
                            parse_int=t.no_number,parse_float=t.no_number,parse_constant=t.no_number)
    except (UnicodeError,json.JSONDecodeError) as e:raise t.TransportError("Manifest",str(e)) from e
    demand(canonical(manifest)==raw,"Manifest","canonical bytes")
    schema.validate_xml(xml,schemas)
    parsed=reader.read(xml)
    demand(parsed["projection"]==expected_projection(x["arrangement"]),"Correspondence","independent projection")
    demand(type(manifest) is dict and "fragments" in manifest,"Manifest","shape")
    verify_fragments(x["arrangement"],manifest["fragments"],parsed["fragments"])
    demand(manifest==make_manifest(x,data,xml,manifest["fragments"],result),"Manifest","complete binding/loss ledger")
    return parsed["projection"]

def export_bundle(data,destination,schemas):
    x,result=preflight(data)
    xml,rows=render(x["arrangement"])
    manifest=canonical(make_manifest(x,data,xml,rows,result))
    demand(len(manifest)<=MAX_MANIFEST,"ResourceLimit","manifest output")
    destination=Path(destination)
    demand(not destination.exists(),"IOFailure","destination exists")
    with tempfile.TemporaryDirectory(prefix=".sj8b-",dir=destination.parent) as directory:
        temp=Path(directory)/"bundle";temp.mkdir()
        (temp/"canonical.json").write_bytes(data)
        (temp/"score.musicxml").write_bytes(xml)
        (temp/"manifest.json").write_bytes(manifest)
        verified=verify_bundle(temp,schemas)
        os.rename(temp,destination)
    return verified
