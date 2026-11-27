import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// During development, every request to /api is forwarded to the .NET backend
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5080',
    },
  },
})