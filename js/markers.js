/**
 * Markers belong to an account, not to a snapshot, so they last over time.
 *
 * Removed markers are kept with an empty status: when an older markers file is
 * read again, the most recent change wins and the marker does not come back.
 */
(function (App) {
    'use strict';

    /** @type {Marker['status'][]} */
    const STATUSES = ['', 'whitelist', 'unfollow', 'later', 'deactivated'];
    const MAX_NOTE = 500;
    /** @type {Map<string, Marker>} */
    const markers = new Map();
    /** @type {Map<string, RenameRecord>} */
    const renames = new Map();

    const recordKey = (/** @type {string} */ account, /** @type {string} */ name) => account + '|' + name;
    const isTime = (/** @type {number} */ value) => Number.isFinite(value) && value >= 0;

    /**
     * @param {string} account
     * @param {string} username
     * @returns {Marker}
     */
    function emptyMarker(account, username) {
        return { account: account, username: username, status: '', note: '', markedAt: 0, snapshotTime: 0, updatedAt: 0 };
    }

    /** @type {MarkersModule['isActive']} */
    function isActive(marker) {
        return Boolean(marker && (marker.status || marker.note));
    }

    /**
     * Adds records that are newer than the known ones; returns those accepted.
     *
     * @template {Marker | RenameRecord} T
     * @param {Map<string, T>} target
     * @param {T[]} records
     * @param {(record: T) => string} nameOf
     * @returns {T[]}
     */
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

    const mergeMarkers = (/** @type {Marker[]} */ records) => merge(markers, records, (record) => record.username);
    const mergeRenames = (/** @type {RenameRecord[]} */ records) => merge(renames, records, (record) => record.key);

    /** @type {MarkersModule['get']} */
    function get(account, username) {
        return markers.get(recordKey(account, username));
    }

    /** @type {MarkersModule['active']} */
    function active(account) {
        return [...markers.values()].filter((item) => item.account === account && isActive(item));
    }

    /** @param {Marker[]} records */
    async function save(records) {
        records.forEach((record) => markers.set(recordKey(record.account, record.username), record));
        await App.storage.putAll('markers', records);
    }

    /**
     * The record of an account once `changes` are applied, not saved yet.
     *
     * @param {string} account
     * @param {string} username
     * @param {MarkerChanges} changes
     * @param {number} snapshotTime
     * @returns {Marker}
     */
    function changed(account, username, changes, snapshotTime) {
        const known = get(account, username) || emptyMarker(account, username);
        const now = Date.now();
        const record = Object.assign({}, known, changes, { account: account, username: username, updatedAt: now });

        if (record.status !== known.status) {
            record.markedAt = now;
            record.snapshotTime = snapshotTime;
        }

        return record;
    }

    /**
     * Applies `changes` (status and/or note). `snapshotTime` is the latest snapshot.
     *
     * @type {MarkersModule['update']}
     */
    function update(account, username, changes, snapshotTime) {
        return save([changed(account, username, changes, snapshotTime)]);
    }

    /**
     * Gives the same status to many accounts, or removes it when empty. Notes are kept.
     * Accounts that already have that status are not touched. Returns the previous
     * records of the others, to be given to `restoreAll` if the user changes their mind.
     *
     * @type {MarkersModule['setStatus']}
     */
    async function setStatus(account, usernames, status, snapshotTime) {
        const previous = usernames
            .map((username) => get(account, username) || emptyMarker(account, username))
            .filter((item) => item.status !== status);

        await save(previous.map((item) => changed(account, item.username, { status: status }, snapshotTime)));

        return previous;
    }

    /**
     * Puts back a previous record as it was, including when it was marked.
     *
     * @type {MarkersModule['restore']}
     */
    function restore(account, username, previous) {
        return save([Object.assign(emptyMarker(account, username), previous, { account: account, username: username, updatedAt: Date.now() })]);
    }

    /**
     * Removes every marker and note of an account. Returns the previous records,
     * to be given to `restoreAll` if the user changes their mind.
     *
     * @type {MarkersModule['clear']}
     */
    async function clear(account) {
        const previous = active(account);
        const now = Date.now();

        await save(previous.map((item) => Object.assign({}, item, { status: '', note: '', updatedAt: now })));

        return previous;
    }

    /**
     * Puts back the records returned by `clear` or `setStatus`.
     *
     * @type {MarkersModule['restoreAll']}
     */
    function restoreAll(records) {
        const now = Date.now();

        return save(records.map((item) => Object.assign({}, item, { updatedAt: now })));
    }

    /**
     * Moves a marker to another username, unless the target already has one.
     *
     * @param {string} account
     * @param {string} from
     * @param {string} to
     */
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

    /**
     * `decision` is confirmed, rejected or empty (undecided again).
     *
     * @type {MarkersModule['decideRename']}
     */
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

    /** @type {MarkersModule['serialize']} */
    function serialize() {
        return JSON.stringify({
            format: App.markersFormat,
            version: 1,
            exportedAt: new Date().toISOString(),
            markers: [...markers.values()],
            renames: [...renames.values()]
        }, null, 2);
    }

    /**
     * Returns null when the file is not a markers file. Invalid records are dropped.
     *
     * @type {MarkersModule['parse']}
     */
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

        const isName = (/** @type {unknown} */ value) => typeof value === 'string' && App.parser.USERNAME.test(value);
        const list = (/** @type {unknown} */ value) => (Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []);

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
