/**
 * Messages at the top of the page, with an optional undo, and the question before removing something.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const { el, icon, button } = App.elements;

    /** @type {Record<NoticeType, string>} */
    const NOTICE_ICONS = {
        success: 'check-circle-fill',
        info: 'info-circle-fill',
        warning: 'exclamation-circle-fill',
        danger: 'exclamation-triangle-fill'
    };

    /** @type {NoticesModule['clearNotice']} */
    function clearNotice() {
        $('#notice').empty();
    }

    /** @type {NoticesModule['notify']} */
    function notify(type, lines, undo) {
        const $text = el('div', 'notice-text overflow-auto text-break');
        const $body = el('div', 'd-flex flex-wrap flex-grow-1 column-gap-3 row-gap-1').append($text);

        [lines].flat().forEach((line) => el('p', 'mb-0').append(typeof line === 'string' ? document.createTextNode(line) : line).appendTo($text));

        if (undo) {
            button(t('action.undo'), 'alert-link text-decoration-underline bg-transparent border-0 p-0').on('click', undo).appendTo($body);
        }

        $('#notice').empty().append(
            el('div', 'alert alert-' + type + ' alert-dismissible d-flex gap-2 shadow-sm mt-3 mb-0 pe-auto').append(
                icon(NOTICE_ICONS[type]),
                $body,
                button('', 'btn-close').attr('aria-label', t('action.close')).on('click', clearNotice)
            )
        );
    }

    /** @type {NoticesModule['reportFailure']} */
    function reportFailure(error) {
        window.console.error(error);
        notify('danger', t('notice.failure', { message: error instanceof Error && error.message ? error.message : '?' }));
    }

    /**
     * Asks before removing something. The native dialog keeps the focus inside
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
        clearNotice: clearNotice,
        reportFailure: reportFailure,
        confirmRemoval: confirmRemoval
    };
}(globalThis.App, jQuery));
