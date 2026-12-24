/**
 * Translations. Each language is a file in js/lang that calls App.i18n.add().
 *
 * A message is a string, or an object with plural forms (see Intl.PluralRules)
 * selected by the `count` parameter. {name} is replaced by the given parameter.
 */
(function (App) {
    'use strict';

    const FALLBACK = 'en';
    const languages = new Map();
    let current = FALLBACK;
    // The current language, with a region when the browser has one (such as en-GB).
    let locale = FALLBACK;

    const baseOf = (tag) => String(tag).toLowerCase().split('-')[0];

    function number(value) {
        return new Intl.NumberFormat(locale).format(value);
    }

    function lookup(key) {
        const own = languages.get(current);

        return own && key in own.messages ? own.messages[key] : languages.get(FALLBACK).messages[key];
    }

    App.i18n = {
        number: number,

        add(code, name, messages) {
            languages.set(code, { name: name, messages: messages });
        },

        available() {
            return [...languages].map(([code, language]) => ({ code: code, name: language.name }));
        },

        messages(code) {
            return languages.get(code).messages;
        },

        /** First available language among the ones preferred in the browser. */
        detect(preferred) {
            return (preferred || [])
                .map(baseOf)
                .find((code) => languages.has(code)) || FALLBACK;
        },

        /** `preferred` are the languages of the browser: they tell the regional format. */
        use(code, preferred) {
            current = languages.has(code) ? code : FALLBACK;
            locale = (preferred || []).find((tag) => baseOf(tag) === current) || current;
        },

        language() {
            return current;
        },

        /** Only digits. Order and separators are the ones of the locale. */
        date(date) {
            return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
        },

        t(key, params) {
            const values = params || {};
            const entry = lookup(key);

            if (entry === undefined) {
                return key;
            }

            const text = typeof entry === 'string'
                ? entry
                : entry[new Intl.PluralRules(current).select(values.count)] || entry.other;

            return text.replace(/\{(\w+)\}/g, (match, name) => {
                if (!(name in values)) {
                    return match;
                }

                return typeof values[name] === 'number' ? number(values[name]) : String(values[name]);
            });
        }
    };
}(globalThis.App));
