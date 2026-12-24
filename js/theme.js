/**
 * Follows the light or dark theme of the system. Bootstrap needs it as an
 * attribute; this runs in <head>, so that the page never flashes.
 */
(function () {
    'use strict';

    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.setAttribute('data-bs-theme', dark.matches ? 'dark' : 'light');

    dark.addEventListener('change', apply);
    apply();
}());
