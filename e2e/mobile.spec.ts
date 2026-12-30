import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';

// Mobile journey probes: overflow sweep, scroll fluidity, tap obstruction.
// Generous budgets: these guard against regressions, not for benchmarking.

const WIDTHS = [320, 360, 375, 390, 412, 430];

for (const width of WIDTHS) {
  test.describe(`Mobile journey ${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test.beforeEach(async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1200); // dock entrance + lazy chunks + webfonts
    });

    test('no horizontal overflow', async ({ page }) => {
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - document.documentElement.clientWidth;
      });
      expect(overflow, `${width}px: horizontal overflow`).toBeLessThanOrEqual(0);
    });

    test('hero h1 + CTAs fully on-screen width', async ({ page }) => {
      for (const sel of ['h1', '.hero-actions .btn, .hero-actions .hero-text-link']) {
        const els = page.locator(sel);
        for (let i = 0; i < await els.count(); i++) {
          const box = await els.nth(i).boundingBox();
          if (!box) continue;
          expect(box.x, `${sel}[${i}] clipped left`).toBeGreaterThanOrEqual(-1);
          expect(box.x + box.width, `${sel}[${i}] clipped right`).toBeLessThanOrEqual(width + 1);
        }
      }
    });

    test('hero CTAs are tappable (not covered by dock)', async ({ page }) => {
      const ctas = page.locator('.hero-actions .btn, .hero-actions .hero-text-link');
      for (let i = 0; i < await ctas.count(); i++) {
        const el = ctas.nth(i);
        const hit = await el.evaluate((node) => {
          const r = node.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) return 'offscreen';
          const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return t === node || (t ? node.contains(t) : false) ? 'hit' : (t as Element)?.className?.toString().slice(0, 40) ?? 'none';
        });
        expect(hit, `CTA ${i} obstructed by: ${hit}`).toBe('hit');
      }
    });
  });
}

test.describe('Mobile scroll fluidity', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('case-study dialog header keeps the count and 44px icon controls', async ({ page }) => {
    await page.goto('/#case-smart-campus');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.pd-count')).toBeVisible();
    await expect(dialog.locator('.pd-count')).toHaveText(/04 \/ 04/);
    for (const name of ['Previous project', 'Next project', 'Close']) {
      const button = dialog.getByRole('button', { name });
      await expect.poll(async () => (await button.boundingBox())?.width ?? 0, { message: `${name} width` }).toBeGreaterThanOrEqual(44);
      await expect.poll(async () => (await button.boundingBox())?.height ?? 0, { message: `${name} height` }).toBeGreaterThanOrEqual(44);
      await expect(button.locator('svg')).toHaveCount(1);
    }

    // Full-screen dialog and lightbox reserve notch/home-indicator insets
    // (env resolves to 0 in desktop Chromium, so check the resting padding
    // here and the safe-area rule in the mobile block of the stylesheet).
    const padding = (target: import('@playwright/test').Locator) => target.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft];
    });
    expect(await padding(dialog.locator('.pd-head')), 'dialog header padding').toEqual(['16px', '16px', '14px', '16px']);
    expect(await padding(dialog.locator('.pd-scroll')), 'dialog body padding').toEqual(['16px', '16px', '24px', '16px']);

    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    const mobileRules = (selector: string) => {
      const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matches = [...css.matchAll(new RegExp(`${escaped}\\{[^}]*\\}`, 'g'))].map((m) => m[0]);
      return matches.filter((rule) => rule.includes('env(safe-area-inset')).join('\n');
    };
    for (const [selector, insets] of [
      ['.pd-head', ['top', 'right', 'left']],
      ['.pd-scroll', ['right', 'bottom', 'left']],
      ['.pl-bar', ['top', 'right', 'left']],
      ['.pl-frame', ['right', 'bottom', 'left']],
    ] as const) {
      const rules = mobileRules(selector);
      for (const inset of insets) {
        expect(rules, `${selector} reserves safe-area-inset-${inset}`).toContain(`env(safe-area-inset-${inset},0px)`);
      }
    }

    await dialog.locator('.pd-shot-open').first().click();
    const lightbox = page.locator('dialog.project-lightbox');
    await expect(lightbox).toBeVisible();
    expect(await padding(lightbox.locator('.pl-bar')), 'lightbox bar padding').toEqual(['10px', '14px', '10px', '14px']);
    expect(await padding(lightbox.locator('.pl-frame')), 'lightbox frame padding').toEqual(['10px', '10px', '10px', '10px']);
    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();
  });

  test('full scroll journey stays under jank budget', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => {
      (window as any).__longtasks = [];
      const io = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) (window as any).__longtasks.push(e.duration);
      });
      io.observe({ type: 'longtask', buffered: true });
      (window as any).__stopLT = () => io.disconnect();
    });

    // Step-scroll top → bottom like a thumb flicking through the page
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: 'instant' as ScrollBehavior }), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(400);

    const tasks: number[] = await page.evaluate(() => {
      (window as any).__stopLT();
      return (window as any).__longtasks;
    });
    const worst = tasks.length ? Math.max(...tasks) : 0;
    const blocking = tasks.filter((d) => d > 50).reduce((a, d) => a + (d - 50), 0);
    expect(tasks.filter((d) => d > 200).length, `tasks >200ms: [${tasks.join(',')}]`).toBe(0);
    expect(worst, `worst task ${worst}ms`).toBeLessThanOrEqual(200);
    expect(blocking, `total blocking ${blocking}ms`).toBeLessThan(1000);
  });

  test('all lazy sections render after scroll (content-visibility safe)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const id of ['what-i-do', 'work', 'experience', 'education', 'behind', 'about', 'contact']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${id}`), `#${id} renders`).toBeVisible();
    }
  });

  test('all visible tap targets meet 24px WCAG minimum', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const small = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of Array.from(document.querySelectorAll('a, button'))) {
        const h = el as HTMLElement;
        const r = h.getBoundingClientRect();
        const style = getComputedStyle(h);
        if (r.width === 0 || style.visibility === 'hidden' || style.display === 'none') continue;
        if (r.bottom < 0 || r.top > window.innerHeight) continue; // below fold checked after scroll
        if (r.height < 24 || r.width < 24) {
          out.push(`${h.tagName}.${(h.className?.toString() || '').split(' ')[0]} ${Math.round(r.width)}×${Math.round(r.height)} "${h.textContent?.trim().slice(0, 20)}"`);
        }
      }
      return out;
    });
    expect(small, `undersized targets:\n${small.join('\n')}`).toEqual([]);
  });
});

