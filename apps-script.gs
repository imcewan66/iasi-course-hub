/**
 * IASI Assessment Webhook
 * Paste this whole file into Google Apps Script (Extensions -> Apps Script)
 * then Deploy -> Manage deployments -> pencil icon -> Version: New version -> Deploy.
 * (That keeps the same URL - no need to update the website.)
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp', 'Member Name', 'Membership No.', 'Candidate Email', 'Course Level',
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
        'Emailed?', 'Photo (base64)', 'Signature (base64)'
      ]);
      sheet.getRange(1, 1, 1, 34).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var s  = data.sections || {};
    var sk = data.skills   || [{}, {}, {}];

    function sec(k) { return s[k] || {}; }
    function sk_(i) { return sk[i] || {}; }

    var emailed = false;
    if (data.emailCandidate && data.memberEmail) {
      try {
        sendCandidateEmail(data, sec, sk_);
        emailed = true;
      } catch (mailErr) {
        // still save the row, but note email failed
        emailed = 'FAILED: ' + mailErr.toString();
      }
    }

    sheet.appendRow([
      new Date(),
      data.memberName         || '',
      data.memberNumber       || '',
      data.memberEmail        || '',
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
      emailed,
      (data.candidatePhoto   || '').substring(0, 40000),
      (data.signatureDataURL || '').substring(0, 40000)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, emailed: emailed }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendCandidateEmail(data, sec, sk_) {
  var name = data.memberName || 'Candidate';
  var subject = 'IASI Alpine Course Assessment - ' + name;

  var rowStyle   = 'padding:8px 12px;border-bottom:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:14px;';
  var labelStyle = 'color:#07384e;font-weight:bold;width:180px;';
  var valStyle   = 'color:#333;';

  function r(label, value) {
    if (!value) value = '-';
    return '<tr><td style="' + rowStyle + labelStyle + '">' + label + '</td>' +
           '<td style="' + rowStyle + valStyle + '">' + value + '</td></tr>';
  }

  function sectionRow(label, key) {
    var info = sec(key);
    var result = info.result || '-';
    var color  = result === 'Pass' ? '#5a9020' : result === 'Fail' ? '#c0392b' : '#6c757d';
    var badge  = '<span style="display:inline-block;padding:2px 10px;border-radius:9999px;background:' +
                 color + ';color:#fff;font-size:12px;font-weight:bold;">' + result + '</span>';
    var comment = info.comment ? '<div style="color:#555;font-size:13px;margin-top:4px;">' + info.comment + '</div>' : '';
    return '<tr><td style="' + rowStyle + labelStyle + '">' + label + '</td>' +
           '<td style="' + rowStyle + valStyle + '">' + badge + comment + '</td></tr>';
  }

  function skillRow(i) {
    var sk = sk_(i);
    if (!sk.name && !sk.result && !sk.comment) return '';
    var result = sk.result || '-';
    var color  = result === 'Pass' ? '#5a9020' : result === 'Fail' ? '#c0392b' : '#6c757d';
    var badge  = '<span style="display:inline-block;padding:2px 10px;border-radius:9999px;background:' +
                 color + ';color:#fff;font-size:12px;font-weight:bold;">' + result + '</span>';
    var comment = sk.comment ? '<div style="color:#555;font-size:13px;margin-top:4px;">' + sk.comment + '</div>' : '';
    return '<tr><td style="' + rowStyle + labelStyle + '">Skill ' + (i + 1) + ': ' + (sk.name || '-') + '</td>' +
           '<td style="' + rowStyle + valStyle + '">' + badge + comment + '</td></tr>';
  }

  var overall    = data.overallGrade || '-';
  var overallClr = overall === 'Pass' ? '#5a9020' : overall === 'Fail' ? '#c0392b' : '#e67e22';

  var html =
    '<div style="background:#f4f4f4;padding:24px;font-family:Arial,sans-serif;">' +
      '<div style="max-width:640px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">' +
        '<div style="background:#76b82a;padding:20px 24px;">' +
          '<h1 style="color:#fff;font-size:20px;margin:0;font-family:Arial,sans-serif;">IASI Alpine Course Assessment</h1>' +
        '</div>' +
        '<div style="padding:24px;">' +
          '<p style="margin:0 0 16px;color:#333;">Dear ' + name + ',</p>' +
          '<p style="margin:0 0 20px;color:#333;">Please find below your IASI Alpine Course Assessment results.</p>' +
          '<div style="text-align:center;margin:24px 0;">' +
            '<div style="display:inline-block;padding:14px 32px;border-radius:9999px;background:' + overallClr + ';color:#fff;font-size:18px;font-weight:bold;">Overall: ' + overall + '</div>' +
          '</div>' +
          '<table style="border-collapse:collapse;width:100%;">' +
            r('Membership Number',  data.memberNumber) +
            r('Course Level',       data.courseLevel) +
            r('Course Venue',       data.courseVenue) +
            r('Assessment Date',    data.assessmentDate) +
            r('Educator',           data.educatorName) +
            r('Educator Member No.',data.educatorMembership) +
          '</table>' +
          '<h3 style="color:#07384e;margin-top:28px;border-bottom:2px solid #76b82a;padding-bottom:6px;">Section Results</h3>' +
          '<table style="border-collapse:collapse;width:100%;">' +
            sectionRow('Professionalism', 'professionalism') +
            sectionRow('Bumps',           'bumps') +
            sectionRow('Variable',        'variable') +
            sectionRow('Knowledge',       'knowledge') +
            sectionRow('Longs',           'longs') +
            sectionRow('Shorts',          'shorts') +
            skillRow(0) + skillRow(1) + skillRow(2) +
          '</table>' +
          '<p style="margin-top:28px;color:#6c757d;font-size:13px;">' +
            'If you have any questions about your assessment, please contact your educator directly.' +
          '</p>' +
          '<p style="color:#6c757d;font-size:13px;margin:0;">Best regards,<br/>IASI Assessment Team</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to:       data.memberEmail,
    subject:  subject,
    htmlBody: html
  });
}
