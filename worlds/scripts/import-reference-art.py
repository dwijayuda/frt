#!/usr/bin/env python3
"""Import the reviewed prototype archive; never promote it to runtime art."""
import argparse
import hashlib
import json
import shutil
import stat
import struct
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

EXPECTED = 'fb1009d6a187cecf329f321c4d3e2b26b17a18d0d65d3d1719bcf1d53d44d998'
ROOT = 'frt-reference-art-kit'
REFERENCES = {'riverside.webp', 'hill-campus.webp', 'night-market.webp', 'town-layout.webp', 'town-sidebar.webp'}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def read_kit(archive):
    if sha(archive.read_bytes()) != EXPECTED:
        raise ValueError('Archive SHA-256 differs from the reviewed kit.')
    with zipfile.ZipFile(archive) as z:
        files = {}
        for info in z.infolist():
            p = PurePosixPath(info.filename)
            if (p.is_absolute() or len(p.parts) < 2 or p.parts[0] != ROOT
                    or '..' in p.parts or '\\' in info.filename
                    or ':' in info.filename or stat.S_ISLNK(info.external_attr >> 16)):
                raise ValueError(f'Unsafe archive entry: {info.filename}')
            if info.is_dir():
                continue
            name = PurePosixPath(*p.parts[1:]).as_posix()
            if name in files:
                raise ValueError(f'Duplicate archive entry: {name}')
            files[name] = z.read(info)
    m = json.loads(files['manifest.json'])
    rows = m['assets']
    if m['notProductionReady'] is not True or m['assetCount'] != 78 or len(rows) != 78:
        raise ValueError('Unexpected manifest count or release status.')
    ids, paths = set(), set()
    for a in rows:
        name = a['file']
        if a['id'] in ids or name in paths or not name.startswith('prototype/') or not name.endswith('.png'):
            raise ValueError(f'Invalid or duplicate asset: {name}')
        ids.add(a['id']); paths.add(name)
        data = files[name]
        if sha(data) != a['sha256'] or data[:8] != b'\x89PNG\r\n\x1a\n' or data[12:16] != b'IHDR':
            raise ValueError(f'Hash or PNG signature mismatch: {name}')
        if struct.unpack('>II', data[16:24]) != (a['width'], a['height']):
            raise ValueError(f'Dimension mismatch: {name}')
    if paths != {n for n in files if n.startswith('prototype/') }:
        raise ValueError('Prototype file inventory does not match manifest.')
    if {PurePosixPath(n).name for n in files if n.startswith('references/')} != REFERENCES:
        raise ValueError('Missing or unexpected reference boards.')
    for name in ['README.md', 'prototype-preview.jpg', 'ui/tokens.css', 'source/generated-art-board.png', 'source/generated-layout-board.png']:
        if name not in files:
            raise ValueError(f'Missing kit member: {name}')
    return files

def install(files, dest):
    if dest.exists():
        existing = {p.relative_to(dest).as_posix() for p in dest.rglob('*') if p.is_file()}
        if existing == files.keys() and all((dest / name).read_bytes() == data for name, data in files.items()):
            return 'Already installed; bytes unchanged.'
        raise ValueError(f'Refusing to overwrite a different existing kit: {dest}')
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix='.art-import-', dir=dest.parent))
    try:
        for name, data in files.items():
            out = tmp / name
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(data)
        tmp.rename(dest)
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)
    return f'Installed {len(files)} files in {dest}'

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive', type=Path)
    p.add_argument('--destination', type=Path, default=Path(__file__).resolve().parents[1] / 'art' / 'reference-kit')
    p.add_argument('--verify-only', action='store_true')
    args = p.parse_args()
    try:
        files = read_kit(args.archive)
        print('Verified archive SHA-256, 78 PNG hashes and dimensions, five reference boards.')
        if not args.verify_only:
            print(install(files, args.destination))
    except (ValueError, OSError, KeyError, TypeError, struct.error, zipfile.BadZipFile) as e:
        p.exit(1, f'Import failed: {e}\n')

if __name__ == '__main__':
    main()
