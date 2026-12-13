import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite compiles the JSX components and serves the app with SPA route fallback.
export default defineConfig({ plugins: [react()] });
