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
  var name    = data.memberName || 'Candidate';
  var subject = 'IASI Alpine Course Assessment - ' + name;

  var overall    = data.overallGrade || '-';
  var overallClr = overall === 'Pass' ? '#76b82a' : overall === 'Fail' ? '#c0392b' : '#e67e22';

  // Prettier date
  var dateStr = data.assessmentDate || '';
  try {
    if (dateStr) {
      var d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        dateStr = d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
      }
    }
  } catch (e) {}

  function badge(result) {
    var bg = result === 'Pass' ? '#76b82a' : result === 'Fail' ? '#c0392b' : '#9e9e9e';
    var lbl = result || '-';
    return '<span style="display:inline-block;padding:4px 14px;border-radius:9999px;background:' + bg +
           ';color:#ffffff;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">' + lbl + '</span>';
  }

  function sectionBlock(label, info, accent) {
    if (!info) info = {};
    var comment = info.comment
      ? '<p style="color:#555;font-size:13px;line-height:1.55;margin:8px 0 0;">' + info.comment + '</p>'
      : '';
    var bg = accent === 'skill' ? '#f0fbfc' : '#fafafa';
    return '' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:14px;background:' + bg + ';border-radius:6px;">' +
        '<tr><td style="padding:14px 16px;">' +
          '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
            '<tr>' +
              '<td style="color:#07384e;font-size:15px;font-weight:700;">' + label + '</td>' +
              '<td align="right">' + badge(info.result) + '</td>' +
            '</tr>' +
          '</table>' + comment +
        '</td></tr>' +
      '</table>';
  }

  function detailRow(label, value) {
    if (!value) value = '-';
    return '<tr>' +
      '<td style="padding:10px 0;border-bottom:1px solid #eeeeee;color:#6c757d;font-size:13px;text-transform:uppercase;letter-spacing:1px;font-weight:700;width:40%;">' + label + '</td>' +
      '<td style="padding:10px 0;border-bottom:1px solid #eeeeee;color:#07384e;font-size:14px;">' + value + '</td>' +
    '</tr>';
  }

  var skillsHtml = '';
  for (var i = 0; i < 3; i++) {
    var sk = sk_(i);
    if (sk.name || sk.result || sk.comment) {
      skillsHtml += sectionBlock(sk.name || ('Skill ' + (i + 1)), sk, 'skill');
    }
  }
  var skillsSection = '';
  if (skillsHtml) {
    skillsSection =
      '<tr><td style="padding:0 32px 24px;">' +
        '<div style="border-left:4px solid #057582;padding-left:12px;margin-bottom:20px;">' +
          '<h2 style="color:#07384e;font-size:18px;margin:0;font-weight:700;letter-spacing:0.3px;">Additional Skills</h2>' +
        '</div>' + skillsHtml +
      '</td></tr>';
  }

  var educatorLine = (data.educatorName || '') +
    (data.educatorMembership ? ' <span style="color:#999;">(' + data.educatorMembership + ')</span>' : '');

  var html =
    '<div style="background:#f4f4f4;padding:0;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f4;">' +
        '<tr><td align="center" style="padding:24px 12px;">' +
          '<table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;width:100%;background:#ffffff;border-radius:4px;overflow:hidden;">' +

            // Preheader
            '<tr><td style="display:none;visibility:hidden;opacity:0;color:transparent;height:0;width:0;font-size:0;">' +
              'Your IASI Alpine Course Assessment results are ready.' +
            '</td></tr>' +

            // Header/logo
            '<tr><td align="center" style="background:#76b82a;padding:28px 24px;">' +
              '<img src="https://imcewan66.github.io/iasi-course-hub/logo.png" alt="IASI" width="90" style="display:block;border:0;outline:none;max-width:90px;height:auto;" />' +
              '<div style="color:#ffffff;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-top:10px;">' +
                'Irish Association of Snowsports Instructors' +
              '</div>' +
            '</td></tr>' +

            // Hero
            '<tr><td style="background:#07384e;padding:40px 32px;text-align:center;">' +
              '<div style="color:#8ad84a;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-bottom:14px;">' +
                'Alpine Course Assessment' +
              '</div>' +
              '<h1 style="color:#ffffff;font-size:28px;line-height:1.2;margin:0 0 8px;font-weight:700;letter-spacing:-0.5px;">' +
                'Your Assessment Results' +
              '</h1>' +
              '<p style="color:rgba(255,255,255,0.75);font-size:15px;line-height:1.5;margin:12px 0 24px;">' +
                'Hello ' + name + ' — please find your full assessment report below.' +
              '</p>' +
              '<div style="display:inline-block;padding:14px 40px;border-radius:9999px;background:' + overallClr + ';color:#ffffff;font-size:17px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">' +
                'Overall: ' + overall +
              '</div>' +
            '</td></tr>' +

            // Course details
            '<tr><td style="padding:36px 32px 8px;">' +
              '<div style="border-left:4px solid #76b82a;padding-left:12px;margin-bottom:18px;">' +
                '<h2 style="color:#07384e;font-size:18px;margin:0;font-weight:700;letter-spacing:0.3px;">Course Details</h2>' +
              '</div>' +
              '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
                detailRow('Membership No.', data.memberNumber) +
                detailRow('Course Level',   data.courseLevel) +
                detailRow('Venue',          data.courseVenue) +
                detailRow('Date',           dateStr) +
                detailRow('Educator',       educatorLine) +
              '</table>' +
            '</td></tr>' +

            // Divider
            '<tr><td style="padding:24px 32px;"><div style="height:1px;background:#eeeeee;line-height:1px;">&nbsp;</div></td></tr>' +

            // Section results
            '<tr><td style="padding:0 32px 24px;">' +
              '<div style="border-left:4px solid #76b82a;padding-left:12px;margin-bottom:20px;">' +
                '<h2 style="color:#07384e;font-size:18px;margin:0;font-weight:700;letter-spacing:0.3px;">Section Results</h2>' +
              '</div>' +
              sectionBlock('Professionalism', sec('professionalism')) +
              sectionBlock('Bumps',           sec('bumps')) +
              sectionBlock('Variable',        sec('variable')) +
              sectionBlock('Knowledge',       sec('knowledge')) +
              sectionBlock('Longs',           sec('longs')) +
              sectionBlock('Shorts',          sec('shorts')) +
            '</td></tr>' +

            // Skills
            skillsSection +

            // CTA
            '<tr><td align="center" style="padding:8px 32px 40px;">' +
              '<p style="color:#6c757d;font-size:13px;line-height:1.6;margin:0 0 18px;">' +
                'If you have any questions about your assessment, please contact your educator directly.' +
              '</p>' +
              '<a href="https://www.iasisnowsports.ie" style="display:inline-block;padding:12px 28px;background:#07384e;color:#ffffff;border-radius:9999px;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">' +
                'Visit IASI' +
              '</a>' +
            '</td></tr>' +

            // Footer
            '<tr><td style="background:#07384e;padding:32px;text-align:center;">' +
              '<img src="https://imcewan66.github.io/iasi-course-hub/logo.png" alt="IASI" width="48" style="display:block;border:0;outline:none;margin:0 auto 14px;" />' +
              '<div style="color:#ffffff;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px;">' +
                'Irish Association of Snowsports Instructors' +
              '</div>' +
              '<p style="color:rgba(255,255,255,0.55);font-size:12px;line-height:1.6;margin:0 0 16px;">' +
                'Promoting excellence in snowsports instruction across Ireland and beyond.' +
              '</p>' +
              '<p style="color:rgba(255,255,255,0.45);font-size:11px;margin:16px 0 0;">' +
                '<a href="https://www.iasisnowsports.ie" style="color:#8ad84a;text-decoration:none;">iasisnowsports.ie</a> &nbsp;&bull;&nbsp; ' +
                '<a href="mailto:info@iasisnowsports.ie" style="color:#8ad84a;text-decoration:none;">info@iasisnowsports.ie</a>' +
              '</p>' +
              '<p style="color:rgba(255,255,255,0.35);font-size:11px;margin:14px 0 0;">' +
                '&copy; ' + (new Date().getFullYear()) + ' IASI. All rights reserved.' +
              '</p>' +
            '</td></tr>' +

          '</table>' +
        '</td></tr>' +
      '</table>' +
    '</div>';

  MailApp.sendEmail({
    to:       data.memberEmail,
    subject:  subject,
    htmlBody: html
  });
}
