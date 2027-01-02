import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';

const CASES = [
  { path: '/work/procureflow/', count: 3, lang: 'en' },
  { path: '/fr/work/procureflow/', count: 3, lang: 'fr' },
  { path: '/work/odemlab/', count: 2, lang: 'en' },
  { path: '/fr/work/odemlab/', count: 2, lang: 'fr' },
  { path: '/work/fittrack/', count: 3, lang: 'en' },
  { path: '/fr/work/fittrack/', count: 3, lang: 'fr' },
  { path: '/work/smart-campus/', count: 3, lang: 'en' },
  { path: '/fr/work/smart-campus/', count: 3, lang: 'fr' },
] as const;

test.describe('Case-study screenshot zoom', () => {
  for (const item of CASES) {
    test(`${item.path} opens and closes the screenshot viewer`, async ({ page }) => {
      await page.goto(item.path);
      const triggers = page.locator('.shot-open');
      await expect(triggers).toHaveCount(item.count);
      await expect(triggers.first()).toHaveAttribute(
        'aria-label',
        item.lang === 'fr' ? /^Agrandir la capture : / : /^Enlarge screenshot: /,
      );

      const figure = page.locator('.screens figure').first();
      const caption = (await figure.locator('figcaption').textContent())?.trim() ?? '';
      const alt = (await figure.locator('img').getAttribute('alt')) ?? '';

      await triggers.first().click();
      const dialog = page.locator('dialog.shot-dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('.shot-caption')).toHaveText(caption);
      await expect(dialog.locator('.shot-frame img')).toHaveAttribute('alt', alt);
      await expect(dialog.locator('.shot-count')).toHaveText(
        item.count > 1 ? `01 / 0${item.count}` : '01 / 01',
      );

      if (item.count > 1) {
        await page.keyboard.press('ArrowRight');
        await expect(dialog.locator('.shot-count')).toHaveText(`02 / 0${item.count}`);
      }

      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(triggers.first()).toBeFocused();
    });
  }

  test('swiping the screenshot navigates shots and ignores short or vertical gestures', async ({ page }) => {
    await page.goto('/work/procureflow/');
    await page.locator('.shot-open').first().click();
    const dialog = page.locator('dialog.shot-dialog');
    await expect(dialog).toBeVisible();
    const frame = dialog.locator('.shot-frame');
    const count = dialog.locator('.shot-count');
    await expect(count).toHaveText('01 / 03');

    const swipe = (x1: number, y1: number, x2: number, y2: number) =>
      frame.evaluate((el, p) => {
        const start = new Event('touchstart', { bubbles: true, cancelable: true });
        Object.defineProperty(start, 'touches', { value: [{ clientX: p.x1, clientY: p.y1 }] });
        el.dispatchEvent(start);
        const end = new Event('touchend', { bubbles: true, cancelable: true });
        Object.defineProperty(end, 'changedTouches', { value: [{ clientX: p.x2, clientY: p.y2 }] });
        el.dispatchEvent(end);
      }, { x1, y1, x2, y2 });

    await swipe(300, 200, 265, 200);
    await expect(count, 'short horizontal swipe ignored').toHaveText('01 / 03');
    await swipe(300, 200, 180, 340);
    await expect(count, 'vertical swipe ignored').toHaveText('01 / 03');
    await swipe(300, 200, 160, 215);
    await expect(count, 'swipe left advances').toHaveText('02 / 03');
    await swipe(160, 200, 300, 215);
    await expect(count, 'swipe right returns').toHaveText('01 / 03');
    await swipe(160, 200, 300, 215);
    await expect(count, 'swipe right wraps to the last shot').toHaveText('03 / 03');
  });

  test('viewer image fades in when ready and controls press with reduced motion respected', async ({ page }) => {
    await page.goto('/work/procureflow/');
    await page.locator('.shot-open').first().click();
    const dialog = page.locator('dialog.shot-dialog');
    const frame = dialog.locator('.shot-frame');
    const image = frame.locator('img');
    await expect(frame).toHaveClass(/is-ready/);
    await expect(frame).toHaveAttribute('aria-busy', 'false');
    await expect.poll(() => image.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await frame.evaluate((el) => getComputedStyle(el).touchAction), 'horizontal swipes stay in the viewer').toBe('pan-y');
    expect(await image.evaluate((el) => getComputedStyle(el).transitionProperty), 'first load fades in').toContain('opacity');

    const close = dialog.locator('.shot-close');
    const box = await close.boundingBox();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await expect.poll(() => close.evaluate((el) => getComputedStyle(el).opacity), { message: 'close press feedback' }).toBe('0.78');
    await page.mouse.up();
    await expect(dialog).toBeHidden();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.shot-open').first().click();
    await expect(dialog).toBeVisible();
    await expect(frame.locator('img')).toHaveCSS('transition-property', 'none');
    await expect(dialog.locator('.shot-nav').first()).toHaveCSS('transition-property', 'none');
  });

  test('the notes keep their paper grain in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/work/procureflow/');
      const opacity = await page.evaluate(() => getComputedStyle(document.body, '::after').opacity);
      expect(Number(opacity), `${scheme} grain`).toBeCloseTo(0.05, 2);
    }
  });

  test('back links and the demo play overlay draw CSS shapes instead of glyphs', async ({ page }) => {
    await page.goto('/work/procureflow/');
    const back = page.locator('a.back');
    await expect(back).toHaveText('Back to the portfolio');
    await expect(back).toBeVisible();
    const lead = await back.evaluate((el) => {
      const cs = getComputedStyle(el, '::before');
      return { content: cs.content, width: cs.width, height: cs.height };
    });
    expect(lead.content, 'lead rule is a drawn box').toBe('""');
    expect(lead.width).toBe('14px');
    expect(lead.height).toBe('1px');
    await back.hover();
    await expect.poll(() => back.evaluate((el) => getComputedStyle(el, '::before').width)).toBe('22px');

    const icon = page.locator('.demo-play-icon');
    await expect(icon).toHaveText('');
    const triangle = await icon.evaluate((el) => {
      const cs = getComputedStyle(el, '::before');
      return {
        content: cs.content,
        top: cs.borderTopWidth,
        right: cs.borderRightWidth,
        bottom: cs.borderBottomWidth,
        left: cs.borderLeftWidth,
        topColor: cs.borderTopColor,
        leftColor: cs.borderLeftColor,
      };
    });
    expect(triangle.content, 'play triangle uses a pseudo-element').toBe('""');
    expect([triangle.top, triangle.right, triangle.bottom, triangle.left]).toEqual(['10px', '0px', '10px', '17px']);
    expect(triangle.topColor).toBe('rgba(0, 0, 0, 0)');
    expect(triangle.leftColor).toBe('rgb(255, 255, 255)');
  });

  test('mobile screenshot viewer fills the viewport with safe-area padding and 44px controls', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/work/procureflow/');

    const css = readFileSync(resolve(process.cwd(), 'public/work/note.css'), 'utf8');
    const rulesFor = (selector: string) => {
      const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return [...css.matchAll(new RegExp(`${escaped}\\{[^}]*\\}`, 'g'))]
        .map((match) => match[0])
        .filter((rule) => rule.includes('env(safe-area-inset'))
        .join('\n');
    };
    for (const inset of ['top', 'right', 'left']) {
      expect(rulesFor('.shot-bar'), `.shot-bar reserves safe-area-inset-${inset}`)
        .toContain(`env(safe-area-inset-${inset},0px)`);
    }
    for (const inset of ['right', 'bottom', 'left']) {
      expect(rulesFor('.shot-frame'), `.shot-frame reserves safe-area-inset-${inset}`)
        .toContain(`env(safe-area-inset-${inset},0px)`);
    }

    await page.locator('.shot-open').first().click();
    const dialog = page.locator('dialog.shot-dialog');
    await expect(dialog).toBeVisible();
    for (const selector of ['.shot-nav', '.shot-close']) {
      const control = await dialog.locator(selector).first().boundingBox();
      expect(Math.round(control?.width ?? 0), `${selector} width`).toBe(44);
      expect(Math.round(control?.height ?? 0), `${selector} height`).toBe(44);
    }
    const box = await dialog.boundingBox();
    expect(Math.round(box!.width), 'viewer fills phone width').toBe(390);
    expect(Math.round(box!.height), 'viewer fills phone height').toBe(844);
    const padding = (selector: string) => page.locator(selector).evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft];
    });
    expect(await padding('.shot-bar'), 'viewer bar padding').toEqual(['8px', '10px', '8px', '14px']);
    expect(await padding('.shot-frame'), 'viewer frame padding').toEqual(['8px', '8px', '8px', '8px']);
    await expect(dialog.locator('.shot-frame img')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'viewer adds no horizontal overflow').toBeLessThanOrEqual(0);
  });
});
