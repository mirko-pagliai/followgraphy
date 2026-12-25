/**
 * Building blocks of the interface. Texts are always inserted as text, never as HTML.
 */
(function (App, $) {
    'use strict';

    const ROW_CLASS = 'account list-group-item d-flex flex-wrap align-items-center gap-2';

    // Bootstrap color of the buttons of each marker, also used by the filters.
    /** @type {Record<string, string>} */
    const COLORS = {
        whitelist: 'success',
        unfollow: 'danger',
        later: 'warning',
        deactivated: 'secondary',
        note: 'info'
    };

    const TONES = {
        muted: 'bg-body-secondary text-body-secondary',
        warn: 'bg-warning-subtle text-warning-emphasis',
        ok: 'bg-success-subtle text-success-emphasis'
    };

    // Bootstrap Icons names. Icons are decorative: a text is always there too.
    const ICONS = {
        overview: 'instagram',
        trends: 'bar-chart',
        audience: 'pie-chart',
        notFollowingBack: 'person-x',
        fans: 'person-heart',
        mutuals: 'arrow-left-right',
        pendingRequests: 'hourglass-split',
        lostFollowers: 'person-dash',
        newFollowers: 'person-plus',
        returnedFollowers: 'arrow-counterclockwise',
        stoppedFollowing: 'eye-slash',
        newFollowing: 'eye',
        markers: 'bookmark',
        renames: 'pencil-square',
        snapshots: 'camera',
        guide: 'book',
        whitelist: 'shield-check',
        unfollow: 'box-arrow-right',
        later: 'clock',
        deactivated: 'slash-circle',
        all: 'collection',
        todo: 'bookmark-dash',
        followers: 'people',
        following: 'eye',
        closeFriends: 'heart',
        favorites: 'star'
    };

    // Snapshots saved by the first versions have no format: they were all JSON.
    const formatOf = (/** @type {Snapshot} */ snapshot) => snapshot.format || 'json';
    const dayLabel = (/** @type {Snapshot} */ snapshot) => App.i18n.date(new Date(snapshot.date + 'T12:00:00'));

    /**
     * Creates an element whose content is always plain text.
     *
     * @type {ElementsModule['el']}
     */
    function el(tag, className, text) {
        /** @type {JQuery<any>} */
        const $element = $(document.createElement(tag));

        if (className) {
            $element.addClass(className);
        }

        return text === undefined ? $element : $element.text(text);
    }

    /**
     * A message whose placeholders are replaced by elements, such as a link inside a sentence.
     * What comes from the user goes in the elements: `params` are only numbers and dates.
     *
     * @type {ElementsModule['withElements']}
     */
    function withElements(key, elements, params) {
        const parts = App.i18n.t(key, params).split(/\{\{(\w+)\}\}/);

        return el('span').append(parts.map((part, index) => (index % 2 ? elements[part] : document.createTextNode(part))));
    }

    /**
     * File names are always in italics.
     *
     * @type {ElementsModule['fileName']}
     */
    function fileName(name) {
        return el('em', '', name);
    }

    /** @type {ElementsModule['icon']} */
    function icon(name) {
        return el('i', 'bi bi-' + name).attr('aria-hidden', 'true');
    }

    /** @type {ElementsModule['button']} */
    function button(text, className, iconName) {
        const $button = el('button', className || 'btn btn-outline-secondary').attr('type', 'button');

        if (iconName) {
            $button.append(icon(iconName), ' ');
        }

        return $button.append(document.createTextNode(text));
    }

    /**
     * Outlined in its color when active, otherwise only text and icon until hovered.
     *
     * @type {ElementsModule['toggleClass']}
     */
    function toggleClass(name, active) {
        return 'btn marker btn-outline-' + (COLORS[name] || 'secondary') + (active ? '' : ' btn-plain');
    }

    /** @type {ElementsModule['badge']} */
    function badge(text, tone, iconName) {
        const $badge = el('span', 'badge fw-normal ' + TONES[tone], text);

        return iconName ? $badge.prepend(icon(iconName), ' ') : $badge;
    }

    /**
     * Tells the accounts the user cares about, to avoid unfollowing them by mistake.
     *
     * @type {ElementsModule['closeBadges']}
     */
    function closeBadges(username) {
        return App.page.closeListsOf(username).map((name) => badge(App.i18n.t('badge.' + name), 'ok', ICONS[name]));
    }

    /**
     * What the user did with the contents of the account. Nothing when the export does not tell.
     *
     * @type {ElementsModule['interactionTexts']}
     */
    function interactionTexts(username) {
        const { likes = 0, comments = 0 } = App.page.interactions()?.get(username) || {};

        if (!likes && !comments) {
            return $();
        }

        // Together, so that they go to a new line as one.
        return el('span', 'd-inline-flex flex-wrap column-gap-2').append(
            likes ? el('span', '', App.i18n.t('interactions.likes', { count: likes })).prepend(icon('hand-thumbs-up'), ' ') : $(),
            comments ? el('span', '', App.i18n.t('interactions.comments', { count: comments })).prepend(icon('chat'), ' ') : $()
        );
    }

    /**
     * Title of a page, with the same icon it has in the menu. No icon without a view.
     *
     * @type {ElementsModule['heading']}
     */
    function heading(view, title, help) {
        const $title = el('h2', 'h3 mb-1 text-break', title);
        const $head = el('div', 'mb-3').append($title);

        if (view) {
            $title.prepend(icon(ICONS[view]), ' ');
        }

        if (help) {
            $head.append(el('p', 'text-body-secondary mb-0', help));
        }

        return $head;
    }

    const isDeleted = (/** @type {string} */ username) => username.startsWith(App.analysis.DELETED_PREFIX);

    /**
     * `content` is what is shown: an icon, a text or both.
     *
     * @type {ElementsModule['profileLink']}
     */
    function profileLink(username, className, ...content) {
        return el('a', className).attr({
            href: App.analysis.profileUrl(username),
            target: '_blank',
            rel: 'noopener noreferrer'
        }).append(...content);
    }

    App.elements = {
        ROW_CLASS: ROW_CLASS,
        ICONS: ICONS,
        formatOf: formatOf,
        dayLabel: dayLabel,
        el: el,
        withElements: withElements,
        fileName: fileName,
        icon: icon,
        button: button,
        toggleClass: toggleClass,
        badge: badge,
        closeBadges: closeBadges,
        interactionTexts: interactionTexts,
        heading: heading,
        isDeleted: isDeleted,
        profileLink: profileLink
    };
}(globalThis.App, jQuery));
