# Guide

FollowGraphy compares the exports of your Instagram account: each one is a snapshot of your followers and of the accounts you follow, on the day you asked for it.

## Export from Instagram

From a computer, in the browser:

1. Sign in to Instagram, open [Export your information](https://accountscenter.instagram.com/info_and_permissions/dyi/) and press **Create export**. If the link does not work, go to **More > Settings > Accounts Center > Your information and permissions > Export your information**.

   ![Export your information, with the Create export button](../img/guide/create-export.png)

2. Choose your Instagram profile, then **Export to device**.
3. Open **Customize information**, leave only **Followers and following** selected and press **Save**.

   ![Followers and following selected, under Connections](../img/guide/followers-and-following.png)

4. In **Date range** choose **All time**, because the default is only the last year. In **Format** choose **JSON**.
5. Check that the summary shows these choices and press **Start export**.

   ![Confirm your export, with Followers and following, All time and JSON](../img/guide/confirm-export.png)

6. When Instagram tells you that the export is ready, go back to the same page and download the zip. You have four days.

Those lists are all the app needs, and the download stays small. An export with all your data works too, up to 500 MB: the rest is ignored. HTML works as well as JSON, with some [limits](#limits).

## Load your files

1. Keep all the zips in one folder, without unzipping or renaming them. If you downloaded the app, there is already one for them: `snapshots`.
2. Press **Load folder** and select it. The browser may talk about "uploading": the files are only read, and stay on your device.

You can also press **Add files**, or drop the zips on the page.

What you loaded is still there the next time you open the app, in the same browser.

## Compare two snapshots

With one snapshot you see who does not follow you back. **You need at least two to see who unfollowed you**, so repeat the export whenever you want to know what changed.

The app compares the latest snapshot with the one before it. To choose others, use **Snapshot** and **Compare with**, above the lists. On a small screen, open **Lists and snapshots** first.

Click a username to see its history through all your snapshots.

## Where your data is

Snapshots, markers and settings are saved in the browser you are using, and nowhere else.

**Each browser has its own data.** You will not find it in another browser, in another profile of the same browser or on another device. The online app and a downloaded copy do not share it either. To bring it over:

1. In the first one, open **Markers** and press **Export markers**.
2. In the other one, load the same zips and the markers file you just exported.

In a private window, data is lost when you close it.

If the browser data is cleared:

- **Snapshots** come back by loading the zips again, so keep them.
- **Markers** come back only if you exported them. Keep the file in the same folder as the zips: it is read together with them. With several files, the most recent change to each account wins.

To start over, open **Markers** and press **Remove all**: markers and notes of the account shown are lost, and older markers files do not bring them back. Then export the markers again: if the browser data is cleared later, the new file is what keeps them removed.

## Privacy

- **Your data is not sent anywhere.** The app reads the zips on your device. It has no account to create, no statistics and no tracking, and the browser blocks its connections to any server.
- **It never signs in to Instagram** and never asks for your password. In the zip it reads only the followers, following, recently unfollowed and pending requests lists.
- **If you use it online,** the page comes from GitHub, which receives your IP address as any website does. Your zips are not sent there.
- **Links open only when you click them.** From then on you are on another website, such as Instagram or GitHub.

What the app cannot protect you from:

- Saved data is not encrypted: anyone who can use your browser profile can see it. The same goes for your zips, markers files and exported lists.
- Browser extensions that are allowed to read the page can see your data too. For a downloaded copy, they need access to local files.
- If you use a downloaded copy, the browser may let other local pages read the same storage: only open local HTML files you trust.

The zips, the markers file and the exported lists also contain other people's usernames: be careful where you copy them.

## Limits

- Deactivated accounts can appear among those who unfollowed you: the export does not tell them apart.
- The charts use one snapshot, and an export holds only the accounts that are still there: those who followed you and then stopped are not counted.
- Username changes are inferred from the follow date, so they need your confirmation.
- In HTML exports the follow dates have no seconds, so username changes are a little harder to recognize: JSON is the better choice. Snapshots in the two formats can be compared with each other.
- HTML exports are read when Instagram is in English, Italian, Spanish, French, German, Portuguese or Dutch.
- The app works in recent versions of Chrome, Brave and Firefox on a computer.

## Report a problem

Something does not work, or you have an idea? [Open an issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): you only need a free GitHub account.

- **Write in English only.** Issues in any other language will not be considered.
- Check the [existing issues](https://github.com/mirko-pagliai/followgraphy/issues) first: yours may already be there.
- Say what you did, what you expected and what happened instead.
- Tell us your browser, your device and the app version, shown at the bottom of the page.
- **Never attach your Instagram export or your markers file**, and hide usernames in screenshots: issues are public, and those files contain personal data, also about other people.
