'use strict';

// The app uses classic scripts that attach to globalThis.App: load them in order.
globalThis.JSZip = require('../lib/jszip/jszip.min.js');
['config', 'version', 'i18n', 'locales', 'html-reader', 'audience', 'interactions', 'parser', 'analysis', 'trends', 'storage', 'markers', 'csv']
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

const audienceHtml = (values) => '<main><div><div><table>' + Object.entries(values)
    .map(([label, value]) => '<tr><td colspan="2" class="x">' + label + '<div><div>' + value.replace('\'', '&#039;') + '</div></div></td></tr>')
    .join('') + '</table></div></div></main>';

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

const htmlLikedPost = (username, name) => {
    const group = (title, pairs) => '<tr><td colspan="2"><div><div><h2>' + title + '</h2><div><div><div><table><tr><td colspan="2"><div><table>'
        + pairs.filter((pair) => pair[1]).map((pair) => '<tr><td class="x">' + pair.join('</td><td class="y">') + '</td></tr>').join('')
        + '</table></div></td></tr></table></div></div></div></div></div></td></tr>';

    return '<div><div><table><tr><td colspan="2">URL<div><a target="_blank" href="https://www.instagram.com/p/demo/">x</a></div></td></tr>'
        + group('Hashtag', [['Nome', 'alice.demo']]) + group('Titolare', [['Nome', name], ['Nome utente', username]])
        + '</table></div><div>set 09, 2026 5:30 pm</div></div>';
};

const htmlComment = (text, owner) => '<div><div><table>'
    + [['Comment', text], ['Media Owner', owner]].filter((pair) => pair[1])
        .map(([label, value]) => '<tr><td colspan="2" class="x">' + label + '<div><div>' + value + '</div></div></td></tr>').join('')
        + '<tr><td>Time</td><td>set 09, 2026 5:30 pm</td></tr></table></div></div>';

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
    snapshot,
    AUDIENCE,
    audienceJson,
    audienceHtml,
    likedPost,
    comment,
    htmlLikedPost,
    htmlComment
};
