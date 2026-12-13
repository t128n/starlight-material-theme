# starlight-material-theme

Material Design 2 theme for [Astro Starlight](https://starlight.astro.build/).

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

## Options

| Option    | Type                  | Default    | Description                                              |
| --------- | --------------------- | ---------- | -------------------------------------------------------- |
| `primary` | hex string            | `#6200ee`  | M2 seed colour; derives accents, tonal surfaces and chrome |
| `chrome`  | `'flat' \| 'contrast'` | `'flat'`  | White surfaces, or primary-coloured app bar and sidebar  |
| `appBar`  | `'centered-search' \| 'centered-logo' \| 'search-right' \| 'two-logos'` | `'centered-search'` | Search centred; logo centred; title left + search right; or title left + different centred logo + search right |
| `centerLogo` | `string \| { src, width?, height? }` | — | Centre asset for `two-logos` (imported image or URL); falls back to site logo |
| `search`  | `'field' \| 'button'` | `'field'` | Search text field, or icon-only button opening the search dialog |

## Fonts

The theme sets Roboto but does not bundle it. Add Fontsource in your project:

```css
@import '@fontsource/roboto/400.css';
@import '@fontsource/roboto/500.css';
@import '@fontsource/roboto-mono/400.css';
```

## Styling hooks

The plugin generates `--sl-color-accent`, `--sl-color-accent-high`, `--sl-color-accent-low`, `--m2-primary`, `--m2-chrome-nav`, `--m2-chrome-sidebar` and `--m2-on-primary` on every page. Override them in your own CSS after Starlight to customise further.

Requires Starlight `>=0.43.0`.
