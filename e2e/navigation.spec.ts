import { test, expect } from '@playwright/test';

test.describe('Navigation & Interaction', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('smooth scroll to sections via dock', async ({ page }) => {
    const dockLinks = page.locator('.dock a[href^="#"]');
    const count = await dockLinks.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const href = await dockLinks.nth(i).getAttribute('href');
      if (href === '#top') continue;
      await page.evaluate((h) => {
        const link = document.querySelector(`.dock a[href="${h}"]`);
        if (link) (link as HTMLElement).click();
      }, href);
      await page.waitForTimeout(600);
      const section = page.locator(href!);
      await expect(section).toBeAttached();
    }
  });

  test('theme toggle switches dark/light mode', async ({ page }) => {
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    const toggleBtn = page.locator('button[aria-label*="light"], button[aria-label*="dark"]').first();
    await toggleBtn.click();
    await page.waitForTimeout(400);

    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);
  });

  test('theme toggle switches immediately under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    const toggleBtn = page.locator('button[aria-label*="light"], button[aria-label*="dark"]').first();
    await toggleBtn.click();

    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);
    await expect(page.locator('.theme-icon-sun')).toHaveCSS('transition-duration', '0s');
  });

  test('theme icon swaps its sun and moon layers instantly with no blur', async ({ page }) => {
    await page.addInitScript(() => { try { localStorage.setItem('ao-theme', 'dark'); } catch { /* ignore */ } });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    const sun = page.locator('.theme-icon-sun');
    const moon = page.locator('.theme-icon-moon');
    await expect(sun).toHaveCSS('opacity', '1');
    await expect(moon).toHaveCSS('opacity', '0');
    await expect(sun).toHaveCSS('filter', 'none');
    await expect(moon).toHaveCSS('filter', 'none');
    await expect(sun).toHaveCSS('transition-duration', '0s');
    const vtName = await page.locator('.theme-icon').evaluate((el) => getComputedStyle(el).getPropertyValue('view-transition-name'));
    expect(vtName, 'theme icon opts out of View Transitions').toBe('none');

    await page.locator('.iconbtn-glass').click();
    await expect(sun).toHaveCSS('opacity', '0');
    await expect(moon).toHaveCSS('opacity', '1');
  });

  test('language switcher changes content', async ({ page }) => {
    const initialTitle = await page.locator('h1').innerText();
    await expect(page.locator('.lede-full')).toContainText('final-year internship (PFE), Feb-Jun 2027');

    const frBtn = page.locator('.langsw button', { hasText: 'FR' });
    await frBtn.click();
    await page.waitForTimeout(300);

    const frTitle = await page.locator('h1').innerText();
    expect(frTitle).not.toBe(initialTitle);
    await expect(page.locator('.lede-full')).toContainText('stage de fin d’études (PFE), février-juin 2027');
    await expect(page).toHaveURL(/\/fr\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/fr\/$/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /ingénieur/);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /ingénieur/i);

    const enBtn = page.locator('.langsw button', { hasText: 'EN' });
    await enBtn.click();
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/$/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /full-stack engineer/);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /full-stack engineer/);
    expect(await page.locator('h1').innerText()).toBe(initialTitle);

    // The URL owns the language: a stale stored preference must not render
    // French on the English path while canonical/hreflang say English.
    await page.evaluate(() => localStorage.setItem('ao-lang', 'fr'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toContainText('I build Java backends');
  });

  test('work shows three main case studies and a collapsed more-projects list', async ({ page }) => {
    await page.evaluate(() => document.querySelector('#work')?.scrollIntoView());
    await page.waitForTimeout(400);
    await expect(page.locator('#work .work-grid > .card')).toHaveCount(3);
    const other = page.locator('#work details.work-other');
    await expect(other).not.toHaveAttribute('open', '');
    await expect(other.locator('summary')).toContainText(/more projects|autres projets/i);
    await expect(other.locator('.work-other-row')).toHaveCount(4);
    await other.locator('summary').click();
    await expect(other).toHaveAttribute('open', '');
    await expect(other.locator('.work-other-row')).toHaveCount(4);
    const campus = page.locator('#work-campus');
    await expect(campus.locator('.tags')).toContainText('Flutter');
    await expect(campus.locator('.tags')).not.toContainText('Laravel');
    const campusLink = campus.locator('.card-actions a[href="/work/smart-campus/"]');
    await expect(campusLink).toHaveCount(1);
    await expect(campusLink).not.toHaveAttribute('target', '_blank');
    await other.locator('.work-other-row').first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // The first other project has no screenshots: no empty gallery chrome.
    await expect(dialog.locator('.pd-gallery-note')).toHaveCount(0);
    await expect(dialog.locator('.pd-count')).toHaveCount(0);
    await expect(dialog.locator('.pd-nav')).toHaveCount(0);
  });

  test('contact form fields are interactive', async ({ page }) => {
    await page.locator('a[href="#contact"]').first().click();
    await page.waitForTimeout(600);

    const nameInput = page.locator('#contact-name');
    await nameInput.fill('Test User');
    await expect(nameInput).toHaveValue('Test User');

    const emailInput = page.locator('#contact-email');
    await emailInput.fill('test@example.com');
    await expect(emailInput).toHaveValue('test@example.com');

    const msgInput = page.locator('#contact-message');
    await msgInput.fill('Hello from Playwright');
    await expect(msgInput).toHaveValue('Hello from Playwright');
  });

  test('back-to-top button gets show class on scroll', async ({ page }) => {
    const toTopBtn = page.locator('#toTop');
    await expect(toTopBtn).toBeAttached();

    // Before scroll: no .show class
    const initialClass = await toTopBtn.getAttribute('class');
    expect(initialClass, 'no show class at top').not.toContain('show');

    // Scroll well past the 700px threshold
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(500);
    const scrolledClass = await toTopBtn.getAttribute('class');
    expect(scrolledClass, 'hidden while scrolling down').not.toContain('show');

    // Scroll up: use waitForFunction instead of fixed timeout for Firefox compat
    await page.evaluate(() => window.scrollTo(0, 1500));
    await page.waitForFunction(
      () => document.getElementById('toTop')?.classList.contains('show'),
      { timeout: 2000 },
    );
    expect(await toTopBtn.getAttribute('class'), 'show class after scrolling up').toContain('show');
  });

  test('back-to-top returns scroll and focus to the hero heading', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, 1800));
    await page.waitForFunction(() => Math.round(window.scrollY) === 1800);
    await page.evaluate(() => new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    }));
    await page.evaluate(() => window.scrollTo(0, 1400));
    const toTopBtn = page.locator('#toTop');
    await expect(toTopBtn).toHaveClass(/show/);
    await toTopBtn.click();
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
    await expect.poll(() => page.evaluate(() => document.activeElement?.id ?? '')).toBe('hero-title');
  });

  test('full-stack and QA CV downloads resolve on both language routes', async ({ page }) => {
    for (const path of ['/', '/fr/']) {
      await page.goto(path);
      const cvLinks = page.locator('a[href*="CV_Ahmed_Ouarrali"][download]');
      await expect(cvLinks.first()).toBeAttached();
      const hrefs = await cvLinks.evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).href));
      for (const file of [
        'CV_Ahmed_Ouarrali_EN.pdf',
        'CV_Ahmed_Ouarrali_FR.pdf',
        'CV_Ahmed_Ouarrali_QA_EN.pdf',
        'CV_Ahmed_Ouarrali_QA_FR.pdf',
      ]) {
        expect(hrefs.some((href) => href.includes(file)), `${file} link present on ${path}`).toBe(true);
      }
      for (const href of [...new Set(hrefs)]) {
        const response = await page.request.get(href);
        expect(response.ok(), `${href} resolves`).toBe(true);
      }
    }
  });

  test('pre-paint init respects saved theme and URL language', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ao-theme', 'light');
      localStorage.setItem('ao-lang', 'fr');
    });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    // The URL owns the language; a stale saved preference must not override it.
    await expect(html).toHaveAttribute('lang', 'en');
    await expect(html).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('.langsw button.active')).toHaveText('EN');

    await page.goto('/fr/');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(html).toHaveAttribute('lang', 'fr');
    await expect(page.locator('.langsw button.active')).toHaveText('FR');
  });
});

test('anchor links reach a section that mounts after the click', async ({ page }) => {
  // Simulate a slow lazy chunk: the hero CTA is usable before #work exists.
  await page.route('**/assets/Work-*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto('/');
  await page.locator('.hero-actions .btn').first().click();
  await expect(page.locator('#work')).toBeAttached();
  await expect
    .poll(async () => page.evaluate(() => Math.round(document.getElementById('work')?.getBoundingClientRect().top ?? 9999)))
    .toBeLessThan(200);
});
