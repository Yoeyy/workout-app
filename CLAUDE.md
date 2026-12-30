# Rules for this project

## Git: nothing private, ever

Passwords, private links and personal details must never go in the code, because
old versions stay visible in the history. Deleting them in a later commit does
not remove them.

- Passwords, tokens and keys: enter them in the app or the service, never in a
  file that git tracks. The Sheet address and token stay on each device.
- Private links: Apps Script web app URLs, Google Sheet or Drive links, webhooks.
- Personal details: real name, personal email, phone, home address or gym
  location, home network addresses, Windows user paths, workout data exports.
- This applies to commit messages and file names too.
- Never bypass the commit check (`git commit --no-verify`, changing
  `core.hooksPath`, or weakening `.githooks/check.js`) to get a commit through.
  If it blocks something harmless, say so and ask first.
- If something private does get committed, stop before pushing and say so. A
  leaked password or token must be replaced, not just deleted.

## The project

Plain HTML/CSS/JS in `app/`, no build step. `app/storage.js` is the only file
that touches storage. Add new app files to the list in `app/sw.js`. Do not push,
publish or add a remote unless asked.
