# Isolated experimental G6 consumer; all source modifications are GPL-3.0-only.
# Nixpkgs b565fcca... packaged the exact v4.6.5 release (PR 472937).
{ nixpkgsPath }:
let
  pkgs = import (builtins.toPath nixpkgsPath) { system = "x86_64-linux"; config = {}; overlays = []; };
  upstream = pkgs.musescore;
in assert upstream.version == "4.6.5";
upstream.overrideAttrs (old: {
  pname = "musescore-ftsjm-sj8b";
  src = pkgs.fetchFromGitHub {
    owner = "musescore";
    repo = "MuseScore";
    rev = "653f38d8ea80ebd2b084c2b5e5521a32b00983c7";
    hash = "sha256-lfgf09gLeoiXc0xsJvvKAnSJUjy/L2Fdis/9SNjb1KM=";
  };
  nativeBuildInputs = (old.nativeBuildInputs or []) ++ [ pkgs.python3 ];
  prePatch = (old.prePatch or "") + ''
    python3 - <<'PY'
import hashlib
from pathlib import Path
pins = {
    "src/importexport/musicxml/internal/musicxml/export/exportmusicxml.cpp": "92c5e7e5b69d1e99e3374fa502819e30162eb6e5",
    "src/engraving/dom/lyrics.h": "7134a2963fce8589ab4cf242a9e2eb15cc521a4e",
    "src/engraving/dom/lyrics.cpp": "6d34d7235ecb94ee78bab1d54f15ddbb5af7b5ae",
    "src/engraving/rw/read460/tread.cpp": "69193daaf801cf565448386fc4e8ae3d8b92764d",
}
for path, expected in pins.items():
    b = Path(path).read_bytes()
    assert hashlib.sha1(b"blob " + str(len(b)).encode() + b"\0" + b).hexdigest() == expected, "wrong upstream blob: " + path
PY
  '';
  patches = (old.patches or []) ++ [ ./restricted-export.patch ];
  patchFlags = [ "-p1" "--fuzz=0" ];
  cmakeFlags = (old.cmakeFlags or []) ++ [
    "-DMUSESCORE_REVISION=653f38d"
    "-DMUE_DOWNLOAD_SOUNDFONT=OFF"
    "-DMUE_INSTALL_SOUNDFONT=OFF"
    "-DMUSE_MODULE_DIAGNOSTICS_CRASHPAD_CLIENT=OFF"
    "-DMUSE_MODULE_VST=OFF"
    "-DMUSE_ENABLE_UNIT_TESTS=OFF"
    "-DMUSE_COMPILE_USE_COMPILER_CACHE=OFF"
  ];
  # Keep the known distributor application/Qt closure instead of guessing
  # unsupported module combinations. No network fetches inside the sandbox.
  doCheck = false;
  enableParallelBuilding = true;
})
