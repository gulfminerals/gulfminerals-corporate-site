import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  resolve: {
    alias: {
      '@gulf-minerals/shared': path.resolve(__dirname, 'packages/shared/src/index.ts'),
      '@gulf-minerals/database': path.resolve(__dirname, 'packages/database/src/index.ts'),
      '@gulf-minerals/emails': path.resolve(__dirname, 'packages/emails/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globals: false,
  },
})
