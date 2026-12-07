import type { AstroIntegration } from 'astro';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VIRTUAL_DEFAULT_ICON = 'virtual:starlight-material/default-icon';
const RESOLVED_DEFAULT_ICON = `\0${VIRTUAL_DEFAULT_ICON}`;
const ICON_IMPORT = /(^|\/)user-components\/Icon\.astro$/;

/**
 * Redirects Starlight's internal `Icon` imports to the Material Symbols
 * component shipped with this theme. The original component stays reachable
 * through a virtual module for icons that have no Material equivalent.
 */
export function materialIcons(): AstroIntegration {
  const iconComponent = fileURLToPath(new URL('../components/Icon.astro', import.meta.url));

  return {
    name: 'starlight-material-icons',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        const require = createRequire(import.meta.url);
        const starlightEntry = require.resolve('@astrojs/starlight/components');
        const starlightIcon = resolve(dirname(starlightEntry), 'user-components/Icon.astro');

        updateConfig({
          vite: {
            plugins: [
              {
                name: 'starlight-material-symbols',
                enforce: 'pre',
                resolveId(id, importer) {
                  if (id === VIRTUAL_DEFAULT_ICON) return RESOLVED_DEFAULT_ICON;
                  if (!importer || !id.startsWith('.')) return;
                  // Starlight's internals import `Icon.astro` either relatively
                  // from another directory or from within `user-components/`.
                  const fromUserComponents = dirname(importer).endsWith('user-components');
                  if (ICON_IMPORT.test(id) || (fromUserComponents && id === './Icon.astro')) {
                    return iconComponent;
                  }
                },
                load(id) {
                  if (id === RESOLVED_DEFAULT_ICON) {
                    return `export { default } from ${JSON.stringify(starlightIcon)};`;
                  }
                },
              },
            ],
          },
        });
      },
    },
  };
}
