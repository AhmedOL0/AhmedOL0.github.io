import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility (WCAG 2.2)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('has no auto-playing media', async ({ page }) => {
    const videos = await page.locator('video[autoplay]').count();
    const audios = await page.locator('audio[autoplay]').count();
    expect(videos).toBe(0);
    expect(audios).toBe(0);
  });

  test('all images have alt text', async ({ page }) => {
    const images = page.locator('img');
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const alt = await img.getAttribute('alt');
      expect(alt, `Image ${i} missing alt`).not.toBeNull();
      const isDecorative = await img.evaluate((el) => {
        return !!el.closest('[aria-hidden="true"]');
      });
      if (isDecorative) {
        expect(alt, `Image ${i} decorative but should have empty alt`).toBe('');
      } else {
        expect(alt!.length, `Image ${i} has empty alt`).toBeGreaterThan(0);
      }
    }
  });

  test('form inputs have associated labels', async ({ page }) => {
    const inputs = page.locator('input:not([type="hidden"]), textarea');
    const count = await inputs.count();
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledBy = await input.getAttribute('aria-labelledby');
      const hasLabel = id ? await page.locator(`label[for="${id}"]`).count() > 0 : false;
      expect(
        hasLabel || !!ariaLabel || !!ariaLabelledBy,
        `Input ${i} (id=${id}) has no associated label`
      ).toBeTruthy();
    }
  });

  test('skip-to-content link exists and is focusable', async ({ page }) => {
    const skipLink = page.locator('a[href="#main"]').first();
    await expect(skipLink).toBeAttached();
    await skipLink.focus();
    await expect(skipLink).toBeVisible();
  });

  test('navigation is labelled and has no serious axe violations', async ({ page }) => {
    // Two homepage themes plus twelve static pages: a full axe pass takes ~28s
    // in Firefox, too close to the default 30s budget under parallel load.
    test.slow();
    const nav = page.locator('[role="navigation"]');
    await expect(nav).toHaveAttribute('aria-label');

    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}.reveal,.reveal-left,.reveal-right,.reveal-scale,.stagger-item{opacity:1!important;transform:none!important}' });
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
    for (const theme of ['light', 'dark'] as const) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      await page.waitForTimeout(100);
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious, `${theme}: ${JSON.stringify(serious, null, 2)}`).toEqual([]);
    }

    await page.locator('.cv-menu > summary').click();
    const menuResults = await new AxeBuilder({ page }).withTags(tags).analyze();
    const menuSerious = menuResults.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(menuSerious, `CV menu: ${JSON.stringify(menuSerious, null, 2)}`).toEqual([]);

    // Static case-study pages have their own landmarks and the demo overlay.
    for (const path of ['/work/procureflow/', '/fr/work/procureflow/', '/work/medicare/', '/fr/work/medicare/', '/work/fittrack/', '/fr/work/fittrack/', '/work/smart-campus/', '/fr/work/smart-campus/', '/work/smart-summarizer/', '/fr/work/smart-summarizer/', '/work/cane-counting/', '/fr/work/cane-counting/']) {
      await page.goto(path);
      const staticResults = await new AxeBuilder({ page }).withTags(tags).analyze();
      const staticSerious = staticResults.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(staticSerious, `${path}: ${JSON.stringify(staticSerious, null, 2)}`).toEqual([]);
    }
  });

  test('headings follow sequential order (h1 → h2 → h3)', async ({ page }) => {
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').allInnerTexts();
    const levels = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        .map(h => parseInt(h.tagName[1]));
    });

    let prevLevel = 0;
    for (let i = 0; i < levels.length; i++) {
      const level = levels[i];
      if (prevLevel > 0) {
        expect(
          level,
          `Heading "${headings[i]}" (h${level}) follows h${prevLevel}: must not skip levels`
        ).toBeLessThanOrEqual(prevLevel + 1);
      }
      prevLevel = level;
    }
  });

  test('decorative elements are hidden from assistive tech', async ({ page }) => {
    const decorative = page.locator('[aria-hidden="true"]');
    const count = await decorative.count();
    expect(count).toBeGreaterThan(0);
  });

  test('mobile contents sheet is labelled, returns focus, and passes axe while open', async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const chip = page.locator('.dock-contents');
    await expect(chip).toBeVisible();
    await expect(chip).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(chip).toHaveAttribute('aria-expanded', 'false');
    await expect(chip).toHaveAccessibleName(/Table of contents, Home/i);
    await chip.click();
    await expect(chip).toHaveAttribute('aria-expanded', 'true');
    const dialog = page.locator('dialog.contents-sheet');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName('Contents');
    await expect(dialog.locator('a.cs-item[aria-current="location"]')).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(chip).toHaveAttribute('aria-expanded', 'false');
    await expect(chip).toBeFocused();
  });

  test('focus indicators are visible on interactive elements', async ({ page }) => {
    const link = page.locator('a.btn').first();
    await link.focus();
    const outline = await link.evaluate(el => {
      const style = window.getComputedStyle(el);
      return style.outlineStyle || style.outline;
    });
    expect(outline).not.toBe('none');
  });

  test('dock items keep a visible focus indicator (outline:none override)', async ({ page }) => {
    const dockLink = page.locator('.dock a').first();
    await dockLink.focus();
    const outlineStyle = await dockLink.evaluate(el => window.getComputedStyle(el).outlineStyle);
    expect(outlineStyle, 'dock link focus outline').not.toBe('none');
  });

  test('lang attribute is set on html element', async ({ page }) => {
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang).toBeTruthy();
    expect(['en', 'fr']).toContain(lang);
  });

  test('color scheme meta tag is present', async ({ page }) => {
    const meta = page.locator('meta[name="color-scheme"]');
    await expect(meta).toBeAttached();
  });

  test('keyboard tab order starts at skip link and hits only interactive stops', async ({ page, browserName }) => {
    const order: string[] = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => {
        const a = document.activeElement as HTMLElement | null;
        if (!a) return 'NONE';
        const cls = (typeof a.className === 'string' ? a.className : '').split(' ')[0];
        const label = (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 28);
        return `${a.tagName}.${cls}:${label}`;
      }));
    }
    if (browserName === 'webkit') {
      // WebKit (like Safari) skips links in Tab navigation by default.
      // Verify the skip link is focusable programmatically instead.
      await page.locator('a.skip-link').focus();
      const focused = await page.evaluate(() => document.activeElement?.className ?? '');
      expect(focused, 'skip link is focusable').toContain('skip-link');
    } else {
      expect(order[0], 'first stop is the skip link').toContain('A.skip-link');
    }
    for (const stop of order) {
      expect(stop, `non-interactive tab stop: ${stop}`).toMatch(/^(A|BUTTON|INPUT|TEXTAREA|SUMMARY)/);
    }
    expect(order, 'no keyboard trap in first stops').not.toContain('NONE');
  });

  test('design tokens resolve to real values (no self-referencing variables)', async ({ page }) => {
    // Regression: var(--x) defined as var(--x) invalidates every consumer.
    const btn = page.locator('.hero-actions .btn-gold');
    const colors = await btn.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { color: cs.color, bg: cs.backgroundColor };
    });
    expect(colors.color, 'gold button text must differ from its background').not.toBe(colors.bg);

    const dur = await page.locator('.dock a').first().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(dur.split(',')[0].trim(), 'transitions must resolve (easing tokens valid)').not.toBe('0s');

    await page.locator('#contact').scrollIntoViewIfNeeded();
    const submit = page.locator('#contact button[type="submit"]');
    await expect(submit).toBeEnabled();
    await submit.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#contact-name')).toHaveAttribute('aria-invalid', 'true');
    // Light theme in this suite: danger token resolves to #b91c1c.
    // Poll: border-color transitions over 200ms, so first samples blend.
    await expect
      .poll(async () => page.locator('#contact-name').evaluate((el) => getComputedStyle(el).borderColor), { timeout: 5000 })
      .toBe('rgb(185, 28, 28)');
  });
});
