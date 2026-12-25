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
    const HTML_PAIR = '<tr><td[^>]*>([^<]*)<\\/td><td[^>]*>([^<]*)<\\/td><\\/tr>';
    const HTML_GROUP = new RegExp('<table[^>]*>(?:' + HTML_PAIR + ')+<\\/table>', 'g');

    /** @typedef {[label: string, value: string][]} Group */

    /**
     * The smallest groups of labels and values of a post: its owner, its hashtags, its partner.
     *
     * @param {ExportEntry | string} entry
     * @returns {Group[]}
     */
    function groupsOf(entry) {
        const groups = typeof entry === 'string'
            ? [...entry.matchAll(HTML_GROUP)].map(([table]) => [...table.matchAll(new RegExp(HTML_PAIR, 'g'))]
                    .map((match) => /** @type {[string, string]} */ ([match[1], match[2]])))
            : (entry.label_values || []).flatMap((item) => item.dict || [])
                    .map((item) => (item.dict || []).map((pair) => /** @type {[string, string]} */ ([pair.label || '', pair.value || ''])));

        return groups.filter((group) => group.length);
    }

    /**
     * The owner of a post has a name and then a username, while a hashtag has only
     * a name. HTML leaves out empty names, so the label is learned from the others.
     *
     * @param {(ExportEntry | string)[]} entries
     * @returns {string[]}
     */
    function ownersOf(entries) {
        const posts = entries.map(groupsOf);
        const complete = posts.flat().find((group) => group.length > 1);
        const label = complete && complete[complete.length - 1][0];

        // The partner comes after the owner.
        return posts.map((groups) => groups.map((group) => group[group.length - 1]).find((pair) => pair[0] === label))
            .map((pair) => (pair ? pair[1] : ''));
    }

    /**
     * Who wrote what the comment is about: the last value, after the comment itself.
     *
     * @param {ExportEntry | string} entry
     */
    function commentedAccount(entry) {
        const values = typeof entry === 'string'
            ? App.htmlReader.readValues(entry)
            : Object.values(entry.string_map_data || {}).map((item) => item.value).filter(Boolean);

        return values.length > 1 ? values[values.length - 1] : '';
    }

    /** @param {ExportEntry | string} entry */
    function titleOf(entry) {
        return typeof entry === 'string' ? (/<h2\b[^>]*>([^<]*)/.exec(entry) || [])[1] : entry.title;
    }

    /** @type {InteractionsModule['read']} */
    function read(files, known) {
        /** @type {InteractionMap} */
        const found = new Map();

        for (const { shape, counts, entries } of files) {
            const usernames = shape === 'owner' ? ownersOf(entries) : entries.map(shape === 'title' ? titleOf : commentedAccount);

            for (const username of usernames) {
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
