/**
 * IASI Assessment Webhook
 * Paste this whole file into Google Apps Script (Extensions -> Apps Script)
 * then Deploy -> Manage deployments -> pencil icon -> Version: New version -> Deploy.
 * (That keeps the same URL - no need to update the website.)
 *
 * This version also saves per-section video uploads to Google Drive.
 */

// Folder in your Drive where all assessment videos are stored.
var VIDEO_ROOT_FOLDER_NAME = 'IASI Assessment Videos';

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp', 'Member Name', 'Membership No.', 'Candidate Email', 'Course Level',
        'Educator Name', 'Educator Membership No.', 'Course Venue', 'Assessment Date',
        'Overall Grade',
        'Professionalism', 'Professionalism Comments', 'Professionalism Video',
        'Bumps',          'Bumps Comments',          'Bumps Video',
        'Variable',       'Variable Comments',       'Variable Video',
        'Knowledge',      'Knowledge Comments',      'Knowledge Video',
        'Longs',          'Longs Comments',          'Longs Video',
        'Shorts',         'Shorts Comments',         'Shorts Video',
        'Skill 1 Name',   'Skill 1 Result', 'Skill 1 Comments', 'Skill 1 Video',
        'Skill 2 Name',   'Skill 2 Result', 'Skill 2 Comments', 'Skill 2 Video',
        'Skill 3 Name',   'Skill 3 Result', 'Skill 3 Comments', 'Skill 3 Video',
        'Emailed?', 'Videos Folder', 'Photo (base64)', 'Signature (base64)'
      ]);
      sheet.getRange(1, 1, 1, 43).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var s  = data.sections || {};
    var sk = data.skills   || [{}, {}, {}];

    function sec(k) { return s[k] || {}; }
    function sk_(i) { return sk[i] || {}; }

    // Create candidate folder in Drive (only if any videos are attached)
    var videoFolder = null;
    var hasAnyVideo =
      (sec('professionalism').video) || (sec('bumps').video)    || (sec('variable').video) ||
      (sec('knowledge').video)       || (sec('longs').video)    || (sec('shorts').video)   ||
      (sk_(0).video) || (sk_(1).video) || (sk_(2).video);

    if (hasAnyVideo) {
      videoFolder = getOrCreateCandidateFolder(data);
    }

    function saveVideo(label, videoObj) {
      if (!videoObj || !videoObj.dataURL || !videoFolder) return '';
      try {
        var match = String(videoObj.dataURL).match(/^data:([^;]+);base64,(.*)$/);
        if (!match) return '';
        var mime = match[1];
        var b64  = match[2];
        var bytes = Utilities.base64Decode(b64);
        var safeName = (videoObj.name || label + '.mp4').replace(/[^\w\-. ]+/g, '_');
        var fname = label + ' - ' + safeName;
        var blob = Utilities.newBlob(bytes, mime, fname);
        var file = videoFolder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        return file.getUrl();
      } catch (err) {
        return 'ERROR: ' + err.toString();
      }
    }

    // Save all videos (returns links or '')
    var vidProf = saveVideo('Professionalism', sec('professionalism').video);
    var vidBump = saveVideo('Bumps',           sec('bumps').video);
    var vidVari = saveVideo('Variable',        sec('variable').video);
    var vidKnow = saveVideo('Knowledge',       sec('knowledge').video);
    var vidLong = saveVideo('Longs',           sec('longs').video);
    var vidShor = saveVideo('Shorts',          sec('shorts').video);
    var vidSk1  = saveVideo((sk_(0).name || 'Skill 1'), sk_(0).video);
    var vidSk2  = saveVideo((sk_(1).name || 'Skill 2'), sk_(1).video);
    var vidSk3  = saveVideo((sk_(2).name || 'Skill 3'), sk_(2).video);

    // Carry video URLs into data for email
    data._videoLinks = {
      professionalism: vidProf,
      bumps:           vidBump,
      variable:        vidVari,
      knowledge:       vidKnow,
      longs:           vidLong,
      shorts:          vidShor,
      skill1:          vidSk1,
      skill2:          vidSk2,
      skill3:          vidSk3,
      folder:          videoFolder ? videoFolder.getUrl() : ''
    };

    var emailed = false;
    if (data.emailCandidate && data.memberEmail) {
      try {
        sendCandidateEmail(data, sec, sk_);
        emailed = true;
      } catch (mailErr) {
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
      sec('professionalism').result || '', sec('professionalism').comment || '', vidProf,
      sec('bumps').result           || '', sec('bumps').comment           || '', vidBump,
      sec('variable').result        || '', sec('variable').comment        || '', vidVari,
      sec('knowledge').result       || '', sec('knowledge').comment       || '', vidKnow,
      sec('longs').result           || '', sec('longs').comment           || '', vidLong,
      sec('shorts').result          || '', sec('shorts').comment          || '', vidShor,
      sk_(0).name || '', sk_(0).result || '', sk_(0).comment || '', vidSk1,
      sk_(1).name || '', sk_(1).result || '', sk_(1).comment || '', vidSk2,
      sk_(2).name || '', sk_(2).result || '', sk_(2).comment || '', vidSk3,
      emailed,
      videoFolder ? videoFolder.getUrl() : '',
      (data.candidatePhoto   || '').substring(0, 40000),
      (data.signatureDataURL || '').substring(0, 40000)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, emailed: emailed, folder: videoFolder ? videoFolder.getUrl() : '' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Find/create root folder, then a candidate sub-folder: "Jane Smith - 2026-04-12"
function getOrCreateCandidateFolder(data) {
  var rootFolder;
  var found = DriveApp.getFoldersByName(VIDEO_ROOT_FOLDER_NAME);
  if (found.hasNext()) rootFolder = found.next();
  else rootFolder = DriveApp.createFolder(VIDEO_ROOT_FOLDER_NAME);

  var name = (data.memberName || 'Candidate').replace(/[^\w\- ]+/g, '').trim() + ' - ' + (data.assessmentDate || '');
  var sub  = rootFolder.getFoldersByName(name);
  return sub.hasNext() ? sub.next() : rootFolder.createFolder(name);
}

function sendCandidateEmail(data, sec, sk_) {
  var name    = data.memberName || 'Candidate';
  var subject = 'IASI Alpine Course Assessment - ' + name;
  var links   = data._videoLinks || {};

  var overall    = data.overallGrade || '-';
  var overallClr = overall === 'Pass' ? '#76b82a' : overall === 'Fail' ? '#c0392b' : overall === 'Resit' ? '#d97706' : '#e67e22';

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
    var bg = result === 'Pass' ? '#76b82a' : result === 'Fail' ? '#c0392b' : result === 'Resit' ? '#d97706' : '#9e9e9e';
    var lbl = result || '-';
    return '<span style="display:inline-block;padding:4px 14px;border-radius:9999px;background:' + bg +
           ';color:#ffffff;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">' + lbl + '</span>';
  }

  function videoLinkHTML(url) {
    if (!url) return '';
    return '<div style="margin-top:8px;"><a href="' + url + '" style="color:#057582;font-size:12px;font-weight:700;text-decoration:none;">&#127909; Watch video</a></div>';
  }

  function sectionBlock(label, info, accent, videoUrl) {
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
          '</table>' + comment + videoLinkHTML(videoUrl) +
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
    if (sk.name || sk.result || sk.comment || (links['skill' + (i+1)])) {
      skillsHtml += sectionBlock(sk.name || ('Skill ' + (i + 1)), sk, 'skill', links['skill' + (i+1)]);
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

            '<tr><td style="display:none;visibility:hidden;opacity:0;color:transparent;height:0;width:0;font-size:0;">' +
              'Your IASI Alpine Course Assessment results are ready.' +
            '</td></tr>' +

            '<tr><td align="center" style="background:#76b82a;padding:28px 24px;">' +
              '<img src="https://imcewan66.github.io/iasi-course-hub/logo.png" alt="IASI" width="90" style="display:block;border:0;outline:none;max-width:90px;height:auto;" />' +
              '<div style="color:#ffffff;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-top:10px;">' +
                'Irish Association of Snowsports Instructors' +
              '</div>' +
            '</td></tr>' +

            '<tr><td style="background:#07384e;padding:40px 32px;text-align:center;">' +
              '<div style="color:#8ad84a;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-bottom:14px;">Alpine Course Assessment</div>' +
              '<h1 style="color:#ffffff;font-size:28px;line-height:1.2;margin:0 0 8px;font-weight:700;letter-spacing:-0.5px;">Your Assessment Results</h1>' +
              '<p style="color:rgba(255,255,255,0.75);font-size:15px;line-height:1.5;margin:12px 0 24px;">Hello ' + name + ' &mdash; please find your full assessment report below.</p>' +
              '<div style="display:inline-block;padding:14px 40px;border-radius:9999px;background:' + overallClr + ';color:#ffffff;font-size:17px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Overall: ' + overall + '</div>' +
            '</td></tr>' +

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

            '<tr><td style="padding:24px 32px;"><div style="height:1px;background:#eeeeee;line-height:1px;">&nbsp;</div></td></tr>' +

            '<tr><td style="padding:0 32px 24px;">' +
              '<div style="border-left:4px solid #76b82a;padding-left:12px;margin-bottom:20px;">' +
                '<h2 style="color:#07384e;font-size:18px;margin:0;font-weight:700;letter-spacing:0.3px;">Section Results</h2>' +
              '</div>' +
              sectionBlock('Professionalism', sec('professionalism'), null, links.professionalism) +
              sectionBlock('Bumps',           sec('bumps'),           null, links.bumps) +
              sectionBlock('Variable',        sec('variable'),        null, links.variable) +
              sectionBlock('Knowledge',       sec('knowledge'),       null, links.knowledge) +
              sectionBlock('Longs',           sec('longs'),           null, links.longs) +
              sectionBlock('Shorts',          sec('shorts'),          null, links.shorts) +
            '</td></tr>' +

            skillsSection +

            '<tr><td align="center" style="padding:8px 32px 40px;">' +
              '<p style="color:#6c757d;font-size:13px;line-height:1.6;margin:0 0 18px;">' +
                'If you have any questions about your assessment, please contact your educator directly.' +
              '</p>' +
              '<a href="https://www.iasisnowsports.ie" style="display:inline-block;padding:12px 28px;background:#07384e;color:#ffffff;border-radius:9999px;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">Visit IASI</a>' +
            '</td></tr>' +

            '<tr><td style="background:#07384e;padding:32px;text-align:center;">' +
              '<img src="https://imcewan66.github.io/iasi-course-hub/logo.png" alt="IASI" width="48" style="display:block;border:0;outline:none;margin:0 auto 14px;" />' +
              '<div style="color:#ffffff;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px;">Irish Association of Snowsports Instructors</div>' +
              '<p style="color:rgba(255,255,255,0.55);font-size:12px;line-height:1.6;margin:0 0 16px;">Promoting excellence in snowsports instruction across Ireland and beyond.</p>' +
              '<p style="color:rgba(255,255,255,0.45);font-size:11px;margin:16px 0 0;">' +
                '<a href="https://www.iasisnowsports.ie" style="color:#8ad84a;text-decoration:none;">iasisnowsports.ie</a> &nbsp;&bull;&nbsp; ' +
                '<a href="mailto:info@iasisnowsports.ie" style="color:#8ad84a;text-decoration:none;">info@iasisnowsports.ie</a>' +
              '</p>' +
              '<p style="color:rgba(255,255,255,0.35);font-size:11px;margin:14px 0 0;">&copy; ' + (new Date().getFullYear()) + ' IASI. All rights reserved.</p>' +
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
