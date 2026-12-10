import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url))

/**
 * Playground: a local demo app for developing the library. It is never published.
 *
 * The aliases point the package name at the library source, so the playground
 * imports exactly what consumers import ('tostackui', 'tostackui/styles.css'),
 * with hot reload on library changes.
 */
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^tostackui\/styles\.css$/, replacement: fromRoot('src/styles/index.css') },
      { find: /^tostackui\/animated-icons$/, replacement: fromRoot('src/animated-icons.jsx') },
      { find: /^tostackui$/, replacement: fromRoot('src/index.js') },
    ],
  },
  build: {
    outDir: fromRoot('playground-dist'),
    emptyOutDir: true,
  },
})
