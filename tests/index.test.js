'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { App } = require('./helpers.js');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('every file used by index.html is bundled', () => {
    const files = [...read('index.html').matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"]+)"/g)]
        .map((match) => match[1])
        .filter((name) => !name.startsWith('data:'));

    assert.ok(files.length > 0);
    files.forEach((name) => assert.ok(fs.existsSync(path.join(root, name)), name));
});

test('the VERSION file matches the version in the app', () => {
    assert.equal(read('VERSION').trim(), App.version);
});

test('every icon used by the interface exists', () => {
    const css = read('lib/bootstrap-icons/bootstrap-icons.min.css');
    const app = fs.readdirSync(path.join(root, 'js/ui')).map((name) => read('js/ui/' + name)).join('\n');
    const mapOf = (name) => {
        const start = app.indexOf('const ' + name + ' = {');

        return app.slice(start, app.indexOf('};', start));
    };
    const icons = [
        ...[...(mapOf('ICONS') + mapOf('CHECK_ICONS')).matchAll(/: '([a-z0-9-]+)'/g)].map((match) => match[1]),
        ...[...app.matchAll(/icon\('([a-z0-9-]+)'\)/g)].map((match) => match[1]),
        ...[...app.matchAll(/icon\(isDark \? '([a-z0-9-]+)' : '([a-z0-9-]+)'\)/g)].flatMap((match) => match.slice(1)),
        ...[...read('index.html').matchAll(/bi bi-([a-z0-9-]+)/g)].map((match) => match[1])
    ];

    assert.ok(icons.length > 0);
    icons.forEach((name) => assert.ok(css.includes('.bi-' + name + '::before'), name));
});
