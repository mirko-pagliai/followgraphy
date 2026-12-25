'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { App, exportFile, follower, followed, labelled } = require('./helpers.js');

const NAME = 'instagram-demo.user-2026-01-10-abc.zip';
const valid = () => ({
    'followers_1.json': [follower('alice.demo', 100)],
    'followers_2.json': [follower('constructor', 101)],
    'following.json': { relationships_following: [followed('bob_demo', 200)] },
    'recently_unfollowed_profiles.json': [labelled('carl.demo', 300, 'Nome utente')]
});

test('reads every known shape and merges split followers files', async () => {
    const snapshot = await App.parser.parseZip(await exportFile(NAME, valid()));

    assert.equal(snapshot.account, 'demo.user');
    assert.equal(snapshot.date, '2026-01-10');
    assert.equal(snapshot.skipped, 0);
    assert.deepEqual([...snapshot.lists.followers], [['alice.demo', 100], ['constructor', 101]]);
    assert.deepEqual([...snapshot.lists.following], [['bob_demo', 200]]);
    assert.deepEqual([...snapshot.lists.recentlyUnfollowed], [['carl.demo', 300]]);
});

test('gives the same id to copies of the same export', async () => {
    const first = await App.parser.parseZip(await exportFile(NAME, valid()));
    const copy = await App.parser.parseZip(await exportFile(NAME.replace('.zip', ' (1).zip'), valid()));

    assert.equal(first.id, copy.id);
});

test('counts entries that cannot be read', async () => {
    const files = valid();
    files['followers_1.json'].push({ title: '<b>not a username</b>' });

    assert.equal((await App.parser.parseZip(await exportFile(NAME, files))).skipped, 1);
});

test('explains what is wrong with unusable files', async () => {
    const code = (expected) => (error) => error instanceof App.parser.ImportError && error.code === expected;
    const cases = [
        [await exportFile(NAME, { 'followers_1.html': '<p></p>' }), 'error.html'],
        [await exportFile(NAME, { 'followers_1.json': {} }), 'error.unknownList'],
        [await exportFile(NAME, { 'followers_1.json': [] }), 'error.noLists'],
        [await exportFile(NAME, { 'followers_1.json': '{' }), 'error.badJson'],
        [new File(['not a zip'], NAME), 'error.badZip']
    ];

    for (const [file, expected] of cases) {
        await assert.rejects(App.parser.parseZip(file), code(expected));
    }
});

test('repairs text exported with the wrong encoding', () => {
    assert.equal(App.parser.fixEncoding('citt\u00c3\u00a0'), 'città');
    assert.equal(App.parser.fixEncoding('città'), 'città');
});

test('reads close friends and favorites, when they are there', async () => {
    const { lists } = await App.parser.parseZip(await exportFile(NAME, Object.assign(valid(), {
        'close_friends.json': [labelled('alice.demo', 400, 'Nome utente')],
        'profiles_you\'ve_favorited.json': [labelled('bob_demo', 500, 'Nome utente')]
    })));

    assert.deepEqual([...lists.closeFriends], [['alice.demo', 400]]);
    assert.deepEqual([...lists.favorites], [['bob_demo', 500]]);
    assert.equal((await App.parser.parseZip(await exportFile(NAME, valid()))).lists.favorites, undefined);
});
