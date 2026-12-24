/**
 * Giving and removing markers and notes, one account at a time or many together.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const { STATUSES, state, loaded, compute, checkOf } = App.page;
    const { ICONS, el, icon, button, toggleClass, badge } = App.elements;
    const { notify, reportFailure } = App.notices;
    const { focusMain, go } = App.navigation;

    // Tone of the automatic check on "to unfollow" markers, by outcome.
    /** @type {Record<UnfollowCheck, Tone>} */
    const CHECK_TONES = {
        waiting: 'muted',
        pending: 'warn',
        refollowed: 'warn',
        renamed: 'warn',
        unfollowed: 'ok',
        vanished: 'ok',
        unknown: 'ok'
    };

    // Only for the most common outcomes of the check on "to unfollow" markers.
    /** @type {Partial<Record<UnfollowCheck, string>>} */
    const CHECK_ICONS = {
        waiting: 'hourglass-split',
        unfollowed: 'check-circle'
    };

    /**
     * @param {string} username
     * @param {MarkerChanges} changes
     * @param {string} message
     */
    async function setMarker(username, changes, message) {
        const known = App.markers.get(state.account, username);
        const account = state.account;

        await App.markers.update(account, username, changes, loaded().latest.time);
        compute();
        App.layout.render();
        $('dialog').trigger('markers', [message]);
        notify(message, () => {
            App.markers.restore(account, username, known).then(() => {
                compute();
                App.layout.render();
                notify(t('notice.undone', { username: username }));
            }).catch(reportFailure);
        });
    }

    /**
     * Gives a marker to all the selected accounts, or removes it when `status` is empty.
     * Undo puts back what each of them had, and the selection too.
     *
     * @type {MarkingModule['markSelected']}
     */
    async function markSelected(status) {
        const account = state.account;
        const view = state.view;
        const usernames = [...state.selected];
        const previous = await App.markers.setStatus(account, usernames, status, loaded().latest.time);
        const replaced = previous.filter((item) => item.status).length;
        const same = usernames.length - previous.length;
        const lines = [t(status ? 'bulk.marked' : 'bulk.unmarked', { count: previous.length, marker: status && t('status.' + status) })];

        if (status && replaced) {
            lines.push(t('bulk.replaced', { count: replaced }));
        }

        if (status && same) {
            lines.push(t('bulk.same', { count: same }));
        }

        state.selected.clear();
        compute();
        App.layout.render();
        // The pressed button is gone with the selection.
        focusMain();
        notify(lines, () => {
            App.markers.restoreAll(previous).then(() => {
                if (state.account === account && state.view === view && !state.selected.size) {
                    state.selected = new Set(usernames);
                }

                compute();
                App.layout.render();
                notify(t('bulk.undone', { count: previous.length }));
            }).catch(reportFailure);
        });
    }

    /**
     * Removes all markers and notes of the account. Undo lasts as long as the notice.
     *
     * @param {string} account
     */
    async function clearMarkers(account) {
        const removed = await App.markers.clear(account);

        go('markers');
        notify(t('clear.done', { account: account }), () => {
            App.markers.restoreAll(removed).then(() => {
                compute();
                App.layout.render();
                notify(t('clear.undone', { account: account }));
            }).catch(reportFailure);
        });
    }

    /**
     * Asks before removing all markers. The native dialog keeps the focus inside
     * and closes with Esc. The harmless button has the focus, so Enter alone removes nothing.
     *
     * @type {MarkingModule['confirmClearMarkers']}
     */
    function confirmClearMarkers() {
        const account = state.account;
        const records = App.markers.active(account);
        const marked = records.filter((item) => item.status).length;
        const notes = records.filter((item) => item.note).length;
        const $dialog = el('dialog', 'confirm bg-body text-body border border-danger rounded-3 shadow p-0')
            .attr({ role: 'alertdialog', 'aria-labelledby': 'confirm-title', 'aria-describedby': 'confirm-text' });
        const $counts = el('ul', 'fw-semibold');
        const close = () => $dialog[0].close();

        if (marked) {
            el('li', '', t('clear.markers', { count: marked })).appendTo($counts);
        }

        if (notes) {
            el('li', '', t('clear.notes', { count: notes })).appendTo($counts);
        }

        $dialog.append(
            el('h2', 'h5 bg-danger-subtle text-danger-emphasis p-3 mb-0')
                .attr('id', 'confirm-title')
                .append(icon('exclamation-triangle'), ' ', document.createTextNode(t('clear.title'))),
            el('div', 'p-3 pb-0').attr('id', 'confirm-text').append(
                el('p', 'text-break mb-2', t('clear.text', { account: account })),
                $counts,
                el('p', '', t('clear.files')),
                el('p', '', t('clear.undo'))
            ),
            el('div', 'd-flex flex-wrap justify-content-end gap-2 p-3').append(
                button(t('clear.cancel')).attr('autofocus', '').on('click', close),
                button(t('clear.confirm'), 'btn btn-danger', 'trash').on('click', () => {
                    close();
                    clearMarkers(account).catch(reportFailure);
                })
            )
        ).on('close', () => $dialog.remove()).appendTo(document.body);
        $dialog[0].showModal();
    }

    /**
     * One button for each marker: the active one, pressed again, is removed.
     *
     * @type {MarkingModule['markerButtons']}
     */
    function markerButtons(username) {
        const marker = App.markers.get(state.account, username) || { status: '' };

        return STATUSES.map((status) => {
            const active = marker.status === status;
            const params = { username: username, marker: t('status.' + status) };

            return button(params.marker, toggleClass(status, active), ICONS[status]).attr('aria-pressed', String(active)).on('click', () => {
                setMarker(username, { status: active ? '' : status },
                    t(active ? 'notice.unmarked' : 'notice.marked', params)).catch(reportFailure);
            });
        });
    }

    /** @type {MarkingModule['checkBadge']} */
    function checkBadge(username) {
        const marker = App.markers.get(state.account, username);

        if (!marker || marker.status !== 'unfollow') {
            return $();
        }

        const check = checkOf(username, marker);

        return badge(t('check.' + check), CHECK_TONES[check], CHECK_ICONS[check]);
    }

    /** @type {MarkingModule['noteEditor']} */
    function noteEditor(username, note) {
        const $input = el('input', 'form-control').attr({
            type: 'text',
            maxlength: App.markers.MAX_NOTE,
            'aria-label': t('note.label', { username: username })
        }).val(note);

        return el('form', 'note-form d-flex gap-2 w-100').append($input, button(t('action.save'), 'btn btn-primary text-nowrap', 'floppy').attr('type', 'submit'))
            .on('submit', (event) => {
                event.preventDefault();
                state.openNote = null;
                setMarker(username, { note: $input[0].value.trim() }, t('note.saved', { username: username })).catch(reportFailure);
            });
    }

    App.marking = {
        CHECK_TONES: CHECK_TONES,
        markSelected: markSelected,
        confirmClearMarkers: confirmClearMarkers,
        markerButtons: markerButtons,
        checkBadge: checkBadge,
        noteEditor: noteEditor
    };
}(globalThis.App, jQuery));
