# Wedding Planning

Our guest list site: https://0stepworkflow.github.io/wedding-planning/

- **Pushing `main` publishes the site.** The page and the guest names in it are public to anyone with the link.
- `index.html` is built. Edit `guest-list-site/`, then run `python3 build-pages.py`.
- `guest-list-site/guests.json` is the starting list. Edits made on the site stay on that device until they're sent with "Copy link with our changes" or added to `guests.json`.
- `guest-list-site/index.html` on its own is also the source of the Claude artifact version, which has its own saved list. The two don't sync.
