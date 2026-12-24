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
        const table = rows.map((row) => {
            const marker = App.markers.get(account, row.username);
            const isDeleted = row.username.startsWith(App.analysis.DELETED_PREFIX);

            return [
                row.username,
                isDeleted ? '' : App.analysis.profileUrl(row.username),
                row.timestamp ? App.i18n.date(new Date(row.timestamp * 1000), locale) : '',
                marker && marker.status ? t('status.' + marker.status) : '',
                marker ? marker.note : ''
            ];
        });

        return build([[t('csv.username'), t('csv.profile'), dateTitle, t('csv.marker'), t('csv.note')], ...table], locale);
    }

    App.csv = {
        separator: separator,
        build: build,
        accounts: accounts
    };
}(globalThis.App));
