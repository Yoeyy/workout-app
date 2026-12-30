// Workout tracker backup. Paste this whole file into a new Google Sheet
// (Extensions > Apps Script), run `setup` once, then deploy it as a web app.
// See SETUP.md. No password or token is written in this file.

/** @OnlyCurrentDoc */ // the script may only touch the one Sheet it is pasted into
const SETS = 'Sets';
const DELETED = 'Deleted'; // ids of undone sets, so a late retry cannot bring one back
const HEADER = ['ID', 'Logged at (UTC)', 'Date', 'Exercise', 'Weight (lb)', 'Reps'];

// Run this once from the Apps Script editor. It creates the two tabs and your
// secret token, and shows the token in the execution log.
function setup() {
  sheet_(SETS, HEADER);
  sheet_(DELETED, ['ID']);
  const properties = PropertiesService.getScriptProperties();
  let token = properties.getProperty('TOKEN');
  if (!token) {
    token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    properties.setProperty('TOKEN', token);
  }
  Logger.log('Your token: ' + token);
}

// The app sends everything as a POST, so the token never appears in a web address.
function doPost(e) {
  try {
    const request = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || request.token !== token) return reply_({ ok: false, error: 'token' });

    // One request at a time, so two retries cannot add the same row twice.
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (request.action === 'sync') return reply_(sync_(request.ops));
      if (request.action === 'list') return reply_(list_());
      return reply_({ ok: false, error: 'action' });
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return reply_({ ok: false, error: String(error) });
  }
}

// Apply the app's changes in order. Sending the same change twice is harmless.
function sync_(ops) {
  const sets = sheet_(SETS, HEADER);
  const deleted = sheet_(DELETED, ['ID']);
  const ids = column_(sets);
  const gone = column_(deleted);

  ops.forEach((op) => {
    if (op.type === 'delete') {
      const at = ids.indexOf(op.id);
      if (at !== -1) {
        sets.deleteRow(at + 2);
        ids.splice(at, 1);
      }
      if (gone.indexOf(op.id) === -1) {
        append_(deleted, [op.id], 1);
        gone.push(op.id);
      }
    } else if (op.type === 'put') {
      const s = op.set;
      if (gone.indexOf(s.id) !== -1) return;
      const row = [s.id, s.loggedAt, new Date(s.loggedAt), String(s.exercise), Number(s.weight), Number(s.reps)];
      const at = ids.indexOf(s.id);
      if (at === -1) {
        append_(sets, row, 2);
        ids.push(s.id);
      } else {
        write_(sets, at + 2, row, 2);
      }
    }
  });
  return { ok: true };
}

function list_() {
  const sheet = sheet_(SETS, HEADER);
  const count = sheet.getLastRow() - 1;
  const rows = count > 0 ? sheet.getRange(2, 1, count, HEADER.length).getValues() : [];
  return {
    ok: true,
    sets: rows.map((r) => ({
      id: String(r[0]),
      loggedAt: r[1] instanceof Date ? r[1].toISOString() : String(r[1]),
      exercise: String(r[3]),
      weight: Number(r[4]),
      reps: Number(r[5]),
    })),
    deleted: column_(sheet_(DELETED, ['ID'])),
  };
}

function sheet_(name, header) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// The ids in the first column, below the header.
function column_(sheet) {
  const count = sheet.getLastRow() - 1;
  if (count < 1) return [];
  return sheet.getRange(2, 1, count, 1).getValues().map((r) => String(r[0]));
}

function append_(sheet, row, textColumns) {
  write_(sheet, sheet.getLastRow() + 1, row, textColumns);
}

// The first `textColumns` cells and the exercise name are kept as plain text, so
// Sheets does not turn them into dates or formulas.
function write_(sheet, rowNumber, row, textColumns) {
  sheet.getRange(rowNumber, 1, 1, textColumns).setNumberFormat('@');
  if (row.length > 3) sheet.getRange(rowNumber, 4).setNumberFormat('@');
  sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
}

function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
