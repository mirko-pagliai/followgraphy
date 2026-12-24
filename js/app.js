/**
 * User interface. Everything read from files is inserted as text, never as HTML.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const PAGE_SIZE = 100;
    const AUTO = 'auto';
    const DAY_MS = 24 * 60 * 60 * 1000;
    const ROW_CLASS = 'account list-group-item d-flex flex-wrap align-items-center gap-2';
    const MAX_JSON_BYTES = 20 * 1024 * 1024;

    /** @type {MarkerStatus[]} */
    const STATUSES = ['whitelist', 'unfollow', 'later', 'deactivated'];

    /** @type {SortOrder[]} */
    const SORT_ORDERS = ['oldest', 'newest', 'name'];

    /** @type {Filter[]} */
    const FILTERS = ['all', 'todo', ...STATUSES];

    // Bootstrap color of the buttons of each marker, also used by the filters.
    /** @type {Record<string, string>} */
    const COLORS = {
        whitelist: 'success',
        unfollow: 'danger',
        later: 'warning',
        deactivated: 'secondary',
        note: 'info'
    };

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

    // Lists by section. Titles and descriptions are in the language files.
    /** @type {{ situation: SituationList[], changes: ChangesList[] }} */
    const SECTIONS = {
        situation: ['notFollowingBack', 'fans', 'mutuals', 'pendingRequests'],
        changes: ['lostFollowers', 'newFollowers', 'returnedFollowers', 'stoppedFollowing', 'newFollowing']
    };
    const TONES = {
        muted: 'bg-body-secondary text-body-secondary',
        warn: 'bg-warning-subtle text-warning-emphasis',
        ok: 'bg-success-subtle text-success-emphasis'
    };

    // Bootstrap Icons names. Icons are decorative: a text is always there too.
    const ICONS = {
        overview: 'instagram',
        notFollowingBack: 'person-x',
        fans: 'person-heart',
        mutuals: 'arrow-left-right',
        pendingRequests: 'hourglass-split',
        lostFollowers: 'person-dash',
        newFollowers: 'person-plus',
        returnedFollowers: 'arrow-counterclockwise',
        stoppedFollowing: 'eye-slash',
        newFollowing: 'eye',
        markers: 'bookmark',
        renames: 'pencil-square',
        snapshots: 'camera',
        whitelist: 'shield-check',
        unfollow: 'box-arrow-right',
        later: 'clock',
        deactivated: 'slash-circle',
        all: 'collection',
        todo: 'bookmark-dash',
        followers: 'people',
        following: 'eye'
    };
    // Only for the most common outcomes of the check on "to unfollow" markers.
    /** @type {Partial<Record<UnfollowCheck, string>>} */
    const CHECK_ICONS = {
        waiting: 'hourglass-split',
        unfollowed: 'check-circle'
    };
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
    /** @type {View[]} */
    const LIST_VIEWS = [...SECTIONS.situation, ...SECTIONS.changes];
    /** @type {View[]} */
    const VIEWS = ['overview', ...LIST_VIEWS, 'markers', 'renames', 'snapshots'];

    /** @type {PageState} */
    const state = {
        snapshots: [],
        account: '',
        currentId: null,
        baseId: null,
        view: 'overview',
        filter: 'all',
        search: '',
        sort: 'oldest',
        minDays: 0,
        limit: PAGE_SIZE,
        lastExport: 0,
        language: AUTO,
        persistent: true,
        openNote: null,
        selected: new Set(),
        data: null
    };

    const number = App.i18n.number;
    // Snapshots saved by the first versions have no format: they were all JSON.
    const formatOf = (/** @type {Snapshot} */ snapshot) => snapshot.format || 'json';
    const dayLabel = (/** @type {Snapshot} */ snapshot) => App.i18n.date(new Date(snapshot.date + 'T12:00:00'));

    /**
     * Creates an element whose content is always plain text.
     *
     * @template {keyof HTMLElementTagNameMap} Tag
     * @param {Tag} tag
     * @param {string} [className]
     * @param {string} [text]
     * @returns {JQuery<HTMLElementTagNameMap[Tag]>}
     */
    function el(tag, className, text) {
        /** @type {JQuery<any>} */
        const $element = $(document.createElement(tag));

        if (className) {
            $element.addClass(className);
        }

        return text === undefined ? $element : $element.text(text);
    }

    /** @param {string} name */
    function icon(name) {
        return el('i', 'bi bi-' + name).attr('aria-hidden', 'true');
    }

    /**
     * @param {string} text
     * @param {string} [className]
     * @param {string} [iconName]
     */
    function button(text, className, iconName) {
        const $button = el('button', className || 'btn btn-outline-secondary').attr('type', 'button');

        if (iconName) {
            $button.append(icon(iconName), ' ');
        }

        return $button.append(document.createTextNode(text));
    }

    /**
     * Outlined in its color when active, otherwise only text and icon until hovered.
     *
     * @param {string} name
     * @param {boolean} active
     */
    function toggleClass(name, active) {
        return 'btn marker btn-outline-' + (COLORS[name] || 'secondary') + (active ? '' : ' btn-plain');
    }

    /**
     * @param {string} text
     * @param {Tone} tone
     * @param {string} [iconName]
     */
    function badge(text, tone, iconName) {
        const $badge = el('span', 'badge fw-normal ' + TONES[tone], text);

        return iconName ? $badge.prepend(icon(iconName), ' ') : $badge;
    }

    // --- Data -------------------------------------------------------------

    function accountSnapshots() {
        return state.snapshots.filter((item) => item.account === state.account);
    }

    function latest() {
        const list = accountSnapshots();

        return list[list.length - 1] || null;
    }

    /** @param {string | null} id */
    function find(id) {
        return state.snapshots.find((item) => item.id === id) || null;
    }

    /** Picks a valid account, snapshot and comparison after any change. */
    function normalizeSelection() {
        state.snapshots.sort((a, b) => a.time - b.time);

        if (!state.snapshots.some((item) => item.account === state.account)) {
            const last = state.snapshots[state.snapshots.length - 1];
            state.account = last ? last.account : '';
        }

        const list = accountSnapshots();

        if (!list.some((item) => item.id === state.currentId)) {
            state.currentId = list.length ? list[list.length - 1].id : null;
        }

        const index = list.findIndex((item) => item.id === state.currentId);
        const baseIndex = list.findIndex((item) => item.id === state.baseId);

        if (baseIndex < 0 || baseIndex >= index) {
            state.baseId = index > 0 ? list[index - 1].id : null;
        }
    }

    /** Renames found between each snapshot and the following one. */
    function allRenames() {
        const list = accountSnapshots();
        /** @type {Map<string, Rename & { snapshot: Snapshot }>} */
        const found = new Map();

        list.slice(1).forEach((snapshot, index) => {
            App.analysis.detectRenames(list[index], snapshot).forEach((item) => {
                found.set(App.analysis.renameKey(item.from, item.to), Object.assign({ snapshot: snapshot }, item));
            });
        });

        return [...found.values()].reverse();
    }

    /**
     * The data of the open page. All the pages need it, except the welcome one,
     * which is there exactly when this is missing.
     */
    function loaded() {
        if (!state.data) {
            throw new Error('No snapshot is open');
        }

        return state.data;
    }

    function compute() {
        normalizeSelection();
        const current = find(state.currentId);
        const base = find(state.baseId);

        if (!current) {
            state.data = null;

            return;
        }

        const renames = allRenames();

        state.data = {
            current: current,
            base: base,
            latest: latest() || current,
            renames: renames,
            renamedFrom: new Set(renames
                .filter((item) => App.markers.decision(state.account, item) === '')
                .map((item) => item.from)),
            lists: Object.assign(
                App.analysis.describe(current),
                base ? App.analysis.compare(base, current, App.markers.rejectedKeys(state.account)) : {}
            )
        };
    }

    /**
     * @param {string} username
     * @param {Marker} marker
     */
    function checkOf(username, marker) {
        return App.analysis.checkUnfollow(username, marker, loaded().latest, loaded().renamedFrom);
    }

    /** @param {Row} row */
    function isOldEnough(row) {
        return state.view !== 'notFollowingBack' || !row.timestamp
            || App.analysis.momentOf(loaded().current) - row.timestamp * 1000 >= state.minDays * DAY_MS;
    }

    /**
     * @param {string} username
     * @param {Filter} filter
     */
    function matchesFilter(username, filter) {
        const marker = App.markers.get(state.account, username);
        const status = marker ? marker.status : '';

        return filter === 'all' || (filter === 'todo' ? status === '' : status === filter);
    }

    /** @param {Row[]} rows */
    function sortRows(rows) {
        const byName = (/** @type {Row} */ a, /** @type {Row} */ b) => a.username.localeCompare(b.username);
        // Accounts without a date go last, in both orders.
        /** @type {Record<SortOrder, (a: Row, b: Row) => number>} */
        const orders = {
            newest: (a, b) => b.timestamp - a.timestamp || byName(a, b),
            oldest: (a, b) => (a.timestamp || Infinity) - (b.timestamp || Infinity) || byName(a, b),
            name: byName
        };

        return rows.slice().sort(orders[state.sort]);
    }

    // --- Notices ----------------------------------------------------------

    /**
     * @param {string | string[]} lines
     * @param {() => void} [undo]
     */
    function notify(lines, undo) {
        const $notice = $('#notice').empty().prop('hidden', false);
        const $text = el('div', 'notice-text flex-grow-1 text-break').appendTo($notice);

        [lines].flat().forEach((line) => el('p', 'mb-0', line).appendTo($text));

        if (undo) {
            button(t('action.undo'), 'btn btn-outline-secondary text-nowrap', 'arrow-counterclockwise').on('click', undo).appendTo($notice);
        }

        button(t('action.close'), 'btn btn-outline-secondary text-nowrap', 'x-lg').on('click', () => $notice.prop('hidden', true)).appendTo($notice);
    }

    /** @param {unknown} error */
    function reportFailure(error) {
        window.console.error(error);
        notify(t('notice.failure', { message: error instanceof Error && error.message ? error.message : '?' }));
    }

    // --- Actions ----------------------------------------------------------

    /**
     * The view named in the address (`index.html#markers`), or the overview.
     *
     * @returns {View}
     */
    function viewInAddress() {
        const name = window.location.hash.slice(1);

        return VIEWS.find((view) => view === name) || 'overview';
    }

    /** @param {View} view */
    function setView(view) {
        state.view = view;
        state.filter = view === 'notFollowingBack' ? 'todo' : 'all';
        state.search = '';
        state.limit = PAGE_SIZE;
        state.openNote = null;
        state.selected.clear();
    }

    /**
     * On small screens the menu is closed until asked for. On the others it is always there.
     *
     * @param {boolean} isOpen
     */
    function toggleMenu(isOpen) {
        $('#menu').toggleClass('d-none', !isOpen);
        $('#menu-toggle').attr('aria-expanded', String(isOpen));
    }

    function focusMain() {
        $('#main')[0].focus({ preventScroll: true });
    }

    /**
     * Opens a view and adds it to the browser history.
     *
     * @param {View} view
     */
    function go(view) {
        if (viewInAddress() !== view) {
            window.location.hash = view;
        }

        setView(view);
        toggleMenu(false);
        render();
        window.scrollTo(0, 0);
        focusMain();
    }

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
        render();
        $('dialog').trigger('markers', [message]);
        notify(message, () => {
            App.markers.restore(account, username, known).then(() => {
                compute();
                render();
                notify(t('notice.undone', { username: username }));
            }).catch(reportFailure);
        });
    }

    /**
     * Gives a marker to all the selected accounts, or removes it when `status` is empty.
     * Undo puts back what each of them had, and the selection too.
     *
     * @param {Marker['status']} status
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
        render();
        // The pressed button is gone with the selection.
        focusMain();
        notify(lines, () => {
            App.markers.restoreAll(previous).then(() => {
                if (state.account === account && state.view === view && !state.selected.size) {
                    state.selected = new Set(usernames);
                }

                compute();
                render();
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
                render();
                notify(t('clear.undone', { account: account }));
            }).catch(reportFailure);
        });
    }

    /**
     * Asks before removing all markers. The native dialog keeps the focus inside
     * and closes with Esc. The harmless button has the focus, so Enter alone removes nothing.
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
     * @param {File} file
     * @param {ImportResult} result
     * @returns {Promise<boolean>}
     */
    async function importMarkers(file, result) {
        const content = App.markers.parse(await file.text());

        if (!content) {
            return false;
        }

        result.markers += await App.markers.importFile(content);
        result.markerFiles += 1;

        if (content.exportedAt > state.lastExport) {
            state.lastExport = content.exportedAt;
            await App.storage.putAll('settings', [{ name: 'lastExport', value: state.lastExport }]);
        }

        return true;
    }

    /**
     * Reads zips and markers files. From a folder, files that clearly belong to
     * something else are skipped; files picked one by one are always tried.
     *
     * @param {File[]} files
     * @param {boolean} fromFolder
     */
    async function importFiles(files, fromFolder) {
        /** @type {ImportResult} */
        const result = { added: [], known: 0, markers: 0, markerFiles: 0, ignored: 0, problems: [] };

        notify(t('notice.reading'));

        for (const file of files) {
            const isZip = /\.zip$/i.test(file.name);

            if (isZip && fromFolder && !/^instagram-/i.test(file.name)) {
                result.ignored += 1;
                continue;
            }

            try {
                if (isZip) {
                    const snapshot = await App.parser.parseZip(file);

                    if (find(snapshot.id)) {
                        result.known += 1;
                    } else {
                        await App.storage.putAll('snapshots', [snapshot]);
                        state.snapshots.push(snapshot);
                        result.added.push(snapshot);

                        if (snapshot.skipped) {
                            result.problems.push(t('import.skipped', { file: file.name, count: snapshot.skipped }));
                        }
                    }
                } else if (/\.json$/i.test(file.name) && file.size <= MAX_JSON_BYTES) {
                    if (!await importMarkers(file, result) && !fromFolder) {
                        result.problems.push(t('import.notMarkers', { file: file.name }));
                    }
                } else if (!fromFolder) {
                    result.problems.push(t('import.notSupported', { file: file.name }));
                }
            } catch (error) {
                window.console.error(error);
                result.problems.push(error instanceof App.parser.ImportError
                    ? t(error.code, { file: file.name, ...error.params })
                    : t('error.generic', { file: file.name }));
            }
        }

        if (result.added.length) {
            const newest = result.added.reduce((a, b) => (b.time > a.time ? b : a));
            state.account = newest.account;
            state.currentId = null;
            state.baseId = null;
            setView('overview');
        }

        compute();
        render();
        notify(importSummary(result));
    }

    /** @param {ImportResult} result */
    function importSummary(result) {
        const lines = [];

        if (result.added.length) {
            lines.push(t('import.added', { count: result.added.length }));
        }

        if (result.known) {
            lines.push(t('import.known', { count: result.known }));
        }

        if (result.markerFiles) {
            lines.push(result.markers
                ? t('import.markers', { count: result.markers })
                : t('import.markersKnown'));
        }

        if (result.ignored) {
            lines.push(t('import.ignored', { count: result.ignored }));
        }

        lines.push(...result.problems);

        return lines.length ? lines : [t('import.nothing')];
    }

    async function exportMarkers() {
        const now = new Date();
        const stamp = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
            .map((part) => String(part).padStart(2, '0')).join('-');
        const url = URL.createObjectURL(new Blob([App.markers.serialize()], { type: 'application/json' }));
        const link = document.createElement('a');

        link.href = url;
        link.download = App.slug + '-markers-' + stamp + '.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);

        state.lastExport = now.getTime();
        await App.storage.putAll('settings', [{ name: 'lastExport', value: state.lastExport }]);
        render();
        notify(t('notice.exported'));
    }

    /** @param {Snapshot} snapshot */
    async function removeSnapshot(snapshot) {
        if (!window.confirm(t('snapshots.confirmRemove', { date: dayLabel(snapshot) }))) {
            return;
        }

        await App.storage.remove('snapshots', snapshot.id);
        state.snapshots = state.snapshots.filter((item) => item.id !== snapshot.id);
        compute();
        render();
        notify(t('snapshots.removed', { date: dayLabel(snapshot) }));
    }

    // --- Rendering --------------------------------------------------------

    /** Account and snapshots to look at, above the lists they change. */
    function renderSelectors() {
        const accounts = [...new Set(state.snapshots.map((item) => item.account))].sort();
        const list = accountSnapshots();
        const index = list.findIndex((item) => item.id === state.currentId);
        const days = list.map((item) => item.date);
        const label = (/** @type {Snapshot} */ item) => dayLabel(item) + (days.filter((day) => day === item.date).length > 1
            ? ' (' + (list.filter((other) => other.date === item.date).indexOf(item) + 1) + ')'
            : '');
        /** @type {(item: Snapshot) => [string, string]} */
        const option = (item) => [item.id, label(item) + ' (' + formatOf(item) + ')'];
        /**
         * @param {JQuery} $select
         * @param {[string, string][]} items
         * @param {string | null} selected
         */
        const fill = ($select, items, selected) => {
            $select.empty();
            items.forEach((item) => el('option', '', item[1]).val(item[0]).appendTo($select));
            $select.val(selected || '');
        };

        $('#sidebar').prop('hidden', !state.data);
        $('#account-field').prop('hidden', accounts.length < 2);
        fill($('#account'), accounts.map((name) => [name, '@' + name]), state.account);
        fill($('#current'), list.map(option).reverse(), state.currentId);
        fill($('#base'), index > 0
            ? list.slice(0, index).map(option).reverse()
            : [['', t('header.noBase')]], state.baseId);
        $('#base').prop('disabled', index < 1);
    }

    function renderNav() {
        const $nav = $('#nav').empty();
        const data = state.data;

        if (!data) {
            return;
        }

        /**
         * @param {JQuery} $list
         * @param {View} view
         * @param {string} title
         * @param {number} [count]
         */
        const addItem = ($list, view, title, count) => {
            const $button = button(title, 'nav-link' + (state.view === view ? ' active' : ''), ICONS[view]);

            if (count !== undefined) {
                $button.append(el('span', 'count', number(count)));
            }

            if (state.view === view) {
                $button.attr('aria-current', 'page');
            }

            $button.on('click', () => go(view)).appendTo(el('li', 'nav-item').appendTo($list));
        };
        const addGroup = (/** @type {string} */ title) => {
            if (title) {
                el('h2', 'h6 text-body-secondary mt-3 mb-1 px-3', title).appendTo($nav);
            }

            return el('ul', 'nav nav-pills flex-column').appendTo($nav);
        };

        addItem(addGroup(''), 'overview', t('overview.title'));

        Object.entries(SECTIONS).forEach(([section, views]) => {
            if (section === 'changes' && !data.base) {
                return;
            }

            const $list = addGroup(t('section.' + section));

            views.forEach((view) => addItem($list, view, t(view + '.title'), (data.lists[view] || []).length));
        });

        const $manage = addGroup(t('section.manage'));
        addItem($manage, 'markers', t('markers.title'), App.markers.active(state.account).length);
        addItem($manage, 'renames', t('renames.title'), data.renames.length);
        addItem($manage, 'snapshots', t('snapshots.title'), accountSnapshots().length);
    }

    /**
     * Title of a page, with the same icon it has in the menu. No icon without a view.
     *
     * @param {View | null} view
     * @param {string} title
     * @param {string} [help]
     */
    function heading(view, title, help) {
        const $title = el('h2', 'h3 mb-1 text-break', title);
        const $head = el('div', 'mb-3').append($title);

        if (view) {
            $title.prepend(icon(ICONS[view]), ' ');
        }

        if (help) {
            $head.append(el('p', 'help text-body-secondary mb-0', help));
        }

        return $head;
    }

    /** @param {JQuery} $main */
    function renderWelcome($main) {
        const $steps = el('ol', 'mb-4');

        ['welcome.step1', 'welcome.step2', 'welcome.step3', 'welcome.step4'].forEach((key) => el('li', 'mb-2', t(key)).appendTo($steps));

        $main.append(el('section', 'welcome mx-auto my-4').append(
            el('h2', 'h3 mb-3', t('welcome.title')),
            $steps,
            button(t('action.loadFolder'), 'btn btn-primary', 'folder2-open').on('click', () => $('#folder-input').trigger('click')),
            el('p', 'text-body-secondary mt-3', t('welcome.privacy'))
        ));
    }

    /** @param {JQuery} $main */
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
                    render();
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

    const isDeleted = (/** @type {string} */ username) => username.startsWith(App.analysis.DELETED_PREFIX);

    /**
     * `content` is what is shown: an icon, a text or both.
     *
     * @param {string} username
     * @param {string} className
     * @param {...(JQuery | Text | string)} content
     */
    function profileLink(username, className, ...content) {
        return el('a', className).attr({
            href: 'https://www.instagram.com/' + encodeURIComponent(username) + '/',
            target: '_blank',
            rel: 'noopener noreferrer'
        }).append(...content);
    }

    /**
     * One button for each marker: the active one, pressed again, is removed.
     *
     * @param {string} username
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

    /** @param {string} username */
    function checkBadge(username) {
        const marker = App.markers.get(state.account, username);

        if (!marker || marker.status !== 'unfollow') {
            return $();
        }

        const check = checkOf(username, marker);

        return badge(t('check.' + check), CHECK_TONES[check], CHECK_ICONS[check]);
    }

    /**
     * @param {string} username
     * @param {string} note
     */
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

    /** @param {Row} row */
    function renderRow(row) {
        const marker = App.markers.get(state.account, row.username) || { status: '', note: '' };
        const $info = el('div', 'who');
        const $meta = el('p', 'd-flex flex-wrap align-items-center gap-2 text-body-secondary mb-0');
        const $actions = el('div', 'marks d-flex flex-wrap gap-1').attr({ role: 'group', 'aria-label': t('markers.of', { username: row.username }) });

        const $name = el('p', 'd-flex align-items-center gap-2 mb-0').append(
            el('button', 'username btn btn-link border-0 p-0 fw-semibold text-start text-break link-body-emphasis text-decoration-none', '@' + row.username)
                .attr({ type: 'button', title: t('history.open'), 'aria-haspopup': 'dialog' })
                .on('click', () => showHistory(row.username))
        ).appendTo($info);

        if (isDeleted(row.username)) {
            $meta.append(badge(t('badge.deleted'), 'muted'));
        } else {
            const label = t('history.profile', { username: row.username });

            $name.append(profileLink(row.username, 'link-secondary', icon('box-arrow-up-right')).attr({ 'aria-label': label, title: label }));
        }

        if (row.timestamp) {
            $meta.append(el('span', '', t(state.view + '.date', { date: App.i18n.date(new Date(row.timestamp * 1000)) })));
        }

        if (row.reason) {
            $meta.append(badge(t('gone.' + row.reason), row.reason === 'vanished' ? 'warn' : 'muted'));
        }

        if (row.vanished) {
            $meta.append(badge(t('badge.maybeVanished'), 'warn'));
        }

        $meta.append(checkBadge(row.username));
        $info.append($meta);

        if (marker.note && state.openNote !== row.username) {
            $info.append(el('p', 'note text-break mb-0', marker.note));
        }

        $actions.append(markerButtons(row.username));

        const hasNote = Boolean(marker.note);
        const $note = button(t('action.note'), toggleClass('note', hasNote), hasNote ? 'chat-left-text-fill' : 'chat-left-text');

        // It opens the editor, so it is not a pressed button: the state is told in words.
        if (hasNote) {
            $note.attr('title', t('note.edit')).append(el('span', 'visually-hidden', ' (' + t('note.present') + ')'));
        }

        $note.attr('aria-expanded', String(state.openNote === row.username)).on('click', () => {
            state.openNote = state.openNote === row.username ? null : row.username;
            render();
            $('.note-form input').trigger('focus');
        }).appendTo($actions);

        const $select = el('input', 'form-check-input m-0').attr({ type: 'checkbox', 'aria-label': t('bulk.select', { username: row.username }) })
            .prop('checked', state.selected.has(row.username))
            .on('change', function () {
                state.selected[this.checked ? 'add' : 'delete'](row.username);
                $('#main').trigger('selection');
            });
        // The label makes the area to press larger than the box.
        const $row = el('li', ROW_CLASS).append(el('label', 'd-flex p-1').append($select), $info, $actions);

        return state.openNote === row.username ? $row.append(noteEditor(row.username, marker.note)) : $row;
    }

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
     * @param {string} clicked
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

    /** @param {Row} row */
    function matchesSearch(row) {
        return row.username.toLowerCase().includes(state.search.trim().replace(/^@/, '').toLowerCase());
    }

    /**
     * Selects or deselects all the given rows, also those not shown yet.
     *
     * @param {Row[]} rows
     */
    function selectAll(rows) {
        const hidden = Math.max(0, rows.length - state.limit);
        const $input = el('input', 'form-check-input').attr({ type: 'checkbox', id: 'select-all' })
            .data('usernames', rows.map((row) => row.username)).on('change', function () {
                rows.forEach((row) => state.selected[this.checked ? 'add' : 'delete'](row.username));
                $('.account .form-check-input').prop('checked', this.checked);
                $('#main').trigger('selection');
            });

        return el('div', 'form-check mb-2').append(
            $input,
            el('label', 'form-check-label', t('bulk.selectAll', { shown: rows.length })).attr('for', 'select-all'),
            hidden ? el('span', 'text-body-secondary', ' ' + t('bulk.notShown', { count: hidden })) : $()
        );
    }

    /** What to do with the selected accounts. It stays in sight while scrolling. */
    function selectionBar() {
        const $count = el('p', 'fw-semibold mb-0 me-auto').attr('role', 'status');
        const $marks = el('div', 'd-flex flex-wrap gap-1').attr({ role: 'group', 'aria-label': t('bulk.actions') });
        const $bar = el('div', 'selection sticky-bottom d-flex flex-wrap align-items-center gap-2 bg-body border rounded shadow p-3 mt-3').append($count, $marks);
        const apply = (/** @type {Marker['status']} */ status) => () => markSelected(status).catch(reportFailure);

        const refresh = () => {
            const statuses = [...state.selected].map((username) => (App.markers.get(state.account, username) || { status: '' }).status);
            const shown = $('.account .form-check-input:checked').length;
            const outside = statuses.length - shown;
            const $selectAll = $('#select-all');
            /** @type {string[]} */
            const matching = $selectAll.length ? $selectAll.data('usernames') : [];
            const ticked = matching.filter((username) => state.selected.has(username)).length;

            $selectAll.prop({ checked: ticked > 0 && ticked === matching.length, indeterminate: ticked > 0 && ticked < matching.length });
            $bar.prop('hidden', !statuses.length);
            $count.text(t('bulk.selected', { count: statuses.length }) + (outside ? ' ' + t('bulk.outside', { count: outside }) : ''));
            $marks.empty();

            // As in the rows: the marker they all have is outlined and, pressed again, is removed.
            STATUSES.forEach((status) => {
                const active = statuses.length > 0 && statuses.every((item) => item === status);

                button(t('status.' + status), toggleClass(status, active), ICONS[status])
                    .attr('aria-pressed', String(active)).on('click', apply(active ? '' : status)).appendTo($marks);
            });
            button(t('bulk.unmark'), 'btn marker btn-outline-secondary btn-plain', 'bookmark-x')
                .prop('disabled', !statuses.some(Boolean)).on('click', apply('')).appendTo($marks);
            button(t('bulk.deselect'), 'btn marker btn-outline-secondary btn-plain', 'x-lg').on('click', () => {
                state.selected.clear();
                $('.account .form-check-input').prop('checked', false);
                refresh();
                $('#select-all').trigger('focus');
            }).appendTo($marks);
        };

        $('#main').off('selection').on('selection', refresh);

        return $bar;
    }

    /**
     * Fills only the rows, so that typing in the fields above keeps the focus.
     * `showRecent` removes the limit on the days, which hides accounts without a visible filter.
     *
     * @param {JQuery} $container
     * @param {Row[]} allRows
     * @param {() => void} showRecent
     */
    function renderRows($container, allRows, showRecent) {
        const found = allRows.filter((row) => matchesSearch(row) && matchesFilter(row.username, state.filter));
        const rows = sortRows(found.filter(isOldEnough));
        const recent = found.length - rows.length;
        const count = rows.length === allRows.length
            ? t('list.count', { count: rows.length })
            : t('list.countOf', { count: allRows.length, shown: rows.length });
        const $count = el('p', 'result-count d-flex flex-wrap align-items-center column-gap-2 text-body-secondary mb-2').append(el('span', '', count));

        if (recent) {
            $count.append(
                el('span', '', t('list.recent', { count: recent, days: t('list.days', { count: state.minDays }) })),
                button(t('list.showRecent'), 'btn btn-link p-0').on('click', showRecent)
            );
        }

        // The search keeps the selection, to pick accounts one search after the other. The filters do not.
        const selectable = new Set(allRows.filter((row) => isOldEnough(row) && matchesFilter(row.username, state.filter)).map((row) => row.username));

        state.selected = new Set([...state.selected].filter((username) => selectable.has(username)));
        $container.empty().append($count);

        if (!rows.length) {
            $('#main').trigger('selection');
            $container.append(el('p', 'border rounded text-center text-body-secondary p-4', t(allRows.length ? 'list.noMatch' : 'list.empty')));

            return;
        }

        $container.append(selectAll(rows));

        const $list = el('ul', 'list-group').appendTo($container);
        rows.slice(0, state.limit).forEach((row) => $list.append(renderRow(row)));

        if (rows.length > state.limit) {
            button(t('list.more', { count: Math.min(PAGE_SIZE, rows.length - state.limit) }), 'more btn btn-outline-primary d-block mx-auto mt-3').on('click', () => {
                state.limit += PAGE_SIZE;
                renderRows($container, allRows, showRecent);
            }).appendTo($container);
        }

        $('#main').trigger('selection');
    }

    /**
     * One button for each marker, with the accounts it would show: the other fields count too.
     *
     * @param {JQuery} $filters
     * @param {Row[]} allRows
     */
    function renderFilters($filters, allRows) {
        const rows = allRows.filter((row) => matchesSearch(row) && isOldEnough(row));

        $filters.empty();
        FILTERS.forEach((filter) => {
            if (state.view === 'markers' && filter === 'todo') {
                return;
            }

            const count = rows.filter((row) => matchesFilter(row.username, filter)).length;

            button(
                t('status.' + filter) + ' ' + number(count),
                toggleClass(filter, state.filter === filter),
                ICONS[filter]
            ).attr('aria-pressed', String(state.filter === filter)).on('click', () => {
                state.filter = filter;
                state.limit = PAGE_SIZE;
                render();
            }).appendTo($filters);
        });
    }

    /**
     * @param {JQuery} $main
     * @param {Row[]} rows
     */
    function renderList($main, rows) {
        const $rows = el('div');
        const $filters = el('div', 'd-flex flex-wrap gap-1 mb-3').attr({ role: 'group', 'aria-label': t('list.filter') });
        const $days = el('input', 'days form-control').attr({ type: 'number', min: 0, max: 3650 }).val(state.minDays);
        const setDays = (/** @type {number} */ value) => {
            state.minDays = Math.max(0, value || 0);
            App.storage.putAll('settings', [{ name: 'minDays', value: state.minDays }]).catch(reportFailure);
            refresh();
        };
        const showRecent = () => {
            $days.val(0).trigger('focus');
            setDays(0);
        };
        const refresh = () => {
            state.limit = PAGE_SIZE;
            renderFilters($filters, rows);
            renderRows($rows, rows, showRecent);
        };
        const $search = el('input', 'form-control').attr({ type: 'search', placeholder: t('list.search'), 'aria-label': t('list.search') })
            .val(state.search).on('input', function () {
                state.search = this.value;
                refresh();
            });
        const $sort = el('select', 'form-select select-auto').attr('aria-label', t('list.sort'));
        const $tools = el('div', 'd-flex flex-wrap align-items-center gap-2 mb-3').append(
            el('div', 'search position-relative flex-grow-1').append(icon('search'), $search),
            $sort
        );

        SORT_ORDERS.forEach((order) => el('option', '', t('sort.' + order)).val(order).appendTo($sort));
        $sort.val(state.sort).on('change', function () {
            state.sort = SORT_ORDERS.find((order) => order === this.value) || state.sort;
            refresh();
        });

        if (state.view === 'notFollowingBack') {
            $days.on('input', () => setDays(Number($days.val())));
            $tools.append(el('label', 'd-flex align-items-center gap-2 text-body-secondary').append(document.createTextNode(t('list.minDays')), $days));
        }

        $main.append(heading(state.view, t(state.view + '.title'), t(state.view + '.help')), $tools, $filters, $rows, selectionBar());
        refresh();
    }

    /** @param {JQuery} $main */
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
                'download'
            ).attr('title', unsaved ? t('markers.unsaved', { count: unsaved }) : t('markers.saved'))
                .on('click', () => exportMarkers().catch(reportFailure))
        );

        if (rows.length) {
            $actions.append(button(t('clear.button'), 'btn btn-outline-danger', 'trash').on('click', confirmClearMarkers));
        }

        renderList($main, rows);
        $actions.insertAfter($main.find('h2').first().parent());
    }

    /** @param {JQuery} $main */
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
                render();
                notify(message);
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

    /** @param {JQuery} $main */
    function renderSnapshots($main) {
        const $body = el('tbody');
        const $head = el('tr');

        [t('snapshots.date'), t('overview.followers'), t('overview.following'), t('snapshots.format'), t('snapshots.file'), ''].forEach((title) => el('th', '', title).attr('scope', 'col').appendTo($head));

        accountSnapshots().reverse().forEach((item) => {
            el('tr').append(
                el('td', '', dayLabel(item)),
                el('td', '', number(item.lists.followers.size)),
                el('td', '', number(item.lists.following.size)),
                el('td').append(badge(formatOf(item).toUpperCase(), 'muted')),
                el('td', 'file text-body-secondary text-break', item.fileName),
                el('td').append(button(t('action.remove'), 'btn btn-outline-danger', 'trash').attr('aria-label', t('snapshots.remove', { date: dayLabel(item) }))
                    .on('click', () => removeSnapshot(item).catch(reportFailure)))
            ).appendTo($body);
        });

        $main.append(
            heading('snapshots', t('snapshots.title'), t('snapshots.help')),
            el('div', 'table-responsive').append(el('table', 'table table-hover align-middle').append(el('thead').append($head), $body))
        );
    }

    /**
     * A given language, or the one preferred in the browser.
     *
     * @param {string} choice
     */
    function useLanguage(choice) {
        const isKnown = App.i18n.available().some((item) => item.code === choice);

        state.language = isKnown ? choice : AUTO;
        App.i18n.use(isKnown ? choice : App.i18n.detect(navigator.languages), navigator.languages);
    }

    /** The button shows the theme it switches to. */
    function renderTheme() {
        const isDark = App.theme.current() === 'dark';
        const label = t(isDark ? 'header.lightTheme' : 'header.darkTheme');

        $('#theme').attr({ 'aria-label': label, title: label }).empty().append(icon(isDark ? 'sun' : 'moon-stars'));
    }

    /** Translates the static part of the page. */
    function renderLanguage() {
        document.documentElement.lang = App.i18n.language();
        $('#language').val(state.language).find('[value="' + AUTO + '"]').text(t('language.auto'));
        $('#home').attr('title', t('overview.title'));
        renderTheme();
        $('[data-i18n]').each((/** @type {number} */ index, /** @type {HTMLElement} */ element) => {
            element.textContent = t(element.dataset.i18n || '');
        });
        $('[data-i18n-label]').each((/** @type {number} */ index, /** @type {HTMLElement} */ element) => {
            element.setAttribute('aria-label', t(element.dataset.i18nLabel || ''));
        });
    }

    function render() {
        const $main = $('#main').empty();

        renderLanguage();
        renderSelectors();

        /** @type {Partial<Record<View, Row[]>>} */
        const lists = state.data ? state.data.lists : {};

        if (!state.data || (LIST_VIEWS.includes(state.view) && !lists[state.view])) {
            state.view = 'overview';
        }

        // Corrects an address that names something else, without a new history entry.
        if (window.location.hash && window.location.hash !== '#' + state.view) {
            window.location.replace('#' + state.view);
        }

        renderNav();

        if (!state.persistent) {
            $main.append(el('p', 'alert alert-warning', t('notice.notPersistent')));
        }

        if (!state.data) {
            renderWelcome($main);
        } else if (state.view === 'overview') {
            renderOverview($main);
        } else if (state.view === 'markers') {
            renderMarkers($main);
        } else if (state.view === 'renames') {
            renderRenames($main);
        } else if (state.view === 'snapshots') {
            renderSnapshots($main);
        } else {
            renderList($main, lists[state.view] || []);
        }
    }

    // --- Startup ----------------------------------------------------------

    /** @param {Partial<PageState>} changes */
    function select(changes) {
        Object.assign(state, changes, { limit: PAGE_SIZE, openNote: null, selected: new Set() });
        compute();
        render();
    }

    function bindEvents() {
        /**
         * @param {string} selector
         * @param {(value: string) => void} action
         */
        const onChoice = (selector, action) => {
            /** @type {JQuery<HTMLSelectElement>} */
            const $select = $(selector);

            $select.on('change', function () {
                action(this.value);
            });
        };
        const pick = (/** @type {string} */ input, /** @type {boolean} */ fromFolder) => {
            /** @type {JQuery<HTMLInputElement>} */
            const $input = $(input);

            $input.on('change', function () {
                const files = [...this.files || []];
                this.value = '';

                if (files.length) {
                    importFiles(files, fromFolder).catch(reportFailure);
                }
            });
        };

        $('#load-folder').on('click', () => $('#folder-input').trigger('click'));
        $('#load-files').on('click', () => $('#files-input').trigger('click'));
        $('#menu-toggle').on('click', () => toggleMenu($('#menu').hasClass('d-none')));
        pick('#folder-input', true);
        pick('#files-input', false);

        // The link also works on its own, for example to open the app in a new tab.
        $('#home').on('click', (/** @type {JQuery.ClickEvent} */ event) => {
            if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                event.preventDefault();
                go('overview');
            }
        });
        window.addEventListener('languagechange', () => {
            useLanguage(state.language);
            render();
        });
        $('#theme').on('click', () => App.theme.toggle());
        App.theme.onChange(renderTheme);
        onChoice('#language', (value) => {
            useLanguage(value);
            App.storage.putAll('settings', [{ name: 'language', value: value }]).catch(reportFailure);
            $('#notice').prop('hidden', true);
            render();
        });
        onChoice('#account', (value) => select({ account: value, currentId: null, baseId: null }));
        onChoice('#current', (value) => select({ currentId: value, baseId: null }));
        onChoice('#base', (value) => select({ baseId: value }));

        document.addEventListener('dragover', (event) => event.preventDefault());
        document.addEventListener('drop', (event) => {
            event.preventDefault();
            const files = event.dataTransfer ? [...event.dataTransfer.files] : [];

            if (files.length) {
                importFiles(files, false).catch(reportFailure);
            }
        });
    }

    async function start() {
        useLanguage(AUTO);
        document.title = App.name;
        $('#app-name').text(App.name);
        $('#app-version').text(App.name + ' ' + App.version);
        el('option').val(AUTO).appendTo('#language');
        App.i18n.available().forEach((item) => el('option', '', item.name).val(item.code).appendTo('#language'));
        bindEvents();
        renderLanguage();

        state.persistent = await App.storage.init();
        const saved = await App.storage.loadAll();
        const setting = (/** @type {string} */ name) => (saved.settings.find((item) => item.name === name) || { value: 0 }).value;

        state.snapshots = saved.snapshots;
        state.lastExport = Number(setting('lastExport'));
        state.minDays = Number(setting('minDays'));

        useLanguage(String(setting('language')));
        App.markers.load(saved);
        compute();
        setView(viewInAddress());
        render();

        // Back, Forward, or an address changed by hand. After `go` there is nothing to do.
        window.addEventListener('hashchange', () => {
            if (viewInAddress() !== state.view) {
                $('dialog').remove();
                go(viewInAddress());
            }
        });
    }

    $(() => start().catch(reportFailure));
}(globalThis.App, jQuery));
