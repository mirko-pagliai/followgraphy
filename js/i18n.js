/**
 * Translations. They come from the JSON files in locales/, through js/locales.js,
 * and follow the i18next format.
 *
 * {{name}} is replaced by the given parameter. Plural messages have one key for each
 * form, such as key_one and key_other (see Intl.PluralRules), selected by `count`.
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

    function lookup(code, key, count) {
        const messages = languages.get(code);
        const names = count === undefined
            ? [key]
            : [key + '_' + new Intl.PluralRules(code).select(count), key + '_other', key];

        return messages[names.find((name) => name in messages)];
    }

    App.i18n = {
        number: number,

        add(code, messages) {
            languages.set(code, messages);
        },

        available() {
            return [...languages].map(([code, messages]) => ({ code: code, name: messages['language.name'] }));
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
            const text = lookup(current, key, values.count) ?? lookup(FALLBACK, key, values.count);

            if (text === undefined) {
                return key;
            }

            return text.replace(/\{\{(\w+)\}\}/g, (match, name) => {
                if (!(name in values)) {
                    return match;
                }

                return typeof values[name] === 'number' ? number(values[name]) : String(values[name]);
            });
        }
    };
}(globalThis.App));
