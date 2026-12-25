/**
 * Turns an Instagram export (zip) into a normalized snapshot.
 *
 * The shape of a snapshot is the type Snapshot, in types/app.d.ts.
 *
 * HTML exports have no seconds: their timestamps are rounded down to the minute.
 */
(function (App) {
    'use strict';

    const MAX_ZIP_BYTES = 500 * 1024 * 1024;
    const FILE_NAME = /^instagram-([A-Za-z0-9._]+)-(\d{4}-\d{2}-\d{2})(?:[-. ]|$)/;
    const USERNAME = /^[A-Za-z0-9._]{1,64}$/;
    // Labels are localized; when unknown, the username is the last label.
    const USERNAME_LABELS = ['username', 'nome utente', 'nombre de usuario', 'benutzername', 'nom d’utilisateur', 'nom d\'utilisateur'];

    // Followers can be split in several files: followers_1, followers_2...
    /** @type {Record<ListName, RegExp>} */
    const LIST_FILES = {
        followers: /(?:^|\/)followers_\d+$/,
        following: /(?:^|\/)following(?:_\d+)?$/,
        recentlyUnfollowed: /(?:^|\/)recently_unfollowed_(?:profiles|accounts)$/,
        pendingRequests: /(?:^|\/)pending_follow_requests$/,
        closeFriends: /(?:^|\/)close_friends$/,
        // The apostrophe of "you've" may be written in more than one way.
        favorites: /(?:^|\/)profiles_you[^/]{0,6}ve_favorited$/
    };

    const AUDIENCE_FILE = /(?:^|\/)audience_insights$/;

    /** Expected problem with a file. `code` is the key of the translated message. */
    class ImportError extends Error {
        /**
         * @param {string} code
         * @param {MessageParams} [params]
         */
        constructor(code, params) {
            super(code);
            this.code = code;
            this.params = params || {};
        }
    }

    /**
     * Instagram writes UTF-8 bytes as if they were Latin-1 characters.
     *
     * @type {ParserModule['fixEncoding']}
     */
    function fixEncoding(text) {
        if (!/[\u0080-\u00ff]/.test(text) || /[\u0100-\uffff]/.test(text)) {
            return text;
        }

        try {
            return new TextDecoder('utf-8', { fatal: true })
                .decode(Uint8Array.from(text, (char) => char.charCodeAt(0)));
        } catch {
            return text;
        }
    }

    /** @param {NonNullable<ExportEntry['label_values']>} labels */
    function usernameFromLabels(labels) {
        const known = labels.find((item) => item && typeof item.label === 'string'
            && USERNAME_LABELS.includes(fixEncoding(item.label).toLowerCase()));
        const item = known || labels[labels.length - 1];

        return item ? item.value : '';
    }

    /** @param {string | undefined} href */
    function usernameFromHref(href) {
        const match = /instagram\.com\/(?:_u\/)?([A-Za-z0-9._]+)/.exec(href || '');

        return match ? match[1] : '';
    }

    /**
     * Reads one entry, whichever of the known shapes it has.
     *
     * @param {ExportEntry} entry
     * @returns {{ username: string, timestamp: number } | null}
     */
    function readEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            return null;
        }

        const data = Array.isArray(entry.string_list_data) ? entry.string_list_data[0] || {} : {};
        const username = Array.isArray(entry.label_values)
            ? usernameFromLabels(entry.label_values)
            : data.value || entry.title || usernameFromHref(data.href);

        if (typeof username !== 'string' || !USERNAME.test(username)) {
            return null;
        }

        return { username: username, timestamp: Number(data.timestamp || entry.timestamp) || 0 };
    }

    /**
     * The list is either the root itself or the only array inside the root object.
     *
     * @param {unknown} json
     * @returns {ExportEntry[]}
     */
    function findEntries(json) {
        if (Array.isArray(json)) {
            return json;
        }

        const found = json && typeof json === 'object' ? Object.values(json).find(Array.isArray) : null;

        if (!found) {
            throw new ImportError('error.unknownList');
        }

        return found;
    }

    /**
     * Entries of one file of the export, in the shape they have in JSON.
     *
     * @param {string} text
     * @param {ExportFormat} format
     * @param {string} fileName
     * @returns {ExportEntry[]}
     */
    function parseEntries(text, format, fileName) {
        if (format === 'html') {
            const found = App.htmlReader.readEntries(text);

            if (!found) {
                throw new ImportError('error.unknownList');
            }

            if (found.some((entry) => (entry.string_list_data ? entry.string_list_data[0] : entry).timestamp === null)) {
                throw new ImportError('error.htmlDates');
            }

            return found;
        }

        let json;

        try {
            json = JSON.parse(text);
        } catch {
            throw new ImportError('error.badJson', { entry: fileName });
        }

        return findEntries(json);
    }

    /**
     * The insights are an extra: if they cannot be read, the snapshot is good anyway.
     *
     * @param {string} text
     * @param {ExportFormat} format
     */
    function parseAudience(text, format) {
        if (format === 'html') {
            return App.audience.read(App.htmlReader.readValues(text));
        }

        try {
            /** @type {{ value: string }[]} */
            const items = Object.values(findEntries(JSON.parse(text))[0].string_map_data || {});

            return App.audience.read(items.map((item) => fixEncoding(item.value)));
        } catch {
            return null;
        }
    }

    /**
     * Likes and comments are an extra too: a file that cannot be read is left out.
     *
     * @param {ZipEntry[]} files
     * @param {ExportFormat} format
     * @param {Partial<SnapshotLists>} lists
     */
    async function parseInteractions(files, format, lists) {
        const found = [];

        for (const file of files) {
            const kind = App.interactions.kindOf(file.name.slice(0, -format.length - 1));

            if (kind) {
                const text = await file.async('string');

                try {
                    found.push({ ...kind, entries: format === 'html' ? App.htmlReader.readBlocks(text) : findEntries(JSON.parse(text)) });
                } catch {
                    // Nothing to tell: the lists are what matters.
                }
            }
        }

        return found.length ? App.interactions.read(found, new Set(Object.values(lists).flatMap((list) => [...list.keys()]))) : null;
    }

    /**
     * FNV-1a hash: enough to recognize two copies of the same export.
     *
     * @param {string} text
     * @returns {string}
     */
    function hash(text) {
        let value = 0x811c9dc5;

        for (let i = 0; i < text.length; i += 1) {
            value = Math.imul(value ^ text.charCodeAt(i), 0x01000193);
        }

        return (value >>> 0).toString(16).padStart(8, '0');
    }

    /** @type {ParserModule['parseZip']} */
    async function parseZip(file) {
        if (file.size > MAX_ZIP_BYTES) {
            throw new ImportError('error.tooLarge');
        }

        let zip;

        try {
            zip = await JSZip.loadAsync(await file.arrayBuffer());
        } catch {
            throw new ImportError('error.badZip');
        }

        const entries = Object.values(zip.files).filter((entry) => !entry.dir);
        const isFollowers = (/** @type {string} */ extension) => (/** @type {ZipEntry} */ entry) => entry.name.endsWith(extension)
            && LIST_FILES.followers.test(entry.name.slice(0, -extension.length));
        // JSON is more precise: it wins if a zip has both.
        const format = !entries.some(isFollowers('.json')) && entries.some(isFollowers('.html')) ? 'html' : 'json';
        const extension = '.' + format;
        const files = entries.filter((entry) => entry.name.endsWith(extension));
        /** @type {Partial<SnapshotLists>} */
        const lists = {};
        let skipped = 0;
        let generatedAt = 0;

        for (const [name, pattern] of /** @type {[ListName, RegExp][]} */ (Object.entries(LIST_FILES))) {
            for (const entry of files.filter((item) => pattern.test(item.name.slice(0, -extension.length)))) {
                const found = parseEntries(await entry.async('string'), format, entry.name.replace(/^.*\//, ''));

                const list = lists[name] || new Map();

                lists[name] = list;
                generatedAt = Math.max(generatedAt, entry.date ? entry.date.getTime() : 0);

                for (const raw of found) {
                    const item = readEntry(raw);

                    if (item) {
                        list.set(item.username, item.timestamp);
                    } else {
                        skipped += 1;
                    }
                }
            }
        }

        const { followers, following } = lists;

        if (!followers || !following) {
            throw new ImportError('error.noLists');
        }

        const insights = files.find((entry) => AUDIENCE_FILE.test(entry.name.slice(0, -extension.length)));
        const audience = insights ? parseAudience(await insights.async('string'), format) : null;
        const interactions = await parseInteractions(files, format, lists);
        const nameParts = FILE_NAME.exec(file.name);
        const hasZipDate = generatedAt > Date.UTC(2010, 0, 1);
        const time = hasZipDate
            ? generatedAt
            : (nameParts ? Date.parse(nameParts[2] + 'T12:00:00Z') : file.lastModified);
        const account = nameParts ? nameParts[1] : 'unknown';
        const signature = [followers, following]
            .map((list) => [...list].map((pair) => pair.join(':')).join(',')).join('|');

        return {
            id: [account, time, hash(signature)].join('|'),
            account: account,
            time: time,
            date: nameParts ? nameParts[2] : new Date(time).toISOString().slice(0, 10),
            format: format,
            fileName: file.name,
            skipped: skipped,
            lists: { ...lists, followers: followers, following: following },
            ...(audience && { audience: audience }),
            ...(interactions && { interactions: interactions })
        };
    }

    App.parser = { parseZip: parseZip, fixEncoding: fixEncoding, ImportError: ImportError, USERNAME: USERNAME };
}(globalThis.App));
