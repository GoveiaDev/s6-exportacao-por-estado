import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Publicado no GitHub Pages em /s6-exportacao-por-estado/painel/: caminhos relativos e saída na pasta painel/.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: '../painel', emptyOutDir: true, chunkSizeWarningLimit: 900 },
})
