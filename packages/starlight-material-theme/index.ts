import type { StarlightPlugin } from '@astrojs/starlight/types';

import { materialIcons } from './integrations/icons';
import { buildPalette, isHexColor, paletteCss } from './libs/palette';

export interface StarlightMaterialThemeOptions {
  /** Material 2 primary colour. Defaults to the baseline purple `#6200ee`. */
  primary?: string;
  /**
   * Chrome treatment for the app bar and sidebar.
   * - `flat`: white/near-black surfaces, accent stays in links and controls.
   * - `contrast`: primary-coloured app bar and sidebar.
   * @default 'flat'
   */
  chrome?: 'flat' | 'contrast';
}

const DEFAULT_PRIMARY = '#6200ee';

export default function starlightMaterialTheme(
  options: StarlightMaterialThemeOptions = {}
): StarlightPlugin {
  return {
    name: 'starlight-material-theme',
    hooks: {
      'config:setup'({ config, logger, updateConfig, addIntegration }) {
        addIntegration(materialIcons());

        const requested = options.primary ?? DEFAULT_PRIMARY;
        if (!isHexColor(requested)) {
          logger.warn(`Invalid primary colour "${requested}", falling back to ${DEFAULT_PRIMARY}.`);
        }

        const palette = buildPalette(isHexColor(requested) ? requested : DEFAULT_PRIMARY);
        const chrome = options.chrome ?? 'flat';
        const userExpressiveCode =
          !config.expressiveCode || config.expressiveCode === true ? {} : config.expressiveCode;

        updateConfig({
          customCss: [
            ...(config.customCss ?? []),
            'starlight-material-theme/styles/tokens',
            ...(chrome === 'contrast' ? ['starlight-material-theme/styles/contrast'] : []),
          ],
          head: [...(config.head ?? []), { tag: 'style', content: paletteCss(palette) }],
          expressiveCode:
            config.expressiveCode === false
              ? false
              : {
                  themes: ['material-theme', 'material-theme-lighter'],
                  ...userExpressiveCode,
                  styleOverrides: {
                    borderRadius: '0.25rem',
                    borderColor: 'var(--sl-color-hairline)',
                    ...userExpressiveCode.styleOverrides,
                  },
                },
        });
      },
    },
  };
}
