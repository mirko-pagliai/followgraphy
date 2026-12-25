'use strict';

const { test, expect } = require('./app.js');
const data = require('./data.js');

test('shows the audience insights, only when an export has them', async ({ app, page }) => {
    await app.addSnapshots();
    await expect(app.menuItem('Trends')).toBeVisible();
    await expect(app.menuItem('Audience')).toHaveCount(0);

    // The same export, saved when the insights were not read.
    await app.add(await data.withAudience());
    await app.reload();
    await app.show('Audience');
    await expect(app.main).toContainText('Period: Jul 1 - Sep 28.');
    await expect(app.main.locator('.card')).toHaveText([/Started following you\s*1,120/, /Stopped following you\s*95/, /Women\s*51\.5%/, /Men\s*48\.5%/]);
    await expect(app.main.getByRole('table', { name: 'Age' }).locator('tr')).toHaveText(['13-170%', '18-2440.5%', '65+59.5%']);
    await expect(app.main.getByRole('table', { name: 'Top cities' })).toContainText('Washington, D.C.');

    await page.getByLabel('Snapshot', { exact: true }).selectOption({ index: 1 });
    await expect(app.main).toContainText('has no audience insights');
    await app.main.getByRole('link', { name: 'guide' }).click();
    await expect(app.main.getByRole('heading', { name: 'Open your first snapshot' })).toBeVisible();
});

test('the audience page fits a small screen', async ({ app, page }) => {
    await app.add(await data.withAudience());
    await page.setViewportSize({ width: 320, height: 640 });
    await page.evaluate(() => {
        location.hash = 'audience';
    });
    await expect(app.main.getByRole('heading', { name: 'Audience' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
