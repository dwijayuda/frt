"""Material isolated clause-omission mutants against actual pristine XML.
Mutants exist only in in-memory test modules; no production edit or bypass.
Require XSD-valid mutations, actual original exact rejection, mutant success
with unchanged projection; avoid redundant-clause artificial kills."""
import json
import shutil
import sys
import tempfile
import types
from pathlib import Path
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools/ftsjm_sj8b"))
import reader
import notation
import schema

def require(ok,detail):
    if not ok:raise AssertionError(detail)

def mutant(module,old,new):
    path=Path(module.__file__)
    text=path.read_text()
    require(text.count(old)==1,("single exact omission",path.name,old))
    m=types.ModuleType(module.__name__+"_isolated_mutant")
    m.__file__=str(path)
    exec(compile(text.replace(old,new),str(path),"exec"),m.__dict__)
    return m

def check_reader(rows,xml,expected,schemas,name,edit,old,new,guard):
    root=ET.fromstring(xml)
    edit(root)
    altered=ET.tostring(root,encoding="utf-8",xml_declaration=True)
    schema.validate_xml(altered,schemas)
    try:reader.read(altered)
    except ValueError as e:require(guard in str(e),(name,str(e),guard))
    else:raise AssertionError("original accepted "+name)
    m=mutant(reader,old,new)
    require(m.read(altered)["projection"]==expected,name+" isolated mutant")
    rows.append({"control":name,"original":"rejected","guard":guard,"mutant":"accepted","XSD":"valid"})

def remove_graphical(root):
    note=next(n for n in root.findall(".//note") if n.find("tie") is not None)
    note.remove(note.find("notations"))

def repeat(root):
    bar=ET.SubElement(root.find("./part/measure"),"barline",{"location":"right"})
    ET.SubElement(bar,"repeat",{"direction":"backward"})

def main(evidence,schemas):
    dest=evidence/"p6-c0-00"
    xml=(dest/"score.musicxml").read_bytes()
    expected=reader.read(xml)["projection"]
    rows=[]
    checks=[
       ("sound-graphical-tie",remove_graphical,"and set(sound)==set(graphical) and","and",
        "tie/tied correspondence"),
       ("voice-scope",lambda r:setattr(r.find("./part/measure/note/voice"),"text","2"),
        'txt(el,"voice",True) in (None,"1") and txt(el,"staff",True) in (None,"1")',
        'txt(el,"staff",True) in (None,"1")',"single voice/staff"),
       ("measure-identity",lambda r:r.find("./part/measure").set("number","3"),
        'measure.get("number")==str(mi+1) and cursor==start','cursor==start',"measure identity"),
       ("lyric-stream",lambda r:r.find(".//lyric").set("number","2"),
        'role=="vocal" and lyric.get("number","1")=="1"','role=="vocal"',"one vocal lyric stream"),
       ("repeat-semantics",repeat,'children(el,{"bar-style"})','children(el,{"bar-style","repeat"})',
        "barline contains unsupported element"),
    ]
    for name,edit,old,new,guard in checks:
        check_reader(rows,xml,expected,schemas,name,edit,old,new,guard)
    # The final complete manifest equality is an independent guard for
    # stored digests, provenance and loss claims, beyond fragment checks.
    m=mutant(notation,
        '    demand(manifest==make_manifest(x,data,xml,manifest["fragments"],result),"Manifest","complete binding/loss ledger")',
        '    # isolated omission: final complete manifest equality')
    with tempfile.TemporaryDirectory(prefix="sj8-omission-") as td:
        bundle=Path(td)/"bundle";shutil.copytree(dest,bundle)
        path=bundle/"manifest.json";original=path.read_bytes()
        for name,edit in [("manifest-digest",lambda v:v.update(xmlSha256="0"*64)),
                          ("manifest-loss",lambda v:v["fields"][0].update(severity="forged-no-loss"))]:
            value=json.loads(original);edit(value);path.write_bytes(notation.canonical(value))
            try:notation.verify_bundle(bundle,schemas)
            except ValueError as e:require("complete binding/loss ledger" in str(e),(name,str(e)))
            else:raise AssertionError("original accepted "+name)
            require(m.verify_bundle(bundle,schemas)==expected,name+" isolated mutant")
            rows.append({"control":name,"original":"rejected","guard":"complete binding/loss ledger",
                         "mutant":"accepted","XSD":"valid"})
            path.write_bytes(original)
    require(len(rows)==7,"control count")
    (evidence/"omission-controls.json").write_text(json.dumps(rows,indent=2)+"\n")
    print("SJ8_OMISSION",len(rows),"controls, six independent single-clause omission mutants")
if __name__=="__main__":main(Path(sys.argv[1]),Path(sys.argv[2]))
