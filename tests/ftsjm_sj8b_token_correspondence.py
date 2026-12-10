"""Cross-check the abstract Lean token model against independently parsed
actual XML and the independently checked manifest, not against emitter output
alone. The finite proof admits exactly the accepted source pairs."""
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools/ftsjm_sj8b"))
import reader

def main(root):
    cases=list(map(json.loads,(root/"lean-notation.jsonl").read_text().splitlines()))
    assert {x["name"] for x in cases}=={"p6-c0-00","p6-c0-11","p6-c1-11"} and len(cases)==3
    rows=[]
    for x in cases:
        directory=root/x["name"]
        parsed=reader.read((directory/"score.musicxml").read_bytes())
        manifest=json.loads((directory/"manifest.json").read_bytes())
        independent=parsed["projection"]
        fs=x["fragments"]
        assert len(fs)==len(parsed["fragments"])==len(manifest["fragments"])==50
        for f,g,m in zip(fs,parsed["fragments"],manifest["fragments"]):
            assert f["id"]==g["id"]==m["id"]
            assert f["role"]==m["role"]==str(reader.ROLES.index(g["role"]))
            for key in ("measure","start","stop","pitch"):
                assert f[key]==m[key]==(str(g[key]) if isinstance(g[key],int) else g[key]),(x["name"],key,f,g,m)
            for key in ("source","origin","carrier","attack"):
                assert f[key]==m[key],(key,f,m)
            ties=sorted(k for k,b in (("start",f["tieStart"]),("stop",f["tieStop"])) if b)
            assert ties==g["ties"]==sorted(m["ties"])
            assert f["lyric"]==g["lyric"]
            if m["lyric"] is not None:
                assert f["lyric"]=={k:m["lyric"][k] for k in ("text","extend")}
            rows.append({"fixture":x["name"],"id":f["id"],"status":"exact"})
        for p,(role,q) in zip(x["projection"],independent["roles"]):
            assert p["role"]==str(reader.ROLES.index(role))
            assert [[int(a),int(b),c] for a,b,c in p["attacks"]]==q["attacks"]
            assert [[int(a),int(b)] for a,b in p["silence"]]==q["silence"]
            assert [[word,int(a),int(b)] for word,a,b in p["lyrics"]]==q["lyrics"]
        assert len(x["projection"])==len(independent["roles"])==7
    assert len(rows)==150
    (root/"lean-notation-correspondence.json").write_text(json.dumps(rows,indent=2)+"\n")
    print("SJ8_TOKEN_CORRESPONDENCE",len(rows),"actual XML/manifest fragments, 21 part projections")
if __name__=="__main__":
    main(Path(sys.argv[1]))
