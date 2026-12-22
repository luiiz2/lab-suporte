import { execFileSync } from 'node:child_process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const singleFile = process.env.SINGLE_FILE === '1'
const portableOut = process.env.PORTABLE_OUT || 'dist-portable'

function resolveBuildId(): string {
  const envSha = process.env.VERCEL_GIT_COMMIT_SHA?.trim() || process.env.GITHUB_SHA?.trim()
  if (envSha) return envSha.slice(0, 7)
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim() || 'local'
  } catch {
    return 'local'
  }
}

const buildId = resolveBuildId()

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  define: {
    __BUILD_ID__: JSON.stringify(buildId),
  },
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 600,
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
