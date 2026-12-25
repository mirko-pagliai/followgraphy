#!/usr/bin/env node
'use strict';

/**
 * Prints what CHANGELOG.md says about the version in the VERSION file.
 * The release workflow uses it as the description of the release.
 */

const fs = require('node:fs');
const path = require('node:path');
const { readVersion } = require('./build-version.js');

const ROOT = path.join(__dirname, '..');

/** The entries of the changelog, in the order of the file: the latest comes first. */
function readEntries(changelog) {
    return changelog.replace(/\r\n/g, '\n').split(/^## /m).slice(1).map((entry) => {
        const [version, ...lines] = entry.split('\n');

        return { version: version.trim(), notes: lines.join('\n').trim() };
    });
}

/** The text of a version. Without it there is nothing to publish. */
function notesOf(version, changelog) {
    const entry = readEntries(changelog).find((item) => item.version === version);

    if (!entry || entry.notes === '') {
        throw new Error('CHANGELOG.md: ' + (entry ? 'the entry "## ' + version + '" is empty' : 'there is no entry "## ' + version + '"'));
    }

    return entry.notes;
}

if (require.main === module) {
    try {
        console.log(notesOf(readVersion(), fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8')));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { notesOf, readEntries };
