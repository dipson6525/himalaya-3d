/**
 * itinerary.spec.ts — the editable itinerary with acclimatization warnings (FR5, FR6, #24).
 * Owner: Unique Ghimire.
 *
 * Uses the SYNTHETIC "High Test Route" (made-up altitudes 2,800 · 3,200 · 3,800 · 4,200 · 4,600 m):
 * night 3 is 600 m higher than night 2 ("too fast"), and nights 2–5 all sleep higher above 3,000 m
 * (4 in a row, "rest day needed" on night 5). The rules are unit-tested in lib/acclim.
 * Screenshots only with UPDATE_SCREENSHOTS=1.
 */
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { saveScreenshot } from './screenshot';
import { fixture, serveFixtures } from './serveFixtures';

const SCREENSHOT = fileURLToPath(
  new URL('../../docs/screenshots/m5-itinerary-warnings-synthetic.png', import.meta.url),
);

/** Open the Plan tab of the High Test Route. */
async function openPlan(page: Page) {
  await serveFixtures(page);
  const index = {
    routes: [
      { id: 'high-route', name_en: 'High Test Route', name_ne: 'उच्च परीक्षण मार्ग' },
      { id: 'test-route', name_en: 'Test Route', name_ne: 'परीक्षण मार्ग' },
    ],
  };
  await page.route('**/data/routes/index.json', (route) => route.fulfill({ json: index }));
  await page.goto('./');
  await expect(page.getByTestId('route-status')).toContainText('Showing High Test Route');
  await page.getByRole('tab', { name: 'Plan' }).click();
  return {
    summary: page.getByTestId('plan-summary'),
    rows: page.getByTestId('day-list').locator('> li'),
    button: (name: string) => page.getByRole('button', { name, exact: true }),
  };
}

test('warnings sit next to their day and follow every edit at once', async ({ page }) => {
  const { summary, rows, button } = await openPlan(page);
  await expect(rows).toHaveCount(5);
  await expect(summary).toHaveAttribute('data-warnings', '2');
  await expect(rows.nth(2)).toContainText('Warning: Sleeps 600 m higher than the night before.');
  await expect(rows.nth(4)).toContainText('Warning: 4 nights in a row sleeping higher');
  await expect(rows.nth(0)).not.toContainText('Warning');
  await expect(summary).toHaveText('Warnings: 2. Days with a warning: 3, 5.');
  // The warning belongs to its day's drop-down for screen readers too.
  await expect(page.getByLabel('Day 3: sleep at')).toHaveAccessibleDescription(/600 m higher/);

  if (process.env.UPDATE_SCREENSHOTS === '1') {
    await rows.nth(2).locator('.flag-list').scrollIntoViewIfNeeded(); // show a warned day
    await saveScreenshot(page, SCREENSHOT);
  }

  // A rest day after day 4 clears "rest day needed"; "too fast" on day 3 stays.
  await button('Add a rest day after day 4').click();
  await expect(rows).toHaveCount(6);
  await expect(summary).toHaveAttribute('data-warnings', '1');

  // Sleeping at High Stop B again on day 3 clears it there and makes day 4 too fast (+1,000 m).
  await page.getByLabel('Day 3: sleep at').selectOption('high-b');
  await expect(rows.nth(2)).not.toContainText('Warning');
  await expect(rows.nth(3)).toContainText('Sleeps 1,000 m higher');
  // Still ONE warning, but on another day: the status text must change, or it is not announced.
  await expect(summary).toHaveText('Warnings: 1. Days with a warning: 4.');

  // Reset brings back the trek's own plan and its two warnings.
  await button("Reset to the trek's own plan").click();
  await expect(rows).toHaveCount(5);
  await expect(summary).toHaveAttribute('data-warnings', '2');

  // Without the steep days there are no warnings, and the text does not call the plan safe.
  for (let left = 5; left > 2; left--) await button(`Remove day ${left}`).click();
  await expect(rows).toHaveCount(2);
  await expect(summary).toHaveText(
    'No warnings from the two checks below. That does not mean the plan is safe for you.',
  );

  // One single high night is not flagged either, because the first night has nothing to compare
  // with. The tab says so in words.
  await page.getByLabel('Day 1: sleep at').selectOption('high-e');
  await button('Remove day 2').click();
  await expect(summary).toHaveAttribute('data-warnings', '0');
  await expect(page.getByRole('tabpanel', { name: 'Plan' })).toContainText(
    'The first night is not checked',
  );
});

