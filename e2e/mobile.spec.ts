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
    expect(await padding(dialog.locator('.pd-head')), 'dialog header padding').toEqual(['14px', '16px', '12px', '16px']);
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

  test('case-study dialog stacks screenshots in one column on phones', async ({ page }) => {
    await page.goto('/#case-procureflow');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const gallery = await dialog.locator('.pd-gallery').evaluate((el) => {
      const cs = getComputedStyle(el);
      const shots = Array.from(el.querySelectorAll<HTMLElement>('.pd-shot'));
      return {
        columns: cs.columnCount,
        galleryWidth: Math.round(el.getBoundingClientRect().width),
        shotWidths: shots.map((shot) => Math.round(shot.getBoundingClientRect().width)),
        shotCount: shots.length,
      };
    });
    expect(gallery.columns, 'phone gallery is single column').toBe('1');
    expect(gallery.shotCount).toBeGreaterThan(1);
    for (const width of gallery.shotWidths) {
      expect(width, 'each screenshot spans the reading column').toBeGreaterThanOrEqual(gallery.galleryWidth - 1);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'dialog gallery adds no horizontal overflow').toBeLessThanOrEqual(0);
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

    // Step-scroll from top to bottom like a thumb flicking through the page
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

  test('scroll progress bar scales with transform instead of resizing', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const progress = page.locator('#progress');
    const read = () => progress.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        transform: cs.transform,
        width: cs.width,
        inlineWidth: (el as HTMLElement).style.width,
        inlineTransform: (el as HTMLElement).style.transform,
      };
    });
    const top = await read();
    expect(top.inlineWidth, 'no width writes per frame').toBe('');
    expect(top.inlineTransform, 'progress is a transform').toMatch(/^scaleX\(/);
    expect(top.width, 'bar spans the viewport').toBe('390px');
    expect(top.transform, 'bar starts retracted at the top').toBe('matrix(0, 0, 0, 1, 0, 0)');

    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' as ScrollBehavior }));
    await expect.poll(async () => Number(
      /scaleX\(([^)]+)\)/.exec((await read()).inlineTransform)?.[1] ?? 0,
    ), { timeout: 5000 }).toBeGreaterThan(0);
    const mid = Number(/scaleX\(([^)]+)\)/.exec((await read()).inlineTransform)?.[1] ?? 1);
    expect(mid, 'bar scales partially through the page').toBeLessThan(1);
  });

  test('timeline markers fill as the scroll line reaches each row', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const jobs = page.locator('#experience .job');
    await expect(jobs.first(), 'timeline mounted').toBeAttached();
    const total = await jobs.count();
    expect(total).toBeGreaterThan(1);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
    await expect.poll(() => page.locator('#experience .job.is-reached').count(), { timeout: 5000 }).toBe(0);

    await page.evaluate(() => document.querySelector('#experience')!.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }));
    await expect.poll(() => page.locator('#experience .job-marker-dot').last().evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(0);
    await page.evaluate(() => {
      const dots = document.querySelectorAll('#experience .job-marker-dot');
      const last = dots[dots.length - 1]!;
      const target = last.getBoundingClientRect().top - window.innerHeight * 0.2;
      window.scrollBy({ top: target, behavior: 'instant' as ScrollBehavior });
    });
    await expect.poll(() => page.locator('#experience .job.is-reached').count(), { timeout: 5000 }).toBe(total);
    await expect.poll(async () => page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;background-color:var(--gold)';
      document.body.appendChild(probe);
      const gold = getComputedStyle(probe).backgroundColor;
      probe.remove();
      const dot = document.querySelector('#experience .job.is-reached .job-marker-dot')!;
      return getComputedStyle(dot).backgroundColor === gold;
    }), { message: 'reached marker takes the gold fill', timeout: 5000 }).toBe(true);

    await page.evaluate(() => {
      const first = document.querySelector('#experience .job-marker-dot')!;
      const target = first.getBoundingClientRect().top - window.innerHeight * 0.5;
      window.scrollBy({ top: target, behavior: 'instant' as ScrollBehavior });
    });
    await expect.poll(async () => {
      const states = await jobs.evaluateAll((els) => els.map((el) => el.classList.contains('is-reached')));
      return states[0] === true && states[states.length - 1] === false;
    }, { timeout: 5000 }).toBe(true);
  });

  test('project screenshots span nearly the full card width on phones', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      const card = page.locator('#work .card').filter({ has: page.locator('.thumb--image') }).first();
      const img = card.locator('.thumb-img');
      await expect(img, `preview image mounted at ${width}px`).toBeAttached();
      await img.evaluate((el) => (el as HTMLElement).scrollIntoView({ block: 'center' }));
      await expect
        .poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth), { message: `preview image decoded at ${width}px` })
        .toBeGreaterThan(0);
      const stage = card.locator('.thumb-stage');
      await expect(stage, `preview stage mounted at ${width}px`).toHaveClass(/is-ready/);
      const m = await card.evaluate((el) => {
        const thumb = el.querySelector<HTMLElement>('.thumb')!.getBoundingClientRect();
        const img = el.querySelector<HTMLElement>('.thumb-img')!.getBoundingClientRect();
        const prev = el.querySelector<HTMLElement>('.thumb-nav--prev')!.getBoundingClientRect();
        const next = el.querySelector<HTMLElement>('.thumb-nav--next')!.getBoundingClientRect();
        const rel = (r: DOMRect) => ({
          left: r.left - thumb.left,
          right: r.right - thumb.left,
          width: r.width,
          height: r.height,
        });
        return {
          thumbWidth: thumb.width,
          thumbHeight: thumb.height,
          img: rel(img),
          prev: rel(prev),
          next: rel(next),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(m.overflow, `no horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
      expect(m.img.width, `screenshot fills the card width at ${width}px`).toBeGreaterThanOrEqual(m.thumbWidth * 0.87);
      expect(m.img.height, `screenshot keeps its aspect at ${width}px`).toBeGreaterThan(0);
      expect(m.img.left, `screenshot clears the card edge at ${width}px`).toBeGreaterThanOrEqual(8);
      expect(m.img.right, `screenshot stays inside the card at ${width}px`).toBeLessThanOrEqual(m.thumbWidth - 8);
      expect(Math.abs((m.img.left + m.img.right) / 2 - m.thumbWidth / 2), `screenshot centered at ${width}px`).toBeLessThanOrEqual(1);
      for (const [name, btn] of [['previous', m.prev], ['next', m.next]] as const) {
        expect(Math.round(btn.width), `${name} control width at ${width}px`).toBeGreaterThanOrEqual(44);
        expect(Math.round(btn.height), `${name} control height at ${width}px`).toBeGreaterThanOrEqual(44);
      }
      expect(m.prev.right - m.img.left, `previous control overlays the screenshot at ${width}px`).toBeGreaterThan(20);
      expect(m.img.right - m.next.left, `next control overlays the screenshot at ${width}px`).toBeGreaterThan(20);
      expect(m.prev.left, `previous control stays inside the card at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(m.next.right, `next control stays inside the card at ${width}px`).toBeLessThanOrEqual(m.thumbWidth);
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
    // Short landscape docks stay icon-only: the contents chip is hidden.
    await expect(page.locator('.dock-contents')).toBeHidden();
  });
});

