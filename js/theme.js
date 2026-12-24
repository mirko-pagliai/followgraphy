/**
 * Light or dark theme. The one of the system is used until the user picks one.
 *
 * This runs in <head>, so that the page never flashes. For the same reason the
 * choice is in localStorage, which can be read at once, and not in IndexedDB.
 */
(function (App) {
    'use strict';

    const STORAGE_KEY = 'instagram-follow-theme';
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    /** @type {(() => void)[]} */
    const listeners = [];
    /** @type {Theme | null} */
    let chosen = null;

    /** @returns {Theme} */
    function current() {
        return chosen || (system.matches ? 'dark' : 'light');
    }

    function apply() {
        document.documentElement.setAttribute('data-bs-theme', current());
        listeners.forEach((listener) => listener());
    }

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        chosen = saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
        // Storage is not available: the choice lasts until the page is closed.
    }

    App.theme = {
        current: current,

        toggle() {
            chosen = current() === 'dark' ? 'light' : 'dark';

            try {
                localStorage.setItem(STORAGE_KEY, chosen);
            } catch {
                // See above.
            }

            apply();
        },

        onChange(listener) {
            listeners.push(listener);
        }
    };

    system.addEventListener('change', apply);
    apply();
}(globalThis.App));
