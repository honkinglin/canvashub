import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { standaloneEffect } from './plugins/standalone-effect'
import { agentFiles } from './plugins/agent-files'
import { routePages } from './plugins/route-pages'

// https://vite.dev/config/
export default defineConfig({
  // Served from a sub-path on GitHub Pages (BASE_PATH=/canvashub/); root everywhere else.
  base: process.env.BASE_PATH || '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  plugins: [standaloneEffect(), react(), tailwindcss(), routePages(), agentFiles()],
})
