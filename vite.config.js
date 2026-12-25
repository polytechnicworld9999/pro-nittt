import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // pdfjs-dist uses top-level await, which needs an ES2022 target.
    target: 'es2022'
  }
})
