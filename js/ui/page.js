/**
 * What the page shows: its state, and the data computed from the snapshots. No DOM.
 */
(function (App) {
    'use strict';

    const AUTO = 'auto';
    const PAGE_SIZE = 100;
    const DAY_MS = 24 * 60 * 60 * 1000;
    /** @type {MarkerStatus[]} */
    const STATUSES = ['whitelist', 'unfollow', 'later', 'deactivated'];
    /** @type {SortOrder[]} */
    const SORT_ORDERS = ['oldest', 'newest', 'name', 'interactions'];
    /** @type {Filter[]} */
    const FILTERS = ['all', 'todo', ...STATUSES];

    /** @type {CloseList[]} */
    const CLOSE_LISTS = ['closeFriends', 'favorites'];

    // Lists by section. Titles and descriptions are in the language files.
    /** @type {{ situation: SituationList[], changes: ChangesList[] }} */
    const SECTIONS = {
        situation: ['notFollowingBack', 'fans', 'mutuals', 'pendingRequests'],
        changes: ['lostFollowers', 'newFollowers', 'returnedFollowers', 'stoppedFollowing', 'newFollowing']
    };

    /** @type {View[]} */
    const LIST_VIEWS = [...SECTIONS.situation, ...SECTIONS.changes];
    /** @type {View[]} */
    const VIEWS = ['overview', 'trends', 'audience', ...LIST_VIEWS, 'markers', 'renames', 'snapshots', 'guide'];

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
        period: 'week',
        limit: PAGE_SIZE,
        lastExport: 0,
        language: AUTO,
        persistent: true,
        openNote: null,
        selected: new Set(),
        data: null
    };

    /** @type {PageModule['accountSnapshots']} */
    function accountSnapshots() {
        return state.snapshots.filter((item) => item.account === state.account);
    }

    function latest() {
        const list = accountSnapshots();

        return list[list.length - 1] || null;
    }

    /** @type {PageModule['find']} */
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
     * The data of the open page. All the pages need it, except the guide and the
     * welcome one, which is there exactly when this is missing.
     *
     * @type {PageModule['loaded']}
     */
    function loaded() {
        if (!state.data) {
            throw new Error('No snapshot is open');
        }

        return state.data;
    }

    /** @type {PageModule['compute']} */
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

    /** @type {PageModule['checkOf']} */
    function checkOf(username, marker) {
        return App.analysis.checkUnfollow(username, marker, loaded().latest, loaded().renamedFrom);
    }

    /**
     * The latest snapshot, as for the markers: these are the accounts not to lose now.
     *
     * @type {PageModule['closeListsOf']}
     */
    function closeListsOf(username) {
        const { lists } = loaded().latest;

        return CLOSE_LISTS.filter((name) => lists[name]?.has(username));
    }

    /** @type {PageModule['interactions']} */
    function interactions() {
        return accountSnapshots().findLast((snapshot) => snapshot.interactions)?.interactions;
    }

    /** @type {PageModule['isOldEnough']} */
    function isOldEnough(row) {
        return state.view !== 'notFollowingBack' || !row.timestamp
            || App.analysis.momentOf(loaded().current) - row.timestamp * 1000 >= state.minDays * DAY_MS;
    }

    /** @type {PageModule['matchesFilter']} */
    function matchesFilter(username, filter) {
        const marker = App.markers.get(state.account, username);
        const status = marker ? marker.status : '';

        return filter === 'all' || (filter === 'todo' ? status === '' : status === filter);
    }

    /** @type {PageModule['sortRows']} */
    function sortRows(rows) {
        const byName = (/** @type {Row} */ a, /** @type {Row} */ b) => a.username.localeCompare(b.username);
        const known = interactions();
        const total = (/** @type {Row} */ row) => {
            const { likes, comments } = known?.get(row.username) || { likes: 0, comments: 0 };

            return likes + comments;
        };
        // Accounts without a date go last, in both orders.
        /** @type {Record<SortOrder, (a: Row, b: Row) => number>} */
        const orders = {
            newest: (a, b) => b.timestamp - a.timestamp || byName(a, b),
            oldest: (a, b) => (a.timestamp || Infinity) - (b.timestamp || Infinity) || byName(a, b),
            name: byName,
            interactions: (a, b) => total(b) - total(a) || byName(a, b)
        };

        return rows.slice().sort(orders[state.sort]);
    }

    App.page = {
        AUTO: AUTO,
        PAGE_SIZE: PAGE_SIZE,
        STATUSES: STATUSES,
        SORT_ORDERS: SORT_ORDERS,
        FILTERS: FILTERS,
        SECTIONS: SECTIONS,
        LIST_VIEWS: LIST_VIEWS,
        VIEWS: VIEWS,
        state: state,
        accountSnapshots: accountSnapshots,
        find: find,
        loaded: loaded,
        compute: compute,
        checkOf: checkOf,
        closeListsOf: closeListsOf,
        interactions: interactions,
        isOldEnough: isOldEnough,
        matchesFilter: matchesFilter,
        sortRows: sortRows
    };
}(globalThis.App));
