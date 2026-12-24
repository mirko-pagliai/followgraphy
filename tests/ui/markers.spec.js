'use strict';

const { test, expect, AppPage } = require('./app.js');
const data = require('./data.js');

test.beforeEach(async ({ app }) => {
    await app.addSnapshots();
    await app.show('Not following back');
    await app.filter('All').click();
});

test('gives, replaces and removes a marker', async ({ app }) => {
    const whitelist = app.marker('dora.demo', 'Whitelist');
    const later = app.marker('dora.demo', 'Later');

    await whitelist.click();
    await expect(app.notice).toContainText('@dora.demo: "Whitelist".');
    await later.click();
    await expect(whitelist).toHaveAttribute('aria-pressed', 'false');
    await expect(later).toHaveAttribute('aria-pressed', 'true');

    await app.undo();
    await expect(whitelist).toHaveAttribute('aria-pressed', 'true');

    await app.reload();
    await app.filter('All').click();
    await expect(whitelist).toHaveAttribute('aria-pressed', 'true');
    await whitelist.click();
    await expect(app.menuItem('Markers')).toHaveText(/0$/);
});

test('marks many accounts together, with undo', async ({ app }) => {
    await app.marker('dora.demo', 'Later').click();
    await app.select('dora.demo', 'elio.demo');
    await expect(app.main).toContainText('2 accounts selected');

    await app.selection.getByRole('button', { name: 'To unfollow' }).click();
    await expect(app.notice).toContainText('2 accounts marked "To unfollow".');
    await expect(app.notice).toContainText('1 had another marker, which was replaced.');
    await expect(app.row('elio.demo')).toContainText('waiting for the next snapshot');
    await expect(app.selection).toBeHidden();

    await app.undo();
    await expect(app.marker('dora.demo', 'Later')).toHaveAttribute('aria-pressed', 'true');
    await expect(app.marker('elio.demo', 'To unfollow')).toHaveAttribute('aria-pressed', 'false');
    // The selection is back too, ready for another marker.
    await expect(app.main).toContainText('2 accounts selected');
});

test('the check on "To unfollow" follows the next snapshot', async ({ app }) => {
    await app.select('dora.demo', 'elio.demo');
    await app.selection.getByRole('button', { name: 'To unfollow' }).click();
    // Here dora.demo is still followed, elio.demo is not.
    await app.add(await data.htmlExport());
    await app.show('Markers');

    await expect(app.row('dora.demo')).toContainText('you still follow it');
    await expect(app.row('elio.demo')).toContainText('no longer followed');
});

test('writes, changes and removes a note', async ({ app, page }) => {
    const field = page.getByRole('textbox', { name: 'Note for @dora.demo' });

    await app.marker('dora.demo', 'Note').click();
    await expect(field).toBeFocused();
    await field.fill('Met at <b>work</b>');
    await field.press('Enter');
    await expect(app.notice).toContainText('Note saved for @dora.demo.');

    await app.reload();
    await app.show('Markers');
    // Always plain text, never HTML.
    await expect(app.row('dora.demo').locator('.note')).toHaveText('Met at <b>work</b>');

    await app.marker('dora.demo', 'Note').click();
    await field.fill('');
    await field.press('Enter');
    await expect(app.rows).toHaveCount(0);
});

test('shows the history of an account, and marks it from there', async ({ app, page }) => {
    await app.row('carla.demo').getByRole('button', { name: '@carla.demo' }).click();

    await expect(app.dialog.getByRole('heading', { name: '@carla.demo' })).toBeVisible();
    await expect(app.dialog.getByRole('listitem')).toHaveText([
        'You started following it02/03/2026',
        'Started following you03/04/2026',
        'Stopped following youBetween 05/09/2026 and 20/09/2026'
    ]);

    await app.dialog.getByRole('button', { name: 'Later' }).click();
    await expect(app.dialog.getByRole('button', { name: 'Later' })).toHaveAttribute('aria-pressed', 'true');
    await app.dialog.getByRole('textbox', { name: 'Note for @carla.demo' }).fill('Ask why');
    await app.dialog.getByRole('button', { name: 'Save' }).click();
    await expect(app.dialog).toContainText('Note saved for @carla.demo.');

    await page.keyboard.press('Escape');
    await expect(app.dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: '@carla.demo', exact: true })).toBeFocused();
    await expect(app.marker('carla.demo', 'Later')).toHaveAttribute('aria-pressed', 'true');
    await expect(app.row('carla.demo')).toContainText('Ask why');
});

test('a confirmed username change moves the marker', async ({ app, page }) => {
    await page.getByLabel('Snapshot', { exact: true }).selectOption('05/09/2026 (json)');
    await app.show('You don\'t follow back');
    await app.marker('old.name', 'Whitelist').click();
    await app.show('Username changes');
    await expect(app.rows).toContainText('@old.name → @new.name');
    await app.rows.getByRole('button', { name: 'Confirm' }).click();

    await app.show('Markers');
    await expect(app.names).toHaveText(['@new.name']);
    await app.show('Username changes');
    await app.rows.getByRole('button', { name: 'Undo choice' }).click();
    await app.show('Markers');
    await expect(app.names).toHaveText(['@old.name']);
});

test('removes all the markers after a confirmation, with undo', async ({ app }) => {
    await app.select('dora.demo', 'elio.demo');
    await app.selection.getByRole('button', { name: 'Whitelist' }).click();
    await app.show('Markers');

    const removeAll = app.main.getByRole('button', { name: 'Remove all' });

    await removeAll.click();
    await expect(app.dialog).toContainText('2 markers');
    await app.dialog.getByRole('button', { name: 'Keep them' }).click();
    await expect(app.rows).toHaveCount(2);

    await removeAll.click();
    await app.dialog.getByRole('button', { name: 'Remove all markers and notes' }).click();
    await expect(app.rows).toHaveCount(0);
    await app.undo();
    await expect(app.rows).toHaveCount(2);
});

test('exports the markers and reads them in another browser', async ({ app, browser }, testInfo) => {
    await app.marker('dora.demo', 'Whitelist').click();
    await app.show('Markers');

    const file = await app.download(app.main.getByRole('button', { name: 'Export markers (1)' }));
    const saved = testInfo.outputPath(file.suggestedFilename());

    expect(file.suggestedFilename()).toMatch(/^followgraphy-markers-\d{4}-\d{2}-\d{2}\.json$/);
    await file.saveAs(saved);
    // Nothing is left to export.
    await expect(app.main.getByRole('button', { name: 'Export markers', exact: true })).toBeVisible();

    const context = await browser.newContext(testInfo.project.use);
    const other = new AppPage(await context.newPage());

    await other.open();
    await other.addSnapshots();
    await other.add(saved);
    await expect(other.notice).toContainText('Changes read from the markers file: 1.');
    await other.show('Markers');
    await expect(other.marker('dora.demo', 'Whitelist')).toHaveAttribute('aria-pressed', 'true');
    await other.add(saved);
    await expect(other.notice).toContainText('Markers were already up to date.');
    await context.close();
});
