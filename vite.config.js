import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`        -> normal React build in dist/ (what Vercel deploys)
// `npm run build:single` -> one self-contained HTML file in dist-single/ for offline sharing
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    plugins: [react(), tailwindcss(), ...(single ? [viteSingleFile()] : [])],
    build: single ? { assetsInlineLimit: 100000000, cssCodeSplit: false } : {},
  }
})
