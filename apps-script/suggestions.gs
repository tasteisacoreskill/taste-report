/** @OnlyCurrentDoc */
// Taste Report suggestion box.
// Saves each suggestion as a row in this sheet. Once a day, if anything new came in,
// emails one summary to the address saved as SUMMARY_TO in Project Settings > Script properties. No email on days with nothing new.

const SHEET_NAME = 'Sheet1';
const SUMMARY_HOUR = 20; // 8pm in this script's time zone

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return reply('ok'); // hidden field only bots fill in

  const text = clean(p.suggestion, 1000);
  if (text.length < 3) return reply('empty');
  if (looksUnsafe(text)) return reply('blocked');
  const email = clean(p.email, 120);
  const safeEmail = /^[^\s@<>"'`]+@[^\s@<>"'`]+\.[a-z]{2,}$/i.test(email) ? email : '';

  // At most 40 suggestions in any 10 minutes.
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('count') || 0);
  if (n >= 40) return reply('busy');
  cache.put('count', String(n + 1), 600);

  SpreadsheetApp.getActive().getSheetByName(SHEET_NAME).appendRow([new Date(), noFormula(text), noFormula(safeEmail), 'home']);
  ensureDailySummary();
  return reply('ok');
}

// No links, web addresses, HTML or code.
function looksUnsafe(t) {
  return /(https?:|ftp:|javascript:|data:|file:|mailto:|www\.|<|>|\[url|&#|%3c|\\x3c)/i.test(t)
    || /\b[a-z0-9-]+\.(com|net|org|io|co|ly|me|ru|xyz|info|biz|app|link|site|shop|top|club|online|ai|gg|tk|cn|us|uk|to|cc|su|ws|bit)\b/i.test(t);
}

function clean(v, max) {
  return String(v || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮]/g, '').trim().slice(0, max);
}

// Stops a suggestion from running as a spreadsheet formula.
function noFormula(v) {
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function reply(s) {
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT);
}

// Sets up the once-a-day summary the first time a suggestion arrives.
function ensureDailySummary() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('summaryReady')) return;
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'dailySummary').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailySummary').timeBased().everyDays(1).atHour(SUMMARY_HOUR).create();
  if (!props.getProperty('lastSummary')) props.setProperty('lastSummary', String(Date.now() - 864e5));
  props.setProperty('summaryReady', '1');
}

function dailySummary() {
  const props = PropertiesService.getScriptProperties();
  const since = Number(props.getProperty('lastSummary') || 0);
  const now = Date.now();
  const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
  const rows = sheet.getDataRange().getValues().slice(1).filter(r => r[0] instanceof Date && r[0].getTime() > since);
  props.setProperty('lastSummary', String(now));
  const to = props.getProperty('SUMMARY_TO');
  if (!rows.length || !to) return;
  const lines = rows.map((r, i) => (i + 1) + '. ' + String(r[1]).replace(/^'/, '') + (r[2] ? '  (' + String(r[2]).replace(/^'/, '') + ')' : ''));
  MailApp.sendEmail({
    to: to,
    subject: 'Taste Report: ' + rows.length + ' new suggestion' + (rows.length === 1 ? '' : 's') + ' today',
    body: lines.join('\n\n') + '\n\nAll suggestions: ' + SpreadsheetApp.getActive().getUrl()
  });
}
