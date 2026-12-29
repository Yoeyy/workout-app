# Workout tracker

A one-card set logger: adjust weight (5 lb steps) and reps, tap **Log set**.
Plain HTML/CSS/JS, no build step, no dependencies. The app is in `app/`.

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

Find the PC's Wi-Fi address:

```powershell
ipconfig
```

In Safari on the phone open `http://<that IPv4 address>:8123`, then
Share > Add to Home Screen. If it does not load, Windows Firewall is probably
blocking Python.

## Where the data is

In the browser's localStorage, so it is separate on each device **and each
address**. The phone does not see sets logged on the PC, and if the PC's IP
address changes, the phone starts empty (the old data returns with the old
address). The app also only loads while the PC server is running.
`app/storage.js` is the only file that touches storage.
