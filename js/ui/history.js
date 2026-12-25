/**
 * The dialog with the history of an account.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const { state, accountSnapshots, loaded } = App.page;
    const { ICONS, dayLabel, el, icon, button, badge, closeBadges, interactionTexts, isDeleted, profileLink } = App.elements;
    const { markerButtons, checkBadge, noteEditor } = App.marking;

    // Icons of the history of an account, by event.
    const EVENT_ICONS = {
        requested: ICONS.pendingRequests,
        renamed: ICONS.renames,
        followers: {
            started: ICONS.newFollowers,
            restarted: ICONS.returnedFollowers,
            stopped: ICONS.lostFollowers,
            missing: ICONS.deactivated,
            reappeared: ICONS.returnedFollowers
        },
        following: {
            started: ICONS.newFollowing,
            restarted: ICONS.newFollowing,
            stopped: ICONS.stoppedFollowing,
            missing: ICONS.deactivated,
            reappeared: ICONS.returnedFollowers
        }
    };

    /**
     * When an event happened: the day, or the two snapshots it happened between.
     *
     * @param {HistoryEvent} event
     */
    function eventDate(event) {
        const label = (/** @type {Moment} */ item) => (item.date ? dayLabel(item) : App.i18n.date(new Date(item.time)));

        if (event.time !== undefined) {
            return label({ time: event.time });
        }

        const to = label(event.to);

        if (!event.from) {
            return t('history.by', { date: to });
        }

        const from = label(event.from);

        return from === to ? to : t('history.between', { from: from, to: to });
    }

    /** @param {HistoryEvent} event */
    function historyEvent(event) {
        const name = event.list ? event.list + '.' + event.type : event.type;
        const iconName = event.list ? EVENT_ICONS[event.list][event.type] : EVENT_ICONS[event.type];
        const $what = el('p', 'text-break mb-0', t('history.' + name, event.rename));
        const $when = el('p', 'd-flex flex-wrap align-items-center gap-2 text-body-secondary mb-0').append(el('span', '', eventDate(event)));

        if (event.rename && App.markers.decision(state.account, event.rename) !== 'confirmed') {
            $when.append(badge(t('history.toConfirm'), 'warn'));
        }

        if (event.reason === 'vanished') {
            $when.append(badge(t('badge.maybeVanished'), 'warn'));
        }

        return el('li', 'd-flex gap-3 mb-3').append(icon(iconName), el('div').append($what, $when));
    }

    /**
     * Everything the snapshots tell about an account, in a dialog: the list
     * below stays where it was. All the snapshots count, not only the compared ones.
     *
     * @type {HistoryModule['showHistory']}
     */
    function showHistory(clicked) {
        const snapshots = accountSnapshots();
        const last = loaded().latest;
        const history = App.analysis.accountHistory(snapshots, clicked, App.markers.rejectedKeys(state.account));
        // Markers are tied to the name in the row: after a rename to be confirmed they are still there.
        const hasMarker = App.markers.isActive(App.markers.get(state.account, clicked));
        const marked = hasMarker ? clicked : history.username;
        const marker = App.markers.get(state.account, marked) || { note: '' };
        const $dialog = el('dialog', 'history bg-body text-body border rounded-3 shadow p-0').attr('aria-labelledby', 'history-title');
        const $marks = el('div', 'd-flex flex-wrap align-items-center gap-1 mb-3').attr({ role: 'group', 'aria-label': t('markers.of', { username: marked }) });
        const fillMarks = () => $marks.empty().append(markerButtons(marked), checkBadge(marked));
        const status = (/** @type {FollowList} */ list) => badge(t('history.' + list + (last.lists[list].has(history.username) ? '.yes' : '.no')),
            last.lists[list].has(history.username) ? 'ok' : 'muted');

        const $saved = el('p', 'text-success-emphasis mt-2 mb-0').attr('role', 'status');
        const $note = noteEditor(marked, marker.note).on('submit', () => {
            // The notice is behind the dialog: it is repeated here.
            $dialog.one('markers', (event, message) => $saved.text(message));
        });

        fillMarks();
        // The buttons are drawn again after each change: the focus goes back to the same one.
        $marks.on('click', 'button', function () {
            const index = $(this).index();

            $saved.text('');
            $dialog.one('markers', () => {
                fillMarks();
                $marks.children().eq(index).trigger('focus');
            });
        });

        $dialog.append(
            el('div', 'd-flex align-items-start gap-2 border-bottom p-3').append(
                el('h2', 'h5 text-break flex-grow-1 my-1', '@' + history.username).attr('id', 'history-title'),
                button(t('action.close'), '', 'x-lg').on('click', () => $dialog[0].close())
            ),
            el('div', 'p-3').append(
                el('p', 'd-flex flex-wrap align-items-center gap-2 mb-3').append(
                    status('followers'),
                    status('following'),
                    closeBadges(history.username),
                    interactionTexts(history.username),
                    isDeleted(history.username)
                        ? badge(t('badge.deleted'), 'muted')
                        : profileLink(history.username, 'ms-sm-auto', icon('box-arrow-up-right'), ' ', document.createTextNode(t('history.instagram')))
                ),
                el('h3', 'h6', t('history.title')),
                history.events.length
                    ? el('ol', 'list-unstyled mb-0').append(history.events.map(historyEvent))
                    : el('p', '', t('history.empty')),
                el('p', 'text-body-secondary', t('history.basis', { count: snapshots.length }) + ' ' + t('history.help')),
                el('h3', 'h6', t('markers.title')),
                $marks,
                el('h3', 'h6', t('action.note')),
                $note,
                $saved
            )
        ).on('close', () => {
            $dialog.remove();
            // The row may have been drawn again, so the browser cannot give the focus back by itself.
            $('.username').filter((/** @type {number} */ index, /** @type {HTMLElement} */ element) => element.textContent === '@' + clicked).trigger('focus');
        }).appendTo(document.body);
        $dialog[0].showModal();
    }

    App.history = {
        showHistory: showHistory
    };
}(globalThis.App, jQuery));
