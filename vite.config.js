// Configuração do Vite (o "empacotador" que transforma o código em site)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

// No GitHub Pages o site fica em https://usuario.github.io/NOME-DO-REPO/
// O workflow do GitHub Actions define BASE_PATH automaticamente com o nome do repositório.
// Localmente (npm run dev) usamos "/".
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  // Versão do app (mostrada em Configurações)
  define: { __VERSAO__: JSON.stringify(version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate', // atualiza o app sozinho quando houver versão nova
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Diário de Livros e Filmes',
        short_name: 'Meu Diário',
        description: 'Seu diário pessoal de livros e filmes, guardado no seu celular.',
        lang: 'pt-BR',
        theme_color: '#0b0b0d',
        background_color: '#0b0b0d',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Guarda todos os arquivos do app para funcionar offline
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        // Capas que não puderam ser baixadas para o banco ficam guardadas neste cache,
        // para aparecerem também sem internet.
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'capas-remotas',
              expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
