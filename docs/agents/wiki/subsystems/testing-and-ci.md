# Testing and CI

As of `feat/theme-package@105bec7` (2026-12-06):

- `e2e/theme.spec.ts` runs 15 Playwright tests: docs page and landing page each in light/dark × flat/contrast, a 390×844 mobile docs snapshot, axe scans on docs in all four theme/chrome combinations, and landing axe in light/dark.
- Snapshots are committed as `*-darwin.png`; CI runs on `macos-latest` so the baseline platform and font rasterisation match.
- `mise run test` = build both chromes (`M2_CHROME`) + Playwright. `mise run check` = `astro check` and exited 0 on 2026-12-06.
- Axe gate: fail on `serious` or `critical`. `label-content-name-mismatch` is disabled because Starlight's own search button trips it; every other serious rule must pass.
- Local servers: `scripts/static-server.ts` serves the two build folders on :4321/:4322. Written because `astro preview` in Astro 7 refuses a second port and reuses a singleton server. `bun run preview:flat` / `preview:contrast` go through `scripts/preview.ts`, which builds only that variant when `docs/dist/<variant>/index.html` is missing (warm runs skip the build); Playwright's webServers use the same entry points, so cold `playwright test` works without a manual build. Invoking `static-server.ts` directly against a missing root exits non-zero naming the exact build command instead of serving 404s.

## Known limitations

- Pagefind search is production-only. Starlight's dev modal says so. `mise run preview` (added 2026-12-06 at `9568098`) builds the flat docs and serves `docs/dist` on :4321 so search can be tested; `/pagefind/pagefind.js` returns 200.
- Visual snapshots are macOS-only on purpose. Regenerate on another platform only after deciding to add that platform's baselines.

## Related

- [Repo and delivery](../decisions/repo-and-delivery.md)
- [Theme package](theme-package.md)
