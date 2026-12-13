import type { StarlightPlugin } from '@astrojs/starlight/types';

import { materialIcons } from './integrations/icons';
import { resolveTheme, themeCss, type MuiThemeInput, type ThemeTokenOverrides } from './libs/theme';

export type { MuiThemeInput, ThemeTokenOverrides } from './libs/theme';

export interface StarlightMaterialThemeOptions {
  /**
   * Material 2 primary colour (hex seed). Derives the tonal palette.
   * Defaults to `#6200ee`. Shorthand for `theme.palette.primary.main`.
   */
  primary?: string;
  /**
   * MUI-shaped theme subset, mapped onto `--m2-*` / `--sl-*` tokens:
   * `palette.primary.{main,light,dark,contrastText}`, `palette.background`,
   * `palette.text`, `palette.divider`, `palette.action.{hover,active}`,
   * `shape.borderRadius`, `typography.{fontFamily,fontSize}`, `shadows[]`.
   * Plain object only — meaning `createTheme({...})` values work, but no
   * `@mui/material` dependency is required or imported. Light scheme only;
   * the dark accent derives from `primary.main` (or `primary.light`).
   */
  theme?: MuiThemeInput;
  /**
   * Raw CSS-variable overrides, emitted after everything the plugin derives.
   * `{ light: { '--sl-color-bg': '…' }, dark: { … } }`. The escape hatch for
   * tokens `theme` does not model.
   */
  tokens?: ThemeTokenOverrides;
  /**
   * Chrome treatment for the app bar and sidebar.
   * - `flat`: white/near-black surfaces, accent stays in links and controls.
   * - `contrast`: primary-coloured app bar and sidebar.
   * @default 'flat'
   */
  chrome?: 'flat' | 'contrast';
  /**
   * App bar layout.
   * - `centered-search`: logo + title left, search centred on the page,
   *   social/theme icons right.
   * - `centered-logo`: title text left, logo icon centred on the page,
   *   search + social/theme icons right. Falls back to `centered-search`
   *   below 64rem so the centred icon cannot collide with the search field.
   * - `search-right`: whole title (logo + text) left, search field in the
   *   right-hand cluster with the social/theme icons.
   * - `two-logos`: whole title left, a different logo (`centerLogo`)
   *   centred on the page, search in the right-hand cluster. Needs the
   *   default Header component (the plugin swaps in its own fork with a
   *   centre slot); below 72rem it falls back to the default layout.
   * @default 'centered-search'
   */
  appBar?: 'centered-search' | 'centered-logo' | 'search-right' | 'two-logos';
  /**
   * Search trigger in the app bar.
   * - `field`: text field with placeholder and shortcut hint.
   * - `button`: icon-only button; clicking opens the same search dialog.
   * @default 'field'
   */
  search?: 'field' | 'button';
  /**
   * Centre logo for `appBar: 'two-logos'` — a different asset from the
   * site logo at the left. An imported image (`{ src, width, height }`)
   * or a URL/path string. Without it, the centre slot reuses the site logo.
   */
  centerLogo?: string | { src: string; width?: number; height?: number };
}

function normalizeCenterLogo(
  input: StarlightMaterialThemeOptions['centerLogo']
): { src: string; width?: number; height?: number } | null {
  if (!input) return null;
  if (typeof input === 'string') return input ? { src: input } : null;
  if (typeof input === 'object' && typeof input.src === 'string' && input.src) {
    return { src: input.src, width: input.width, height: input.height };
  }
  return null;
}

