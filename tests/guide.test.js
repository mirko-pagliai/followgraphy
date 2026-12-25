'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { TARGET, convert, readGuides, render } = require('../tools/build-guide.js');

const root = path.join(__dirname, '..');

test('js/guide.js is up to date', () => {
    // Git may write Windows line endings on checkout.
    const built = fs.readFileSync(TARGET, 'utf8').replace(/\r\n/g, '\n');

    assert.ok(built === render(readGuides()), 'Run: node tools/build-guide.js');
});

test('every image of the guide exists, and none is left unused', () => {
    const used = readGuides().flatMap(({ code, markdown }) => [...convert(code, markdown).matchAll(/ src="([^"]+)"/g)].map((match) => match[1]));
    const files = fs.readdirSync(path.join(root, 'img/guide')).map((name) => 'img/guide/' + name);

    assert.deepEqual([...new Set(used)].sort(), files.sort());
});

test('the guide has the same sections in every language', () => {
    const outline = ({ code, markdown }) => [...convert(code, markdown).matchAll(/<(h\d|img|ol|ul|li)\b/g)].map((match) => match[1]);
    const [english, ...others] = readGuides();

    others.forEach((guide) => assert.deepEqual(outline(guide), outline(english), guide.code));
});

test('links and images work inside the app', () => {
    const html = convert('it', '# Titolo\n\nCiao\n\n## È così: *sì*\n\n[qui](#è-così-sì) [là](https://example.com/?a=1&b=2)\n\n![Una "foto"](../img/guide/create-export.png)');

    assert.ok(!html.includes('Titolo'));
    assert.ok(html.startsWith('<p>Ciao</p>\n<ul>\n<li><a href="#guide/è-così-sì">È così: <em>sì</em></a></li>\n</ul>'));
    assert.ok(html.includes('<h3 class="h4 mt-4" id="guide/è-così-sì">'));
    assert.ok(html.includes('<a href="#guide/è-così-sì">qui</a>'));
    assert.ok(html.includes('<a href="https://example.com/?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">'));
    assert.ok(html.includes('src="img/guide/create-export.png" width="590" height="198" alt="Una &quot;foto&quot;"'));
});

test('reports what is wrong in the guide', () => {
    const wrong = (text, message) => assert.throws(() => convert('en', '## One\n\n' + text), { message: 'guide.en.md: ' + message });

    wrong('[x](#two)', 'there is no section "#two"');
    wrong('[x](README.md)', 'the link "README.md" must start with https:// or #');
    wrong('![x](https://example.com/a.png)', 'the image "https://example.com/a.png" must be a PNG file in ../img/guide/');
    wrong('![x](../img/guide/none.png)', 'the image "../img/guide/none.png" must be a PNG file in ../img/guide/');
    wrong('<p>x</p>', 'HTML is not allowed: <p>x</p>');
    assert.throws(() => convert('en', 'Text'), /there are no sections/);
    assert.throws(() => render([{ code: 'it', markdown: '## Uno' }]), /guide\.en\.md is missing/);
});
