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
- Run the tests when you change the code, and add or update them when it makes sense.
- Use only invented data in code, tests and screenshots.
- The app must keep working offline, opened with a double click: no web server, no CDN and no network requests.

## Development

There is nothing to build: edit the files and reload `index.html`. Tests use invented data and need only Node.js 22 or later:

```
node --test
```

GitHub also runs them on pull requests and on `main`, when files the tests rely on change.

| Path | Content |
|---|---|
| `VERSION` | Current version, the same as in `js/config.js` |
| `CHANGELOG.md` | What changed in each version |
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
