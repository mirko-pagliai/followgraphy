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
    /** @type {Map<string, Messages>} */
    const languages = new Map();
    let current = FALLBACK;
    // The current language, with a region when the browser has one (such as en-GB).
    let locale = FALLBACK;

    /** @param {string} tag */
    const baseOf = (tag) => String(tag).toLowerCase().split('-')[0];

    /** @type {I18nModule['number']} */
    function number(value) {
        return new Intl.NumberFormat(locale).format(value);
    }

    /**
     * @param {string} code
     * @param {string} key
     * @param {number} [count]
     * @returns {string | undefined}
     */
    function lookup(code, key, count) {
        const messages = languages.get(code) || {};
        const names = count === undefined
            ? [key]
            : [key + '_' + new Intl.PluralRules(code).select(count), key + '_other', key];

        const name = names.find((item) => item in messages);

        return name === undefined ? undefined : messages[name];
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

        /** Only digits. Order and separators are the ones of the locale: the current one, unless given. */
        date(date, tag) {
            return new Intl.DateTimeFormat(tag || locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
        },

        /** Two days as one text, from the first to the last included. */
        dateRange(from, to) {
            return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatRange(from, to);
        },

        shortDate(date) {
            return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(date);
        },

        month(date) {
            return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
        },

        shortMonth(date) {
            return new Intl.DateTimeFormat(locale, { month: '2-digit', year: 'numeric' }).format(date);
        },

        percent(value, decimals = 0) {
            return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: decimals }).format(value);
        },

        /** As in `Date.getDay`: 0 is Sunday. Monday when the browser cannot tell. */
        firstWeekday() {
            /** @type {Intl.Locale & { getWeekInfo?: () => { firstDay: number }, weekInfo?: { firstDay: number } }} */
            const region = new Intl.Locale(locale);
            const week = region.getWeekInfo ? region.getWeekInfo() : region.weekInfo;

            return (week ? week.firstDay : 1) % 7;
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
