# Workout tracker

A full-body workout deck. Each workout serves one exercise from each of four
groups (Legs, Push, Pull, Hinge & Core), rotating so consecutive workouts
differ. Plain HTML/CSS/JS, no build step, no dependencies. The app is in `app/`.

## Using it

- **Start workout** deals four cards. They stay the same if the app is reloaded.
- Set weight (5 lb steps) and reps, then tap **Log set**. Target: 3 sets of 8–12.
- **Swap exercise** moves to another in the same group. **Gym doesn't have it**
  swaps and hides it; tick it again on the start screen.
- **Finish workout** when done. A workout idle for 4 hours closes by itself.
- There is no weekly schedule. The next workout is whenever you start one.

## Changing the deck

Edit `app/deck.js`: exercise names, starting weights and the set/rep target.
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

In the browser's localStorage, so it is separate on each device **and each
address**. The phone does not see sets logged on the PC, and if the PC's IP
address changes, the phone starts empty (the old data returns with the old
address). The app also only loads while the PC server is running.
`app/storage.js` is the only file that touches storage.
