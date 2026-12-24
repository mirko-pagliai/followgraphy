'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { App, snapshot } = require('./helpers.js');

const DAY = 24 * 60 * 60;
const MONDAY = 1;
const SUNDAY = 0;
const { followBacks, groupDays, dayReaching, newFollowers, axisTicks } = App.trends;

/** Dates in the time of this device, as the app shows them. */
const at = (...parts) => new Date(...parts).getTime() / 1000;
const followedAt = (...times) => times.map((time, index) => ['user' + index, time]);
const days = (periods) => periods.map((item) => [item.start, item.end].map((date) => date.getDate() + '/' + (date.getMonth() + 1)).join('-'));
const counts = (periods) => periods.map((item) => item.count);

test('counts the days only for accounts that followed back', () => {
    const start = 1000 * DAY;
    const result = followBacks(snapshot(2000 * DAY * 1000,
        [['slow', start + 5 * DAY + 1], ['quick', start + 60], ['whole', start + DAY], ['first', start - 1], ['same', start], ['undated', 0], ['fan', start]],
        [['slow', start], ['quick', start], ['whole', start], ['first', start], ['same', start], ['undated', start], ['never', start]]));

    assert.deepEqual(result, { days: [1, 1, 6], theyFirst: 1, unknown: 2, missing: 1 });
});

test('does not tell who was first within the same minute of an HTML export', () => {
    const lists = [[['one', 6000], ['two', 6060]], [['one', 6010], ['two', 6010]]];
    const json = followBacks(snapshot(1e12, ...lists));
    const html = followBacks({ ...snapshot(1e12, ...lists), format: 'html' });

    assert.deepEqual([json.days.length, json.theyFirst, json.unknown], [1, 1, 0]);
    assert.deepEqual([html.days.length, html.theyFirst, html.unknown], [1, 0, 1]);
});

test('groups the days without losing any', () => {
    const groups = groupDays([1, 1, 2, 3, 4, 7, 8, 30, 31, 90, 91, 5000]);

    assert.deepEqual(groups.map((group) => [group.from, group.to]), [[1, 1], [2, 3], [4, 7], [8, 14], [15, 30], [31, 90], [91, Infinity]]);
    assert.deepEqual(counts(groups), [2, 2, 2, 1, 1, 2, 2]);
    assert.deepEqual(groups.map((group) => group.reached), [2, 4, 6, 7, 8, 10, 12]);
});

test('finds the day by which a share of the accounts had followed back', () => {
    const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 100];

    assert.equal(dayReaching(list, 50), 5);
    assert.equal(dayReaching(list, 90), 9);
    assert.equal(dayReaching(list, 91), 100);
    assert.equal(dayReaching([4], 50), 4);
});

test('counts new followers by month, with the empty ones', () => {
    const { periods, unknown } = newFollowers(snapshot(new Date(2026, 3, 15).getTime(), [
        ...followedAt(at(2025, 11, 31, 23, 59), at(2026, 0, 1), at(2026, 0, 31, 23, 59), at(2026, 3, 2)),
        ['undated', 0]
    ], []), 'month', MONDAY);

    assert.deepEqual(days(periods), ['1/12-31/12', '1/1-31/1', '1/2-28/2', '1/3-31/3', '1/4-30/4']);
    assert.deepEqual(counts(periods), [1, 2, 0, 0, 1]);
    assert.deepEqual(periods.map((item) => item.isPartial), [false, false, false, false, true]);
    assert.equal(unknown, 1);
});

test('starts the weeks on the day used in the region', () => {
    // 4 October 2026 is a Sunday.
    const data = snapshot(new Date(2026, 9, 14, 12).getTime(), followedAt(at(2026, 9, 3, 12), at(2026, 9, 4, 12), at(2026, 9, 5, 12)), []);
    const fromMonday = newFollowers(data, 'week', MONDAY).periods;
    const fromSunday = newFollowers(data, 'week', SUNDAY).periods;

    assert.deepEqual(days(fromMonday), ['28/9-4/10', '5/10-11/10', '12/10-18/10']);
    assert.deepEqual(counts(fromMonday), [2, 1, 0]);
    assert.deepEqual(days(fromSunday), ['27/9-3/10', '4/10-10/10', '11/10-17/10']);
    assert.deepEqual(counts(fromSunday), [1, 2, 0]);
});

test('weeks stay whole when the clocks change', () => {
    const times = Array.from({ length: 365 }, (_, day) => at(2026, 0, 5 + day, 0, 30));
    const { periods } = newFollowers(snapshot(new Date(2027, 0, 20).getTime(), followedAt(...times), []), 'week', MONDAY);

    assert.ok(periods.every((item) => item.start.getDay() === 1 && item.start.getHours() === 0 && item.end.getDay() === 0));
    assert.deepEqual([...new Set(counts(periods.slice(0, 52)))], [7]);
});

test('has no periods without dates', () => {
    assert.deepEqual(newFollowers(snapshot(1e12, [['undated', 0]], []), 'week', MONDAY), { periods: [], unknown: 1 });
});

test('picks a few round numbers for the axis', () => {
    assert.deepEqual(axisTicks(0), [0, 1]);
    assert.deepEqual(axisTicks(1), [0, 1]);
    assert.deepEqual(axisTicks(3), [0, 1, 2, 3]);
    assert.deepEqual(axisTicks(9), [0, 5, 10]);
    assert.deepEqual(axisTicks(37), [0, 10, 20, 30, 40]);
    assert.deepEqual(axisTicks(1234), [0, 500, 1000, 1500]);

    for (let highest = 1; highest < 3000; highest += 1) {
        const ticks = axisTicks(highest);

        assert.ok(ticks.length <= 6 && ticks.every(Number.isInteger) && ticks[ticks.length - 1] >= highest, String(highest));
    }
});
