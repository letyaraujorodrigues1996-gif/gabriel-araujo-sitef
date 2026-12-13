// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Troque `site` pelo domínio final quando houver (ex.: https://drgaraujo.com.br).
// Para GitHub Pages em subpasta (usuario.github.io/gabriel-araujo-site),
// defina também: base: '/gabriel-araujo-site'
export default defineConfig({
  site: 'https://gabriel-araujo-site.vercel.app',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
