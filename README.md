# Wedding Planning

Our guest list site: https://0stepworkflow.github.io/wedding-planning/

- **Pushing `main` publishes the site.** `index.html` is built: edit `guest-list-site/`, then run `python3 build-pages.py`.
- The guest list lives in a private Google Sheet, "Wedding guest list". The page reads and saves it through the Sheet's script and asks for a passcode once per device.
- `guest-list-sheet/Code.gs` is a copy of that script. **The real passcode is only in the Sheet's Apps Script editor. Never put it in this public repo.**
- After changing the script, paste it into Apps Script, set the passcode, then Deploy > Manage deployments > Edit > New version. That keeps the same URL.
- `guest-list-site/index.html` on its own is also the source of the older Claude artifact version, which has a separate list.
