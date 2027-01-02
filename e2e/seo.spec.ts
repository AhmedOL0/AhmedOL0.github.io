import { test, expect } from '@playwright/test';

test.describe('SEO & Meta', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('raw HTML contains crawlable portfolio content', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();
    const html = await response.text();
    expect(html).toContain('Ahmed Ouarrali');
    expect(html).toContain('OdemLab');
    expect(html).toContain('Zorium');
    expect(html).toContain('ahmedouarrali12@gmail.com');
    expect(html).toContain('CV_Ahmed_Ouarrali_EN.pdf');
    expect(html).toContain('/work/odemlab/');
    expect(html).toContain('/work/procureflow/');
    expect(html).toContain('/work/medicare/');
    expect(html).toContain('/work/fittrack/');
    expect(html).toContain('/work/smart-campus/');
    expect(html).toContain('/work/smart-summarizer/');
    expect(html).toContain('/work/cane-counting/');
    expect(html).toContain('250 integration tests');
    expect(html).toContain('92.3% line and 75.1% branch coverage');
    expect(html).toContain('85 Vitest tests and 121 Playwright runs');
    expect(html).not.toContain('643 automated tests');
    expect(html).toContain('e19cfc2');
    expect(html, 'phone stays off the public page').not.toContain('645372099');

    const notFound = await request.get('/404.html');
    expect(notFound.ok()).toBeTruthy();
    const notFoundHtml = await notFound.text();
    expect(notFoundHtml).toContain('404');
    expect(notFoundHtml).toContain('Page not found');
    expect(notFoundHtml).toContain('Cette page');
    expect(notFoundHtml).not.toContain('Dossier not found');
    expect(notFoundHtml, '404 must not auto-redirect').not.toContain('location.replace');

    const llms = await request.get('/llms.txt');
    expect(llms.ok()).toBeTruthy();
    const llmsText = await llms.text();
    expect(llmsText).toContain('## Experience');
    expect(llmsText).toContain('Zorium');
    expect(llmsText).toContain('#case-odemlab');
    expect(llmsText).toContain('Interactive case-study dialogs');
    expect(llmsText).toContain('ProcureFlow release status');
    expect(llmsText).toContain('e19cfc2');
    expect(llmsText).toContain('85 Vitest tests and 121 Playwright runs');
    expect(llmsText).not.toContain('643 automated tests');
    expect(llmsText).toContain('pull/125');
    expect(llmsText).toContain('pull/126');

    const portfolio = await request.get('/portfolio.json');
    expect(portfolio.ok()).toBeTruthy();
    const data = await portfolio.json();
    expect(data.role).toContain('Java');
    expect(data.experience).toHaveLength(4);
    expect(data.projects[0].caseStudy).toContain('#case-odemlab');
    expect(data.projects[1].releaseTagged).toBe('2026-11-29');
    expect(data.projects[1].releaseChecklist).toBe('unsigned');
    expect(data.projects[1].newerCandidate).toBe(false);
    expect(data.projects[1].statusSource.main).toContain('e19cfc2');
    expect(data.projects[1].statusSource.qaPassPr).toContain('pull/125');
    expect(data.projects[1].statusSource.errorContractPr).toContain('pull/126');
    expect(data.projects[1].qualityEvidence.automatedTestExecutions).toBe(643);
    expect(data.projects[1].qualityEvidence.automatedTests).toBeUndefined();
    expect(data.projects[1].qualityEvidence.countsNote).toContain('85 Vitest tests and 121 Playwright runs');

    const metaDesc = (html: string) => html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    const expectStaticMeta = (html: string, label: string) => {
      const desc = metaDesc(html);
      expect(desc.length, `${label} description length`).toBeGreaterThan(50);
      expect(desc.length, `${label} description length`).toBeLessThanOrEqual(160);
      expect(html, `${label} role string`).not.toContain('Java 21 / Spring Boot');
    };

    const note = await request.get('/work/odemlab/index.html');
    expect(note.ok()).toBeTruthy();
    const noteHtml = await note.text();
    expectStaticMeta(noteHtml, 'odemlab EN');
    expect(noteHtml).toContain('OdemLab');
    expect(noteHtml).toContain('Server-side totals');
    expect(noteHtml).toContain('OpenAPI');
    expect(noteHtml).toContain('52 DTOs');
    expect(noteHtml).toContain('generated schemas');
    expect(noteHtml).toContain('companion note');
    expect(noteHtml).toContain('Flyway');
    expect(noteHtml).toContain('sandbox');
    expect(noteHtml).toContain('upgrade-path');
    expect(noteHtml).toContain('/work/odemlab/engineering-gaps/');
    expect(noteHtml).toContain('/assets/work/gallery/odemlab-site.webp');
    expect(noteHtml).toContain('hreflang="fr"');

    const gaps = await request.get('/work/odemlab/engineering-gaps/index.html');
    expect(gaps.ok()).toBeTruthy();
    const gapsHtml = await gaps.text();
    expectStaticMeta(gapsHtml, 'odemlab gaps EN');
    expect(gapsHtml).toContain('generated');
    expect(gapsHtml).toContain('ArchUnit');
    expect(gapsHtml).toContain('Redis');
    expect(gapsHtml).toContain('shared state');
    expect(gapsHtml).toContain('hreflang="fr"');

    const fr = await request.get('/fr/');
    expect(fr.ok()).toBeTruthy();
    const frHtml = await fr.text();
    expect(frHtml).toContain('<html lang="fr"');
    expect(frHtml).toContain('Ingénieur Full-Stack');
    expect(frHtml).toContain('hreflang="fr"');
    expect(frHtml).toContain('https://ahmedol0.github.io/fr/');
    expect(frHtml).toContain('Stage de fin');
    expect(frHtml).toContain('/fr/work/medicare/');
    expect(frHtml).toContain('/fr/work/fittrack/');
    expect(frHtml).toContain('/fr/work/smart-campus/');
    expect(frHtml).toContain('/fr/work/smart-summarizer/');
    expect(frHtml).toContain('/fr/work/cane-counting/');
    expect(frHtml).toContain('85 tests Vitest et 121 exécutions Playwright');
    expect(frHtml).not.toContain('643 tests automatisés');

    const noteFr = await request.get('/fr/work/odemlab/index.html');
    expect(noteFr.ok()).toBeTruthy();
    const noteFrHtml = await noteFr.text();
    expectStaticMeta(noteFrHtml, 'odemlab FR');
    expect(noteFrHtml).toContain('Commandes, contrats et migrations');
    expect(noteFrHtml).toContain('Ce que je ferais autrement');
    expect(noteFrHtml).toContain('/assets/work/gallery/odemlab-site.webp');
    expect(noteFrHtml).toContain('hreflang="en"');

    const gapsFr = await request.get('/fr/work/odemlab/engineering-gaps/index.html');
    expect(gapsFr.ok()).toBeTruthy();
    const gapsFrHtml = await gapsFr.text();
    expectStaticMeta(gapsFrHtml, 'odemlab gaps FR');
    expect(gapsFrHtml).toContain('contrat est fermé');
    expect(gapsFrHtml).toContain('52 DTO');
    expect(gapsFrHtml).toContain('ArchUnit');
    expect(gapsFrHtml).toContain('hreflang="en"');

    const pf = await request.get('/work/procureflow/index.html');
    expect(pf.ok()).toBeTruthy();
    const pfHtml = await pf.text();
    expectStaticMeta(pfHtml, 'procureflow EN');
    expect(pfHtml).toContain('release gates');
    expect(pfHtml).toContain('250 integration tests');
    expect(pfHtml).toContain('187 unit and ArchUnit tests');
    expect(pfHtml).toContain('92.29% line and 75.10% branch');
    expect(pfHtml).toContain('85 Vitest tests and 121 Playwright runs');
    expect(pfHtml).not.toContain('643 automated tests');
    expect(pfHtml).not.toContain('643 automated test executions');
    expect(pfHtml).toContain('NO-GO');
    expect(pfHtml).toContain('Facts and sources');
    expect(pfHtml).toContain('release candidate');
    expect(pfHtml).toContain('29 November 2026');
    expect(pfHtml).toContain('still unsigned');
    expect(pfHtml).toContain('Java 25 LTS');
    expect(pfHtml).toContain('Spring Boot 4.2.1');
    expect(pfHtml).toContain('e19cfc2');
    expect(pfHtml).toContain('pull/125');
    expect(pfHtml).toContain('pull/126');
    expect(pfHtml).toContain('actions/runs/52139948742');
    expect(pfHtml).toContain('actions/runs/52139948703');
    expect(pfHtml).toContain('/assets/work/gallery/procureflow-dashboard.webp');
    expect(pfHtml).toContain('demo-shell');
    expect(pfHtml).toContain('demo-play');
    expect(pfHtml).toContain('demo-controls');
    expect(pfHtml).toContain('demo-seek');
    expect(pfHtml).toContain('demo-toggle');
    expect(pfHtml).toContain('/work/demo.js');
    expect(pfHtml).toContain('procureflow-demo.mp4');
    expect(pfHtml).toContain('procureflow-demo.webm');
    expect(pfHtml).toContain('docs/operations/release-checklist.md');
    expect(pfHtml).toContain('Tag v0.1.0');
    expect(pfHtml).toContain('hreflang="fr"');

    const pfFr = await request.get('/fr/work/procureflow/index.html');
    expect(pfFr.ok()).toBeTruthy();
    const pfFrHtml = await pfFr.text();
    expectStaticMeta(pfFrHtml, 'procureflow FR');
    expect(pfFrHtml).toContain('gates de release');
    expect(pfFrHtml).toContain('250 tests');
    expect(pfFrHtml).toContain('92,29 % de lignes et 75,10 % de branches');
    expect(pfFrHtml).toContain('85 tests Vitest et 121 exécutions Playwright');
    expect(pfFrHtml).not.toContain('643 tests automatisés');
    expect(pfFrHtml).not.toContain('643 exécutions de tests automatisés');
    expect(pfFrHtml).toContain('NO-GO');
    expect(pfFrHtml).toContain('Faits et sources');
    expect(pfFrHtml).toContain('release candidate');
    expect(pfFrHtml).toContain('29 novembre 2026');
    expect(pfFrHtml).toContain('Java 25 LTS');
    expect(pfFrHtml).toContain('Spring Boot 4.2.1');
    expect(pfFrHtml).toContain('e19cfc2');
    expect(pfFrHtml).toContain('pull/125');
    expect(pfFrHtml).toContain('pull/126');
    expect(pfFrHtml).toContain('actions/runs/52139948742');
    expect(pfFrHtml).toContain('actions/runs/52139948703');
    expect(pfFrHtml).toContain('/assets/work/gallery/procureflow-dashboard.webp');
    expect(pfFrHtml).toContain('demo-shell');
    expect(pfFrHtml).toContain('demo-play');
    expect(pfFrHtml).toContain('demo-controls');
    expect(pfFrHtml).toContain('demo-seek');
    expect(pfFrHtml).toContain('demo-toggle');
    expect(pfFrHtml).toContain('/work/demo.js');
    expect(pfFrHtml).toContain('procureflow-demo.mp4');
    expect(pfFrHtml).toContain('procureflow-demo.webm');
    expect(pfFrHtml).toContain('hreflang="en"');

    const secondary = [
      { slug: 'medicare', en: 'A clinic workflow with three role spaces.', fr: 'Un parcours de cabinet avec trois espaces.' },
      { slug: 'fittrack', en: 'Training programmes, sessions and health data.', fr: 'Programmes, séances et données de santé.' },
      { slug: 'smart-campus', en: 'A campus app that starts at the room door.', fr: 'Une application de campus qui commence à la porte.' },
      { slug: 'smart-summarizer', en: 'Turning course PDFs into study tools.', fr: 'Transformer des PDF de cours en outils d’étude.' },
      { slug: 'cane-counting', en: 'Counting canes on a production line.', fr: 'Compter des cannes sur une ligne de production.' },
    ];
    for (const page of secondary) {
      const en = await request.get(`/work/${page.slug}/index.html`);
      expect(en.ok(), `${page.slug} EN exists`).toBeTruthy();
      const enHtml = await en.text();
      expectStaticMeta(enHtml, `${page.slug} EN`);
      expect(enHtml).toContain('<html lang="en"');
      expect(enHtml).toContain(`https://ahmedol0.github.io/work/${page.slug}/`);
      expect(enHtml).toContain(`https://ahmedol0.github.io/fr/work/${page.slug}/`);
      expect(enHtml).toContain(page.en);
      expect(enHtml).toContain('/work/note.css');
      expect(enHtml).toContain('hreflang="fr"');

      const fr = await request.get(`/fr/work/${page.slug}/index.html`);
      expect(fr.ok(), `${page.slug} FR exists`).toBeTruthy();
      const frHtml = await fr.text();
      expectStaticMeta(frHtml, `${page.slug} FR`);
      expect(frHtml).toContain('<html lang="fr"');
      expect(frHtml).toContain(`https://ahmedol0.github.io/fr/work/${page.slug}/`);
      expect(frHtml).toContain(`https://ahmedol0.github.io/work/${page.slug}/`);
      expect(frHtml).toContain(page.fr);
      expect(frHtml).toContain('/work/note.css');
      expect(frHtml).toContain('hreflang="en"');
    }

    for (const project of data.projects.slice(2)) {
      expect(project.caseStudyPage, `${project.title} static page`).toContain('/work/');
      expect(project.caseStudyPageFr, `${project.title} FR static page`).toContain('/fr/work/');
    }
    expect(llmsText).toContain('/work/medicare/');
    expect(llmsText).toContain('/work/fittrack/');
    expect(llmsText).toContain('/work/smart-campus/');
    expect(llmsText).toContain('/work/smart-summarizer/');
    expect(llmsText).toContain('/work/cane-counting/');

    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.ok()).toBeTruthy();
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain('/work/odemlab/');
    expect(sitemapText).toContain('/work/odemlab/engineering-gaps/');
    expect(sitemapText).toContain('/work/procureflow/');
    expect(sitemapText).toContain('/work/medicare/');
    expect(sitemapText).toContain('/work/fittrack/');
    expect(sitemapText).toContain('/work/smart-campus/');
    expect(sitemapText).toContain('/work/smart-summarizer/');
    expect(sitemapText).toContain('/work/cane-counting/');
    expect(sitemapText).toContain('/fr/');
  });

  test('page has a title', async ({ page }) => {
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
    expect(title).toContain('Ahmed');
  });

  test('meta description is present and within length', async ({ page }) => {
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc).toBeTruthy();
    expect(desc!.length).toBeGreaterThan(50);
    expect(desc!.length).toBeLessThanOrEqual(160);
  });

  test('canonical URL is set', async ({ page }) => {
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toBeAttached();
    const href = await canonical.getAttribute('href');
    expect(href).toContain('ahmedol0.github.io');
  });

  test('Open Graph tags are present', async ({ page }) => {
    await expect(page.locator('meta[property="og:type"]')).toBeAttached();
    await expect(page.locator('meta[property="og:title"]')).toBeAttached();
    await expect(page.locator('meta[property="og:description"]')).toBeAttached();
  });

  test('Twitter card tags are present', async ({ page }) => {
    await expect(page.locator('meta[name="twitter:card"]')).toBeAttached();
    await expect(page.locator('meta[name="twitter:title"]')).toBeAttached();
    await expect(page.locator('meta[name="twitter:description"]')).toBeAttached();
  });

  test('structured data (JSON-LD) is valid', async ({ page }) => {
    const jsonLd = page.locator('script[type="application/ld+json"]');
    await expect(jsonLd).toBeAttached();
    const content = await jsonLd.innerText();
    const data = JSON.parse(content);
    // @graph shape: ProfilePage + WebSite + Person nodes
    const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data];
    const byType = (t: string) => nodes.find((n: any) => n['@type'] === t);
    expect(byType('ProfilePage'), 'ProfilePage node present').toBeTruthy();
    expect(byType('WebSite'), 'WebSite node present').toBeTruthy();
    const person = byType('Person');
    expect(person, 'Person node present').toBeTruthy();
    expect(person.name).toContain('Ahmed');
    expect(person.jobTitle).toBeTruthy();
    expect(person.knowsAbout.length).toBeGreaterThan(0);
  });

  test('robots meta allows indexing', async ({ page }) => {
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('index');
    expect(robots).toContain('follow');
  });

  test('favicon is present', async ({ page }) => {
    const favicon = page.locator('link[rel="icon"]');
    await expect(favicon).toBeAttached();
  });

  test('web manifest is linked', async ({ page }) => {
    const manifest = page.locator('link[rel="manifest"]');
    await expect(manifest).toBeAttached();
  });

  test('viewport meta is set for mobile', async ({ page }) => {
    const viewport = await page.locator('meta[name="viewport"]').getAttribute('content');
    expect(viewport).toContain('width=device-width');
    expect(viewport).toContain('initial-scale=1');
  });

  test('theme-color meta is present', async ({ page }) => {
    const themeColor = page.locator('meta[name="theme-color"]');
    const count = await themeColor.count();
    expect(count).toBeGreaterThan(0);
  });
});
