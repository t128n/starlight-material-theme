# starlight-material-theme

[Material Design 2](https://m2.material.io/) theme for [Astro Starlight](https://starlight.astro.build/).

Roboto type ramp, tonal purple, 8dp rhythm and M2 elevation — applied to Starlight's shell without forking its components.

- **Flat or contrast chrome** — white surfaces, or a primary-coloured app bar and sidebar.
- **One seed colour** — pass any hex primary; the palette, dark accent and chrome tones are derived.
- **Light and dark** — M2 dark surfaces (`#121212`), no runtime theme script.
- **Material Symbols** — Starlight's interface icons mapped to the Material icon set; brand marks stay.
- **Starlight intact** — Pagefind search, i18n, routing and plugins keep working.

## Install

```sh
bun add starlight-material-theme
```

```js
// astro.config.mjs
import starlight from '@astrojs/starlight';
import material from 'starlight-material-theme';

export default defineConfig({
  integrations: [
    starlight({
      plugins: [material({ primary: '#6200ee', chrome: 'flat' })],
    }),
  ],
});
```

Add Roboto with Fontsource (optional but recommended):

```css
@import '@fontsource/roboto/400.css';
@import '@fontsource/roboto/500.css';
@import '@fontsource/roboto-mono/400.css';
```

## Repo layout

| Path                                          | What                                   |
| --------------------------------------------- | -------------------------------------- |
| [`packages/starlight-material-theme`](packages/starlight-material-theme) | The plugin, palette derivation and CSS |
| [`docs`](docs)                                | Starlight demo site (flat by default)  |
| [`e2e`](e2e)                                  | Visual snapshots and axe checks        |

## Development

```sh
mise run install   # bun install
mise run dev       # docs demo at localhost:4321
mise run preview   # build flat docs and serve docs/dist at localhost:4321
mise run check     # astro check
mise run test      # build flat + contrast, Playwright snapshots + axe
```

Search is indexed by Pagefind at build time, so it does not work under `astro dev`. Use `mise run preview` when you want to try the search modal locally.

Contrast chrome locally:

```sh
M2_CHROME=contrast mise run dev
```

The original UI prototype lives on the `prototype/m2-ui-variants` branch.
