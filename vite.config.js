import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { projects } from './src/data/site.js';

const base = process.env.SITE_BASE_PATH || '/cinia-portfolio/';
const pages = ['index.html', 'work/index.html', 'work-with-me/index.html', ...projects.map(p => 'work/' + p.slug + '/index.html')];

export default defineConfig({
  base,
  build: {
    rolldownOptions: {
      input: pages.map(path => fileURLToPath(new URL('./' + path, import.meta.url))),
    },
  },
});
