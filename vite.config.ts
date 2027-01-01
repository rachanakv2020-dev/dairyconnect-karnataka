import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        redirect: 'index.html',
        user: 'userfrount end/index.html',
        admin: 'admin frount end/index.html',
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    open: '/userfrount%20end/index.html',
  },
});
