/**
 * Persistence in the browser (IndexedDB). When it is not available the app
 * still works, but keeps everything in memory only.
 */
(function (App) {
    'use strict';

    const STORES = ['snapshots', 'markers', 'renames', 'settings'];
    let database = null;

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

    /** Runs `action` in a transaction and resolves once it is really committed. */
    function run(store, mode, action) {
        if (!database) {
            return Promise.resolve([]);
        }

        return new Promise((resolve, reject) => {
            const transaction = database.transaction(store, mode);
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
            } catch (error) {
                database = null;
            }

            return database !== null;
        },

        async loadAll() {
            const result = {};

            for (const store of STORES) {
                result[store] = await run(store, 'readonly', (target) => target.getAll());
            }

            return result;
        },

        putAll(store, records) {
            return run(store, 'readwrite', (target) => {
                records.forEach((record) => target.put(record));
            });
        },

        remove(store, key) {
            return run(store, 'readwrite', (target) => {
                target.delete(key);
            });
        }
    };
}(globalThis.App));
