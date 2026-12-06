# Visual language

Rules learned from user review on 2026-12-06. Prototype source: `prototype/m2-ui-variants@d9f2c67`; implementation `feat/theme-package`.

## Layout

- The sidebar is anchored to the viewport left (32px gutter), never to the centred content block. The user rejected two earlier takes as the sidebar "hugging the content".
- Reading column is 720px, centred in the space between rail and TOC; TOC column capped at the rail width (280px).
- Header is a 64px flat app bar with a 1px hairline; no elevation in flat chrome. At `d4d1530` the search field is centred on the viewport (measured centre 720 at 1440w), not in the leftover space after the title.
- Page title to intro gap is 16px at `d4d1530`; earlier the stacked content-panel padding left a 64px hole under the H1.
- Contrast chrome colours the app bar primary-500 and the sidebar primary-700, with white text and a white SL mark.

## Type and surfaces

- Roboto ramp: 34/24/20/16/14, body 16/24, uppercase 14px buttons with 0.89px tracking, 11–12px overlines with 1px tracking.
- Flat surfaces use hairlines; elevation only on hover (1dp → 4dp) and contrast header (4dp).
- Cards: 1px outline, 4px radius, 40px tonal icon circle, elevation on hover.

## Review findings (2026-12-06)

All six issues below were fixed on 2026-12-06 in `feat/theme-package@9568098`, with snapshots refreshed and 15 tests passing. Header centring and H1 spacing were tightened further at `d4d1530`.

- TOC: one continuous 2px rail on the list; only the active item gets an accent segment. Per-link borders read as broken brackets.
- Sidebar: hover is text-only; a solid grey rounded block competed with the active pill.
- Header: search centred between title and actions at desktop widths; left-aligned search left a dead gap.
- Content: no horizontal divider between stacked content panels — it drew a line directly under the H1.
- Code: terminal frames hide the empty window bar with three dots; flat 4dp tonal block. File-title frames keep a flattened title bar.

## Related

- [Theme direction](../decisions/theme-direction.md)
- [Theme package](../subsystems/theme-package.md)
