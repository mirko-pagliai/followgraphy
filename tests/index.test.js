'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readLocales } = require('../tools/build-locales.js');
const { translate } = require('../tools/build-site.js');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('every file used by index.html is bundled', () => {
    const files = [...read('index.html').matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"]+)"/g)]
        .map((match) => match[1])
        .filter((name) => !name.startsWith('data:'));

    assert.ok(files.length > 0);
    files.forEach((name) => assert.ok(fs.existsSync(path.join(root, name)), name));
});

test('the texts in index.html are the English ones of the app', () => {
    const { messages } = readLocales().find(({ code }) => code === 'en');
    const page = read('index.html');

    assert.equal(translate(page, messages), page);
});

test('the preview of the link has an image of the declared size', () => {
    const contentOf = (property) => read('index.html').match(new RegExp('<meta property="' + property + '"[^>]* content="([^"]+)"'))[1];
    const site = contentOf('og:url');
    const address = contentOf('og:image');

    assert.ok(address.startsWith(site), address);

    // Width and height are in the header of every PNG file.
    const image = fs.readFileSync(path.join(root, address.slice(site.length)));

    assert.equal(image.readUInt32BE(16), Number(contentOf('og:image:width')));
    assert.equal(image.readUInt32BE(20), Number(contentOf('og:image:height')));
    // WhatsApp asks for less than 600 KB.
    assert.ok(image.length < 600 * 1024, String(image.length));
});

test('the preloaded font has the same address as in the styles', () => {
    const [, address] = read('lib/bootstrap-icons/bootstrap-icons.min.css').match(/url\("([^"]+\.woff2[^"]*)"\)/);

    assert.ok(read('js/preload.js').includes('\'lib/bootstrap-icons/' + address + '\''), address);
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
