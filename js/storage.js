/**
 * Persistence in the browser (IndexedDB). When it is not available the app
 * still works, but keeps everything in memory only.
 */
(function (App) {
    'use strict';

    /** @type {IDBDatabase | null} */
    let database = null;

    /** @returns {Promise<IDBDatabase>} */
    function open() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(App.databaseName, 1);

            request.onupgradeneeded = () => {
                request.result.createObjectStore('snapshots', { keyPath: 'id' });
                request.result.createObjectStore('markers', { keyPath: ['account', 'username'] });
                request.result.createObjectStore('renames', { keyPath: ['account', 'key'] });
                request.result.createObjectStore('settings', { keyPath: 'name' });
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Runs `action` in a transaction and resolves once it is really committed,
     * with the result of the request if there is one. Without a database it does nothing.
     *
     * @template T
     * @param {keyof SavedData} store
     * @param {IDBTransactionMode} mode
     * @param {(target: IDBObjectStore) => IDBRequest<T> | void} action
     * @returns {Promise<T | undefined>}
     */
    function run(store, mode, action) {
        const opened = database;

        if (!opened) {
            return Promise.resolve(undefined);
        }

        return new Promise((resolve, reject) => {
            const transaction = opened.transaction(store, mode);
            const request = action(transaction.objectStore(store));

            transaction.oncomplete = () => resolve(request ? request.result : undefined);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    }

    App.storage = {
        /** Returns false when data will not survive closing the page. */
        async init() {
            try {
                database = await open();
            } catch {
                database = null;
            }

            return database !== null;
        },

        async loadAll() {
            const all = async (/** @type {keyof SavedData} */ store) =>
                await run(store, 'readonly', (target) => target.getAll()) || [];

            return {
                snapshots: await all('snapshots'),
                markers: await all('markers'),
                renames: await all('renames'),
                settings: await all('settings')
            };
        },

        putAll(store, records) {
            return run(store, 'readwrite', (target) => {
                records.forEach((record) => target.put(record));
            });
        },

        remove(store, keys) {
            return run(store, 'readwrite', (target) => {
                keys.forEach((key) => target.delete(key));
            });
        }
    };
}(globalThis.App));
