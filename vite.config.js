import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuracion de Vite.
// El proxy envia las peticiones /api al backend de Spring Boot (puerto 8080),
// asi el navegador las ve como del mismo origen y no hay problemas de CORS.
// Al compilar (npm run build) la app queda bajo /app/ para que Spring Boot la sirva
// en http://localhost:8080/app/ junto con la API.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/app/' : '/',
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
}))
