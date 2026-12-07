import { defineConfig } from 'astro/config';

// GitHub Pages (project site): https://<utilizador>.github.io/<repositorio>/
export default defineConfig({
  site: 'https://lourencomvj.github.io',
  base: '/Convite-de-enceramento-Lelita-Vilanculo',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
