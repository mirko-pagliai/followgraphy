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
