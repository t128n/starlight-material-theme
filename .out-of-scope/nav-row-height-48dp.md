# Nav Row Height (48dp)

This project does not raise sidebar/TOC row heights to the M2 48dp list-row spec. Current computed heights stand: sidebar 36px, TOC 28px (`packages/starlight-material-theme/styles/tokens.css`, derived from padding + line-height).

## Why this is out of scope

The compact rail density is an approved, deliberate divergence, not an oversight. Earlier sidebar padding (24px/12px gutters, 12px nested indent) was rejected as too much padding; the settled geometry is 16px outer / 8px item with no nested indent (`docs/agents/wiki/practices/visual-language.md`). Raising rows to 48dp would lengthen both rails (+33% sidebar, +71% TOC) and trade viewport density for touch-target size on a primarily pointer-driven desktop navigation. The deviation from M2 is documented in `docs/agents/wiki/audits/2026-12-06-m2-audit.md` under deliberate divergences.

On 2026-12-13 the maintainer closed the proposal as `wontfix`, keeping 36/28px.

## Prior requests

- #3: "Nav row height: M2 48dp vs current 36/28dp" — closed wontfix 2026-12-13
