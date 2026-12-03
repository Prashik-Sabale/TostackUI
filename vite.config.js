import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

/**
 * Library build: turns src/ into the npm package in dist/.
 *
 *   dist/tostack.js   ESM  (package.json "exports.import")
 *   dist/tostack.cjs  CJS  (package.json "exports.require")
 *   dist/styles.css       compiled Tailwind CSS ("tostack/styles.css")
 *
 * The playground has its own config: playground/vite.config.js
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: fileURLToPath(new URL('./src/index.js', import.meta.url)),
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'tostack.js' : 'tostack.cjs'),
      cssFileName: 'styles',
    },
    rollupOptions: {
      // React must come from the consumer's app, never bundled
      // (two copies of React break hooks).
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        // Marks the bundle as a client module for React Server Components (e.g. Next.js App Router).
        banner: "'use client';",
        exports: 'named',
      },
    },
  },
})
