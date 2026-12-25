#!/usr/bin/env node
'use strict';

/**
 * Builds js/guide.js from the Markdown files docs/guide.<language>.md.
 *
 * Pages opened from file:// cannot read them, so the app loads this single script. The
 * pre-commit hook runs it by itself; `node tools/build-guide.js` shows a change before that.
 */

const fs = require('node:fs');
const path = require('node:path');
const { Marked } = require('marked');

const ROOT = path.join(__dirname, '..');
const SOURCE = path.join(ROOT, 'docs');
const TARGET = path.join(ROOT, 'js', 'guide.js');
const ENGLISH = 'en';
const FILE = /^guide\.([a-z]{2,3})\.md$/;
/** Images are in img/guide/: Markdown names them from docs/, the app from its root. */
const IMAGE = /^\.\.\/(img\/guide\/[\w-]+\.png)$/;
/** Address of the guide in the app: its sections come after it, as in `#guide/limits`. */
const VIEW = 'guide';

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The name GitHub gives to a section, so that links work in both places. */
const slug = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

/** Width and height of a PNG image, which are always at the same point of the file. */
function sizeOf(file) {
    const content = fs.readFileSync(file);

    return { width: content.readUInt32BE(16), height: content.readUInt32BE(20) };
}

/** Reads every guide, English first. */
function readGuides(folder = SOURCE) {
    return fs.readdirSync(folder)
        .filter((name) => FILE.test(name))
        .map((name) => ({
            code: FILE.exec(name)[1],
            folder: folder,
            // Git may write Windows line endings on checkout.
            markdown: fs.readFileSync(path.join(folder, name), 'utf8').replace(/\r\n/g, '\n')
        }))
        .sort((a, b) => Number(b.code === ENGLISH) - Number(a.code === ENGLISH) || (a.code < b.code ? -1 : 1));
}

/**
 * Turns a guide into HTML, with the list of its sections after the introduction.
 * `folder` is the one of the guide: the paths of the images start from it.
 */
function convert(code, markdown, folder = SOURCE) {
    const sections = [];
    const links = [];
    const problems = [];
    const marked = new Marked({
        renderer: {
            heading({ tokens, depth, text }) {
                // The app writes the title of the page by itself.
                if (depth === 1) {
                    return '';
                }

                const id = slug(text);

                if (depth === 2) {
                    sections.push({ id: id, html: this.parser.parseInline(tokens) });
                }

                // One level below, because the title of the page is an h2.
                return '<h' + (depth + 1) + ' class="h' + (depth + 2) + ' mt-4" id="' + escape(VIEW + '/' + id) + '">'
                    + this.parser.parseInline(tokens) + '</h' + (depth + 1) + '>\n';
            },

            link({ href, tokens }) {
                const content = this.parser.parseInline(tokens);

                if (href.startsWith('#')) {
                    links.push(href.slice(1));

                    return '<a href="' + escape('#' + VIEW + '/' + href.slice(1)) + '">' + content + '</a>';
                }

                if (!href.startsWith('https://')) {
                    problems.push('the link "' + href + '" must start with https:// or #');
                }

                return '<a href="' + escape(href) + '" target="_blank" rel="noopener noreferrer">' + content + '</a>';
            },

            image({ href, text }) {
                const file = path.join(folder, href);

                if (!IMAGE.test(href) || !fs.existsSync(file)) {
                    problems.push('the image "' + href + '" must be a PNG file in ../img/guide/');

                    return '';
                }

                const { width, height } = sizeOf(file);

                // With its size, the page does not move when the image appears.
                return '<img class="img-fluid border rounded" src="' + IMAGE.exec(href)[1] + '" width="' + width
                    + '" height="' + height + '" alt="' + escape(text) + '">';
            },

            html({ text }) {
                problems.push('HTML is not allowed: ' + text.trim());

                return '';
            }
        }
    });
    const body = marked.parse(markdown);
    const start = body.indexOf('<h3 ');

    links.filter((id) => !body.includes(' id="' + escape(VIEW + '/' + id) + '"'))
        .forEach((id) => problems.push('there is no section "#' + id + '"'));

    if (start < 0) {
        problems.push('there are no sections');
    }

    if (problems.length > 0) {
        throw new Error(problems.map((text) => 'guide.' + code + '.md: ' + text).join('\n'));
    }

    return body.slice(0, start) + '<ul>\n'
        + sections.map(({ id, html }) => '<li><a href="' + escape('#' + VIEW + '/' + id) + '">' + html + '</a></li>\n').join('')
        + '</ul>\n' + body.slice(start).trim();
}

/** The content of js/guide.js. */
function render(guides) {
    if (!guides.some(({ code }) => code === ENGLISH)) {
        throw new Error('guide.' + ENGLISH + '.md is missing');
    }

    const languages = guides.map(({ code, markdown, folder }) => {
        const lines = convert(code, markdown, folder).split('\n').map((line) => '            ' + JSON.stringify(line));

        return '        ' + code + ': [\n' + lines.join(',\n') + '\n        ].join(\'\\n\')';
    });

    return '// Generated by tools/build-guide.js from docs/guide.*.md: do not edit.\n'
        + '(function (App) {\n    \'use strict\';\n\n    App.guide = {\n'
        + languages.join(',\n')
        + '\n    };\n}(globalThis.App));\n';
}

function main() {
    const guides = readGuides();

    fs.writeFileSync(TARGET, render(guides));
    console.log('js/guide.js: ' + guides.map(({ code }) => code).join(', '));
}

if (require.main === module) {
    try {
        main();
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { TARGET, convert, readGuides, render };
