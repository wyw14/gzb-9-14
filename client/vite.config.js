import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3346,
    proxy: {
      '/api': {
        target: 'http://localhost:3446',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:3446',
        changeOrigin: true
      }
    }
  }
})
