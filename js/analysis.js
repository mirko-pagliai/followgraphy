/**
 * Pure functions that compute lists and differences. No DOM, no storage.
 */
(function (App) {
    'use strict';

    // Instagram keeps about 60 days of "recently unfollowed"; stay on the safe side.
    const RECENT_WINDOW_MS = 55 * 24 * 60 * 60 * 1000;
    const DELETED_PREFIX = '__deleted__';
    /** @type {FollowList[]} */
    const FOLLOW_LISTS = ['followers', 'following'];

    const pacificTime = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric'
    });

    /**
     * When a snapshot was really taken (milliseconds), to be compared with the
     * dates of the follows and with the clock of this device.
     *
     * The dates inside the zips are in the time of California, while `time` holds
     * them as if they were UTC. `time` stays as it is because saved snapshots and
     * markers rely on it, and it is right for comparing snapshots with each other.
     *
     * @type {AnalysisModule['momentOf']}
     */
    function momentOf(snapshot) {
        /** @type {Record<string, number>} */
        const parts = {};

        pacificTime.formatToParts(snapshot.time).forEach((part) => {
            parts[part.type] = Number(part.value);
        });

        const shown = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);

        return snapshot.time + Math.floor(snapshot.time / 1000) * 1000 - shown;
    }

    /**
     * Entries of `source` that are not in `other`, as rows.
     *
     * @param {AccountMap} source
     * @param {AccountMap} other
     * @returns {Row[]}
     */
    function missingFrom(source, other) {
        /** @type {Row[]} */
        const rows = [];

        source.forEach((timestamp, username) => {
            if (!other.has(username)) {
                rows.push({ username: username, timestamp: timestamp });
            }
        });

        return rows;
    }

    /** @param {AccountMap} map */
    function toRows(map) {
        return missingFrom(map, new Map());
    }

    /** @type {AnalysisModule['profileUrl']} */
    function profileUrl(username) {
        return 'https://www.instagram.com/' + encodeURIComponent(username) + '/';
    }

    /** @type {AnalysisModule['renameKey']} */
    function renameKey(from, to) {
        return from + '>' + to;
    }

    /**
     * The export has no user id, but a renamed account keeps the date of the
     * follow, to the second. A pair is reported only when that date matches
     * exactly one missing and one new username.
     *
     * @type {AnalysisModule['detectRenames']}
     */
    function detectRenames(base, current) {
        /** @type {Map<string, Rename>} */
        const found = new Map();

        FOLLOW_LISTS.forEach((name) => {
            /** @type {Map<number, Row[]>} */
            const gone = new Map();
            /** @type {Map<number, Row[]>} */
            const added = new Map();
            const collect = (/** @type {Row[]} */ rows, /** @type {Map<number, Row[]>} */ target) => rows.forEach((row) => {
                if (row.timestamp) {
                    target.set(row.timestamp, (target.get(row.timestamp) || []).concat(row));
                }
            });

            collect(missingFrom(base.lists[name], current.lists[name]), gone);
            collect(missingFrom(current.lists[name], base.lists[name]), added);

            gone.forEach((goneRows, date) => {
                const addedRows = added.get(date) || [];

                if (goneRows.length !== 1 || addedRows.length !== 1) {
                    return;
                }

                const from = goneRows[0].username;
                const to = addedRows[0].username;
                const stillThere = current.lists.followers.has(from) || current.lists.following.has(from);
                const alreadyThere = base.lists.followers.has(to) || base.lists.following.has(to);

                if (!stillThere && !alreadyThere) {
                    found.set(renameKey(from, to), { from: from, to: to, timestamp: goneRows[0].timestamp });
                }
            });
        });

        return [...found.values()];
    }

    /**
     * Why an account is no longer among the followed ones:
     *   unfollowed  you stopped following it (Instagram lists it as such)
     *   vanished    it disappeared by itself: deleted, deactivated or blocked
     *   unknown     the export cannot tell (list missing, or too much time passed)
     *
     * @param {string} username
     * @param {number} sinceTime
     * @param {Snapshot} current
     * @returns {GoneReason}
     */
    function goneReason(username, sinceTime, current) {
        const recent = current.lists.recentlyUnfollowed;

        if (recent && recent.has(username)) {
            return 'unfollowed';
        }

        if (username.startsWith(DELETED_PREFIX)) {
            return 'vanished';
        }

        return recent && current.time - sinceTime <= RECENT_WINDOW_MS ? 'vanished' : 'unknown';
    }

    /**
     * When you stopped following an account (milliseconds), or 0 if the export does
     * not tell, or gives a date that is not between the two snapshots.
     *
     * @param {string} username
     * @param {Snapshot} base
     * @param {Snapshot} current
     */
    function unfollowTime(username, base, current) {
        const recent = current.lists.recentlyUnfollowed;
        const time = ((recent && recent.get(username)) || 0) * 1000;

        return time > momentOf(base) && time <= momentOf(current) ? time : 0;
    }

    /**
     * Lists that need a single snapshot.
     *
     * @type {AnalysisModule['describe']}
     */
    function describe(snapshot) {
        const followers = snapshot.lists.followers;
        const following = snapshot.lists.following;

        return {
            notFollowingBack: missingFrom(following, followers),
            fans: missingFrom(followers, following),
            mutuals: toRows(following).filter((row) => followers.has(row.username)),
            pendingRequests: toRows(snapshot.lists.pendingRequests || new Map())
        };
    }

    /**
     * Lists that need two snapshots. `rejected` holds the keys of refused renames.
     *
     * @type {AnalysisModule['compare']}
     */
    function compare(base, current, rejected) {
        const renames = detectRenames(base, current).filter((item) => !rejected.has(renameKey(item.from, item.to)));
        const oldNames = new Set(renames.map((item) => item.from));
        const newNames = new Set(renames.map((item) => item.to));
        const gone = (/** @type {FollowList} */ name) => missingFrom(base.lists[name], current.lists[name])
            .filter((row) => !oldNames.has(row.username));
        const added = (/** @type {FollowList} */ name) => missingFrom(current.lists[name], base.lists[name])
            .filter((row) => !newNames.has(row.username));

        return {
            lostFollowers: gone('followers').map((row) => Object.assign(row, {
                vanished: base.lists.following.has(row.username)
                    && !current.lists.following.has(row.username)
                    && goneReason(row.username, base.time, current) === 'vanished'
            })),
            newFollowers: added('followers'),
            returnedFollowers: toRows(current.lists.followers).filter((row) => {
                const before = base.lists.followers.get(row.username);

                return before !== undefined && row.timestamp > before;
            }),
            stoppedFollowing: gone('following').map((row) => Object.assign(row, {
                reason: goneReason(row.username, base.time, current),
                unfollowedAt: unfollowTime(row.username, base, current)
            })),
            newFollowing: added('following')
        };
    }

    /**
     * Checks a "to unfollow" marker against the latest snapshot:
     *   waiting | pending | refollowed | renamed | unfollowed | vanished | unknown
     *
     * @type {AnalysisModule['checkUnfollow']}
     */
    function checkUnfollow(username, marker, latest, renamedFrom) {
        if (!latest || latest.time <= marker.snapshotTime) {
            return 'waiting';
        }

        const followedAt = latest.lists.following.get(username);

        if (followedAt !== undefined) {
            return followedAt * 1000 > marker.markedAt ? 'refollowed' : 'pending';
        }

        return renamedFrom.has(username) ? 'renamed' : goneReason(username, marker.snapshotTime, latest);
    }

    /**
     * The name an account had in each snapshot, and the changes between them.
     * It starts from the last snapshot that has `username` and follows the
     * renames that were not refused, in both directions.
     *
     * @param {Snapshot[]} snapshots
     * @param {string} username
     * @param {Set<string>} rejected
     * @returns {{ names: string[], renames: { index: number, rename: Rename }[] }}
     */
    function traceNames(snapshots, username, rejected) {
        const isIn = (/** @type {Snapshot} */ snapshot) => [
            snapshot.lists.followers,
            snapshot.lists.following,
            snapshot.lists.pendingRequests
        ].some((list) => list && list.has(username));
        const start = snapshots.findLastIndex(isIn);
        const names = snapshots.map(() => username);
        /** @type {{ index: number, rename: Rename }[]} */
        const renames = [];
        /** @type {(index: number, side: 'from' | 'to', name: string) => Rename | undefined} */
        const renamed = (index, side, name) => detectRenames(snapshots[index - 1], snapshots[index])
            .find((item) => item[side] === name && !rejected.has(renameKey(item.from, item.to)));

        for (let i = start; i > 0; i -= 1) {
            const item = renamed(i, 'to', names[i]);

            names[i - 1] = item ? item.from : names[i];

            if (item) {
                renames.push({ index: i, rename: item });
            }
        }

        for (let i = start + 1; start >= 0 && i < snapshots.length; i += 1) {
            const item = renamed(i, 'from', names[i - 1]);

            names[i] = item ? item.to : names[i - 1];

            if (item) {
                renames.push({ index: i, rename: item });
            }
        }

        return { names: names, renames: renames };
    }

    /**
     * What happened to an account in one list (followers or following):
     *   started | restarted   the follow began, for the first time or again
     *   stopped               the follow ended
     *   missing | reappeared  the account left the list, or came back, by itself
     *
     * @param {Snapshot[]} snapshots
     * @param {string[]} names
     * @param {FollowList} list
     * @returns {FollowEvent[]}
     */
    function listEvents(snapshots, names, list) {
        /** @type {FollowEvent[]} */
        const events = [];
        // Date of the last known follow.
        /** @type {number | null} */
        let known = null;
        /** @type {FollowEvent | null} */
        let last = null;
        let at = 0;

        /**
         * `at` only sorts: the events of a list never go back in time.
         *
         * @param {FollowEventType} type
         * @param {EventTime & { reason?: GoneReason | '' }} details
         * @param {number} moment
         */
        const add = (type, details, moment) => {
            at = Math.max(at, details.time || moment);
            last = Object.assign({ list: list, type: type, at: at }, details);
            events.push(last);
        };

        snapshots.forEach((snapshot, index) => {
            const previous = snapshots[index - 1] || null;
            const timestamp = snapshot.lists[list].get(names[index]);
            const isPresent = timestamp !== undefined;
            const wasPresent = index > 0 && previous.lists[list].has(names[index - 1]);
            const time = (timestamp || 0) * 1000;
            const moment = momentOf(snapshot);
            const start = (/** @type {FollowEventType} */ type) => add(type, time ? { time: time } : { from: previous, to: snapshot }, moment);

            if (isPresent && !wasPresent) {
                if (known && time === known && last) {
                    // Same date as before: it was the account that was missing, not the follow.
                    last.type = 'missing';
                    delete last.reason;
                    add('reappeared', { from: previous, to: snapshot }, moment);
                } else {
                    start(known === null ? 'started' : 'restarted');
                }
            } else if (isPresent && known && time > known) {
                const again = { time: time };

                add('stopped', { from: momentOf(previous) < time ? previous : again, to: again }, time);
                start('restarted');
            } else if (!isPresent && wasPresent) {
                const stopped = list === 'following' ? unfollowTime(names[index], previous, snapshot) : 0;
                const wasFollowed = previous.lists.following.has(names[index - 1]) && !snapshot.lists.following.has(names[index]);
                /** @type {GoneReason | ''} */
                const reason = wasFollowed ? goneReason(names[index], previous.time, snapshot) : '';

                // It is your choice only when Instagram lists it as such.
                add(list === 'following' && reason !== 'unfollowed' ? 'missing' : 'stopped', Object.assign(
                    { reason: reason },
                    stopped ? { time: stopped } : { from: previous, to: snapshot }
                ), moment);
            }

            if (isPresent) {
                known = time;
            }
        });

        return events;
    }

    /**
     * The history of an account through all the snapshots, oldest first.
     *
     * An event has the exact `time` (milliseconds) when the export tells it.
     * Otherwise it happened between `from` and `to`: snapshots, or objects with
     * only a `time`. `from` is null when nothing is known before `to`.
     *
     * @type {AnalysisModule['accountHistory']}
     */
    function accountHistory(snapshots, username, rejected) {
        const traced = traceNames(snapshots, username, rejected);
        const names = traced.names;
        /** @type {Set<number>} */
        const requests = new Set();

        snapshots.forEach((snapshot, index) => {
            const timestamp = snapshot.lists.pendingRequests && snapshot.lists.pendingRequests.get(names[index]);

            if (timestamp) {
                requests.add(timestamp * 1000);
            }
        });

        /** @type {HistoryEvent[]} */
        const events = [
            ...[...requests].map((time) => ({ type: /** @type {const} */ ('requested'), at: time, time: time })),
            ...listEvents(snapshots, names, 'followers'),
            ...listEvents(snapshots, names, 'following'),
            ...traced.renames.map((item) => ({
                type: /** @type {const} */ ('renamed'),
                at: momentOf(snapshots[item.index]),
                from: snapshots[item.index - 1],
                to: snapshots[item.index],
                rename: item.rename
            }))
        ];

        return { username: names[names.length - 1] || username, events: events.sort((a, b) => a.at - b.at) };
    }

    App.analysis = {
        DELETED_PREFIX: DELETED_PREFIX,
        momentOf: momentOf,
        profileUrl: profileUrl,
        renameKey: renameKey,
        detectRenames: detectRenames,
        describe: describe,
        compare: compare,
        checkUnfollow: checkUnfollow,
        accountHistory: accountHistory
    };
}(globalThis.App));
