# Contributing

Issues, pull requests and comments must be in English.

## Bug reports

[Open an issue](https://github.com/mirko-pagliai/followgraphy/issues/new) with:

- the app version, shown at the bottom of the page, and your browser with its version;
- the steps to reproduce the bug, with invented data if you can;
- what you expected, what happened instead and any error from the browser console.

**Never attach a real export or markers file**, and hide usernames in screenshots and errors: issues are public.

## Pull requests

- For anything larger than a small fix, open an issue first.
- One topic per pull request, based on `main`.
- Run the tests and ESLint when you change the code, and add or update tests when it makes sense.
- Use only invented data in code, tests and screenshots.
- The app must keep working offline, opened with a double click: no web server, no CDN and no network requests.

## Development

There is nothing to build: edit the files and reload `index.html`. Tests use invented data and need only Node.js 22 or later:

```
node --test
```

[ESLint](https://eslint.org) finds mistakes and keeps the style consistent. It is the only thing to install, with npm, and only if you change the code (Node.js 22.13 or later in the 22 series, or 24 and later):

```
npm ci
npm run lint
```

`npm run lint:fix` corrects most style problems by itself. The rules are in `eslint.config.mjs`; the `lib` folder is not checked.

GitHub runs both the tests and ESLint on pull requests and on `main`, when the files they read change.

| Path | Content |
|---|---|
| `VERSION` | Current version, the same as in `js/config.js` |
| `CHANGELOG.md` | What changed in each version |
| `package.json`, `eslint.config.mjs` | Development tools: the app does not use them |
| `js/config.js` | App name and version |
| `js/i18n.js`, `js/lang/` | Translations |
| `js/parser.js` | Reading the zips |
| `js/analysis.js` | Lists and comparisons |
| `js/markers.js` | Markers and username changes |
| `js/storage.js` | Saving in the browser (IndexedDB) |
| `js/app.js` | Interface |
| `js/theme.js` | Light or dark theme |

## Translations

- **To fix a language,** edit its file in `js/lang`.
- **To add one,** copy `js/lang/en.js`, change the language code and name, translate the messages and add the new file to `index.html`.

Keep the message names and the parts in braces, such as `{count}`, as they are: the tests check them.

## License

By contributing, you agree that your work is released under the [MIT license](LICENSE).
