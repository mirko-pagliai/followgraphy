'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    App, AUDIENCE, exportFile, follower, followed, htmlPage, htmlFollower, htmlFollowed, audienceJson, audienceHtml
} = require('./helpers.js');

const NAME = 'instagram-demo.user-2026-10-01-abc.zip';
const INSIGHTS = 'logged_information/past_instagram_insights/audience_insights';
const json = { 'followers_1.json': [follower('alice.demo', 100)], 'following.json': { relationships_following: [followed('bob_demo', 200)] } };
const read = (values) => App.audience.read(Object.values(values));

test('reads the audience insights, in both formats', async () => {
    const date = 'Sep 09, 2026 5:30 pm';
    const fromJson = await App.parser.parseZip(await exportFile(NAME, { ...json, [INSIGHTS + '.json']: audienceJson(AUDIENCE) }));
    const fromHtml = await App.parser.parseZip(await exportFile(NAME, {
        'followers_1.html': htmlPage([htmlFollower('alice.demo', date)]),
        'following.html': htmlPage([htmlFollowed('bob_demo', date)]),
        [INSIGHTS + '.html']: audienceHtml(AUDIENCE)
    }));

    assert.deepEqual(fromJson.audience, {
        period: 'Jul 1 - Sep 28',
        follows: { gained: 1120, lost: 95 },
        genders: { men: 0.485, women: 0.515 },
        ages: [{ name: '13-17', share: 0 }, { name: '18-24', share: 0.405 }, { name: '65+', share: 0.595 }],
        cities: [{ name: 'Springfield', share: 0.084 }, { name: 'Washington, D.C.', share: 0.05 }],
        countries: [{ name: 'Italy', share: 0.75 }, { name: 'Côte d\'Ivoire', share: 0.01 }]
    });
    assert.deepEqual(fromHtml.audience, fromJson.audience);
});

test('does not depend on the language of Instagram', () => {
    const audience = read({ ...AUDIENCE, Followers: '1.250', Follows: '1.120', 'Overall followers': '1.025', Cities: 'Roma: 8,4%, Milano: 5\u00a0%', Men: '48,5\u00a0%' });

    assert.deepEqual(audience.follows, { gained: 1120, lost: 95 });
    assert.deepEqual(audience.cities, [{ name: 'Roma', share: 0.084 }, { name: 'Milano', share: 0.05 }]);
    assert.equal(audience.genders.men, 0.485);
});

test('leaves out what is missing or does not add up', async () => {
    const { Men, Women, ...rest } = AUDIENCE;

    assert.ok(Men && Women);
    assert.equal(read(rest).genders, null);
    assert.equal(read({ ...AUDIENCE, Follows: '1.1K' }).follows, null);
    assert.equal(read({ 'Date range': 'Jul 1 - Sep 28', Followers: '12' }), null);
    // Damaged insights do not stop the snapshot.
    assert.equal((await App.parser.parseZip(await exportFile(NAME, { ...json, [INSIGHTS + '.json']: '{' }))).audience, undefined);
});
