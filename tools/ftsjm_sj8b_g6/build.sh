#!/usr/bin/env bash
set -euo pipefail
# One build in each existing push/PR lane. Never install into the host or
# publish a patched binary. Nix sandbox, official signed cache, exact source.
evidence="$(realpath "$1")"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$evidence/g6-build"
out="$evidence/g6-build"
rev=b565fcca325ebb5c8634a7d2bddf6604c3d47bda
nix --version > "$out/nix-version.txt"
uname -a > "$out/host.txt"
df -h "$PWD" /nix > "$out/disk-before.txt"
nix flake prefetch --json "github:NixOS/nixpkgs/$rev" > "$out/nixpkgs-fetch.json"
pkgs="$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); assert d["hash"]=="sha256-NwtrXhYcW8tvZLBgF/XxAB++G4CPI5LwkUGpGRIJoDk=", "nixpkgs NAR hash"; print(d["storePath"])' "$out/nixpkgs-fetch.json")"
test "$(git hash-object "$pkgs/pkgs/by-name/mu/musescore/package.nix")" = 225878b43feaf0d3007edb015cacf3685f887822
cp "$pkgs/pkgs/by-name/mu/musescore/package.nix" "$out/nixpkgs-musescore.nix"
sha256sum "$here/consumer.nix" "$here/restricted-export.patch" > "$out/recipe-sha256.txt"
cp "$here/consumer.nix" "$here/restricted-export.patch" "$out/"
# First actual source build recorded this immutable content hash; enforce
# it now, before evaluating any package. Compare fresh clean lane closures.
nix path-info --json "$pkgs" > "$out/nixpkgs-nar.json"
python3 - "$out/nixpkgs-nar.json" "$pkgs" <<'PY'
import json,sys
d=json.load(open(sys.argv[1]))[sys.argv[2]]
assert d["narHash"]=="sha256-NwtrXhYcW8tvZLBgF/XxAB++G4CPI5LwkUGpGRIJoDk=", "nixpkgs realized NAR hash"
PY
drv="$(nix-instantiate "$here/consumer.nix" --argstr nixpkgsPath "$pkgs")"
printf '%s\n' "$drv" > "$out/derivation.txt"
nix derivation show -r "$drv" > "$out/derivation-closure.json"
# The patched derivation itself is built locally; dependencies may use the
# signed official Nix cache. Do not use an external mutable CI cache.
nix-build "$here/consumer.nix" --argstr nixpkgsPath "$pkgs" \
    --option sandbox true --option require-sigs true \
    --option substituters https://cache.nixos.org --max-jobs 1 --cores 2 \
    --no-out-link 2>&1 | tee "$out/build.log"
result="$(tail -1 "$out/build.log")"
test -x "$result/bin/mscore" && test -x "$result/libexec/mscore"
nix path-info --json -r "$result" > "$out/runtime-closure.json"
nix-store --query --requisites --include-outputs "$drv" > "$out/build-paths.txt"
printf '%s\n' "$result" > "$out/result-path.txt"
python3 - "$result" "$out/executable.json" <<'PY'
import hashlib,json,sys
from pathlib import Path
root=Path(sys.argv[1])
records={}
for rel in ("bin/mscore","libexec/mscore"):
    p=root/rel
    with p.open("rb") as f: digest=hashlib.file_digest(f,"sha256").hexdigest()
    records[rel]={"path":str(p),"sha256":digest,"bytes":p.stat().st_size}
Path(sys.argv[2]).write_text(json.dumps(records,indent=2)+"\n")
PY
df -h "$PWD" /nix > "$out/disk-after.txt"
