/**
 * Pure functions that compute lists and differences. No DOM, no storage.
 */
(function (App) {
    'use strict';

    // Instagram keeps about 60 days of "recently unfollowed"; stay on the safe side.
    const RECENT_WINDOW_MS = 55 * 24 * 60 * 60 * 1000;
    const DELETED_PREFIX = '__deleted__';

    /** Entries of `source` that are not in `other`, as rows. */
    function missingFrom(source, other) {
        const rows = [];

        source.forEach((timestamp, username) => {
            if (!other.has(username)) {
                rows.push({ username: username, timestamp: timestamp });
            }
        });

        return rows;
    }

    function toRows(map) {
        return missingFrom(map, new Map());
    }

    function renameKey(from, to) {
        return from + '>' + to;
    }

    /**
     * The export has no user id, but a renamed account keeps the date of the
     * follow, to the second. A pair is reported only when that date matches
     * exactly one missing and one new username.
     */
    function detectRenames(base, current) {
        const found = new Map();

        ['followers', 'following'].forEach((name) => {
            const gone = new Map();
            const added = new Map();
            const collect = (rows, target) => rows.forEach((row) => {
                if (row.timestamp) {
                    target.set(row.timestamp, (target.get(row.timestamp) || []).concat(row.username));
                }
            });

            collect(missingFrom(base.lists[name], current.lists[name]), gone);
            collect(missingFrom(current.lists[name], base.lists[name]), added);

            gone.forEach((fromNames, timestamp) => {
                const toNames = added.get(timestamp) || [];

                if (fromNames.length !== 1 || toNames.length !== 1) {
                    return;
                }

                const from = fromNames[0];
                const to = toNames[0];
                const stillThere = current.lists.followers.has(from) || current.lists.following.has(from);
                const alreadyThere = base.lists.followers.has(to) || base.lists.following.has(to);

                if (!stillThere && !alreadyThere) {
                    found.set(renameKey(from, to), { from: from, to: to, timestamp: timestamp });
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

    /** Lists that need a single snapshot. */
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

    /** Lists that need two snapshots. `rejected` holds the keys of refused renames. */
    function compare(base, current, rejected) {
        const renames = detectRenames(base, current).filter((item) => !rejected.has(renameKey(item.from, item.to)));
        const oldNames = new Set(renames.map((item) => item.from));
        const newNames = new Set(renames.map((item) => item.to));
        const gone = (name) => missingFrom(base.lists[name], current.lists[name])
            .filter((row) => !oldNames.has(row.username));
        const added = (name) => missingFrom(current.lists[name], base.lists[name])
            .filter((row) => !newNames.has(row.username));

        return {
            lostFollowers: gone('followers').map((row) => Object.assign(row, {
                vanished: base.lists.following.has(row.username)
                    && !current.lists.following.has(row.username)
                    && goneReason(row.username, base.time, current) === 'vanished'
            })),
            newFollowers: added('followers'),
            returnedFollowers: toRows(current.lists.followers)
                .filter((row) => base.lists.followers.has(row.username)
                    && row.timestamp > base.lists.followers.get(row.username)),
            stoppedFollowing: gone('following').map((row) => Object.assign(row, {
                reason: goneReason(row.username, base.time, current)
            })),
            newFollowing: added('following')
        };
    }

    /**
     * Checks a "to unfollow" marker against the latest snapshot:
     *   waiting | pending | refollowed | renamed | unfollowed | vanished | unknown
     */
    function checkUnfollow(username, marker, latest, renamedFrom) {
        if (!latest || latest.time <= marker.snapshotTime) {
            return 'waiting';
        }

        if (latest.lists.following.has(username)) {
            return latest.lists.following.get(username) * 1000 > marker.markedAt ? 'refollowed' : 'pending';
        }

        return renamedFrom.has(username) ? 'renamed' : goneReason(username, marker.snapshotTime, latest);
    }

    /**
     * The name an account had in each snapshot, and the changes between them.
     * It starts from the last snapshot that has `username` and follows the
     * renames that were not refused, in both directions.
     */
    function traceNames(snapshots, username, rejected) {
        const isIn = (snapshot) => ['followers', 'following', 'pendingRequests']
            .some((name) => snapshot.lists[name] && snapshot.lists[name].has(username));
        const start = snapshots.findLastIndex(isIn);
        const names = snapshots.map(() => username);
        const renames = [];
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
     */
    function listEvents(snapshots, names, list) {
        const events = [];
        let known = null;
        let last = null;
        let at = 0;

        // `at` only sorts: the events of a list never go back in time.
        const add = (type, details) => {
            at = Math.max(at, details.time || details.to.time);
            last = Object.assign({ list: list, type: type, at: at }, details);
            events.push(last);
        };

        snapshots.forEach((snapshot, index) => {
            const previous = snapshots[index - 1] || null;
            const timestamp = snapshot.lists[list].get(names[index]);
            const isPresent = timestamp !== undefined;
            const wasPresent = index > 0 && previous.lists[list].has(names[index - 1]);
            const time = (timestamp || 0) * 1000;
            const start = (type) => add(type, time ? { time: time } : { from: previous, to: snapshot });

            if (isPresent && !wasPresent) {
                if (known && time && time === known) {
                    // Same date as before: it was the account that was missing, not the follow.
                    last.type = 'missing';
                    delete last.reason;
                    add('reappeared', { from: previous, to: snapshot });
                } else {
                    start(known === null ? 'started' : 'restarted');
                }
            } else if (isPresent && known && time > known) {
                const again = { time: time };

                add('stopped', { from: previous.time < time ? previous : again, to: again });
                start('restarted');
            } else if (!isPresent && wasPresent) {
                const recent = list === 'following' ? snapshot.lists.recentlyUnfollowed : null;
                const stopped = ((recent && recent.get(names[index])) || 0) * 1000;
                const isExact = stopped > previous.time && stopped <= snapshot.time;
                const wasFollowed = previous.lists.following.has(names[index - 1]) && !snapshot.lists.following.has(names[index]);
                const reason = wasFollowed ? goneReason(names[index], previous.time, snapshot) : '';

                // It is your choice only when Instagram lists it as such.
                add(list === 'following' && reason !== 'unfollowed' ? 'missing' : 'stopped', Object.assign(
                    { reason: reason },
                    isExact ? { time: stopped } : { from: previous, to: snapshot }
                ));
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
     */
    function accountHistory(snapshots, username, rejected) {
        const traced = traceNames(snapshots, username, rejected);
        const names = traced.names;
        const requests = new Set();

        snapshots.forEach((snapshot, index) => {
            const timestamp = snapshot.lists.pendingRequests && snapshot.lists.pendingRequests.get(names[index]);

            if (timestamp) {
                requests.add(timestamp * 1000);
            }
        });

        const events = [
            ...[...requests].map((time) => ({ type: 'requested', at: time, time: time })),
            ...listEvents(snapshots, names, 'followers'),
            ...listEvents(snapshots, names, 'following'),
            ...traced.renames.map((item) => ({
                type: 'renamed',
                at: snapshots[item.index].time,
                from: snapshots[item.index - 1],
                to: snapshots[item.index],
                rename: item.rename
            }))
        ];

        return { username: names[names.length - 1] || username, events: events.sort((a, b) => a.at - b.at) };
    }

    App.analysis = {
        DELETED_PREFIX: DELETED_PREFIX,
        renameKey: renameKey,
        detectRenames: detectRenames,
        describe: describe,
        compare: compare,
        checkUnfollow: checkUnfollow,
        accountHistory: accountHistory
    };
}(globalThis.App));
