# Launchpad

Track internship and job applications from wishlist to offer. **[Open it](https://bnbek-1.github.io/launchpad-placement-tracker/)**: no account, no install, and your data stays in your browser.

![Applications climbing a flight path from Wishlist to Offer, next to a rocket that fills with fuel](screenshots/preview.png)

- **Flight path.** Applications move through Wishlist, Applied, Assessment, Interview and Offer. Drag a ticket, or press its button. Select a ticket to edit or delete it.
- **Up next.** Give an application a next step and a date, and the soonest one is on top.
- **Fuel.** Every prep task you finish fills the rocket. Finish them all and it lifts off.
- **Undo** for moves and deletes.

New here? Choose "Load sample data" on the empty page, and "Remove sample data" when you are done.

## Good to know

Data is saved with `localStorage` in one browser on one device. Clearing site data deletes it, and there is no backup or sync.

## Run it yourself

Open `index.html`. It is plain HTML, CSS and JavaScript with no build step, and it loads nothing from other sites.

| File | What is in it |
| --- | --- |
| `index.html`, `styles.css` | The page and the rocket |
| `app.js` | Drawing, editing, drag and drop |
| `store.js` | Rules for data, dates and stages |
| `tests/store.test.js` | Tests for those rules: `node --test tests/store.test.js` |

The font is Archivo, under the SIL Open Font License (`fonts/LICENSE.txt`). The code is under the [MIT License](LICENSE).
