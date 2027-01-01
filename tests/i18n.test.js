'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { App } = require('./helpers.js');
const { TARGET, checkLocales, flatten, readLocales, render } = require('../tools/build-locales.js');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('every language is complete', () => {
    assert.deepEqual(checkLocales(readLocales()), []);
});

test('js/locales.js is up to date', () => {
    // Git may write Windows line endings on checkout.
    const built = fs.readFileSync(TARGET, 'utf8').replace(/\r\n/g, '\n');

    assert.ok(built === render(readLocales()), 'Run: node tools/build-locales.js');
});

test('every message used by the app exists in en.json', () => {
    const { messages } = readLocales().find(({ code }) => code === 'en');
    const has = (key) => key in messages || key + '_other' in messages;
    const scripts = fs.readdirSync(path.join(root, 'js'), { recursive: true })
        .filter((name) => name.endsWith('.js') && !['i18n.js', 'locales.js', 'guide.js'].includes(name))
        .map((name) => read('js/' + name))
        .join('\n');
    const keys = [
        ...[...scripts.matchAll(/'([a-zA-Z]+\.[a-zA-Z0-9]+)'/g)].map((match) => match[1]),
        ...[...read('index.html').matchAll(/data-i18n(?:-label|-content)?="([^"]+)"/g)].map((match) => match[1])
    ];
    // Keys completed at run time, such as t('status.' + status).
    const groups = [...scripts.matchAll(/\bt\('([a-zA-Z]+\.)' \+/g)].map((match) => match[1]);

    assert.ok(keys.length > 0 && groups.length > 0);
    assert.deepEqual(keys.filter((key) => !has(key)), []);
    assert.deepEqual(groups.filter((group) => !Object.keys(messages).some((key) => key.startsWith(group))), []);
});

test('reports what is wrong in a language', () => {
    const english = flatten({ list: { title: 'List', since: 'Since {{date}}', count_one: '{{count}} item', count_other: '{{count}} items' } });
    const check = (code, list) => checkLocales([
        { code: 'en', messages: english },
        { code: code, messages: flatten({ list: list }) }
    ]);
    const italian = { title: 'Elenco', since: 'Dal {{date}}', count_one: '{{count}} voce', count_other: '{{count}} voci' };

    assert.deepEqual(check('it', italian), []);
    assert.deepEqual(check('it', { ...italian, count_many: '{{count}} di voci' }), []);
    assert.deepEqual(check('it', { ...italian, title: '' }), ['it.json: "list.title" is missing']);
    assert.deepEqual(check('it', { ...italian, extra: 'x' }), ['it.json: "list.extra" is not used']);
    assert.deepEqual(check('it', { ...italian, count_few: '{{count}} voci' }), ['it.json: "list.count_few" is not used']);
    assert.deepEqual(check('it', { ...italian, since: 'Dal {{data}}' }), ['it.json: "list.since" must contain {{date}}']);
    assert.deepEqual(check('pl', italian), ['pl.json: "list.count_many" is missing', 'pl.json: "list.count_few" is missing']);
    assert.deepEqual(check('ja', { title: '一覧', since: '{{date}}から', count_other: '{{count}}件' }), []);
    assert.equal(check('pt-BR', italian).length, 1);
});

test('detects the language from the browser preferences', () => {
    assert.equal(App.i18n.detect(['it-IT', 'en']), 'it');
    assert.equal(App.i18n.detect(['es-MX', 'en']), 'es');
    assert.equal(App.i18n.detect(['pt-BR', 'en']), 'pt');
    assert.equal(App.i18n.detect(['pt-PT', 'en']), 'pt');
    assert.equal(App.i18n.detect(['de-CH', 'en']), 'de');
    assert.equal(App.i18n.detect(['fr-CA', 'en']), 'fr');
    assert.equal(App.i18n.detect(['ja', 'it']), 'it');
    assert.equal(App.i18n.detect(['ja']), 'en');
    assert.equal(App.i18n.detect(undefined), 'en');
});

test('picks plural forms and formats numbers', () => {
    App.i18n.use('it');
    assert.equal(App.i18n.t('import.added', { count: 1 }), '1 nuovo snapshot letto.');
    assert.equal(App.i18n.t('import.added', { count: 12345 }), '12.345 nuovi snapshot letti.');
    App.i18n.use('en');
    assert.equal(App.i18n.t('list.count', { count: 1 }), '1 account');
    assert.equal(App.i18n.t('list.count', { count: 2 }), '2 accounts');
});

test('has a text for any number, in every language', () => {
    App.i18n.available().forEach(({ code }) => {
        App.i18n.use(code);
        // A million has a plural form of its own in Italian, Spanish, French and Portuguese.
        [0, 1, 2, 1000000].forEach((count) => {
            const text = App.i18n.t('list.count', { count: count });

            assert.ok(text.startsWith(App.i18n.number(count) + ' '), code + ': ' + text);
        });
    });
});

test('writes dates in the format of the language, or of the region set in the browser', () => {
    const date = new Date(2026, 11, 31);
    const format = (code, preferred) => {
        App.i18n.use(code, preferred);

        return App.i18n.date(date);
    };

    assert.equal(format('it'), '31/12/2026');
    assert.equal(format('en'), '12/31/2026');
    assert.equal(format('en', ['it-IT', 'it']), '12/31/2026');
    assert.equal(format('en', ['it-IT', 'en-GB', 'en-US']), '31/12/2026');
    assert.equal(format('it', ['en-US', 'it-CH']), '31.12.2026');

    App.i18n.use('it');
    assert.equal(App.i18n.date(new Date(2026, 0, 5)), '05/01/2026');
});

test('writes periods and percentages in the format of the region', () => {
    const plain = (text) => text.replace(/\s/g, ' ');

    App.i18n.use('it', ['it-IT']);
    assert.equal(App.i18n.dateRange(new Date(2026, 9, 5), new Date(2026, 9, 11)).replace(/\s/g, ''), '05/10/2026–11/10/2026');
    assert.equal(App.i18n.month(new Date(2026, 9, 1)), 'ottobre 2026');
    assert.equal(App.i18n.shortMonth(new Date(2026, 9, 1)), '10/2026');
    assert.equal(App.i18n.shortDate(new Date(2026, 9, 5)), '05/10');
    assert.equal(plain(App.i18n.percent(0.5)), '50%');
    assert.equal(App.i18n.firstWeekday(), 1);

    App.i18n.use('en', ['en-US']);
    assert.equal(App.i18n.shortDate(new Date(2026, 9, 5)), '10/05');
    assert.equal(App.i18n.firstWeekday(), 0);
    App.i18n.use('en', ['en-GB']);
    assert.equal(App.i18n.firstWeekday(), 1);
});
