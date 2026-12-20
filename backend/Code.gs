/**
 * ISE Science Lab — shared database.
 *
 * Stores every inventory item and teacher request in one Google Sheet so the
 * whole school sees the same live list. Deploy it as a Web app (see the
 * README) and paste the resulting /exec URL into config.js.
 *
 * Deleting a record requires the technician code. Everything else — adding an
 * item, editing one, filing a request — is open to any teacher with the link.
 */

var SHEET = 'items';
var FIELDS = ['id', 'rev', 'name', 'cat', 'qty', 'unit', 'min', 'location',
              'expiry', 'notes', 'needed', 'teacher', 'due', 'status', 'by'];

/**
 * Staff who are allowed to delete. Set this once in
 * Project Settings -> Script Properties -> STAFF, as JSON:
 *
 *   {"mohamed.gamal@isegypt.org":{"code":"...","role":"admin"},
 *    "marina.emad@isegypt.org":{"code":"...","role":"technician"},
 *    "samia.mamdouh@isegypt.org":{"code":"...","role":"technician"}}
 *
 * Give each person their own code so a leaked one can be changed alone.
 */
function staff_() {
  try {
    return JSON.parse(PropertiesService.getScriptProperties().getProperty('STAFF') || '{}');
  } catch (err) {
    return {};
  }
}

/** Returns the staff role for these credentials, or '' for anyone else. */
function roleOf_(email, code) {
  var person = staff_()[String(email || '').trim().toLowerCase()];
  if (!person || !code) return '';
  return String(person.code) === String(code) ? (person.role || 'technician') : '';
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(FIELDS);
  }
  if (sh.getLastRow() === 0) sh.appendRow(FIELDS);
  return sh;
}

function readAll_() {
  var sh = sheet_();
  if (sh.getLastRow() < 2) return [];
  var values = sh.getRange(2, 1, sh.getLastRow() - 1, FIELDS.length).getValues();
  return values.filter(function (row) { return row[0]; }).map(function (row) {
    var rec = {};
    FIELDS.forEach(function (f, i) { rec[f] = row[i]; });
    rec.rev = Number(rec.rev) || 0;
    rec.qty = Number(rec.qty) || 0;
    rec.min = Number(rec.min) || 0;
    rec.needed = rec.needed === true || rec.needed === 'TRUE' || rec.needed === 'true';
    ['expiry', 'due'].forEach(function (f) {
      if (rec[f] instanceof Date) rec[f] = Utilities.formatDate(rec[f], 'Africa/Cairo', 'yyyy-MM-dd');
      else rec[f] = rec[f] ? String(rec[f]) : '';
    });
    return rec;
  }).reverse();
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_(readAll_());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ status: 503 });
  }
  try {
    var rec = JSON.parse(e.postData.contents);
    var role = roleOf_(rec.email, rec.code);
    var actor = role ? String(rec.email).trim().toLowerCase() : (rec.teacher || 'teacher');
    delete rec.code;
    delete rec.email;

    // Only a signed-in technician or the admin may delete.
    if (rec.remove && !role) return json_({ status: 403 });

    var sh = sheet_();
    var rows = sh.getLastRow() < 2
      ? []
      : sh.getRange(2, 1, sh.getLastRow() - 1, FIELDS.length).getValues();

    var at = -1;
    if (rec.id) {
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][0]) === String(rec.id)) { at = i; break; }
      }
      // Someone else saved this record first — let the browser refresh.
      if (at === -1 || Number(rows[at][1]) !== Number(rec.rev)) return json_({ status: 409 });
    }

    if (rec.remove) {
      sh.deleteRow(at + 2);
      return json_({ status: 204 });
    }

    rec.id = rec.id || Utilities.getUuid();
    rec.rev = (Number(rec.rev) || 0) + 1;
    rec.by = actor;
    var line = FIELDS.map(function (f) { return rec[f] === undefined ? '' : rec[f]; });
    if (at === -1) sh.appendRow(line);
    else sh.getRange(at + 2, 1, 1, FIELDS.length).setValues([line]);
    return json_({ status: 204 });
  } catch (err) {
    return json_({ status: 500, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
