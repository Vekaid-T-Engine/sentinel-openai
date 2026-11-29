import { expect, test } from '@playwright/test';

const route = '/sentinel-openai/#assets';
const original = 'TEST CI — actif local';
const edited = 'TEST CI — modifié sans réseau';

async function probe(page) {
  return page.evaluate(async () => {
    try {
      const response = await fetch('/network-probe', { cache: 'no-store' });
      return { connected: navigator.onLine, status: response.status };
    } catch (error) {
      return { connected: navigator.onLine, networkError: error.name };
    }
  });
}

test('reloads and saves through IndexedDB with the browser context offline', async ({ page, context }, info) => {
  await page.goto(route);
  await expect(page.locator('#offline-status')).toHaveText('Disponible hors ligne');
  expect(await probe(page)).toEqual({ connected: true, status: 200 });

  await page.getByRole('button', { name: 'Ajouter · Actifs', exact: true }).click();
  await page.locator('#field-name').fill(original);
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByRole('heading', { name: original, exact: true })).toBeVisible();

  await context.setOffline(true);
  const offlineProbe = await probe(page);
  expect(offlineProbe).toEqual({ connected: false, networkError: 'TypeError' });
  const navigation = await page.reload({ waitUntil: 'domcontentloaded' });
  expect(navigation?.fromServiceWorker()).toBe(true);
  expect(navigation?.status()).toBe(200);
  await expect(page).toHaveURL(/\/sentinel-openai\/#assets$/);
  await expect(page.getByRole('heading', { name: original, exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Modifier ' + original, exact: true }).click();
  await page.locator('#field-name').fill(edited);
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByRole('heading', { name: edited, exact: true })).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: edited, exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('offline-asset.png') });

  await context.setOffline(false);
  const onlineProbe = await probe(page);
  expect(onlineProbe).toEqual({ connected: true, status: 200 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: edited, exact: true })).toBeVisible();
  await info.attach('connectivity-and-cache', {
    body: JSON.stringify({ offlineProbe, onlineProbe, fromServiceWorker: true }, null, 2),
    contentType: 'application/json',
  });
});
