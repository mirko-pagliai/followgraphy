'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { App, snapshot } = require('./helpers.js');

const DAY = 24 * 60 * 60 * 1000;
const names = (rows) => rows.map((row) => row.username);
const base = snapshot(10 * DAY,
    [['mutual', 1], ['lost', 2], ['old_name', 3], ['back', 4], ['gone', 5]],
    [['mutual', 1], ['old_name', 13], ['gone', 15], ['dropped', 16], ['no_return', 17]]);
const current = snapshot(20 * DAY,
    [['mutual', 1], ['new_name', 3], ['back', 900], ['fresh', 901]],
    [['mutual', 1], ['new_name', 13], ['no_return', 17]],
    [['dropped', 800]]);

test('describes a single snapshot', () => {
    const lists = App.analysis.describe(base);

    assert.deepEqual(names(lists.notFollowingBack), ['dropped', 'no_return']);
    assert.deepEqual(names(lists.fans), ['lost', 'back']);
    assert.deepEqual(names(lists.mutuals), ['mutual', 'old_name', 'gone']);
});

test('compares two snapshots', () => {
    const lists = App.analysis.compare(base, current, new Set());

    assert.deepEqual(lists.lostFollowers.map((row) => [row.username, row.vanished]), [['lost', false], ['gone', true]]);
    assert.deepEqual(names(lists.newFollowers), ['fresh']);
    assert.deepEqual(names(lists.returnedFollowers), ['back']);
    assert.deepEqual(lists.stoppedFollowing.map((row) => [row.username, row.reason]),
        [['gone', 'vanished'], ['dropped', 'unfollowed']]);
});

test('treats a rejected username change as two accounts', () => {
    const rejected = new Set([App.analysis.renameKey('old_name', 'new_name')]);
    const lists = App.analysis.compare(base, current, rejected);

    assert.ok(names(lists.lostFollowers).includes('old_name'));
    assert.ok(names(lists.newFollowers).includes('new_name'));
});

test('does not guess username changes when the date is ambiguous', () => {
    const before = snapshot(1, [['one', 7], ['two', 7]], []);
    const after = snapshot(2, [['three', 7]], []);

    assert.deepEqual(App.analysis.detectRenames(before, after), []);
});

test('checks "to unfollow" markers', () => {
    const marker = { snapshotTime: base.time, markedAt: 100 * 1000 };
    const check = (username, renamed) => App.analysis.checkUnfollow(username, marker, current, new Set(renamed));

    assert.equal(App.analysis.checkUnfollow('dropped', marker, base, new Set()), 'waiting');
    assert.equal(check('dropped'), 'unfollowed');
    assert.equal(check('no_return'), 'pending');
    assert.equal(check('gone'), 'vanished');
    assert.equal(check('old_name', ['old_name']), 'renamed');
});

/** Events as short text: list, type and either the exact time or the two limits. */
const story = (snapshots, username, rejected) => App.analysis.accountHistory(snapshots, username, new Set(rejected)).events
    .map((item) => [item.list, item.type, item.time ? item.time / DAY : [item.from && item.from.time / DAY, item.to.time / DAY].join('-')]
        .filter(Boolean).join(' '));
const day = (value) => value * DAY / 1000;

test('tells when an account followed, stopped and came back', () => {
    const snapshots = [
        snapshot(10 * DAY, [['ann', day(5)]], []),
        snapshot(20 * DAY, [], []),
        snapshot(30 * DAY, [], []),
        snapshot(40 * DAY, [['ann', day(33)]], []),
        snapshot(50 * DAY, [['ann', day(44)]], [])
    ];

    assert.deepEqual(story(snapshots, 'ann'), [
        'followers started 5',
        'followers stopped 10-20',
        'followers restarted 33',
        'followers stopped 40-44',
        'followers restarted 44'
    ]);
    assert.deepEqual(story(snapshots, 'nobody'), []);
});

test('uses the exact day you stopped following only when it fits the snapshots', () => {
    const before = snapshot(10 * DAY, [], [['ann', day(5)], ['bob', day(5)]]);
    const after = snapshot(20 * DAY, [], [], [['ann', day(12)], ['bob', day(3)]]);

    assert.deepEqual(story([before, after], 'ann'), ['following started 5', 'following stopped 12']);
    assert.deepEqual(story([before, after], 'bob'), ['following started 5', 'following stopped 10-20']);
    assert.deepEqual(story([before, snapshot(20 * DAY, [], [])], 'ann'), ['following started 5', 'following missing 10-20']);
});

test('recognizes an account that was only missing for a while', () => {
    const present = (time) => snapshot(time * DAY, [['ann', day(5)]], [], []);
    const snapshots = [present(10), snapshot(20 * DAY, [], [], []), present(30)];

    assert.deepEqual(story(snapshots, 'ann'),
        ['followers started 5', 'followers missing 10-20', 'followers reappeared 20-30']);
});

