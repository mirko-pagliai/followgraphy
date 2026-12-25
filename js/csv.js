/**
 * Lists of accounts as CSV files, made to open with a double click in a spreadsheet.
 */
(function (App) {
    'use strict';

    // Without it, Excel does not recognize UTF-8 and breaks accents and emojis.
    const BYTE_ORDER_MARK = '\uFEFF';
    // What a spreadsheet may take for a formula, also in the full-width forms.
    const FORMULA = /^\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]/;

    /**
     * Spreadsheets expect a semicolon where the comma is the decimal separator.
     *
     * @type {CsvModule['separator']}
     */
    function separator(locale) {
        const decimal = new Intl.NumberFormat(locale).formatToParts(0.5).find((part) => part.type === 'decimal');

        return decimal && decimal.value !== '.' ? ';' : ',';
    }

    /**
     * Always quoted. An apostrophe keeps a text that looks like a formula from being run.
     *
     * @param {string} text
     */
    function cell(text) {
        return '"' + (FORMULA.test(text) ? '\'' : '') + text.replace(/"/g, '""') + '"';
    }

    /** @type {CsvModule['build']} */
    function build(table, locale) {
        const mark = separator(locale);

        return BYTE_ORDER_MARK + table.map((cells) => cells.map(cell).join(mark) + '\r\n').join('');
    }

    /** @type {CsvModule['accounts']} */
    function accounts(account, rows, dateTitle, locale) {
        const t = App.i18n.t;
        const day = (/** @type {number} */ time) => time ? App.i18n.date(new Date(time), locale) : '';
        // Only the accounts you no longer follow have it.
        const hasUnfollows = rows.some((row) => row.unfollowedAt !== undefined);
        const table = rows.map((row) => {
            const marker = App.markers.get(account, row.username);
            const isDeleted = row.username.startsWith(App.analysis.DELETED_PREFIX);

            return [
                row.username,
                isDeleted ? '' : App.analysis.profileUrl(row.username),
                day(row.timestamp * 1000),
                ...(hasUnfollows ? [day(row.unfollowedAt || 0)] : []),
                marker && marker.status ? t('status.' + marker.status) : '',
                marker ? marker.note : ''
            ];
        });

        const titles = [
            t('csv.username'),
            t('csv.profile'),
            dateTitle,
            ...(hasUnfollows ? [t('csv.unfollowedOn')] : []),
            t('csv.marker'),
            t('csv.note')
        ];

        return build([titles, ...table], locale);
    }

    App.csv = {
        separator: separator,
        build: build,
        accounts: accounts
    };
}(globalThis.App));
