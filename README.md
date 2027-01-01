# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

**English** · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

See how your Instagram followers change over time, using the zip files you get from Instagram's "Export your information".

*FollowGraphy* runs entirely in your browser: it does not send your data anywhere and keeps it on your device. It needs no installation, sign-up or new account, and it does not use the credentials of your Instagram account (see [Privacy](#privacy)).

*FollowGraphy* was born because many similar websites and apps offer only the basic features for free and charge for the others, may ask you to send them your data, and work on one or two snapshots at a time. Here all the features are free, your data does not leave your device, and you can keep as many snapshots as you want and compare them with each other.

It is free and open source: anyone can use, study, change and share it, under the [MIT license](LICENSE).

***FollowGraphy* is not affiliated with Instagram or Meta.**

![Overview with invented data](docs/screenshot-en.png)

## Features

- **Lists:** who does not follow you back, who you do not follow back, mutuals, pending requests. You can search, sort and filter each list by marker and, in "Not following back", hide the accounts you followed only recently. A label shows who is among your close friends or favorites on Instagram.
- **Comparison between two snapshots:** who unfollowed you, new followers, who followed you again, who you no longer follow.
- **Account history:** click a username to see when that account followed you, stopped and came back, using all your snapshots. When the exact day is not known, you see the two snapshots it happened between.
- **Trends:** two charts. How many days accounts take to follow you back, to know how long to wait before deciding that someone does not, and new followers by week or month.
- **Your likes and comments:** how many you left to each account, if you export them too, to know whom you would miss before unfollowing. You can also sort the lists by them.
- **Audience:** age, gender, cities and countries of your followers, and how many you gained and lost in about 90 days. Only for professional accounts that also export their insights.
- **Markers:** whitelist, to unfollow, later, deactivated, plus a free note. "To unfollow" is checked at every new snapshot, and you are warned when a whitelisted account stops following you. You can select several accounts, or all those matching the search and filters, and mark them together.
- **CSV export:** each list can be saved as a file for Excel and other spreadsheets, with profile link, date, marker and note. It holds all the accounts matching the search and filters.
- **Username changes:** suggested by the app; once confirmed, the marker moves to the new username.
- **Languages:** English, Italian, Spanish, Brazilian Portuguese, German and French. By default the app follows the browser, or you can force one from the menu. The Italian texts are by Mirko Pagliai, the author; the Spanish, Portuguese, German and French ones are translated by Claude, an AI. If you find a mistake or something inconsistent, see [Feedback and support](#feedback-and-support).
- **Light and dark theme:** the one of your system, or the one you pick.

![Accounts not following back, with invented data](docs/screenshot-list-en.png)

![Trends, with invented data](docs/screenshot-trends-en.png)

## Getting started

**Open [*FollowGraphy*](https://mirko-pagliai.github.io/followgraphy/)** and follow the steps on the page. The [guide](docs/guide.en.md), also linked there, shows how to export your data from Instagram. **Choose the JSON format:** it is the only one the app reads.

The only required entry of the export is **Followers and following**. The others are [optional](docs/guide.en.md#open-your-first-snapshot): without them, you simply do not see the parts that depend on them.

- **Likes**, **Comments** and **Story interactions** add your likes and comments to each account.
- **Past Instagram insights** adds the **Audience** page, for professional accounts.

If the export also contains other data, it is not a problem: *FollowGraphy* ignores it.

If you prefer a copy on your computer, which also works offline:

1. Open the [releases](https://github.com/mirko-pagliai/followgraphy/releases) and, under "Assets" of the latest one, download the zip whose name starts with `followgraphy-`. Take the zip of the release, not the source code: that one lacks the libraries, which have to be installed with `npm install` (see [CONTRIBUTING.md](CONTRIBUTING.md)).
2. Unzip it and double-click `index.html`.
3. To keep all your Instagram zips together, put them in the `snapshots` folder, which is there for this, and select it with **Open folder**.

The website and the downloaded copy keep separate data: what you open in one does not appear in the other.

## Privacy

*FollowGraphy* works only on your device: it sends nothing, has no statistics or tracking, and never asks for your Instagram password. The [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) in `index.html` makes the browser block connections to any server.

The guide also explains [what it cannot protect you from](docs/guide.en.md#privacy).

## Feedback and support

Something does not work, or you have an idea? See [how to report it](docs/guide.en.md#report-a-problem), in English only. **Never attach your Instagram export or your markers file:** issues are public.

Want to help with code or translations? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

*FollowGraphy* is free, open source software, released under the [MIT license](LICENSE). You can use, change and redistribute it, also commercially, as long as you keep the copyright and license notice. It comes with no warranty.

The app uses third-party libraries, also open source, which a downloaded copy has in the `lib` folder: Bootstrap, Bootstrap Icons, jQuery (slim) and JSZip, each with its own license.
