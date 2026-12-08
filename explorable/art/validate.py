"""E0 structural asset check (no browser or formal model claims)."""
import hashlib, json, pathlib, re, xml.etree.ElementTree as ET
from collections import Counter
from html.parser import HTMLParser

root = pathlib.Path(__file__).resolve().parent
m = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
expected = Counter({"character":24,"prop":10,"icon":7,"scene":5})
assert Counter(a["kind"] for a in m["assets"]) == expected
paths = [a["path"] for a in m["assets"]]
assert len(paths) == len(set(paths)) == 46
assert set(paths) == {p.relative_to(root).as_posix() for p in root.rglob("*.svg")}
assert {f"characters/{c}-{e}.svg" for c in m["characterIds"] for e in m["expressions"]} == {p for p in paths if p.startswith("characters/")}
ns = "{http://www.w3.org/2000/svg}"
for a in m["assets"]:
    p = root / a["path"]
    assert p.is_file() and p.resolve().is_relative_to(root)
    raw = p.read_text(encoding="utf-8")
    assert not re.search(r"<!DOCTYPE|<!ENTITY",raw,re.I)
    tree = ET.fromstring(raw)
    assert tree.tag == ns+"svg" and tree.attrib["viewBox"] == a["viewBox"]
    assert len(tree.attrib["viewBox"].split()) == 4
    assert all(float(x)>0 for x in tree.attrib["viewBox"].split()[2:])
    assert tree.find(ns+"title").text == a["title"]
    assert a["license"]=="Apache-2.0"
    for node in tree.iter():
        assert node.tag in {ns+x for x in ("svg","title","g","path","circle","ellipse","rect","text")}
        assert not any(k.lower().startswith("on") or k.endswith("href") or "url(" in v or "javascript:" in v.lower() for k,v in node.attrib.items())
class Preview(HTMLParser):
    def __init__(self):
        super().__init__(); self.images=[]
    def handle_starttag(self, tag, attrs):
        d=dict(attrs)
        assert tag not in ("script","iframe","object","embed","audio","video")
        assert not any(k.startswith("on") for k in d)
        if tag=="img":
            assert d.get("alt") and d["src"] in paths
            self.images.append(d["src"])
        if tag=="link": raise AssertionError("Unexpected external stylesheet or font")
p=Preview(); html=(root/"preview.html").read_text(encoding="utf-8");p.feed(html)
assert set(p.images)==set(paths)
font=m["font"]
def git_blob(path):
    b=path.read_bytes()
    return hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest()
assert (root/font["path"]).stat().st_size==font["bytes"]
assert git_blob(root/font["path"])==font["gitBlob"]
assert git_blob(root/font["notice"])==font["noticeGitBlob"]
assert font["license"]=="OFL-1.1"
for ref in re.findall(r"url\(['\"]?([^'\")]+)",html): assert ref in paths or ref==font['path']
print(json.dumps({"svg":len(paths),"kinds":dict(expected),"html_images":len(p.images),"svg_bytes":sum((root/x).stat().st_size for x in paths)},indent=2))
