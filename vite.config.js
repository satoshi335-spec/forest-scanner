import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// 地図の部品（Leaflet）。オフラインでも地図画面が開けるよう、最初からスマホに保存しておく
const LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/'

// この版を作った日時（日本時間）。ホーム画面の表示と「更新」ボタンの比較に使う
const BUILD_TIME = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })

// 公開中の最新版を知らせる小さなファイル（version.json）を作る
const versionFile = {
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD_TIME }) })
  },
}

export default defineConfig({
  define: { __BUILD_TIME__: JSON.stringify(BUILD_TIME) },
  plugins: [
    react(),
    versionFile,
    VitePWA({
      // manifest.json は public/ にある既存のものを使う
      manifest: false,
      // 登録だけを行う（更新時に画面を勝手に再読み込みしない＝測定中に消えない）
      injectRegister: 'script',
      workbox: {
        // アプリ本体・アイコン・manifest をスマホに保存
        globPatterns: ['**/*.{js,css,html,png,json,svg,ico}'],
        // version.json は毎回サーバーに聞きに行く（スマホに保存しない）
        globIgnores: ['**/version.json'],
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
