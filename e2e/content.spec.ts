import { test, expect } from '@playwright/test';

// Content integrity: case-study composition renders for every project,
// in both languages, with human copy (no lorem/placeholder residue).
test.describe('Case-study content', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('#work .card').first().waitFor({ state: 'attached' });
  });

  for (const lang of ['EN', 'FR'] as const) {
    test(`every project card has a highlight (${lang})`, async ({ page }) => {
      if (lang === 'FR') {
        await page.locator('.langsw button', { hasText: 'FR' }).click();
        await page.waitForTimeout(500);
      }
      const cards = page.locator('#work .card');
      const count = await cards.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const card = cards.nth(i);
        // content-visibility:auto skips rendering off-screen subtrees (where
        // innerText reads empty). Scroll in-page like a real visitor (the
        // protocol-level scrollIntoViewIfNeeded does not trigger rendering in
        // WebKit) and read textContent, which is render-independent.
        await card.evaluate((el) => (el as HTMLElement).scrollIntoView({ block: 'center' }));
        await expect
          .poll(async () => ((await card.locator('.eh-label').textContent()) ?? '').trim().length, { message: `card ${i} highlight label renders` })
          .toBeGreaterThan(0);
        const text = (await card.locator('.eh-text').textContent()) ?? '';
        expect(text.trim().length, `card ${i} highlight text`).toBeGreaterThan(40);
        expect(text, `card ${i} no placeholder`).not.toMatch(/lorem|todo|tbd|xxx/i);
        await expect(card.locator('.card-actions a[href*="/work/"]'), `card ${i} has a static case study`).toHaveCount(1);
      }
    });
  }

  test('What I do names the private OdemLab work with a case-study link', async ({ page }) => {
    const section = page.locator('#what-i-do');
    await expect(section.locator('.cap-card')).toHaveCount(5);

    const enCard = section.locator('.cap-card', { hasText: 'OdemLab' });
    await expect(enCard).toHaveCount(1);
    await expect(enCard).toContainText('private skincare commerce platform');
    await expect(enCard).toContainText('Spring Boot order flow');
    await expect(enCard.locator('.cap-aside')).toContainText('Private team project');
    await expect(enCard.locator('.cap-aside')).toContainText('Four developers');
    await expect(enCard.locator('.cap-toggle')).toHaveCount(0);
    await expect(enCard.locator('.cap-note')).toContainText('Engineering note');
    await expect(enCard.locator('.cap-note')).toContainText('generated from OpenAPI schemas');
    await expect(enCard.locator('a[href="/work/odemlab/"]')).toHaveCount(1);

    await page.locator('.langsw button', { hasText: 'FR' }).click();
    await page.waitForTimeout(500);
    const frCard = page.locator('#what-i-do .cap-card', { hasText: 'OdemLab' });
    await expect(frCard).toHaveCount(1);
    await expect(frCard).toContainText('plateforme privée');
    await expect(frCard.locator('.cap-aside')).toContainText('Projet d’équipe privé');
    await expect(frCard.locator('.cap-aside')).toContainText('Quatre développeurs');
    await expect(frCard.locator('.cap-note')).toContainText('Note technique');
    await expect(frCard.locator('.cap-note')).toContainText('générés depuis les schémas OpenAPI');
    await expect(frCard.locator('a[href="/work/odemlab/"]')).toHaveCount(1);
  });

  test('engineering notes are opt-in and keep their copy', async ({ page }) => {
    const card = page.locator('#work .card').first();
    await card.evaluate((el) => (el as HTMLElement).scrollIntoView({ block: 'center' }));
    const notes = card.locator('details.case-notes');
    const summary = notes.locator('summary');
    await expect(notes).not.toHaveAttribute('open', '');
    await expect(notes.locator('.eh-text')).toBeHidden();

    await summary.scrollIntoViewIfNeeded();
    await expect(summary).toBeInViewport();
    // Trigger the disclosure directly: the Firefox/WebKit click can miss while
    // lazy layout is still settling.
    await summary.evaluate((el) => (el as HTMLElement).click());
    await expect(notes).toHaveAttribute('open', '');
    await expect(notes.locator('.eh-text')).toBeVisible();
  });

  test('project previews are real, lazy-loaded and described', async ({ page }) => {
    const previews = page.locator('#work .thumb--image .thumb-img');
    await expect(previews).toHaveCount(3);
    await expect(page.locator('#work .thumb-count')).toHaveCount(3);
    const firstCard = page.locator('#work .card').first();
    const next = firstCard.locator('.thumb-nav--next');
    await next.scrollIntoViewIfNeeded();
    await expect(next).toBeVisible();
    await next.evaluate((el) => (el as HTMLElement).click());
    await expect(firstCard.locator('.thumb-count-index')).toHaveText('02 / 06');
    for (let i = 0; i < 3; i++) {
      const img = previews.nth(i);
      await expect(img).toHaveAttribute('loading', 'lazy');
      const alt = (await img.getAttribute('alt')) ?? '';
      expect(alt.trim().length, `preview ${i} has meaningful alt text`).toBeGreaterThan(20);
    }
    await previews.first().evaluate((el) => (el as HTMLElement).scrollIntoView({ block: 'center' }));
    await expect
      .poll(() => previews.first().evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    const stage = firstCard.locator('.thumb-stage');
    await expect(stage, 'preview stage marks the loaded image ready').toHaveClass(/is-ready/);
    await expect.poll(() => previews.first().evaluate((el) => getComputedStyle(el).opacity), { message: 'preview fades in' }).toBe('1');
    expect(await previews.first().evaluate((el) => getComputedStyle(el).transitionProperty)).toContain('opacity');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(previews.first()).toHaveCSS('transition-property', 'none');
    await page.emulateMedia({ media: 'print' });
    await expect(previews.first(), 'print keeps previews visible').toHaveCSS('opacity', '1');
  });

  test('project dialog opens the full screen gallery and closes on Escape', async ({ page }) => {
    const explore = page.locator('#work .card').first().locator('.explore-project');
    await explore.scrollIntoViewIfNeeded();
    await expect(explore).toBeVisible();
    await explore.evaluate((el) => (el as HTMLElement).click());
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const backdropFilter = await dialog.evaluate((el) => {
      const style = getComputedStyle(el, '::backdrop');
      return `${style.backdropFilter} ${style.getPropertyValue('-webkit-backdrop-filter')}`;
    });
    expect(backdropFilter, 'project dialog backdrop uses a flat dim, not blur under the cursor').not.toContain('blur');
    await expect(dialog.locator('.pd-shot img')).toHaveCount(6);
    await expect(dialog.locator('.pd-shot img').first()).toHaveAttribute('loading', 'lazy');
    await expect(dialog.locator('.pd-case .pd-label')).toHaveCount(3);
    await expect(dialog.locator('.pd-problem .pd-label')).toHaveText('Problem');
    await expect(dialog.locator('.pd-problem p:not(.pd-label)')).toContainText('priced every order on the server');
    await expect(dialog.locator('.pd-stack .pd-label')).toHaveText('Technology stack');
    await expect(dialog.locator('.pd-stack thead th')).toHaveText(['Area', 'Tools and methods']);
    await expect(dialog.locator('.pd-stack tbody tr')).toHaveCount(3);
    await expect(dialog.locator('.pd-stack tbody')).toContainText('Java 21');
    await expect(dialog.locator('.pd-tags')).toHaveCount(0);
    await expect(dialog.locator('.pd-gallery-note')).toContainText('December 2026');
    await expect(dialog.locator('a[href="/work/odemlab/"]')).toHaveCount(1);
    await expect(dialog.locator('.pd-close')).toBeFocused();
    const magnetic = await page.evaluate(() => document.documentElement.classList.contains('has-magnetic-cursor'));
    if (magnetic) {
      await expect(dialog.locator('.dialog-cursor-ring')).toHaveCount(1);
      await expect(dialog.locator('.pd-close')).toHaveCSS('cursor', 'none');
      const rootCursor = await page.evaluate(() => getComputedStyle(document.documentElement).cursor);
      expect(rootCursor, 'native cursor stays hidden under the dialog cursor').toBe('none');
    } else {
      await expect(dialog.locator('.pd-close')).toHaveCSS('cursor', 'pointer');
      const rootCursor = await page.evaluate(() => getComputedStyle(document.documentElement).cursor);
      expect(rootCursor, 'native cursor is used on coarse pointers').not.toBe('none');
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('project dialog plays its exit state before closing', async ({ page }) => {
    await page.goto('/#case-procureflow');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const closing = await dialog.evaluate((el) => {
      const button = el.querySelector<HTMLButtonElement>('.pd-close');
      button?.click();
      return el.classList.contains('is-closing');
    });
    expect(closing).toBe(true);
    await expect(dialog).toBeHidden();
  });

  test('case study mode navigates projects and enlarges screens', async ({ page }) => {
    const explore = page.locator('#work .card').first().locator('.explore-project');
    await explore.scrollIntoViewIfNeeded();
    await expect(explore).toBeVisible();
    await explore.evaluate((el) => (el as HTMLElement).click());
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.pd-count')).toHaveText('01 / 04');
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('.pd-count')).toHaveText('02 / 04');
    await expect(dialog.locator('.pd-title')).toContainText('ProcureFlow');
    await expect(dialog.locator('.pd-problem p:not(.pd-label)')).toContainText('budget holds');
    await expect(dialog.locator('.pd-stack thead th')).toHaveText(['Area', 'Tools and methods']);
    await expect(dialog.locator('.pd-stack tbody tr')).toHaveCount(4);
    await expect(dialog.locator('.pd-stack tbody')).toContainText('Angular 21');
    await expect(dialog.locator('.pd-differently li')).toHaveCount(2);
    await expect(dialog.locator('.pd-differently-link')).toHaveAttribute('href', /case-study-facts\.md/);
    await expect(dialog.locator('.pd-links a')).toHaveCount(4);
    await expect(dialog.locator('.pd-links a[href="https://github.com/AhmedOL0/ProcureFlow"]')).toHaveCount(1);
    await expect(dialog.locator('.pd-links a[href*="actions/runs/52139948742"]')).toHaveCount(1);
    await expect(dialog.locator('.pd-links a[href*="releases/tag/v0.1.0"]')).toHaveCount(1);
    await expect(dialog.locator('.pd-case')).toContainText('Solo full-stack');
    await expect(dialog.locator('.pd-case')).toContainText('250 integration tests');
    await expect(dialog.locator('.pd-case')).toContainText('187 unit/ArchUnit');
    await expect(dialog.locator('.pd-case')).toContainText('92.3% line');
    await expect(dialog.locator('.pd-case')).toContainText('75.1% branch');
    await expect(dialog.locator('.pd-case')).toContainText('121 Playwright runs');
    await expect(dialog.locator('.pd-differently')).toContainText('29 November 2026');
    await expect(dialog.locator('.pd-differently')).toContainText('Java 25 LTS');
    await expect(dialog.locator('.pd-differently')).toContainText('Spring Boot 4.2.1');
    await expect(dialog.locator('.pd-differently')).toContainText('no newer candidate or tag');
    await expect(dialog.locator('.pd-differently')).toContainText('NO-GO');
    await expect(dialog.locator('.pd-label').filter({ hasText: 'What shipped' })).toHaveCount(1);
    const galleryNoteSize = await dialog.locator('.pd-gallery-note').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(galleryNoteSize, 'gallery note is readable').toBeGreaterThanOrEqual(11.5);

    await dialog.locator('.pd-shot-open').first().click();
    const lightbox = page.locator('dialog.project-lightbox');
    await expect(lightbox).toBeVisible();
    const lightboxBackdrop = await lightbox.evaluate((el) => {
      const style = getComputedStyle(el, '::backdrop');
      return `${style.backdropFilter} ${style.getPropertyValue('-webkit-backdrop-filter')}`;
    });
    expect(lightboxBackdrop, 'lightbox backdrop uses a flat dim, not blur under the cursor').not.toContain('blur');
    await expect(lightbox.locator('.pl-count')).toHaveText('01 / 06');
    await page.keyboard.press('ArrowRight');
    await expect(lightbox.locator('.pl-count')).toHaveText('02 / 06');
    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('every project dialog pairs Problem framing with a grouped stack table', async ({ page }) => {
    const cases = [
      { slug: 'odemlab', rows: 3 },
      { slug: 'procureflow', rows: 4 },
      { slug: 'medical', rows: 3 },
      { slug: 'fittrack', rows: 4 },
      { slug: 'smart-campus', rows: 4 },
      { slug: 'smart-summarizer', rows: 3 },
      { slug: 'iot', rows: 3 },
    ] as const;
    await page.goto('/');
    for (const item of cases) {
      await page.goto(`/#case-${item.slug}`);
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const problem = dialog.locator('.pd-problem');
      await expect(problem.locator('.pd-label')).toHaveText('Problem');
      const problemText = (await problem.locator('p:not(.pd-label)').innerText()).trim();
      expect(problemText.length, `${item.slug} has a real Problem paragraph`).toBeGreaterThan(80);
      const stack = dialog.locator('.pd-stack');
      await expect(stack.locator('thead th')).toHaveText(['Area', 'Tools and methods']);
      await expect(stack.locator('tbody tr')).toHaveCount(item.rows);
      await expect(stack.locator('tbody th').first()).not.toBeEmpty();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      // Let the native close event unmount the exited dialog before deep-linking
      // to the next case study (the close event dispatches asynchronously).
      await expect(dialog).toHaveCount(0);
    }
  });

  test('contact brief starts with Period and reflows from four columns to one', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const rows = page.locator('.contact-brief-rows > div');
    const grid = page.locator('.contact-brief-rows');
    await grid.scrollIntoViewIfNeeded();
    await expect(rows).toHaveCount(4);
    await expect(rows.locator('dt')).toHaveText(['Period', 'Roles', 'Location', 'Reply']);
    await expect(rows.first().locator('dd')).toHaveText('Feb-Jun 2027');
    const trackCount = () => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
    expect(await trackCount(), 'desktop brief has four columns').toBe(4);
    await page.setViewportSize({ width: 800, height: 900 });
    expect(await trackCount(), 'tablet brief has two columns').toBe(2);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await trackCount(), 'mobile brief collapses to one column').toBe(1);

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/fr/');
    await page.locator('.contact-brief-rows').scrollIntoViewIfNeeded();
    await expect(page.locator('.contact-brief-rows > div dt')).toHaveText(['Période', 'Rôles', 'Localisation', 'Réponse']);
    await expect(page.locator('.contact-brief-rows > div').first().locator('dd')).toHaveText('Fév.-juin 2027');
  });

  test('direct email links prefill a locale-appropriate PFE subject', async ({ page }) => {
    const enSubject = 'mailto:ahmedouarrali12@gmail.com?subject=PFE%202027%20internship%20enquiry';
    const frSubject = 'mailto:ahmedouarrali12@gmail.com?subject=Demande%20de%20stage%20PFE%202027';
    await page.locator('#contact .direct').scrollIntoViewIfNeeded();
    const enMailtos = await page.locator('a[href^="mailto:"]').evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(enMailtos.length, 'English page exposes direct email links').toBeGreaterThanOrEqual(3);
    for (const href of enMailtos) expect(href, 'EN mailto prefills the subject').toBe(enSubject);
    await expect(page.locator('.hero-contact a[href^="mailto:"]')).toHaveAttribute('href', enSubject);
    await expect(page.locator('.direct-link[href^="mailto:"]')).toHaveAttribute('href', enSubject);
    await expect(page.locator('a.footer-social-icon[href^="mailto:"]')).toHaveAttribute('href', enSubject);

    await page.goto('/fr/');
    await page.locator('#contact .direct').scrollIntoViewIfNeeded();
    const frMailtos = await page.locator('a[href^="mailto:"]').evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(frMailtos.length, 'French page exposes direct email links').toBeGreaterThanOrEqual(3);
    for (const href of frMailtos) expect(href, 'FR mailto prefills the subject').toBe(frSubject);
    await expect(page.locator('.hero-contact a[href^="mailto:"]')).toHaveAttribute('href', frSubject);
    await expect(page.locator('.direct-link[href^="mailto:"]')).toHaveAttribute('href', frSubject);

    const enRaw = await (await page.request.get('/')).text();
    expect(enRaw, 'noscript fallback carries the EN subject').toContain(enSubject);
    expect(enRaw, 'noscript fallback uses no dash glyphs').not.toMatch(/[\u2014\u2013]/);
    const frRaw = await (await page.request.get('/fr/')).text();
    expect(frRaw, 'noscript fallback carries the FR subject').toContain(frSubject);
    expect(frRaw, 'noscript fallback uses no dash glyphs').not.toMatch(/[\u2014\u2013]/);
    const enNote = await (await page.request.get('/work/medicare/index.html')).text();
    expect(enNote, 'static note carries the EN subject').toContain(enSubject);
    const frNote = await (await page.request.get('/fr/work/medicare/index.html')).text();
    expect(frNote, 'static note carries the FR subject').toContain(frSubject);
  });

  test('static case studies show Problem framing, a grouped stack table and prefilled subjects', async ({ page }) => {
    await page.goto('/work/medicare/');
    await expect(page.getByRole('heading', { level: 2, name: 'Problem', exact: true })).toHaveCount(1);
    const enTable = page.locator('.stack-table');
    await expect(enTable.locator('thead th')).toHaveText(['Area', 'Tools and methods']);
    await expect(enTable.locator('tbody tr')).toHaveCount(3);
    await expect(enTable).toContainText('PHP, Laravel, MySQL');
    expect(await page.locator('dt').allTextContents()).not.toContain('Stack');
    await expect(page.locator('.links a[href^="mailto:"]')).toHaveAttribute(
      'href',
      'mailto:ahmedouarrali12@gmail.com?subject=PFE%202027%20internship%20enquiry',
    );

    await page.goto('/fr/work/procureflow/');
    await expect(page.getByRole('heading', { level: 2, name: 'Problème', exact: true })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 2, name: 'Stack technologique', exact: true })).toHaveCount(1);
    const frTable = page.locator('.stack-table');
    await expect(frTable.locator('thead th')).toHaveText(['Domaine', 'Outils et méthodes']);
    await expect(frTable.locator('tbody tr')).toHaveCount(4);
    await expect(frTable).toContainText('Angular 21');
    await expect(page.locator('.links a[href^="mailto:"]')).toHaveAttribute(
      'href',
      'mailto:ahmedouarrali12@gmail.com?subject=Demande%20de%20stage%20PFE%202027',
    );

    const noteCss = await (await page.request.get('/work/note.css')).text();
    expect(noteCss, 'static note styles use shapes, not dash bullets').not.toMatch(/[\u2014\u2013]/);
    const gaps = await (await page.request.get('/work/odemlab/engineering-gaps/index.html')).text();
    expect(gaps).toContain('<h2>Problem</h2>');
    expect(gaps).toContain('class="stack-table"');
    expect(gaps).not.toContain('<dt>Stack</dt>');
    const odem = await (await page.request.get('/work/odemlab/index.html')).text();
    expect(odem).not.toContain('class="stack"');
    expect(odem).toContain('checkout, import and the mobile scan');
  });

  test('static notes, fallbacks, 404 and llms ship without dash, dot or arrow glyphs', async ({ request }) => {
    const routes = [
      '/',
      '/fr/',
      '/404.html',
      '/llms.txt',
      '/work/procureflow/index.html',
      '/fr/work/procureflow/index.html',
      '/work/odemlab/engineering-gaps/index.html',
      '/fr/work/odemlab/engineering-gaps/index.html',
      '/work/note.css',
    ];
    for (const route of routes) {
      const response = await request.get(route);
      expect(response.ok(), `${route} exists`).toBeTruthy();
      const body = await response.text();
      expect(body, `${route} em/en dashes`).not.toMatch(/[\u2014\u2013]/);
      expect(body, `${route} middle dots`).not.toMatch(/\u00b7/);
      expect(body, `${route} arrow glyphs`).not.toMatch(/[\u2190-\u21ff\u2713\u2717]/);
      expect(body, `${route} glyph entities`).not.toMatch(/&(?:rarr|larr|uarr|darr|crarr|middot|nearr|check|times);/);
    }

    const procureflow = await (await request.get('/work/procureflow/index.html')).text();
    expect(procureflow, 'play overlay icon span is empty').toMatch(/class="demo-play-icon"[^>]*><\/span>/);
    expect(procureflow, 'download metadata uses parentheses, not a separator dot').toContain('MP4 (2.2 MB)');
  });

  test('case study deep links open directly and clear on close', async ({ page }) => {
    await page.goto('/#case-procureflow');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.pd-title')).toContainText('ProcureFlow');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page).not.toHaveURL(/#case-/);

    // A shared #work-* link must open the collapsed disclosure and land on it.
    await page.goto('/#work-medical');
    await expect(page.locator('#work details.work-other')).toHaveAttribute('open', '');
    await expect
      .poll(async () => page.evaluate(() => {
        const el = document.getElementById('work-medical');
        return el ? Math.round(el.getBoundingClientRect().top) : 9999;
      }), { timeout: 5000 })
      .toBeLessThan(200);
  });

  test('a case study without screens opens without gallery chrome', async ({ page }) => {
    await page.goto('/#case-medical');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.pd-title')).toContainText('MediCare');
    await expect(dialog.locator('.pd-gallery-note')).toHaveCount(0);
    await expect(dialog.locator('.pd-count')).toHaveCount(0);
    await expect(dialog.locator('.pd-nav')).toHaveCount(0);
  });

  test('Talk about this project closes the dialog and lands on the contact section', async ({ page }) => {
    const explore = page.locator('#work .card .explore-project').first();
    await explore.scrollIntoViewIfNeeded();
    // Trigger the control directly: the Firefox/WebKit click can miss while the
    // card's carousel is still settling (same pattern as the carousel test).
    await explore.evaluate((el) => (el as HTMLElement).click());
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.locator('.pd-actions .btn-gold').click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#contact$/);
    await expect
      .poll(async () => page.evaluate(() => {
        const el = document.getElementById('contact');
        return el ? Math.round(el.getBoundingClientRect().top) : 9999;
      }), { timeout: 5000 })
      .toBeLessThan(200);
    // Talking about the project carries its title into the message instead of losing it.
    await expect.poll(async () => page.locator('#contact-message').inputValue(), { timeout: 5000 }).toContain('OdemLab');
  });

  test('print media reveals lazy sections and closed notes', async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
    await expect
      .poll(() => page.locator('#work').evaluate((el) => getComputedStyle(el).contentVisibility))
      .toBe('visible');
    await expect(page.locator('#work details.case-notes').first()).toHaveAttribute('open', '');
    const summaryDisplay = await page
      .locator('#work details.case-notes summary')
      .first()
      .evaluate((el) => getComputedStyle(el).display);
    expect(summaryDisplay).toBe('none');
  });

  test('hero contact strip exposes direct channels', async ({ page }) => {
    const strip = page.locator('.hero-contact');
    await expect(strip).toBeVisible();
    await expect(strip.locator('a[href^="mailto:"]')).toContainText('@');
    await expect(strip.locator('a[href^="tel:"]')).toHaveCount(0);
  });

  test('direct contact rows offer copy confirmation', async ({ page }) => {
    await page.locator('#contact .direct').scrollIntoViewIfNeeded();
    const btn = page.locator('.copy-btn').first();
    await expect(btn).toContainText('Copy');
    await btn.focus();
    await expect(btn).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(btn).toContainText('Copied');
    await expect(btn).toHaveClass(/is-confirmed/);
    const ring = await btn.evaluate((el) => {
      const probe = document.createElement('div');
      probe.style.color = 'var(--sage)';
      document.body.appendChild(probe);
      const sage = getComputedStyle(probe).color;
      probe.remove();
      const cs = getComputedStyle(el, '::after');
      return {
        content: cs.content,
        animation: cs.animationName,
        border: cs.borderTopColor,
        sage,
      };
    });
    expect(ring.content, 'confirmed copy renders a ring').toBe('""');
    expect(ring.animation, 'confirmed ring is static, not a pulse').toBe('none');
    expect(ring.border, 'confirmed ring uses the status sage').toBe(ring.sage);
    const mailBox = await page.locator('#contact a.direct-link[href^="mailto:"]').boundingBox();
    expect(Math.round(mailBox!.height), 'email link keeps a 44px tap target').toBeGreaterThanOrEqual(44);
    const copyBox = await btn.boundingBox();
    expect(Math.round(copyBox!.width), 'copy action keeps a 44px tap target').toBeGreaterThanOrEqual(44);
    expect(Math.round(copyBox!.height), 'copy action keeps a 44px tap target').toBeGreaterThanOrEqual(44);
    const privacy = (await page.locator('.contact-privacy').textContent()) ?? '';
    expect(privacy).toContain('GoatCounter');
    expect(privacy).toContain('performance/error');
  });

  test('no fabricated-role language anywhere', async ({ page }) => {
    const body = (await page.content()).toLowerCase();
    for (const phrase of ['lead architect', 'principal engineer', 'dental prosthetics', '10x engineer']) {
      expect(body, `must not contain "${phrase}"`).not.toContain(phrase);
    }
    await page.locator('#about').scrollIntoViewIfNeeded();
    const about = (await page.locator('#about').textContent()) ?? '';
    expect(about, 'interests are factual').toContain('Martial arts');
    expect(about, 'unsupported chess chip removed').not.toContain('Chess');
    expect(about, 'unsupported system-design chip removed').not.toContain('System design');
    expect(about, 'status is precise').toContain('v0.1.0 release candidate');
    expect(about, 'post-tag focus is named').toContain('API error handling');
    expect(about, 'stack modernization is named').toContain('Java 25');
  });

  test('no em or en dashes or hype words in rendered copy', async ({ page }) => {
    // Render everything first: content-visibility skips off-screen subtrees.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(80);
    }
    const text = await page.evaluate(() => document.body.innerText);
    expect(text, 'no em dashes in UI copy').not.toContain('\u2014');
    expect(text, 'no en dashes in UI copy').not.toContain('\u2013');
    expect(text, 'no middle-dot separators in UI copy').not.toContain('\u00b7');
    for (const word of ['delve', 'tapestry', 'seamless', 'cutting-edge', 'cutting edge', 'game-changer', 'nestled', 'vibrant', 'elevate', 'supercharge']) {
      expect(text.toLowerCase(), `no hype word "${word}"`).not.toContain(word);
    }

    // Visible copy is already dash-free; the decorative marks that sit before
    // or between words must not imitate a dash either.
    const glyphs = await page.evaluate(() => {
      const pseudo = (selector: string, which: '::before' | '::after') => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const cs = getComputedStyle(el, which);
        return { content: cs.content, width: cs.width, height: cs.height };
      };
      const tags = document.querySelector('.tags');
      return {
        tagRule: pseudo('.tags span', '::after'),
        tagGap: tags ? getComputedStyle(tags).columnGap : null,
        highlightLead: pseudo('.eh-label', '::before'),
        whenLead: pseudo('.job .when', '::before'),
        bullet: pseudo('.job li', '::before'),
      };
    });
    expect(glyphs.tagRule?.content, 'card tags use space, not a dash tick').toBe('none');
    expect(parseFloat(glyphs.tagGap ?? '0'), 'card tags keep clear column spacing').toBeGreaterThanOrEqual(12);
    expect(glyphs.highlightLead?.content, 'engineering label has no leading dash').toBe('none');
    expect(glyphs.whenLead?.content, 'dateline has no leading dash').toBe('none');
    expect(glyphs.bullet?.content, 'job bullets draw a shape').toBe('""');
    expect(glyphs.bullet?.width, 'job bullet is a diamond, not a 1px dash').toBe(glyphs.bullet?.height);
  });

  test('French mode leaks no untranslated copy', async ({ page }) => {
    await page.locator('.langsw button', { hasText: 'FR' }).click();
    await page.waitForTimeout(500);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(80);
    }
    const text = await page.evaluate(() => document.body.innerText);
    expect(text, 'no dash separators in FR UI copy').not.toMatch(/[\u2014\u2013]/);
    expect(text, 'no middle-dot separators in FR UI copy').not.toContain('\u00b7');
    for (const phrase of ['shipped', 'Morocco', 'Send message', 'Your name', 'case studies']) {
      expect(text, `FR page must not contain EN copy "${phrase}"`).not.toContain(phrase);
    }
  });
});
