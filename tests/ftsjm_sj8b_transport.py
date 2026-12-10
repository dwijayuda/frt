"""Independent typed-field/source crosswalk and material transport controls."""
import copy
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "ftsjm_sj8b"))
import transport as t

def require(condition, label):
    if not condition:
        raise AssertionError(label)

def lean_type(s):
    s = s.strip()
    if s.startswith("(") and s.endswith(")"):
        return lean_type(s[1:-1])
    if s.startswith("List "):
        return "*" + lean_type(s[5:])
    if s.startswith("Option "):
        return "?" + lean_type(s[7:])
    if " × " in s:
        a,b = s.split(" × ",1)
        return lean_type(a)+","+lean_type(b)
    return {"Role":"R","Pitch":"P","Evidence":"E","Nat":"N","Int":"I",
            "String":"T","Bool":"B"}.get(s,s)

def crosswalk():
    src = (ROOT / "FTSJM/SJ7/Core.lean").read_text()
    count = 0
    for name, fields in t.FIELDS.items():
        if name in ("Source","Envelope"):
            continue
        body = re.search(r"(?m)^structure "+name+r" where\n([\s\S]*?)^  deriving",src)
        require(body is not None, name)
        actual = dict((k,lean_type(v)) for k,v in re.findall(r"(?m)^  (\w+) : ([^\n]+)$",body[1]))
        require(actual == fields, (name,actual,fields))
        count += len(actual)
    require(count == 79, count)
    print("SJ8_SOURCE_FIELDS",count)

def expect_error(label, fn, code, rows):
    try:
        fn()
    except t.TransportError as e:
        require(e.code == code,(label,e.code,code))
        rows.append({"control":label,"observed":e.code})
    else:
        raise AssertionError("accepted negative "+label)

