# Lighthouse local runs

Date: **2026-12-30**  
Build: `npm run build`  
Server: `npx vite preview --port 4173`  
Chrome: Playwright Chromium, headless (`CHROME_PATH` set to the bundled chrome.exe)  
Commands:

```sh
npx lighthouse http://localhost:4173/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=portfolio-improvement/testing/lighthouse/home-mobile.json \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet

npx lighthouse http://localhost:4173/ --preset=desktop \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=portfolio-improvement/testing/lighthouse/home-desktop.json \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet
```

The FR mobile run used `http://localhost:4173/fr/` with the mobile command above.

| Page | Form factor | Performance | Accessibility | Best practices | SEO |
| --- | --- | ---: | ---: | ---: | ---: |
| `/` | mobile simulated | 88 | 100 | 100 | 100 |
| `/fr/` | mobile simulated | 91 | 100 | 100 | 100 |
| `/` | desktop preset | 100 | 100 | 100 | 100 |

Reports: `home-mobile.json`, `fr-mobile.json`, `home-desktop.json`. All three include the four categories above.

Notes:

- Mobile uses Lighthouse's simulated Slow 4G + 4x CPU profile. Desktop uses `--preset=desktop`.
- Home mobile ran three times (88, 90, 88) and FR mobile three times (91, 93, 90); the committed reports are the median runs (88 EN, 91 FR). Host load moves the mobile score; earlier local runs measured 94 for both mobile pages.
- This is a local `vite preview` run, not GitHub Pages. TTFB and CDN behaviour differ in production.
- The reports are generated artifacts; re-run them after any change to the shell, fonts, analytics or hero.
