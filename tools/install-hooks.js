#!/usr/bin/env node
'use strict';

/**
 * Turns on the Git hooks in .githooks/. Run by `npm install`, once for each clone.
 *
 * It never replaces hooks that are already there.
 */

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const HOOKS = '.githooks';

/** The output of a Git command, or null when it fails or Git is missing. */
function git(...args) {
    const { status, stdout } = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });

    return status === 0 ? stdout.trim() : null;
}

function main() {
    // Without Git, or in a copy that is only a folder of another repository, there is nothing to do.
    if (git('rev-parse', '--show-prefix') !== '') {
        return;
    }

    const current = git('config', '--get', 'core.hooksPath');

    if (current === HOOKS) {
        return;
    }

    const folder = path.resolve(ROOT, git('rev-parse', '--git-path', 'hooks'));
    const others = fs.existsSync(folder) ? fs.readdirSync(folder).filter((name) => !name.endsWith('.sample')) : [];

    if (current || others.length > 0) {
        console.warn('Git hooks not turned on, because you already have others in ' + folder + '.\n'
            + 'Call ' + HOOKS + '/pre-commit and ' + HOOKS + '/post-commit from yours.');

        return;
    }

    git('config', '--local', 'core.hooksPath', HOOKS);
    console.log('Git hooks turned on: ' + HOOKS);
}

main();
