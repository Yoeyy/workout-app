# Workout tracker

A full-body workout deck with a leg and glute focus. Each workout deals, in order:
a squat or lunge, a hinge or glute move, core, upper body (push and pull take
turns), and an optional third leg exercise. Plain HTML/CSS/JS, no build step, no
dependencies. The app is in `app/`.

## Using it

- **Start workout** deals the cards. They stay the same if the app is reloaded.
- Set weight (5 lb steps) and reps, then tap **Log set**. Start with 2 sets of
  8–12 and build to 3.
- A **rest timer** (2:00) starts after each set, with +30s and Skip. On iPhone it
  cannot alert you while the phone is locked or another app is open.
- The **How to** tab on a card shows setup, the movement and common mistakes.
- Workouts draw from a short list of 2 or 3 exercises per card. **Swap exercise**
  moves to another on that list. **Gym doesn't have it** asks you for a
  replacement from the library and hides the old one.
- **Edit exercises** (start screen) changes the short lists, restores hidden
  exercises, or resets to the original picks.
- **Finish workout** when done. A workout idle for 4 hours closes by itself.
- There is no weekly schedule. The next workout is whenever you start one.

## Changing the deck

Edit `app/deck.js`: the library, the default picks, starting weights and the
set/rep target.
History is matched by name, so a renamed exercise starts fresh.

## Run on the PC

In PowerShell:

```powershell
python -m http.server 8123 --bind 127.0.0.1 --directory F:\WorkoutApp\app
```

Open <http://localhost:8123>. Press Ctrl+C to stop.

## Open on an iPhone (same Wi-Fi)

Listen on the network instead:

```powershell
python -m http.server 8123 --bind 0.0.0.0 --directory F:\WorkoutApp\app
```

Find the PC's address:

```powershell
ipconfig
```

In Safari on the phone open `http://<that IPv4 address>:8123`, then
Share > Add to Home Screen. If it does not load, Windows Firewall is probably
blocking Python. If the phone shows an old version after an update, reload it.

## Where the data is

In the browser's localStorage, so it is separate on each device and each
address. To back it up to a Google Sheet, move it between devices, or put the
app online and on your iPhone, follow [SETUP.md](SETUP.md).
`app/storage.js` is the only file that touches storage.

## Files

- `app/`: the app. `sw.js` makes it open offline; add any new app file to its list.
- `sheet/Code.gs`: the script that goes inside your Google Sheet.
- `.github/workflows/pages.yml`: publishes `app/` if you push to GitHub.

## Keeping private things out of git

Passwords, private links and personal details must never go in the code, because
old versions stay visible in the history.

A check in `.githooks/` blocks commits that look like they contain them. Turn it
on once in each new copy of this project (it needs Node.js):

```powershell
git config core.hooksPath .githooks
```

Put your own details (name, email, and so on), one per line, in
`.githooks/private-terms.txt`. Git ignores that file, so it has to be recreated
in a new copy. To check all current files:

```powershell
node .githooks/check.js --all
```

It only recognises patterns and the terms you list. It cannot spot a password
written as ordinary text, details inside images or other binary files, or changes
made on the GitHub website. Look over what you are committing as well.

