'use strict';

const { test, expect } = require('./app.js');
const data = require('./data.js');

const chart = (app) => app.main.getByRole('group', { name: 'New followers over time' });

test.describe('with enough accounts', () => {
    test.beforeEach(async ({ app }) => {
        await app.add(await data.trends());
        await app.show('Trends');
    });

    test('shows how long accounts take to follow back', async ({ app }) => {
        const table = app.main.getByRole('table', { name: 'How long they take to follow back' });

        await expect(table.locator('tbody tr')).toHaveText([/^13\d+%$/, /^2–32\d+%$/, /^4–74\d+%$/, /^8–147\d+%$/, /^15–3011100%$/, /^31–900100%$/, /^91\+0100%$/]);
        await expect(app.main).toContainText('Out of 27 accounts, half followed back within 12 days and nine in ten within 23 days.');
        await expect(app.main).toContainText('2 accounts you follow do not follow you');
        await expect(app.main).toContainText('1 mutual is not counted because they followed you first.');
    });

    test('the advice opens the list without changing its setting', async ({ app }) => {
        await app.main.getByRole('button', { name: 'Open "Not following back"' }).click();

        await expect(app.main.getByRole('heading', { name: 'Not following back' })).toBeVisible();
        await expect(app.main.getByRole('spinbutton')).toHaveValue('0');
    });

    test('groups new followers by week or month', async ({ app }) => {
        const columns = chart(app).getByRole('button');

        await expect(columns).toHaveCount(26);
        await expect(app.main).toContainText('1 follower has followed you since before 30/03/2026');
        await app.main.getByRole('button', { name: 'Month', exact: true }).click();
        await expect(columns).toHaveCount(17);
        await expect(columns.nth(13)).toHaveAccessibleName('June 2026: 27 new followers');
        await expect(columns.last()).toHaveAccessibleName('September 2026 (incomplete): 0 new followers');
        await expect(app.main.getByText('since before')).toHaveCount(0);
    });

    test('tells each value to mouse, keyboard and in a table', async ({ app, page }) => {
        const value = app.main.locator('.chart-value');

        await app.main.getByRole('button', { name: 'Month', exact: true }).click();
        await expect(value).toHaveText('0 new followersAugust 2026');
        await chart(app).getByRole('button', { name: 'June 2026' }).hover();
        await expect(value).toHaveText('27 new followersJune 2026');

        await page.keyboard.press('Tab');
        await expect(chart(app).getByRole('button', { name: 'June 2026' })).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(value).toHaveText('0 new followersMay 2026');
        await page.keyboard.press('Home');
        await expect(value).toHaveText('1 new followerMay 2025');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('End');
        await expect(value).toHaveText('0 new followersSeptember 2026 (incomplete)');

        await app.main.getByText('Show the values in a table').click();
        await expect(app.main.getByRole('row', { name: 'June 2026 27' })).toBeVisible();
    });

    test('fits a small screen', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.getByText('Show the values in a table').click();

        for (const period of ['Month', 'Week']) {
            await page.getByRole('button', { name: period, exact: true }).click();
            expect(await page.evaluate(() => document.documentElement.scrollWidth), period).toBeLessThanOrEqual(320);
        }
    });
});

for (const [locale, title] of [['en-GB', 'Trends'], ['it-IT', 'Andamento'], ['es-ES', 'Evolución'], ['pt-BR', 'Evolução'], ['de-DE', 'Entwicklung'], ['fr-FR', 'Évolution']]) {
    test.describe('the table of the days in ' + locale, () => {
        test.use({ locale: locale, viewport: { width: 320, height: 640 } });

        test('keeps the texts on one line and leaves room for the bars', async ({ app, page }) => {
            await page.locator('#files-input').setInputFiles(await data.trends());
            await expect(app.main.locator('.totals')).toBeVisible();
            await page.evaluate(() => {
                window.location.hash = 'trends';
            });
            await expect(app.main.getByRole('heading', { name: title })).toBeVisible();

            const table = app.main.locator('table').first();
            // Compared with each other, not with a number of pixels: the font depends on the system.
            const widths = await table.locator('thead th').evaluateAll((cells) => cells.map((cell) => cell.offsetWidth));
            const sizes = await table.evaluate((element) => ({ table: element.offsetWidth, room: element.parentElement.clientWidth }));

            expect(sizes.table).toBeLessThanOrEqual(sizes.room);
            expect(widths[1], 'column of the bars').toBeGreaterThan(widths[0] + widths[2]);

            // Much wider headings must stay on one line too.
            await table.locator('thead th').evaluateAll((cells) => cells.forEach((cell) => {
                cell.style.letterSpacing = '3px';
            }));
            const heights = await table.locator('tr > :not(:nth-child(2))').evaluateAll((cells) => cells.map((cell) => cell.offsetHeight));

            expect(heights).toHaveLength(16);
            expect(new Set(heights).size, 'heights of the rows').toBe(1);
        });
    });
}

test('gives no advice with a few accounts', async ({ app }) => {
    await app.addSnapshots();
    await app.show('Trends');

    await expect(app.main).toContainText('There is only 1 account: not enough for any advice.');
    await expect(app.main.getByRole('button', { name: 'Open "Not following back"' })).toHaveCount(0);
});

test('explains why a chart is missing', async ({ app }) => {
    await app.add(await data.longList(3));
    await app.show('Trends');

    await expect(app.main).toContainText('No account followed you back, or the dates are missing.');
    await expect(chart(app)).toBeVisible();
});
