'use strict';

// The app uses classic scripts that attach to globalThis.App: load them in order.
globalThis.JSZip = require('../lib/jszip/jszip.min.js');
['config', 'i18n', 'lang/en', 'lang/it', 'parser', 'analysis', 'storage', 'markers']
    .forEach((name) => require('../js/' + name + '.js'));

const FOLDER = 'connections/followers_and_following/';

/** Builds an export with invented data. `files` maps file names to JSON content. */
async function exportFile(name, files, date) {
    const zip = new JSZip();

    Object.entries(files).forEach(([path, content]) => {
        zip.file(FOLDER + path, typeof content === 'string' ? content : JSON.stringify(content), {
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

function snapshot(time, followers, following, recentlyUnfollowed) {
    const lists = { followers: new Map(followers), following: new Map(following) };

    if (recentlyUnfollowed) {
        lists.recentlyUnfollowed = new Map(recentlyUnfollowed);
    }

    return { time: time, lists: lists };
}

module.exports = { App: globalThis.App, exportFile, follower, followed, labelled, snapshot };
