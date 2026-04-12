/**
 * IASI Assessment Webhook
 * Paste this whole file into Google Apps Script (Extensions -> Apps Script)
 * then Deploy -> New deployment -> Web app -> Execute as Me, Access: Anyone.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp', 'Member Name', 'Membership No.', 'Course Level',
        'Educator Name', 'Educator Membership No.', 'Course Venue', 'Assessment Date',
        'Overall Grade',
        'Professionalism', 'Professionalism Comments',
        'Bumps',          'Bumps Comments',
        'Variable',       'Variable Comments',
        'Knowledge',      'Knowledge Comments',
        'Longs',          'Longs Comments',
        'Shorts',         'Shorts Comments',
        'Skill 1 Name',   'Skill 1 Result', 'Skill 1 Comments',
        'Skill 2 Name',   'Skill 2 Result', 'Skill 2 Comments',
        'Skill 3 Name',   'Skill 3 Result', 'Skill 3 Comments',
        'Photo (base64)', 'Signature (base64)'
      ]);
      sheet.getRange(1, 1, 1, 32).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var s  = data.sections || {};
    var sk = data.skills   || [{}, {}, {}];

    function sec(k) { return s[k] || {}; }
    function sk_(i) { return sk[i] || {}; }

    sheet.appendRow([
      new Date(),
      data.memberName         || '',
      data.memberNumber       || '',
      data.courseLevel        || '',
      data.educatorName       || '',
      data.educatorMembership || '',
      data.courseVenue        || '',
      data.assessmentDate     || '',
      data.overallGrade       || '',
      sec('professionalism').result || '', sec('professionalism').comment || '',
      sec('bumps').result           || '', sec('bumps').comment           || '',
      sec('variable').result        || '', sec('variable').comment        || '',
      sec('knowledge').result       || '', sec('knowledge').comment       || '',
      sec('longs').result           || '', sec('longs').comment           || '',
      sec('shorts').result          || '', sec('shorts').comment          || '',
      sk_(0).name || '', sk_(0).result || '', sk_(0).comment || '',
      sk_(1).name || '', sk_(1).result || '', sk_(1).comment || '',
      sk_(2).name || '', sk_(2).result || '', sk_(2).comment || '',
      (data.candidatePhoto   || '').substring(0, 40000),
      (data.signatureDataURL || '').substring(0, 40000)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
