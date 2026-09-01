import { defineConfig } from 'vite';

import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],

    server: {
        host: '0.0.0.0',

        allowedHosts: true,

        hmr: {
            protocol: 'wss',
            host: '51de-114-10-44-208.ngrok-free.app',
        },
    },
});