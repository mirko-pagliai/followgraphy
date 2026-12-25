# Guide

FollowGraphy compares the exports of your Instagram account: each one is a snapshot of your followers and of the accounts you follow, on the day you asked for it.

## Open your first snapshot

From a computer, in the browser:

1. On Instagram, open [Accounts Center](https://accountscenter.instagram.com/) (**Meta Account** for some accounts).
2. Choose **Your information and permissions**, then **Export your information** and **Create export**.

   ![Export your information, with the Create export button](../img/guide/create-export.png)

3. Select the profile you want, if more than one appears, then **Export to device**.
4. Choose **Customize information**, deselect everything, then select the ones you need among these and press **Save**:

   - **Followers and following**, the only **required** one: all the lists, the comparisons and the charts. It already includes pending requests, close friends and favorites.
   - **Likes**, optional: how many likes you left to the posts and comments of each account.
   - **Comments**, optional: how many comments you left to each account.
   - **Story interactions**, optional: how many likes you left to the stories of each account.
   - **Past Instagram insights**, optional and only for professional accounts: the **Audience** page, with age, gender, cities and countries of your followers, and how many started and stopped following you in about 90 days.

   The page is long: **Comments**, **Likes** and **Story interactions** are under "Your Instagram activity", **Followers and following** under "Connections" and **Past Instagram insights** under "Logged information". If you also select other data, or everything, it is not a problem: the app ignores it, as long as the zip is not over 500 MB. With only the entries you need, though, the export is smaller and ready sooner.

   ![Comments, Likes and Story interactions selected, under Your Instagram activity](../img/guide/activity.png)

   ![Followers and following selected, under Connections, and Past Instagram insights, under Logged information](../img/guide/connections-and-insights.png)

5. Choose **Date range** and select **All time** (or the widest range available).
6. Choose **Format** and select **JSON**.
7. Press **Start export**. When the export is ready, you will get an email and find the archive to download in the same section.

   ![Confirm your export, with the chosen entries, All time and JSON](../img/guide/confirm-export.png)

8. Download the zip archive to your device, without unzipping it.
9. Press **Open files** and select the zip.

If an optional entry is missing, the app works all the same: you simply do not see that part. Likes and comments appear in the lists, which you can sort by **Most interactions**, and only cover the date range of the export.

You have four days to download the archive. The browser may talk about "uploading": the files are only read, and stay on your device.

**The app only reads exports in JSON format.** If you chose HTML, export again.

If you do not change the date range, Instagram exports only the last year.

## Open more snapshots

Repeat the export and open the new zip in the same way. You can also select more than one, or drop them on the page.

If you collect the zips in a folder, press **Open folder** and select it: they are read all together, and the snapshots you already have are not duplicated. In this case do not rename the zips, because the app recognizes them by their name. If you downloaded the app, there is already a folder for them, *snapshots*.

The snapshots you opened are still there the next time you open the app, in the same browser.

## Compare two snapshots

With one snapshot you see who does not follow you back. **You need at least two to see who unfollowed you**, so repeat the export whenever you want to know what changed.

The app compares the latest snapshot with the one before it. To choose others, use **Snapshot** and **Compare with**, above the lists. On a small screen, open **Lists and snapshots** first.

Click a username to see its history through all your snapshots.

## Where your data is

Snapshots, markers and settings are saved in the browser you are using, and nowhere else.

**Each browser has its own data.** You will not find it in another browser, in another profile of the same browser or on another device. The online app and a downloaded copy do not share it either. To bring it over:

1. In the first one, open **Markers** and press **Export markers**.
2. In the other one, open the same zips and the markers file you just exported.

In a private window, data is lost when you close it.

If the browser data is cleared:

- **Snapshots** come back by opening the zips again, so keep them.
- **Markers** come back only if you exported them. Keep the file in the same folder as the zips: it is read together with them. With several files, the most recent change to each account wins.

To start over, open **Markers** and press **Remove all**: markers and notes of the account shown are lost, and older markers files do not bring them back. Then export the markers again: if the browser data is cleared later, the new file is what keeps them removed.

## Privacy

- **Your data is not sent anywhere.** The app reads the zips on your device. It has no account to create, no statistics and no tracking, and the browser blocks its connections to any server.
- **It never signs in to Instagram** and never asks for your password. In the zip it reads only the followers, following, recently unfollowed, pending requests, close friends and favorites lists and, if you exported them, the audience insights and your likes and comments. Likes and comments are only counted, for each account in the lists: their contents are not saved.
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
- The app works in recent versions of Chrome, Brave and Firefox on a computer.

## Report a problem

Something does not work, or you have an idea? [Open an issue](https://github.com/mirko-pagliai/followgraphy/issues/new/choose): you only need a free GitHub account.

- **Write in English only.** Issues in any other language will not be considered.
- Check the [existing issues](https://github.com/mirko-pagliai/followgraphy/issues) first: yours may already be there.
- Say what you did, what you expected and what happened instead.
- Tell us your browser, your device and the app version, shown at the bottom of the page.
- **Never attach your Instagram export or your markers file**, and hide usernames in screenshots: issues are public, and those files contain personal data, also about other people.
