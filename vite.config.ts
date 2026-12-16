import react from '@vitejs/plugin-react'
import { msw } from 'msw/vite'
import { defineConfig } from 'vitest/config'

const DEV_SERVER_PORT = 8100

export default defineConfig({
  plugins: [react(), { ...msw({ mode: 'worker-only' }), apply: 'serve' }],
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
