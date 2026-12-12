import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Плагін Vue дозволяє Vite збирати файли .vue
export default defineConfig({
  plugins: [vue()],
});
