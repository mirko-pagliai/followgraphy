'use strict';

const { test, expect, APP_URL } = require('./app.js');

test('changes language and remembers it', async ({ app, page }) => {
    await app.addSnapshots();
    await page.getByLabel('Language').selectOption('Italiano');

    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.getByRole('button', { name: 'Apri cartella' })).toBeVisible();
    await app.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await page.locator('#language').selectOption('auto');
    await expect(page.getByRole('button', { name: 'Open folder' })).toBeVisible();
});

test.describe('in an Italian browser', () => {
    test.use({ locale: 'it-IT' });

    test('starts in Italian', async ({ page, app }) => {
        await app.ready();
        await expect(page.locator('html')).toHaveAttribute('lang', 'it');
        await expect(page.locator('#language')).toHaveValue('auto');
        await expect(page).toHaveTitle('FollowGraphy: i tuoi follower di Instagram nel tempo');
        await expect(app.main).toContainText('Scopri chi ha smesso di seguirti su Instagram');
    });
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the page says what the app does', async ({ page }) => {
        await page.goto(APP_URL);
        await expect(page).toHaveTitle('FollowGraphy: your Instagram followers over time');
        await expect(page.locator('#main')).toContainText('See who unfollowed you on Instagram');
        await expect(page.locator('#missing-libraries')).toBeHidden();
    });
});

test('follows the theme of the system until one is chosen', async ({ app, page }) => {
    const theme = (name) => expect(page.locator('html')).toHaveAttribute('data-bs-theme', name);

    await theme('light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await theme('dark');
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await theme('light');
    await app.reload();
    await theme('light');
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
});

test('Back and Forward move between the lists', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('Mutuals');
    await app.show('Markers');

    await page.goBack();
    await expect(app.main.getByRole('heading', { name: 'Mutuals' })).toBeVisible();
    await page.goForward();
    await expect(app.main.getByRole('heading', { name: 'Markers' })).toBeVisible();
    await page.getByRole('link', { name: 'FollowGraphy', exact: true }).click();
    await expect(app.main.getByRole('heading', { name: '@demo.account' })).toBeVisible();
});

test.describe('in a Portuguese browser', () => {
    test.use({ locale: 'pt-PT' });

    test('starts in Portuguese, the Brazilian one', async ({ page, app }) => {
        await app.ready();
        await expect(page.locator('html')).toHaveAttribute('lang', 'pt');
        await expect(page.getByRole('button', { name: 'Abrir pasta' })).toBeVisible();
    });
});

test.describe('on a small screen', () => {
    test.use({ viewport: { width: 320, height: 640 } });

    test('the menu opens on request and closes after a choice', async ({ app, page }) => {
        const toggle = page.getByRole('button', { name: 'Lists and snapshots' });

        await app.addSnapshots();
        await expect(app.nav).toBeHidden();
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await app.show('Mutuals');
        await expect(app.nav).toBeHidden();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(app.names).toHaveText(['@anna.demo']);
    });

    test('no page is wider than the screen, in any language', async ({ app, page }) => {
        const languages = await page.evaluate(() => globalThis.App.i18n.available().map(({ code }) => code));
        const views = ['trends', 'audience', 'notFollowingBack', 'lostFollowers', 'markers', 'renames', 'snapshots', 'guide'];
        const width = () => page.evaluate(() => document.documentElement.scrollWidth);

        for (const language of languages) {
            await page.locator('#language').selectOption(language);
            await expect(page.locator('html')).toHaveAttribute('lang', language);
            expect(await width(), language + ', first page').toBeLessThanOrEqual(320);
        }

        await page.locator('#language').selectOption('en');
        await app.addSnapshots();

        for (const language of languages) {
            await page.locator('#language').selectOption(language);

            for (const [view, heading] of [
                ['overview', '@demo.account'],
                ...await page.evaluate((names) => names.map((name) => [name, globalThis.App.i18n.t(name + '.title')]), views)
            ]) {
                await page.evaluate((name) => {
                    window.location.hash = name;
                }, view);
                await expect(app.main.getByRole('heading', { name: heading, exact: true })).toBeVisible();
                expect(await width(), language + ', ' + view).toBeLessThanOrEqual(320);
            }
        }
    });
});

test('without the libraries, tells how to get the app', async ({ page, app }) => {
    const message = page.locator('#missing-libraries');

    await app.ready();
    await expect(message).toBeHidden();

    // As in a copy of the repository without npm install.
    const source = await page.context().newPage();

    await source.route('**/lib/**', (route) => route.abort());
    await source.goto(page.url());
    await expect(source.locator('#missing-libraries')).toBeVisible();
    await expect(source.locator('#missing-libraries')).toContainText('npm install');
});
