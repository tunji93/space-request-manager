
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },

  test: {
    environment: 'jsdom',

    globals: false,

    setupFiles: ['./src/test/setup.ts'],

    include: [
      'src/**/*.test.ts',
      'src/**/*.test.tsx',
    ],

    clearMocks: true,

    restoreMocks: true,

    coverage: {
      provider: 'v8',

      reporter: [
        'text',
        'html',
        'lcov',
      ],

      reportsDirectory: './coverage',

      include: [
        'src/**/*.{ts,tsx}',
      ],

      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/types/**',
        'src/**/*.d.ts',
        'src/main.tsx',
      ],
    },
  },
})
