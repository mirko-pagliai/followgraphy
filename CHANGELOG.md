# Changelog

## 1.0.0-beta5

- The first page says what the app does, and so does the title of the browser tab, in every language. Search engines can read both.
- On the website each language has its own address, such as `it.html`, so that search engines can find it. Links to all of them are at the bottom of the page.
- The README is also in Spanish, Brazilian Portuguese, German and French, translated by Claude, an AI. Corrections are welcome.

## 1.0.0-beta4

- The CSV file of "You no longer follow" also has the day you stopped following each account, when the export has it.
- Sharing the link of the website in chats and social networks shows a preview with title, description and image.

## 1.0.0-beta3

- The page opens faster on slow connections, and the icons appear sooner.
- In the lists, search, order and filters are in a gray box, apart from the accounts.
- On phones the header has more space, and its rows are as wide as the page.
- "You no longer follow" also tells the day you stopped following each account, when the export has it.
- Messages have a color and an icon that tell whether something is done, needs attention or failed. Before, they all looked the same.
- Removing a single snapshot asks for confirmation in a window of the app, no longer in the one of the browser.

## 1.0.0-beta2

- Only JSON exports are read. HTML ones, less precise, are no longer supported: if you open one, a message says to export again choosing JSON. If you have snapshots read from HTML exports, remove them.
- The lists show how many likes and comments you left to each account, and can be sorted by them, when the export also has them.
- Audience page, for professional accounts: age, gender, cities and countries of your followers, and how many started and stopped following you. It appears when the export also has "Past Instagram insights".
- A label shows which accounts are among your close friends or favorites on Instagram, so that you do not unfollow them by mistake. For the snapshots you already have, open the same zips again.
- The first page and the guide say which entry of the export is required ("Followers and following"), and which optional ones you can add. Any other data in the export is ignored.
- "What's new" in the menu opens the releases on GitHub.
- New languages, for the app and the guide: Spanish, Brazilian Portuguese, German and French, translated by Claude, an AI. Corrections are welcome.
- The guide in Italian shows Instagram in Italian.
- The README explains how to use the app online, or download a copy that also works offline.
- The source code no longer includes the libraries, which are installed with `npm install`. The website and the zip attached to each release still have them.
- All the snapshots of an account can be removed at once, with an undo. Markers and the zips on your device stay.
- After exporting the markers, the message says to keep the file with your zips, without naming a folder that only the downloaded copy has.
- The guide opens in a new tab from its link on the first page, so that the steps stay in sight.
- File names are in italics in every message, in the list of snapshots and in the guide.
- "Open files" and "Open folder" replace "Add files" and "Load folder": nothing was ever uploaded, and now the words say so too.
- Clearer icons for pending requests, accounts that followed you again, deactivated accounts and the "Open files" button.

## 1.0.0-beta1

First beta.

- App icon.
- Zip import, in JSON or HTML format, lists and comparison between two snapshots. Reloading the page keeps the open section, and Back and Forward move between sections.
- History of an account through all the snapshots, by clicking its username. The icon next to it opens the profile on Instagram.
- Markers, with export to a file, and username changes. Several accounts can be marked together, with a single undo. All the markers of an account can be removed at once.
- Trends page with two charts: how long accounts take to follow you back, and new followers by week or month.
- Export of any list to a CSV file for spreadsheets, following its search and filters.
- Guide inside the app, also before loading any file: how to export from Instagram, step by step, where data is kept, privacy and limits.
- Interface in English and Italian: follows the browser, or the language you force from the menu. Dates and numbers use the format of that language, and of your region when the browser tells it.
- Bootstrap theme and icons. Light or dark theme: follows the system until you pick one with the button.
- On phones and tablets, lists and snapshots open from a button, so that the open list is in sight.
- Footer with copyright, license, version, with a link to what changed, and a link to the source code. It also states that the app is not affiliated with Instagram or Meta.
- The format of each snapshot is shown in the menus and in the list of snapshots.
