import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'iPhone 14', width: 390, height: 844 },
  { name: 'iPad', width: 768, height: 1024 },
  { name: 'iPad Pro', width: 1024, height: 1366 },
  { name: 'Desktop 1080p', width: 1920, height: 1080 },
  { name: 'Desktop 1440p', width: 2560, height: 1440 },
];

for (const vp of VIEWPORTS) {
  test.describe(`Responsive: ${vp.name} (${vp.width}×${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test.beforeEach(async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(500);
    });

    test('no horizontal overflow', async ({ page }) => {
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow, `${vp.name}: no horizontal scroll`).toBe(false);
    });

    test('all sections are visible and reachable', async ({ page }) => {
      for (const id of ['work', 'about', 'experience', 'education', 'contact']) {
        const section = page.locator(`#${id}`);
        await expect(section, `Section #${id} exists`).toBeAttached();
      }
    });

    test('hero h1 is visible', async ({ page }) => {
      const h1 = page.locator('h1');
      await expect(h1).toBeVisible();
      const box = await h1.boundingBox();
      expect(box!.x, 'h1 not clipped left').toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width, 'h1 not clipped right').toBeLessThanOrEqual(vp.width);
    });

    test('dock does not overlap hero content', async ({ page }) => {
      const dock = page.locator('.dock');
      if (await dock.isVisible()) {
        const dockBox = await dock.boundingBox();
        const h1Box = await page.locator('h1').boundingBox();
        expect(dockBox!.y, 'dock is below h1').toBeGreaterThan(h1Box!.y + h1Box!.height);
      }
    });

    test('floating top controls clear the hero eyebrow', async ({ page }) => {
      const overlap = await page.evaluate(() => {
        const eyebrow = document.querySelector('.hero-eyebrow');
        if (!eyebrow) return 'eyebrow missing';
        const range = document.createRange();
        range.selectNodeContents(eyebrow);
        const lines = Array.from(range.getClientRects()).filter((r) => r.width > 2);
        const controls = Array.from(document.querySelectorAll('.top-right, .cv-menu'))
          .map((el) => el.getBoundingClientRect());
        for (const control of controls) {
          for (const line of lines) {
            if (control.left < line.right && control.right > line.left
              && control.top < line.bottom && control.bottom > line.top) {
              return `control ${Math.round(control.left)}..${Math.round(control.right)} × ${Math.round(control.top)}..${Math.round(control.bottom)} overlaps eyebrow line ${Math.round(line.left)}..${Math.round(line.right)} × ${Math.round(line.top)}..${Math.round(line.bottom)}`;
            }
          }
        }
        return null;
      });
      expect(overlap).toBeNull();
    });

    test('no text is clipped or overflowed', async ({ page }) => {
      const overflowed = await page.evaluate(() => {
        const els = document.querySelectorAll('h1, h2, h3, p, a, button');
        for (const el of Array.from(els)) {
          const r = el.getBoundingClientRect();
          if (r.right > window.innerWidth + 20 && r.width > 0) {
            return (el as HTMLElement).innerText.slice(0, 40);
          }
        }
        return null;
      });
      expect(overflowed, `${vp.name}: no text overflow`).toBeNull();
    });

    test('no text is clipped inside its container', async ({ page }) => {
      const clipped = await page.evaluate(() => {
        const els = document.querySelectorAll('.cap-card, .card, .hero-stat, .edu-card, .tech-cat, p, h1, h2, h3, li');
        for (const el of Array.from(els)) {
          const h = el as HTMLElement;
          const ov = getComputedStyle(h).overflow;
          if (ov === 'hidden' || ov === 'auto' || ov === 'scroll') continue;
          let ancestor = h.parentElement;
          let clipped = false;
          while (ancestor && ancestor !== document.body) {
            const aOv = getComputedStyle(ancestor).overflow;
            if (aOv === 'hidden' || aOv === 'auto' || aOv === 'scroll') { clipped = true; break; }
            ancestor = ancestor.parentElement;
          }
          if (clipped) continue;
          if (!getComputedStyle(h).display.includes('inline') && h.clientWidth > 0 && h.scrollWidth > h.clientWidth + 2) {
            const cls = typeof h.className === 'string' ? h.className.split(' ')[0] : '';
            return `${h.tagName}.${cls}: ${(h.innerText || '').slice(0, 50)}`;
          }
        }
        return null;
      });
      expect(clipped, `${vp.name}: clipped text`).toBeNull();
    });

    test('touch targets are at least 44×44px on mobile', async ({ page }) => {
      if (vp.width >= 768) return; // skip desktop

      const buttons = page.locator('a.btn');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const box = await buttons.nth(i).boundingBox();
        if (!box) continue;
        expect(
          box.width >= 44 || box.height >= 44,
          `Touch target ${i} too small: ${box.width}×${box.height}`
        ).toBeTruthy();
      }
    });

    test('header controls meet 44px touch height on mobile', async ({ page }) => {
      if (vp.width >= 768) return; // skip desktop

      for (const sel of ['.langsw button', '.iconbtn', '.footer-social-icon']) {
        const els = page.locator(sel);
        const count = await els.count();
        for (let i = 0; i < count; i++) {
          const box = await els.nth(i).boundingBox();
          if (!box || box.width === 0) continue;
          // Math.round: sub-pixel layout can report 43.9999 for a 44px target
          expect(Math.round(box.height), `${sel}[${i}] height`).toBeGreaterThanOrEqual(44);
        }
      }
    });

    test('footer columns stack on mobile with the brand spanning both tracks', async ({ page }) => {
      if (vp.width >= 768) return;
      const footer = page.locator('footer');
      const info = await footer.locator('.mx-auto.grid').evaluate((el) => {
        const tracks = window.getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean);
        const nav = el.getBoundingClientRect();
        const brand = el.firstElementChild!.getBoundingClientRect();
        const columns = Array.from(el.children).slice(1).map((child) => child.getBoundingClientRect());
        return {
          tracks: tracks.length,
          navWidth: nav.width,
          brandWidth: brand.width,
          brandBottom: brand.bottom,
          columnTop: Math.min(...columns.map((r) => r.top)),
        };
      });
      expect(info.tracks, 'footer keeps two tracks on mobile').toBe(2);
      expect(Math.abs(info.brandWidth - info.navWidth), 'brand spans both footer tracks').toBeLessThanOrEqual(1);
      expect(info.columnTop, 'link columns sit below the spanning brand').toBeGreaterThanOrEqual(info.brandBottom - 1);
    });
  });
}

