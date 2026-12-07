# FRT Worlds — reference-locked art starter kit

This package uses the five approved boards as visual references and two newly generated art boards as source. It includes 78 individually cropped prototype PNGs, a JSON manifest, a preview and initial CSS tokens. This is not production-ready art. The generator returned composite boards rather than clean map plates; there are no clean interactive maps or validated animation atlases yet. Crops are low resolution, may contain paper remnants or adjacent illustration fragments, and require manual cleanup/redrawing. The source references include some disallowed names; they are historical visual references only and should not be imported as production text. Candidate character names in file IDs require review.

## Locked direction
- Match the uploaded boards: warm ivory, fine charcoal ink, detailed botanical watercolor, expressive adult miniature characters, elevated three-quarter perspective, rich architecture.
- Preserve the same map composition, not a generic vector village. Keep actual UI text, labels, controls and events in HTML/CSS; no baked UI.
- First production asset: empty Riverside plate, 4096×2560 master, with foreground masks, no humans or text. Then Hill Campus and Night Market plates.
- Generate isolated adult cast with distinct silhouettes including multiple hijab styles; fix a shared foot anchor and scale. Do not infer behavior from clothing. Audit names against maintainer-approved restriction before release.
- Replace the sample crops with consistent high-resolution standalone assets and aligned front/side/back poses. Test walking, seated poses, expressions and occlusion.
- Desktop and mobile share the same assets; mobile gets camera zoom and accessible bottom sheet. Preserve simulation, replay and event audience rules.

## File layout
- references/: five exact supplied concept images.
- source/: generated boards; retain for provenance.
- prototype/: individually cropped source art, not final sprites.
- manifest.json: dimensions, source rectangles, hashes and status.
- ui/tokens.css: preliminary palette and component styling.
- prototype-preview.jpg: contact sheet for review.

Do not publish assets without confirming provenance, rights, naming, art consistency, dimensions, and accessibility. See the existing research PR #19 for integration and performance acceptance gates.
