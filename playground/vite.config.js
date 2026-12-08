import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url))

/**
 * Playground: a local demo app for developing the library. It is never published.
 *
 * The aliases point the package name at the library source, so the playground
 * imports exactly what consumers import ('tostack', 'tostack/styles.css'),
 * with hot reload on library changes.
 */
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^tostack\/styles\.css$/, replacement: fromRoot('src/styles/index.css') },
      { find: /^tostack\/animated-icons$/, replacement: fromRoot('src/animated-icons.jsx') },
      { find: /^tostack$/, replacement: fromRoot('src/index.js') },
    ],
  },
  build: {
    outDir: fromRoot('playground-dist'),
    emptyOutDir: true,
    // Two pages: the landing page and the docs at /docs/.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        docs: fileURLToPath(new URL('docs/index.html', import.meta.url)),
      },
    },
  },
})
