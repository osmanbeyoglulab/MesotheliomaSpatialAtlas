import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the build work under any GitHub Pages sub-path
// (e.g. https://osmanbeyoglulab.github.io/MesotheliomaSpatialAtlas/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
