import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { courseFilesPlugin } from './vite-plugin-course-files';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      courseFilesPlugin(path.resolve(__dirname, '../ece-bigdata-2026-fall-main')),
    ],
    server: {
      port: 5173,
      open: false,
    },
  };
});
