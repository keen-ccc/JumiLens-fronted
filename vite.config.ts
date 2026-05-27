import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import glsl from 'vite-plugin-glsl'
import path from 'path'
import fs from 'fs'
import type { Plugin } from 'vite'

function serveNyxData(): Plugin {
    return {
        name: 'serve-nyx-data',
        configureServer(server) {
            server.middlewares.use('/nyx-data', (req, res, next) => {
                const filename = req.url?.replace(/^\//, '') ?? '';
                const filePath = path.resolve(__dirname, '../Nyx', filename);
                if (fs.existsSync(filePath)) {
                    res.setHeader('Content-Type', 'application/octet-stream');
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    fs.createReadStream(filePath).pipe(res);
                } else {
                    next();
                }
            });
        },
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')

    return {
        plugins: [react(), glsl(), serveNyxData()],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src')
            }
        },
        server: {
            host: '0.0.0.0',
            port: 9000,
            proxy: {
                '/api': {
                    target: env.VITE_API_PROXY_TARGET || 'http://172.24.202.122:8080',
                    changeOrigin: true
                },
                '/msg': {
                    target: env.VITE_MSG_PROXY_TARGET || 'http://xxx.dev.xxx.com:8133',
                    changeOrigin: true
                }
            }
        }
    }
})