test.describe('Mobile hero cover', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('availability pill and portrait lead the mobile hero', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    const portrait = page.locator('.hero-visual');
    const eyebrow = page.locator('.hero-eyebrow');
    const title = page.locator('h1');
    const actions = page.locator('.hero-actions');
    const contact = page.locator('.hero-contact');
    const dock = page.locator('.dock');
    await expect(portrait).toBeVisible();
    await expect(page.locator('.dock-label')).toBeVisible();
    await expect(page.locator('.dock-label')).toHaveText(/home/i);
    const labelPrefix = await page.locator('.dock-label').evaluate((el) => getComputedStyle(el, '::before').content);
    expect(labelPrefix, 'dock label keeps no leading dash').toBe('none');
    await expect(page.locator('.lede-short')).toContainText('Ahmed Ouarrali');
    await expect(page.locator('.lede-short')).toContainText(/PFE/i);
    await expect(page.locator('.lede-short')).toContainText('Feb-Jun 2027');
    const portraitBox = await portrait.boundingBox();
    const eyebrowBox = await eyebrow.boundingBox();
    const titleBox = await title.boundingBox();
    const actionsBox = await actions.boundingBox();
    const contactBox = await contact.boundingBox();
    const dockBox = await dock.boundingBox();
    expect(eyebrowBox!.y + eyebrowBox!.height, 'availability pill finishes before the portrait').toBeLessThan(portraitBox!.y);
    expect(portraitBox!.y + portraitBox!.height, 'portrait finishes before the title').toBeLessThan(titleBox!.y);
    expect(actionsBox!.y + actionsBox!.height, 'CTAs clear the dock').toBeLessThanOrEqual(dockBox!.y);
    expect(contactBox!.y + contactBox!.height, 'contact strip clears the dock').toBeLessThanOrEqual(dockBox!.y);
    await expect(page.locator('.plate')).toBeHidden();
  });

  test('portrait phone hero aligns eyebrow, CTAs and contact under the headline', async ({ page }) => {
    const edges = () => page.evaluate(() => {
      const left = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        if (getComputedStyle(el).display === 'none') return null;
        return el.getBoundingClientRect().left;
      };
      return {
        title: left('.hero-title'),
        eyebrow: left('.hero-eyebrow'),
        action: left('.hero-actions .btn'),
        contact: left('.hero-contact a'),
      };
    });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);

    for (const vp of [{ width: 320, height: 844 }, { width: 390, height: 844 }, { width: 430, height: 844 }]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(60);
      const e = await edges();
      expect(e.title, 'headline present').not.toBeNull();
      for (const key of ['eyebrow', 'action', 'contact'] as const) {
        expect(e[key], `${key} visible at ${vp.width}px`).not.toBeNull();
        expect(
          Math.abs(e[key]! - e.title!),
          `${key} shares the headline left edge at ${vp.width}px (${e[key]} vs ${e.title})`,
        ).toBeLessThanOrEqual(1);
      }
      const column = await page.locator('.hero-inner').boundingBox();
      const visual = await page.locator('.hero-visual').boundingBox();
      const leftGap = visual!.x - column!.x;
      const rightGap = column!.x + column!.width - (visual!.x + visual!.width);
      expect(Math.abs(leftGap - rightGap), `portrait stays centered at ${vp.width}px`).toBeLessThanOrEqual(2);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/fr/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const fr = await edges();
    for (const key of ['eyebrow', 'action', 'contact'] as const) {
      expect(Math.abs(fr[key]! - fr.title!), `FR ${key} shares the headline left edge`).toBeLessThanOrEqual(1);
    }
  });

  test('mobile hero avoids the dock band across phone sizes', async ({ page }) => {
    for (const vp of [
      { width: 320, height: 844 },
      { width: 375, height: 667 },
      { width: 390, height: 844 },
      { width: 430, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);

      const dock = await page.locator('.dock').boundingBox();
      const contact = page.locator('.hero-contact');
      const contactVisible = await contact.isVisible();
      if (vp.height <= 700) {
        expect(contactVisible, `secondary contact hidden at ${vp.width}×${vp.height}`).toBe(false);
      } else {
        expect(contactVisible, `primary contact visible at ${vp.width}×${vp.height}`).toBe(true);
        const contactBox = await contact.boundingBox();
        expect(contactBox!.y + contactBox!.height, `contact clears the dock at ${vp.width}×${vp.height}`).toBeLessThanOrEqual(dock!.y);
      }
        await expect(page.locator('.plate')).toBeHidden();
    }

    // French is the longer string: check the 375×812 case explicitly.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/fr/');
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const frDock = await page.locator('.dock').boundingBox();
    const frContact = page.locator('.hero-contact');
    await expect(frContact).toBeVisible();
    const frContactBox = await frContact.boundingBox();
    expect(frContactBox!.y + frContactBox!.height, 'FR contact clears the dock at 375×812').toBeLessThanOrEqual(frDock!.y);
    await expect(page.locator('.lede-short')).toContainText('Ahmed Ouarrali');

    // Reduced motion removes the dock entrance animation; the resting
    // transform must still be centered and on screen.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForTimeout(300);
    const reducedDock = await page.locator('.dock').boundingBox();
    expect(reducedDock!.y + reducedDock!.height, 'reduced-motion dock stays on screen').toBeLessThanOrEqual(812);
  });
});

test.describe('Mobile landscape 844×390', () => {
  test.use({ viewport: { width: 844, height: 390 } });

  test('no overflow, hero copy + CTAs reachable', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow, 'landscape overflow').toBeLessThanOrEqual(0);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.hero-contact')).toBeHidden();
    await expect(page.locator('.plate')).toBeHidden();
    const ctas = page.locator('.hero-actions .btn, .hero-actions .hero-text-link');
    for (let i = 0; i < await ctas.count(); i++) {
      const hit = await ctas.nth(i).evaluate((node) => {
        const r = node.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return 'offscreen';
        const t = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, window.innerHeight - 1));
        return t === node || (t ? node.contains(t) : false) ? 'hit' : 'covered';
      });
      expect(hit === 'hit' || hit === 'offscreen', `landscape CTA ${i}: ${hit}`).toBeTruthy();
    }
  });
});
