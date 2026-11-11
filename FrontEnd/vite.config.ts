import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // maplibre-gl (~1.1 MB) is its own chunk, loaded only on pages with a map.
  build: { chunkSizeWarningLimit: 1200 },
  optimizeDeps: {
    // Pages are lazy-loaded, so scan all of src at startup. Otherwise Vite finds dependencies late,
    // re-bundles them and pages already open fail with "Outdated Optimize Dep".
    entries: ['src/**/*.tsx'],
    // Bundled together so the map library and its React wrapper share one maplibre instance
    // (the worker URL set in ListingsMap must reach the copy that draws the map).
    include: ['maplibre-gl', 'react-map-gl/maplibre'],
  },
  resolve: {
    // Root-relative, so the config needs no Node types.
    alias: { '@': '/src' },
  },
})
