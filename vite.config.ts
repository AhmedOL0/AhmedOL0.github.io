import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

// The dev server needs a localhost WebSocket for HMR. Production does not, so
// strip it from the CSP at build time instead of weakening the live header.
function productionCsp(): Plugin {
  return {
    name: 'production-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(' ws://localhost:* wss://localhost:*', '')
    },
  }
}

// The site is a single-page app. `/` is the English entry point and `/fr/` is
// the French one. The plugin serves `/fr/` in dev and emits a French copy of
// the built index with French meta, a French no-JS fallback and hreflang.
function frenchRoute(): Plugin {
  const projectRoot = path.dirname(fileURLToPath(import.meta.url))

  return {
    name: 'french-route',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/fr' || req.url === '/fr/') req.url = '/'
        next()
      })
    },
    closeBundle() {
      const dist = path.join(projectRoot, 'dist')
      const index = path.join(dist, 'index.html')
      if (!fs.existsSync(index)) return

      let html = fs.readFileSync(index, 'utf8')
      const fallback = fs.readFileSync(path.join(projectRoot, 'scripts', 'fr-fallback.html'), 'utf8')

      html = html.replace('<html lang="en"', '<html lang="fr"')
      html = html.replace(/<main id="static-portfolio">[\s\S]*?<\/main>/, fallback)
      html = html.replace(
        '<title>Ahmed Ouarrali | Java / Spring Boot Full-Stack Engineer</title>',
        '<title>Ahmed Ouarrali | Ingénieur Full-Stack Java / Spring Boot</title>',
      )
      html = html.replace(
        /<meta name="description" content="[^"]*"/,
        '<meta name="description" content="Ahmed Ouarrali, ingénieur full-stack Java / Spring Boot. Stage PFE, février-juin 2027. Études de cas : OdemLab, ProcureFlow, Smart Campus."',
      )
      html = html.replace(
        /<link rel="canonical" href="[^"]*"/,
        '<link rel="canonical" href="https://ahmedol0.github.io/fr/"',
      )
      html = html.replace(
        /<meta property="og:url" content="[^"]*"/,
        '<meta property="og:url" content="https://ahmedol0.github.io/fr/"',
      )
      html = html.replace(
        /<meta property="og:title" content="[^"]*"/,
        '<meta property="og:title" content="Ahmed Ouarrali | Ingénieur Full-Stack Java / Spring Boot"',
      )
      html = html.replace(
        /<meta name="twitter:title" content="[^"]*"/,
        '<meta name="twitter:title" content="Ahmed Ouarrali | Ingénieur Full-Stack Java / Spring Boot"',
      )
      html = html.replace(
        /<meta property="og:description" content="[^"]*"/,
        '<meta property="og:description" content="Ingénieur full-stack Java 21 / Spring Boot. Études de cas : OdemLab, ProcureFlow, Smart Campus. Stage PFE, février-juin 2027."',
      )
      html = html.replace(
        /<meta name="twitter:description" content="[^"]*"/,
        '<meta name="twitter:description" content="Ingénieur full-stack Java 21 / Spring Boot. Études de cas : OdemLab, ProcureFlow, Smart Campus. Stage PFE, février-juin 2027."',
      )
      html = html.replace('<meta property="og:locale" content="en_US" />', '<meta property="og:locale" content="fr_FR" />')
      html = html.replace('<meta property="og:locale:alternate" content="fr_FR" />', '<meta property="og:locale:alternate" content="en_US" />')
      html = html.replace(
        '<meta property="og:image:alt" content="Ahmed Ouarrali, Full-Stack Software Engineer portfolio preview" />',
        '<meta property="og:image:alt" content="Ahmed Ouarrali, ingénieur full-stack Java / Spring Boot, aperçu du portfolio" />',
      )
      html = html.replace(
        '<meta name="twitter:image:alt" content="Ahmed Ouarrali, Full-Stack Software Engineer portfolio preview" />',
        '<meta name="twitter:image:alt" content="Ahmed Ouarrali, ingénieur full-stack Java / Spring Boot, aperçu du portfolio" />',
      )
      html = html.replace(
        '"description":"Java / Spring Boot full-stack engineer and software engineering student at ENSIASD."',
        '"description":"Ingénieur full-stack Java / Spring Boot et élève-ingénieur à l’ENSIASD."',
      )
      html = html.replace('"jobTitle":"Full-Stack Software Engineer"', '"jobTitle":"Ingénieur full-stack"')

      fs.mkdirSync(path.join(dist, 'fr'), { recursive: true })
      fs.writeFileSync(path.join(dist, 'fr', 'index.html'), html)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), productionCsp(), frenchRoute()],
  build: {
    sourcemap: false,
    cssMinify: true,
    chunkSizeWarningLimit: 600,
    assetsInlineLimit: 4096,
  },
})
