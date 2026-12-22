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

  test('the notes keep their paper grain in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/work/procureflow/');
      const opacity = await page.evaluate(() => getComputedStyle(document.body, '::after').opacity);
      expect(Number(opacity), `${scheme} grain`).toBeCloseTo(0.05, 2);
    }
  });
});
