# Launchpad

Track internship and job applications from wishlist to offer. **[Open it](https://bnbek-1.github.io/launchpad-placement-tracker/)**: no account, no install, and your data stays in your browser.

![Launchpad with the next step in a green banner, six stage tiles and application cards](screenshots/preview.png)

- **One next step.** The banner shows what to do now. Mark it done and the next one takes its place.
- **Stages.** Move an application with its button, or drag its card onto a stage. Choose a stage to see only what is in it.
- **Prep.** A short checklist for your resume, practice and outreach.
- **Undo** for moves, deletes and finished steps.

New here? Choose "Load sample data" on the empty page, and "Remove sample data" when you are done.

## Good to know

Data is saved with `localStorage` in one browser on one device. Clearing site data deletes it, and there is no backup or sync.

## Run it yourself

Open `index.html`. It is plain HTML, CSS and JavaScript with no build step, and it loads nothing from other sites.

| File | What is in it |
| --- | --- |
| `index.html`, `styles.css` | The page and its look |
| `app.js` | Drawing, editing, drag and drop |
| `store.js` | Rules for data, dates and stages |
| `tests/store.test.js` | Tests for those rules: `node --test tests/store.test.js` |

The font is Figtree, under the SIL Open Font License (`fonts/LICENSE.txt`). The code is under the [MIT License](LICENSE).
