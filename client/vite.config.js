import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Vite 开发服务器配置：前端跑在 5173，/api 与 /ws 反向代理到后端 3001
export default defineConfig({
    plugins: [react()],
    server: {
        host: true,
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://localhost:3001',
                changeOrigin: true,
            },
            '/ws': {
                target: 'ws://localhost:3001',
                ws: true,
                changeOrigin: true,
            },
        },
    },
});
