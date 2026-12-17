/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function puffberryServiceWorker(): Plugin {
  return {
    name: 'puffberry-service-worker',
    apply: 'build',
    generateBundle() {
      const body = readFileSync(new URL('./src/pwa/sw-body.js', import.meta.url), 'utf8')
      const source = `const CACHE = 'puffberry-isle-${Date.now()}'\n${body}`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  base: process.env.VITE_BASE || './',
  plugins: [react(), puffberryServiceWorker()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
