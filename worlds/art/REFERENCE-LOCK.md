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

Historical preview description: Riverside initially bundled a standalone landscape, moving residents, a bridge foreground mask, and eight reusable appearance designs; Hill Campus initially used cropped venue assets. Stage 1 subsequently installed the 32 coherent resident identities and v14 artwork, and the Stage 2 connected preview now uses two standalone panoramas and independent depth-aware foreground slices. The timeline projects recorded public events. The reference boards and original release gates remain unchanged; the connected preview is not yet visually accepted. See the [playable review](RIVERSIDE-PLAYABLE-REVIEW.md) for the captures and remaining gaps.

## Development default exception (maintainer request, 2026-12-07)
The maintainer requested the illustrated town as the default development experience after seeing the old diagram. Riverside is the playable development checkpoint and the venue diagram remains available at Research Desk. Final visual approval still follows the release gates above.
