# M2 Secondary Colour Role

This project does not add an M2 secondary colour role to the palette. The plugin derives primary roles only (`--m2-primary`, `--m2-primary-700`, `--m2-primary-50`, dark accents, on-colours) from the single configurable seed.

## Why this is out of scope

The theme direction is deliberately one-seed: variant A with a configurable primary seed (`docs/agents/wiki/decisions/theme-direction.md`). A secondary role would need an API shape (shorthand vs MUI-shaped `palette.secondary`), a derivation rule for arbitrary seeds, dark-scheme values, and a consuming component — each a design decision, not a mechanical addition. It would also conflict with the recorded aside treatment: note/tip asides use the primary tonal surface (`docs/agents/wiki/audits/2026-12-06-m2-audit.md`), so the natural consumer suggested for secondary is already assigned. Users who need a secondary token today can inject one via the generic `tokens` escape hatch.

On 2026-12-13 the maintainer closed the proposal as `wontfix`.

## Prior requests

- #4: "Add M2 secondary colour role" — closed wontfix 2026-12-13
