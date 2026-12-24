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

    App.analysis = {
        DELETED_PREFIX: DELETED_PREFIX,
        renameKey: renameKey,
        detectRenames: detectRenames,
        describe: describe,
        compare: compare,
        checkUnfollow: checkUnfollow
    };
}(globalThis.App));
