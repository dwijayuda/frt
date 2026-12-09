# Original archive import audit — PR #45

Starting head: 5f2beeded3b9d1b9b4e4f88c5374fb231403b186. Scope: this directory only; no merge or deployment.

All three original delivery ZIP files passed CRC and all 172 listed SHA-256 entries. The overlapping files agree. Excluding archive-specific START-HERE and SHA256SUMS, the union contains 95 files, 152,922,644 bytes.

| Archive | Bytes | SHA-256 |
|---|---:|---|
| FRT-Voices-in-Relation-MuseScore.zip | 2371340 | 37f6fea646fa9557fd7acd3f4303907f16a81b26e1f4871e1841e37da23dd332 |
| FRT-Voices-in-Relation-Listening.zip | 17550168 | 7028329e619cdc2a2b2b6ae8e347a50b0fe0a0107a091db0e99e484e4afdae6f |
| FRT-Voices-in-Relation-Production-Audio.zip | 130695194 | 9cd93cd3d667042f98801433d764b2ca70843f4239ee23f46b736e2dbff49958 |

All nine MSCZ files and three upstream notices are byte-verified using original Git blob SHA-1. The research Markdown has been restored to the archived bytes (including final newline). Use the archive PDFs rather than the differing standalone PDFs for consistency.

## Storage decision

Proposed: keep 72 non-audio original files (4,378,893 bytes) in ordinary Git; store 23 audio and stem files (148,543,751 bytes) with Git LFS using directory-local attributes. Do not commit redundant ZIP archives or LFS pointers without their objects. Check actual LFS storage/transfer entitlement and final remote object retrieval before accepting. Current connector does not support Git LFS object uploads, and the container cannot resolve github.com; the remaining original assets have not yet been uploaded.

## Owner acceptance

Root LICENSING.md covers software (Apache-2.0) and prose (CC BY 4.0) but does not explicitly settle music or recording rights. Preserve the original DejaVu, Noto Music and TimGM6mb notices. No soundfont or standalone font binaries are included. No assertion is made that the soundfont's GPL terms necessarily govern or permit every downstream recording use. Owner should confirm credits, composition and recording licensing, and rendering rights before public release. Native MuseScore application import/playback and human listening remain unverified. No approval is implied.
