# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

*[Leggi in italiano](README.it.md)*

See how your Instagram followers change over time, using the zip files you get from Instagram's "Export your information".

FollowGraphy is made only of HTML, CSS and JavaScript, and runs entirely in your browser. It needs no web server, no installation and no Instagram password, and it sends your data nowhere: see [Privacy and security](#privacy-and-security).

It is free and open source: anyone can use, study, change and share it, under the [MIT license](LICENSE).

**FollowGraphy is not affiliated with Instagram or Meta.**

![Overview with invented data](docs/screenshot-en.png)

## Features

- **Lists:** who does not follow you back, who you do not follow back, mutuals, pending requests. You can search, sort and filter each list by marker and, in "Not following back", hide the accounts you followed only recently.
- **Comparison between two snapshots:** who unfollowed you, new followers, who followed you again, who you no longer follow.
- **Account history:** click a username to see when that account followed you, stopped and came back, using all the snapshots you loaded. When the exact day is not known, you see the two snapshots it happened between.
- **Trends:** two charts. How many days accounts take to follow you back, to know how long to wait before deciding that someone does not, and new followers by week or month.
- **Markers:** whitelist, to unfollow, later, deactivated, plus a free note. "To unfollow" is checked at every new snapshot, and you are warned when a whitelisted account stops following you. You can select several accounts, or all those matching the search and filters, and mark them together.
- **CSV export:** each list can be saved as a file for Excel and other spreadsheets, with profile link, date, marker and note. It holds all the accounts matching the search and filters.
- **Username changes:** suggested by the app; once confirmed, the marker moves to the new username.
- **Languages:** English and Italian. By default the app follows the browser, or you can force one from the menu.
- **Light and dark theme:** the one of your system, or the one you pick.

![Accounts not following back, with invented data](docs/screenshot-list-en.png)

![Trends, with invented data](docs/screenshot-trends-en.png)

## Getting started

1. Download this repository and unzip it.
2. On Instagram, export only "Followers and following", in **JSON** format, with the widest date range ("All time"). HTML works too: see [Limits](#limits). Those lists are all the app needs, and the download stays small. An export with all your data works too, up to 500 MB: the rest is ignored.
3. Put the zip you receive in the `snapshots` folder. Do not unzip or rename it.
4. Double-click `index.html`, press **Load folder** and select `snapshots`.

Repeat steps 2 to 4 whenever you want a new snapshot. You need at least two to see who unfollowed you.

## Privacy and security

FollowGraphy works only on the device you use it on.

- **Nothing is sent.** There is no server behind it, no account to create, no statistics or tracking. "Loading" a zip only means that the browser reads it from your disk.
- **The browser enforces it.** The [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) in `index.html` blocks connections to any server and lets the page load only local files. Everything it needs, libraries included, is in this repository.
- **It never signs in to Instagram** and never asks for your password: it reads only the followers, following, recently unfollowed and pending requests lists in the zip.
- **Links open only when you click them.** The icon next to a username opens that profile on Instagram, and the footer links open GitHub and the author's Instagram profile: from then on you are on their website.
- **You can check.** The code is public and is not minified, except for the third-party libraries.

What it cannot protect you from:

- Saved data is not encrypted: anyone who can use your browser profile can see it. The same goes for your zips, markers files and exported lists.
- Browser extensions that are allowed to read local files can read this page too.
- Browsers may let other local pages (`file://`) read the same storage: only open local HTML files you trust.

The zips, the markers file and the exported lists also contain other people's usernames: be careful where you copy them. The `.gitignore` file keeps everything in `snapshots`, and the exported lists, out of the repository.

## Where data is kept

Snapshots, markers and settings are saved in the storage of the browser you are using, and nowhere else.

**Each browser has its own data.** If you use another browser, another profile of the same browser or another device, you will not find the same data there, even if you are the same person: nothing is synchronized. To bring it over:

1. In the first browser, open **Markers** and press **Export markers**.
2. In the other one, load the same zips and the markers file you just exported.

In a private window, data is lost when you close it.

If the browser data is cleared:

- **Snapshots** come back by loading the folder again, so keep the original zips.
- **Markers** come back only if you saved them: open **Markers**, press **Export markers** and move the file to `snapshots`. It is read together with the zips. With several files, the most recent change to each account wins.

To start over, open **Markers** and press **Remove all**: markers and notes of the account shown are lost, and older markers files do not bring them back. Then export the markers again: if the browser data is cleared later, the new file is what keeps them removed.

## Limits

- Deactivated accounts can appear among those who unfollowed you: the export does not tell them apart.
- The charts use one snapshot, and an export holds only the accounts that are still there: those who followed you and then stopped are not counted.
- Username changes are inferred from the follow date, so they need your confirmation.
- In HTML exports the follow dates have no seconds, so username changes are a little harder to recognize: JSON is the better choice. Snapshots in the two formats can be compared with each other.
- HTML exports are read when Instagram is in English, Italian, Spanish, French, German, Portuguese or Dutch.
- Works in recent versions of Chrome, Brave and Firefox on a computer.

## Feedback and support

Something does not work, or you have an idea? [Open an issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): you only need a free GitHub account.

- **Write in English only.** Issues in any other language will not be considered.
- Check the [existing issues](https://github.com/mirko-pagliai/followgraphy/issues) first: yours may already be there.
- Say what you did, what you expected and what happened instead.
- Tell us your browser, your device and the app version, shown at the bottom of the page.
- **Never attach your Instagram export or your markers file**, and hide usernames in screenshots: issues are public, and those files contain personal data, also about other people.

Want to help with code or translations? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

FollowGraphy is free, open source software, released under the [MIT license](LICENSE). You can use, change and redistribute it, also commercially, as long as you keep the copyright and license notice. It comes with no warranty.

The `lib` folder contains third-party libraries, also open source: Bootstrap, Bootstrap Icons, jQuery (slim) and JSZip, each with its own license.
