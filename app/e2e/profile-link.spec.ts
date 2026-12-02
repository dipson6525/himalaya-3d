/**
 * profile-link.spec.ts — the elevation profile linked to the map (FR4, issue #22).
 * Owner: Dipson Gurung.
 *
 * The globe and the chart are canvases, so the app writes what it really DREW next to them:
 * - data-testid="hover-marker": the Cesium marker's own state (shown, place), read back from it;
 * - the chart canvas's data-drawn-highlight-m: the distance the chart last drew its line at.
 * Chart → map needs a chart, so it runs with a Cesium token only (local runs; CI has none).
 * Map → chart runs in both modes: it clicks down the middle of the globe until it hits the trail,
 * so it does not need to know where the trail is on the screen. The clicks that miss are the
 * check that clicking beside the trail does nothing. Uses the SYNTHETIC fixture routes.
 * Screenshots only with UPDATE_SCREENSHOTS=1.
 */
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { saveScreenshot } from './screenshot';
import { serveFixtures } from './serveFixtures';

const SCREENSHOT = fileURLToPath(
  new URL('../../docs/screenshots/m4-profile-map-link-synthetic.png', import.meta.url),
);

/** Open the app and wait for the profile; tells whether there is terrain. */
async function open(page: Page) {
  await serveFixtures(page);
  await page.goto('./');
  await expect(page.getByTestId('route-status')).toHaveAttribute('data-drawn-stops', '2', {
    timeout: 30_000,
  });
  const strip = page.getByTestId('elevation-profile');
  await expect(strip).toHaveAttribute('data-status', 'ready', { timeout: 60_000 });
  const noTerrain = (await strip.getAttribute('data-no-terrain')) === 'true';
  return {
    chart: strip.getByRole('img', { name: /^Elevation profile of Test Route/ }),
    marker: page.getByTestId('hover-marker'),
    noTerrain,
  };
}

/** Click down the middle of the globe until the marker shows; returns how many clicks missed. */
async function clickDownUntilHit(page: Page): Promise<number> {
  const marker = page.getByTestId('hover-marker');
  const globe = await page.locator('.cesium-widget canvas').boundingBox();
  if (!globe) throw new Error('the globe has no size');
  const x = globe.x + globe.width / 2;
  let misses = 0;
  for (let y = globe.y + globe.height * 0.15; y < globe.y + globe.height * 0.9; y += 6) {
    await page.mouse.click(x, y);
    await page.waitForTimeout(60); // the click, the pick and one React update
    if ((await marker.getAttribute('data-shown')) === 'true') return misses;
    misses += 1;
  }
  throw new Error('no click in the middle of the globe hit the trail');
}

/** The marker must be on the trail: between its ends (85.0 °E, 28.0 °N) and (85.2 °E, 28.1 °N). */
async function expectMarkerOnTrail(page: Page) {
  const place = (await page.getByTestId('hover-marker').getAttribute('data-place')) ?? '';
  const [lon, lat] = place.split(',').map(Number);
  expect(lon).toBeGreaterThan(85.03);
  expect(lon).toBeLessThan(85.17);
  // The synthetic trail climbs from 28.0 to 28.1 °N, never more than 0.015° off the straight line.
  expect(Math.abs(lat - (28 + (lon - 85) / 2))).toBeLessThan(0.015);
}

test('chart → map: pointing at the chart puts a marker on the trail (with terrain)', async ({
  page,
}) => {
  const { chart, marker, noTerrain } = await open(page);
  test.skip(noTerrain, 'needs a Cesium token: without terrain there is no chart');

  const box = await chart.boundingBox();
  if (!box) throw new Error('the chart has no size');
  await expect(marker).toHaveAttribute('data-shown', 'false');

  // Point at the middle of the chart: the chart draws its line and the globe shows the marker.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(marker).toHaveAttribute('data-shown', 'true');
  await expectMarkerOnTrail(page);
  const first = Number(await marker.getAttribute('data-distance'));
  await expect(chart).toHaveAttribute('data-drawn-highlight-m', String(first));
  if (process.env.UPDATE_SCREENSHOTS === '1') {
    await saveScreenshot(page, SCREENSHOT); // the mouse stays on the chart meanwhile
  }

  // Further right → further along the trail, and the marker really moves east.
  const firstPlace = (await marker.getAttribute('data-place')) ?? '';
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
  await expect
    .poll(async () => Number(await marker.getAttribute('data-distance')))
    .toBeGreaterThan(first);
  const secondPlace = (await marker.getAttribute('data-place')) ?? '';
  expect(Number(secondPlace.split(',')[0])).toBeGreaterThan(Number(firstPlace.split(',')[0]));

  // Onto the axis labels (still on the canvas, but outside the plot) clears it…
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 3);
  await expect(marker).toHaveAttribute('data-shown', 'false');
  await expect(chart).toHaveAttribute('data-drawn-highlight-m', '');
  // …and so does a fast flick from the plot off the chart.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2, box.y - 60);
  await expect(marker).toHaveAttribute('data-shown', 'false');
});

test('map → chart: clicking the trail marks it, clicking beside it does nothing', async ({
  page,
}) => {
  const { chart, marker, noTerrain } = await open(page);
  await page.waitForTimeout(2500); // let the 1.5 s camera flight to the route finish

  const misses = await clickDownUntilHit(page);
  expect(misses).toBeGreaterThan(3); // the first clicks were beside the trail
  await expectMarkerOnTrail(page);
  if (!noTerrain) {
    const distance = (await marker.getAttribute('data-distance')) ?? '';
    await expect(chart).toHaveAttribute('data-drawn-highlight-m', distance);
  }

  // Another trek starts with nothing highlighted.
  await page.getByLabel('Choose a trek').selectOption('second-route');
  await expect(marker).toHaveAttribute('data-shown', 'false');
});

test('a highlighted day does not block clicks on the trail under it', async ({ page }) => {
  await open(page);
  // Day 2 is the whole of Test Route, so the yellow highlight covers the trail completely.
  await page.getByTestId('stop-list').getByRole('button', { name: /Day 2/ }).click();
  await expect(page.getByTestId('stop-list')).toHaveAttribute('data-drawn-stage', 'stop-b', {
    timeout: 30_000,
  });
  await page.waitForTimeout(2500); // the camera flies to the stage
  await clickDownUntilHit(page);
  await expectMarkerOnTrail(page);
});
