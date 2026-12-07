import { expect } from '@playwright/test';
import { test } from '../fixtures/base.fixture';

for (const { path, label } of [
  { path: '/', label: 'Back to top' },
  { path: 'http://localhost:4201/es/', label: 'Volver arriba' },
]) {
  test.describe(`Footer on ${path}`, () => {
    for (const activation of ['mouse', 'Enter', 'Space']) {
      test(`returns to the top using ${activation} without leaving the page`, async ({ page }) => {
        await page.goto(path);
        const button = page
          .getByRole('contentinfo')
          .getByRole('button', { name: label, exact: true });
        await button.scrollIntoViewIfNeeded();
        await expect(button).toBeInViewport();
        await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
        const url = page.url();
        const navigations: string[] = [];
        page.on('framenavigated', (frame) => navigations.push(frame.url()));

        if (activation === 'mouse') {
          await button.click();
        } else {
          await button.focus();
          await page.keyboard.press(activation);
        }

        await expect.poll(async () => page.evaluate(() => window.scrollY)).toBe(0);
        await expect(page).toHaveURL(url);
        expect(navigations).toEqual([]);
      });
    }
  });
}

test('keeps existing footer links and their new-tab behavior', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  const destinations = [
    'https://blog.angular.dev',
    'https://x.com/angular',
    'https://www.youtube.com/angular',
    'https://discord.gg/angular',
    'https://github.com/angular/angular',
    'https://github.com/Ismaestro/angular-example-app/blob/main/CONTRIBUTING.md',
    'https://github.com/Ismaestro/angular-example-app/issues',
    'https://stackoverflow.com/questions/tagged/angular',
    'https://developers.google.com/community/experts/directory?specialization=angular',
    'https://angular-example-app.netlify.app',
    'https://angular-example-app.netlify.app/es',
    'https://opensource.org/license/mit',
  ];
  const links = footer.getByRole('link');
  await expect(links).toHaveCount(destinations.length);
  await Promise.all(
    destinations.map(async (destination, index) => {
      await expect(links.nth(index)).toHaveAttribute('href', destination);
      await expect(links.nth(index)).toHaveAttribute('target', '_blank');
      await expect(links.nth(index)).toBeVisible();
    }),
  );

  await page
    .context()
    .route('https://blog.angular.dev/', async (route) => route.fulfill({ body: 'Angular blog' }));
  const popupPromise = page.waitForEvent('popup');
  await links.first().click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL('https://blog.angular.dev/');
  await expect(page).toHaveURL('/');
});
