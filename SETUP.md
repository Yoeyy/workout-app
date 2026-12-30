# Setup, step by step

Three parts. Part A works today on your PC. Parts B and C put the app on your
iPhone. Menu names at Google and GitHub change now and then; if one differs,
look for the closest match.

## The pieces

- **The app** is a few files (in `app/`) that run inside the browser. Your sets
  are saved on the device itself, so logging works with no signal.
- **Hosting** means putting those files on a web server so your phone can fetch
  them from anywhere.
- **The Google Sheet** is your backup and your data. A small script inside it
  receives sets from the app.

Publishing the app publishes only its code. Your workouts, the Sheet's address
and your token are never in the code.

## A. Connect a Google Sheet

1. Go to <https://sheets.new> with your personal Google account. Name the sheet
   "Workout log".
2. Choose **Extensions > Apps Script**. This opens a code editor attached to
   that sheet.
3. Delete what is there, paste in everything from `sheet/Code.gs`, and save.
4. In the toolbar pick the function `setup` and press **Run**. Google asks you
   to allow it. You will see "Google hasn't verified this app" because you are
   its only author: choose **Advanced**, then continue to your project, then
   **Allow**. It can only touch this one sheet.
5. The **Execution log** shows `Your token: ...`. Copy it. The token is a
   password that proves a request came from you.
6. Press **Deploy > New deployment**, click the gear, choose **Web app**. Set
   **Execute as: Me** and **Who has access: Anyone**, then **Deploy**. "Anyone"
   means the app can reach the address without a Google sign-in; without your
   token the script gives nothing back.
7. Copy the **Web app URL** (it ends in `/exec`).
8. In the workout app, open **Google Sheet backup**, paste the URL and token,
   and tap **Save and send**. You should see "Sheet: up to date", and a `Sets`
   tab in your sheet.

Keep the URL and token private. A password manager is a good place for them.

If you later change `Code.gs`, use **Deploy > Manage deployments > edit >
New version** so the URL stays the same. To replace a leaked token, delete
`TOKEN` under **Project Settings > Script properties** and run `setup` again.

## B. Put the app online with GitHub Pages

GitHub Pages is free web hosting straight from a code repository, over `https`
(which offline use requires). On a free account the repository must be
**public**: anyone can read the code and open the app, but they get an empty
app, not your data. Skip this part until you decide you want that.

1. At <https://github.com/new> create a repository named `workout-app`, set it
   to **Public**, and add no README or other files. A repository is the online
   copy of your project folder.
2. Tell your local folder where that copy lives:

   ```powershell
   git -C F:\WorkoutApp remote add origin https://github.com/Yoeyy/workout-app.git
   ```

3. Upload your commits (a commit is a saved snapshot; this is called a push):

   ```powershell
   git -C F:\WorkoutApp push -u origin main
   ```

4. In the repository, open **Settings > Pages** and set **Source** to
   **GitHub Actions**. That lets the recipe in `.github/workflows/pages.yml`
   publish the `app/` folder.
5. Open the **Actions** tab. If the first run failed because Pages was not on
   yet, choose **Re-run all jobs**. When it is green, your app is at
   <https://yoeyy.github.io/workout-app/>.

To release a change later: commit, then `git push`. The phone picks it up the
next time you open the app with signal (close it fully and reopen; GitHub can
take a few minutes).

Anything else you publish on `yoeyy.github.io` shares the browser storage with
this app, including the token, so only publish code you trust there.

## C. Install it on the iPhone

1. Open the address in **Safari**.
2. Tap **Share > Add to Home Screen**.
3. Open it from the new icon. Do all the next steps there: on iPhone the icon
   keeps its own storage, separate from Safari.
4. Open **Google Sheet backup**, enter the same URL and token, and tap
   **Save and send**.
5. Tap **Get sets from the Sheet** to bring over what you logged on the PC
   (connect the PC first, part A).
6. Untick any machines your gym lacks; that choice is kept per device.

## How syncing behaves

- Each set is sent right after you log it. With no signal it waits, and is sent
  when the app is next open and online. The bottom of the screen says how many
  changes are waiting.
- Undo removes the set from the sheet too.
- The app sends changes to the sheet. Editing or deleting rows in the sheet by
  hand does not change what is on your phone.
- Another device's sets arrive only when you tap **Get sets from the Sheet**.
