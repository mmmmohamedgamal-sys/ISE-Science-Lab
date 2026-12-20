/* Storage layer for the lab log.
   The app calls window.ISELabFetch(url, options) exactly like fetch():
     GET  /api/items  -> { ok, json() }  resolving to the array of records
     POST /api/items  -> { status: 204 | 409 }  body is one record, or
                         { id, rev, remove:true } to delete it.
   Two backends: a shared Google Sheet when configured, otherwise this browser. */
(function () {
  var CFG = window.ISELabConfig || {};
  var API = (CFG.apiUrl || '').trim();
  var STORE = 'ISE-lab-1';

  window.ISELabMode = API ? 'shared' : 'local';

  /* ---------- shared: Google Apps Script + Google Sheet ---------- */
  function remote(url, opts) {
    opts = opts || {};
    if (!opts.body) {
      return fetch(API + '?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (rows) {
          return { ok: true, status: 200, json: function () { return rows; } };
        });
    }
    // text/plain keeps this a "simple" request, so the browser sends no
    // preflight — Apps Script web apps cannot answer OPTIONS.
    var payload = JSON.parse(opts.body);
    payload.email = window.ISELabUser || '';
    payload.code = window.ISELabCode || '';
    return fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) { return { ok: res.status === 204, status: res.status }; })
      .catch(function () { return { ok: false, status: 500 }; });
  }

  /* ---------- local: this browser only ---------- */
  function local(url, opts) {
    opts = opts || {};
    var rows;
    try { rows = JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (e) { rows = []; }
    if (!opts.body) {
      return Promise.resolve({ ok: true, status: 200, json: function () { return rows; } });
    }
    var rec = JSON.parse(opts.body);
    if (rec.remove && !(window.ISELabUser && window.ISELabCode)) {
      return Promise.resolve({ ok: false, status: 403 });
    }
    if (rec.id && !rows.some(function (r) { return r.id === rec.id && r.rev === rec.rev; })) {
      return Promise.resolve({ ok: false, status: 409 });
    }
    var kept = rows.filter(function (r) { return r.id !== rec.id; });
    if (!rec.remove) {
      rec.id = rec.id || crypto.randomUUID();
      rec.rev = (rec.rev || 0) + 1;
      kept.unshift(rec);
    }
    try { localStorage.setItem(STORE, JSON.stringify(kept)); } catch (e) {}
    return Promise.resolve({ ok: true, status: 204 });
  }

  window.ISELabFetch = function (url, opts) {
    return (API ? remote : local)(url, opts);
  };

  window.ISELabRows = function () {
    try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (e) { return []; }
  };
  window.ISELabSeed = function (rows) {
    try { localStorage.setItem(STORE, JSON.stringify(rows)); } catch (e) {}
  };
})();
