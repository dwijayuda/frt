# FRT Worlds visual reference lock

Status: mandatory art direction for the illustrated route. This is not acceptance of the current preview. The user approved these five boards; do not replace them with generic cozy, flat vector, pixel, isometric or dashboard art.

| Canonical reference | Design authority |
|---|---|
| [Riverside](reference-kit/references/riverside.webp) | Rich continuous river landscape, stone bridge, detailed buildings, layered gardens, adults in scene, compact top nav, portrait inspector, timeline |
| [Hill Campus](reference-kit/references/hill-campus.webp) | Distinct map using same composition, character scale, color and panel grammar |
| [Night Market](reference-kit/references/night-market.webp) | Warm dusk lighting and evening social venues, same identity |
| [Town layout](reference-kit/references/town-layout.webp) | Main map, right inspector, event strip, directional perspective and replay panels, compact phone |
| [Town sidebar](reference-kit/references/town-sidebar.webp) | Navigation alternative, map-first screen and resident-first inspector |

The boards are art and layout references, NOT factual simulated histories or approved names. No composite board may serve as the playable map. Do not fake dialogue, minutes, relationships, projects or future outcomes to match the mockups. Keep Home and Online App semantically distinct. Preserve the current town engine, historical replays, audience boundaries and semantic controls.

## Release gates

1. Preserve watercolor/ink line quality, warm ivory panels, subdued sage selection, natural plant colors, elegant serif headings, sans-serif body, delicate borders (no thick shadow-heavy cards), elevated storybook perspective, consistent adult character proportions. Portraits and full-body assets must represent the same identity; hijab variants must preserve coverage and not determine psychological attributes. Review names before production.
2. Desktop first fold: compact branding/navigation and playback, continuous map as focal area, portrait inspector to the right, public timeline beneath. Phone: map and playback above a selected resident card, scrollable events, compact navigation; no forced desktop layout, horizontal page overflow or loss of research/replay access.
3. Map plates must be isolated high-resolution scenery, no baked people, text, UI or labels. Independent actors, labels, props, occluders and paths. The current illustrated venue-grid preview is an intermediate geometry/integration check; it fails the continuous landscape and full-body animation requirements. Do not claim visual fidelity based on this preview.
4. Every visual PR: capture deterministic scene (seed 73, slot 42, resident 0) at 1440x900 and 390x900, record map and changed layout. Compare against relevant board side by side using human review; pixel similarity to AI concept art is not a sufficient metric. CI screenshot artifacts are evidence, not visual approval. Record deviations and reject aesthetic substitutions. Do not make preview the default before maintainer accepts the visual gates.
5. Behavioral gates: 320/390/768/1440 CSS widths without page overflow, mobile controls, keyboard, reduced motion, authorized public/resident/research displays, map switches preserve exported paused replay, existing unit/build/browser/Lean checks. Research controls stay functional; no private cues in public timeline.
6. Next production batch: standalone Riverside landscape with clean independent foreground slices; six coherent full-body adult sprites including hijab-wearing residents; café walking/sitting proof. Then reuse in Hill Campus and Night Market. Review art before adding features or alternative themes.

Current implementation uses existing cropped venue assets and eight placeholder portraits; do not enlarge or duplicate them and call them production art. Timeline only projects current public events; no upcoming fictitious events.

## Development default exception (maintainer request, 2026-12-07)
The maintainer explicitly requested the illustrated town as the default development experience after seeing the old diagram. Default Riverside preview is permitted in this branch; do not label it a final approved production UI. The diagram remains selectable. A standalone 1536×1024 Riverside candidate has been generated and its runtime wiring/geometry committed, but binary transfer requires local import. Full-body artwork, paths, occlusion and human screenshot review remain release gates.
