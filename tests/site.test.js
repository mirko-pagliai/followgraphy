'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readLocales } = require('../tools/build-locales.js');
const { renderPages } = require('../tools/build-site.js');

const SITE = 'https://mirko-pagliai.github.io/followgraphy/';
const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const locales = readLocales();
const pages = renderPages(source, locales);

test('the website has a page for each language', () => {
    assert.deepEqual([...pages.keys()], ['index.html', 'de.html', 'es.html', 'fr.html', 'it.html', 'pt.html']);
});

test('each page has its texts without running the scripts', () => {
    const italian = pages.get('it.html');

    assert.match(italian, /<html lang="it" data-page-language="it">/);
    assert.match(italian, /<title [^>]*>FollowGraphy: i tuoi follower di Instagram nel tempo<\/title>/);
    assert.match(italian, /<meta name="description" [^>]*content="Scopri chi ha smesso di seguirti/);
    assert.match(italian, /<p class="lead[^>]*>Scopri chi ha smesso di seguirti/);
    assert.match(italian, /<span data-i18n="action.openFiles">Apri file<\/span>/);
    assert.match(italian, /aria-label="Lingua"/);
    pages.forEach((html, name) => assert.ok(!/\{\{|missing-libraries/.test(html), name));
});

test('the pages name each other, and themselves', () => {
    const addresses = [...locales.map(({ code }) => [code, SITE + (code === 'en' ? '' : code + '.html')]), ['x-default', SITE]];

    pages.forEach((html, name) => {
        const own = SITE + (name === 'index.html' ? '' : name);
        const named = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((match) => match.slice(1));
        const links = [...html.matchAll(/<a [^>]*href="([^"]+)" hreflang="([^"]+)"/g)].map(([, href, code]) => [code, new URL(href, SITE).href]);

        assert.deepEqual(named, addresses, name);
        assert.deepEqual(links, addresses.slice(0, -1), name);
        assert.ok(html.includes('<link rel="canonical" href="' + own + '">'), name);
        assert.ok(html.includes('<meta property="og:url" content="' + own + '">'), name);
    });
});

test('stops when index.html is no longer as expected', () => {
    assert.throws(() => renderPages(source.replace('</footer>', ''), locales), /cannot find/);
    assert.throws(() => renderPages(source.replace('data-i18n="app.about"', 'data-i18n="app.other"'), locales), /app\.other/);
});
