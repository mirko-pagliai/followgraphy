/**
 * Draws the whole page: menus, texts, theme button and the open view.
 */
(function (App, $) {
    'use strict';

    const t = App.i18n.t;
    const number = App.i18n.number;
    const { AUTO, SECTIONS, LIST_VIEWS, state, accountSnapshots } = App.page;
    const { ICONS, dayLabel, el, icon, button } = App.elements;
    const { go } = App.navigation;
    const { renderList } = App.list;
    const { renderTrends } = App.charts;
    const { renderAudience } = App.audiencePage;
    const { renderWelcome, renderOverview, renderMarkers, renderRenames, renderSnapshots, renderGuide } = App.pages;

    /** Account and snapshots to look at, above the lists they change. */
    function renderSelectors() {
        const accounts = [...new Set(state.snapshots.map((item) => item.account))].sort();
        const list = accountSnapshots();
        const index = list.findIndex((item) => item.id === state.currentId);
        const days = list.map((item) => item.date);
        const label = (/** @type {Snapshot} */ item) => dayLabel(item) + (days.filter((day) => day === item.date).length > 1
            ? ' (' + (list.filter((other) => other.date === item.date).indexOf(item) + 1) + ')'
            : '');
        /** @type {(item: Snapshot) => [string, string]} */
        const option = (item) => [item.id, label(item)];
        /**
         * @param {JQuery} $select
         * @param {[string, string][]} items
         * @param {string | null} selected
         */
        const fill = ($select, items, selected) => {
            $select.empty();
            items.forEach((item) => el('option', '', item[1]).val(item[0]).appendTo($select));
            $select.val(selected || '');
        };

        $('#sidebar').prop('hidden', !state.data);
        $('#account-field').prop('hidden', accounts.length < 2);
        fill($('#account'), accounts.map((name) => [name, '@' + name]), state.account);
        fill($('#current'), list.map(option).reverse(), state.currentId);
        fill($('#base'), index > 0
            ? list.slice(0, index).map(option).reverse()
            : [['', t('header.noBase')]], state.baseId);
        $('#base').prop('disabled', index < 1);
    }

    function renderNav() {
        const $nav = $('#nav').empty();
        const data = state.data;

        if (!data) {
            return;
        }

        /**
         * @param {JQuery} $list
         * @param {View} view
         * @param {string} title
         * @param {number} [count]
         */
        const addItem = ($list, view, title, count) => {
            const $button = button(title, 'nav-link d-flex align-items-center gap-2 w-100 text-start' + (state.view === view ? ' active' : ''), ICONS[view]);

            if (count !== undefined) {
                $button.append(el('span', 'count ms-auto opacity-75', number(count)));
            }

            if (state.view === view) {
                $button.attr('aria-current', 'page');
            }

            $button.on('click', () => go(view)).appendTo(el('li', 'nav-item').appendTo($list));
        };
        const addGroup = (/** @type {string} */ title) => {
            if (title) {
                el('h2', 'h6 text-body-secondary mt-3 mb-1 px-3', title).appendTo($nav);
            }

            return el('ul', 'nav nav-pills flex-column').appendTo($nav);
        };

        const $top = addGroup('');
        addItem($top, 'overview', t('overview.title'));
        addItem($top, 'trends', t('trends.title'));

        // Few accounts have it: without data it would only be in the way.
        if (accountSnapshots().some((item) => item.audience)) {
            addItem($top, 'audience', t('audience.title'));
        }

        Object.entries(SECTIONS).forEach(([section, views]) => {
            if (section === 'changes' && !data.base) {
                return;
            }

            const $list = addGroup(t('section.' + section));

            views.forEach((view) => addItem($list, view, t(view + '.title'), (data.lists[view] || []).length));
        });

        const $manage = addGroup(t('section.manage'));
        addItem($manage, 'markers', t('markers.title'), App.markers.active(state.account).length);
        addItem($manage, 'renames', t('renames.title'), data.renames.length);
        addItem($manage, 'snapshots', t('snapshots.title'), accountSnapshots().length);

        const $help = addGroup('').addClass('mt-3');
        addItem($help, 'guide', t('guide.title'));

        // Not a page of the app: the same address as the version at the bottom.
        el('a', 'nav-link d-flex align-items-center gap-2')
            .attr({ href: $('#app-version').attr('href') || '', target: '_blank', rel: 'noopener noreferrer', title: t('footer.releases') })
            .append(icon('megaphone'), el('span', '', t('footer.news')), icon('box-arrow-up-right').addClass('ms-auto'))
            .appendTo(el('li', 'nav-item').appendTo($help));
    }

    /**
     * A given language, or the one of the page on the website, such as it.html, or the
     * one preferred in the browser.
     *
     * @type {LayoutModule['useLanguage']}
     */
    function useLanguage(choice) {
        const isKnown = App.i18n.available().some((item) => item.code === choice);
        const { pageLanguage } = document.documentElement.dataset;

        state.language = isKnown ? choice : AUTO;
        App.i18n.use(isKnown ? choice : pageLanguage || App.i18n.detect(navigator.languages), navigator.languages);
    }

    /**
     * The button shows the theme it switches to.
     *
     * @type {LayoutModule['renderTheme']}
     */
    function renderTheme() {
        const isDark = App.theme.current() === 'dark';
        const label = t(isDark ? 'header.lightTheme' : 'header.darkTheme');

        $('#theme').attr({ 'aria-label': label, title: label }).empty().append(icon(isDark ? 'sun' : 'moon-stars'));
    }

    /**
     * Translates the static part of the page.
     *
     * @type {LayoutModule['renderLanguage']}
     */
    function renderLanguage() {
        document.documentElement.lang = App.i18n.language();
        $('#language').val(state.language).find('[value="' + AUTO + '"]').text(t('language.auto'));
        $('#home').attr('title', t('overview.title'));
        $('#app-version').attr('title', t('footer.releases'));
        renderTheme();
        $('[data-i18n]').each((/** @type {number} */ index, /** @type {HTMLElement} */ element) => {
            element.textContent = t(element.dataset.i18n || '', { name: App.name });
        });
        $('[data-i18n-label]').each((/** @type {number} */ index, /** @type {HTMLElement} */ element) => {
            element.setAttribute('aria-label', t(element.dataset.i18nLabel || ''));
        });
    }

    /** @type {LayoutModule['render']} */
    function render() {
        const $main = $('#main').empty();

        renderLanguage();
        renderSelectors();

        /** @type {Partial<Record<View, Row[]>>} */
        const lists = state.data ? state.data.lists : {};

        if ((!state.data && state.view !== 'guide') || (LIST_VIEWS.includes(state.view) && !lists[state.view])) {
            state.view = 'overview';
        }

        // Corrects an address that names something else, without a new history entry.
        if (window.location.hash && window.location.hash.split('/')[0] !== '#' + state.view) {
            window.location.replace('#' + state.view);
        }

        renderNav();

        if (!state.persistent) {
            $main.append(el('p', 'alert alert-warning', t('notice.notPersistent')));
        }

        if (state.view === 'guide') {
            renderGuide($main);
        } else if (!state.data) {
            renderWelcome($main);
        } else if (state.view === 'overview') {
            renderOverview($main);
        } else if (state.view === 'trends') {
            renderTrends($main);
        } else if (state.view === 'audience') {
            renderAudience($main);
        } else if (state.view === 'markers') {
            renderMarkers($main);
        } else if (state.view === 'renames') {
            renderRenames($main);
        } else if (state.view === 'snapshots') {
            renderSnapshots($main);
        } else {
            renderList($main, lists[state.view] || []);
        }
    }

    App.layout = {
        useLanguage: useLanguage,
        renderTheme: renderTheme,
        renderLanguage: renderLanguage,
        render: render
    };
}(globalThis.App, jQuery));
