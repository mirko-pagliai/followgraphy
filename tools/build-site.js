#!/usr/bin/env node
'use strict';

/**
 * Turns a copy of the app into the website: one page for each language, such as it.html,
 * next to index.html. Run by .github/workflows/release.yml as `node tools/build-site.js <folder>`.
 *
 * Search engines tell no preferred language and may not run the scripts: they need an
 * address for each language, with its texts already in the page. index.html is the English
 * one for them, and for people it still follows the language of the browser.
 *
 * The pages are in the same folder so that they all use the same relative addresses.
 */

const fs = require('node:fs');
const path = require('node:path');
const { readLocales } = require('./build-locales.js');
require('../js/config.js');

const ENGLISH = 'en';

/** @param {string} text */
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Address of a language, from the folder of the site. */
const pageOf = (code) => (code === ENGLISH ? '' : code + '.html');

/** Like String.replace, but never silent when index.html is no longer as expected. */
function replace(html, pattern, content) {
    const result = html.replace(pattern, content);

    if (result === html) {
        throw new Error('index.html: cannot find ' + pattern);
    }

    return result;
}

/** Puts the texts of a language in the elements that name them, as the app does when it starts. */
function translate(html, messages) {
    const textOf = (key) => {
        if (!(key in messages)) {
            throw new Error('index.html: no text is named "' + key + '"');
        }

        return escape(messages[key].replaceAll('{{name}}', globalThis.App.name));
    };
    const fillAttribute = (page, name, attribute) => page.replace(new RegExp('<[^>]* data-i18n-' + name + '="([^"]+)"[^>]*>', 'g'), (tag, key) => {
        const pattern = new RegExp('( ' + attribute + '=")[^"]*');

        if (!pattern.test(tag)) {
            throw new Error('index.html: no ' + attribute + ' in ' + tag);
        }

        return tag.replace(pattern, (match, start) => start + textOf(key));
    });
    const page = html.replace(/(<[^>]* data-i18n="([^"]+)"[^>]*>)[^<]*/g, (match, tag, key) => tag + textOf(key));

    return fillAttribute(fillAttribute(page, 'label', 'aria-label'), 'content', 'content');
}

/** Every version names all of them, itself included: search engines ignore links that are not mutual. */
function alternates(codes, site) {
    return [...codes.map((code) => [code, pageOf(code)]), ['x-default', '']]
        .map(([code, page]) => '    <link rel="alternate" hreflang="' + code + '" href="' + site + page + '">\n')
        .join('');
}

/** Links that people and search engines can follow. The app turns them into choices of the language. */
function languageLinks(locales) {
    const links = locales.map(({ code, messages }) => '            <a class="link-body-emphasis text-decoration-none" href="' + (pageOf(code) || './')
        + '" hreflang="' + code + '" lang="' + code + '">' + escape(messages['language.name']) + '</a>\n');

    return '        <nav class="container-xxl d-flex flex-wrap column-gap-3 row-gap-1 mt-2" id="languages" data-i18n-label="header.language" aria-label="Language">\n'
        + links.join('')
        + '        </nav>\n';
}

/** The page of each language, by file name. */
function renderPages(source, locales) {
    const html = source.replace(/\r\n/g, '\n');
    const [, site] = html.match(/<meta property="og:url" content="([^"]+)">/) || [];

    if (!site) {
        throw new Error('index.html: the address of the site is missing');
    }

    // The site always has the libraries: there the notice would only be a wrong text to index.
    const shared = [
        [/ *<!-- Bootstrap hides this:.*-->\n *<div [^>]*id="missing-libraries">[\s\S]*?<\/div>\n\n/, () => ''],
        [/ *<\/footer>\n/, (end) => languageLinks(locales) + end]
    ].reduce((page, [pattern, content]) => replace(page, pattern, content), html);

    return new Map(locales.map(({ code, messages }) => {
        const address = site + pageOf(code);
        const steps = [
            ['href="index.html"', () => 'href="' + (pageOf(code) || './') + '"'],
            [/ *<link rel="icon"/, (icon) => '    <link rel="canonical" href="' + address + '">\n' + alternates(locales.map((item) => item.code), site) + icon]
        ];

        // index.html is already in English, and must not force it.
        if (code !== ENGLISH) {
            steps.push(
                ['<html lang="en">', () => '<html lang="' + code + '" data-page-language="' + code + '">'],
                ['property="og:url" content="' + site + '"', () => 'property="og:url" content="' + address + '"']
            );
        }

        const page = steps.reduce((result, [pattern, content]) => replace(result, pattern, content), shared);

        return [pageOf(code) || 'index.html', translate(page, messages)];
    }));
}

function main(folder) {
    if (!folder) {
        throw new Error('Usage: node tools/build-site.js <folder with a copy of the app>');
    }

    const pages = renderPages(fs.readFileSync(path.join(folder, 'index.html'), 'utf8'), readLocales());

    pages.forEach((html, name) => fs.writeFileSync(path.join(folder, name), html));
    console.log(folder + ': ' + [...pages.keys()].join(', '));
}

if (require.main === module) {
    try {
        main(process.argv[2]);
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { main, renderPages, translate };
