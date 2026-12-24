/**
 * Moving between the views, together with the address and the browser history.
 */
(function (App, $) {
    'use strict';

    const { PAGE_SIZE, VIEWS, state } = App.page;

    /**
     * The view named in the address (`index.html#markers`), or the overview.
     *
     * @type {NavigationModule['viewInAddress']}
     */
    function viewInAddress() {
        const name = window.location.hash.slice(1);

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

    /**
     * Opens a view and adds it to the browser history.
     *
     * @type {NavigationModule['go']}
     */
    function go(view) {
        if (viewInAddress() !== view) {
            window.location.hash = view;
        }

        setView(view);
        toggleMenu(false);
        App.layout.render();
        window.scrollTo(0, 0);
        focusMain();
    }

    App.navigation = {
        viewInAddress: viewInAddress,
        setView: setView,
        toggleMenu: toggleMenu,
        focusMain: focusMain,
        go: go
    };
}(globalThis.App, jQuery));
