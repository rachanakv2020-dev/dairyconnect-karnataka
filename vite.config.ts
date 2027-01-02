import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { hasumitraUsersPlugin } from './shared/viteUsersPlugin.mjs';

export default defineConfig({
  plugins: [react(), tailwindcss(), hasumitraUsersPlugin()],
  build: {
    rollupOptions: {
      input: {
        redirect: 'index.html',
        user: 'userfrount end/index.html',
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    open: '/userfrount%20end/index.html',
  },
});
