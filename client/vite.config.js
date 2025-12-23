import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Ensure relative paths work in production
  build: {
    assetsDir: 'assets',
  },
  publicDir: 'public'
})
