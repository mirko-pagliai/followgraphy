#!/usr/bin/env node
'use strict';

/**
 * Copies to lib/ the files of the libraries the app loads, from the npm packages.
 *
 * Run by `npm install`. The versions are those in package.json; lib/ is not in the
 * repository, and is written again from scratch every time.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const TARGET = path.join(ROOT, 'lib');

/** For each package: its files, and their names in lib/<package>/. */
const LIBRARIES = {
    bootstrap: {
        LICENSE: 'LICENSE',
        'dist/css/bootstrap.min.css': 'bootstrap.min.css'
    },
    'bootstrap-icons': {
        LICENSE: 'LICENSE',
        'font/bootstrap-icons.min.css': 'bootstrap-icons.min.css',
        'font/fonts/bootstrap-icons.woff': 'fonts/bootstrap-icons.woff',
        'font/fonts/bootstrap-icons.woff2': 'fonts/bootstrap-icons.woff2'
    },
    jquery: {
        'LICENSE.txt': 'LICENSE.txt',
        'dist/jquery.slim.min.js': 'jquery.slim.min.js'
    },
    jszip: {
        'LICENSE.markdown': 'LICENSE.md',
        'dist/jszip.min.js': 'jszip.min.js'
    }
};

function main() {
    const files = Object.entries(LIBRARIES).flatMap(([name, names]) => Object.entries(names).map(([from, to]) => ({
        source: path.join(ROOT, 'node_modules', name, from),
        target: path.join(TARGET, name, to)
    })));
    const missing = files.filter(({ source }) => !fs.existsSync(source));

    // Checked before removing anything: a failure leaves lib/ as it was.
    if (missing.length > 0) {
        throw new Error('Run npm install first. Not found:\n' + missing.map(({ source }) => source).join('\n'));
    }

    fs.rmSync(TARGET, { recursive: true, force: true });
    files.forEach(({ source, target }) => {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(source, target);
    });
    console.log('Libraries copied to lib/: ' + Object.keys(LIBRARIES).join(', '));
}

try {
    main();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
