'use strict';

const { test, expect } = require('./app.js');

const title = (app, name) => app.main.getByRole('heading', { name: name, exact: true });

test('the guide can be read before loading any file', async ({ app, page }) => {
    await app.main.getByRole('link', { name: 'guide', exact: true }).click();
    await expect(title(app, 'Guide')).toBeVisible();

    const images = app.main.getByRole('img');

    await expect(images).not.toHaveCount(0);

    for (const image of await images.all()) {
        await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
    }

    await app.reload();
    await expect(title(app, 'Guide')).toBeVisible();
    await page.goBack();
    await expect(app.main.getByRole('link', { name: 'guide', exact: true })).toBeVisible();
});

test('loading files from the guide opens the overview', async ({ app, page }) => {
    await app.main.getByRole('link', { name: 'guide', exact: true }).click();
    await app.addSnapshots();
    await expect(title(app, '@demo.account')).toBeVisible();
    await expect(page).toHaveURL(/#overview$/);
});

test('its links lead to the sections, also from the address', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('Guide');
    await expect(app.menuItem('Guide')).toHaveAttribute('aria-current', 'page');

    await app.main.getByRole('link', { name: 'Limits', exact: true }).click();
    await expect(page).toHaveURL(/#guide\/limits$/);
    await expect(title(app, 'Limits')).toBeInViewport();

    await app.reload();
    await expect(page).toHaveURL(/#guide\/limits$/);
    await expect(title(app, 'Limits')).toBeInViewport();

    // From the menu it starts again from the top.
    await app.menuItem('Guide').click();
    await expect(title(app, 'Guide')).toBeInViewport();
    await expect(page).toHaveURL(/#guide$/);

    await app.show('Mutuals');
    await page.goBack();
    await expect(title(app, 'Guide')).toBeVisible();
    await page.goBack();
    await expect(title(app, 'Limits')).toBeInViewport();
});

test('follows the language of the app', async ({ app, page }) => {
    await app.main.getByRole('link', { name: 'guide', exact: true }).click();
    await page.getByLabel('Language').selectOption('Italiano');
    await expect(title(app, 'Guida')).toBeVisible();
    await expect(title(app, 'Carica il tuo primo snapshot')).toBeVisible();
});

test('opens even when the page is drawn again right after the click', async ({ app, page }) => {
    // Both in the same task, before the browser announces the new address.
    await page.evaluate(() => {
        const language = document.querySelector('#language');

        document.querySelector('#main a[href="#guide"]').click();
        language.value = 'it';
        language.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(title(app, 'Guida')).toBeVisible();
    await expect(page).toHaveURL(/#guide$/);
});

test('the version leads to the releases', async ({ page, app }) => {
    await expect(app.main).not.toBeEmpty();
    await expect(page.getByRole('link', { name: /^FollowGraphy \d/ })).toHaveAttribute('href', 'https://github.com/mirko-pagliai/followgraphy/releases');
});
