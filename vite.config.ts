import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// GitHub Pages serves this repo as a project site under /certflow/.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/certflow/' : '/',
  plugins: [vue(), tailwindcss()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    exclude: [...configDefaults.exclude, '.claude/**'],
    setupFiles: ['test/support/setup.ts'],
  },
}))
