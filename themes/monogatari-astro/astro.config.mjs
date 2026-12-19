import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.hitagi.icu',
  output: 'static',
  outDir: '../../public',
  publicDir: './.synced-public',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  vite: {
    server: {
      fs: {
        allow: ['../..'],
      },
    },
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'tokyo-night',
      },
      wrap: false,
    },
  },
});
