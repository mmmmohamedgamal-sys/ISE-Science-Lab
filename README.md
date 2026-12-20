# ISE Science Lab

International School of Egypt — Science Lab Management System.

A single-page log of what the science lab holds, plus requests for what is
missing. Teachers open the link and browse; the lab technician keeps the
catalogue up to date.

**Live page:** https://mmmmohamedgamal-sys.github.io/ISE-Science-Lab/

## What it does

- **Inventory** — every item with category, quantity, reorder level, location,
  expiry date and notes.
- **Requests** — what a teacher needs, who asked for it and by when. The
  technician marks an item *Receive* once it arrives.
- **Filters** — All items / Low stock / Expiring soon / Expired, plus search.
- **CSV export** — for either tab, for ordering or reporting.

## How the shared catalogue works

The page is static (GitHub Pages), so there is no server and no login. The
shared list lives in [`data/inventory.json`](data/inventory.json):

1. When anyone opens the page, it loads `data/inventory.json` and shows it.
2. Edits made in the browser stay in that browser only.
3. To publish changes for everyone, the technician clicks
   **Download catalogue file**, then uploads the downloaded `inventory.json`
   over `data/inventory.json` in this repository (Add file → Upload files, or
   drag it onto the file on GitHub) and commits.
4. Everyone else gets the new version on their next visit, or by clicking
   **Reload shared catalogue**.

Items a person added locally that are not in the committed file are kept, so
nothing is lost when a new version arrives.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, styles and the catalogue loader |
| `app.js` | The application bundle |
| `data/inventory.json` | The shared catalogue (`version`, `updated`, `items`) |

### Record fields

`id`, `rev`, `name`, `cat`, `qty`, `unit`, `min`, `location`, `expiry`,
`notes`, `needed`, `teacher`, `due`, `status`

`needed: true` makes a record a request rather than a stock item.

## Next step if teachers should edit directly

A static page cannot accept writes from visitors. To let several people add
items without committing a file, the catalogue needs a small backend — a
Google Sheet with Apps Script, Supabase or Firebase are the usual low-cost
options. The app already talks to a single storage function, so swapping it
out is a contained change.
