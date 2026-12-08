# Riverside painted district candidate

The maintainer has requested the illustrated route as the default development experience instead of the diagram. This is an exception to the default-preview gate for the development branch, not final visual approval.

The standalone landscape was generated in the 2026-12-07 conversation against the approved reference direction. The checked-in WebP is 1536 × 1024, 780568 bytes, SHA-256 `936198961f874b36b1e217b14aa65cf1d135b7332634dcf046f4cc9746b271b7`. The plate contains scenery. Actors, names, and interaction markers are rendered separately. Vite includes the binary in browser and standalone builds.

The JSON aligns the label regions to five physical locations. The authored path graph contains plaza, steps, terrace and bridge waypoints. The bridge has a separate foreground mask. Local calibration can override the built-in scene and returns to it on Clear. Online App and Home retain their own contexts. See the [playable review](../../RIVERSIDE-PLAYABLE-REVIEW.md) and [reference lock](../../REFERENCE-LOCK.md).

## Connected Districts plates

These 1536 × 1024 revisions are bundled for the opt-in connected preview. The original Riverside and Hill Campus WebPs are retained as source plates. The built-in ImageGen edit used each original panorama as the edit target, with boards 01–03 as watercolor and circulation references. The prompts specified the switchback west of the Riverside annex stairs, the continuous east bridge landing, the annex–studio walk, and the studio–garden connection in Hill Campus. A second Riverside edit removed the stone bollard across the upper ramp landing so the switchback joins the paved lawn path. The edited scenery was inspected against the original dimensions and encoded as WebP at quality 93.

| Runtime plate | Bytes | SHA-256 |
| --- | ---: | --- |
| `riverside-circulation.webp` | 670042 | `bd567675c57566a956763a42853224460bae755fcffac93b274f93959c6c0420` |
| `hill-campus-circulation.webp` | 781222 | `839daef5c1e2cf52eb1158b61eacffe5e14894aafb87182672b3977ef58be947` |

The connected walking corridors and independent depth clips are authored in `worlds/src/painted-walkways.ts` and `worlds/src/painted-depth.ts`. Neither plate contains simulated figures, events, interface, path markings, or signs added by the game. The resident atlas and portraits come from the repository’s accepted v14 collection. See the [Stage 2 circulation study](../../../../research/WORLDS-STAGE2-CIRCULATION.md) for design decisions and bounds of the accessibility evidence.
