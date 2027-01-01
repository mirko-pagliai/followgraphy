'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test: base, expect, AppPage } = require('./app.js');
const data = require('./data.js');
const { main: buildSite } = require('../../tools/build-site.js');

const ROOT = path.join(__dirname, '../..');
const SITE = 'https://mirko-pagliai.github.io/followgraphy/';

// The files of a release, answered by the test itself: nothing comes from the network.
const test = base.extend({
    site: async ({ page, context }, use, testInfo) => {
        const folder = testInfo.outputPath('site');
        const errors = [];

        ['index.html', 'css', 'img', 'js', 'lib'].forEach((name) => fs.cpSync(path.join(ROOT, name), path.join(folder, name), { recursive: true }));
        buildSite(folder);
        await context.route('**', (route) => {
            const { origin, pathname } = new URL(route.request().url());
            const file = path.join(folder, pathname.replace('/followgraphy/', '') || 'index.html');

            return origin === new URL(SITE).origin && fs.existsSync(file) ? route.fulfill({ path: file }) : route.abort();
        });
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

        const app = new AppPage(page);

        await use({
            ...app,
            open: async (name) => {
                await page.goto(SITE + name);
                await app.ready();
            }
        });
        expect(errors, 'errors in the page').toEqual([]);
    }
});

const language = (page, code) => expect(page.locator('html')).toHaveAttribute('lang', code);

test('the page of a language is in that language, whatever the browser prefers', async ({ page, site }) => {
    await site.open('it.html');
    await language(page, 'it');
    await expect(page).toHaveTitle('FollowGraphy: i tuoi follower di Instagram nel tempo');
    await expect(page.locator('#language')).toHaveValue('auto');
    await site.open('');
    await language(page, 'en');
});

test('a language chosen from the links or the menu is remembered, and the address follows it', async ({ page, site }) => {
    await site.open('it.html#guide');
    await page.locator('#languages').getByRole('link', { name: 'Deutsch' }).click();
    await language(page, 'de');
    await expect(page).toHaveURL(SITE + 'de.html#guide');
    await expect(page.locator('#language')).toHaveValue('de');

    await page.reload();
    await language(page, 'de');
    await site.open('it.html');
    await language(page, 'de');

    await page.locator('#language').selectOption('auto');
    await language(page, 'en');
    await expect(page).toHaveURL(SITE);
});

test('the snapshots are the same in every page', async ({ page, site }) => {
    await site.open('it.html');
    await page.setInputFiles('#files-input', [await data.earlier(), await data.later()]);
    await expect(page.locator('#main .totals')).toBeVisible();
    await site.open('fr.html');
    await language(page, 'fr');
    await expect(site.main.getByRole('heading', { name: '@demo.account' })).toBeVisible();
});
