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
        const userExpressiveCode =
          !config.expressiveCode || config.expressiveCode === true ? {} : config.expressiveCode;

        updateConfig({
          // Plugin styles first, user `customCss` last: a plain `:root { … }`
          // in user CSS must win over plugin defaults (`:where(:root)` in
          // tokens.css) and over the generated `<style>` below.
          customCss: [
            'starlight-material-theme/styles/tokens',
            ...(chrome === 'contrast' ? ['starlight-material-theme/styles/contrast'] : []),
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
