/**
 * Moving between the views, together with the address and the browser history.
 */
(function (App, $) {
    'use strict';

    const { PAGE_SIZE, VIEWS, state } = App.page;

    /**
     * The view named in the address (`index.html#markers`), or the overview.
     * What follows a slash is a section of the page, as in `#guide/limits`.
     *
     * @type {NavigationModule['viewInAddress']}
     */
    function viewInAddress() {
        const name = window.location.hash.slice(1).split('/')[0];

        return VIEWS.find((view) => view === name) || 'overview';
    }

    /** @type {NavigationModule['setView']} */
    function setView(view) {
        state.view = view;
        state.filter = view === 'notFollowingBack' ? 'todo' : 'all';
        state.search = '';
        state.limit = PAGE_SIZE;
        state.openNote = null;
        state.selected.clear();
    }

    /**
     * On small screens the menu is closed until asked for. On the others it is always there.
     *
     * @type {NavigationModule['toggleMenu']}
     */
    function toggleMenu(isOpen) {
        $('#menu').toggleClass('d-none', !isOpen);
        $('#menu-toggle').attr('aria-expanded', String(isOpen));
    }

    /** @type {NavigationModule['focusMain']} */
    function focusMain() {
        $('#main')[0].focus({ preventScroll: true });
    }

    /** @type {NavigationModule['showSection']} */
    function showSection() {
        const section = $('#main [id]').get().find((element) => '#' + encodeURI(element.id) === window.location.hash);

        if (section) {
            section.scrollIntoView();
        }
    }

    /** @type {NavigationModule['openAddress']} */
    function openAddress() {
        setView(viewInAddress());
        toggleMenu(false);
        App.layout.render();
        window.scrollTo(0, 0);
        focusMain();
        showSection();
    }

    /**
     * Opens a view, from its top, and adds it to the browser history.
     *
     * @type {NavigationModule['go']}
     */
    function go(view) {
        if (viewInAddress() !== view || window.location.hash.includes('/')) {
            window.location.hash = view;
        }

        openAddress();
    }

    /**
     * Makes a link open a view at once. On its own the link only changes the address, and the
     * view follows later: a page drawn in between would put the old address back.
     * It still works as a link, for example to open the app in a new tab.
     *
     * @type {NavigationModule['opensView']}
     */
    function opensView($link, view) {
        return $link.on('click', (/** @type {JQuery.ClickEvent} */ event) => {
            if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                event.preventDefault();
                go(view);
            }
        });
    }

    App.navigation = {
        viewInAddress: viewInAddress,
        setView: setView,
        toggleMenu: toggleMenu,
        focusMain: focusMain,
        showSection: showSection,
        openAddress: openAddress,
        go: go,
        opensView: opensView
    };
}(globalThis.App, jQuery));
