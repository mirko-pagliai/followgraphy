/**
 * Pure functions behind the charts. No DOM, no storage.
 *
 * They read a single snapshot: an export has the date of every follow that is
 * still there, and nothing about those that ended.
 */
(function (App) {
    'use strict';

    const DAY_SECONDS = 24 * 60 * 60;
    // Last day of each group: close together at first, when most accounts follow back.
    const GROUP_ENDS = [1, 3, 7, 14, 30, 90, Infinity];

    /** @type {TrendsModule['followBacks']} */
    function followBacks(snapshot) {
        const { followers, following } = snapshot.lists;
        const precision = App.analysis.precisionOf(snapshot);
        /** @type {FollowBacks} */
        const result = { days: [], theyFirst: 0, unknown: 0, missing: 0 };

        following.forEach((mine, username) => {
            const theirs = followers.get(username);

            if (theirs === undefined) {
                result.missing += 1;
            } else if (mine && theirs && App.analysis.isLater(theirs, mine, precision)) {
                result.days.push(Math.ceil((theirs - mine) / DAY_SECONDS));
            } else if (mine && theirs && App.analysis.isLater(mine, theirs, precision)) {
                result.theyFirst += 1;
            } else {
                result.unknown += 1;
            }
        });

        result.days.sort((a, b) => a - b);

        return result;
    }

    /** @type {TrendsModule['groupDays']} */
    function groupDays(days) {
        let reached = 0;

        return GROUP_ENDS.map((to, index) => {
            const from = index ? GROUP_ENDS[index - 1] + 1 : 1;
            const count = days.filter((day) => day >= from && day <= to).length;

            reached += count;

            return { from: from, to: to, count: count, reached: reached };
        });
    }

    /** @type {TrendsModule['dayReaching']} */
    function dayReaching(days, percentage) {
        return days[Math.ceil(days.length * percentage / 100) - 1];
    }

    /**
     * First day of the week or month of a date, in the time of this device as
     * all the dates of the app. `offset` moves it by whole weeks or months.
     *
     * @param {Date} date
     * @param {Period} period
     * @param {number} firstWeekday
     * @param {number} [offset]
     */
    function startOf(date, period, firstWeekday, offset = 0) {
        if (period === 'month') {
            return new Date(date.getFullYear(), date.getMonth() + offset, 1);
        }

        const passed = (date.getDay() - firstWeekday + 7) % 7;

        return new Date(date.getFullYear(), date.getMonth(), date.getDate() - passed + offset * 7);
    }

    /** @type {TrendsModule['newFollowers']} */
    function newFollowers(snapshot, period, firstWeekday) {
        const times = [...snapshot.lists.followers.values()].filter(Boolean).map((timestamp) => timestamp * 1000);
        const taken = App.analysis.momentOf(snapshot);
        /** @type {Map<number, number>} */
        const counts = new Map();
        /** @type {PeriodCount[]} */
        const periods = [];

        times.forEach((time) => {
            const start = startOf(new Date(time), period, firstWeekday).getTime();

            counts.set(start, (counts.get(start) || 0) + 1);
        });

        if (!times.length) {
            return { periods: periods, unknown: snapshot.lists.followers.size };
        }

        // Periods without new followers count too, up to the day of the export.
        const starts = [...counts.keys()].sort((a, b) => a - b);
        const last = Math.max(starts[starts.length - 1], startOf(new Date(taken), period, firstWeekday).getTime());
        let start = new Date(starts[0]);

        while (start.getTime() <= last) {
            const next = startOf(start, period, firstWeekday, 1);

            periods.push({
                start: start,
                end: new Date(next.getFullYear(), next.getMonth(), next.getDate() - 1),
                count: counts.get(start.getTime()) || 0,
                isPartial: next.getTime() > taken
            });
            start = next;
        }

        return { periods: periods, unknown: snapshot.lists.followers.size - times.length };
    }

    /** @type {TrendsModule['axisTicks']} */
    function axisTicks(highest) {
        const power = 10 ** Math.floor(Math.log10(Math.max(1, highest)));
        const steps = [power / 10, power / 5, power / 2, power, power * 2, power * 5];
        const step = steps.find((item) => item >= 1 && highest / item <= 4) || 1;
        const ticks = [0];

        while (ticks[ticks.length - 1] < Math.max(1, highest)) {
            ticks.push(ticks.length * step);
        }

        return ticks;
    }

    App.trends = {
        followBacks: followBacks,
        groupDays: groupDays,
        dayReaching: dayReaching,
        newFollowers: newFollowers,
        axisTicks: axisTicks
    };
}(globalThis.App));
