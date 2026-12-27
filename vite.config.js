import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base matches the GitHub Pages path: https://aryan2811-hub.github.io/job-tracker-jd-match/
export default defineConfig({
  plugins: [react()],
  base: '/job-tracker-jd-match/',
});
