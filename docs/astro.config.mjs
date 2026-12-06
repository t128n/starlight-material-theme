import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import material from 'starlight-material-theme';

const chrome = process.env.M2_CHROME === 'contrast' ? 'contrast' : 'flat';

export default defineConfig({
  site: 'https://starlight-material-theme.example.com',
  outDir: process.env.M2_OUT ?? './dist',
  integrations: [
    starlight({
      title: 'Starlight Material',
      description: 'A Material Design 2 theme for Astro Starlight.',
      favicon: '/favicon.svg',
      logo: { src: './src/assets/logo.svg', alt: 'Starlight Material' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/' }],
      customCss: ['./src/styles/fonts.css'],
      plugins: [material({ chrome, primary: process.env.M2_PRIMARY })],
      sidebar: [
        {
          label: 'Guides',
          items: [
            { label: 'Getting started', slug: 'getting-started' },
            { label: 'Theming', slug: 'theming' },
            { label: 'Components', slug: 'components' },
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
