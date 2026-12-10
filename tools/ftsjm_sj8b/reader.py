"""Independent restricted MusicXML reader.

No source envelope, manifest, emitter or source-side projection is used to
recover semantics. Time is exact integer quarter-note subdivisions (4 ticks per
quarter); XML divisions may differ only if every recovered coordinate is exact.
A derivative may change safe layout and IDs, not roles, meter or musical fields.
"""
from fractions import Fraction
import re
import xml.etree.ElementTree as ET

ROLES=("vocal","drone","reference","interlock0","interlock1","internal","closing")
# Independently specified inverse of the accepted five-coordinate table.
PITCHES={("C",Fraction(0),"4"):"0",("D",Fraction(-3,10),"4"):"1",
         ("E",Fraction(3,10),"4"):"2",("G",Fraction(-1,10),"4"):"3",
         ("A",Fraction(3,10),"4"):"4"}
MAX_XML=262144
MAX_NODES=16384
MAX_DEPTH=24
DECIMAL=re.compile(r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)\Z",re.ASCII)
NAT=re.compile(r"[0-9]{1,8}\Z",re.ASCII)

def require(ok,detail):
    if not ok: raise ValueError("XMLSemantic: "+detail)

def parse_safe(data):
    if type(data) is not bytes or len(data)>MAX_XML:
        raise ValueError("ResourceLimit: XML bytes")
    try:
        s=data.decode("utf-8","strict")
    except UnicodeError as e:
        raise ValueError("Encoding: XML UTF-8") from e
    if s.startswith("\ufeff") or "\x00" in s:
        raise ValueError("Encoding: XML BOM/NUL or non-UTF-8 byte encoding")
    # Do not pass declarations to either external parser. In particular,
    # reject DOCTYPE/internal subset/entity declarations even on tiny input.
    if "<!DOCTYPE" in s or "<!ENTITY" in s:
        raise ValueError("Prohibited: XML declaration/entity")
    prolog=re.match(r"<\?xml\s+[^?]*\?>",s)
    body=s[prolog.end():] if prolog else s
    if "<?" in body or (prolog and re.search(r"encoding\s*=\s*['\"](?!UTF-8['\"]|utf-8['\"])",prolog[0])):
        raise ValueError("Prohibited: XML processing instruction/encoding")
    # Pull parser bounds depth before whole-tree traversal.
    parser=ET.XMLPullParser(("start","end"))
    depth=nodes=0
    root=None
    try:
        for offset in range(0,len(s),4096):
            # Parse validated Unicode, never auto-detected raw UTF-16 bytes.
            parser.feed(s[offset:offset+4096])
            for event,element in parser.read_events():
                if event=="start":
                    depth+=1;nodes+=1
                    if root is None:root=element
                    if depth>MAX_DEPTH or nodes>MAX_NODES:
                        raise ValueError("ResourceLimit: XML depth/nodes")
                    if not isinstance(element.tag,str) or "{" in element.tag:
                        raise ValueError("Prohibited: namespaced extension")
                    for key,val in element.attrib.items():
                        if "{" in key or key in ("href","src","source","schemaLocation","noNamespaceSchemaLocation"):
                            raise ValueError("Prohibited: external/extension attribute")
                else:
                    depth-=1
        parser.close()
    except ET.ParseError as e:
        raise ValueError("Syntax: XML "+str(e)) from e
    require(root is not None and depth==0,"document root")
    return root

def one(e,tag,optional=False):
    xs=e.findall(tag)
    require(len(xs)==1 or (optional and not xs),"cardinality "+tag)
    return xs[0] if xs else None

def txt(e,tag,optional=False):
    v=one(e,tag,optional)
    if v is None:return None
    require(not len(v) and v.text is not None,"text "+tag)
    return v.text

def children(e,allowed):
    require(all(x.tag in allowed for x in e),e.tag+" contains unsupported element "+
            repr([x.tag for x in e if x.tag not in allowed]))

def number(s):
    require(isinstance(s,str) and NAT.fullmatch(s) is not None,"bounded nonnegative integer")
    return int(s)

def pitch_code(note):
    p=one(note,"pitch")
    children(p,{"step","alter","octave"})
    a=txt(p,"alter",True) or "0"
    require(len(a)<=24 and DECIMAL.fullmatch(a) is not None,"exact decimal alter")
    key=(txt(p,"step"),Fraction(a),txt(p,"octave"))
    require(key in PITCHES,"unmapped pitch "+str(key))
    return PITCHES[key]

def ties(note):
    sound=[e.get("type") for e in note.findall("tie")]
    graphical=[]
    for n in note.findall("notations"):
        children(n,{"tied"})
        graphical.extend(e.get("type") for e in n.findall("tied"))
    require(len(sound)==len(set(sound)) and len(graphical)==len(set(graphical))
            and set(sound)==set(graphical) and set(sound)<={"start","stop"},"tie/tied correspondence")
    return set(sound)

