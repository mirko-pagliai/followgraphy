/**
 * App identity. This is the only file to edit in order to rename the app
 * (plus the static <title> in index.html, shown before scripts run).
 *
 * The database name and the markers format are deliberately independent from
 * the app name: renaming the app must not orphan data that is already saved.
 */
(function (global) {
    'use strict';

    // Keep the version equal to the VERSION file: pages opened from file:// cannot read it.
    // The other scripts add their modules to it.
    global.App = /** @type {AppModules} */ ({
        name: 'FollowGraphy',
        slug: 'followgraphy',
        version: '1.0.0-beta1',
        databaseName: 'instagram-follow-snapshots',
        markersFormat: 'instagram-follow-markers'
    });
}(globalThis));
