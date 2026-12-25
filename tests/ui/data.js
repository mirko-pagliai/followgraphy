'use strict';

const { exportFile, AUDIENCE, audienceJson, likedPost, comment, follower, followed, labelled } = require('../helpers.js');

const seconds = (date) => Date.parse(date + 'T10:00:00Z') / 1000;

/** A file as Playwright wants it. */
const upload = (name, content) => ({ name: name, mimeType: 'application/octet-stream', buffer: Buffer.from(content) });

/** A JSON export. `followers`, `following` and `pending` map usernames to dates; the other lists are optional. */
async function jsonExport(account, date, { followers, following, pending = {}, closeFriends, favorites, audience, likes, comments, unfollowed }) {
    const entries = (list, build) => Object.entries(list).map(([username, day]) => build(username, seconds(day)));
    const file = await exportFile('instagram-' + account + '-' + date + '-demo.zip', {
        'followers_1.json': entries(followers, follower),
        'following.json': { relationships_following: entries(following, followed) },
        'pending_follow_requests.json': { relationships_follow_requests_sent: entries(pending, follower) },
        ...(unfollowed && { 'recently_unfollowed_profiles.json': entries(unfollowed, labelled) }),
        ...(closeFriends && { 'close_friends.json': entries(closeFriends, labelled) }),
        ...(likes && { 'your_instagram_activity/likes/liked_posts.json': likes.map((username) => likedPost(username, '')) }),
        ...(comments && { 'your_instagram_activity/comments/post_comments_1.json': comments.map((username) => comment('Nice!', username)) }),
        ...(audience && { 'logged_information/past_instagram_insights/audience_insights.json': audienceJson(audience) }),
        ...(favorites && { 'profiles_you\'ve_favorited.json': entries(favorites, labelled) })
    }, new Date(date + 'T10:00:00Z'));

    return upload(file.name, await file.arrayBuffer());
}

const FOLLOWING = {
    'anna.demo': '2026-03-01',
    'carla.demo': '2026-03-02',
    'dora.demo': '2026-03-03',
    'elio.demo': '2026-03-04',
    'fabio.demo': '2026-03-05'
};

const earlier = () => jsonExport('demo.account', '2026-09-05', {
    followers: { 'anna.demo': '2026-04-01', 'bruno.demo': '2026-04-02', 'carla.demo': '2026-04-03', 'old.name': '2026-04-04' },
    following: FOLLOWING
});

/** Since the earlier one: carla.demo left, hugo.demo arrived, old.name became new.name, gina.demo was followed. */
const LATER = {
    followers: { 'anna.demo': '2026-04-01', 'bruno.demo': '2026-04-02', 'new.name': '2026-04-04', 'hugo.demo': '2026-09-15' },
    following: { ...FOLLOWING, 'gina.demo': '2026-09-18' },
    pending: { 'piero.demo': '2026-09-19' }
};

const later = () => jsonExport('demo.account', '2026-09-20', LATER);

/** After the other two: only anna.demo and dora.demo are still followed. */
const latest = () => jsonExport('demo.account', '2026-10-01', {
    followers: { 'anna.demo': '2026-04-01' },
    following: { 'anna.demo': '2026-03-01', 'dora.demo': '2026-03-03' }
});

const otherAccount = () => jsonExport('other.account', '2026-08-01', {
    followers: { 'anna.demo': '2026-04-01' },
    following: { 'zeno.demo': '2026-04-01' }
});

/** More accounts than a list shows at once: user000.demo, user001.demo... */
const longList = (count) => jsonExport('long.account', '2026-09-20', {
    followers: { 'anna.demo': '2026-04-01' },
    following: Object.fromEntries(Array.from({ length: count }, (_, i) => ['user' + String(i).padStart(3, '0') + '.demo', '2026-03-01']))
});

/**
 * Accounts for the charts. All followed on 1 June: 27 follow back, one each day but
 * the first three together, one already followed, and two never did.
 */
const trends = () => {
    const name = (index) => 'user' + String(index).padStart(2, '0') + '.demo';
    const june = (index) => '2026-06-' + String(index).padStart(2, '0');
    const followers = Object.fromEntries(Array.from({ length: 27 }, (_, i) => [name(i), june(Math.max(2, i))]));
    const following = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [name(i), june(1)]));

    return jsonExport('trends.account', '2026-09-23', { followers: { ...followers, [name(27)]: '2025-05-10' }, following });
};

/** The later one, with the lists of the accounts to keep. */
const withCloseLists = () => jsonExport('demo.account', '2026-09-20', {
    ...LATER,
    closeFriends: { 'dora.demo': '2026-05-01' },
    favorites: { 'dora.demo': '2026-05-01', 'elio.demo': '2026-05-02' }
});

const withInteractions = () => jsonExport('demo.account', '2026-09-20', {
    ...LATER,
    likes: ['elio.demo', 'elio.demo', 'fabio.demo'],
    comments: ['elio.demo']
});

/** dora.demo and elio.demo are no longer followed, but the date of elio.demo is before the earlier snapshot. */
const withUnfollowed = () => jsonExport('demo.account', '2026-09-20', {
    ...LATER,
    following: { 'anna.demo': '2026-03-01', 'carla.demo': '2026-03-02', 'fabio.demo': '2026-03-05' },
    unfollowed: { 'dora.demo': '2026-09-12', 'elio.demo': '2026-04-01' }
});

const withAudience = () => jsonExport('demo.account', '2026-09-20', { ...LATER, audience: AUDIENCE });

/** The other format of Instagram, which the app does not read. */
async function htmlExport() {
    const file = await exportFile('instagram-demo.account-2026-10-01-html.zip', { 'followers_1.html': '<main></main>' });

    return upload(file.name, await file.arrayBuffer());
}

module.exports = { upload, earlier, later, withCloseLists, withInteractions, withUnfollowed, withAudience, otherAccount, longList, trends, latest, htmlExport };
