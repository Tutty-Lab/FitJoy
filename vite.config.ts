import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { devApi } from './scripts/dev-api'
import { VitePWA } from 'vite-plugin-pwa'

// Dev runs local API handlers against the configured Neon database.
// Set API_PROXY to use a deployed API instead.

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['DATABASE_URL', 'AUTH_SECRET', 'VITE_GOOGLE_CLIENT_ID']) {
    if (!process.env[key] && env[key]) process.env[key] = env[key]
  }
  const apiTarget = process.env.API_PROXY
  return {
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    injectRegister: 'auto',
    includeAssets: ['favicon.png', 'apple-touch-icon.png', 'icon.png', 'icon-512.png', 'icon-maskable.png'],
    manifest: {
      name: 'Der Gleichgewichts-Code', short_name: 'Gleichgewicht', lang: 'de',
      description: 'Dein 90-Tage-Programm für mehr Gleichgewicht',
      start_url: '/', scope: '/', display: 'standalone',
      background_color: '#fcfaf5', theme_color: '#fcfaf5',
      icons: [
        { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      // With Vestibu, his room and the models of the island, so the app also opens without a network. The admin pages need one anyway.
      globPatterns: ['**/*.{js,css,html,png,svg,woff2}', 'audio/{tap,tick}.wav', 'audio/*.mp3', 'vestibu/{motion,days,line}/*.webp', 'home/study.webp', 'map/kenney-*/*.glb'],
      globIgnores: ['**/node_modules/**/*', 'assets/AdminApp-*'],
      maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      navigateFallbackDenylist: [/^\/api(?:\/|$)/],
      cleanupOutdatedCaches: true,
      skipWaiting: true,
      clientsClaim: true,
      // Pictures, videos, 3D models and fonts are kept on the device after the first visit, so screens open instantly.
      runtimeCaching: [
        { urlPattern: ({ request, url }) => request.destination === 'image' || /\.(webp|jpe?g|png|svg)$/.test(url.pathname),
          handler: 'StaleWhileRevalidate', options: { cacheName: 'fj-images', expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 60 } } },
        { urlPattern: ({ url }) => /\.(mp4|webm)$/.test(url.pathname),
          handler: 'CacheFirst', options: { cacheName: 'fj-video', rangeRequests: true, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 60 } } },
        { urlPattern: ({ url }) => /\.(glb|gltf|bin|ktx2)$/.test(url.pathname),
          handler: 'CacheFirst', options: { cacheName: 'fj-models', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 } } },
        { urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
          handler: 'StaleWhileRevalidate', options: { cacheName: 'fj-fonts', expiration: { maxEntries: 30 } } },
      ],
    },
  }), ...(!apiTarget ? [devApi()] : [])],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: apiTarget ? { proxy: { '/api': { target: apiTarget, changeOrigin: true } } } : {},
  }
})
