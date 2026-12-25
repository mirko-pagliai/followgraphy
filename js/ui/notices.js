/**
 * Messages at the top of the page, with an optional undo, and the question before removing everything.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const { el, icon, button } = App.elements;

    /** @type {NoticesModule['notify']} */
    function notify(lines, undo) {
        const $notice = $('#notice').empty().prop('hidden', false);
        const $text = el('div', 'notice-text flex-grow-1 overflow-auto text-break').appendTo($notice);

        [lines].flat().forEach((line) => el('p', 'mb-0').append(typeof line === 'string' ? document.createTextNode(line) : line).appendTo($text));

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

    /**
     * Asks before removing many things at once. The native dialog keeps the focus inside
     * and closes with Esc. The harmless button has the focus, so Enter alone removes nothing.
     *
     * @type {NoticesModule['confirmRemoval']}
     */
    function confirmRemoval(question) {
        const $dialog = el('dialog', 'confirm bg-body text-body border border-danger rounded-3 shadow p-0')
            .attr({ role: 'alertdialog', 'aria-labelledby': 'confirm-title', 'aria-describedby': 'confirm-text' });
        const close = () => $dialog[0].close();

        $dialog.append(
            el('h2', 'h5 bg-danger-subtle text-danger-emphasis p-3 mb-0')
                .attr('id', 'confirm-title')
                .append(icon('exclamation-triangle'), ' ', document.createTextNode(question.title)),
            el('div', 'p-3 pb-0').attr('id', 'confirm-text').append(...question.content),
            el('div', 'd-flex flex-wrap justify-content-end gap-2 p-3').append(
                button(question.cancel).attr('autofocus', '').on('click', close),
                button(question.confirm, 'btn btn-danger', 'trash').on('click', () => {
                    close();
                    question.action().catch(reportFailure);
                })
            )
        ).on('close', () => $dialog.remove()).appendTo(document.body);
        $dialog[0].showModal();
    }

    App.notices = {
        notify: notify,
        reportFailure: reportFailure,
        confirmRemoval: confirmRemoval
    };
}(globalThis.App, jQuery));