def main(directory):
    crosswalk()
    rows = []
    fixtures = {}
    for line in (directory/"typed-fixtures.jsonl").read_text().splitlines():
        row = json.loads(line)
        name, x = row["name"], row["envelope"]
        require(name not in fixtures,name)
        fixtures[name] = row
        data = t.encode(x)
        require(t.decode(data)==x,name)
        require(t.encode(t.bridge(x,"roundtrip"))==data,name+" lean")
        # Exact result expected from the frozen actual SJ7 function, emitted
        # directly on the original typed pair, not the re-decoded pair.
        if name not in ("large-adjacent","signed"):
            require(t.bridge(x,"certify")==row["certificate"],name+" certificate")
        else:
            expect_error(name+"-execution",lambda:t.certificate_preflight(x),"ExecutionLimit",rows)
        rows.append({"control":"fixture:"+name,"observed":"exact"})
    require(len(fixtures)==16,len(fixtures))
    for ctx in (0,1):
        for i in (0,1):
            for j in (0,1):
                row=fixtures[f"p6-c{ctx}-{i}{j}"]
                wanted = i==j and (ctx==0 or i==1)
                require((row["certificate"]["status"]=="accepted")==wanted,row["name"])
    for name,ev in (("unknown","1"),("conflict","2"),("refuted","3")):
        require(fixtures[name]["certificate"]=={"status":"unresolved","evidence":ev},name)
    require(fixtures["zero-grid"]["certificate"]["status"]=="rejected","zero grid")
    require(fixtures["raw-split"]["certificate"]["status"]=="rejected","raw split")
    x = fixtures["p6-c0-00"]["envelope"]
    good=t.encode(x)
    (directory/"p6-c0-00.canonical.json").write_bytes(good)
    for name in ("p6-c0-11","p6-c1-11"):
        (directory/(name+".canonical.json")).write_bytes(t.encode(fixtures[name]["envelope"]))
    for label,data,code in [
        ("BOM",b"\xef\xbb\xbf"+good,"Encoding"),
        ("invalid-utf8",b"\xff"+good,"Encoding"),
        ("whitespace",b" "+good,"NonCanonical"),
        ("duplicate",b'{"version":"1",'+good[1:],"DuplicateMember"),
        ("escaped-duplicate",b'{"\\u0076ersion":"1",'+good[1:],"DuplicateMember"),
        ("numeric-token",good.replace(b'"grid":"4"',b'"grid":4',1),"Type"),
        ("noncanonical-decimal",good.replace(b'"grid":"4"',b'"grid":"04"',1),"NumericLexical"),
        ("negative-zero",good.replace(b'"lagHigh":"100"',b'"lagHigh":"-0"',1),"NumericLexical"),
        ("exponent",good.replace(b'"grid":"4"',b'"grid":"4e0"',1),"NumericLexical"),
        ("unknown-version",good.replace(b'"version":"1"',b'"version":"2"',1),"Version"),
        ("depth",b"["*(t.MAX_DEPTH+1)+b"]"*(t.MAX_DEPTH+1),"ResourceLimit"),
        ("bytes",b" "*(t.MAX_BYTES+1),"ResourceLimit"),
    ]:
        expect_error(label,lambda data=data:t.decode(data),code,rows)
    # Include literal/escaped noncharacters and lone surrogate in valid field position.
    for label,encoded in [("surrogate",b'"\\ud800"'),("fdd0-escaped",b'"\\ufdd0"'),
                          ("1fffe-escaped",b'"\\ud83f\\udffe"'),("10ffff-escaped",b'"\\udbff\\udfff"'),
                          ("fdd0-literal",('"\ufdd0"').encode()),("1fffe-literal",('"\U0001fffe"').encode())]:
        raw=good.replace(b'"label":"p6-c0-00"',b'"label":'+encoded,1)
        expect_error(label,lambda raw=raw:t.decode(raw),"CharacterDomain",rows)
    for label,edit,code in [
        ("missing",lambda v:v["profile"].pop("grid"),"FieldSet"),
        ("extra",lambda v:v["arrangement"].update(fake=True),"FieldSet"),
        ("role-range",lambda v:v["profile"]["roles"].__setitem__(0,"7"),"FiniteRange"),
        ("pitch-range",lambda v:v["arrangement"]["plans"][0]["events"][0].update(pitch="5"),"FiniteRange"),
        ("evidence-range",lambda v:v["profile"].update(evidence="4"),"FiniteRange"),
        ("bool-not-int",lambda v:v["arrangement"]["plans"][0]["events"][0].update(attack="true"),"Type"),
        ("digit-limit",lambda v:v["profile"].update(context="9"*(t.MAX_DIGITS+1)),"ResourceLimit"),
        ("list-limit",lambda v:v["profile"].update(slots=["0"]*(t.MAX_LIST+1)),"ResourceLimit"),
        ("string-limit",lambda v:v["source"].update(label="a"*(t.MAX_STRING_BYTES+1)),"ResourceLimit"),
    ]:
        bad=copy.deepcopy(x);edit(bad)
        expect_error(label,lambda bad=bad:t.encode(bad),code,rows)
    # Field-level mutation independently visits every record field occurrence
    # category, choosing one representative instance per declared field.
    edits={}
    def change(v, ty):
        if ty.startswith("?"):
            return None if v is not None else {"P":"0","N":"0","EventId":{"role":"0","serial":"0"}}[ty[1:]]
        if ty.startswith("*"):
            return list(reversed(v)) if len(v)>1 and v!=list(reversed(v)) else v+[copy.deepcopy(v[0])] if v else None
        if "," in ty:
            return [change(v[0],ty.split(",")[0]),v[1]]
        if ty in ("N","I"):return str(int(v)+1)
        if ty in ("R","P","E"):return str((int(v)+1)%{"R":7,"P":5,"E":4}[ty])
        if ty=="T":return v+"x"
        if ty=="B":return not v
        return None
    def collect(v,ty,path):
        if ty.startswith("?"):
            if v is not None:collect(v,ty[1:],path)
        elif ty.startswith("*"):
            for i,item in enumerate(v):collect(item,ty[1:],path+[i])
        elif "," in ty:
            for i,st in enumerate(ty.split(",")):collect(v[i],st,path+[i])
        elif ty in t.FIELDS:
            for k,st in t.FIELDS[ty].items():
                if ty not in ("Source","Envelope"):
                    cv=change(v[k],st)
                    if cv is not None or st.startswith("?"):
                        edits.setdefault((ty,k),(path+[k],cv))
                collect(v[k],st,path+[k])
    collect(x,"Envelope",[])
    # Structural mutations are batched in a later proof/negative review; here
    # actual individual codec correspondence is executed for representative
    # scalar/list/option/pair edits, without certifying them as valid scores.
    selected=[("Event","start"),("Event","pitch"),("Event","attack"),("VocalPayload","dynamics"),
              ("VocalPayload","syllables"),("VocalPayload","pitchAllowance"),("Profile","roles"),
              ("Profile","domains"),("Profile","allowedPairs"),("Marker","ownerCycle")]
    for key in selected:
        path,value=edits[key];mut=copy.deepcopy(x);cursor=mut
        for part in path[:-1]:cursor=cursor[part]
        cursor[path[-1]]=value
        require(t.encode(t.bridge(mut,"roundtrip"))==t.encode(mut),key)
        rows.append({"control":"field:"+ ".".join(key),"observed":"exact"})
    # Adjacent integer strings remain distinct; normalization forbidden.
    big=fixtures["large-adjacent"]["envelope"]
    require(big["profile"]["context"]=="9007199254740992" and big["arrangement"]["context"]=="9007199254740993","adjacent")
    uni=fixtures["unicode"]["envelope"]["profile"]["vocal"]["payload"]["syllables"]
    require(uni[:3]==["é","e\u0301","\U00010000"] and uni[0]!=uni[1],"unicode")
    (directory/"transport-controls.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
    print("SJ8_TRANSPORT",len(rows),"controls",len(fixtures),"typed fixtures")

if __name__=="__main__":
    main(Path(sys.argv[1]))
