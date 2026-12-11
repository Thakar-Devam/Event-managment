import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/event-manager/',
  // the demo ships as one bundle (Recharts is most of it); code-splitting isn't worth it here
  build: { chunkSizeWarningLimit: 1500 },
})
