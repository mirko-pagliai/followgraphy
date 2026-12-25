'use strict';

const fs = require('node:fs/promises');
const { test, expect } = require('./app.js');
const data = require('./data.js');

test('every list has its accounts, and the menu counts them', async ({ app }) => {
    const lists = {
        'Not following back': ['@carla.demo', '@dora.demo', '@elio.demo', '@fabio.demo', '@gina.demo'],
        'You don\'t follow back': ['@bruno.demo', '@new.name', '@hugo.demo'],
        Mutuals: ['@anna.demo'],
        'Pending requests': ['@piero.demo'],
        'Unfollowed you': ['@carla.demo'],
        'New followers': ['@hugo.demo'],
        'Followed you again': [],
        'You no longer follow': [],
        'Newly followed': ['@gina.demo']
    };

    await app.addSnapshots();

    for (const [title, names] of Object.entries(lists)) {
        await app.show(title);
        await expect(app.names).toHaveText(names);
        await expect(app.menuItem(title)).toHaveText(new RegExp(names.length + '$'));
    }
});

test('the filters count the accounts that match the search', async ({ app }) => {
    await app.addSnapshots();
    await app.show('Not following back');
    await app.marker('dora.demo', 'Whitelist').click();

    // The list opens on the unmarked accounts.
    await expect(app.filter('All')).toHaveText(/ 5$/);
    await expect(app.filter('Unmarked')).toHaveText(/ 4$/);
    await expect(app.filter('Whitelist')).toHaveText(/ 1$/);
    await expect(app.names).toHaveText(['@carla.demo', '@elio.demo', '@fabio.demo', '@gina.demo']);

    await app.search.fill('@DORA');
    await expect(app.search).toBeFocused();
    await expect(app.main).toContainText('No accounts match these filters.');
    await expect(app.filter('All')).toHaveText(/ 1$/);
    await expect(app.filter('Unmarked')).toHaveText(/ 0$/);

    await app.filter('Whitelist').click();
    await expect(app.names).toHaveText(['@dora.demo']);
    await expect(app.main).toContainText('1 of 5 accounts');

    await app.search.fill('');
    await app.filter('All').click();
    await expect(app.rows).toHaveCount(5);
});

test('hides the accounts followed recently', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('Not following back');

    // gina.demo was followed 2 days before the snapshot.
    await page.getByLabel('Minimum days since you followed').fill('7');
    await expect(app.names).toHaveText(['@carla.demo', '@dora.demo', '@elio.demo', '@fabio.demo']);
    await expect(app.filter('Unmarked')).toHaveText(/ 4$/);

    await app.reload();
    await expect(page.getByLabel('Minimum days since you followed')).toHaveValue('7');
    await page.getByRole('button', { name: 'Show them too' }).click();
    await expect(app.rows).toHaveCount(5);
});

test('sorts by date and by name', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('You don\'t follow back');

    await expect(app.names).toHaveText(['@bruno.demo', '@new.name', '@hugo.demo']);
    await page.getByLabel('Sort by').selectOption('Newest first');
    await expect(app.names).toHaveText(['@hugo.demo', '@new.name', '@bruno.demo']);
    await page.getByLabel('Sort by').selectOption('A-Z');
    await expect(app.names).toHaveText(['@bruno.demo', '@hugo.demo', '@new.name']);
});

test('shows a long list a part at a time', async ({ app, page }) => {
    await app.add(await data.longList(130));
    await app.show('Not following back');

    await expect(app.rows).toHaveCount(100);
    // Selecting all includes the accounts not shown yet.
    await page.getByRole('checkbox', { name: 'Select all (130)' }).check();
    await expect(app.main).toContainText('130 accounts selected (30 not visible in the list now)');
    await page.getByRole('button', { name: 'Show 30 more' }).click();
    await expect(app.rows).toHaveCount(130);
    await expect(page.getByRole('checkbox', { name: 'Select @user129.demo' })).toBeChecked();
});