test('moving and removing days works with the keyboard and keeps the focus', async ({ page }) => {
  const { rows, button } = await openPlan(page);
  const stopOfDay = (day: number) => page.getByLabel(`Day ${day}: sleep at`);

  // Move day 2 up: it becomes day 1, and the focus stays on ITS "up" button.
  await button('Move day 2 up').focus();
  await page.keyboard.press('Enter');
  await expect(stopOfDay(1)).toHaveValue('high-b');
  await expect(stopOfDay(2)).toHaveValue('high-a');
  await expect(button('Move day 1 up')).toBeFocused();
  await expect(button('Move day 1 up')).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter'); // at the top: nothing happens, the focus is not lost
  await expect(stopOfDay(1)).toHaveValue('high-b');
  await expect(button('Move day 1 up')).toBeFocused();

  // "Down" moves the other way and keeps the focus on its own button.
  await button('Move day 1 down').focus();
  await page.keyboard.press('Enter');
  await expect(stopOfDay(1)).toHaveValue('high-a');
  await expect(stopOfDay(2)).toHaveValue('high-b');
  await expect(button('Move day 2 down')).toBeFocused();

  // Removing a day in the middle: the focus goes to the day that takes its place.
  await button('Remove day 2').focus();
  await page.keyboard.press('Enter');
  await expect(rows).toHaveCount(4);
  await expect(button('Remove day 2')).toBeFocused();
  await expect(stopOfDay(2)).toHaveValue('high-c');
  await button("Reset to the trek's own plan").click();

  // Remove days until one is left: the focus follows, and the last day cannot be removed.
  await button('Remove day 5').focus();
  for (let left = 5; left > 1; left--) {
    await page.keyboard.press('Enter');
    await expect(rows).toHaveCount(left - 1);
  }
  await expect(button('Remove day 1')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(rows).toHaveCount(1);
});

test('the disclaimer stays visible, and another trek starts its own plan', async ({ page }) => {
  const { summary, rows, button } = await openPlan(page);
  const banner = page.getByTestId('plan-disclaimer');
  await expect(banner).toContainText('Not medical advice');
  // Scrolled to the very bottom of the plan, the banner is still on screen (and so is the footer).
  await button("Reset to the trek's own plan").scrollIntoViewIfNeeded();
  await expect(banner).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('contentinfo')).toBeInViewport({ ratio: 1 });

  await button('Add a day at the end').click();
  await expect(rows).toHaveCount(6);
  await page.getByRole('tab', { name: 'Trek' }).click();
  await page.getByLabel('Choose a trek').selectOption('test-route');
  await page.getByRole('tab', { name: 'Plan' }).click();
  await expect(rows).toHaveCount(2); // Test Route's two nights
  await expect(summary).toHaveAttribute('data-warnings', '0');

  // Back to the first trek, which comes from the cache this time, so the panel is never emptied
  // in between: it must still start afresh, not mix one trek's days with the other's stops.
  await page.getByRole('tab', { name: 'Trek' }).click();
  await page.getByLabel('Choose a trek').selectOption('high-route');
  await page.getByRole('tab', { name: 'Plan' }).click();
  await expect(rows).toHaveCount(5); // its own five nights again (not the six from before)
  await expect(summary).toHaveAttribute('data-warnings', '2');
});

test('the banner never covers the focused control, also at tablet width (768 px)', async ({
  page,
}) => {
  for (const size of [
    { width: 1280, height: 720 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(size);
    const { button } = await openPlan(page);
    const banner = page.getByTestId('plan-disclaimer');
    await expect(banner).toBeInViewport({ ratio: 1 });
    // Put day 2's drop-down 10 px below the top edge of the part that scrolls: exactly where an
    // overlapping banner would hide it, while the browser thinks it is visible. Then Shift+Tab to it.
    const select = page.getByLabel('Day 2: sleep at');
    await select.evaluate((element) => {
      const scroller = element.closest('.tab-scroll');
      if (!scroller) throw new Error('no scrolling part');
      const gap = element.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.scrollTop += gap - 10;
    });
    await button('Move day 2 up').evaluate((element) => element.focus({ preventScroll: true }));
    await page.keyboard.press('Shift+Tab');
    await expect(select).toBeFocused();
    const [bannerBox, selectBox] = [await banner.boundingBox(), await select.boundingBox()];
    if (!bannerBox || !selectBox) throw new Error('no size');
    expect(selectBox.y).toBeGreaterThanOrEqual(bannerBox.y + bannerBox.height - 1);
    await expect(select).toBeInViewport({ ratio: 0.9 });
    await expect(page.getByRole('contentinfo')).toBeInViewport({ ratio: 1 });
  }
});

test('a route file the plan cannot use shows "could not load", not a blank page', async ({
  page,
}) => {
  await serveFixtures(page);
  // The same trek, but its first stop is on day 2: there is no plan for day 1.
  const broken = fixture('test-route.geojson')
    .replace('"day": 1,', '"day": 2,')
    .replace('"day": 2,\n        "altitude_m": 1500', '"day": 3,\n        "altitude_m": 1500');
  await page.route('**/data/routes/test-route.geojson', (route) =>
    route.fulfill({ contentType: 'application/geo+json', body: broken }),
  );
  await page.goto('./');
  await expect(page.getByTestId('route-status')).toContainText('Could not load the trek data');
  await expect(page.getByRole('contentinfo')).toContainText('not medical advice');
});

test('without any trek the Plan tab says so, under the disclaimer', async ({ page }) => {
  await page.route('**/data/routes/index.json', (route) => route.fulfill({ json: { routes: [] } }));
  await page.goto('./');
  await expect(page.getByTestId('route-status')).toContainText('No trek data yet');
  await page.getByRole('tab', { name: 'Plan' }).click();
  const panel = page.getByRole('tabpanel', { name: 'Plan' });
  await expect(panel).toContainText('Not medical advice');
  await expect(panel).toContainText('No trek is loaded yet');
});
