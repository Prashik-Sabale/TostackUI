import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

/**
 * Library build: turns src/ into the npm package in dist/.
 *
 *   dist/tostack.js   ESM  (package.json "exports.import")
 *   dist/tostack.cjs  CJS  (package.json "exports.require")
 *   dist/styles.css       compiled Tailwind CSS ("tostackui/styles.css")
 *   dist/animated-icons.{js,cjs}  opt-in animated icons ("tostackui/animated-icons")
 *
 * The playground has its own config: playground/vite.config.js
 */
/**
 * The built-in sound is an mp3 inlined as a data URL in its own chunk. A source map
 * of that chunk would only repeat the sound as text (about 85 kB per format) and
 * points at nothing useful, so it is left out of the package.
 */
function noSoundSourcemaps() {
  return {
    name: 'tostackui:no-sound-sourcemaps',
    generateBundle(_, bundle) {
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk' || !chunk.facadeModuleId?.endsWith('.mp3')) continue
        delete bundle[`${fileName}.map`]
        chunk.code = chunk.code.replace(/\n?\/\/# sourceMappingURL=\S+\s*$/, '\n')
        chunk.map = null
        chunk.sourcemapFileName = null
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), noSoundSourcemaps()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: {
        tostack: fileURLToPath(new URL('./src/index.js', import.meta.url)),
        'animated-icons': fileURLToPath(new URL('./src/animated-icons.jsx', import.meta.url)),
      },
      formats: ['es', 'cjs'],
      fileName: (format, name) => `${name}.${format === 'es' ? 'js' : 'cjs'}`,
      cssFileName: 'styles',
    },
    rollupOptions: {
      // React must come from the consumer's app, never bundled
      // (two copies of React break hooks). The animated icons are an optional
      // peer dependency, installed by the apps that use them.
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@animateicons\//],
      output: {
        // Marks the bundle as a client module for React Server Components (e.g. Next.js App Router).
        banner: "'use client';",
        exports: 'named',
      },
    },
  },
})
