# Theme package

As of `feat/theme-package@105bec7` (2026-12-06), the plugin lives in `packages/starlight-material-theme`.

- `index.ts` returns a `StarlightPlugin`. In `config:setup` it appends `styles/tokens` (and `styles/contrast` when `chrome: 'contrast'`) to `customCss`, injects a generated `<style>` via `config.head`, and sets Expressive Code themes `['material-theme', 'material-theme-lighter']`.
- `libs/palette.ts` derives primary 700/50, dark accent, dark accent-high, dark low, and readable on-colours from one hex seed. `onPrimary`/`onDarkAccent` use a WCAG luminance threshold of `0.179`; the earlier `0.45` threshold produced white text on light purple in dark mode (fixed at `105bec7`).
- The generated style uses `:root:root` and `[data-theme='dark']:root` so it beats the fallback `:root` tokens regardless of stylesheet order.
- Theme CSS is deliberately **unlayered** so it wins over Starlight's cascade layers (`starlight.core`, `starlight.components`, …).
- No Starlight component overrides are used. Everything is CSS variables + selectors.

## Selector traps

- Starlight's app bar is `<header class="header">` containing an inner `div.header`; Expressive Code frames also use `.header`. Theme rules must use `header.header` or they restyle code-frame toolbars (bug fixed at `105bec7`).
- Don't repurpose `--sl-color-bg-nav` for the contrast chrome: Expressive Code consumes it, which turned code headers purple. Contrast sets `background-color` on `header.header` and `#starlight__sidebar` directly.
- Expressive Code also uses `.frame.is-terminal` and `.has-title`; terminal headers are hidden at `9568098`, title bars flattened. Keep frame rules scoped so future components don't inherit them.
- Starlight's layout math sizes the TOC column from `--sl-sidebar-width`; cap `.right-sidebar-container` to that width and add left padding to `.main-pane` to keep the rail from hugging content.

## Related

- [Theme direction](../decisions/theme-direction.md)
- [Visual language](../practices/visual-language.md)
