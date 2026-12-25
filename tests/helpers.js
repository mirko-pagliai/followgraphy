'use strict';

// The app uses classic scripts that attach to globalThis.App: load them in order.
globalThis.JSZip = require('../lib/jszip/jszip.min.js');
['config', 'version', 'i18n', 'locales', 'html-reader', 'parser', 'analysis', 'trends', 'storage', 'markers', 'csv']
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

/** A page of an HTML export: `blocks` are the entries, `clock` is the header with the date of the export. */
const htmlPage = (blocks, clock) => '<html><head><style>.a{color:red}</style></head><body><div><header><h1>List</h1>'
    + (clock || '<time datetime="2026-01-10T11:00Z">Sabato 10 gennaio 2026 alle ore 03:00 UTC</time>')
    + '</header><main role="main">' + blocks.join('') + '</main></div></body></html>';

const htmlFollower = (username, date) => '<div class="x"><div><div><div><a target="_blank" href="https://www.instagram.com/'
    + username + '">' + username + '</a></div><div>' + date + '</div></div></div></div>';

const htmlFollowed = (username, date) => '<div class="x"><h2 class="y">' + username
    + '</h2><div><div><div><a target="_blank" href="https://www.instagram.com/_u/' + username
    + '">https://www.instagram.com/_u/' + username + '</a></div><div>' + date + '</div></div></div></div>';

const htmlLabelled = (cells, date) => '<div class="x"><div><div><div><table>'
    + cells.map(([label, value]) => '<tr><td class="z">' + label + '</td><td>' + value + '</td></tr>').join('')
    + '</table></div></div></div><div>' + date + '</div></div>';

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
    htmlPage,
    htmlFollower,
    htmlFollowed,
    htmlLabelled,
    snapshot
};
