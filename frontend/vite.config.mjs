import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: process.env.STAGEENSA_VITE_BACKEND ?? 'http://localhost:8080',
        rewrite: path => `${process.env.SERVER_CONTEXT_PATH ?? ''}${path}`,
      },
    },
  },
})
