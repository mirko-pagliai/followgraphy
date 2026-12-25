/**
 * The "Trends" page. The bars are plain HTML elements, sized by this script.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const number = App.i18n.number;
    const { state, loaded } = App.page;
    const { dayLabel, el, button, heading } = App.elements;
    const { go } = App.navigation;

    // Below this, a few accounts would change the advice completely.
    const MIN_ACCOUNTS = 20;
    const MOST = 90;
    const MAX_X_LABELS = 4;
    /** @type {Period[]} */
    const PERIODS = ['week', 'month'];
    // About six months or two years: more columns would be too thin on a phone.
    /** @type {Record<Period, number>} */
    const MAX_COLUMNS = { week: 26, month: 24 };

    const daysText = (/** @type {number} */ count) => t('list.days', { count: count });
    const empty = (/** @type {string} */ text) => el('p', 'border rounded text-center text-body-secondary p-4', text);

    /**
     * @param {string} id
     * @param {string} title
     * @param {string} help
     */
    function section(id, title, help) {
        return el('section', 'mb-5').attr('aria-labelledby', id).append(
            el('h3', 'h5 mb-1', title).attr('id', id),
            el('p', 'text-body-secondary', help)
        );
    }

    /**
     * What the numbers leave out. Empty texts are skipped.
     *
     * @param {string[]} texts
     */
    function notes(texts) {
        const $list = el('ul', 'mb-0');

        texts.filter(Boolean).forEach((text) => el('li', '', text).appendTo($list));

        return el('div', 'text-body-secondary mt-3').append(el('h4', 'h6', t('trends.notes')), $list);
    }

    /** @param {[string, string][]} columns Title and class of each one. */
    function tableHead(columns) {
        const $row = el('tr');

        columns.forEach(([title, className]) => el('th', className, title).attr('scope', 'col').appendTo($row));

        return el('thead').append($row);
    }

    /**
     * Only numbers, under a heading that says they are days: the bars need the space.
     *
     * @param {DayGroup} group
     */
    function groupLabel(group) {
        if (group.to === Infinity) {
            return number(group.from) + '+';
        }

        return number(group.from) + (group.from === group.to ? '' : '–' + number(group.to));
    }

    /**
     * A table with a bar in each row: every value is always in sight. The first and
     * last columns are as wide as their texts, the bars take the space that is left.
     *
     * @param {number[]} days
     */
    function groupsTable(days) {
        const groups = App.trends.groupDays(days);
        const highest = Math.max(...groups.map((group) => group.count));
        const $body = el('tbody');

        groups.forEach((group) => {
            // Rounded down: 100% only when they are really all there.
            const reached = Math.floor(group.reached * 100 / days.length) / 100;

            el('tr').append(
                el('th', 'fw-normal text-nowrap ps-0', groupLabel(group)).attr('scope', 'row'),
                el('td', 'w-100').append(el('div', 'chart-row d-flex align-items-center gap-2').append(
                    group.count ? el('span', 'chart-bar flex-shrink-0 rounded-end-1').css('--chart-size', String(group.count / highest)) : $(),
                    el('span', '', number(group.count))
                )),
                el('td', 'text-end text-nowrap pe-0', App.i18n.percent(reached))
            ).appendTo($body);
        });

        return el('table', 'table table-borderless align-middle mb-3').attr('aria-labelledby', 'follow-backs')
            .append(tableHead([[t('trends.days'), 'text-nowrap ps-0'], [t('trends.accounts'), ''], [t('trends.reached'), 'text-end text-nowrap pe-0']]), $body);
    }

    /**
     * What to do with the first chart. The setting of the list is never changed from here.
     *
     * @param {number[]} days
     */
    function advice(days) {
        if (days.length < MIN_ACCOUNTS) {
            return el('p', '', t('trends.few', { count: days.length }));
        }

        const half = App.trends.dayReaching(days, 50);
        const most = App.trends.dayReaching(days, MOST);
        const summary = half === most
            ? t('trends.summaryMost', { count: days.length, most: daysText(most) })
            : t('trends.summary', { count: days.length, half: daysText(half), most: daysText(most) });

        return el('div', 'card card-body bg-body-tertiary align-items-start gap-2').append(
            el('p', 'fw-semibold mb-0', summary),
            el('p', 'mb-0', t('trends.advice', {
                days: daysText(most),
                list: t('notFollowingBack.title'),
                setting: t('list.minDays'),
                now: state.minDays
            })),
            button(t('trends.openList', { list: t('notFollowingBack.title') }), '', 'person-x').on('click', () => go('notFollowingBack'))
        );
    }

    function followBacksSection() {
        const data = App.trends.followBacks(loaded().current);
        const $section = section('follow-backs', t('trends.followBacks'), t('trends.followBacksHelp'));

        $section.append(...(data.days.length ? [groupsTable(data.days), advice(data.days)] : [empty(t('trends.noFollowBacks'))]));

        return $section.append(notes([
            data.missing ? t('trends.missing', { count: data.missing }) : '',
            data.theyFirst ? t('trends.theyFirst', { count: data.theyFirst }) : '',
            data.unknown ? t('trends.unknownOrder', { count: data.unknown }) : '',
            t('trends.recent'),
            t('trends.again')
        ]));
    }

    /** @param {PeriodCount} item */
    function periodLabel(item) {
        const label = state.period === 'month' ? App.i18n.month(item.start) : App.i18n.dateRange(item.start, item.end);

        return label + (item.isPartial ? ' (' + t('trends.partial') + ')' : '');
    }

    /**
     * One column for each period. The arrow keys move between them, and the line
     * above always tells the value of the one that is pointed, touched or focused.
     *
     * @param {PeriodCount[]} periods
     */
    function columns(periods) {
        const ticks = App.trends.axisTicks(Math.max(...periods.map((item) => item.count)));
        const top = ticks[ticks.length - 1];
        const every = Math.ceil(periods.length / MAX_X_LABELS);
        const half = Math.floor(every / 2);
        const $value = el('p', 'chart-value mb-2');
        const $plot = el('div', 'chart-plot position-relative d-flex').attr({ role: 'group', 'aria-label': t('trends.chartHelp') });
        const $labels = el('div', 'chart-labels d-flex text-body-secondary').attr('aria-hidden', 'true');
        const $axis = el('div', 'chart-axis d-grid text-end text-body-secondary').attr('aria-hidden', 'true');
        const valueText = (/** @type {PeriodCount} */ item) => t('trends.newCount', { count: item.count });

        const $columns = periods.map((item, index) => {
            // Labels are wider than the columns: they need some on each side.
            const isLabelled = index % every === half && index + half < periods.length;
            const start = state.period === 'month' ? App.i18n.shortMonth(item.start) : App.i18n.shortDate(item.start);

            el('span', 'd-flex justify-content-center text-nowrap').append(isLabelled ? el('span', '', start) : $()).appendTo($labels);

            return el('button', 'chart-column position-relative d-flex align-items-end justify-content-center border-0').attr({ type: 'button', 'aria-label': periodLabel(item) + ': ' + valueText(item) })
                .append(el('span', 'chart-bar w-100 rounded-top-1' + (item.isPartial ? ' chart-partial' : '')).css('--chart-size', String(item.count / top)))
                .on('mouseenter focus click', () => pick(index))
                .appendTo($plot);
        });

        const pick = (/** @type {number} */ index) => {
            $columns.forEach(($column, other) => $column.toggleClass('active', other === index).attr('tabindex', other === index ? 0 : -1));
            $value.empty().append(el('strong', 'd-block', valueText(periods[index])), el('span', 'text-body-secondary', periodLabel(periods[index])));
        };

        $plot.on('keydown', (/** @type {JQuery.KeyDownEvent} */ event) => {
            const at = $columns.findIndex(($column) => $column[0] === document.activeElement);
            /** @type {Record<string, number>} */
            const targets = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: periods.length - 1 };
            const target = targets[event.key];

            // With a modifier they are shortcuts of the browser, such as Back.
            if (target === undefined || event.altKey || event.ctrlKey || event.metaKey) {
                return;
            }

            event.preventDefault();

            if ($columns[target]) {
                $columns[target].trigger('focus');
            }
        });

        ticks.forEach((tick) => {
            el('span', 'align-self-end lh-1', number(tick)).css('--chart-size', String(tick / top)).appendTo($axis);
            el('span', 'chart-line position-absolute start-0 end-0 border-bottom pe-none').css('--chart-size', String(tick / top)).prependTo($plot);
        });

        // The last period that is over, when there is one: the current one says little.
        pick(Math.max(0, periods.findLastIndex((item) => !item.isPartial)));

        return [$value, el('div', 'chart d-grid column-gap-2').append($axis, $plot, $labels)];
    }

    /** @param {PeriodCount[]} periods */
    function periodsTable(periods) {
        const $body = el('tbody');

        periods.forEach((item) => el('tr').append(
            el('th', 'fw-normal', periodLabel(item)).attr('scope', 'row'),
            el('td', 'text-end', number(item.count))
        ).appendTo($body));

        return el('table', 'table w-auto mt-2 mb-0').append(tableHead([[t('trends.' + state.period), ''], [t('trends.newFollowers'), 'text-end']]), $body);
    }

    function newFollowersSection() {
        const $section = section('new-followers', t('trends.newFollowers'), t('trends.newFollowersHelp'));
        const $chart = el('div');
        const $table = el('div');
        const $choice = el('div', 'btn-group mb-3').attr({ role: 'group', 'aria-label': t('trends.period') });
        const read = () => App.trends.newFollowers(loaded().current, state.period, App.i18n.firstWeekday());
        const { periods, unknown } = read();

        if (!periods.length) {
            return $section.append(empty(t('trends.noFollowers')));
        }

        const refresh = () => {
            const all = read().periods;
            const shown = all.slice(-MAX_COLUMNS[state.period]);
            const earlier = all.slice(0, -shown.length).reduce((sum, item) => sum + item.count, 0);

            $choice.children().each((index, element) => {
                const isActive = PERIODS[index] === state.period;

                $(element).toggleClass('active', isActive).attr('aria-pressed', String(isActive));
            });
            $table.empty().append(periodsTable(shown));
            $chart.empty().append(
                ...columns(shown),
                shown.some((item) => item.isPartial)
                    ? el('p', 'text-body-secondary mt-2 mb-0').append(
                            el('span', 'chart-key chart-partial d-inline-block').attr('aria-hidden', 'true'), ' ',
                            t('trends.partialHelp', { date: dayLabel(loaded().current) })
                        )
                    : $(),
                earlier ? el('p', 'text-body-secondary mt-2 mb-0', t('trends.earlier', { count: earlier, date: App.i18n.date(shown[0].start) })) : $()
            );
        };

        PERIODS.forEach((period) => button(t('trends.' + period)).on('click', () => {
            state.period = period;
            refresh();
        }).appendTo($choice));
        refresh();

        return $section.append(
            $choice,
            $chart,
            el('details', 'mt-3').append(el('summary', '', t('trends.table')), $table),
            notes([t('trends.gone'), unknown ? t('trends.unknownDate', { count: unknown }) : ''])
        );
    }

    /** @type {ChartsModule['renderTrends']} */
    function renderTrends($main) {
        $main.append(
            heading('trends', t('trends.title'), t('trends.help', { date: dayLabel(loaded().current) })),
            followBacksSection(),
            newFollowersSection()
        );
    }

    App.charts = {
        renderTrends: renderTrends
    };
}(globalThis.App, jQuery));
