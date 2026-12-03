import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// 地図の部品（Leaflet）。オフラインでも地図画面が開けるよう、最初からスマホに保存しておく
const LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // manifest.json は public/ にある既存のものを使う
      manifest: false,
      // 登録だけを行う（更新時に画面を勝手に再読み込みしない＝測定中に消えない）
      injectRegister: 'script',
      workbox: {
        // アプリ本体・アイコン・manifest をスマホに保存
        globPatterns: ['**/*.{js,css,html,png,json,svg,ico}'],
        additionalManifestEntries: [
          { url: LEAFLET + 'leaflet.min.js', revision: '1.9.4' },
          { url: LEAFLET + 'leaflet.min.css', revision: '1.9.4' },
        ],
        // 新しい版は次にアプリを開いたときから使われる
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            // 一度見た地図の背景（タイル）を保存。オフラインでも見た場所は表示される
            urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'osm-tiles',
              expiration: { maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
