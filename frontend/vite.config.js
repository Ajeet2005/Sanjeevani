import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    strictPort: true, // Guarantees Vite ALWAYS stays on 5173 and never changes port
    allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app'],
  },
});
