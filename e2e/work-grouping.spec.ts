import { test, expect, type Page } from '@playwright/test';

// Selected work grouping toggle: two hairline underline text tabs switch the
// same cards and other-project rows between the problem lens (default) and the
// stack lens, with ruled group labels, preserved editorial spans and card state.

const GROUP = '#work .work-grouping';
const GRID = '#work .work-grid';
const OTHER = '#work details.work-other';

async function gotoWork(page: Page, path = '/') {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.locator('#work').scrollIntoViewIfNeeded();
  await expect(page.locator(`${GROUP} .work-group-tab`)).toHaveCount(2);
}

async function cardIds(page: Page) {
  return page.locator(`${GRID} > .card`).evaluateAll((els) => els.map((el) => el.id));
}

async function otherRowIds(page: Page) {
  return page.locator(`${OTHER} .work-other-row`).evaluateAll((els) => els.map((el) => el.id));
}

test.describe('Selected work grouping', () => {
  test('defaults to problem grouping with ruled labels and the original order', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await gotoWork(page);

    const group = page.locator(GROUP);
    await expect(group).toHaveAttribute('role', 'group');
    await expect(group).toHaveAccessibleName('Group selected work by');
    await expect(group.locator('.work-grouping-label')).toHaveText('Group selected work by');
    await expect(group.locator('.work-group-tab')).toHaveText(['By stack', 'By problem']);
    await expect(group.locator('.work-group-tab').nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(group.locator('.work-group-tab').nth(1)).toHaveAttribute('aria-pressed', 'true');

    await expect(page.locator(`${GRID} > .work-group-label`)).toHaveText([
      'Correctness under concurrency',
      'Fragmented information and workflows',
    ]);
    await expect(page.locator(`${GRID} > .card`)).toHaveCount(3);
    expect(await cardIds(page)).toEqual(['work-odemlab', 'work-procure', 'work-campus']);
    await expect(page.locator(`${GRID} > .work-group-label`).first())
      .toHaveCSS('text-transform', 'uppercase');

    const other = page.locator(OTHER);
    await expect(other).not.toHaveAttribute('open', '');
    await other.locator('summary').click();
    await expect(other).toHaveAttribute('open', '');
    await expect(other.locator('.work-other-list > .work-group-label')).toHaveText([
      'Correctness under concurrency',
      'Fragmented information and workflows',
      'Dense course PDFs',
      'Manual production-line counting',
    ]);
    await expect(other.locator('.work-other-row')).toHaveCount(4);
    expect(await otherRowIds(page)).toEqual([
      'work-medical',
      'work-fittrack',
      'work-summarizer',
      'work-iot',
    ]);
    const children = await other.locator('.work-other-list').evaluate((el) =>
      Array.from(el.children).map((child) => (child.classList.contains('work-group-label') ? 'label' : 'row')));
    expect(children).toEqual(['label', 'row', 'label', 'row', 'label', 'row', 'label', 'row']);
  });

  test('keeps the editorial full-width lead and 7/5 split around the group labels', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await gotoWork(page);

    const layout = await page.evaluate(() => {
      const grid = document.getElementById('work-grid')!;
      const rect = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
      };
      const labels = Array.from(grid.querySelectorAll(':scope > .work-group-label'));
      return {
        grid: rect(grid),
        odem: rect(document.getElementById('work-odemlab')!),
        procure: rect(document.getElementById('work-procure')!),
        campus: rect(document.getElementById('work-campus')!),
        labels: labels.map((el) => ({ text: el.textContent?.trim(), ...rect(el), cls: el.className })),
      };
    });

    expect(layout.odem.width, 'lead card spans the grid').toBeGreaterThan(layout.grid.width * 0.95);
    expect(Math.abs(layout.odem.left - layout.grid.left)).toBeLessThanOrEqual(1);
    expect(layout.procure.width).toBeLessThan(layout.grid.width * 0.66);
    expect(layout.procure.left).toBeGreaterThanOrEqual(layout.grid.left - 1);
    expect(layout.campus.left, 'narrow card sits in the right columns').toBeGreaterThan(layout.procure.right);
    expect(layout.campus.width).toBeLessThan(layout.procure.width);
    expect(layout.campus.top, 'narrow card stays beside the wide card').toBeLessThan(layout.procure.bottom);
    expect(Math.abs(layout.campus.bottom - layout.procure.bottom), 'both cards share the bottom edge').toBeLessThanOrEqual(2);
    expect(Math.abs(layout.grid.bottom - Math.max(layout.procure.bottom, layout.campus.bottom)), 'no empty row below the cards').toBeLessThanOrEqual(1);
    expect(layout.labels[0]!.width, 'first label spans the grid row').toBeGreaterThan(layout.grid.width * 0.95);
    expect(layout.labels[0]!.bottom).toBeLessThanOrEqual(layout.odem.top + 1);
    expect(layout.labels[1]!.cls).toContain('work-group-label--side');
    expect(layout.labels[1]!.left, 'side label shares the narrow card column').toBeGreaterThan(layout.procure.right);
    expect(layout.labels[1]!.right).toBeLessThanOrEqual(layout.campus.right + 1);
    expect(layout.labels[1]!.bottom).toBeLessThanOrEqual(layout.campus.top);
    expect(layout.labels[1]!.top, 'side label sits above the narrow card beside the wide card').toBeGreaterThanOrEqual(layout.procure.top - 1);
    expect(layout.labels[1]!.top, 'side label stays near the top of the card row').toBeLessThan(layout.campus.top - 20);
  });

  test('By stack regroups the other projects while cards keep their expanded state', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await gotoWork(page);

    const odem = page.locator('#work-odemlab');
    await odem.locator('.tag-more').click();
    await expect(odem.locator('.tags span')).toHaveCount(12);
    const other = page.locator(OTHER);
    await other.locator('summary').click();
    await expect(other).toHaveAttribute('open', '');

    const stack = page.locator(GROUP).getByRole('button', { name: 'By stack' });
    const problem = page.locator(GROUP).getByRole('button', { name: 'By problem' });
    await stack.click();
    await expect(stack).toHaveAttribute('aria-pressed', 'true');
    await expect(problem).toHaveAttribute('aria-pressed', 'false');

    await expect(page.locator(`${GRID} > .work-group-label`)).toHaveText([
      'Java / Spring Boot',
      'Flutter / Firebase',
    ]);
    expect(await cardIds(page)).toEqual(['work-odemlab', 'work-procure', 'work-campus']);
    await expect(odem.locator('.tags span'), 'expanded tags survive the regroup').toHaveCount(12);
    await expect(page.locator('#work-odemlab')).toHaveCount(1);

    await expect(other).toHaveAttribute('open', '');
    await expect(other.locator('.work-other-list > .work-group-label')).toHaveText([
      'Java / Spring Boot',
      'PHP / MySQL',
      'Python / NLP',
      'ESP8266 / PHP dashboard',
    ]);
    expect(await otherRowIds(page)).toEqual([
      'work-fittrack',
      'work-medical',
      'work-summarizer',
      'work-iot',
    ]);
    await expect(other.locator('.work-other-row').first()).toContainText('FitTrack');

    await problem.click();
    await expect(problem).toHaveAttribute('aria-pressed', 'true');
    await expect(stack).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator(`${GRID} > .work-group-label`)).toHaveText([
      'Correctness under concurrency',
      'Fragmented information and workflows',
    ]);
    expect(await otherRowIds(page)).toEqual([
      'work-medical',
      'work-fittrack',
      'work-summarizer',
      'work-iot',
    ]);
    await expect(odem.locator('.tags span')).toHaveCount(12);
  });

  test('tabs are keyboard operable with a visible focus outline', async ({ page }) => {
    await gotoWork(page);
    const stack = page.locator(GROUP).getByRole('button', { name: 'By stack' });
    const problem = page.locator(GROUP).getByRole('button', { name: 'By problem' });

    await stack.focus();
    await expect(stack).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(problem).toBeFocused();
    const outline = await problem.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);

    await page.keyboard.press('Space');
    await expect(problem).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`${GRID} > .work-group-label`).first())
      .toHaveText('Correctness under concurrency');

    await page.keyboard.press('Shift+Tab');
    await expect(stack).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(stack).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`${GRID} > .work-group-label`).first())
      .toHaveText('Java / Spring Boot');
  });

  test('tabs keep 44px targets and do not overflow from desktop to 320px', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('#work').scrollIntoViewIfNeeded();
    await expect(page.locator(`${GROUP} .work-group-tab`)).toHaveCount(2);

    for (const width of [1265, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(80);
      await expect(page.locator('.work-controls')).toBeVisible();
      for (const index of [0, 1]) {
        const box = await page.locator(`${GROUP} .work-group-tab`).nth(index).boundingBox();
        expect(box, `tab ${index} visible at ${width}px`).not.toBeNull();
        expect(Math.round(box!.height), `tab ${index} height at ${width}px`).toBeGreaterThanOrEqual(44);
        expect(Math.round(box!.width), `tab ${index} width at ${width}px`).toBeGreaterThanOrEqual(44);
        expect(box!.x, `tab ${index} inside viewport at ${width}px`).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width, `tab ${index} right edge at ${width}px`).toBeLessThanOrEqual(width);
      }
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow, `no horizontal overflow at ${width}px`).toBe(false);

      const control = await page.evaluate(() => {
        const group = document.querySelector<HTMLElement>('#work .work-grouping')!;
        const label = group.querySelector<HTMLElement>('.work-grouping-label')!;
        const tabs = Array.from(group.querySelectorAll<HTMLElement>('.work-group-tab'));
        const rect = (el: HTMLElement) => el.getBoundingClientRect();
        const labelRule = getComputedStyle(label, '::after');
        return {
          groupWidth: rect(group).width,
          labelRect: { left: rect(label).left, right: rect(label).right, bottom: rect(label).bottom },
          labelRuleContent: labelRule.content,
          labelRuleHeight: labelRule.height,
          tabs: tabs.map((tab) => {
            const box = rect(tab);
            return { left: box.left, right: box.right, top: box.top, width: box.width, justify: getComputedStyle(tab).justifyContent };
          }),
        };
      });
      if (width <= 640) {
        expect(control.labelRect.left, `mobile label left-aligned with the 16px section column at ${width}px`).toBeCloseTo(16, 0);
        expect(control.labelRect.right - control.labelRect.left, `mobile label spans the row at ${width}px`).toBeCloseTo(control.groupWidth, 0);
        expect(control.labelRuleContent, `mobile label trails a hairline at ${width}px`).not.toBe('none');
        expect(control.labelRuleHeight).toBe('1px');
        const [stack, problem] = control.tabs;
        expect(stack.top, `tabs share one row on mobile at ${width}px`).toBeCloseTo(problem.top, 0);
        expect(stack.top, `label sits above the tabs at ${width}px`).toBeGreaterThanOrEqual(control.labelRect.bottom - 1);
        expect(Math.abs(stack.width - problem.width), `tabs split the row evenly at ${width}px`).toBeLessThanOrEqual(1);
        expect(stack.width, `tabs share the full row at ${width}px`).toBeGreaterThan(control.groupWidth * 0.48);
        for (const tab of control.tabs) expect(tab.justify, `tab label centered at ${width}px`).toBe('center');
      } else {
        expect(control.tabs[0].left, `desktop tabs stay inline beside the label at ${width}px`).toBeLessThan(control.labelRect.right + 30);
        expect(control.tabs[0].top, `desktop tabs stay on the label row at ${width}px`).toBeLessThan(control.labelRect.bottom);
      }
    }
  });

  test('French route localizes the control, labels and both regroupings', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoWork(page, '/fr/');

    const group = page.locator(GROUP);
    await expect(group).toHaveAccessibleName('Grouper les projets par');
    await expect(group.locator('.work-grouping-label')).toHaveText('Grouper les projets par');
    await expect(group.locator('.work-group-tab')).toHaveText(['Par stack', 'Par problème']);
    await expect(group.locator('.work-group-tab').nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`${GRID} > .work-group-label`)).toHaveText([
      'Justesse sous concurrence',
      'Informations et parcours dispersés',
    ]);

    const other = page.locator(OTHER);
    await other.locator('summary').click();
    await expect(other.locator('.work-other-list > .work-group-label')).toHaveText([
      'Justesse sous concurrence',
      'Informations et parcours dispersés',
      'PDF de cours denses',
      'Comptage manuel sur ligne de production',
    ]);
    expect(await otherRowIds(page)).toEqual([
      'work-medical',
      'work-fittrack',
      'work-summarizer',
      'work-iot',
    ]);

    await group.getByRole('button', { name: 'Par stack' }).click();
    await expect(group.getByRole('button', { name: 'Par stack' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`${GRID} > .work-group-label`)).toHaveText([
      'Java / Spring Boot',
      'Flutter / Firebase',
    ]);
    await expect(other.locator('.work-other-list > .work-group-label')).toHaveText([
      'Java / Spring Boot',
      'PHP / MySQL',
      'Python / NLP',
      'ESP8266 / tableau de bord PHP',
    ]);
    expect(await otherRowIds(page)).toEqual([
      'work-fittrack',
      'work-medical',
      'work-summarizer',
      'work-iot',
    ]);
    expect(await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });

  test('toggling drops the transition under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoWork(page);
    await expect(page.locator(`${GROUP} .work-group-tab`).first())
      .toHaveCSS('transition-property', 'none');
    await page.locator(GROUP).getByRole('button', { name: 'By stack' }).click();
    await expect(page.locator(`${GRID} > .work-group-label`).first()).toHaveText('Java / Spring Boot');
  });
});
