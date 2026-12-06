# Lighthouse local runs

Date: **2026-12-06**  
Build: `npm run build`  
Server: `npx vite preview --port 4175 --strictPort`  
Chrome: Playwright Chromium 1248, headless  
Command:

```sh
npx lighthouse http://localhost:4175/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=portfolio-improvement/testing/lighthouse/home-mobile.json \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet
```

| Page | Form factor | Performance | Accessibility | Best practices | SEO |
| --- | --- | ---: | ---: | ---: | ---: |
| `/` | mobile simulated | 94 | 100 | 100 | 100 |
| `/fr/` | mobile simulated | 94 | 100 | 100 | 100 |
| `/` | desktop preset | 100 | 100 | 100 | 100 |

Reports: `home-mobile.json`, `fr-mobile.json`, `home-desktop.json`.

Notes:

- Mobile uses Lighthouse's simulated Slow 4G + 4x CPU profile. Desktop uses `--preset=desktop`.
- Home mobile was run three times on the final build (91, 94, 94); the committed `home-mobile.json` is the 94 median. Host load moves the mobile score by a few points.
- This is a local `vite preview` run, not GitHub Pages. TTFB and CDN behaviour differ in production.
- The first FR mobile run scored 96 best practices because `/fr/` requested a relative `site.webmanifest` and received the 404 HTML page. The favicon, apple-touch-icon and manifest links in `index.html` are now absolute (`/favicon-32.png`, `/apple-touch-icon.png`, `/site.webmanifest`), and the FR run was repeated at 100.
- The reports are generated artifacts; re-run them after any change to the shell, fonts, analytics or hero.
