/**
 * Markers belong to an account, not to a snapshot, so they last over time.
 *
 * Removed markers are kept with an empty status: when an older markers file is
 * read again, the most recent change wins and the marker does not come back.
 */
(function (App) {
    'use strict';

    const STATUSES = ['', 'whitelist', 'unfollow', 'later', 'deactivated'];
    const MAX_NOTE = 500;
    const markers = new Map();
    const renames = new Map();

    const recordKey = (account, name) => account + '|' + name;
    const isTime = (value) => Number.isFinite(value) && value >= 0;

    function isActive(marker) {
        return Boolean(marker && (marker.status || marker.note));
    }

    /** Adds records that are newer than the known ones; returns those accepted. */
    function merge(target, records, nameOf) {
        return records.filter((record) => {
            const key = recordKey(record.account, nameOf(record));
            const known = target.get(key);

            if (known && known.updatedAt >= record.updatedAt) {
                return false;
            }

            target.set(key, record);

            return true;
        });
    }

    const mergeMarkers = (records) => merge(markers, records, (record) => record.username);
    const mergeRenames = (records) => merge(renames, records, (record) => record.key);

    function get(account, username) {
        return markers.get(recordKey(account, username));
    }

    function active(account) {
        return [...markers.values()].filter((item) => item.account === account && isActive(item));
    }

    async function save(records) {
        records.forEach((record) => markers.set(recordKey(record.account, record.username), record));
        await App.storage.putAll('markers', records);
    }

    /** The record of an account once `changes` are applied, not saved yet. */
    function changed(account, username, changes, snapshotTime) {
        const known = get(account, username) || { status: '', note: '', markedAt: 0, snapshotTime: 0 };
        const now = Date.now();
        const record = Object.assign({}, known, changes, { account: account, username: username, updatedAt: now });

        if (record.status !== known.status) {
            record.markedAt = now;
            record.snapshotTime = snapshotTime;
        }

        return record;
    }

    /** Applies `changes` (status and/or note). `snapshotTime` is the latest snapshot. */
    function update(account, username, changes, snapshotTime) {
        return save([changed(account, username, changes, snapshotTime)]);
    }

    /**
     * Gives the same status to many accounts, or removes it when empty. Notes are kept.
     * Accounts that already have that status are not touched. Returns the previous
     * records of the others, to be given to `restoreAll` if the user changes their mind.
     */
    async function setStatus(account, usernames, status, snapshotTime) {
        const empty = { status: '', note: '', markedAt: 0, snapshotTime: 0 };
        const previous = usernames
            .map((username) => get(account, username) || Object.assign({ account: account, username: username }, empty))
            .filter((item) => item.status !== status);

        await save(previous.map((item) => changed(account, item.username, { status: status }, snapshotTime)));

        return previous;
    }

    /** Puts back a previous record as it was, including when it was marked. */
    function restore(account, username, previous) {
        const empty = { status: '', note: '', markedAt: 0, snapshotTime: 0 };

        return save([Object.assign(empty, previous, { account: account, username: username, updatedAt: Date.now() })]);
    }

    /**
     * Removes every marker and note of an account. Returns the previous records,
     * to be given to `restoreAll` if the user changes their mind.
     */
    async function clear(account) {
        const previous = active(account);
        const now = Date.now();

        await save(previous.map((item) => Object.assign({}, item, { status: '', note: '', updatedAt: now })));

        return previous;
    }

    /** Puts back the records returned by `clear` or `setStatus`. */
    function restoreAll(records) {
        const now = Date.now();

        return save(records.map((item) => Object.assign({}, item, { updatedAt: now })));
    }

    /** Moves a marker to another username, unless the target already has one. */
    async function move(account, from, to) {
        const source = get(account, from);

        if (!isActive(source) || isActive(get(account, to))) {
            return;
        }

        const now = Date.now();

        await save([
            Object.assign({}, source, { username: to, updatedAt: now }),
            Object.assign({}, source, { status: '', note: '', updatedAt: now })
        ]);
    }

    /** `decision` is confirmed, rejected or empty (undecided again). */
    async function decideRename(account, rename, decision) {
        const key = App.analysis.renameKey(rename.from, rename.to);
        const known = renames.get(recordKey(account, key));
        const record = {
            account: account,
            key: key,
            from: rename.from,
            to: rename.to,
            decision: decision,
            updatedAt: Date.now()
        };

        renames.set(recordKey(account, key), record);
        await App.storage.putAll('renames', [record]);

        if (decision === 'confirmed') {
            await move(account, rename.from, rename.to);
        } else if (known && known.decision === 'confirmed') {
            await move(account, rename.to, rename.from);
        }
    }

    function serialize() {
        return JSON.stringify({
            format: App.markersFormat,
            version: 1,
            exportedAt: new Date().toISOString(),
            markers: [...markers.values()],
            renames: [...renames.values()]
        }, null, 2);
    }

    /** Returns null when the file is not a markers file. Invalid records are dropped. */
    function parse(text) {
        let json;

        try {
            json = JSON.parse(text);
        } catch {
            return null;
        }

        if (!json || json.format !== App.markersFormat) {
            return null;
        }

        if (json.version !== 1) {
            throw new App.parser.ImportError('error.newerMarkers');
        }

        const isName = (value) => typeof value === 'string' && App.parser.USERNAME.test(value);
        const list = (value) => (Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []);

        return {
            exportedAt: Date.parse(json.exportedAt) || 0,
            markers: list(json.markers)
                .filter((item) => isName(item.account) && isName(item.username) && STATUSES.includes(item.status)
                    && isTime(item.updatedAt) && isTime(item.markedAt) && isTime(item.snapshotTime))
                .map((item) => ({
                    account: item.account,
                    username: item.username,
                    status: item.status,
                    note: typeof item.note === 'string' ? item.note.slice(0, MAX_NOTE) : '',
                    markedAt: item.markedAt,
                    snapshotTime: item.snapshotTime,
                    updatedAt: item.updatedAt
                })),
            renames: list(json.renames)
                .filter((item) => isName(item.account) && isName(item.from) && isName(item.to)
                    && ['', 'confirmed', 'rejected'].includes(item.decision) && isTime(item.updatedAt))
                .map((item) => ({
                    account: item.account,
                    key: App.analysis.renameKey(item.from, item.to),
                    from: item.from,
                    to: item.to,
                    decision: item.decision,
                    updatedAt: item.updatedAt
                }))
        };
    }

    App.markers = {
        MAX_NOTE: MAX_NOTE,
        isActive: isActive,
        active: active,
        get: get,
        update: update,
        setStatus: setStatus,
        restore: restore,
        clear: clear,
        restoreAll: restoreAll,
        decideRename: decideRename,
        serialize: serialize,
        parse: parse,

        load(records) {
            mergeMarkers(records.markers);
            mergeRenames(records.renames);
        },

        /** Merges the content of a markers file and saves what is new. */
        async importFile(content) {
            const newMarkers = mergeMarkers(content.markers);
            const newRenames = mergeRenames(content.renames);

            await App.storage.putAll('markers', newMarkers);
            await App.storage.putAll('renames', newRenames);

            return newMarkers.length + newRenames.length;
        },

        decision(account, rename) {
            const record = renames.get(recordKey(account, App.analysis.renameKey(rename.from, rename.to)));

            return record ? record.decision : '';
        },

        rejectedKeys(account) {
            return new Set([...renames.values()]
                .filter((item) => item.account === account && item.decision === 'rejected')
                .map((item) => item.key));
        },

        /** How many changes were made after `time`. */
        changedSince(time) {
            return [...markers.values(), ...renames.values()].filter((item) => item.updatedAt > time).length;
        }
    };
}(globalThis.App));
