import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';

// Print dossier contract: light-paper tokens in both themes, a cover masthead
// replacing screen chrome, every disclosure expanded for paper, canonical
// case-study URLs, and a bounded A4 pagination.
test.describe('Print dossier', () => {
  test('both stylesheets keep their print block last', () => {
    for (const file of ['src/index.css', 'public/work/note.css']) {
      const css = readFileSync(resolve(process.cwd(), file), 'utf8');
      const printAt = css.lastIndexOf('@media print');
      expect(printAt, `${file} declares @media print`).toBeGreaterThan(0);
      const tail = css.slice(printAt);
      let depth = 0;
      let end = -1;
      for (let i = 0; i < tail.length; i += 1) {
        if (tail[i] === '{') depth += 1;
        else if (tail[i] === '}') {
          depth -= 1;
          if (depth === 0) { end = i; break; }
        }
      }
      expect(end, `${file} closes its print block`).toBeGreaterThan(0);
      expect(tail.slice(end + 1).trim(), `${file} has no rules after @media print`).toBe('');
    }
  });

  test('print-only elements stay hidden on screen', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('#contact');
    await expect(page.locator('.print-masthead')).toBeHidden();
    await expect(page.locator('.card-print-url').first()).toBeHidden();
    await expect(page.locator('.work-other-path').first()).toBeAttached();
    expect(
      await page.locator('.work-other-path').first().evaluate((el) => getComputedStyle(el).display),
    ).toBe('none');
  });

  test('print remaps the dark theme to paper and shows the masthead', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForSelector('#contact');
    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });

    await expect.poll(async () => page.evaluate(() => {
      const s = getComputedStyle(document.body);
      return `${s.backgroundColor}|${s.color}`;
    })).toBe('rgb(255, 255, 255)|rgb(22, 19, 16)');

    const masthead = page.locator('.print-masthead');
    await expect(masthead).toBeVisible();
    await expect(masthead).toContainText('Portfolio dossier');
    await expect(masthead).toContainText('Ahmed Ouarrali');
    await expect(masthead).toContainText('ahmedouarrali12@gmail.com');
    await expect(masthead).toContainText('github.com/AhmedOL0');
    await expect(masthead).toContainText('linkedin.com/in/ahmed-ouarrali');
    await expect(masthead).toContainText('ahmedol0.github.io');
    await expect(page.locator('.hero-visual')).toBeVisible();
    await expect(page.locator('.cap-details').first()).toBeVisible();
    await expect(page.locator('.cap-toggle').first()).toBeHidden();

    const brief = page.locator('.contact-brief-rows');
    await expect(brief.locator(':scope > div')).toHaveCount(4);
    await expect(brief.locator('dt')).toHaveText(['Period', 'Roles', 'Location', 'Reply']);
    const briefColumns = await brief.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
    expect(briefColumns, 'print contact brief keeps four columns').toBe(4);

    for (const selector of [
      '.dock', '.top-right', 'footer.footer-block', '.contact-box form',
      '.grain', '.hero-actions', '.folio-frame', '.explore-project',
      '.work-controls',
    ]) {
      await expect(page.locator(selector).first()).toBeHidden();
    }
  });

  test('print forces default problem grouping and restores the screen choice', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('#contact');
    const gridLabels = page.locator('.work-grid > .work-group-label');
    const otherLabels = page.locator('.work-other-list > .work-group-label');
    const stack = page.locator('.work-grouping').getByRole('button', { name: 'By stack' });

    await expect(page.locator('.work-group-tab')).toHaveCount(2);
    await stack.click();
    await expect(stack).toHaveAttribute('aria-pressed', 'true');
    await expect(gridLabels).toHaveText(['Java / Spring Boot', 'Flutter / Firebase']);

    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.work-controls')).toBeHidden();
    await expect(gridLabels).toHaveText([
      'Correctness under concurrency',
      'Fragmented information and workflows',
    ]);
    await expect(otherLabels).toHaveText([
      'Correctness under concurrency',
      'Fragmented information and workflows',
      'Dense course PDFs',
      'Manual production-line counting',
    ]);
    await expect(page.locator('.work-other-row').first()).toHaveAttribute('id', 'work-medical');
    await expect(page.locator('.work-grid > .card')).toHaveCount(3);
    await expect(page.locator('.card-print-url')).toHaveText([
      'https://ahmedol0.github.io/work/odemlab/',
      'https://ahmedol0.github.io/work/procureflow/',
      'https://ahmedol0.github.io/work/smart-campus/',
    ]);

    await page.emulateMedia({ media: 'screen' });
    await expect(page.locator('.work-controls')).toBeVisible();
    await expect(stack).toHaveAttribute('aria-pressed', 'true');
    await expect(gridLabels).toHaveText(['Java / Spring Boot', 'Flutter / Firebase']);
    await expect(page.locator('.work-other-row').first()).toHaveAttribute('id', 'work-fittrack');
  });

  test('print expands case notes and other projects with canonical URLs', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('#contact');
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('#work details.work-other')).toHaveAttribute('open', '');
    await expect(page.locator('#work details.case-notes').first()).toHaveAttribute('open', '');
    await expect(page.locator('.work-other-row')).toHaveCount(4);
    await expect(page.locator('.work-other-row').first()).toBeVisible();
    await expect(page.locator('.work-other-path').first()).toBeVisible();
    await expect(page.locator('.work-other-path').first())
      .toHaveText('https://ahmedol0.github.io/work/medicare/');
    await expect(page.locator('.card-print-url')).toHaveText([
      'https://ahmedol0.github.io/work/odemlab/',
      'https://ahmedol0.github.io/work/procureflow/',
      'https://ahmedol0.github.io/work/smart-campus/',
    ]);
    await expect(page.locator('.work-grid > .card').first().locator('.tags span')).toHaveCount(12);
    await expect(page.locator('.tag-more').first()).toBeHidden();
    await expect(page.locator('.explore-project').first()).toBeHidden();

    await page.emulateMedia({ media: 'screen' });
    await expect(page.locator('#work details.work-other')).not.toHaveAttribute('open', '');
    await expect(page.locator('#work details.case-notes').first()).not.toHaveAttribute('open', '');
    await expect(page.locator('.work-grid > .card').first().locator('.tags span')).toHaveCount(6);
  });

  test('print uses French labels and localized case-study URLs', async ({ page }) => {
    await page.goto('/fr/');
    await page.waitForSelector('#contact');
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('.print-masthead')).toContainText('Dossier de portfolio');
    await expect(page.locator('.contact-brief-rows > div dt')).toHaveText(['Période', 'Rôles', 'Localisation', 'Réponse']);
    await expect(page.locator('.card-print-url').first())
      .toHaveText('https://ahmedol0.github.io/fr/work/odemlab/');
    await expect(page.locator('.work-other-path').first())
      .toHaveText('https://ahmedol0.github.io/fr/work/medicare/');
    await expect(page.locator('.work-controls')).toBeHidden();
    await expect(page.locator('.work-grid > .work-group-label')).toHaveText([
      'Justesse sous concurrence',
      'Informations et parcours dispersés',
    ]);
    await expect(page.locator('.work-other-list > .work-group-label')).toHaveText([
      'Justesse sous concurrence',
      'Informations et parcours dispersés',
      'PDF de cours denses',
      'Comptage manuel sur ligne de production',
    ]);
  });

  test('print exports a bounded A4 PDF without horizontal overflow', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'page.pdf is Chromium-only');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await page.waitForSelector('#contact');
    await page.setViewportSize({ width: 688, height: 1000 });
    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
    await expect(page.locator('#work details.work-other')).toHaveAttribute('open', '');
    await page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLImageElement>('.work-grid img')].every((img) => img.complete),
    );

    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth);

    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const text = pdf.toString('latin1');
    expect(text.startsWith('%PDF')).toBe(true);
    expect(pdf.length).toBeGreaterThan(200_000);
    const pages = (text.match(/\/Type\s*\/Page\b/g) ?? []).length;
    expect(pages).toBeGreaterThanOrEqual(4);
    expect(pages).toBeLessThanOrEqual(9);
    const box = text.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    expect(box).not.toBeNull();
    expect(Number(box![1])).toBeCloseTo(595, 0);
    expect(Number(box![2])).toBeCloseTo(842, 0);
  });
});
