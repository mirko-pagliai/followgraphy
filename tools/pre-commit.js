#!/usr/bin/env node
'use strict';

/**
 * Puts the generated files in the commit, up to date. Run by .githooks/pre-commit.
 *
 * They are built from what is being committed, not from the files on the disk: changes
 * left out of the commit stay out of the generated files too.
 */

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const guide = require('./build-guide.js');
const locales = require('./build-locales.js');
const version = require('./build-version.js');

const ROOT = path.join(__dirname, '..');
const git = (args, input) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', input: input });

/** Each generated file: its sources, and how to build it from the folder that holds them. */
const GENERATED = [
    {
        name: 'js/version.js',
        sources: ['VERSION'],
        build: (root) => version.render(version.readVersion(root))
    },
    {
        name: 'js/locales.js',
        sources: ['locales/*.json'],
        build(root) {
            const found = locales.readLocales(path.join(root, 'locales'));
            const problems = locales.checkLocales(found);

            if (problems.length > 0) {
                throw new Error(problems.join('\n'));
            }

            return locales.render(found);
        }
    },
    {
        name: 'js/guide.js',
        sources: ['docs/guide.*.md', 'img/guide/*'],
        build: (root) => guide.render(guide.readGuides(path.join(root, 'docs')))
    }
];

/** Builds from the staged sources, and stages the result when it is different. */
function stage({ name, sources, build }) {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'followgraphy-'));

    try {
        const files = git(['ls-files', '-z', '--', ...sources]);

        git(['checkout-index', '-z', '--stdin', '--prefix=' + folder + path.sep], files);

        const id = git(['hash-object', '-w', '--stdin'], build(folder)).trim();

        if (!git(['ls-files', '--stage', '--', name]).includes(id)) {
            git(['update-index', '--add', '--cacheinfo', '100644,' + id + ',' + name]);
            console.log(name + ': updated in this commit');
        }
    } finally {
        fs.rmSync(folder, { recursive: true, force: true });
    }
}

/** The file on the disk follows the sources on the disk. They may be unfinished: not a problem of this commit. */
function refresh({ name, build }) {
    try {
        const content = build(ROOT);
        const target = path.join(ROOT, name);

        if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== content) {
            fs.writeFileSync(target, content);
        }
    } catch (error) {
        console.warn(name + ' not updated on the disk: ' + error.message);
    }
}

try {
    GENERATED.forEach(stage);
    GENERATED.forEach(refresh);
} catch (error) {
    console.error('Commit stopped: a generated file cannot be updated.\n' + error.message);
    process.exitCode = 1;
}
