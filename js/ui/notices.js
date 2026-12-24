/**
 * Messages at the top of the page, with an optional undo.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const { el, button } = App.elements;

    /** @type {NoticesModule['notify']} */
    function notify(lines, undo) {
        const $notice = $('#notice').empty().prop('hidden', false);
        const $text = el('div', 'notice-text flex-grow-1 text-break').appendTo($notice);

        [lines].flat().forEach((line) => el('p', 'mb-0', line).appendTo($text));

        if (undo) {
            button(t('action.undo'), 'btn btn-outline-secondary text-nowrap', 'arrow-counterclockwise').on('click', undo).appendTo($notice);
        }

        button(t('action.close'), 'btn btn-outline-secondary text-nowrap', 'x-lg').on('click', () => $notice.prop('hidden', true)).appendTo($notice);
    }

    /** @type {NoticesModule['reportFailure']} */
    function reportFailure(error) {
        window.console.error(error);
        notify(t('notice.failure', { message: error instanceof Error && error.message ? error.message : '?' }));
    }

    App.notices = {
        notify: notify,
        reportFailure: reportFailure
    };
}(globalThis.App, jQuery));
