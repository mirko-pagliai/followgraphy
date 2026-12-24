'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { App } = require('./helpers.js');

const placeholders = (message) => {
    const text = typeof message === 'string' ? message : Object.values(message).join(' ');

    return [...new Set(text.match(/\{\w+\}/g) || [])].sort();
};

test('every language has the same messages and placeholders', () => {
    const english = App.i18n.messages('en');

    App.i18n.available().forEach(({ code }) => {
        const messages = App.i18n.messages(code);

        assert.deepEqual(Object.keys(messages).sort(), Object.keys(english).sort(), code);
        Object.keys(english).forEach((key) => {
            assert.deepEqual(placeholders(messages[key]), placeholders(english[key]), code + ' ' + key);
        });
    });
});

test('index.html loads every language file', () => {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

    fs.readdirSync(path.join(root, 'js/lang')).forEach((name) => assert.ok(html.includes('js/lang/' + name), name));
});

test('detects the language from the browser preferences', () => {
    assert.equal(App.i18n.detect(['it-IT', 'en']), 'it');
    assert.equal(App.i18n.detect(['de', 'it']), 'it');
    assert.equal(App.i18n.detect(['de']), 'en');
    assert.equal(App.i18n.detect(undefined), 'en');
});

test('picks plural forms and formats numbers', () => {
    App.i18n.use('it');
    assert.equal(App.i18n.t('import.added', { count: 1 }), '1 nuovo snapshot caricato.');
    assert.equal(App.i18n.t('import.added', { count: 12345 }), '12.345 nuovi snapshot caricati.');
    App.i18n.use('en');
    assert.equal(App.i18n.t('list.count', { count: 1 }), '1 account');
    assert.equal(App.i18n.t('list.count', { count: 2 }), '2 accounts');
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
