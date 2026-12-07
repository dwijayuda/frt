# FRT Worlds reference art — import and review

This directory is the staging area for the reference-locked asset work from [PR #19](https://github.com/dwijayuda/frt/pull/19). The five approved concept boards are the visual authority, not the later generic sketches. Preserve the original file bytes. The existing research plan is [here](../../research/WORLDS-MINIMUM-ART-KIT.md).

## Status

The raster starter kit was committed in 7088272; all 89 files match the original archive's Git blob inventory. The importer, 24-symbol SVG UI icon sheet and CSS tokens remain available. Fieldwork now has an opt-in illustrated venue preview (Riverside and Hill Campus) using a small subset of prototype crops via Vite asset imports. It is not the final painted map or a sprite atlas. The original diagram remains the default.

Download the exact `frt-reference-art-starter-kit.zip` from the conversation. From the repository root, run:

```powershell
python worlds/scripts/import-reference-art.py "$HOME/Downloads/frt-reference-art-starter-kit.zip"
git add worlds/art/reference-kit
git commit -m "art: archive approved reference boards and prototype crops"
git push
```

For verification only add `--verify-only`. The importer checks the exact archive SHA-256, 78 PNG file hashes and dimensions, five reference boards, unique IDs, and expected source members. It refuses to overwrite a different existing directory. It has been tested locally against the real archive (89 files), repeated import, and a corrupted file. It requires Python 3 only. Review rights/provenance before pushing to the public repository; concept images are historical reference material and may contain names unsuitable for production.

Archive SHA-256: `fb1009d6a187cecf329f321c4d3e2b26b17a18d0d65d3d1719bcf1d53d44d998`.

| Imported prototype category | Count |
|---|---:|
| Portraits | 8 |
| Character pose samples | 20 |
| Buildings | 12 |
| Props | 18 |
| Terrain | 14 |
| Expressions | 6 |
| Total | 78 |

Prototype crops are low-resolution examples with possible paper remnants and neighboring fragments. Use only in explicitly marked, opt-in preview; do not promote to production art before review. The portrait IDs are not approved character names.

## New UI source kit

- `ui/icons.svg`: 24 original monochrome line symbols; use with a semantic labeled button. Decorative icon gets aria-hidden; controls have a text label. Check individual icon legibility before production.
- `ui/tokens.css`: scoped prototype CSS for cream/sage layout, panels, timeline and touch controls; not yet wired into app. Existing font dependencies remain. Verify actual contrast, focus and responsive layout before use.

The next art gate is a clean standalone Riverside plate with no characters, text, labels, signs with readable lettering or UI, preserving the approved composition. Keep foreground layers separate and map walking nodes independently. Then create six coherent adults including hijab-wearing characters; test walking and sitting with the existing simulation. Use the same palette, line weight and perspective for Hill Campus and Night Market. Do not generate another composite design board in place of isolated assets.

No changes to Town logic, replay versions, permissions, or model parameters in this change.
