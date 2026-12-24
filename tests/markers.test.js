'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { App } = require('./helpers.js');

const record = (changes) => Object.assign({
    account: 'demo', username: 'alice', status: 'whitelist', note: '', markedAt: 1, snapshotTime: 1, updatedAt: 1
}, changes);
const file = (markers) => JSON.stringify({ format: App.markersFormat, version: 1, markers: markers });

test('keeps the most recent change when merging files', async () => {
    await App.markers.importFile(App.markers.parse(file([record({ updatedAt: 5, status: '' })])));
    await App.markers.importFile(App.markers.parse(file([record({ updatedAt: 3 })])));

    assert.equal(App.markers.get('demo', 'alice').status, '');
    assert.equal(App.markers.active('demo').length, 0);
});

test('drops invalid records and refuses other files', () => {
    const content = App.markers.parse(file([
        record({ username: '<script>' }), record({ status: 'other' }), record({ updatedAt: 'x' }), record()
    ]));

    assert.equal(content.markers.length, 1);
    assert.equal(App.markers.parse('[1]'), null);
    assert.equal(App.markers.parse('not json'), null);
    assert.throws(() => App.markers.parse(JSON.stringify({ format: App.markersFormat, version: 2 })), { code: 'error.newerMarkers' });
});

test('moves the marker when a username change is confirmed, and back', async () => {
    const rename = { from: 'old_demo', to: 'new_demo' };

    await App.markers.update('demo', 'old_demo', { status: 'later' }, 1);
    await App.markers.decideRename('demo', rename, 'confirmed');
    assert.equal(App.markers.get('demo', 'new_demo').status, 'later');
    assert.equal(App.markers.get('demo', 'old_demo').status, '');

    await App.markers.decideRename('demo', rename, '');
    assert.equal(App.markers.get('demo', 'old_demo').status, 'later');
    assert.equal(App.markers.get('demo', 'new_demo').status, '');
});

test('removes all the markers of one account, even if an older file is loaded', async () => {
    const olderFile = file([
        record({ account: 'mine', username: 'bob', note: 'friend' }),
        record({ account: 'mine', username: 'carol', status: '', note: 'only a note' }),
        record({ account: 'other', username: 'bob' })
    ]);
    const rename = { from: 'before', to: 'after' };

    await App.markers.importFile(App.markers.parse(olderFile));
    await App.markers.decideRename('mine', rename, 'rejected');
    const removed = await App.markers.clear('mine');

    assert.equal(removed.length, 2);
    assert.equal(App.markers.active('mine').length, 0);
    assert.equal(App.markers.get('mine', 'bob').note, '');
    assert.equal(App.markers.active('other').length, 1);
    assert.equal(App.markers.decision('mine', rename), 'rejected');

    assert.equal(await App.markers.importFile(App.markers.parse(olderFile)), 0);
    assert.equal(App.markers.active('mine').length, 0);
});

test('puts back the markers just removed, as they were', async () => {
    await App.markers.importFile(App.markers.parse(file([
        record({ account: 'undo', username: 'bob', note: 'friend', markedAt: 7, snapshotTime: 8 }),
        record({ account: 'undo', username: 'carol', status: 'later' })
    ])));
    await App.markers.restoreAll(await App.markers.clear('undo'));

    const { status, note, markedAt, snapshotTime } = App.markers.get('undo', 'bob');

    assert.deepEqual({ status, note, markedAt, snapshotTime }, { status: 'whitelist', note: 'friend', markedAt: 7, snapshotTime: 8 });
    assert.equal(App.markers.get('undo', 'carol').status, 'later');
});

test('marks many accounts together and undoes it for each of them', async () => {
    await App.markers.importFile(App.markers.parse(file([
        record({ account: 'bulk', username: 'bob', note: 'friend', markedAt: 7, snapshotTime: 8 }),
        record({ account: 'bulk', username: 'carol', status: 'later', markedAt: 7, snapshotTime: 8 })
    ])));
    const previous = await App.markers.setStatus('bulk', ['bob', 'carol', 'dave'], 'later', 9);

    // Carol already had it: her date does not change.
    assert.deepEqual(previous.map((item) => item.username), ['bob', 'dave']);
    assert.equal(App.markers.get('bulk', 'bob').status, 'later');
    assert.equal(App.markers.get('bulk', 'bob').note, 'friend');
    assert.equal(App.markers.get('bulk', 'bob').snapshotTime, 9);
    assert.equal(App.markers.get('bulk', 'carol').markedAt, 7);
    assert.equal(App.markers.get('bulk', 'dave').status, 'later');

    await App.markers.restoreAll(previous);

    const { status, note, markedAt, snapshotTime } = App.markers.get('bulk', 'bob');

    assert.deepEqual({ status, note, markedAt, snapshotTime }, { status: 'whitelist', note: 'friend', markedAt: 7, snapshotTime: 8 });
    assert.equal(App.markers.isActive(App.markers.get('bulk', 'dave')), false);
    assert.equal(App.markers.get('bulk', 'carol').status, 'later');
});

test('removes the marker of many accounts and keeps their notes', async () => {
    await App.markers.importFile(App.markers.parse(file([
        record({ account: 'unmark', username: 'bob', note: 'friend' }),
        record({ account: 'unmark', username: 'carol', status: '', note: 'only a note' })
    ])));
    const previous = await App.markers.setStatus('unmark', ['bob', 'carol'], '', 9);

    assert.equal(previous.length, 1);
    assert.equal(App.markers.get('unmark', 'bob').status, '');
    assert.equal(App.markers.active('unmark').length, 2);
});
