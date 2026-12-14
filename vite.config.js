import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuracion de Vite.
// El proxy envia las peticiones /api al backend de Spring Boot (puerto 8080),
// asi el navegador las ve como del mismo origen y no hay problemas de CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  test: {
    environment: 'node',
  },
})