test.describe('Mobile contents sheet', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('dock chip is a 44px tappable contents button above the dock', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const chip = page.locator('.dock-contents');
    await expect(chip).toBeVisible();
    const box = await chip.boundingBox();
    expect(box!.height, 'chip hit box height').toBeGreaterThanOrEqual(44);
    expect(box!.width, 'chip hit box width').toBeGreaterThanOrEqual(44);
    await expect(chip).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(chip).toHaveAttribute('aria-expanded', 'false');
    await expect(chip).toHaveAccessibleName(/table of contents/i);
    await expect(chip).toHaveAccessibleName(/home/i);
    await expect(page.locator('.dock-label')).toHaveText(/home/i);
    expect(await chip.evaluate((el) => getComputedStyle(el, '::before').display), 'chip hit-slop pseudo stays off').toBe('none');
    expect(await page.locator('.dock-label').evaluate((el) => getComputedStyle(el, '::before').content), 'dock label keeps no dash').toBe('none');
    const label = await page.locator('.dock-label').boundingBox();
    const dock = await page.locator('.dock').boundingBox();
    expect(label!.y + label!.height, 'visible label sits above the dock').toBeLessThanOrEqual(dock!.y);
  });

  test('chip and sheet rows give tactile press feedback', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const chip = page.locator('.dock-contents');
    const chipBox = await chip.boundingBox();
    await page.mouse.move(chipBox!.x + chipBox!.width / 2, chipBox!.y + chipBox!.height / 2);
    await page.mouse.down();
    await expect.poll(() => page.locator('.dock-label').evaluate((el) => getComputedStyle(el).opacity), { message: 'chip label press feedback' }).toBe('0.78');
    await page.mouse.up();
    const dialog = page.locator('dialog.contents-sheet');
    await expect(dialog).toBeVisible();

    const row = dialog.locator('.cs-item:not([aria-current])').first();
    expect(await row.evaluate((el) => getComputedStyle(el).backgroundColor), 'resting sheet row is transparent').toBe('rgba(0, 0, 0, 0)');
    const rowBox = await row.boundingBox();
    await page.mouse.move(rowBox!.x + rowBox!.width / 2, rowBox!.y + rowBox!.height / 2);
    await page.mouse.down();
    await expect.poll(() => row.evaluate((el) => getComputedStyle(el).backgroundColor), { message: 'sheet row press feedback' }).not.toBe('rgba(0, 0, 0, 0)');
    await page.mouse.up();
    await expect(dialog).toBeHidden();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#what-i-do');
  });

  test('contents sheet lists all eight sections with the active marker and default focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('.dock-contents').click();
    const dialog = page.locator('dialog.contents-sheet');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-labelledby', 'dock-contents-title');
    await expect(page.locator('#dock-contents-title')).toHaveText('Contents');
    await expect(page.locator('.dock-contents')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.dock-contents')).toHaveAttribute('aria-controls', 'dock-contents-sheet');

    const rows = dialog.locator('.cs-item');
    await expect(rows).toHaveCount(8);
    await expect(rows.locator('.cs-item-label')).toHaveText([
      'Home', 'What I Do', 'Work', 'Experience', 'Education', 'Tech Stack', 'About me', 'Contact',
    ]);
    expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
      '#top', '#what-i-do', '#work', '#experience', '#education', '#behind', '#about', '#contact',
    ]);
    await expect(dialog.locator('.cs-item[aria-current="location"]')).toHaveCount(1);
    await expect(dialog.locator('.cs-item[aria-current="location"] .cs-item-label')).toHaveText('Home');
    for (let i = 0; i < 8; i++) {
      const row = await rows.nth(i).boundingBox();
      expect(row!.height, `row ${i} height`).toBeGreaterThanOrEqual(44);
      expect(row!.x, `row ${i} left`).toBeGreaterThanOrEqual(0);
      expect(row!.x + row!.width, `row ${i} right`).toBeLessThanOrEqual(390);
    }
    const close = dialog.locator('.cs-close');
    const closeBox = await close.boundingBox();
    expect(closeBox!.width, 'close width').toBeGreaterThanOrEqual(44);
    expect(closeBox!.height, 'close height').toBeGreaterThanOrEqual(44);
    await expect(close).toHaveAccessibleName('Close contents');

    const panel = await dialog.locator('.cs-panel').evaluate((el) => {
      const probe = document.createElement('div');
      probe.style.background = 'var(--bg)';
      document.body.appendChild(probe);
      const bg = getComputedStyle(probe).backgroundColor;
      probe.remove();
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, expected: bg, shadow: cs.boxShadow, backdrop: cs.backdropFilter };
    });
    expect(panel.bg, 'sheet panel is opaque page stock').toBe(panel.expected);
    expect(panel.shadow, 'overlay stays flat with no floating shadow').toBe('none');
    expect(panel.backdrop, 'sheet panel has no blur').not.toContain('blur');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('dialog.contents-sheet')!, '::backdrop').backgroundColor), 'flat dim backdrop').toBe('rgba(8, 7, 6, 0.82)');
    expect(await page.evaluate(() => document.body.style.overflow), 'body scroll locked').toBe('hidden');
    expect(await page.evaluate(() => document.documentElement.classList.contains('has-project-dialog'))).toBe(true);
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('cs-close');

    await close.click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('.dock-contents')).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.body.style.overflow), 'scroll lock released').toBe('');
    expect(await page.evaluate(() => document.documentElement.classList.contains('has-project-dialog')), 'dialog cursor class released').toBe(false);
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('dock-contents');
  });

  test('contents sheet traps focus, closes on Escape and backdrop, and returns focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('.dock-contents').focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog.contents-sheet');
    await expect(dialog).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('cs-close');
    await page.keyboard.press('Shift+Tab');
    await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('href') ?? '')).toBe('#contact');
    await page.keyboard.press('Tab');
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('cs-close');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('.dock-contents')).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('dock-contents');

    await page.locator('.dock-contents').click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(6, 6);
    await expect(dialog).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('dock-contents');
  });

  test('choosing a section closes the sheet, navigates, and updates the chip label', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('.dock-contents').click();
    await page.locator('.cs-item', { hasText: 'Education' }).click();
    await expect(page.locator('dialog.contents-sheet')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#education');
    await expect.poll(() => page.locator('.dock-label').innerText()).toMatch(/education/i);
    await expect.poll(async () => page.locator('.dock-contents').getAttribute('aria-expanded')).toBe('false');
    // Education has no dock anchor: the pack stays unlit and the indicator hides.
    await expect(page.locator('.dock-item.active')).toHaveCount(0);
    await expect(page.locator('.dock-item[aria-current="location"]')).toHaveCount(0);
    await expect.poll(async () => page.locator('.dock-indicator').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    await expect
      .poll(() => page.evaluate(() => Math.abs(document.getElementById('education')!.getBoundingClientRect().top - 84)))
      .toBeLessThanOrEqual(8);
    // Let the hash-scroll landing correction settle before scrolling away.
    await page.waitForTimeout(300);

    // Back at the top, choosing an anchored section lights its dock item.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
    await expect(page.locator('.dock')).not.toHaveClass(/dock-hidden/);
    await page.locator('.dock-contents').click();
    await page.locator('.cs-item', { hasText: 'Work' }).click();
    await expect(page.locator('dialog.contents-sheet')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#work');
    await expect.poll(() => page.locator('.dock-label').innerText()).toMatch(/work/i);
    await expect.poll(async () => page.locator('.dock-item.active').getAttribute('href')).toBe('#work');
  });

  test('French contents sheet fits at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/fr/');
    await page.waitForLoadState('networkidle');
    await page.locator('.dock-contents').click();
    const dialog = page.locator('dialog.contents-sheet');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#dock-contents-title')).toHaveText('Sommaire');
    await expect(dialog.locator('.cs-item-label')).toHaveText([
      'Accueil', 'Ce que je fais', 'Projets', 'Parcours', 'Formation', 'Technologies', 'Profil', 'Contact',
    ]);
    await expect(dialog.locator('.cs-close')).toHaveAccessibleName('Fermer le sommaire');
    const fit = await dialog.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const rows = Array.from(el.querySelectorAll('.cs-item')).map((row) => row.getBoundingClientRect());
      const close = el.querySelector('.cs-close')!.getBoundingClientRect();
      return {
        top: r.top,
        bottom: r.bottom,
        vh: innerHeight,
        vw: innerWidth,
        rowHeights: rows.map((x) => Math.round(x.height)),
        rowRight: Math.max(...rows.map((x) => x.right)),
        close: [Math.round(close.width), Math.round(close.height)],
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(fit.overflow, '320px overflow with sheet open').toBeLessThanOrEqual(0);
    expect(fit.top).toBeGreaterThanOrEqual(0);
    expect(fit.bottom).toBeLessThanOrEqual(fit.vh);
    expect(fit.rowRight).toBeLessThanOrEqual(fit.vw);
    expect(Math.min(...fit.rowHeights), 'FR rows stay 44px').toBeGreaterThanOrEqual(44);
    expect(fit.close[0], 'FR close width').toBeGreaterThanOrEqual(44);
    expect(fit.close[1], 'FR close height').toBeGreaterThanOrEqual(44);
  });
});

