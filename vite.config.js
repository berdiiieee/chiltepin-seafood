import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { normalizarSitio, sitemapXml, robotsTxt, datosRestaurante } from './src/utils/seoEstatico.js'

// SEO que necesita el dominio final (VITE_SITE_URL). Sin dominio no cambia nada.
// Va en el HTML estático porque Facebook y WhatsApp no ejecutan JavaScript al armar la vista previa;
// el canonical sí lo pone useTituloPagina por página (el de un HTML único sería el mismo para todas).
function seoDominio(sitio) {
  let outDir = 'dist'
  return {
    name: 'seo-dominio',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    transformIndexHtml(html) {
      if (!sitio) return html
      return {
        html: html.replace(/(<meta property="og:image" content=")\//, `$1${sitio}/`),
        tags: [
          { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(datosRestaurante(sitio)), injectTo: 'head' },
        ],
      }
    },
    // Después de copiar public/: sitemap nuevo y robots.txt con la dirección del sitemap
    closeBundle() {
      if (!sitio) return
      const hoy = new Date().toISOString().slice(0, 10)
      writeFileSync(resolve(outDir, 'sitemap.xml'), sitemapXml(sitio, hoy))
      writeFileSync(resolve(outDir, 'robots.txt'), robotsTxt(sitio))
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.VITE_API_URL || 'https://backend-chiltepin.onrender.com'
  const sitio = normalizarSitio(env.VITE_SITE_URL)
  if (env.VITE_SITE_URL && !sitio) console.warn(`[seo] VITE_SITE_URL no es válida ("${env.VITE_SITE_URL}"): debe ser como https://chiltepin.com`)

  return {
    plugins: [react(), seoDominio(sitio)],
    server: {
      // Reenvía /api al backend para evitar CORS en desarrollo
      proxy: {
        '/api': { target: backend, changeOrigin: true, secure: true },
      },
    },
  }
})
