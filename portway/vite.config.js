import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'Portway',
      fileName: (format) => `portway.${format}.js`,
      formats: ['es', 'cjs', 'umd'],
    },
    sourcemap: true,
    minify: 'esbuild',
  },
})
