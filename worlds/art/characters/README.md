# Riverside character assets

The first runtime character pair uses the Rina and Tessa designs from the supplied cast and motion sheets. The illustrated appearances bind to resident IDs 0 and 4. The resident names, records, and schedules come from the replay, so older worlds can still display Ada and Dara with these appearances.

The source PNGs are transparent two-by-two cel sheets generated with built-in ImageGen. [The manifest](manifest.json) records the source and runtime hashes, dimensions, frame order and foot anchor. Each portrait is taken from the same cel as the idle sprite. The 96 × 144 cels share a baseline. The renderer switches frames on a walked route and can mirror the profile. The illustrated expressions are part of the design. Public event cues still come from the existing observation projection.

From the repository root, repeat for `rina` and `tessa` in PowerShell on Windows.

```powershell
./worlds/scripts/pack-resident.ps1 -Source worlds/art/characters/source/rina.png -Atlas worlds/art/characters/production/rina-walk.png -Portrait worlds/art/characters/production/rina-portrait.png
```

The script rejects missing or crowded cel margins. The asset test checks the published bytes. Remaining residents use the existing placeholder portraits. Sitting, reading, listening and additional expression cels are outside this pair's delivered poses.

## Generation prompts

Both calls referenced the supplied Character Motion & Emotion Assets and Core Resident Cast Style Sheet.

### Rina

Use case: illustration-story. Asset: an isolated game sprite atlas for the existing FRT Worlds adult resident art direction. The two supplied images are REFERENCE ONLY for ink, watercolor and character identity. Render only the single fictional adult Rina (chestnut wavy low bun, olive sage cardigan, cream trousers and canvas tote) in four animation cels. Four full body painted sprites, left-facing three-quarter side view, in a 2 by 2 regular grid. Top left is relaxed standing idle with both feet grounded. Top right is walking contact with left foot forward. Bottom left is walking pass with feet nearly under hips. Bottom right is walking contact with right foot forward. Each cel complete from hair to shoes with identical proportions, garment, outline scale and a consistently positioned single ground foot baseline in each cell. Art direction is the attached cozy Japanese/Indonesian-inspired hand drawn storybook, delicate dark ink and warm textured watercolor, adults with readable silhouettes at small scale, subtly smiling. The canvas surrounding and between all four sprites must be genuinely transparent with broad clean gutters, no ground shadows or floor, no leaves behind feet, no extra objects. ONLY four isolated figures. No labels, panels, typography, thumbnails, illustrator signature, UI, map, inset images or sheet headings. Render a square atlas. This is source artwork for a real scrolling town game, not a presentation board.

### Tessa

Use case: illustration-story. Output asset: transparent game sprite atlas of Tessa only. Use supplied FRT reference boards only for character identity and watercolor art. Tessa is a fictional adult woman with a rose-pink hijab that covers her hair and neck, smooth folds and trailing under-chin pink fabric, cream long-sleeve shirt under a lavender ankle-length dress, caramel crossbody satchel, and cream low shoes. Four isolated full body cels in an evenly spaced 2×2 grid, each facing RIGHT in the same 3/4 side orientation with her feet visible and her silhouette complete. Top left: standing idle with both feet together. Top right: forward walking stride left foot leading. Bottom left: middle passing pose during walk, knees slightly flexed. Bottom right: walking stride right foot leading. The outfit and facial proportions must stay identical through poses. Adult resident friendly face, tiny clean dark inky contours, soft textured storybook watercolor, matching the attached visual development style. Use actual transparency around every figure, equal margins and generous gutters, no stage or ground, no scenery, no shadows, no text, labels, design notes, compositions or UI. Exactly four reusable sprites filling their cells. Square atlas for a 2D game. Do not render the reference board itself.
