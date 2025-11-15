import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // --- THIS IS THE FIX ---
  // We are telling Vite to create a proxy server
  server: {
    proxy: {
      // Any request that starts with '/api'
      // will be redirected to 'openlibrary.org'
      '/api': {
        target: 'https://openlibrary.org',
        changeOrigin: true, // This is required
        secure: false,      // Since it's an https site
        
        // This removes '/api' from the path
        // so /api/search.json becomes /search.json
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    }
  }
  // --- END OF FIX ---
})