# Theme direction

On 2026-12-06 the user approved **variant A** of the UI prototype for the Material 2 Starlight theme: flat surfaces, tokens only, sidebar pinned to the viewport left, centred reading column, scroll-spy TOC. Variants B (elevated app shell) and C (expressive landing) were rejected. Prototype preserved on branch `prototype/m2-ui-variants` at `d9f2c67`.

On 2026-12-06 the user also requested a high-contrast chrome variant (primary app bar + sidebar). Both were implemented; **flat stays the default**.

Decisions confirmed on 2026-12-06 before implementation:

- One bun workspace: publishable `packages/starlight-material-theme` plus a `docs/` demo site.
- `chrome: 'flat' | 'contrast'`, default `'flat'`.
- `primary` seed colour with the Material baseline purple `#6200ee` as default; palette derived from it.
- Quality gates from the first commit: visual snapshots, axe, typecheck, build.
- Toolchain: bun via mise, with mise tasks wrapping every check.

Implementation landed on `feat/theme-package` at `314da6c`, with an accessibility fix at `105bec7`.

## Related

- [Theme package](../subsystems/theme-package.md)
- [Visual language](../practices/visual-language.md)
