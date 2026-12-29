import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Command palette contract: device-aware shortcut hint, header trigger, search
// across sections/projects/actions/CV files, keyboard navigation, native link
// rows, copy confirmation, and close/focus/print behaviour.

const TRIGGER = '.palette-trigger';
const DIALOG = 'dialog.command-palette';
const EMAIL = 'ahmedouarrali12@gmail.com';

async function gotoHome(page: Page, path = '/') {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.hero-title')).toBeVisible();
}

async function openWithKeyboard(page: Page) {
  await page.keyboard.press('Control+k');
  const dialog = page.locator(DIALOG);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.cp-input')).toBeFocused();
  return dialog;
}

test.describe('Command palette', () => {
  test('shortcut hint follows platform and pointer, and Ctrl or Meta K toggles the palette', async ({ page }) => {
    await gotoHome(page);
    const trigger = page.locator(TRIGGER);
    const dialog = page.locator(DIALOG);
    await expect(trigger).toBeVisible();

    const ariaShortcut = await trigger.getAttribute('aria-keyshortcuts');
    expect(['Control+K', 'Meta+K']).toContain(ariaShortcut);
    const hint = trigger.locator('.palette-hint');
    await expect(hint).toHaveText(ariaShortcut === 'Meta+K' ? '\u2318K' : 'Ctrl K');

    const finePointer = await page.evaluate(() =>
      window.matchMedia('(pointer:fine) and (min-width:641px)').matches,
    );
    if (finePointer) await expect(hint).toBeVisible();
    else await expect(hint).toBeHidden();

    const label = (await trigger.getAttribute('aria-label')) ?? '';
    expect(label).toContain('Open command palette');
    expect(label).toContain(ariaShortcut === 'Meta+K' ? '\u2318K' : 'Ctrl K');
    expect(label).not.toMatch(/light|dark/i);
    const tip = (await trigger.getAttribute('data-tip')) ?? '';
    expect(tip).toBe('Open command palette');
    expect(tip).not.toMatch(/light|dark/i);
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(trigger).toHaveClass(/\biconbtn\b/);
    await expect(trigger).not.toHaveClass(/iconbtn-glass/);
    const box = await trigger.boundingBox();
    expect(Math.round(box!.height)).toBeGreaterThanOrEqual(44);
    expect(Math.round(box!.width)).toBeGreaterThanOrEqual(44);

    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.cp-input')).toBeFocused();
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveCount(0);

    await page.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true, cancelable: true }));
    });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('dialog cursor starts at the pointer instead of gliding in from the corner', async ({ page }) => {
    await gotoHome(page);
    const finePointer = await page.evaluate(() =>
      window.matchMedia('(pointer:fine)').matches
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const dialog = await openWithKeyboard(page);
    const backdropFilter = await dialog.evaluate((el) => {
      const style = getComputedStyle(el, '::backdrop');
      return `${style.backdropFilter} ${style.getPropertyValue('-webkit-backdrop-filter')}`;
    });
    expect(backdropFilter, 'palette backdrop uses a flat dim, not blur under the cursor').not.toContain('blur');

    if (!finePointer) {
      await expect(dialog.locator('.dialog-cursor-ring')).toHaveCSS('opacity', '0');
      await expect(dialog.locator('.dialog-cursor-dot')).toHaveCSS('opacity', '0');
      return;
    }

    const center = async (selector: string) => page.locator(selector).evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        x: rect.x + rect.width / 2,
        y: rect.y + rect.height / 2,
        opacity: getComputedStyle(el).opacity,
      };
    });

    // With no remembered pointer, the first movement snaps to it.
    await page.mouse.move(480, 260);
    const firstRing = await center('.dialog-cursor-ring');
    const firstDot = await center('.dialog-cursor-dot');
    expect(Math.abs(firstRing.x - 480)).toBeLessThan(2);
    expect(Math.abs(firstRing.y - 260)).toBeLessThan(2);
    expect(Math.abs(firstDot.x - 480)).toBeLessThan(2);
    expect(Math.abs(firstDot.y - 260)).toBeLessThan(2);
    expect(firstRing.opacity).toBe('1');
    expect(firstDot.opacity).toBe('1');

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    // Reopening with a known pointer seeds the cursor at that point.
    await page.mouse.move(840, 520);
    await openWithKeyboard(page);
    const seededRing = await center('.dialog-cursor-ring');
    const seededDot = await center('.dialog-cursor-dot');
    expect(Math.abs(seededRing.x - 840)).toBeLessThan(2);
    expect(Math.abs(seededRing.y - 520)).toBeLessThan(2);
    expect(Math.abs(seededDot.x - 840)).toBeLessThan(2);
    expect(Math.abs(seededDot.y - 520)).toBeLessThan(2);
    expect(seededRing.opacity).toBe('1');
    expect(seededDot.opacity).toBe('1');

    // Subsequent movement tracks the pointer without trailing behind it.
    await page.mouse.move(600, 320);
    const movedRing = await center('.dialog-cursor-ring');
    const movedDot = await center('.dialog-cursor-dot');
    expect(Math.abs(movedRing.x - 600)).toBeLessThan(2);
    expect(Math.abs(movedRing.y - 320)).toBeLessThan(2);
    expect(Math.abs(movedDot.x - 600)).toBeLessThan(2);
    expect(Math.abs(movedDot.y - 320)).toBeLessThan(2);
  });

  test('search highlights visible matches and the ledger marks the active row', async ({ page }) => {
    await gotoHome(page);
    const dialog = await openWithKeyboard(page);
    const input = dialog.locator('.cp-input');

    const selected = dialog.locator('.cp-item[aria-selected="true"]');
    await expect(selected).toHaveCount(1);
    const selectedStyle = await selected.evaluate((el) => {
      const style = getComputedStyle(el);
      return { shadow: style.boxShadow, bg: style.backgroundColor };
    });
    expect(selectedStyle.shadow).toContain('inset');
    expect(selectedStyle.shadow).not.toBe('none');
    expect(selectedStyle.bg).not.toBe('rgba(0, 0, 0, 0)');

    // Hairline dividers between rows, none after the last row of a group.
    await expect(dialog.locator('#palette-opt-0')).toHaveCSS('border-bottom-width', '1px');
    await expect(dialog.locator('#palette-opt-7')).toHaveCSS('border-bottom-width', '0px');

    const labelRule = await dialog.locator('.cp-group-label').first().evaluate((el) => {
      const style = getComputedStyle(el, '::after');
      return { content: style.content, height: style.height };
    });
    expect(labelRule.content).not.toBe('none');
    expect(labelRule.height).toBe('1px');

    await input.fill('odemlab');
    await expect(dialog.locator('.cp-item-label .cp-mark')).toHaveText(['OdemLab']);
    const markBg = await dialog.locator('.cp-mark').first().evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(markBg).not.toBe('rgba(0, 0, 0, 0)');

    // Accent-insensitive queries still slice the accented original label.
    await gotoHome(page, '/fr/');
    const frDialog = await openWithKeyboard(page);
    await frDialog.locator('.cp-input').fill('selectionnes');
    await expect(frDialog.locator('.cp-item-label .cp-mark')).toHaveText(['s\u00e9lectionn\u00e9s']);

    // On phone widths the panel fills the 12px gutter instead of being
    // clamped inward by the dialog UA max-width.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(80);
    const phoneBox = await frDialog.boundingBox();
    expect(phoneBox!.width, 'phone panel fills the 12px gutter').toBeGreaterThanOrEqual(360);
    expect(phoneBox!.x).toBeGreaterThanOrEqual(8);
    expect(phoneBox!.x + phoneBox!.width).toBeLessThanOrEqual(382);
  });

  test('Escape, close button, and backdrop dismiss; focus returns to the trigger', async ({ page }) => {
    await gotoHome(page);
    const trigger = page.locator(TRIGGER);
    const dialog = page.locator(DIALOG);

    await trigger.focus();
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.cp-input')).toBeFocused();
    await expect(page.locator('html')).toHaveClass(/has-project-dialog/);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/has-project-dialog/);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');

    await trigger.click();
    await expect(dialog).toBeVisible();
    await dialog.locator('.cp-close').click();
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveCount(0);

    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(8, 8);
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveCount(0);
  });

  test('search filters groups, normalizes accents, and shows an empty state', async ({ page }) => {
    await gotoHome(page);
    const dialog = await openWithKeyboard(page);
    const input = dialog.locator('.cp-input');

    await expect(dialog.locator('.cp-group-label')).toHaveText(['Sections', 'Projects', 'Actions', 'CV files']);
    await expect(dialog.locator('.cp-item')).toHaveCount(24);
    await expect(dialog.locator('[role="listbox"]')).toHaveAttribute('aria-label', 'Command palette');

    await input.fill('procureflow');
    await expect(dialog.locator('.cp-group-label')).toHaveText(['Projects']);
    await expect(dialog.locator('.cp-item')).toHaveCount(1);
    await expect(dialog.locator('.cp-item')).toContainText('ProcureFlow');
    await expect(dialog.locator('[role="status"]')).toHaveText('Results: 1');

    await input.fill('francais cv');
    await expect(dialog.locator('.cp-item')).toHaveCount(2);
    await expect(dialog.getByRole('option', { name: /Fran\u00e7ais/ })).toHaveCount(2);
    await expect(dialog.locator('.cp-group-label')).toHaveText(['CV files']);

    await input.fill('no-such-result-xyz');
    await expect(dialog.locator('.cp-empty')).toHaveText('No matching results.');
    await expect(dialog.locator('.cp-results')).toHaveCount(0);
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(dialog.locator('[role="status"]')).toHaveText('No matching results.');
  });

  test('choosing a project result opens its case study after the palette closes', async ({ page }) => {
    await gotoHome(page);
    const dialog = await openWithKeyboard(page);
    await dialog.locator('.cp-input').fill('smart summarizer');
    await expect(dialog.locator('.cp-item')).toHaveCount(1);
    await expect(dialog.locator('.cp-item')).toContainText('SmartSummarizer');

    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    const projectDialog = page.locator('dialog.project-dialog');
    await expect(projectDialog).toBeVisible();
    await expect(page.locator('#project-dialog-title')).toHaveText('SmartSummarizer');
    expect(await page.evaluate(() => window.location.hash)).toBe('#case-smart-summarizer');
    await expect(projectDialog.locator('.pd-stack tbody')).toContainText('CamemBERT');

    await page.keyboard.press('Escape');
    await expect(projectDialog).toBeHidden();
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('');
  });

  test('choosing a section result updates the hash and scrolls, including a repeated target', async ({ page }) => {
    await gotoHome(page);
    // Assert the landing position without depending on smooth-scroll duration
    // under parallel load; the animated path is covered by the dialog tests.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const dialog = await openWithKeyboard(page);
    await dialog.locator('.cp-input').fill('contact');
    const contactOption = dialog.getByRole('option', { name: /#contact/ });
    await expect(contactOption).toHaveCount(1);
    await contactOption.click();
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => window.location.hash)).toBe('#contact');

    const contactReached = () => page.evaluate(() => {
      const el = document.getElementById('contact');
      if (!el) return false;
      const top = el.getBoundingClientRect().top;
      return top >= -2 && top < window.innerHeight * 0.5;
    });
    await expect.poll(contactReached, { timeout: 8000 }).toBe(true);
    await page.waitForTimeout(500);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.evaluate(() => window.location.hash)).toBe('#contact');

    const secondDialog = await openWithKeyboard(page);
    await secondDialog.locator('.cp-input').fill('contact');
    await secondDialog.getByRole('option', { name: /#contact/ }).click();
    await expect(secondDialog).toBeHidden();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 8000 }).toBeGreaterThan(300);
    await expect.poll(contactReached, { timeout: 8000 }).toBe(true);
  });

  test('copy email writes the address, confirms, and keeps the palette open', async ({ page }) => {
    await page.addInitScript(() => {
      const target = window as unknown as { __copied?: string };
      try {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async (text: string) => { target.__copied = text; } },
        });
      } catch { /* keep native clipboard */ }
    });
    await gotoHome(page);
    const dialog = await openWithKeyboard(page);
    await dialog.locator('.cp-input').fill('copy email');
    const copyOption = dialog.getByRole('option', { name: /Copy email address/ });
    await expect(copyOption).toHaveCount(1);
    await copyOption.click();

    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.cp-item', { hasText: 'Email copied' })).toHaveCount(1);
    await expect(dialog.locator('[role="status"]')).toHaveText('Email copied');
    await expect.poll(() => page.evaluate(() => (window as unknown as { __copied?: string }).__copied)).toBe(EMAIL);
    await expect(dialog.locator('.cp-input')).toBeFocused();
  });

  test('theme and language actions apply immediately and close the palette', async ({ page }) => {
    await gotoHome(page);
    const before = await page.locator('html').getAttribute('data-theme');
    let dialog = await openWithKeyboard(page);
    await dialog.locator('.cp-input').fill('switch mode');
    await dialog.getByRole('option', { name: /Switch to (light|dark) mode/ }).click();
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-theme', before === 'dark' ? 'light' : 'dark');

    dialog = await openWithKeyboard(page);
    await dialog.locator('.cp-input').fill('switch francais');
    await dialog.getByRole('option', { name: /Switch to French/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    expect(new URL(page.url()).pathname).toBe('/fr/');
    await expect(page.locator(TRIGGER)).toHaveAttribute('aria-label', /^Ouvrir la palette de commandes/);
  });

  test('palette traps Tab focus, exposes combobox state, and passes axe', async ({ page }) => {
    test.slow();
    await gotoHome(page);
    const dialog = await openWithKeyboard(page);
    const input = dialog.locator('.cp-input');
    await expect(input).toHaveAttribute('role', 'combobox');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveAttribute('aria-controls', 'palette-list');
    await expect(input).toHaveAttribute('aria-activedescendant', 'palette-opt-0');

    await page.keyboard.press('ArrowDown');
    await expect(input).toHaveAttribute('aria-activedescendant', 'palette-opt-1');
    await expect(dialog.locator('#palette-opt-1')).toHaveAttribute('aria-selected', 'true');
    await expect(dialog.locator('#palette-opt-0')).toHaveAttribute('aria-selected', 'false');
    await page.keyboard.press('End');
    await expect(input).toHaveAttribute('aria-activedescendant', 'palette-opt-23');
    await page.keyboard.press('Home');
    await expect(input).toHaveAttribute('aria-activedescendant', 'palette-opt-0');

    await page.keyboard.press('Tab');
    await expect(dialog.locator('.cp-close')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.locator('.cp-close')).toBeFocused();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('French route localizes the palette and can switch back to English', async ({ page }) => {
    await gotoHome(page, '/fr/');
    await expect(page.locator(TRIGGER)).toHaveAttribute('aria-label', /^Ouvrir la palette de commandes/);
    await page.keyboard.press('Control+k');
    const dialog = page.locator(DIALOG);
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-label', 'Palette de commandes');
    const input = dialog.locator('.cp-input');
    await expect(input).toHaveAttribute('placeholder', 'Rechercher sections, projets et actions');
    await expect(dialog.locator('.cp-group-label')).toHaveText(['Sections', 'Projets', 'Actions', 'Fichiers CV']);
    await expect(dialog.locator('.cp-foot')).toContainText('Naviguer');
    await expect(dialog.locator('.cp-foot')).toContainText('S\u00e9lectionner');
    await expect(dialog.locator('.cp-foot')).toContainText('Fermer');

    await input.fill('aucun resultat possible xyz');
    await expect(dialog.locator('.cp-empty')).toHaveText('Aucun r\u00e9sultat.');

    await input.fill('english');
    await dialog.getByRole('option', { name: /Passer en anglais/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator(TRIGGER)).toHaveAttribute('aria-label', /^Open command palette/);
  });

  test('print hides the palette and the floating header', async ({ page }) => {
    await gotoHome(page);
    const dialog = await openWithKeyboard(page);
    await page.emulateMedia({ media: 'print' });
    await expect(dialog).toBeHidden();
    await expect(page.locator('.top-right')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
