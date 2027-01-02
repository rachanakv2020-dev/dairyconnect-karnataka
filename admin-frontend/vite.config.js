import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { hasumitraUsersPlugin } from '../shared/viteUsersPlugin.mjs';

export default defineConfig({
  plugins: [react(), tailwindcss(), hasumitraUsersPlugin()],
  server: {
    port: 5174,
    host: true,
  },
});