test('exports to CSV the accounts that match the search', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('Not following back');
    await app.marker('dora.demo', 'Later').click();
    await app.filter('All').click();
    await app.search.fill('o.demo');

    const file = await app.download(page.getByRole('button', { name: 'Export CSV' }));

    expect(file.suggestedFilename()).toBe('followgraphy-not-following-back-2026-09-20.csv');
    expect((await fs.readFile(await file.path(), 'utf8')).split('\r\n')).toEqual([
        '\uFEFF"Username","Profile","Follow date","Marker","Note"',
        '"elio.demo","https://www.instagram.com/elio.demo/","04/03/2026","",""',
        '"fabio.demo","https://www.instagram.com/fabio.demo/","05/03/2026","",""',
        ''
    ]);
    await expect(app.notice).toContainText('2 accounts exported to followgraphy-not-following-back-2026-09-20.csv.');
    await expect(app.notice.locator('em')).toHaveText('followgraphy-not-following-back-2026-09-20.csv');
});

test('tells close friends and favorites, also after reading again a saved zip', async ({ app, page }) => {
    await app.addSnapshots();
    await app.show('Not following back');
    await expect(app.row('dora.demo')).not.toContainText('close friend');

    // The same export, saved when these lists were not read.
    await app.add(await data.withCloseLists());
    await expect(app.notice).toContainText('already');
    await expect(app.row('dora.demo')).toContainText('close friend');
    await expect(app.row('dora.demo')).toContainText('favorite');
    await expect(app.row('elio.demo')).toContainText('favorite');
    await expect(app.row('fabio.demo')).not.toContainText('favorite');

    await app.reload();
    await app.select('dora.demo', 'elio.demo', 'fabio.demo');
    await expect(app.main.locator('.selection')).toContainText('3 accounts selected (2 are close friends or favorites)');

    await page.getByRole('button', { name: '@dora.demo', exact: true }).click();
    await expect(app.dialog).toContainText('close friend');
});

test('tells the likes and comments left to an account, and sorts by them', async ({ app, page }) => {
    const sort = app.main.getByLabel('Sort');

    await app.addSnapshots();
    await app.show('Not following back');
    await expect(sort.locator('option')).toHaveCount(3);

    // The same export, saved when they were not read.
    await app.add(await data.withInteractions());
    await expect(app.row('elio.demo')).toContainText('2 likes from you');
    await expect(app.row('elio.demo')).toContainText('1 comment from you');
    await expect(app.row('dora.demo')).not.toContainText('from you');

    await app.reload();
    await sort.selectOption('Most interactions');
    await expect(app.main.locator('.username')).toHaveText([/elio/, /fabio/, /carla/, /dora/, /gina/]);
    await page.getByRole('button', { name: '@elio.demo', exact: true }).click();
    await expect(app.dialog).toContainText('2 likes from you');
});

test('tells the day you stopped following an account, when it is known', async ({ app, page }) => {
    await app.add(await data.earlier());
    await app.add(await data.withUnfollowed());
    await app.show('You no longer follow');

    await expect(app.row('dora.demo')).toContainText('Followed since 03/03/2026');
    await expect(app.row('dora.demo')).toContainText('you unfollowed it on 12/09/2026');
    await expect(app.row('elio.demo').getByText('you unfollowed it', { exact: true })).toBeVisible();

    const file = await app.download(page.getByRole('button', { name: 'Export CSV' }));

    expect((await fs.readFile(await file.path(), 'utf8')).split('\r\n')).toEqual([
        '\uFEFF"Username","Profile","Follow date","Unfollow date","Marker","Note"',
        '"dora.demo","https://www.instagram.com/dora.demo/","03/03/2026","12/09/2026","",""',
        '"elio.demo","https://www.instagram.com/elio.demo/","04/03/2026","","",""',
        ''
    ]);
});
