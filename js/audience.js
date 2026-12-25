/**
 * What Instagram tells about the followers as a whole, from `audience_insights`.
 *
 * Labels are in the language of Instagram, so they are not used: values are told
 * apart by their form ("1,576", "8.4%", "Rome: 5.7%, Milan: 3.4%") and by their
 * order, which is always the same.
 */
(function (App) {
    'use strict';

    const COUNT = /^\d[\d.,\s]*$/;
    const PERCENTAGE = /^(\d[\d.,]*)\s?%$/;
    const SHARES = /(.+?): (\d[\d.,]*)\s?%(?:, |$)/g;
    const AGE = /^\d+(?:-\d+|\+)$/;

    const toCount = (/** @type {string} */ text) => Number(text.replace(/\D/g, ''));
    const toShare = (/** @type {string} */ text) => Number(text.replace(',', '.')) / 100;

    /** @type {AudienceModule['read']} */
    function read(values) {
        const texts = values.map((value) => value.trim());
        const counts = texts.filter((text) => COUNT.test(text)).map(toCount);
        const percentages = texts.map((text) => PERCENTAGE.exec(text)).filter((match) => match !== null).map((match) => toShare(match[1]));
        const lists = texts
            .map((text) => [...text.matchAll(SHARES)].map((match) => ({ name: match[1], share: toShare(match[2]) })))
            .filter((list) => list.length);
        const isAges = (/** @type {AudienceShare[]} */ list) => list.every((item) => AGE.test(item.name));
        const [cities = [], countries = []] = lists.filter((list) => !isAges(list));
        // The first one is for all genders, then men and women.
        const ages = lists.find(isAges) || [];

        if (!ages.length && !cities.length && !countries.length) {
            return null;
        }

        const [, gained, lost, net] = counts;
        const [men, women] = percentages;

        return {
            period: texts[0],
            // The difference is in the export too: it proves that these are the right numbers.
            follows: gained - lost === net ? { gained: gained, lost: lost } : null,
            genders: women === undefined ? null : { men: men, women: women },
            ages: ages,
            cities: cities,
            countries: countries
        };
    }

    App.audience = { read: read };
}(globalThis.App));
