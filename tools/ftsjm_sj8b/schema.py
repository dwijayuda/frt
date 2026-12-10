"""Exact MusicXML 4.0 schema closure. No remote or arbitrary local resolution.
The only dependency is an explicitly recorded runner xmllint/libxml2 tool.
Schema files remain outside the repository and are verified before use.
"""
import hashlib
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
import xml.etree.ElementTree as ET

COMMIT="799e2defb2ece0ae7bafe08dcbcac25b2c631d53"
URL=f"https://raw.githubusercontent.com/w3c-cg/musicxml/{COMMIT}/schema/"
PINS={
    "musicxml.xsd":(379505,"bfe37ed25a9ec00e6f2591d53df260b84efe12aed209ba3ac0a76f9287665a99"),
    "xml.xsd":(5695,"616a3077df5cfc954ac74a75abe9697b95eef7a85dbe09367d995a483e840eb5"),
    "xlink.xsd":(2280,"6e601f8eeb41618b50e4c7f944dff754e57ea43b602755470dda24c9c2f6df92"),
}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def verify_schema(directory):
    directory=Path(directory).resolve()
    expected={"http://www.musicxml.org/xsd/xml.xsd","http://www.musicxml.org/xsd/xlink.xsd"}
    imports=set()
    for name,(size,digest) in PINS.items():
        path=directory/name
        if path.is_symlink() or not path.is_file() or path.stat().st_size!=size:
            raise ValueError("SchemaIdentity: "+name)
        raw=path.read_bytes()
        if sha(raw)!=digest:
            raise ValueError("SchemaIdentity: "+name)
        root=ET.fromstring(raw)
        for child in root:
            if child.tag in ("{http://www.w3.org/2001/XMLSchema}import",
                             "{http://www.w3.org/2001/XMLSchema}include",
                             "{http://www.w3.org/2001/XMLSchema}redefine"):
                imports.add(child.get("schemaLocation"))
    if imports!=expected:
        raise ValueError("SchemaImportClosure: "+repr(imports))
    return directory

def acquire(directory):
    directory=Path(directory)
    directory.mkdir(parents=True,exist_ok=True)
    for name,(size,digest) in PINS.items():
        target=directory/name
        subprocess.run(["curl","--fail","--location","--silent","--show-error",
                        "--proto","=https","--max-time","60","--max-filesize",str(size),
                        URL+name,"-o",str(target)],check=True,timeout=65)
    verify_schema(directory)
    return directory

def validate_xml(raw,directory):
    # A separate strict XML reader performs bounded parsing and DOCTYPE/entity
    # rejection before libxml2 sees any score. Recheck that boundary here too.
    from reader import parse_safe
    parse_safe(raw)
    directory=verify_schema(directory)
    exe=shutil.which("xmllint")
    if not exe:
        raise ValueError("ToolFailure: xmllint unavailable")
    with tempfile.TemporaryDirectory(prefix="sj8-xsd-") as td:
        td=Path(td)
        # Exact allowed imports only. --nonet prevents network fallback.
        cat=ET.Element("catalog",{"xmlns":"urn:oasis:names:tc:entity:xmlns:xml:catalog"})
        for name in ("xml.xsd","xlink.xsd"):
            ET.SubElement(cat,"uri",{"name":"http://www.musicxml.org/xsd/"+name,
                                      "uri":(directory/name).as_uri()})
            ET.SubElement(cat,"system",{"systemId":"http://www.musicxml.org/xsd/"+name,
                                         "uri":(directory/name).as_uri()})
        ET.ElementTree(cat).write(td/"catalog.xml",encoding="utf-8",xml_declaration=True)
        (td/"score.musicxml").write_bytes(raw)
        env=os.environ.copy()
        env["XML_CATALOG_FILES"]=str(td/"catalog.xml")
        env["SGML_CATALOG_FILES"]=""
        proc=subprocess.run([exe,"--nonet","--noout","--schema",str(directory/"musicxml.xsd"),
                             str(td/"score.musicxml")],env=env,capture_output=True,timeout=30)
        if proc.returncode:
            raise ValueError("XSD: "+proc.stderr.decode("utf-8","replace")[:4000])
    return True
