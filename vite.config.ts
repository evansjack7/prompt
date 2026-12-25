import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Served at mandeville.unionunion.org/work/prompt/ (mandeville's Worker
// forwards /work/prompt* here through a service binding). The build goes to
// dist<base> so Workers static assets find each file at its full path. BASE overrides the path
// (e.g. BASE=./ for a portable build into dist/).
const base = process.env.BASE ?? '/work/prompt/';
export default defineConfig({
  base,
  build: { target: 'es2022', chunkSizeWarningLimit: 7000, outDir: base.startsWith('/') ? 'dist' + base : 'dist', emptyOutDir: true },
  plugins: [
    VitePWA({
      registerType: 'prompt',
      // /work sits behind Cloudflare Access; send the
      // sign-in cookie when fetching the manifest.
      useCredentials: true,
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'prompt',
        short_name: 'prompt',
        description: 'Voice-tracking teleprompter that works offline',
        theme_color: '#f6f4ef',
        background_color: '#f6f4ef',
        display: 'standalone',
        orientation: 'any',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        // vosk-browser bundles its WebAssembly (~6 MB) — precache it so offline works
        maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // user-imported model archive, stored by the app in this cache
            urlPattern: ({ url }) => url.pathname.endsWith('/vosk-model/imported-model.tar.gz'),
            handler: 'CacheOnly',
            options: { cacheName: 'prompt-vosk-import' },
          },
        ],
      },
    }),
  ],
});
