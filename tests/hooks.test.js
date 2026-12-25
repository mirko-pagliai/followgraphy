'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
// Git sets its own variables when the tests are run by a hook.
const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'))),
    GIT_CONFIG_GLOBAL: os.devNull,
    GIT_CONFIG_NOSYSTEM: '1'
};

/** A small repository with the hooks, the generated files and their sources. */
function repository(t) {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'followgraphy-test-'));
    const file = (name) => path.join(folder, name);
    const run = (command, ...args) => spawnSync(command, args, { cwd: folder, encoding: 'utf8', env: env });
    const git = (...args) => {
        const { status, stdout, stderr } = run('git', ...args);

        assert.equal(status, 0, stderr);

        return stdout;
    };

    t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
    [
        '.githooks', 'docs', 'img/guide', 'locales', 'tools', 'VERSION', 'js/version.js', 'js/locales.js', 'js/guide.js'
    ].forEach((name) => {
        fs.cpSync(path.join(root, name), file(name), { recursive: true });
    });
    fs.symlinkSync(path.join(root, 'node_modules'), file('node_modules'), 'junction');
    fs.writeFileSync(file('.gitignore'), '/node_modules\n');
    git('init', '--quiet');
    git('config', 'user.name', 'Test');
    git('config', 'user.email', 'test@example.com');
    git('add', '.');
    git('commit', '--quiet', '--message', 'Start');

    return {
        git,
        run,
        install: () => run(process.execPath, 'tools/install-hooks.js'),
        replace(name, from, to) {
            const text = fs.readFileSync(file(name), 'utf8');

            assert.ok(text.includes(from), from);
            fs.writeFileSync(file(name), text.replace(from, to));
        },
        read: (name) => fs.readFileSync(file(name), 'utf8'),
        committed: (name) => git('show', 'HEAD:' + name)
    };
}

test('a commit includes the generated files', (t) => {
    const { git, install, replace, read, committed } = repository(t);

    install();
    replace('docs/guide.en.md', '# Guide\n', '# Guide\n\nHello from the test.\n');
    replace('locales/en.json', '"Open folder"', '"Open the folder"');
    replace('VERSION', read('VERSION'), '99.0.0-test1\n');
    git('add', 'docs', 'locales', 'VERSION');
    git('commit', '--quiet', '--message', 'Change');

    assert.ok(committed('js/guide.js').includes('Hello from the test.'));
    assert.ok(committed('js/locales.js').includes('"Open the folder"'));
    assert.ok(committed('js/version.js').includes('\'99.0.0-test1\''));
    assert.equal(read('js/guide.js'), committed('js/guide.js'));
    assert.equal(git('status', '--porcelain'), '');
});

test('what is left out of a commit stays out of the generated files', (t) => {
    const { git, install, replace, read, committed } = repository(t);

    install();
    replace('docs/guide.en.md', '# Guide\n', '# Guide\n\nReady.\n');
    git('add', 'docs/guide.en.md');
    replace('docs/guide.en.md', 'Ready.', 'Ready. Not yet.');
    replace('locales/en.json', '"Open folder"', '"Not yet"');
    git('commit', '--quiet', '--message', 'Staged part');

    assert.ok(committed('js/guide.js').includes('Ready.'));
    assert.ok(!committed('js/guide.js').includes('Not yet'));
    assert.ok(!committed('js/locales.js').includes('Not yet'));
    // The app opened from the disk shows them all.
    assert.ok(read('js/guide.js').includes('Not yet'));

    // As editors do when only some files are ticked.
    git('commit', '--quiet', '--message', 'One file', '--only', '--', 'docs/guide.en.md');

    assert.ok(committed('js/guide.js').includes('Not yet'));
    assert.ok(!committed('js/locales.js').includes('Not yet'));
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.deepEqual(git('diff', '--name-only').trim().split('\n'), ['js/locales.js', 'locales/en.json']);
});

test('a mistake stops the commit', (t) => {
    const { git, install, run, replace, read } = repository(t);

    install();
    replace('docs/guide.en.md', '(https://accountscenter.instagram.com/)', '(#nowhere)');
    git('add', '.');

    const { status, stderr } = run('git', 'commit', '--message', 'Mistake');

    assert.equal(status, 1);
    assert.match(stderr, /there is no section "#nowhere"/);
    assert.equal(git('rev-list', '--count', 'HEAD').trim(), '1');

    replace('docs/guide.en.md', '(#nowhere)', '(https://accountscenter.instagram.com/)');
    replace('VERSION', read('VERSION'), 'v1.0\n');
    git('add', '.');
    assert.match(run('git', 'commit', '--message', 'Mistake').stderr, /"v1.0" is not a version/);
});

test('the installation keeps the hooks that are already there', (t) => {
    const { git, install, run } = repository(t);
    const setting = () => run('git', 'config', '--get', 'core.hooksPath').stdout.trim();

    git('config', 'core.hooksPath', 'mine');
    assert.match(install().stderr, /not turned on/);
    assert.equal(setting(), 'mine');

    git('config', '--unset', 'core.hooksPath');
    install();
    assert.equal(setting(), '.githooks');
    assert.equal(install().stderr, '');
});