export default function starlightMaterialTheme(
  options: StarlightMaterialThemeOptions = {}
): StarlightPlugin {
  return {
    name: 'starlight-material-theme',
    hooks: {
      'config:setup'({ config, logger, updateConfig, addIntegration }) {
        addIntegration(materialIcons());

        const resolved = resolveTheme({
          primary: options.primary,
          theme: options.theme,
          tokens: options.tokens,
        });
        for (const warning of resolved.warnings) logger.warn(warning);

        const chrome = options.chrome ?? 'flat';
        const appBar =
          options.appBar === 'centered-logo' ||
          options.appBar === 'centered-search' ||
          options.appBar === 'search-right' ||
          options.appBar === 'two-logos'
            ? options.appBar
            : 'centered-search';
        if (options.appBar && options.appBar !== appBar) {
          logger.warn(
            `Invalid appBar "${options.appBar}", falling back to 'centered-search'. See 'centered-search' | 'centered-logo' | 'search-right' | 'two-logos'.`
          );
        }
        const useTwoLogosHeader =
          appBar === 'two-logos' &&
          (!config.components?.Header ||
            config.components.Header === '@astrojs/starlight/components/Header.astro');
        if (appBar === 'two-logos' && !useTwoLogosHeader) {
          logger.warn(
            `appBar 'two-logos' needs the default Header component; yours is overridden (${config.components?.Header}), so the centred logo slot is missing and the layout behaves like 'search-right'.`
          );
        }
        const search =
          options.search === 'button' || options.search === 'field' ? options.search : 'field';
        if (options.search && options.search !== search) {
          logger.warn(
            `Invalid search "${options.search}", falling back to 'field'. See 'field' | 'button'.`
          );
        }
        const centerLogo = normalizeCenterLogo(options.centerLogo);
        if (options.centerLogo && !centerLogo) {
          logger.warn(
            `Invalid centerLogo ignored. Pass an imported image ({ src, width, height }) or a URL/path string.`
          );
        }
        if (useTwoLogosHeader) {
          // Expose the centre logo to the Header fork via a virtual module.
          addIntegration({
            name: 'starlight-material-theme-center-logo',
            hooks: {
              'astro:config:setup'({ updateConfig: updateAstroConfig }) {
                updateAstroConfig({
                  vite: {
                    plugins: [
                      {
                        name: 'starlight-material-theme-center-logo',
                        resolveId(id: string) {
                          return id === 'virtual:starlight-material-theme/center-logo'
                            ? '\0' + id
                            : null;
                        },
                        load(id: string) {
                          return id === '\0virtual:starlight-material-theme/center-logo'
                            ? `export default ${JSON.stringify(centerLogo)};`
                            : null;
                        },
                      },
                    ],
                  },
                });
              },
            },
          });
        }
        const userExpressiveCode =
          !config.expressiveCode || config.expressiveCode === true ? {} : config.expressiveCode;

        updateConfig({
          ...(useTwoLogosHeader
            ? {
                components: {
                  ...config.components,
                  Header: 'starlight-material-theme/components/Header',
                },
              }
            : {}),
          // Plugin styles first, user `customCss` last: a plain `:root { … }`
          // in user CSS must win over plugin defaults (`:where(:root)` in
          // tokens.css) and over the generated `<style>` below.
          customCss: [
            'starlight-material-theme/styles/tokens',
            ...(chrome === 'contrast' ? ['starlight-material-theme/styles/contrast'] : []),
            ...(search === 'button' ? ['starlight-material-theme/styles/search-button'] : []),
            ...(appBar === 'centered-logo'
              ? ['starlight-material-theme/styles/appbar-centered-logo']
              : appBar === 'search-right'
                ? ['starlight-material-theme/styles/appbar-search-right']
                : appBar === 'two-logos'
                  ? ['starlight-material-theme/styles/appbar-two-logos']
                  : []),
            ...(config.customCss ?? []),
          ],
          head: [...(config.head ?? []), { tag: 'style', content: themeCss(resolved) }],
          expressiveCode:
            config.expressiveCode === false
              ? false
              : {
                  themes: ['material-theme', 'material-theme-lighter'],
                  ...userExpressiveCode,
                  styleOverrides: {
                    borderRadius: 'var(--m2-radius)',
                    borderColor: 'var(--sl-color-hairline)',
                    ...userExpressiveCode.styleOverrides,
                  },
                },
        });
      },
    },
  };
}
