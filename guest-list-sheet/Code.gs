// Guest list storage for https://0stepworkflow.github.io/wedding-planning/
// Change the words between the quotes to your own passcode, then deploy.
const PASSCODE = 'CHANGE ME';

const COLS = 8; // Name, Who they are, Side, Family or group, Invited, Order, Last changed, ID

function doPost(e) {
  let ask;
  try { ask = JSON.parse(e.postData.contents); } catch (err) { return reply({ error: 'bad_request' }); }
  if (PASSCODE === 'CHANGE ME' || PASSCODE.length < 6) return reply({ error: 'no_passcode_set' });
  if (!ask || String(ask.passcode || '').trim().toLowerCase() !== PASSCODE.trim().toLowerCase()) {
    Utilities.sleep(1500);
    return reply({ error: 'wrong_passcode' });
  }
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (err) { return reply({ error: 'busy' }); }
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (Array.isArray(ask.ops)) ask.ops.slice(0, 500).forEach(op => apply(sheet, op));
    SpreadsheetApp.flush();
    return reply({ guests: readAll(sheet) });
  } finally { lock.releaseLock(); }
}

function doGet() { return ContentService.createTextOutput('The guest list is connected.'); }

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function rowsOf(sheet) {
  const n = sheet.getLastRow() - 1;
  return n > 0 ? sheet.getRange(2, 1, n, COLS).getValues() : [];
}

function readAll(sheet) {
  const guests = {};
  rowsOf(sheet).forEach((r, i) => {
    if (!r[0] && !r[1]) return;
    // A row typed straight into the Sheet has no ID yet, so give it one.
    if (!r[7]) { r[7] = 's' + Utilities.getUuid().slice(0, 8); sheet.getRange(i + 2, 8).setValue(r[7]); }
    guests[r[7]] = {
      name: String(r[0]), role: String(r[1]), side: /^c/i.test(r[2]) ? 'C' : 'L', group: String(r[3]),
      on: !(r[4] === false || /^(false|no)$/i.test(r[4])), o: Number(r[5]) || 100000 + i, changed: Number(r[6]) || 0
    };
  });
  return guests;
}

// The leading apostrophe makes Sheets keep the text exactly as typed, never as a formula or a date.
function text(v) { v = String(v == null ? '' : v).slice(0, 200); return v ? "'" + v : ''; }

function apply(sheet, op) {
  if (!op || !/^[\w-]{1,40}$/.test(op.id)) return;
  const rows = rowsOf(sheet), at = rows.findIndex(r => r[7] === op.id);
  if (op.type === 'delete') { if (at >= 0) sheet.deleteRow(at + 2); return; }
  const v = op.value || {};
  if (op.type === 'update' && at < 0) return;
  const old = at >= 0 ? rows[at] : ['', '', 'Laura', '', true, 0, 0, op.id];
  const has = k => Object.prototype.hasOwnProperty.call(v, k);
  const row = [
    text(has('name') ? v.name : old[0]), text(has('role') ? v.role : old[1]),
    has('side') ? (v.side === 'C' ? 'Cristian' : 'Laura') : old[2], text(has('group') ? v.group : old[3]),
    has('on') ? v.on !== false : old[4], has('o') ? Number(v.o) || 0 : old[5],
    has('changed') ? Number(v.changed) || 0 : old[6], op.id
  ];
  if (at < 0 && sheet.getLastRow() >= sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 50);
  sheet.getRange(at >= 0 ? at + 2 : sheet.getLastRow() + 1, 1, 1, COLS).setValues([row]);
}
