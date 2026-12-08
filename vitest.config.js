import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['frontend/src/**/*.test.js'],

        environment: 'jsdom',

        clearMocks: true
    }
});