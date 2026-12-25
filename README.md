# <img src="img/icon.svg" width="40" height="40" alt="" align="absmiddle"> FollowGraphy

*[Leggi in italiano](README.it.md)*

See how your Instagram followers change over time, using the zip files you get from Instagram's "Export your information".

FollowGraphy is made only of HTML, CSS and JavaScript, and runs entirely in your browser. It needs no web server, no installation and no Instagram password, and it sends your data nowhere: see [Privacy](#privacy).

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
2. Double-click `index.html`.
3. Follow the steps on the page. The **guide**, linked there, shows how to export your followers from Instagram.
4. To keep all the zips together, put them in the `snapshots` folder, which is there for this, and select it with **Load folder**. Git ignores what you put in it.

You can also read the [guide](docs/guide.en.md) here. It covers [where your data is](docs/guide.en.md#where-your-data-is) and the [limits](docs/guide.en.md#limits) too.

## Privacy

FollowGraphy works only on your device: it sends nothing, has no statistics or tracking, and never asks for your Instagram password. The [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP) in `index.html` makes the browser block connections to any server.

The guide also explains [what it cannot protect you from](docs/guide.en.md#privacy).

## Feedback and support

Something does not work, or you have an idea? See [how to report it](docs/guide.en.md#report-a-problem), in English only. **Never attach your Instagram export or your markers file:** issues are public.

Want to help with code or translations? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

FollowGraphy is free, open source software, released under the [MIT license](LICENSE). You can use, change and redistribute it, also commercially, as long as you keep the copyright and license notice. It comes with no warranty.

The `lib` folder contains third-party libraries, also open source: Bootstrap, Bootstrap Icons, jQuery (slim) and JSZip, each with its own license.
