import { expect, test } from '@playwright/test';

const root = '/sentinel-openai/';

test('keyboard navigation and skip link retain visible focus', async ({ page }) => {
  await page.goto(root);
  await expect(page.locator('h1')).not.toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('main')).toHaveCSS('outline-style', 'solid');
  await expect(page).not.toHaveURL(/#main$/);

  const assetsLink = page.getByRole('link', { name: 'Actifs', exact: true });
  await assetsLink.focus();
  await expect(assetsLink).toHaveCSS('outline-style', 'solid');
  await assetsLink.press('Enter');
  await expect(page.locator('h1')).toBeFocused();
  await expect(page.locator('h1')).toHaveCSS('outline-style', 'solid');

  const add = page.getByRole('button', { name: 'Ajouter · Actifs', exact: true });
  await add.press('Enter');
  await expect(page.locator('#field-name')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(add).toBeFocused();
});

test.describe('touch interface', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('touch navigation avoids the title ring and preserves the matrix', async ({ page }, info) => {
    await page.goto(root);
    await expect(page.locator('h1')).not.toBeFocused();
    await expect(page.locator('.matrix .cell')).toHaveCount(25);
    await expect(page.locator('.topbar')).toHaveCSS('min-height', '60px');
    await expect(page.locator('.nav a').first()).toHaveCSS('font-size', '13px');
    await page.screenshot({ path: info.outputPath('mobile-dashboard.png') });

    await page.getByRole('link', { name: 'Actifs', exact: true }).tap();
    await expect(page.locator('h1')).toHaveCSS('outline-style', 'none');
    await expect(page.getByRole('link', { name: 'Actifs', exact: true })).toHaveAttribute('aria-current', 'page');
  });

  test('long records fit 320 to 430 px in both languages; changes persist', async ({ page }, info) => {
    await page.goto(root + '#assets');
    await page.getByRole('button', { name: 'Ajouter · Actifs', exact: true }).tap();
    await page.locator('#field-name').fill('Appareil de recette');
    await page.locator('#field-owner').fill('Responsable'.repeat(10));
    await page.locator('#field-notes').fill('Inventaire de recette — données fictives.');
    await page.getByRole('button', { name: 'Enregistrer', exact: true }).tap();
    await expect(page.getByRole('heading', { name: 'Appareil de recette' })).toBeVisible();
    await expect(page.getByText('1 élément', { exact: true })).toBeVisible();

    for (const language of ['fr', 'en']) {
      await page.locator('.lang').selectOption(language);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      for (const width of [320, 390, 430]) {
        await page.setViewportSize({ width, height: 844 });
        const metrics = await page.evaluate(() => ({
          width: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          targets: Array.from(document.querySelectorAll('.nav a'), link => {
            const { width, height } = link.getBoundingClientRect();
            return { width, height };
          })
        }));
        expect(metrics.scroll).toBe(metrics.width);
        expect(metrics.targets).toHaveLength(5);
        for (const target of metrics.targets) {
          expect(target.width).toBeGreaterThanOrEqual(44);
          expect(target.height).toBeGreaterThanOrEqual(44);
        }
      }
    }

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByText('1 record', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Appareil de recette' })).toBeVisible();
    await page.screenshot({ path: info.outputPath('mobile-asset-en.png') });
  });
});

test('report prints an actual PDF containing a saved asset and no controls', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium', 'Playwright PDF output is supported by Chromium.');
  await page.goto(root + '#assets');
  await page.getByRole('button', { name: 'Ajouter · Actifs', exact: true }).click();
  await page.locator('#field-name').fill('Appareil de recette PDF');
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Appareil de recette PDF' })).toBeVisible();

  await page.getByRole('link', { name: 'Rapport', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Imprimer / PDF' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.report-actions')).not.toBeVisible();
  await expect(page.locator('.print-help')).not.toBeVisible();
  await expect(page.locator('.report-paper').getByRole('columnheader', { name: 'Catégorie' })).toBeVisible();
  await expect(page.locator('.report-paper').getByText('Appareil de recette PDF')).toBeVisible();
  const pdf = await page.pdf({ format: 'A4', path: info.outputPath('sentinel-report-fr.pdf') });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.byteLength).toBeGreaterThan(1000);
});
