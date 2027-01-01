/**
 * Starts the app: connects the page to the scripts in js/ui/ and opens what is saved.
 */
(function (App, $) {
    'use strict';

    const { AUTO, PAGE_SIZE, state, compute } = App.page;
    const { el } = App.elements;
    const { clearNotice, reportFailure } = App.notices;
    const { viewInAddress, setView, toggleMenu, showSection, openAddress, go } = App.navigation;
    const { importFiles } = App.files;
    const { useLanguage, renderTheme, renderLanguage, render } = App.layout;

    /** @param {Partial<PageState>} changes */
    function select(changes) {
        Object.assign(state, changes, { limit: PAGE_SIZE, openNote: null, selected: new Set() });
        compute();
        render();
    }

    /** @param {string} value */
    function chooseLanguage(value) {
        // On the website each language has its page: the address follows, without loading anything.
        if ($('#languages').length) {
            const page = $('#languages a[hreflang="' + value + '"]').attr('href') || './';

            delete document.documentElement.dataset.pageLanguage;
            window.history.replaceState(null, '', page + window.location.hash);
        }

        useLanguage(value);
        App.storage.putAll('settings', [{ name: 'language', value: value }]).catch(reportFailure);
        clearNotice();
        render();
    }

    function bindEvents() {
        /**
         * @param {string} selector
         * @param {(value: string) => void} action
         */
        const onChoice = (selector, action) => {
            /** @type {JQuery<HTMLSelectElement>} */
            const $select = $(selector);

            $select.on('change', function () {
                action(this.value);
            });
        };
        const pick = (/** @type {string} */ input, /** @type {boolean} */ fromFolder) => {
            /** @type {JQuery<HTMLInputElement>} */
            const $input = $(input);

            $input.on('change', function () {
                const files = [...this.files || []];
                this.value = '';

                if (files.length) {
                    importFiles(files, fromFolder).catch(reportFailure);
                }
            });
        };

        $('#open-files').on('click', () => $('#files-input').trigger('click'));
        $('#open-folder').on('click', () => $('#folder-input').trigger('click'));
        $('#menu-toggle').on('click', () => toggleMenu($('#menu').hasClass('d-none')));
        pick('#folder-input', true);
        pick('#files-input', false);

        // The link also works on its own, for example to open the app in a new tab.
        $('#home').on('click', (/** @type {JQuery.ClickEvent} */ event) => {
            if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                event.preventDefault();
                go('overview');
            }
        });
        window.addEventListener('languagechange', () => {
            useLanguage(state.language);
            render();
        });
        $('#theme').on('click', () => App.theme.toggle());
        App.theme.onChange(renderTheme);
        onChoice('#language', chooseLanguage);
        // Only on the website. They are links for search engines and new tabs: here the page is enough.
        $('#languages').on('click', 'a', (/** @type {JQuery.ClickEvent} */ event) => {
            if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                event.preventDefault();
                chooseLanguage(event.currentTarget.hreflang);
            }
        });
        onChoice('#account', (value) => select({ account: value, currentId: null, baseId: null }));
        onChoice('#current', (value) => select({ currentId: value, baseId: null }));
        onChoice('#base', (value) => select({ baseId: value }));

        document.addEventListener('dragover', (event) => event.preventDefault());
        document.addEventListener('drop', (event) => {
            event.preventDefault();
            const files = event.dataTransfer ? [...event.dataTransfer.files] : [];

            if (files.length) {
                importFiles(files, false).catch(reportFailure);
            }
        });
    }

    async function start() {
        useLanguage(AUTO);
        $('#app-name').text(App.name);
        $('#app-version').text(App.name + ' ' + App.version);
        el('option').val(AUTO).appendTo('#language');
        App.i18n.available().forEach((item) => el('option', '', item.name).val(item.code).appendTo('#language'));
        bindEvents();
        renderLanguage();

        state.persistent = await App.storage.init();
        const saved = await App.storage.loadAll();
        const setting = (/** @type {string} */ name) => (saved.settings.find((item) => item.name === name) || { value: 0 }).value;

        state.snapshots = saved.snapshots;
        state.lastExport = Number(setting('lastExport'));
        state.minDays = Number(setting('minDays'));

        useLanguage(String(setting('language')));
        App.markers.load(saved);
        compute();
        setView(viewInAddress());
        render();
        showSection();

        // Back, Forward, or an address changed by hand. After `go` there is nothing to do.
        window.addEventListener('hashchange', () => {
            if (viewInAddress() !== state.view) {
                $('dialog').remove();
                openAddress();
            } else {
                showSection();
            }
        });
    }

    $(() => start().catch(reportFailure));
}(globalThis.App, jQuery));
