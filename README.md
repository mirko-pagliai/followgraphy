# <img src="img/icon.svg" width="40" height="40" alt=""> FollowGraphy

*[Leggi in italiano](README.it.md)*

See how your Instagram followers change over time, using the zip files you get from Instagram's "Export your information".

FollowGraphy is made only of HTML, CSS and JavaScript, and runs entirely in your browser. It needs no web server, no installation and no Instagram password, and it is not allowed to connect to the internet: your data stays on your computer.

It is free and open source: anyone can use, study, change and share it, under the [MIT license](LICENSE).

![Overview with invented data](docs/screenshot-en.png)

## Features

- **Lists:** who does not follow you back, who you do not follow back, mutuals, pending requests.
- **Comparison between two snapshots:** who unfollowed you, new followers, who followed you again, who you no longer follow.
- **Markers:** whitelist, to unfollow, later, deactivated, plus a free note. "To unfollow" is checked at every new snapshot, and you are warned when a whitelisted account stops following you.
- **Username changes:** suggested by the app; once confirmed, the marker moves to the new username.
- **Languages:** English and Italian. By default the app follows the browser, or you can force one from the menu.
- **Light and dark theme:** the one of your system, or the one you pick.

## Getting started

1. Download this repository and unzip it.
2. On Instagram, export only "Followers and following", in **JSON** format, with the widest date range ("All time").
3. Put the zip you receive in the `snapshots` folder. Do not unzip or rename it.
4. Double-click `index.html`, press **Load folder** and select `snapshots`.

Repeat steps 2 to 4 whenever you want a new snapshot. You need at least two to see who unfollowed you.

## Where data is kept

Snapshots and markers are saved in the browser. If its data is cleared:

- **Snapshots** come back by loading the folder again, so keep the original zips.
- **Markers** come back only if you saved them: press **Export markers** and move the file to `snapshots`. It is read together with the zips. With several files, the most recent change to each account wins.

To start over, open **Markers** and press **Remove all**: markers and notes of the account shown are lost, and older markers files do not bring them back. Then export the markers again: if the browser data is cleared later, the new file is what keeps them removed.

Browsers may let other local pages (`file://`) read the same storage: only open local HTML files you trust.

The `.gitignore` file keeps everything in `snapshots` out of the repository.

## Limits

- Deactivated accounts can appear among those who unfollowed you: the export does not tell them apart.
- Username changes are inferred from the follow date, so they need your confirmation.
- Exports in HTML format are not supported.
- Tested in Chrome and Brave on desktop.

## Issues

To report a bug or suggest an improvement, [open an issue](https://github.com/mirko-pagliai/followgraphy/issues).

- **Write in English only.** Issues in any other language will not be considered.
- Search the existing issues first: yours may already be there.
- For a bug, include the app version (see [VERSION](VERSION)), your browser, the steps to reproduce it, what you expected and what happened instead.
- **Never attach your export or your markers file**, and hide usernames in screenshots: issues are public, and those files contain personal data, also about other people.

## Development

There is nothing to build. Tests use invented data and need only Node.js 22 or later:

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

To add a language, copy `js/lang/en.js`, translate the messages and add the new file to `index.html`.

## License

FollowGraphy is free, open source software, released under the [MIT license](LICENSE). You can use, change and redistribute it, also commercially, as long as you keep the copyright and license notice. It comes with no warranty.

The `lib` folder contains third-party libraries, also open source: Bootstrap 5.3.9, Bootstrap Icons 1.13.2, jQuery 4.1.0 (slim) and JSZip 3.10.1, each with its own license.

FollowGraphy is not affiliated with Instagram or Meta.
