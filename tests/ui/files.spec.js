'use strict';

const fs = require('node:fs/promises');
const { test, expect } = require('./app.js');
const data = require('./data.js');

const total = (app, title) => app.main.locator('.totals .card').filter({ hasText: title });

test('without data it explains how to start', async ({ app, page }) => {
    await expect(app.main.getByRole('heading', { name: 'Open your first snapshot' })).toBeVisible();
    await expect(app.nav).toBeHidden();

    const chooser = page.waitForEvent('filechooser');

    await app.main.getByRole('button', { name: 'Open files' }).click();
    await (await chooser).setFiles([await data.later()]);
    await expect(app.main).toContainText('Snapshot of 20/09/2026.');
});

test('loads zips and compares them', async ({ app }) => {
    await app.addSnapshots();

    await expect(app.main).toContainText('Snapshot of 20/09/2026, compared with 05/09/2026.');
    await expect(total(app, 'Followers')).toContainText('4unchanged');
    await expect(total(app, 'Following')).toContainText('6+1');
    await expect(total(app, 'Mutuals')).toContainText('1−1');
    await expect(app.main.getByRole('button', { name: '1 account unfollowed you' })).toBeVisible();
});

test('loads a folder, ignoring what is not an export', async ({ app, page }, testInfo) => {
    const folder = testInfo.outputPath('snapshots');
    const zip = await data.later();

    await fs.mkdir(folder, { recursive: true });
    await Promise.all([zip, data.upload('holidays.zip', 'x'), data.upload('other.json', '{}'), data.upload('.gitkeep', '')]
        .map((file) => fs.writeFile(folder + '/' + file.name, file.buffer)));

    const chooser = page.waitForEvent('filechooser');

    await page.getByRole('banner').getByRole('button', { name: 'Open folder' }).click();
    await (await chooser).setFiles(folder);

    await expect(app.notice.locator('p')).toHaveText([
        '1 new snapshot read.',
        '1 zip ignored because its name does not start with "instagram-".'
    ]);
    await expect(app.main).toContainText('Snapshot of 20/09/2026.');
});

test('loads files dropped on the page', async ({ app, page }) => {
    const zip = await data.later();
    const transfer = await page.evaluateHandle(({ name, bytes }) => {
        const result = new DataTransfer();

        result.items.add(new File([new Uint8Array(bytes)], name));

        return result;
    }, { name: zip.name, bytes: [...zip.buffer] });

    await app.main.dispatchEvent('drop', { dataTransfer: transfer });
    await expect(app.notice).toContainText('1 new snapshot read.');
});

test('explains what is wrong with a file', async ({ app, errors }) => {
    await app.add(
        await data.htmlExport(),
        data.upload('instagram-demo.account-2026-01-01-x.zip', 'not a zip'),
        data.upload('other.json', '{}'),
        data.upload('<b>notes.txt', 'x')
    );

    await expect(app.notice.locator('p')).toHaveText([
        'instagram-demo.account-2026-10-01-html.zip is an export in HTML format, which the app does not read: export again and select JSON as the format.',
        'instagram-demo.account-2026-01-01-x.zip is not a readable zip: try downloading it again.',
        'other.json is not a markers file. For exports, open the zip itself.',
        '<b>notes.txt is neither a zip nor a markers file.'
    ]);
    await expect(app.notice.locator('em')).toHaveText(['instagram-demo.account-2026-10-01-html.zip', 'instagram-demo.account-2026-01-01-x.zip', 'other.json', '<b>notes.txt']);
    // The app writes the reasons in the console too.
    expect(errors.splice(0)).toHaveLength(2);
});

test('tells by the color of the message how it went', async ({ app }) => {
    const alert = app.notice.locator('.alert');
    const wrong = data.upload('notes.txt', 'x');

    await app.add(wrong);
    await expect(alert).toHaveClass(/alert-danger/);
    await app.add(await data.earlier(), wrong);
    await expect(alert).toHaveClass(/alert-warning/);
    await app.add(await data.later());
    await expect(alert).toHaveClass(/alert-success/);
    await app.add(await data.later());
    await expect(alert).toHaveClass(/alert-info/);

    await alert.getByRole('button', { name: 'Close' }).click();
    await expect(alert).toHaveCount(0);
});

