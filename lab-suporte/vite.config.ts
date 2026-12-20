import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const singleFile = process.env.SINGLE_FILE === '1'
const portableOut = process.env.PORTABLE_OUT || 'dist-portable'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
    ...(singleFile
      ? {
          outDir: portableOut,
          emptyOutDir: true,
          rollupOptions: {
            output: {
              inlineDynamicImports: true,
            },
          },
        }
      : {}),
  },
})
