/**
 * App identity. This is the only file to edit in order to rename the app
 * (plus the static <title> in index.html, shown before scripts run).
 *
 * The database name and the markers format are deliberately independent from
 * the app name: renaming the app must not orphan data that is already saved.
 */
(function (global) {
    'use strict';

    global.App = {
        name: 'FollowGraphy',
        slug: 'followgraphy',
        version: '0.1.0',
        databaseName: 'instagram-follow-snapshots',
        markersFormat: 'instagram-follow-markers'
    };
}(globalThis));
