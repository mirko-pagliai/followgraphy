/**
 * The pages that are not just a list of accounts.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const number = App.i18n.number;
    const { state, accountSnapshots, loaded, compute, checkOf, matchesFilter } = App.page;
    const { ROW_CLASS, ICONS, dayLabel, el, withElements, fileName, icon, button, badge, heading, isDeleted } = App.elements;
    const { notify, reportFailure } = App.notices;
    const { go } = App.navigation;
    const { CHECK_TONES, confirmClearMarkers } = App.marking;
    const { renderList } = App.list;
    const { exportMarkers, confirmRemoveSnapshot, confirmRemoveSnapshots } = App.files;

    /** @type {PagesModule['renderWelcome']} */
    function renderWelcome($main) {
        // In a new tab, so that the steps stay in sight.
        const $guide = el('a', '', t('welcome.guide')).attr({ href: '#guide', target: '_blank', rel: 'noopener' });
        // Names of the entries, as Instagram writes them.
        const entry = (/** @type {string} */ name) => el('strong', '', t('welcome.' + name));
        /**
         * @param {string} iconName
         * @param {JQuery} $text
         */
        const item = (iconName, $text) => el('li', 'd-flex gap-2').append(icon(iconName), $text);
        const $steps = el('ol', 'mb-4').append(
            el('li', 'mb-2').append(
                t('welcome.step1'),
                el('ul', 'list-unstyled my-1').append(
                    item('check-circle-fill text-success', withElements('welcome.required', { followers: entry('followers') })),
                    item('plus-circle text-body-secondary', withElements('welcome.optional', {
                        likes: entry('likes'),
                        comments: entry('comments'),
                        stories: entry('stories'),
                        insights: entry('insights')
                    }))
                ),
                el('p', 'mb-0').append(withElements('welcome.how', { guide: $guide }), ' ', t('welcome.extra'))
            ),
            el('li', 'mb-2', t('welcome.step2')),
            el('li', 'mb-2').append(withElements('welcome.step3', { button: el('strong', '', t('action.openFiles')) }))
        );

        $main.append(el('section', 'welcome mx-auto my-4').append(
            el('p', 'lead mb-4', t('app.about', { name: App.name })),
            el('h2', 'h3 mb-3', t('welcome.title')),
            $steps,
            button(t('action.openFiles'), 'btn btn-primary', 'file-earmark-zip').on('click', () => $('#files-input').trigger('click')),
            el('p', 'text-body-secondary mt-3').append(withElements('welcome.privacy', { local: el('strong', '', t('welcome.local')) }))
        ));
    }

    /** @type {PagesModule['renderOverview']} */
    function renderOverview($main) {
        const data = loaded();
        const base = data.base;
        const mutualCount = (/** @type {Snapshot} */ snapshot) => App.analysis.describe(snapshot).mutuals.length;
        const mutuals = data.lists.mutuals.length;
        const followers = data.current.lists.followers.size;
        const following = data.current.lists.following.size;
        const $cards = el('div', 'totals row row-cols-1 row-cols-sm-3 g-3 mb-4');
        /**
         * @param {string} iconName
         * @param {string} title
         * @param {number} value
         * @param {number | null} before
         */
        const addTotal = (iconName, title, value, before) => {
            const $value = el('p', 'fs-2 fw-semibold lh-sm mb-0', number(value));

            if (before !== null) {
                const delta = value - before;
                $value.append(el('span', 'fs-6 fw-normal text-body-secondary ms-2', delta === 0 ? t('overview.unchanged') : (delta > 0 ? '+' : '−') + number(Math.abs(delta))));
            }

            el('div', 'col').append(
                el('div', 'card card-body h-100').append(el('p', 'text-body-secondary mb-0', title).prepend(icon(iconName), ' '), $value)
            ).appendTo($cards);
        };

        addTotal(ICONS.followers, t('overview.followers'), followers, base ? base.lists.followers.size : null);
        addTotal(ICONS.following, t('overview.following'), following, base ? base.lists.following.size : null);
        addTotal(ICONS.mutuals, t('mutuals.title'), mutuals, base ? mutualCount(base) : null);

        $main.append(heading(null, '@' + state.account, base
            ? t('overview.compared', { date: dayLabel(data.current), base: dayLabel(base) })
            : t('overview.single', { date: dayLabel(data.current) })), $cards);

        const $alerts = el('div', 'list-group');
        /**
         * @param {string} text
         * @param {View} view
         * @param {boolean} isWarning
         * @param {Filter} [filter]
         */
        const addAlert = (text, view, isWarning, filter) => {
            const className = 'list-group-item list-group-item-action' + (isWarning ? ' list-group-item-warning' : '');

            button(text, className, isWarning ? 'exclamation-triangle' : ICONS[view]).on('click', () => {
                go(view);

                if (filter) {
                    state.filter = filter;
                    App.layout.render();
                }
            }).appendTo($alerts);
        };

        if (base) {
            const lost = data.lists.lostFollowers || [];
            const kept = lost.filter((row) => matchesFilter(row.username, 'whitelist'));

            if (kept.length) {
                addAlert(t('alert.whitelistLost', { count: kept.length }), 'lostFollowers', true, 'whitelist');
            }

            if (lost.length) {
                addAlert(t('alert.lost', { count: lost.length }), 'lostFollowers', false);
            }
        }

        const todo = data.lists.notFollowingBack.filter((row) => matchesFilter(row.username, 'todo')).length;
        const checks = App.markers.active(state.account)
            .filter((item) => item.status === 'unfollow')
            .map((item) => checkOf(item.username, item));
        const pending = checks.filter((item) => CHECK_TONES[item] === 'warn').length;
        const done = checks.filter((item) => CHECK_TONES[item] === 'ok').length;
        const undecided = data.renamedFrom.size;

        if (todo) {
            addAlert(t('alert.todo', { count: todo }), 'notFollowingBack', false);
        }

        if (pending) {
            addAlert(t('alert.pending', { count: pending }), 'markers', true, 'unfollow');
        }

        if (done) {
            addAlert(t('alert.done', { count: done }), 'markers', false, 'unfollow');
        }

        if (undecided) {
            addAlert(t('alert.renames', { count: undecided }), 'renames', false);
        }

        const unsaved = App.markers.changedSince(state.lastExport);

        if (unsaved) {
            addAlert(t('alert.unsaved', { count: unsaved }), 'markers', false);
        }

        if ($alerts.children().length) {
            $main.append(el('h3', 'h5', t('overview.alerts')), $alerts);
        }
    }

    /** @type {PagesModule['renderMarkers']} */
    function renderMarkers($main) {
        const rows = App.markers.active(state.account).map((item) => ({
            username: item.username,
            timestamp: Math.round((item.markedAt || item.updatedAt) / 1000)
        }));

        const unsaved = App.markers.changedSince(state.lastExport);
        const $actions = el('div', 'd-flex flex-wrap gap-2 mb-3').append(
            button(
                t('action.exportMarkers') + (unsaved ? ' (' + number(unsaved) + ')' : ''),
                'btn ' + (unsaved ? 'btn-primary' : 'btn-outline-secondary'),
                'filetype-json'
            ).attr('title', unsaved ? t('markers.unsaved', { count: unsaved }) : t('markers.saved'))
                .on('click', () => exportMarkers().catch(reportFailure))
        );

        if (rows.length) {
            $actions.append(button(t('clear.button'), 'btn btn-outline-danger', 'trash').on('click', confirmClearMarkers));
        }

        renderList($main, rows);
        $actions.insertAfter($main.find('h2').first().parent());
    }

    /** @type {PagesModule['renderRenames']} */
    function renderRenames($main) {
        const renames = loaded().renames;
        const $list = el('ul', 'list-group');
        /**
         * @param {Rename} item
         * @param {RenameDecision} decision
         * @param {string} message
         */
        const decide = (item, decision, message) => () => {
            App.markers.decideRename(state.account, item, decision).then(() => {
                compute();
                App.layout.render();
                notify('success', message);
            }).catch(reportFailure);
        };

        renames.forEach((item) => {
            const decision = App.markers.decision(state.account, item);
            const $actions = el('div', 'd-flex flex-wrap align-items-center gap-2');

            if (decision) {
                $actions.append(
                    badge(t('renames.' + decision), decision === 'confirmed' ? 'ok' : 'muted'),
                    button(t('renames.reset'), '', 'arrow-counterclockwise').on('click', decide(item, '', t('renames.resetDone')))
                );
            } else {
                $actions.append(
                    button(t('renames.confirm'), 'btn btn-primary', 'check-lg').on('click', decide(item, 'confirmed', t('renames.confirmDone'))),
                    button(t('renames.reject'), '', 'x-lg').on('click', decide(item, 'rejected', t('renames.rejectDone')))
                );
            }

            $list.append(el('li', ROW_CLASS).append(
                el('div', 'flex-grow-1').append(
                    el('p', 'fw-semibold text-break mb-0', '@' + item.from + ' → @' + item.to),
                    el('p', 'd-flex flex-wrap align-items-center gap-2 text-body-secondary mb-0').append(
                        el('span', '', t('renames.seen', { date: dayLabel(item.snapshot) })),
                        isDeleted(item.to) ? badge(t('badge.deleted'), 'muted') : $()
                    )
                ),
                $actions
            ));
        });

        $main.append(
            heading('renames', t('renames.title'), t('renames.help')),
            renames.length ? $list : el('p', 'border rounded text-center text-body-secondary p-4', t('renames.empty'))
        );
    }

    /** @type {PagesModule['renderSnapshots']} */
    function renderSnapshots($main) {
        const $body = el('tbody');
        const $head = el('tr');

        [t('snapshots.date'), t('overview.followers'), t('overview.following'), t('snapshots.file'), ''].forEach((title) => el('th', '', title).attr('scope', 'col').appendTo($head));

        accountSnapshots().reverse().forEach((item) => {
            el('tr').append(
                el('td', '', dayLabel(item)),
                el('td', '', number(item.lists.followers.size)),
                el('td', '', number(item.lists.following.size)),
                el('td', 'file text-body-secondary text-break').append(fileName(item.fileName)),
                el('td').append(button(t('action.remove'), 'btn btn-outline-danger', 'trash').attr('aria-label', t('snapshots.remove', { date: dayLabel(item) }))
                    .on('click', () => confirmRemoveSnapshot(item)))
            ).appendTo($body);
        });

        $main.append(
            heading('snapshots', t('snapshots.title'), t('snapshots.help')),
            el('div', 'mb-3').append(button(t('removeAll.button'), 'btn btn-outline-danger', 'trash').on('click', confirmRemoveSnapshots)),
            el('div', 'table-responsive').append(el('table', 'table table-hover align-middle').append(el('thead').append($head), $body))
        );
    }

    /**
     * The guide is the only content inserted as HTML: it comes from docs/, not from the user.
     *
     * @type {PagesModule['renderGuide']}
     */
    function renderGuide($main) {
        const language = App.i18n.language();
        const code = language in App.guide ? language : 'en';

        $main.append(el('article', 'guide').append(
            heading('guide', t('guide.title')),
            el('div').attr('lang', code).html(App.guide[code])
        ));
    }

    App.pages = {
        renderWelcome: renderWelcome,
        renderOverview: renderOverview,
        renderMarkers: renderMarkers,
        renderRenames: renderRenames,
        renderSnapshots: renderSnapshots,
        renderGuide: renderGuide
    };
}(globalThis.App, jQuery));
