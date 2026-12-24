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
