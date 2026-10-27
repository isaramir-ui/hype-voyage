import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Every prototype is its own page, so each one is a build entry
const pages = ['index', 'hype-voyage', 'hype-voyage-versus', 'hype-voyage-fleets', 'hype-voyage-money'];
const page = (p) => fileURLToPath(new URL(`./${p}.html`, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, page(p)])),
    },
  },
});
