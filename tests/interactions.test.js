'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { App, exportFile, follower, followed, htmlPage, htmlFollower, htmlFollowed, likedPost, comment, htmlLikedPost, htmlComment } = require('./helpers.js');

const NAME = 'instagram-demo.user-2026-10-01-abc.zip';
const LIKES = 'your_instagram_activity/likes/liked_posts';
const LIKED_COMMENTS = 'your_instagram_activity/likes/liked_comments';
const STORY_LIKES = 'your_instagram_activity/story_interactions/story_likes';
const COMMENTS = 'your_instagram_activity/comments/post_comments_1';
const lists = { 'followers_1.json': [follower('alice.demo', 100)], 'following.json': { relationships_following: [followed('bob_demo', 200)] } };
const expected = new Map([['alice.demo', { likes: 1, comments: 1 }], ['bob_demo', { likes: 3, comments: 0 }]]);

test('counts likes and comments of the accounts in the lists', async () => {
    const snapshot = await App.parser.parseZip(await exportFile(NAME, {
        ...lists,
        [LIKES + '.json']: [likedPost('alice.demo', 'Alice'), likedPost('bob_demo', ''), likedPost('stranger.demo', 'Stranger')],
        [LIKED_COMMENTS + '.json']: { likes_comment_likes: [{ title: 'bob_demo', string_list_data: [{ href: '', value: 'x', timestamp: 1 }] }] },
        [STORY_LIKES + '.json']: [likedPost('bob_demo', 'Bob')],
        // The second one has no owner: its text is not an account.
        [COMMENTS + '.json']: [comment('bob_demo', 'alice.demo'), comment('bob_demo')]
    }));

    assert.deepEqual(snapshot.interactions, expected);
});

test('counts likes and comments in HTML exports', async () => {
    const date = 'Sep 09, 2026 5:30 pm';
    const page = (blocks) => '<main>' + blocks.join('') + '</main>';
    const snapshot = await App.parser.parseZip(await exportFile(NAME, {
        'followers_1.html': htmlPage([htmlFollower('alice.demo', date)]),
        'following.html': htmlPage([htmlFollowed('bob_demo', date)]),
        // Without a name there is only the username.
        [LIKES + '.html']: page([htmlLikedPost('bob_demo', ''), htmlLikedPost('alice.demo', 'Alice'), htmlLikedPost('stranger.demo', 'Stranger')]),
        [LIKED_COMMENTS + '.html']: page([htmlFollower('bob_demo', date).replace(/<div>/, '<div><h2>bob_demo</h2>')]),
        [STORY_LIKES + '.html']: page([htmlLikedPost('bob_demo', 'Bob')]),
        [COMMENTS + '.html']: page([htmlComment('bob_demo', 'alice.demo'), htmlComment('bob_demo')])
    }));

    assert.deepEqual(new Map([...snapshot.interactions].sort()), expected);
});

test('tells no interactions from no data, and survives damaged files', async () => {
    const read = async (files) => (await App.parser.parseZip(await exportFile(NAME, { ...lists, ...files }))).interactions;

    assert.equal(await read({}), undefined);
    assert.equal(await read({ [LIKES + '.json']: '{' }), undefined);
    assert.equal((await read({ [LIKES + '.json']: [] })).size, 0);
});
