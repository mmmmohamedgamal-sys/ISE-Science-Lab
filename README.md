# ISE Science Lab

International School of Egypt — Science Lab Management System.

**Live page:** https://mmmmohamedgamal-sys.github.io/ISE-Science-Lab/

A shared log of what the science lab holds, plus a place for teachers to write
down the materials they need so the lab technician sees them.

## What it does

- **Inventory** — every item with category, quantity, reorder level, location,
  expiry date and notes.
- **Needed supplies** — a teacher opens the page, writes the chemical or
  equipment they need, their name and the date they need it by. It shows up on
  the technician's screen. The technician presses **Receive** once it arrives
  and the item moves into the inventory.
- **Filters** — All items / Low stock / Expiring soon / Expired, plus search.
- **CSV export** — for either tab, for ordering or reporting.

## Who can do what

| | Teachers | Lab technicians | Admin |
| --- | --- | --- | --- |
| See everything | yes | yes | yes |
| Add an item or a request | yes | yes | yes |
| Edit a record | yes | yes | yes |
| **Delete a record** | no | yes, after signing in | yes, after signing in |

Staff accounts:

| Person | Email | Role |
| --- | --- | --- |
| Mohamed Gamal | mohamed.gamal@isegypt.org | Admin |
| Marina Emad | marina.emad@isegypt.org | Lab technician |
| Samia Mamdouh | samia.mamdouh@isegypt.org | Lab technician |

Each gets their own code, so one can be changed without touching the others.
Teachers need no sign-in at all — they just open the link, browse and file
requests. Deleting is hidden in the page *and* refused by the server, so the
sign-in is a real control rather than a hidden button, and every saved record
records who last touched it.

Only the owner of this GitHub repository can change or remove the website
itself. Teachers only ever get the public link.

## The shared database

The site is already connected and live. Data lives in a Google Sheet named
**ISE Science Lab Database**, in mohamed.gamal@isegypt.org's Drive, reached
through an Apps Script web app. A teacher files a request, the technician sees
it on the next refresh, at most 30 seconds later. No uploads, no downloads,
no Google login for teachers.

Each person's code is kept in the script's `STAFF` property
(Apps Script → Project Settings → Script Properties). To add or remove a
technician, or change one code, edit that one property — nothing in this
repository needs touching.

The web app is deployed with *Who has access: Anyone*, which is what lets
teachers write without signing in to Google. The URL in `config.js` is the
only thing protecting it, so share it the way you share the page link, and
keep the `STAFF` codes to the three people above.

If the database is ever unreachable, the page falls back to
`data/inventory.json` and this browser's own copy, and says so in the status
bar. **Backup** downloads the whole database as JSON at any time.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, the technician sign-in and the loader |
| `config.js` | The shared database URL |
| `store.js` | Talks to the database, or to this browser when none is set |
| `app.js` | The application bundle |
| `backend/Code.gs` | Source of the Apps Script running behind the Sheet |
| `data/inventory.json` | Fallback catalogue, used only if the database is unreachable |

### Record fields

`id`, `rev`, `name`, `cat`, `qty`, `unit`, `min`, `location`, `expiry`,
`notes`, `needed`, `teacher`, `due`, `status`, `by`

`needed: true` makes a record a teacher request rather than a stock item.
Every save carries `rev`, so if two people edit the same record at once the
second one is told to refresh instead of silently overwriting the first.
