'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { App } = require('./helpers.js');

const at = (date) => new Date(date + 'T12:00:00').getTime() / 1000;
const marker = (username, status, note) => ({
    account: 'csv.account', username: username, status: status, note: note, markedAt: 1, snapshotTime: 1, updatedAt: 1
});

test('the separator follows the regional format', () => {
    assert.deepEqual(['it-IT', 'de-DE', 'pt-BR', 'ar-EG'].map(App.csv.separator), [';', ';', ';', ';']);
    assert.deepEqual(['en-US', 'en-GB', 'ja-JP'].map(App.csv.separator), [',', ',', ',']);
});

test('starts with the byte order mark and quotes every cell', () => {
    assert.equal(App.csv.build([['Città', 'a;b,c'], ['say "hi"', 'two\nlines']], 'it-IT'),
        '\uFEFF"Città";"a;b,c"\r\n"say ""hi""";"two\nlines"\r\n');
});

test('no text can become a formula', () => {
    ['=1+1', '+39 1', '-1', '@name', ' =1+1', '\t=1+1', '\r=1+1', '\uFF1D1+1'].forEach((text) => {
        assert.equal(App.csv.build([[text]], 'en-US'), '\uFEFF"\'' + text + '"\r\n');
    });
    ['a=b', 'late - maybe', ''].forEach((text) => {
        assert.equal(App.csv.build([[text]], 'en-US'), '\uFEFF"' + text + '"\r\n');
    });
});

test('writes one row for each account, in the given order', () => {
    App.i18n.use('en');
    App.markers.load({
        markers: [marker('first_demo', 'whitelist', 'Perché è un\'amica'), marker('second.demo', '', '=1+1'), marker('third_demo', '', '')],
        renames: []
    });

    const rows = [
        { username: 'second.demo', timestamp: at('2026-09-05') },
        { username: 'first_demo', timestamp: at('2026-01-31') },
        { username: 'third_demo', timestamp: 0 },
        { username: App.analysis.DELETED_PREFIX + 'x', timestamp: 0 }
    ];

    // Dates follow the given format, not the language of the app.
    assert.deepEqual(App.csv.accounts('csv.account', rows, 'Follow date', 'it-IT').slice(1).split('\r\n'), [
        '"Username";"Profile";"Follow date";"Marker";"Note"',
        '"second.demo";"https://www.instagram.com/second.demo/";"05/09/2026";"";"\'=1+1"',
        '"first_demo";"https://www.instagram.com/first_demo/";"31/01/2026";"Whitelist";"Perché è un\'amica"',
        '"third_demo";"https://www.instagram.com/third_demo/";"";"";""',
        '"__deleted__x";"";"";"";""',
        ''
    ]);
});

test('adds the day of the unfollow only to the accounts you no longer follow', () => {
    const rows = [
        { username: 'gone_demo', timestamp: at('2026-01-31'), unfollowedAt: at('2026-09-05') * 1000 },
        { username: 'lost_demo', timestamp: at('2026-02-01'), unfollowedAt: 0 }
    ];

    App.i18n.use('en');
    App.markers.load({ markers: [], renames: [] });

    assert.deepEqual(App.csv.accounts('csv.account', rows, 'Follow date', 'it-IT').slice(1).split('\r\n'), [
        '"Username";"Profile";"Follow date";"Unfollow date";"Marker";"Note"',
        '"gone_demo";"https://www.instagram.com/gone_demo/";"31/01/2026";"05/09/2026";"";""',
        '"lost_demo";"https://www.instagram.com/lost_demo/";"01/02/2026";"";"";""',
        ''
    ]);
});
