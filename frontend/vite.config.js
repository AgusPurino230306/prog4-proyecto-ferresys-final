import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite publicar el sitio en Netlify, Vercel o en una subcarpeta (GitHub Pages)
export default defineConfig({ plugins: [react()], base: './' })
