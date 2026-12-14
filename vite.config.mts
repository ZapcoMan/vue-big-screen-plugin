import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern'
      }
    }
  },
  optimizeDeps: {
    include: [
      '@jiaminghi/data-view',
      '@jiaminghi/charts',
      '@jiaminghi/c-render',
      '@jiaminghi/transition',
      '@jiaminghi/bezier-curve',
      '@jiaminghi/color'
    ]
  },
  server: {
    port: 5173,
    host: true
  }
})
