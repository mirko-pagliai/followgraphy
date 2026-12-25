/**
 * The "Audience" page: what Instagram tells about the followers as a whole.
 */
(function (App) {
    'use strict';

    const t = App.i18n.t;
    const number = App.i18n.number;
    const { loaded } = App.page;
    const { ICONS, dayLabel, el, withElements, icon, heading } = App.elements;

    const percent = (/** @type {number} */ share) => App.i18n.percent(share, 1);

    /**
     * A bar for each part, with its value always in sight.
     *
     * @param {string} id
     * @param {string} title
     * @param {AudienceShare[]} shares
     */
    function sharesSection(id, title, shares) {
        const highest = Math.max(...shares.map((item) => item.share)) || 1;
        const $body = el('tbody');

        shares.forEach((item) => el('tr').append(
            el('th', 'fw-normal ps-0', item.name).attr('scope', 'row'),
            el('td', 'w-50 pe-2').append(el('div', 'chart-row d-flex align-items-center gap-2').append(
                item.share ? el('span', 'chart-bar').css('--chart-size', String(item.share / highest)) : '',
                el('span', '', percent(item.share))
            ))
        ).appendTo($body));

        return el('section').attr('aria-labelledby', id).append(
            el('h3', 'h5', title).attr('id', id),
            el('table', 'table table-borderless align-middle mb-0').attr('aria-labelledby', id).append($body)
        );
    }

    /**
     * @param {string} iconName
     * @param {string} title
     * @param {string} value
     */
    function card(iconName, title, value) {
        return el('div', 'col').append(el('div', 'card card-body h-100').append(
            el('p', 'text-body-secondary mb-0', title).prepend(icon(iconName), ' '),
            el('p', 'fs-2 fw-semibold lh-sm mb-0', value)
        ));
    }

    /** @type {AudiencePageModule['renderAudience']} */
    function renderAudience($main) {
        const { current } = loaded();
        const audience = current.audience;

        if (!audience) {
            $main.append(
                heading('audience', t('audience.title')),
                el('p', 'border rounded text-center text-body-secondary p-4').append(
                    withElements('audience.empty', { guide: el('a', '', t('audience.guide')).attr('href', '#guide') }, { date: dayLabel(current) })
                )
            );

            return;
        }

        const { follows, genders } = audience;
        const $cards = el('div', 'row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-4');
        const $ages = el('div', 'col');
        const $places = el('div', 'col vstack gap-4');

        if (follows) {
            $cards.append(
                card(ICONS.newFollowers, t('audience.gained'), number(follows.gained)),
                card(ICONS.lostFollowers, t('audience.lost'), number(follows.lost))
            );
        }

        if (genders) {
            $cards.append(
                card('gender-female', t('audience.women'), percent(genders.women)),
                card('gender-male', t('audience.men'), percent(genders.men))
            );
        }

        for (const name of /** @type {const} */ (['ages', 'cities', 'countries'])) {
            if (audience[name].length) {
                (name === 'ages' ? $ages : $places).append(sharesSection('audience-' + name, t('audience.' + name), audience[name]));
            }
        }

        $main.append(
            heading('audience', t('audience.title'), t('audience.help', { period: audience.period })),
            $cards,
            el('div', 'row row-cols-1 row-cols-md-2 g-4').append($ages, $places),
            follows ? el('p', 'text-body-secondary mt-4 mb-0', t('audience.note')) : ''
        );
    }

    App.audiencePage = { renderAudience: renderAudience };
}(globalThis.App));
