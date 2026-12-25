'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { App } = require('./helpers.js');
const { TARGET, readVersion, render } = require('../tools/build-version.js');
const { notesOf, readEntries } = require('../tools/release-notes.js');

const changelog = fs.readFileSync(path.join(__dirname, '..', 'CHANGELOG.md'), 'utf8');

test('js/version.js is up to date', () => {
    const built = fs.readFileSync(TARGET, 'utf8').replace(/\r\n/g, '\n');

    assert.equal(built, render(readVersion()), 'run: node tools/build-version.js');
    assert.equal(App.version, readVersion());
});

test('the latest entry of the changelog is about the current version', () => {
    assert.equal(readEntries(changelog)[0]?.version, readVersion(), 'CHANGELOG.md must start with the version in VERSION');
    assert.doesNotThrow(() => notesOf(readVersion(), changelog));
});

test('the notes of a release are those of its version only', () => {
    const text = '# Changelog\r\n\r\n## 1.1.0\r\n\r\n- New.\r\n\r\n### Fixes\r\n\r\n- Fixed.\r\n\r\n## 1.0.0\r\n\r\n- First.\r\n\r\n## 0.9.0\r\n';

    assert.equal(notesOf('1.1.0', text), '- New.\n\n### Fixes\n\n- Fixed.');
    assert.equal(notesOf('1.0.0', text), '- First.');
    assert.throws(() => notesOf('0.9.0', text), /is empty/);
    assert.throws(() => notesOf('1.1', text), /there is no entry "## 1.1"/);
});
