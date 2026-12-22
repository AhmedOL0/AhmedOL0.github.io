# Lighthouse local runs

Date: **2026-12-22**  
Build: `npm run build`  
Server: `npx vite preview --port 4173`  
Chrome: Playwright Chromium, headless (`CHROME_PATH` set to the bundled chrome.exe)  
Command:

```sh
npx lighthouse http://localhost:4173/ \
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
- Home mobile ran three times (90, 94, 94) and FR mobile three times (92, 94, 94); the committed reports are the 94 median runs. Host load moves the mobile score by a few points.
- This is a local `vite preview` run, not GitHub Pages. TTFB and CDN behaviour differ in production.
- The 2026-12-06 figures (94 mobile EN/FR, 100 desktop) reproduce on the current build after the print dossier, screenshot viewer and motion changes. The reports are generated artifacts; re-run them after any change to the shell, fonts, analytics or hero.
