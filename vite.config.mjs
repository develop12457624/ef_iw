import { defineConfig } from 'vite';
import complementoReact from '@vitejs/plugin-react';

const intermediario = {
  '/api': {
    target: 'http://127.0.0.1:3001',
    rewrite: (ruta) => ruta.replace(/^\/api/, ''),
  },
};

export default defineConfig({
  plugins: [complementoReact()],
  server: { proxy: intermediario },
  preview: { proxy: intermediario },
});
