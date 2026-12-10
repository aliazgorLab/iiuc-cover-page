// Deploy as a standalone Google Apps Script web app that executes as the response sheet owner.
// Set FEEDBACK_SHEET_ID in Script Properties, then run setupFeedback once before deploying.
function setupFeedback() {
  const book = feedbackBook();
  const sheet = book.getSheetByName('Website Feedback') || book.insertSheet('Website Feedback');
  if (!sheet.getLastRow()) {
    sheet.appendRow(['Received', 'Name', 'Issue or suggestion', 'Report ID', 'Email status']);
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(3, 480);
    sheet.getRange('C:C').setWrap(true);
  }
  if (sheet.getRange(1, 1, 1, 5).getValues()[0].join('|') !== 'Received|Name|Issue or suggestion|Report ID|Email status') {
    throw new Error('Choose a separate Website Feedback tab with the expected headers.');
  }
  if (!ScriptApp.getProjectTriggers().some(trigger => trigger.getHandlerFunction() === 'retryFeedbackEmails')) {
    ScriptApp.newTrigger('retryFeedbackEmails').timeBased().everyMinutes(10).create();
  }
}

function feedbackBook() {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('FEEDBACK_SHEET_ID'));
}

function doPost(e) {
  const reply = saved => ContentService.createTextOutput(JSON.stringify({ saved })).setMimeType(ContentService.MimeType.JSON);
  const data = JSON.parse(e.postData.contents);
  if (!/^[0-9a-f-]{36}$/i.test(data.id) || typeof data.name !== 'string' || typeof data.message !== 'string' ||
      !data.name.trim() || !data.message.trim() || data.name.length > 120 || data.message.length > 4000) return reply(false);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = feedbackBook();
    const sheet = book.getSheetByName('Website Feedback');
    const existing = sheet.getRange('D:D').createTextFinder(data.id).matchEntireCell(true).findNext();
    if (existing) return reply(true);
    const row = sheet.getLastRow() + 1;
    // Google Sheets treats a leading equals sign as a formula. Keep student text literal.
    const literal = value => /^[=+@-]/.test(value.trim()) ? "'" + value.trim() : value.trim();
    sheet.getRange(row, 1, 1, 5).setValues([[new Date(), literal(data.name), literal(data.message), data.id, 'Pending']]);
    SpreadsheetApp.flush();
    try { notifyOwner(book, sheet, row); } catch (error) { console.warn('Feedback email pending', data.id); }
    return reply(true);
  } finally {
    lock.releaseLock();
  }
}

function notifyOwner(book, sheet, row) {
  const [, name, issue] = sheet.getRange(row, 1, 1, 3).getDisplayValues()[0];
  MailApp.sendEmail(book.getOwner().getEmail(), 'New IIUC website feedback',
    name + '\n\n' + issue + '\n\n' + book.getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + row);
  sheet.getRange(row, 5).setValue('Sent');
  SpreadsheetApp.flush();
}

function retryFeedbackEmails() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const book = feedbackBook();
    const sheet = book.getSheetByName('Website Feedback');
    if (sheet.getLastRow() < 2) return;
    const pending = sheet.getRange(2, 5, sheet.getLastRow() - 1).createTextFinder('Pending').matchEntireCell(true).findAll();
    for (const cell of pending.slice(0, Math.min(20, MailApp.getRemainingDailyQuota()))) {
      notifyOwner(book, sheet, cell.getRow());
    }
  } finally {
    lock.releaseLock();
  }
}
