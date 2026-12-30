import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import net from 'node:net'
import http from 'node:http'
import https from 'node:https'

const REMOTE_BACKEND = 'https://global-robotics-academy-1.onrender.com'
const LOCAL_BACKEND_PORT = 5000

function isPortListening(port, host = '127.0.0.1', timeoutMs = 80) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host })
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      socket.destroy()
      resolve(result)
    }
    socket.setTimeout(timeoutMs)
    socket.on('connect', () => finish(true))
    socket.on('timeout', () => finish(false))
    socket.on('error', () => finish(false))
  })
}

function attachSmartApiMiddleware(middlewares) {
  middlewares.use(async (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api')) {
      return next()
    }

    const useLocal = await isPortListening(LOCAL_BACKEND_PORT)
    const targetUrl = new URL(
      req.url,
      useLocal ? `http://127.0.0.1:${LOCAL_BACKEND_PORT}` : REMOTE_BACKEND
    )
    const transport = targetUrl.protocol === 'https:' ? https : http

    const headers = { ...req.headers, host: targetUrl.host }
    delete headers.origin
    delete headers.referer

    const proxyReq = transport.request(
      targetUrl,
      {
        method: req.method,
        headers,
      },
      (proxyRes) => {
        res.statusCode = proxyRes.statusCode || 200
        Object.entries(proxyRes.headers).forEach(([key, val]) => {
          if (val !== undefined) res.setHeader(key, val)
        })
        proxyRes.pipe(res)
      }
    )

    proxyReq.on('error', (err) => {
      if (!res.headersSent) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            message: 'Unable to connect to backend API server.',
            error: err.message,
          })
        )
      }
    })

    req.pipe(proxyReq)
  })
}

function graSmartApiProxy() {
  return {
    name: 'gra-smart-api-proxy',
    configureServer(server) {
      attachSmartApiMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachSmartApiMiddleware(server.middlewares)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [],
      },
    }),
    graSmartApiProxy(),
  ],
  server: {
    port: 3000,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 550,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 20,
            },
            {
              name: 'http-vendor',
              test: /[\\/]node_modules[\\/]axios[\\/]/,
              priority: 15,
            },
            {
              name: 'three-vendor',
              test: /[\\/]node_modules[\\/](three|@react-three)[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  define: {
    'process.env': {},
  },
})
