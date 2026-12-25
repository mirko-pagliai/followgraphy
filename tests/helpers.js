'use strict';

// The app uses classic scripts that attach to globalThis.App: load them in order.
globalThis.JSZip = require('../lib/jszip/jszip.min.js');
['config', 'version', 'i18n', 'locales', 'audience', 'interactions', 'parser', 'analysis', 'trends', 'storage', 'markers', 'csv']
    .forEach((name) => require('../js/' + name + '.js'));

const FOLDER = 'connections/followers_and_following/';

/** Builds an export with invented data. `files` maps file names to JSON content. */
async function exportFile(name, files, date) {
    const zip = new JSZip();

    Object.entries(files).forEach(([path, content]) => {
        zip.file(path.includes('/') ? path : FOLDER + path, typeof content === 'string' ? content : JSON.stringify(content), {
            date: date || new Date('2026-01-10T00:00:00Z')
        });
    });

    return new File([await zip.generateAsync({ type: 'uint8array' })], name);
}

const follower = (username, timestamp) => ({
    title: '',
    media_list_data: [],
    string_list_data: [{ href: 'https://www.instagram.com/' + username, value: username, timestamp: timestamp }]
});

const followed = (username, timestamp) => ({
    title: username,
    string_list_data: [{ href: 'https://www.instagram.com/_u/' + username, timestamp: timestamp }]
});

const labelled = (username, timestamp, label) => ({
    timestamp: timestamp,
    media: [],
    label_values: [{ label: 'URL', value: '' }, { label: label, value: username }]
});

/** Values of invented audience insights, in the order Instagram gives them. */
const AUDIENCE = {
    'Date range': 'Jul 1 - Sep 28',
    Followers: '1,250',
    'Follower change': '+12.5% vs Apr 2 - Jun 30',
    Follows: '1,120',
    Unfollows: '95',
    'Overall followers': '1,025',
    Cities: 'Springfield: 8.4%, Washington, D.C.: 5%',
    Countries: 'Italy: 75%, Côte d\'Ivoire: 1%',
    Ages: '13-17: 0%, 18-24: 40.5%, 65+: 59.5%',
    'Ages of men': '13-17: 0%, 18-24: 30%, 65+: 70%',
    'Ages of women': '13-17: 0%, 18-24: 50%, 65+: 50%',
    Men: '48.5%',
    Women: '51.5%',
    Monday: '900'
};

const audienceJson = (values) => ({
    organic_insights_audience: [{
        string_map_data: Object.fromEntries(Object.entries(values)
            // Instagram writes UTF-8 bytes as if they were Latin-1 characters.
            .map(([label, value]) => [label, { href: '', value: Buffer.from(value).toString('latin1'), timestamp: 0 }]))
    }]
});

/** A like, in an export in another language: labels cannot be relied on. */
const likedPost = (username, name) => ({
    timestamp: 1,
    media: [],
    label_values: [
        { label: 'URL', value: 'https://www.instagram.com/p/demo/', href: 'https://www.instagram.com/p/demo/' },
        { title: 'Hashtag', dict: [{ title: '', dict: [{ label: 'Nome', value: 'alice.demo' }] }] },
        { title: 'Titolare', dict: [{ title: '', dict: [{ label: 'URL', value: '' }, { label: 'Nome', value: name }, { label: 'Nome utente', value: username }] }] },
        { title: 'Brand partner', dict: [{ title: '', dict: [{ label: 'URL', value: '' }, { label: 'Nome', value: '' }, { label: 'Nome utente', value: 'alice.demo' }] }] }
    ]
});

const comment = (text, owner) => ({
    string_map_data: { Comment: { value: text }, ...(owner && { 'Media Owner': { value: owner } }), Time: { timestamp: 1 } }
});

function snapshot(time, followers, following, recentlyUnfollowed) {
    const lists = { followers: new Map(followers), following: new Map(following) };

    if (recentlyUnfollowed) {
        lists.recentlyUnfollowed = new Map(recentlyUnfollowed);
    }

    return { time: time, lists: lists };
}

module.exports = {
    App: globalThis.App,
    exportFile,
    follower,
    followed,
    labelled,
    snapshot,
    AUDIENCE,
    audienceJson,
    likedPost,
    comment
};
