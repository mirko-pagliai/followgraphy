'use strict';

const { test, expect, AppPage } = require('./app.js');

const title = (app, name) => app.main.getByRole('heading', { name: name, exact: true });

/** Opens the guide from the first page: it is in a new tab. */
async function openGuide(app) {
    const opened = app.page.waitForEvent('popup');

    await app.main.getByRole('link', { name: 'guide', exact: true }).click();

    const guide = new AppPage(await opened);

    await guide.ready();

    return guide;
}

test('the guide can be read before loading any file, in a new tab', async ({ app }) => {
    const guide = await openGuide(app);

    await expect(title(guide, 'Guide')).toBeVisible();
    await expect(title(app, 'Open your first snapshot')).toBeVisible();

    const images = guide.main.getByRole('img');

    await expect(images).not.toHaveCount(0);

    for (const image of await images.all()) {
        await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
    }

    await guide.reload();
    await expect(title(guide, 'Guide')).toBeVisible();
});

test('loading files from the guide opens the overview', async ({ app }) => {
    const guide = await openGuide(app);

    await guide.addSnapshots();
    await expect(title(guide, '@demo.account')).toBeVisible();
    await expect(guide.page).toHaveURL(/#overview$/);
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

test('follows the language of the app', async ({ app }) => {
    const guide = await openGuide(app);

    await guide.page.getByLabel('Language').selectOption('Italiano');
    await expect(title(guide, 'Guida')).toBeVisible();
    await expect(title(guide, 'Apri il tuo primo snapshot')).toBeVisible();
});

const RELEASES = 'https://github.com/mirko-pagliai/followgraphy/releases';

test('the menu leads to the releases, in a new tab', async ({ app }) => {
    await app.addSnapshots();

    const link = app.nav.getByRole('link', { name: 'What\'s new' });

    await expect(link).toHaveAttribute('href', RELEASES);
    await expect(link).toHaveAttribute('target', '_blank');
});

test('the version leads to the releases', async ({ page, app }) => {
    await expect(app.main).not.toBeEmpty();
    await expect(page.getByRole('link', { name: /^FollowGraphy \d/ })).toHaveAttribute('href', RELEASES);
});
