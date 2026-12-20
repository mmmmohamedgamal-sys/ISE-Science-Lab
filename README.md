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

## Switching on the shared database

Until this is done, the page still works, but each browser keeps its own copy
and nothing is shared. Four steps, about five minutes, all free:

1. Create a new Google Sheet (any name).
2. In that sheet: **Extensions → Apps Script**. Delete whatever is in the
   editor and paste the whole of [`backend/Code.gs`](backend/Code.gs). Save.
3. **Project Settings → Script Properties → Add script property**: name
   `STAFF`, value = this JSON on one line, with codes of your choosing:

   ```json
   {"mohamed.gamal@isegypt.org":{"code":"CHANGE-ME","role":"admin"},
    "marina.emad@isegypt.org":{"code":"CHANGE-ME","role":"technician"},
    "samia.mamdouh@isegypt.org":{"code":"CHANGE-ME","role":"technician"}}
   ```

   Save. To add or remove a technician later, edit this one property.
4. **Deploy → New deployment → Web app**. Set *Execute as* **Me** and
   *Who has access* **Anyone**. Deploy, authorise, and copy the
   `https://script.google.com/macros/s/..../exec` URL.

Then paste that URL into [`config.js`](config.js):

```js
window.ISELabConfig = {
  apiUrl: "https://script.google.com/macros/s/..../exec"
};
```

Commit the file. From that moment everyone shares one live list — a teacher
files a request and the technician sees it on the next refresh, at most 30
seconds later. No uploads, no downloads.

Note: *Who has access: Anyone* is what lets teachers write without a Google
login. The URL is the only thing protecting it, so share it the same way you
share the page link, and keep the `STAFF` codes to the three people above.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, the technician sign-in and the loader |
| `config.js` | The one line to edit: the shared database URL |
| `store.js` | Talks to the database, or to this browser when none is set |
| `app.js` | The application bundle |
| `backend/Code.gs` | The Google Apps Script to paste into the Sheet |
| `data/inventory.json` | Starter catalogue, used only before the database is on |

### Record fields

`id`, `rev`, `name`, `cat`, `qty`, `unit`, `min`, `location`, `expiry`,
`notes`, `needed`, `teacher`, `due`, `status`, `by`

`needed: true` makes a record a teacher request rather than a stock item.
Every save carries `rev`, so if two people edit the same record at once the
second one is told to refresh instead of silently overwriting the first.
