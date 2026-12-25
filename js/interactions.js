/**
 * How much the user interacted with each account: likes to posts, stories and
 * comments, and comments written.
 *
 * Some labels are in the language of Instagram, so accounts are found by the
 * structure of the entries. Only the numbers are kept, never the contents.
 */
(function (App) {
    'use strict';

    /**
     * Files with one entry for each interaction, by path without its extension.
     *
     * @type {{ pattern: RegExp, counts: 'likes' | 'comments', shape: 'owner' | 'title' | 'comment' }[]}
     */
    const FILES = [
        { pattern: /(?:^|\/)likes\/liked_posts(?:_\d+)?$/, counts: 'likes', shape: 'owner' },
        { pattern: /(?:^|\/)likes\/liked_comments(?:_\d+)?$/, counts: 'likes', shape: 'title' },
        { pattern: /(?:^|\/)story_interactions\/story_likes(?:_\d+)?$/, counts: 'likes', shape: 'owner' },
        { pattern: /(?:^|\/)comments\/(?:post_comments|reels_comments|hype)(?:_\d+)?$/, counts: 'comments', shape: 'comment' }
    ];

    /**
     * The owner of a post: among its groups of labels, the first with a name and
     * then a username. Hashtags have only a name, and the partner comes later.
     *
     * @param {ExportEntry} entry
     */
    function ownerOf(entry) {
        const owner = (entry.label_values || []).flatMap((item) => item.dict || [])
            .map((item) => item.dict || []).find((group) => group.length > 1);

        return owner && owner[owner.length - 1].value;
    }

    /**
     * Who wrote what the comment is about: the last value, after the comment itself.
     *
     * @param {ExportEntry} entry
     */
    function commentedAccount(entry) {
        const values = Object.values(entry.string_map_data || {}).map((item) => item.value).filter(Boolean);

        return values.length > 1 ? values[values.length - 1] : '';
    }

    /** How to find the account in each kind of entry. */
    const ACCOUNT_IN = {
        owner: ownerOf,
        title: (/** @type {ExportEntry} */ entry) => entry.title,
        comment: commentedAccount
    };

    /** @type {InteractionsModule['read']} */
    function read(files, known) {
        /** @type {InteractionMap} */
        const found = new Map();

        for (const { shape, counts, entries } of files) {
            for (const username of entries.map(ACCOUNT_IN[shape])) {
                if (username && known.has(username)) {
                    const item = found.get(username) || { likes: 0, comments: 0 };

                    item[counts] += 1;
                    found.set(username, item);
                }
            }
        }

        return found;
    }

    /** @type {InteractionsModule['kindOf']} */
    function kindOf(path) {
        return FILES.find((item) => item.pattern.test(path));
    }

    App.interactions = { kindOf: kindOf, read: read };
}(globalThis.App));
