# Contributing

Issues, pull requests and comments must be in English.

## Bug reports

[Open an issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose) with:

- the app version, shown at the bottom of the page, and your browser with its version;
- the steps to reproduce the bug, with invented data if you can;
- what you expected, what happened instead and any error from the browser console.

**Never attach a real export or markers file**, and hide usernames in screenshots and errors: issues are public.

## Pull requests

- For anything larger than a small fix, open an issue first.
- One topic per pull request, from `develop` and into `develop`: `main` only receives what is ready for a release.
- Changes that could affect the whole app get their own branch from `develop`, named `develop-` and a short description, such as `develop-charts`.
- Run the tests, ESLint and the type check when you change the code, and add or update tests when it makes sense.
- Use only invented data in code, tests and screenshots.
- The app must keep working offline, opened with a double click: no web server, no CDN and no network requests.

## Development

The repository does not contain the [libraries](#libraries) the app needs: until you install them, `index.html` only shows a message. You need Node.js 22.13 or later in the 22 series, or 24 and later. In the folder of the repository, run:

```
npm install
```

This installs the libraries and the development tools, and turns on a [Git hook](#generated-files), unless you already have others. Then open `index.html` with a double click.

Edit the files and reload the page: there is nothing to build, except for the [guide](#guide) and the [translations](#translations).

Tests use invented data:

```
node --test
```

[ESLint](https://eslint.org) finds mistakes and keeps the style consistent, [TypeScript](https://www.typescriptlang.org) checks the types. You need them only if you change the code:

```
npm run lint
npm run types
```

`npm run lint:fix` corrects most style problems by itself. The rules are in `eslint.config.mjs`; the `lib` folder is not checked.

The code stays plain JavaScript: types are written in [JSDoc comments](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html), and TypeScript only reads them. The ones shared by several files, such as `Snapshot` and `Marker`, are in `types/app.d.ts`, together with the functions each script offers to the others.

The interface tests, in `tests/ui`, use the app as a person would: [Playwright](https://playwright.dev) opens `index.html` from the disk in Chromium, with invented data. Run them when you change the interface. The first time, after `npm install`, install the browser (on Linux it asks for the administrator password, to add the system libraries):

```
npx playwright install --with-deps chromium
```

Then:

```
npm run test:ui
```

`npm run test:ui -- --headed` shows the browser while they run. After a new version of Playwright, install the browser again.

GitHub runs all the tests, ESLint and the type check on pull requests, on `main`, on `develop` and on the branches whose name starts with `develop-`, when the files they read change.

| Path | Content |
|---|---|
| `VERSION` | Current version: the only place where it is edited |
| `CHANGELOG.md` | What changed in each version, the latest first |
| `package.json` | Versions of the libraries and of the development tools |
| `eslint.config.mjs`, `tsconfig.json`, `playwright.config.mjs` | Settings of the development tools: the app does not use them |
| `tools/copy-libraries.js` | Copies the libraries to `lib/` |
| `lib/` | Libraries loaded by the app: not in the repository, do not edit |
| `types/app.d.ts` | Types shared by the scripts, only for the type check and the editors |
| `js/config.js` | App name |
| `tools/build-version.js` | Checks the version and writes `js/version.js` |
| `js/version.js` | Generated version, the one the app loads: do not edit |
| `tools/release-notes.js` | Takes the description of a release from `CHANGELOG.md` |
| `locales/` | Translations, one JSON file per language |
| `tools/build-locales.js` | Checks the translations and writes `js/locales.js` |
| `js/locales.js` | Generated translations, the ones the app loads: do not edit |
| `tools/build-site.js` | Writes the pages of the website for each language, such as `it.html`, at every release |
| `README.*.md` | Translations of the README, one file per language |
| `docs/guide.*.md` | The guide shown in the app, one file per language |
| `img/guide/` | Images of the guide |
| `tools/build-guide.js` | Checks the guide and writes `js/guide.js` |
| `js/guide.js` | Generated guide, the one the app loads: do not edit |
| `.githooks/`, `tools/pre-commit.js`, `tools/install-hooks.js` | Git hook that updates the generated files, and its installation |
| `js/i18n.js` | Choice of the language, plurals, numbers and dates |
| `js/parser.js` | Reading the zips |
| `js/analysis.js` | Lists and comparisons |
| `js/audience.js` | Reading the insights about the followers |
| `js/interactions.js` | Counting likes and comments for each account |
| `js/trends.js` | Numbers behind the charts |
| `js/markers.js` | Markers and username changes |
| `js/csv.js` | Lists as CSV files |
| `js/storage.js` | Saving in the browser (IndexedDB) |
| `js/app.js` | Startup and events of the page |
| `js/ui/page.js` | What the page shows: its state and the data computed from the snapshots |
| `js/ui/elements.js` | Icons, buttons, badges and other building blocks |
| `js/ui/notices.js` | Messages at the top of the page |
| `js/ui/navigation.js` | Moving between the views |
| `js/ui/files.js` | Reading files, exporting markers and lists, removing snapshots |
| `js/ui/marking.js` | Marker buttons, notes and their undo |
| `js/ui/history.js` | Dialog with the history of an account |
| `js/ui/list.js` | Lists of accounts: search, filters, order and selection |
| `js/ui/pages.js` | Welcome, overview, markers, username changes, snapshots and guide |
| `js/ui/charts.js` | Trends page and its charts |
| `js/ui/audience.js` | Audience page |
| `js/ui/layout.js` | Menus and drawing of the whole page |
| `js/theme.js` | Light or dark theme |
| `js/preload.js` | Early download of the icon font, for the website |
| `tests/` | Tests of the logic, run by Node.js |
| `tests/ui/` | Tests of the interface, run by Playwright |

## Libraries

The app uses Bootstrap, Bootstrap Icons, jQuery (slim) and JSZip. They are npm packages, with their exact versions in `package.json`. `npm install` copies the few files the app loads, with their licenses, to `lib`, which Git ignores. The app only reads `lib`, so it works offline. The zip and the site of each release already include it.

If `lib` is missing or out of date, for example after changing branch, run `npm install` again.

To update a library, install the exact version you want, then copy the files and try the app:

```
npm install --save-exact bootstrap@<version>
node tools/copy-libraries.js
```

Commit `package.json` and `package-lock.json`. To load another file or library, add it to the list in `tools/copy-libraries.js`.

## Generated files

Pages opened from the disk cannot read other files, so the app loads three scripts made from them: `js/version.js`, `js/locales.js` and `js/guide.js`.

At every commit, a Git hook updates them and adds them to the commit. It uses only what you are committing, and stops the commit if the version, a translation or the guide has a mistake. `npm install` turns it on, once for each clone.

To see a change in the app before committing it, run `node tools/build-version.js`, `node tools/build-locales.js` or `node tools/build-guide.js` and reload the page. The tests fail if the three scripts are not up to date.

## Guide

The guide is written in Markdown, in `docs/guide.*.md`, one file per language: the app shows it as a page, and it can be read on GitHub too.

- Images are PNG files in `img/guide/`, with invented or covered data.
- Links start with `https://`, or with `#` for a section of the guide. HTML is not allowed.
- It must suit both those who use the app online and those who download it.
- Images show Instagram in Italian in the Italian guide, and in English in all the others. There, say so in the text that describes each image, and keep the English names of the export entries next to the translated ones.
- To add a language, copy `guide.en.md` to a file named after the language code, such as `guide.pl.md`. Languages without a guide show the English one.

## Translations

Each language is a JSON file in `locales`, in the [i18next](https://www.i18next.com/misc/json-format) format. `en.json` holds the original texts.

The Italian texts are by Mirko Pagliai, the author. The other translations, for now Spanish, Brazilian Portuguese, German and French, are made by Claude, an AI: corrections from people who speak these languages are welcome. If you find a mistake or something inconsistent, [open an issue](#bug-reports) or fix it yourself with a [pull request](#pull-requests), as explained below.

1. **To fix a language,** edit its file. **To add one,** copy `en.json` to a file named after the language code, such as `pl.json`, and translate the texts. `language.name` is the name of the language as its speakers write it.
2. Update the file the app loads:

   ```
   node tools/build-locales.js
   ```

   If something is missing or wrong, it tells you what and changes nothing.
3. Reload `index.html`, pick the language from the menu and look at the result. A new language appears there by itself.
4. Commit the JSON file: the [Git hook](#generated-files) adds `js/locales.js`.

Translate only the texts, not their names on the left, and keep the parts in double braces, such as `{{count}}`, as they are.

Texts that depend on a number have one entry for each plural form, such as `account_one` and `account_other`. Use the forms [your language needs](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html), adding or removing `_zero`, `_one`, `_two`, `_few` and `_many`; `_other` is always required.

The tests also check that `js/locales.js` is up to date and that every text used in the code exists in `en.json`.

The README is translated too, in `README.*.md`. When you change `README.md`, change the others as well. A new language also goes in the line of links at the top of each of them.

## Pages of the website

Search engines need an address for each language, with its texts already in the page. At every release, `tools/build-site.js` makes them from `index.html` and the translations: `index.html` for English and for who has no better match, then `it.html`, `es.html` and so on. A new language gets its page by itself. They are only on the website: neither the repository nor the zip has them.

In `index.html`, `data-i18n` names the text of an element, `data-i18n-label` the one of its `aria-label`, and `data-i18n-content` the one of its `content`. What is written there must be the English text: the tests check it.

To see the pages, run `npm install`, then:

```
mkdir -p build/site
cp -r index.html css img js lib build/site/
node tools/build-site.js build/site
```

and open a page in `build/site`. Git ignores that folder.

## Releases

For transparency and insight into our release cycle and to maintain backward compatibility, *FollowGraphy* will be maintained under the [Semantic Versioning guidelines](https://semver.org).

Here, backward compatibility means that a new version keeps working with the data saved in the browser and with the markers files exported by the earlier ones. A change that breaks this needs a new major version.

Publishing a release on GitHub starts `.github/workflows/release.yml`. It copies what `CHANGELOG.md` says about that version into the description of the release, attaches a zip with only the files of the app, [libraries](#libraries) included, and puts the same files online with GitHub Pages, with [one page for each language](#pages-of-the-website). Pushes to `main` do not change the site.

Right after a release, prepare the next version on `develop`:

1. Write its number in `VERSION`, and nowhere else.
2. Add its entry at the top of `CHANGELOG.md`, with the version alone as the title, such as `## 1.0.0-beta2`. It can stay empty until the first change. The tests fail if the latest entry is not about the version in `VERSION`.
3. Commit and push: the [Git hook](#generated-files) updates the version shown in the app.

From then on, add to that entry every change that matters to those who use the app. When `develop` is ready:

1. Open a pull request from `develop` to `main`. When the tests pass, merge it with a merge commit, not with a squash or a rebase, and keep `develop`: the two branches go on sharing the same history.
2. Publish the release from `main`, with the content of `VERSION` and a `v` in front as the tag, such as `v1.0.0-beta2`. Leave the description empty: the workflow replaces it.

If the tag is wrong, or the changelog has no entry for the version or an empty one, the workflow stops before changing the release and the site.

## License

By contributing, you agree that your work is released under the [MIT license](LICENSE).
