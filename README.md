# Wedding Planning

Our guest list site: https://0stepworkflow.github.io/wedding-planning/

- **Pushing `main` publishes the site.** `index.html` is built: edit `guest-list-site/`, then run `python3 build-pages.py`.
- The guest list lives in a private Google Sheet, "Wedding guest list". The page reads and saves it through the Sheet's script and asks for a passcode once per device.
- `guest-list-sheet/Code.gs` is a copy of that script. **The real passcode is only in the Sheet's Apps Script editor. Never put it in this public repo.**
- After changing the script, paste it into Apps Script, set the passcode, then Deploy > Manage deployments > Edit > New version. That keeps the same URL.
- `guest-list-site/index.html` on its own is also the source of the older Claude artifact version, which has a separate list.
- **Our photo stays behind the passcode.** `photo.bin` is the photo, encrypted. Its key is the "Photo key" row in the Sheet, so keep that row and never commit the key. To change the photo: run `node encrypt-photo.mjs new.jpg` (about 1100x1012), put the printed key in that row under "Who they are", then rebuild and push.
- **Kids and babies** are saved as "(kid)" or "(baby)" at the end of "Who they are" in the Sheet. Pick one on the site, or type it there. Kid is 4 to 11, baby is 3 and under, and everyone else is an adult. Both still count as guests.
