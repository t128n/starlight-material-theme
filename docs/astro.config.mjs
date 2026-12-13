import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import material from 'starlight-material-theme';

import centerLogo from './src/assets/emblem.svg';

const chrome = process.env.M2_CHROME === 'contrast' ? 'contrast' : 'flat';
const appBar =
  process.env.M2_APPBAR === 'centered-logo' ||
  process.env.M2_APPBAR === 'search-right' ||
  process.env.M2_APPBAR === 'two-logos'
    ? process.env.M2_APPBAR
    : 'centered-search';
const search = process.env.M2_SEARCH === 'button' ? 'button' : 'field';

export default defineConfig({
  site: process.env.M2_SITE ?? 'https://starlight-material-theme.example.com',
  base: process.env.M2_BASE || '/',
  outDir: process.env.M2_OUT ?? './dist',
  integrations: [
    starlight({
      title: 'Starlight Material',
      description: 'A Material Design 2 theme for Astro Starlight.',
      favicon: '/favicon.svg',
      logo: { src: './src/assets/logo.svg', alt: 'Starlight Material' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/' }],
      customCss: ['./src/styles/fonts.css', './src/styles/variants.css'],
      plugins: [
        material({
          chrome,
          appBar,
          search,
          centerLogo: appBar === 'two-logos' ? centerLogo : undefined,
          primary: process.env.M2_PRIMARY,
        }),
      ],
      sidebar: [
        {
          label: 'Guides',
          items: [
            { label: 'Getting started', slug: 'getting-started' },
            { label: 'Theming', slug: 'theming' },
            { label: 'Components', slug: 'components' },
            { label: 'Variants', slug: 'variants' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'Configuration', slug: 'reference/configuration' },
            { label: 'Deployment', slug: 'reference/deployment' },
          ],
        },
      ],
    }),
  ],
});
