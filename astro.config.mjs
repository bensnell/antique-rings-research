// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://bensnell.github.io',
  base: '/antique-rings-research',

  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
  }
});