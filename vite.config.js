import react from '@vitejs/plugin-react'
import { createServer, defineConfig } from 'vite'
import { mkdir, readFile, rmdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { canonicalUrlFor, createStructuredData, SEO_IMAGE_URL, SEO_PAGES } from './src/seo.js'

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function renderSeoMarkup(page) {
  const canonicalUrl = canonicalUrlFor(page.path)
  const description = escapeHtml(page.description)
  const title = escapeHtml(page.title)
  const structuredData = JSON.stringify(createStructuredData(page)).replace(/</g, '\\u003c')

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    '<meta name="robots" content="index, follow" />',
    `<link rel="canonical" href="${canonicalUrl}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="TechAlfa Community" />',
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:image" content="${SEO_IMAGE_URL}" />`,
    '<meta property="og:image:alt" content="TechAlfa Technology &amp; Innovation logo" />',
    '<meta property="og:image:width" content="1412" />',
    '<meta property="og:image:height" content="1114" />',
    '<meta property="og:locale" content="en_IN" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${SEO_IMAGE_URL}" />`,
    `<script type="application/ld+json" id="techalfa-structured-data">${structuredData}</script>`,
  ].join('\n    ')
}

function staticSeoPages() {
  let projectRoot
  let outputDirectory

  return {
    name: 'techalfa-static-seo-pages',
    apply: 'build',
    configResolved(config) {
      projectRoot = config.root
      outputDirectory = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const indexPath = join(outputDirectory, 'index.html')
      const template = await readFile(indexPath, 'utf8')
      const manifestPath = join(outputDirectory, '.vite', 'manifest.json')
      const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
      const startMarker = '<!-- SEO:START -->'
      const endMarker = '<!-- SEO:END -->'
      const rootMarker = '<div id="root"></div>'
      const start = template.indexOf(startMarker)
      const end = template.indexOf(endMarker)

      if (start === -1 || end < start) {
        throw new Error('Could not find SEO markers in the built index.html.')
      }
      if (!template.includes(rootMarker)) {
        throw new Error('Could not find the React root in the built index.html.')
      }

      const prefix = template.slice(0, start)
      const suffix = template.slice(end + endMarker.length)
      const server = await createServer({
        root: projectRoot,
        server: { middlewareMode: true },
        appType: 'custom',
        logLevel: 'error',
      })

      try {
        const { renderPage } = await server.ssrLoadModule('/src/entry-server.jsx')
        for (const page of SEO_PAGES) {
          const outputPath = page.path === "/"
            ? indexPath
            : resolve(outputDirectory, `.${page.path}`, 'index.html')
          const markup = renderPage(page.path).replace(
            /((?:src|poster|href)=")([^"]+)(")/g,
            (match, before, assetUrl, after) => {
              if (!assetUrl.startsWith('/New%20folder/')) return match
              const assetPath = decodeURIComponent(assetUrl.slice(1))
              const asset = manifest[assetPath]
              if (!asset?.file) {
                throw new Error(`Could not resolve prerendered image: ${assetPath}`)
              }
              return `${before}/${asset.file}${after}`
            },
          )
          const html = `${prefix}${renderSeoMarkup(page)}${suffix}`.replace(
            rootMarker,
            `<div id="root">${markup}</div>`,
          )
          await mkdir(dirname(outputPath), { recursive: true })
          await writeFile(outputPath, html)
        }
      } finally {
        await server.close()
        await unlink(manifestPath)
        await rmdir(dirname(manifestPath))
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), staticSeoPages()],
  build: {
    manifest: true,
  },
  server: {
    proxy: {
      "/api": "http://127.0.0.1:3001",
    },
  },
})
