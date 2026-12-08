import { defineConfig } from 'vite';

export default defineConfig({
    root: 'frontend',

    base: '/math-trainer/',

    server: {
        port: 5173,
        strictPort: true
    },

    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});