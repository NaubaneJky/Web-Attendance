import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    server: {
        host: '0.0.0.0', // Izinkan akses dari semua jaringan
        port: 5173,
        allowedHosts: true, // Izinkan semua host (termasuk domain ngrok apapun)
    },
})