test('keeps the snapshots after a reload and does not load them twice', async ({ app }) => {
    await app.addSnapshots();
    await app.reload();

    await expect(app.main).toContainText('Snapshot of 20/09/2026, compared with 05/09/2026.');
    await app.add(await data.later());
    await expect(app.notice).toContainText('1 snapshot was already there.');
    await expect(app.menuItem('Snapshots')).toHaveText(/2$/);
});

test('changes snapshot, comparison and account', async ({ app, page }) => {
    await app.add(await data.earlier(), await data.later(), await data.latest(), await data.otherAccount());

    // The newest snapshot is open: its account has three.
    await expect(app.main).toContainText('Snapshot of 01/10/2026, compared with 20/09/2026.');
    await page.getByLabel('Compare with').selectOption('05/09/2026');
    await expect(app.main).toContainText('Snapshot of 01/10/2026, compared with 05/09/2026.');
    await page.getByLabel('Snapshot', { exact: true }).selectOption('05/09/2026');
    await expect(app.main).toContainText('Snapshot of 05/09/2026.');
    await expect(page.getByLabel('Compare with')).toBeDisabled();
    await expect(app.menuItem('Unfollowed you')).toHaveCount(0);

    await page.getByLabel('Account', { exact: true }).selectOption('@other.account');
    await expect(app.main.getByRole('heading', { name: '@other.account' })).toBeVisible();
    await app.show('Not following back');
    await expect(app.names).toHaveText(['@zeno.demo']);
});

test('removes all the snapshots of the account after a confirmation, with undo', async ({ app, page }) => {
    await app.add(await data.otherAccount());
    await app.addSnapshots();
    await app.show('Not following back');
    await app.marker('dora.demo', 'Whitelist').click();
    await app.show('Snapshots');

    const removeAll = app.main.getByRole('button', { name: 'Remove all', exact: true });

    await removeAll.click();
    await expect(app.dialog).toContainText('2 snapshots of @demo.account');
    // The focused button is the harmless one.
    await page.keyboard.press('Enter');
    await expect(app.dialog).toHaveCount(0);
    await expect(app.main.locator('tbody tr')).toHaveCount(2);

    await removeAll.click();
    await app.dialog.getByRole('button', { name: 'Remove all snapshots' }).click();
    await expect(app.notice).toContainText('All snapshots of @demo.account have been removed.');
    // The other account is not touched.
    await expect(app.main.getByRole('heading', { name: '@other.account' })).toBeVisible();

    await app.undo();
    await expect(app.notice).toContainText('The snapshots of @demo.account are back.');
    await expect(app.main.locator('tbody tr')).toHaveText([/20\/09\/2026/, /05\/09\/2026/]);
    await app.reload();
    await expect(app.main.locator('tbody tr')).toHaveCount(2);
    await expect(app.menuItem('Markers')).toHaveText(/1$/);
});

test('without snapshots goes back to the welcome page and keeps the markers', async ({ app }) => {
    await app.addSnapshots();
    await app.show('Not following back');
    await app.marker('dora.demo', 'Whitelist').click();
    await app.show('Snapshots');
    await app.main.getByRole('button', { name: 'Remove all', exact: true }).click();
    await app.dialog.getByRole('button', { name: 'Remove all snapshots' }).click();
    await expect(app.notice).toContainText('have been removed.');
    await expect(app.menuItem('Snapshots')).toHaveCount(0);
    await app.reload();
    await expect(app.main.locator('.account, table')).toHaveCount(0);

    await app.addSnapshots();
    await app.show('Markers');
    await expect(app.names).toHaveText(['@dora.demo']);
});

test('removes a snapshot only after a confirmation', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('Snapshots');

    const remove = page.getByRole('button', { name: 'Remove the snapshot of 20/09/2026' });

    await remove.click();
    await expect(app.dialog).toContainText('Remove the snapshot of 20/09/2026 from the app?');
    // The focused button is the harmless one.
    await page.keyboard.press('Enter');
    await expect(app.dialog).toHaveCount(0);
    await expect(app.main.locator('tbody tr')).toHaveCount(2);

    await remove.click();
    await app.dialog.getByRole('button', { name: 'Remove snapshot' }).click();
    await expect(app.notice).toContainText('Snapshot of 20/09/2026 removed.');
    await app.reload();
    await expect(app.main.locator('tbody tr')).toHaveText([/05\/09\/2026/]);
});
