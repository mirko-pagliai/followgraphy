'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    App, exportFile, follower, followed, labelled, htmlPage, htmlFollower, htmlFollowed, htmlLabelled
} = require('./helpers.js');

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
    assert.equal(snapshot.format, 'json');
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
        [await exportFile(NAME, { 'followers_1.html': '<p></p>' }), 'error.unknownList'],
        [await exportFile(NAME, { 'followers_1.html': htmlPage([htmlFollower('alice.demo', 'xyz 24, 2026 2:47 am')]) }), 'error.htmlDates'],
        [await exportFile(NAME, { 'followers_1.html': htmlPage([]) }), 'error.noLists'],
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

test('reads an HTML export', async () => {
    const seconds = (date) => Date.parse(date) / 1000;
    const snapshot = await App.parser.parseZip(await exportFile(NAME, {
        'followers_1.html': htmlPage([htmlFollower('alice.demo', 'gen 09, 2026 5:30 pm')]),
        'followers_2.html': htmlPage([htmlFollower('constructor', 'giu 25, 2025 12:05 am')]),
        'following.html': htmlPage([htmlFollowed('bob_demo', 'dic 24, 2025 12:41 pm')]),
        'recently_unfollowed_profiles.html': htmlPage([
            // The name is free text: it must not be taken for the username or the date.
            htmlLabelled([['URL', 'https://example.com'], ['Nome', 'dic 01, 2025 1:00 am &lt;3'], ['Nome utente', 'carl.demo']], 'ago 02, 2025 1:02 am'),
            htmlLabelled([['Nome', 'No username here'], ['Nome utente', '']], 'ago 02, 2025 1:02 am')
        ])
    }));

    assert.equal(snapshot.format, 'html');
    assert.equal(snapshot.skipped, 1);
    // The page uses a clock 8 hours behind UTC, in summer too.
    assert.deepEqual([...snapshot.lists.followers], [
        ['alice.demo', seconds('2026-01-10T01:30:00Z')],
        ['constructor', seconds('2025-06-25T08:05:00Z')]
    ]);
    assert.deepEqual([...snapshot.lists.following], [['bob_demo', seconds('2025-12-24T20:41:00Z')]]);
    assert.deepEqual([...snapshot.lists.recentlyUnfollowed], [['carl.demo', seconds('2025-08-02T09:02:00Z')]]);
});

test('reads HTML dates in other languages and clocks', () => {
    const read = (date, clock) => App.htmlReader.readEntries(htmlPage([htmlFollower('alice.demo', date)], clock))[0]
        .string_list_data[0].timestamp;
    const expected = Date.parse('2026-08-05T15:07:00Z') / 1000;

    ['Aug 05, 2026 7:07 am', 'ago 05, 2026 7:07 a. m.', 'août 05, 2026 7:07 am', '5. August 2026, 07:07']
        .forEach((date) => assert.equal(read(date), expected, date));
    assert.equal(read('Aug 05, 2026 8:07 am', '<time datetime="2026-07-01T05:15Z">June 30, 2026 at 10:15 PM</time>'), expected);
    assert.equal(read('Aug 05, 2026 8:07 am', '<span>no date</span>'), null);
});

test('prefers JSON when an export has both formats', async () => {
    const files = Object.assign(valid(), { 'followers_1.html': htmlPage([htmlFollower('other.demo', 'gen 09, 2026 5:30 pm')]) });
    const snapshot = await App.parser.parseZip(await exportFile(NAME, files));

    assert.equal(snapshot.format, 'json');
    assert.ok(!snapshot.lists.followers.has('other.demo'));
});

test('reads close friends and favorites, in both formats', async () => {
    const date = 'gen 09, 2026 5:30 pm';
    const json = await App.parser.parseZip(await exportFile(NAME, Object.assign(valid(), {
        'close_friends.json': [labelled('alice.demo', 400, 'Nome utente')],
        'profiles_you\'ve_favorited.json': [labelled('bob_demo', 500, 'Nome utente')]
    })));
    const html = await App.parser.parseZip(await exportFile(NAME, {
        'followers_1.html': htmlPage([htmlFollower('alice.demo', date)]),
        'following.html': htmlPage([htmlFollowed('bob_demo', date)]),
        'close_friends.html': htmlPage([htmlLabelled([['Nome utente', 'alice.demo']], date)]),
        'profiles_you’ve_favorited.html': htmlPage([htmlLabelled([['Nome utente', 'bob_demo']], date)])
    }));

    [json, html].forEach(({ lists }) => {
        assert.deepEqual([...(lists.closeFriends || [])].map(([name]) => name), ['alice.demo']);
        assert.deepEqual([...(lists.favorites || [])].map(([name]) => name), ['bob_demo']);
    });
    assert.equal((await App.parser.parseZip(await exportFile(NAME, valid()))).lists.favorites, undefined);
});