test('follows an account through its username changes, from any of its names', () => {
    const snapshots = [
        snapshot(10 * DAY, [['ann', day(5)]], []),
        snapshot(20 * DAY, [['anna', day(5)]], []),
        snapshot(30 * DAY, [['annie', day(5)]], []),
        snapshot(40 * DAY, [], [])
    ];
    const expected = ['followers started 5', 'renamed 10-20', 'renamed 20-30', 'followers stopped 30-40'];

    ['ann', 'anna', 'annie'].forEach((name) => {
        assert.deepEqual(story(snapshots, name), expected);
        assert.equal(App.analysis.accountHistory(snapshots, name, new Set()).username, 'annie');
    });

    const rejected = [App.analysis.renameKey('ann', 'anna')];

    assert.deepEqual(story(snapshots, 'ann', rejected), ['followers started 5', 'followers stopped 10-20']);
    assert.deepEqual(story(snapshots, 'anna', rejected),
        ['followers started 5', 'renamed 20-30', 'followers stopped 30-40']);
});

test('does not invent the date of a follow that has none', () => {
    const snapshots = [snapshot(10 * DAY, [['ann', 0]], []), snapshot(20 * DAY, [['ann', 0], ['bob', 0]], [])];

    assert.deepEqual(story(snapshots, 'ann'), ['followers started -10']);
    assert.deepEqual(story(snapshots, 'bob'), ['followers started 10-20']);
});

test('includes the follow requests, once each', () => {
    const waiting = snapshot(10 * DAY, [], []);
    const accepted = snapshot(30 * DAY, [], [['ann', day(25)]]);

    waiting.lists.pendingRequests = new Map([['ann', day(5)]]);

    assert.deepEqual(story([waiting, Object.assign({}, waiting, { time: 20 * DAY }), accepted], 'ann'),
        ['requested 5', 'following started 25']);
});

test('compares snapshots in different formats to the minute', () => {
    const html = (...args) => Object.assign(snapshot(...args), { format: 'html' });
    const json = [
        snapshot(10 * DAY, [['same', 6030], ['old_name', 7230], ['back', 8430]], [['same', 9030]]),
        snapshot(30 * DAY, [['same', 6030], ['new_name', 7230], ['back', 90030]], [['same', 9030]])
    ];
    const middle = html(20 * DAY, [['same', 6000], ['new_name', 7200], ['back', 90000]], [['same', 9000]]);
    const first = App.analysis.compare(json[0], middle, new Set());
    const second = App.analysis.compare(middle, json[1], new Set());

    assert.deepEqual(names(first.returnedFollowers), ['back']);
    assert.deepEqual(names(second.returnedFollowers), []);
    assert.deepEqual([first.lostFollowers, first.newFollowers], [[], []]);
    assert.deepEqual(App.analysis.detectRenames(json[0], middle), [{ from: 'old_name', to: 'new_name', timestamp: 7230 }]);

    const history = App.analysis.accountHistory([json[0], middle, json[1]], 'same', new Set());

    assert.deepEqual(history.events.map((event) => event.type), ['started', 'started']);
});

test('shows a request once, even without seconds in a snapshot', () => {
    const withRequest = (time, timestamp, format) => {
        const item = snapshot(time, [], []);

        item.lists.pendingRequests = new Map([['asked', timestamp]]);

        return Object.assign(item, { format: format });
    };
    const history = App.analysis.accountHistory(
        [withRequest(10 * DAY, 6000, 'html'), withRequest(20 * DAY, 6030, 'json')], 'asked', new Set());

    assert.deepEqual(history.events.map((event) => [event.type, event.time]), [['requested', 6030000]]);
});

test('knows when a snapshot was really taken, in winter and in summer', () => {
    const moment = (date) => new Date(App.analysis.momentOf({ time: Date.parse(date) })).toISOString();

    assert.equal(moment('2026-01-10T03:00:30Z'), '2026-01-10T11:00:30.000Z');
    assert.equal(moment('2026-07-10T20:00:00Z'), '2026-07-11T03:00:00.000Z');
});

test('dates exactly what happened in the hours before a snapshot', () => {
    const seconds = (date) => Date.parse(date) / 1000;
    const followed = seconds('2026-01-01T00:00:00Z');
    // The zip says 03:00: it was 11:00 UTC.
    const before = snapshot(Date.parse('2026-01-05T03:00:00Z'), [], [['ann', followed], ['bob', followed]]);
    const after = snapshot(Date.parse('2026-01-10T03:00:00Z'), [], [],
        [['ann', seconds('2026-01-10T09:00:00Z')], ['bob', seconds('2026-01-05T09:00:00Z')]]);
    const last = (username) => App.analysis.accountHistory([before, after], username, new Set()).events.at(-1);

    assert.equal(last('ann').time, Date.parse('2026-01-10T09:00:00Z'));
    // Before the first snapshot, where it was still followed: that date cannot be right.
    assert.equal(last('bob').time, undefined);
});
