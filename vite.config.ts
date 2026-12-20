import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingle = process.env.SINGLE_FILE === '1';

export default defineConfig({
  plugins: [react(), tailwindcss(), ...(isSingle ? [viteSingleFile()] : [])],
  build: {
    outDir: isSingle ? 'dist-single' : 'dist',
    target: 'es2022',
  },
});
