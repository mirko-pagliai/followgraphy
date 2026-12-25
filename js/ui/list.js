/**
 * A list of accounts, with search, filters, order and selection.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const number = App.i18n.number;
    const { PAGE_SIZE, STATUSES, SORT_ORDERS, FILTERS, state, isOldEnough, closeListsOf, interactions, matchesFilter, sortRows } = App.page;
    const { ROW_CLASS, ICONS, el, icon, button, toggleClass, badge, closeBadges, interactionTexts, heading, isDeleted, profileLink } = App.elements;
    const { reportFailure } = App.notices;
    const { exportList } = App.files;
    const { markSelected, markerButtons, checkBadge, noteEditor } = App.marking;
    const { showHistory } = App.history;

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
            const reason = row.unfollowedAt
                ? t('gone.unfollowedOn', { date: App.i18n.date(new Date(row.unfollowedAt)) })
                : t('gone.' + row.reason);

            $meta.append(badge(reason, row.reason === 'vanished' ? 'warn' : 'muted'));
        }

        if (row.vanished) {
            $meta.append(badge(t('badge.maybeVanished'), 'warn'));
        }

        $meta.append(closeBadges(row.username), checkBadge(row.username), interactionTexts(row.username));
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
            App.layout.render();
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
            const close = [...state.selected].filter((username) => closeListsOf(username).length).length;
            const outside = statuses.length - shown;
            const $selectAll = $('#select-all');
            /** @type {string[]} */
            const matching = $selectAll.length ? $selectAll.data('usernames') : [];
            const ticked = matching.filter((username) => state.selected.has(username)).length;

            $selectAll.prop({ checked: ticked > 0 && ticked === matching.length, indeterminate: ticked > 0 && ticked < matching.length });
            $bar.prop('hidden', !statuses.length);
            $count.text([
                t('bulk.selected', { count: statuses.length }),
                outside ? t('bulk.outside', { count: outside }) : '',
                close ? t('bulk.close', { count: close }) : ''
            ].filter(Boolean).join(' '));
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

        $count.append(button(t('csv.export'), 'btn btn-link text-decoration-none p-0 ms-auto', 'filetype-csv')
            .attr('title', t('csv.help')).on('click', () => exportList(rows)));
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
                App.layout.render();
            }).appendTo($filters);
        });
    }

    /** @type {ListModule['renderList']} */
    function renderList($main, rows) {
        const $rows = el('div');
        const $filters = el('div', 'd-flex flex-wrap gap-1').attr({ role: 'group', 'aria-label': t('list.filter') });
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
        const $sort = el('select', 'form-select w-auto').attr('aria-label', t('list.sort'));
        const $tools = el('div', 'd-flex flex-wrap align-items-center gap-2 mb-3').append(
            el('div', 'search position-relative flex-grow-1').append(
                icon('search').addClass('position-absolute top-50 translate-middle-y text-body-secondary pe-none'),
                $search
            ),
            $sort
        );

        const orders = SORT_ORDERS.filter((order) => order !== 'interactions' || interactions());

        // Another account may not have what the chosen order needs.
        state.sort = orders.includes(state.sort) ? state.sort : orders[0];
        orders.forEach((order) => el('option', '', t('sort.' + order)).val(order).appendTo($sort));
        $sort.val(state.sort).on('change', function () {
            state.sort = SORT_ORDERS.find((order) => order === this.value) || state.sort;
            refresh();
        });

        if (state.view === 'notFollowingBack') {
            $days.on('input', () => setDays(Number($days.val())));
            $tools.append(el('label', 'd-flex align-items-center gap-2 text-body-secondary').append(document.createTextNode(t('list.minDays')), $days));
        }

        $main.append(
            heading(state.view, t(state.view + '.title'), t(state.view + '.help')),
            el('div', 'bg-body-tertiary border rounded p-3 mb-3').append($tools, $filters),
            $rows,
            selectionBar()
        );
        refresh();
    }

    App.list = {
        renderList: renderList
    };
}(globalThis.App, jQuery));