test.describe('What I do card layout', () => {
  test('the fifth OdemLab card spans the row on desktop and stacks on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    const grid = page.locator('#what-i-do .cap-grid');
    const cards = page.locator('#what-i-do .cap-card');
    await expect(cards).toHaveCount(5);
    // Capability entries are full-width rows; the wide OdemLab card spans the same row.
    const desktopGrid = await grid.boundingBox();
    const desktopLast = await cards.last().boundingBox();
    expect(desktopLast!.width).toBeGreaterThan(desktopGrid!.width * 0.9);
    const desktopMain = await page.locator('#what-i-do .cap-card--wide .cap-card-main').boundingBox();
    const desktopAside = await page.locator('#what-i-do .cap-card--wide .cap-aside').boundingBox();
    expect(desktopAside!.x).toBeGreaterThan(desktopMain!.x + desktopMain!.width);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    const mobileGrid = await grid.boundingBox();
    const mobileLast = await cards.last().boundingBox();
    expect(mobileLast!.width).toBeGreaterThan(mobileGrid!.width * 0.9);
    const mobileMain = await page.locator('#what-i-do .cap-card--wide .cap-card-main').boundingBox();
    const mobileAside = await page.locator('#what-i-do .cap-card--wide .cap-aside').boundingBox();
    expect(mobileAside!.y).toBeGreaterThan(mobileMain!.y + mobileMain!.height - 1);
  });

  test('capability rows share a ledger rail, cap prose, and expand details in place', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.locator('#what-i-do .cap-card').first().waitFor({ state: 'attached' });

    const desktop = await page.evaluate(() => {
      document.querySelectorAll<HTMLElement>('.section-block').forEach((section) => {
        section.style.contentVisibility = 'visible';
      });
      const scope = document.querySelector('#what-i-do') as HTMLElement;
      const rows = Array.from(scope.querySelectorAll<HTMLElement>('.cap-card:not(.cap-card--wide)')).map((row) => {
        const head = row.querySelector<HTMLElement>('.cap-card-head')!;
        const spec = row.querySelector<HTMLElement>('.cap-spec')!;
        const title = row.querySelector<HTMLElement>('.cap-title')!;
        const desc = row.querySelector<HTMLElement>('.cap-desc')!;
        const main = row.querySelector<HTMLElement>('.cap-card-main')!;
        const proof = row.querySelector<HTMLElement>('.cap-proof')!.getBoundingClientRect();
        const toggle = row.querySelector<HTMLElement>('.cap-toggle')!.getBoundingClientRect();
        const headStyle = getComputedStyle(head);
        const headRect = head.getBoundingClientRect();
        const specRect = spec.getBoundingClientRect();
        const specItem = row.querySelector<HTMLElement>('.cap-spec-item')!;
        const mark = row.querySelector<HTMLElement>('.cap-spec-mark')!;
        const label = row.querySelector<HTMLElement>('.cap-spec-label')!;
        const markRect = mark.getBoundingClientRect();
        const labelStyle = getComputedStyle(label);
        return {
          railGap: (headRect.right - specRect.right) - (parseFloat(headStyle.paddingRight) + parseFloat(headStyle.borderRightWidth)),
          railCoverage: headRect.height / row.getBoundingClientRect().height,
          specRight: specRect.right,
          titleLeft: title.getBoundingClientRect().left,
          descWidth: desc.getBoundingClientRect().width,
          mainWidth: main.getBoundingClientRect().width,
          proofHeight: proof.height,
          toggleHeight: toggle.height,
          actionRowDelta: Math.abs((proof.top + proof.height / 2) - (toggle.top + toggle.height / 2)),
          actionGap: toggle.left - proof.right,
          leaderContent: getComputedStyle(specItem, '::after').content,
          leaderHeight: getComputedStyle(specItem, '::after').height,
          markWidth: markRect.width,
          markClip: getComputedStyle(mark).clipPath,
          markLeft: markRect.left,
          itemLeft: specItem.getBoundingClientRect().left,
          labelLeft: label.getBoundingClientRect().left,
          labelAlign: labelStyle.textAlign,
        };
      });
      const wide = scope.querySelector<HTMLElement>('.cap-card--wide')!;
      const wideTitle = wide.querySelector<HTMLElement>('.cap-title')!;
      const asideTitle = wide.querySelector<HTMLElement>('.cap-aside-title')!;
      const wideHead = wide.querySelector<HTMLElement>('.cap-card-head')!;
      const wideMark = wide.querySelector<HTMLElement>('.cap-spec-mark')!;
      return {
        specDirection: getComputedStyle(scope.querySelector<HTMLElement>('.cap-card:not(.cap-card--wide) .cap-spec')!).flexDirection,
        rows,
        wide: {
          tileRight: wide.querySelector<HTMLElement>('.cap-icon')!.getBoundingClientRect().right,
          titleLeft: wideTitle.getBoundingClientRect().left,
          titleSize: parseFloat(getComputedStyle(wideTitle).fontSize),
          asideTitleSize: parseFloat(getComputedStyle(asideTitle).fontSize),
          headPaddingLeft: parseFloat(getComputedStyle(wideHead).paddingLeft),
          markInset: wideMark.getBoundingClientRect().left - wideHead.getBoundingClientRect().left,
        },
      };
    });

    expect(desktop.specDirection).toBe('column');
    expect(desktop.rows).toHaveLength(4);
    for (const row of desktop.rows) {
      expect(row.railGap, 'spec sits against the rail hairline').toBeGreaterThanOrEqual(-1.5);
      expect(row.railGap, 'spec sits against the rail hairline').toBeLessThanOrEqual(2);
      expect(row.railCoverage, 'rail hairline spans the row').toBeGreaterThan(0.65);
      expect(row.descWidth, 'description keeps a readable measure').toBeLessThan(row.mainWidth * 0.78);
      expect(Math.round(row.proofHeight)).toBeGreaterThanOrEqual(44);
      expect(Math.round(row.toggleHeight)).toBeGreaterThanOrEqual(44);
      expect(row.actionRowDelta, 'proof link and details toggle share one line').toBeLessThan(2.5);
      expect(row.actionGap).toBeGreaterThan(8);
      expect(row.leaderContent, 'spec term carries a trailing index rule').not.toBe('none');
      expect(row.leaderHeight).toBe('1px');
      expect(row.markWidth, 'crisp diamond marker').toBeCloseTo(6, 0);
      expect(row.markClip).not.toBe('none');
      expect(row.labelLeft - row.markLeft, 'marker leads its term').toBeGreaterThan(6);
      expect(row.labelAlign, 'terms read left to right beside their marker').not.toBe('right');
    }
    expect(Math.abs(desktop.wide.tileRight - desktop.rows[0].specRight), 'wide card tile aligns with row specs').toBeLessThanOrEqual(2.5);
    expect(Math.abs(desktop.wide.titleLeft - desktop.rows[0].titleLeft), 'wide card title aligns with row titles').toBeLessThanOrEqual(2.5);
    expect(desktop.wide.titleSize, 'wide card title leads the panel title').toBeGreaterThan(desktop.wide.asideTitleSize);
    expect(desktop.wide.headPaddingLeft, 'wide ledger is inset from the card border').toBeGreaterThanOrEqual(12);
    expect(desktop.wide.markInset, 'wide markers clear the card border').toBeGreaterThanOrEqual(desktop.wide.headPaddingLeft);

    // Opening details expands below the action line without moving the toggle.
    const firstRow = page.locator('#what-i-do .cap-card:not(.cap-card--wide)').first();
    const toggle = firstRow.locator('.cap-toggle');
    const disclosure = firstRow.locator('.cap-details-wrap');
    await expect(disclosure).toHaveAttribute('inert', '');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const toggleBefore = await toggle.boundingBox();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(disclosure).not.toHaveAttribute('inert', '');
    await expect.poll(async () => (await disclosure.boundingBox())?.height ?? 0).toBeGreaterThan(20);
    const toggleAfter = await toggle.boundingBox();
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(Math.abs((toggleAfter!.y + scrollAfter) - (toggleBefore!.y + scrollBefore)), 'toggle stays put when details open').toBeLessThanOrEqual(1);

    // Mobile: rail terms run inline, prose uses the full width, controls stay on one row.
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.reload();
      await page.waitForLoadState('domcontentloaded');
      await page.locator('#what-i-do .cap-card').first().waitFor({ state: 'attached' });
      const mobile = await page.evaluate(() => {
        document.querySelectorAll<HTMLElement>('.section-block').forEach((section) => {
          section.style.contentVisibility = 'visible';
        });
        const rows = Array.from(document.querySelectorAll<HTMLElement>('#what-i-do .cap-card:not(.cap-card--wide)')).map((row) => {
          const head = row.querySelector<HTMLElement>('.cap-card-head')!;
          const spec = row.querySelector<HTMLElement>('.cap-spec')!;
          const title = row.querySelector<HTMLElement>('.cap-title')!;
          const proof = row.querySelector<HTMLElement>('.cap-proof')!.getBoundingClientRect();
          const toggle = row.querySelector<HTMLElement>('.cap-toggle')!.getBoundingClientRect();
          return {
            direction: getComputedStyle(spec).flexDirection,
            specHeight: spec.getBoundingClientRect().height,
            specLeft: spec.getBoundingClientRect().left,
            titleLeft: title.getBoundingClientRect().left,
            borderRight: getComputedStyle(head).borderRightStyle,
            leaderDisplay: getComputedStyle(row.querySelector<HTMLElement>('.cap-spec-item')!, '::after').display,
            proofHeight: proof.height,
            toggleHeight: toggle.height,
            actionRowDelta: Math.abs((proof.top + proof.height / 2) - (toggle.top + toggle.height / 2)),
          };
        });
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          rows,
        };
      });
      expect(mobile.overflow, `no horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
      for (const row of mobile.rows) {
        expect(row.direction, `inline spec at ${width}px`).toBe('row');
        expect(row.specHeight, `single-line spec at ${width}px`).toBeLessThanOrEqual(16);
        expect(Math.abs(row.specLeft - row.titleLeft), `left edge shared at ${width}px`).toBeLessThanOrEqual(1.5);
        expect(row.borderRight, `rail hairline collapses at ${width}px`).toBe('none');
        expect(row.leaderDisplay, `leader rules drop out at ${width}px`).toBe('none');
        expect(Math.round(row.proofHeight)).toBeGreaterThanOrEqual(44);
        expect(Math.round(row.toggleHeight)).toBeGreaterThanOrEqual(44);
        expect(row.actionRowDelta, `controls share a line at ${width}px`).toBeLessThan(2.5);
      }
    }
  });
});

test.describe('Short laptop hero', () => {
  test.use({ viewport: { width: 1024, height: 768 } });

  test('centered dock clears the hero contact channels', async ({ page }) => {
    for (const vp of [
      { width: 1024, height: 768 },
      { width: 1180, height: 780 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(500);
      const dock = await page.locator('.dock').boundingBox();
      const items = page.locator('.hero-contact a, .hero-contact .hero-loc');
      await expect(items.first()).toBeVisible();
      for (let i = 0; i < await items.count(); i++) {
        const box = await items.nth(i).boundingBox();
        if (!box) continue;
        const overlaps = dock !== null
          && box.x < dock.x + dock.width
          && box.x + box.width > dock.x
          && box.y < dock.y + dock.height
          && box.y + box.height > dock.y;
        expect(overlaps, `contact channel ${i} sits under the centered dock at ${vp.width}×${vp.height}`).toBe(false);
      }
    }
  });
});

test.describe('Hero dock clearance', () => {
  const VIEWPORTS = [
    { width: 960, height: 680 },
    { width: 1024, height: 768 },
    { width: 1280, height: 680 },
    { width: 1280, height: 720 },
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1536, height: 864 },
    { width: 1600, height: 900 },
    { width: 768, height: 840 },
    { width: 768, height: 900 },
    { width: 768, height: 1024 },
    { width: 820, height: 900 },
    { width: 900, height: 900 },
  ];

  for (const lang of [
    { path: '/', label: 'EN' },
    { path: '/fr/', label: 'FR' },
  ]) {
    test(`visible cover content clears the fixed dock on desktop and tablet (${lang.label})`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS[0]);
      await page.goto(lang.path);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700); // dock entrance settles

      for (const vp of VIEWPORTS) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(80);
        const overlaps = await page.evaluate(() => {
          const dock = document.querySelector('.dock');
          if (!dock) return ['dock missing'];
          const d = dock.getBoundingClientRect();
          if (d.width === 0 || d.height === 0) return ['dock not visible'];
          const selectors = '.hero-actions > *, .hero-contact, .hero-contact a, .hero-eyebrow, .hero-title, .hero-lede:not(.lede-short), .plate, .hero-visual, .hero-orbit';
          const bad: string[] = [];
          const seen = new Set<string>();
          for (const el of Array.from(document.querySelectorAll(selectors))) {
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            const ox = Math.min(r.right, d.right) - Math.max(r.left, d.left);
            const oy = Math.min(r.bottom, d.bottom) - Math.max(r.top, d.top);
            if (ox > 0.5 && oy > 0.5) {
              const name = (typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName;
              const key = `${name}@${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`;
              if (!seen.has(key)) {
                seen.add(key);
                bad.push(`${name} overlaps dock by ${Math.round(ox)}×${Math.round(oy)}px at ${Math.round(r.left)},${Math.round(r.top)}`);
              }
            }
          }
          return bad;
        });
        expect(overlaps, `${lang.label} ${vp.width}×${vp.height}: ${overlaps.join(' | ')}`).toEqual([]);
      }
    });
  }

  test('tablet stacked cover shows a meaningful portrait that clears the dock', async ({ page }) => {
    for (const path of ['/', '/fr/']) {
      await page.setViewportSize({ width: 768, height: 900 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      for (const vp of [{ width: 768, height: 900 }, { width: 768, height: 1024 }]) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(80);
        const m = await page.evaluate(() => {
          const visual = document.querySelector('.hero-visual') as HTMLElement;
          const orbit = document.querySelector('.hero-orbit') as HTMLElement;
          const dock = document.querySelector('.dock') as HTMLElement;
          const vr = visual.getBoundingClientRect();
          const ord = orbit.getBoundingClientRect();
          const dr = dock.getBoundingClientRect();
          return {
            display: getComputedStyle(visual).display,
            height: vr.height,
            orbitBottom: ord.bottom,
            orbitWidth: ord.width,
            dockTop: dr.top,
          };
        });
        expect(m.display, `${path} ${vp.width}×${vp.height} keeps the portrait`).not.toBe('none');
        expect(m.height, `${path} ${vp.width}×${vp.height} portrait frame is meaningful`).toBeGreaterThanOrEqual(160);
        expect(m.orbitWidth, 'orbit frame fits inside the portrait box').toBeLessThanOrEqual(m.height + 1);
        expect(m.orbitBottom, `${path} ${vp.width}×${vp.height} portrait clears the dock`).toBeLessThanOrEqual(m.dockTop - 8);
      }
    }
  });
});

test.describe('Section headers', () => {
  test('vary per section, stay left-aligned, and stack cleanly on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const measure = () => page.evaluate(() => {
      document.querySelectorAll<HTMLElement>('.section-block').forEach((section) => {
        section.style.contentVisibility = 'visible';
      });
      const heads = Array.from(document.querySelectorAll<HTMLElement>('.section-head'));
      const rows = heads.map((head) => {
        const section = head.closest('section') as HTMLElement;
        const h2 = head.querySelector('h2') as HTMLElement;
        const sub = head.querySelector('.sub') as HTMLElement;
        const hr = h2.getBoundingClientRect();
        const sr = sub.getBoundingClientRect();
        const headRect = head.getBoundingClientRect();
        const subStyle = getComputedStyle(sub);
        const next = head.nextElementSibling?.firstElementChild as HTMLElement | null;
        return {
          id: section.id,
          variant: Array.from(head.classList).find((c) => c.startsWith('section-head--')) ?? '',
          display: getComputedStyle(head).display,
          fontFamily: subStyle.fontFamily,
          fontStyle: subStyle.fontStyle,
          textAlign: subStyle.textAlign,
          h2Left: hr.left, h2Right: hr.right, h2Bottom: hr.bottom,
          subLeft: sr.left, subTop: sr.top, subRight: sr.right,
          headRight: headRect.right,
          gap: next ? next.getBoundingClientRect().top - headRect.bottom : 0,
          viewport: document.documentElement.clientWidth,
        };
      });
      return Object.fromEntries(rows.map((row) => [row.id, row]));
    });

    const desktop = await measure();
    expect(desktop.work.variant).toBe('section-head--split');
    expect(desktop['what-i-do'].variant).toBe('section-head--lead');
    expect(desktop.experience.variant).toBe('section-head--inline');
    expect(desktop.education.variant).toBe('section-head--stack');
    expect(desktop.behind.variant).toBe('section-head--aside');
    expect(desktop.contact.variant).toBe('section-head--statement');

    expect(desktop.work.fontStyle).toBe('italic');
    expect(desktop['what-i-do'].fontFamily, 'lead deck uses Newsreader, not the body sans').toContain('Newsreader');
    expect(desktop['what-i-do'].fontStyle).toBe('normal');
    expect(desktop.behind.fontFamily, 'aside deck uses Newsreader').toContain('Newsreader');
    expect(desktop.behind.fontStyle).toBe('italic');
    expect(desktop.contact.fontFamily).toContain('Inter');
    expect(desktop.contact.fontStyle).toBe('normal');
    expect(desktop.work.gap, 'work grid clears the header').toBeGreaterThanOrEqual(30);

    for (const head of Object.values(desktop)) {
      expect(Math.abs(head.gap - 32), `${head.id} content starts 32px below its header (${head.gap})`).toBeLessThanOrEqual(1);
      expect(head.textAlign, `${head.id} deck is left-aligned`).toBe('left');
      expect(head.subRight, `${head.id} deck stays inside the header`).toBeLessThanOrEqual(head.headRight + 1);
      if (['split', 'lead', 'aside'].some((v) => head.variant.includes(v))) {
        expect(head.subLeft, `${head.id} deck sits beside the title`).toBeGreaterThan(head.h2Right - 1);
        expect(Math.abs(head.subRight - head.headRight), `${head.id} deck is flush right`).toBeLessThanOrEqual(1);
      } else if (head.variant.includes('inline')) {
        expect(head.display, `${head.id} deck shares the title row`).toBe('flex');
      } else {
        expect(head.subTop, `${head.id} deck stacks under the title`).toBeGreaterThanOrEqual(head.h2Bottom + 8);
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await measure();
    for (const head of Object.values(mobile)) {
      expect(Math.abs(head.gap - 24), `${head.id} content starts 24px below its header on mobile (${head.gap})`).toBeLessThanOrEqual(1);
      expect(head.textAlign, `${head.id} mobile deck is left-aligned`).toBe('left');
      expect(head.subTop, `${head.id} mobile deck stacks under the title`).toBeGreaterThanOrEqual(head.h2Bottom + 6);
      expect(head.subLeft, `${head.id} mobile deck aligns with the title`).toBeCloseTo(head.h2Left, 0);
      expect(head.subRight, `${head.id} mobile deck fits the viewport`).toBeLessThanOrEqual(head.viewport);
    }
  });
});

test.describe('Ledger rows and stack columns', () => {
  test('stack headers share column edges and stacked rows align with the section heading', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.stack-layer').first(), 'stack ledger mounted').toBeAttached();
    await expect(page.locator('.edu-row').first(), 'education ledger mounted').toBeAttached();

    const measure = () => page.evaluate(() => {
      document.querySelectorAll<HTMLElement>('.section-block').forEach((s) => {
        s.style.contentVisibility = 'visible';
      });
      const left = (el: Element | null) => (el ? Math.round(el.getBoundingClientRect().left * 10) / 10 : null);
      const layer = document.querySelector('.stack-layer');
      const eduRow = document.querySelector('.edu-row');
      return {
        behindHeadLeft: left(document.querySelector('#behind .section-head h2')),
        mapHeadLeft: left(document.querySelector('.stack-map-head')),
        headCells: Array.from(document.querySelectorAll('.stack-map-head > *')).map(left),
        layerLeft: left(layer),
        layerKids: layer ? Array.from(layer.children).map(left) : [],
        eduHeadLeft: left(document.querySelector('#education .section-head h2')),
        eduRowLeft: left(eduRow),
        eduYearLeft: left(document.querySelector('.edu-row-year')),
        eduMainLeft: left(document.querySelector('.edu-row-main')),
      };
    });

    const desktop = await measure();
    expect(desktop.headCells.length, 'three stack ledger columns').toBe(3);
    for (let i = 0; i < 3; i++) {
      expect(
        Math.abs(desktop.headCells[i]! - desktop.layerKids[i]!),
        `stack header column ${i} aligns with its layer column (${desktop.headCells[i]} vs ${desktop.layerKids[i]})`,
      ).toBeLessThanOrEqual(1);
    }
    expect(Math.abs(desktop.mapHeadLeft! - desktop.layerLeft!), 'stack header row shares the layer row edge').toBeLessThanOrEqual(1);
    expect(Math.abs(desktop.mapHeadLeft! - desktop.behindHeadLeft!), 'stack ledger aligns with its section heading').toBeLessThanOrEqual(1);
    expect(Math.abs(desktop.eduRowLeft! - desktop.eduHeadLeft!), 'education ledger aligns with its section heading').toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 1024, height: 900 });
    const laptop = await measure();
    expect(Math.abs(laptop.eduRowLeft! - laptop.eduHeadLeft!), 'education row aligns with its heading at 1024px').toBeLessThanOrEqual(1);
    expect(Math.abs(laptop.eduYearLeft! - laptop.eduRowLeft!), 'education year cell sits on the row edge at 1024px').toBeLessThanOrEqual(1);

    for (const vp of [{ width: 768, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(vp);
      const m = await measure();
      const label = `${vp.width}×${vp.height}`;
      expect(Math.abs(m.eduRowLeft! - m.eduHeadLeft!), `education row aligns with its heading at ${label}`).toBeLessThanOrEqual(1);
      expect(Math.abs(m.eduYearLeft! - m.eduHeadLeft!), `education year aligns with its heading at ${label}`).toBeLessThanOrEqual(1);
      expect(Math.abs(m.eduMainLeft! - m.eduHeadLeft!), `education copy aligns with its heading at ${label}`).toBeLessThanOrEqual(1);
      expect(Math.abs(m.layerLeft! - m.behindHeadLeft!), `stack layer aligns with its heading at ${label}`).toBeLessThanOrEqual(1);
      for (const childLeft of m.layerKids) {
        expect(Math.abs(childLeft! - m.behindHeadLeft!), `stack layer content aligns with its heading at ${label}`).toBeLessThanOrEqual(1);
      }
    }
  });
});

test.describe('Editorial rhythm', () => {
  test('buttons keep a 44px target from desktop to phone', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#work .card').first(), 'work cards mounted').toBeAttached();
    await expect(page.locator('#experience .job').first(), 'timeline mounted').toBeAttached();

    for (const vp of [{ width: 1265, height: 900 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(80);
      const buttons = await page.evaluate(() => {
        document.querySelectorAll<HTMLElement>('.section-block').forEach((section) => {
          section.style.contentVisibility = 'visible';
        });
        const rows: { cls: string; h: number; display: string }[] = [];
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('a.btn, button.btn'))) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          rows.push({ cls: el.className, h: r.height, display: cs.display });
        }
        return rows;
      });
      expect(buttons.length, `buttons rendered at ${vp.width}px`).toBeGreaterThan(0);
      for (const b of buttons) {
        expect(Math.round(b.h), `button height at ${vp.width}px (${b.cls})`).toBeGreaterThanOrEqual(44);
      }
      const small = await page.locator('.btn-sm').first().evaluate((el) => {
        const cs = getComputedStyle(el);
        return { display: cs.display, alignItems: cs.alignItems };
      });
      // Inside a flex row a flex item's computed display is blockified to `flex`.
      expect(['inline-flex', 'flex'], 'small button uses flex layout to centre its label').toContain(small.display);
      expect(small.alignItems, 'small button vertically centres its label').toBe('center');
    }
  });

  test('job and education rows share a serif heading scale and a 68ch prose measure', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.job h3').first(), 'timeline mounted').toBeAttached();
    await expect(page.locator('.edu-row-title h3').first(), 'education ledger mounted').toBeAttached();

    const measure = () =>
      page.evaluate(() => {
        document.querySelectorAll<HTMLElement>('.section-block').forEach((section) => {
          section.style.contentVisibility = 'visible';
        });
        const chWidth = (el: Element, chars: number) => {
          const cs = getComputedStyle(el);
          const probe = document.createElement('span');
          probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};letter-spacing:${cs.letterSpacing};`;
          probe.textContent = '0'.repeat(chars);
          document.body.appendChild(probe);
          const width = probe.getBoundingClientRect().width;
          probe.remove();
          return width;
        };
        const bullets = Array.from(document.querySelectorAll<HTMLElement>('.job li'));
        const descriptions = Array.from(document.querySelectorAll<HTMLElement>('.edu-desc'));
        const jobHead = document.querySelector<HTMLElement>('.job h3')!;
        const eduHead = document.querySelector<HTMLElement>('.edu-row-title h3')!;
        const jobStyle = getComputedStyle(jobHead);
        const eduStyle = getComputedStyle(eduHead);
        return {
          jobCount: bullets.length,
          eduCount: descriptions.length,
          jobMax: Math.max(...bullets.map((li) => li.clientWidth - parseFloat(getComputedStyle(li).paddingLeft))),
          jobCap: chWidth(bullets[0], 68),
          eduMax: Math.max(...descriptions.map((d) => d.clientWidth)),
          eduCap: chWidth(descriptions[0], 68),
          jobAlign: getComputedStyle(bullets[0]).textAlign,
          eduAlign: getComputedStyle(descriptions[0]).textAlign,
          jobFamily: jobStyle.fontFamily,
          eduFamily: eduStyle.fontFamily,
          jobSize: parseFloat(jobStyle.fontSize),
          eduSize: parseFloat(eduStyle.fontSize),
          jobWeight: jobStyle.fontWeight,
          eduWeight: eduStyle.fontWeight,
        };
      });

    const desktop = await measure();
    expect(desktop.jobCount, 'experience bullets rendered').toBeGreaterThan(0);
    expect(desktop.eduCount, 'education rows rendered').toBeGreaterThan(0);
    expect(desktop.jobMax, 'experience bullets stay inside the 68ch measure').toBeLessThanOrEqual(desktop.jobCap + 1);
    expect(desktop.jobMax, 'the 68ch cap is active on wide screens').toBeGreaterThan(desktop.jobCap - 2);
    expect(desktop.eduMax, 'education copy stays inside the 68ch measure').toBeLessThanOrEqual(desktop.eduCap + 1);
    expect(desktop.jobAlign, 'experience bullets are justified on desktop').toBe('justify');
    expect(desktop.eduAlign, 'education copy is justified on desktop').toBe('justify');
    expect(desktop.jobFamily, 'job titles use Newsreader').toContain('Newsreader');
    expect(desktop.eduFamily, 'education titles use Newsreader').toContain('Newsreader');
    expect(desktop.jobSize, 'job and education titles share the desktop scale').toBe(desktop.eduSize);
    expect(desktop.jobWeight, 'job and education titles share the heading weight').toBe(desktop.eduWeight);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(80);
    const mobile = await measure();
    expect(mobile.jobMax, 'mobile bullets stay inside the measure').toBeLessThanOrEqual(mobile.jobCap + 1);
    expect(mobile.eduMax, 'mobile education copy stays inside the measure').toBeLessThanOrEqual(mobile.eduCap + 1);
    expect(mobile.jobSize, 'job and education titles share the small-screen scale').toBe(mobile.eduSize);
    expect(mobile.jobSize, 'row headings step down below 1024px').toBeLessThan(desktop.jobSize);
    expect(mobile.jobAlign, 'mobile prose is left-aligned, not justified').toBe('left');
    expect(mobile.eduAlign, 'mobile education prose is left-aligned').toBe('left');
  });

  test('hero lede is a roman Newsreader standfirst, left-aligned at every width', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);

    const read = () =>
      page.evaluate(() => {
        const full = document.querySelector<HTMLElement>('.lede-full')!;
        const short = document.querySelector<HTMLElement>('.lede-short')!;
        const el = getComputedStyle(full).display === 'none' ? short : full;
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const h1 = document.querySelector<HTMLElement>('.hero-title')!.getBoundingClientRect();
        const probe = document.createElement('span');
        probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};letter-spacing:${cs.letterSpacing};`;
        probe.textContent = '0'.repeat(46);
        document.body.appendChild(probe);
        const measure46 = probe.getBoundingClientRect().width;
        probe.remove();
        return {
          family: cs.fontFamily,
          style: cs.fontStyle,
          weight: cs.fontWeight,
          size: parseFloat(cs.fontSize),
          lineHeight: parseFloat(cs.lineHeight),
          align: cs.textAlign,
          width: rect.width,
          left: rect.left,
          h1Left: h1.left,
          measure46,
          text: el.textContent ?? '',
        };
      });

    const desktop = await read();
    expect(desktop.family, 'hero lede uses Newsreader, not Inter').toContain('Newsreader');
    expect(desktop.style, 'hero lede stays roman, not italic').toBe('normal');
    expect(desktop.weight, 'hero lede sits at text weight below the H1').toBe('400');
    expect(desktop.size, 'hero lede keeps an editorial standfirst scale').toBeGreaterThanOrEqual(20);
    expect(desktop.lineHeight / desktop.size, 'standfirst leading stays generous').toBeGreaterThanOrEqual(1.35);
    expect(desktop.align, 'hero lede is left-aligned, never justified').toBe('left');
    expect(Math.abs(desktop.left - desktop.h1Left), 'standfirst shares the H1 left edge').toBeLessThanOrEqual(1);
    expect(desktop.width, 'standfirst stays within its 46ch measure').toBeLessThanOrEqual(desktop.measure46 + 1);

    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(100);
    const laptop = await read();
    expect(laptop.family).toContain('Newsreader');
    expect(laptop.style).toBe('normal');
    expect(laptop.align).toBe('left');
    expect(laptop.size, 'short-laptop standfirst steps down').toBeLessThan(desktop.size);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(100);
    const mobile = await read();
    expect(mobile.text, 'phones use the short lede').toContain('Ahmed Ouarrali');
    expect(mobile.family).toContain('Newsreader');
    expect(mobile.style).toBe('normal');
    expect(mobile.align).toBe('left');
  });

  test('dock and preview folios stay flat with no frosted blur', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.thumb--image').first(), 'preview folios mounted').toBeAttached();

    const read = () =>
      page.evaluate(() => {
        const cardProbe = document.createElement('div');
        cardProbe.style.background = 'var(--card)';
        document.body.appendChild(cardProbe);
        const cardBg = getComputedStyle(cardProbe).backgroundColor;
        cardProbe.remove();
        const dock = document.querySelector<HTMLElement>('.dock')!;
        const dockStyle = getComputedStyle(dock);
        const label = document.querySelector<HTMLElement>('.dock-label')!;
        const labelStyle = getComputedStyle(label);
        const contents = document.querySelector<HTMLElement>('.dock-contents')!;
        const thumbImages = Array.from(document.querySelectorAll<HTMLElement>('.thumb img'));
        return {
          cardBg,
          dockBg: dockStyle.backgroundColor,
          dockShadow: dockStyle.boxShadow,
          dockBackdrop: `${dockStyle.backdropFilter} ${dockStyle.getPropertyValue('-webkit-backdrop-filter')}`,
          contentsDisplay: getComputedStyle(contents).display,
          labelBg: labelStyle.backgroundColor,
          labelBackdrop: `${labelStyle.backdropFilter} ${labelStyle.getPropertyValue('-webkit-backdrop-filter')}`,
          bleedCount: document.querySelectorAll('.thumb-bg').length,
          imageThumbCount: document.querySelectorAll('.thumb--image').length,
          blurredThumbImages: thumbImages.filter((img) => getComputedStyle(img).filter.includes('blur')).length,
        };
      });

    const desktop = await read();
    expect(desktop.imageThumbCount, 'project previews use image folios').toBeGreaterThan(0);
    expect(desktop.dockBg, 'dock is an opaque card surface').toBe(desktop.cardBg);
    expect(desktop.dockShadow, 'dock is flat, not lifted').toBe('none');
    expect(desktop.dockBackdrop, 'dock has no backdrop blur').not.toContain('blur');
    expect(desktop.contentsDisplay, 'contents chip stays off desktop icon docks').toBe('none');
    expect(desktop.bleedCount, 'no blurred screenshot bleed behind thumbnails').toBe(0);
    expect(desktop.blurredThumbImages, 'preview images are sharp, with no blur filter').toBe(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.dock-label')).toBeVisible();
    const mobile = await read();
    expect(mobile.dockBackdrop, 'mobile dock has no backdrop blur').not.toContain('blur');
    expect(mobile.contentsDisplay, 'contents chip shows on phone docks').not.toBe('none');
    expect(mobile.labelBg, 'mobile dock label is opaque card stock').toBe(mobile.cardBg);
    expect(mobile.labelBackdrop, 'mobile dock label has no backdrop blur').not.toContain('blur');

    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(80);
    const landscape = await read();
    expect(landscape.contentsDisplay, 'short landscape docks stay icon-only').toBe('none');
  });

  test('about language rail holds a stable column across EN and FR', async ({ page }) => {
    await page.setViewportSize({ width: 1265, height: 900 });
    const widths: Record<string, Record<string, number>> = {};
    for (const [lang, path] of [['en', '/'], ['fr', '/fr/']] as const) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.about-langs'), `${lang} languages panel mounted`).toBeAttached();
      await expect(page.locator('.about-main'), `${lang} about main column mounted`).toBeAttached();
      widths[lang] = {};
      for (const width of [1265, 768]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(80);
        const m = await page.evaluate(() => {
          document.querySelectorAll<HTMLElement>('.section-block').forEach((section) => {
            section.style.contentVisibility = 'visible';
          });
          const rail = document.querySelector('.about-langs')!.getBoundingClientRect();
          const main = document.querySelector('.about-main')!.getBoundingClientRect();
          return {
            rail: rail.width,
            main: main.width,
            railLeft: rail.left,
            mainRight: main.right,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });
        expect(m.overflow, `${lang} ${width}px: no horizontal overflow`).toBeLessThanOrEqual(0);
        expect(Math.abs(m.rail - 288), `${lang} ${width}px: language rail is 18rem (${m.rail})`).toBeLessThanOrEqual(1);
        expect(m.railLeft, `${lang} ${width}px: language rail sits beside the main column`).toBeGreaterThan(m.mainRight - 1);
        widths[lang]![String(width)] = m.rail;
        widths[`${lang}Main`] ??= {};
        widths[`${lang}Main`]![String(width)] = m.main;
      }
    }
    for (const width of ['1265', '768']) {
      expect(Math.abs(widths.en![width]! - widths.fr![width]!), `rail width matches in EN and FR at ${width}px`).toBeLessThanOrEqual(1);
      expect(Math.abs(widths.enMain![width]! - widths.frMain![width]!), `main column width matches in EN and FR at ${width}px`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe('Dock indicator', () => {
  test('tracks the active item across resizes', async ({ page }) => {
    const drift = () =>
      page.evaluate(() => {
        const dock = document.querySelector('.dock') as HTMLElement;
        const btn = document.querySelector('.dock-item.active') as HTMLElement | null;
        const ind = document.querySelector('.dock-indicator') as HTMLElement;
        if (!dock || !btn || !ind) return null;
        const d = dock.getBoundingClientRect();
        const b = btn.getBoundingClientRect();
        const m = new DOMMatrix(getComputedStyle(ind).transform);
        const indCX = d.left + m.m41 + parseFloat(getComputedStyle(ind).width) / 2;
        return Math.abs(indCX - (b.left + b.width / 2));
      });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const w of [1440, 1100, 768, 1600]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.locator('#work').scrollIntoViewIfNeeded();
      // The indicator slides toward the new active item; under load it can
      // still be mid-transition after a fixed wait, so poll until settled.
      await expect
        .poll(async () => (await drift()) ?? Infinity, { message: `indicator drift at ${w}px`, timeout: 5000 })
        .toBeLessThanOrEqual(1);
    }
  });

  test('education and about keep the chip label current while hiding the dock indicator', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [hash, label] of [['#education', 'Education'], ['#about', 'About me']] as const) {
      await page.goto(`/${hash}`);
      await page.waitForLoadState('networkidle');
      await expect.poll(() => page.locator('.dock-label').innerText(), { message: `${hash} chip label`, timeout: 5000 }).toMatch(new RegExp(label, 'i'));
      await expect(page.locator('.dock-item.active'), `${hash} lights no dock item`).toHaveCount(0);
      await expect(page.locator('.dock-item[aria-current="location"]'), `${hash} aria-current`).toHaveCount(0);
      await expect
        .poll(async () => page.locator('.dock-indicator').evaluate((el) => getComputedStyle(el).opacity), { message: `${hash} indicator hides` })
        .toBe('0');
      await expect(page.locator('.dock-contents'), `${hash} chip accessible name`).toHaveAccessibleName(new RegExp(label, 'i'));
    }

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('.dock-contents').click();
    await page.locator('.cs-item', { hasText: 'About me' }).click();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#about');
    await expect.poll(() => page.locator('.dock-label').innerText()).toMatch(/about me/i);
    await expect(page.locator('.dock-item.active')).toHaveCount(0);
  });
});

test.describe('Footer explore index', () => {
  test('lists Experience, Education, Tech Stack, About me and Contact with 44px links', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const explore = page.locator('footer nav > div').filter({
      has: page.locator('.footer-col-head', { hasText: /^Explore$/ }),
    });
    const links = explore.locator('a.footer-link');
    await expect(links).toHaveCount(5);
    await expect(links).toHaveText(['Experience', 'Education', 'Tech Stack', 'About me', 'Contact']);
    expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
      '#experience', '#education', '#behind', '#about', '#contact',
    ]);
    const heights = await links.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
    expect(Math.min(...heights), 'footer explore links meet 44px touch height').toBeGreaterThanOrEqual(44);
  });
});

test.describe('French copy overflow (FR)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  for (const lang of ['FR']) {
    test(`no horizontal overflow in ${lang}`, async ({ page }) => {
      await page.locator('.langsw button', { hasText: lang }).click();
      await page.waitForTimeout(400);
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow, `${lang}: no horizontal scroll`).toBe(false);
    });
  }
});