test.describe('Mobile rhythm and clearance', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('hero, sections and footer share a 16px column with compact section rhythm', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    const read = () => page.evaluate(() => {
      document.querySelectorAll<HTMLElement>('.section-block').forEach((s) => { s.style.contentVisibility = 'visible'; });
      const sides = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const cs = getComputedStyle(el);
        return [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft];
      };
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        heroPad: sides('.hero-block'),
        sectionPad: sides('#work'),
        footerPad: sides('.footer-block'),
        h1Left: Math.round(document.querySelector('.hero-title')!.getBoundingClientRect().left),
        h2Left: Math.round(document.querySelector('#work h2')!.getBoundingClientRect().left),
        footerLeft: Math.round(document.querySelector('footer nav')!.getBoundingClientRect().left),
      };
    });

    const at = async (width: number, height: number) => {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(80);
      return read();
    };

    let r = await at(390, 844);
    expect(r.overflow, '390px overflow').toBeLessThanOrEqual(0);
    expect(r.heroPad, 'hero sides at 390px').toEqual([r.heroPad![0], '16px', r.heroPad![2], '16px']);
    expect(r.sectionPad, 'section rhythm at 390px').toEqual(['48px', '16px', '48px', '16px']);
    expect(r.footerPad, 'footer sides at 390px').toEqual([r.footerPad![0], '16px', r.footerPad![2], '16px']);
    expect(r.h1Left, 'H1 column at 390px').toBe(16);
    expect(r.h2Left, 'H2 column at 390px').toBe(16);
    expect(r.footerLeft, 'footer column at 390px').toBe(16);

    r = await at(430, 844);
    expect(r.sectionPad, 'section rhythm at 430px').toEqual(['56px', '16px', '56px', '16px']);
    expect(r.h1Left).toBe(16);
    expect(r.h2Left).toBe(16);

    r = await at(640, 800);
    expect(r.sectionPad, 'section rhythm at 640px').toEqual(['56px', '16px', '56px', '16px']);
    expect(r.h1Left).toBe(16);
    expect(r.h2Left).toBe(16);
    expect(r.overflow, '640px overflow').toBeLessThanOrEqual(0);

    r = await at(844, 390);
    expect(r.overflow, 'landscape overflow').toBeLessThanOrEqual(0);
    expect(r.sectionPad, 'landscape section rhythm').toEqual(['32px', '24px', '32px', '24px']);
    expect(r.heroPad![1], 'landscape hero side').toBe('24px');
    expect(r.footerPad![1], 'landscape footer side').toBe('24px');
  });

  test('smallest mobile metadata labels stay at 0.62rem or above', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await page.evaluate(() => document.fonts.ready);
      await page.locator('#what-i-do .cap-card .cap-spec').first().waitFor({ state: 'attached' });
      await page.locator('.stack-used-label').first().waitFor({ state: 'attached' });
      const meta = await page.evaluate(() => {
        document.querySelectorAll<HTMLElement>('.section-block').forEach((s) => { s.style.contentVisibility = 'visible'; });
        const spec = document.querySelector<HTMLElement>('#what-i-do .cap-card .cap-spec')!;
        const label = document.querySelector<HTMLElement>('.stack-used-label')!;
        const used = document.querySelector<HTMLElement>('.stack-used')!;
        return {
          specFont: parseFloat(getComputedStyle(spec).fontSize),
          labelFont: parseFloat(getComputedStyle(label).fontSize),
          labelDisplay: getComputedStyle(label).display,
          labelHeight: label.getBoundingClientRect().height,
          labelText: label.textContent?.trim() ?? '',
          usedLinks: used.querySelectorAll('a').length,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(meta.overflow, `no horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
      expect(meta.specFont, `capability spec size at ${width}px`).toBeGreaterThanOrEqual(9.9);
      expect(meta.labelFont, `stack label size at ${width}px`).toBeGreaterThanOrEqual(9.9);
      expect(meta.labelDisplay, `stack label visible at ${width}px`).toBe('block');
      expect(meta.labelHeight, `stack label rendered at ${width}px`).toBeGreaterThan(0);
      expect(meta.labelText.length, `stack label has text at ${width}px`).toBeGreaterThan(0);
      expect(meta.usedLinks, `stack cross-references remain linked at ${width}px`).toBeGreaterThan(0);
    }
  });

  test('hero CTAs and contact clear the tappable contents chip across phone sizes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const cases: { width: number; height: number; contact: boolean }[] = [
      { width: 320, height: 568, contact: false },
      { width: 320, height: 701, contact: false },
      { width: 375, height: 667, contact: false },
      { width: 390, height: 701, contact: false },
      { width: 412, height: 740, contact: false },
      { width: 430, height: 701, contact: false },
      { width: 430, height: 740, contact: false },
      { width: 390, height: 844, contact: true },
      { width: 430, height: 844, contact: true },
    ];
    for (const c of cases) {
      await page.setViewportSize({ width: c.width, height: c.height });
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      const r = await page.evaluate(() => {
        const vis = (el: Element | null) => {
          if (!el) return false;
          const h = el as HTMLElement;
          return getComputedStyle(h).display !== 'none' && h.getBoundingClientRect().height > 0;
        };
        const chip = document.querySelector('.dock-contents')!.getBoundingClientRect();
        const items = Array.from(document.querySelectorAll('.hero-actions .btn, .hero-actions .hero-text-link, .hero-contact')).filter(vis);
        let minGap = 999;
        for (const el of items) {
          const b = el.getBoundingClientRect();
          const ox = Math.min(b.right, chip.right) - Math.max(b.left, chip.left);
          if (ox > 0) minGap = Math.min(minGap, chip.top - b.bottom);
        }
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          contactVisible: vis(document.querySelector('.hero-contact')),
          minGap,
        };
      });
      expect(r.overflow, `${c.width}×${c.height}: overflow`).toBeLessThanOrEqual(0);
      expect(r.contactVisible, `${c.width}×${c.height}: contact visibility`).toBe(c.contact);
      expect(r.minGap, `${c.width}×${c.height}: clearance above contents chip`).toBeGreaterThanOrEqual(8);
    }

    // French at 375×812 keeps its longer contact line above the chip.
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/fr/');
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);
    const fr = await page.evaluate(() => {
      const contact = document.querySelector('.hero-contact')!;
      const chip = document.querySelector('.dock-contents')!.getBoundingClientRect();
      const b = contact.getBoundingClientRect();
      return {
        visible: getComputedStyle(contact).display !== 'none',
        gap: chip.top - b.bottom,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(fr.overflow, 'FR 375×812 overflow').toBeLessThanOrEqual(0);
    expect(fr.visible, 'FR contact visible at 375×812').toBe(true);
    expect(fr.gap, 'FR contact clears contents chip at 375×812').toBeGreaterThanOrEqual(8);
  });

  test('back-to-top clears the chip and returns focus to the hero heading', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const vp of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 430, height: 740 }]) {
      await page.setViewportSize(vp);
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => window.scrollTo(0, 2000));
      await page.waitForTimeout(120);
      await page.evaluate(() => window.scrollTo(0, 1500));
      const btn = page.locator('#toTop');
      await expect(btn).toHaveClass(/show/);
      const geometry = await page.evaluate(() => {
        const rect = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const a = rect('#toTop');
        const chip = rect('.dock-contents');
        const dock = rect('.dock');
        const overlaps = (x: DOMRect, y: DOMRect) =>
          Math.min(x.right, y.right) - Math.max(x.left, y.left) > 0 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 0;
        return {
          size: [Math.round(a.width), Math.round(a.height)],
          chipOverlap: overlaps(a, chip),
          dockOverlap: overlaps(a, dock),
          onScreen: a.top >= 0 && a.bottom <= innerHeight && a.left >= 0 && a.right <= innerWidth,
          chipVisible: getComputedStyle(document.querySelector('.dock-contents')!).display !== 'none',
        };
      });
      expect(geometry.size, `${vp.width}×${vp.height}: back-to-top size`).toEqual([44, 44]);
      expect(geometry.onScreen, `${vp.width}×${vp.height}: back-to-top on screen`).toBe(true);
      expect(geometry.dockOverlap, `${vp.width}×${vp.height}: back-to-top clears dock`).toBe(false);
      if (geometry.chipVisible) {
        expect(geometry.chipOverlap, `${vp.width}×${vp.height}: back-to-top clears contents chip`).toBe(false);
      }
    }
    await page.locator('#toTop').click();
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(0);
    await expect.poll(() => page.evaluate(() => document.activeElement?.id ?? '')).toBe('hero-title');
  });
});
