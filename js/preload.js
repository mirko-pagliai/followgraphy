/**
 * Downloads the font of the icons together with the styles. The browser alone would
 * start only once the page is drawn, and the icons would appear late.
 *
 * It cannot be a tag in index.html: on pages opened from file://, where there is
 * nothing to wait for, browsers refuse to preload fonts and report an error.
 */
(function () {
    'use strict';

    // Same address as in bootstrap-icons.min.css, or the font is downloaded twice: a test checks it.
    const ICON_FONT = 'lib/bootstrap-icons/fonts/bootstrap-icons.woff2?e34853135f9e39acf64315236852cd5a';

    if (window.location.protocol === 'file:') {
        return;
    }

    const link = document.createElement('link');

    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = ICON_FONT;
    document.head.append(link);
}());