def read(data,*,pristine=True):
    root=parse_safe(data)
    require(root.tag=="score-partwise" and root.get("version")=="4.0","score format/version")
    children(root,{"work","movement-number","movement-title","identification","defaults","credit","part-list","part"})
    if pristine:
        children(root,{"part-list","part"})
    pl=one(root,"part-list")
    children(pl,{"score-part"})
    identities={}
    for sp in pl:
        children(sp,{"part-name","part-abbreviation","score-instrument","midi-instrument","midi-device","part-name-display","part-abbreviation-display"})
        ident=sp.get("id")
        name=txt(sp,"part-name")
        require(ident and ident not in identities and name in ROLES and name not in identities.values(),"part identity")
        identities[ident]=name
    require(set(identities.values())==set(ROLES),"complete role map")
    parts={}
    note_ids=set()
    fragments=[]
    for part in root.findall("part"):
        ident=part.get("id")
        require(ident in identities,"part reference")
        role=identities[ident]
        require(role not in parts,"duplicate role part")
        if pristine:require(ident=="P"+str(ROLES.index(role)),"pristine part id")
        children(part,{"measure"})
        measures=part.findall("measure")
        require(len(measures)==2,"measure partition")
        divisions=None
        beats=None
        beat_type=None
        cursor=0
        active=None
        logical=[]
        silence=[]
        lyric_active=None
        lyrics=[]
        def close_silence(start,stop):
            if silence and silence[-1][1]==start:
                silence[-1][1]=stop
            else:silence.append([start,stop])
        for mi,measure in enumerate(measures):
            start,end=((0,16),(16,17))[mi]
            require(measure.get("number")==str(mi+1) and cursor==start,"measure identity")
            children(measure,{"attributes","note","print","barline"})
            for el in measure:
                if el.tag=="print":
                    require(not pristine,"pristine layout element")
                    continue
                if el.tag=="barline":
                    # Only a decorative boundary, never repeats/endings.
                    children(el,{"bar-style"})
                    continue
                if el.tag=="attributes":
                    require(cursor==start,"mid-measure attributes")
                    children(el,{"divisions","time","key","clef","staves"})
                    dv=txt(el,"divisions",True)
                    if dv is not None:
                        divisions=number(dv)
                        require(0<divisions<=65536,"divisions")
                        if pristine:require(divisions==4,"pristine divisions")
                    time=one(el,"time",True)
                    if time is not None:
                        children(time,{"beats","beat-type"})
                        beats=number(txt(time,"beats"));beat_type=number(txt(time,"beat-type"))
                    st=txt(el,"staves",True)
                    require(st is None or st=="1","one staff")
                    continue
                require(divisions is not None and (beats,beat_type)==((4,4),(1,16))[mi],"declared meter")
                children(el,{"pitch","rest","duration","tie","voice","type","dot","accidental",
                             "notations","lyric","stem","beam","staff","instrument"})
                require(txt(el,"voice",True) in (None,"1") and txt(el,"staff",True) in (None,"1"),"single voice/staff")
                n=Fraction(number(txt(el,"duration"))*4,divisions)
                require(n.denominator==1 and n>0 and cursor+n<=end,"exact positive duration")
                stop=cursor+int(n)
                rest=one(el,"rest",True) is not None
                require(rest!=(one(el,"pitch",True) is not None),"rest or pitch")
                tie=ties(el)
                lyric=one(el,"lyric",True)
                pitch=None if rest else pitch_code(el)
                fid=el.get("id")
                if pristine:
                    require(fid is not None and fid not in note_ids,"unique fragment id")
                    note_ids.add(fid)
                if rest:
                    require(not tie and lyric is None and active is None and lyric_active is None,"rest interrupts chain")
                    close_silence(cursor,stop)
                else:
                    if "stop" in tie:
                        require(active is not None and active[1]==cursor and active[2]==pitch,"tie predecessor")
                        active[1]=stop
                    else:
                        require(active is None,"missing tie stop")
                        active=[cursor,stop,pitch]
                    if "start" not in tie:
                        logical.append(active)
                        active=None
                    if lyric is not None:
                        require(role=="vocal" and lyric.get("number","1")=="1","one vocal lyric stream")
                        children(lyric,{"text","extend"})
                        text=txt(lyric,"text",True)
                        ext=one(lyric,"extend",True)
                        ext_type=ext.get("type") if ext is not None else None
                        if text is not None:
                            require(text and lyric_active is None and "stop" not in tie
                                    and ext_type in (None,"start"),"lyric anchor")
                            if ext_type=="start":lyric_active=[text,cursor,stop]
                            else:lyrics.append([text,cursor,stop])
                        else:
                            require(lyric_active is not None and lyric_active[2]==cursor and
                                    ext_type in ("continue","stop"),"lyric extension")
                            lyric_active[2]=stop
                            if ext_type=="stop":
                                lyrics.append(lyric_active);lyric_active=None
                    else:
                        require(lyric_active is None,"omitted lyric extension")
                raw_lyric=None
                if lyric is not None:
                    ext=one(lyric,"extend",True)
                    raw_lyric={"text":txt(lyric,"text",True),"extend":ext.get("type") if ext is not None else None}
                fragments.append({"id":fid,"role":role,"measure":mi+1,"start":cursor,"stop":stop,
                                  "pitch":pitch,"ties":sorted(tie),"lyric":raw_lyric})
                cursor=stop
            require(cursor==end and (beats,beat_type)==((4,4),(1,16))[mi],"measure coverage")
        require(active is None and lyric_active is None and cursor==17,"unclosed chain or horizon")
        parts[role]={"attacks":logical,"silence":silence,"lyrics":lyrics}
    require(set(parts)==set(ROLES),"role coverage")
    if pristine:
        require(list(parts)==list(ROLES) and list(identities.values())==list(ROLES),"pristine order")
    return {"projection":{"grid":4,"horizon":17,"measures":[[0,16,4,4],[16,17,1,16]],
                          "roles":[[role,parts[role]] for role in ROLES]},
            "fragments":fragments}
