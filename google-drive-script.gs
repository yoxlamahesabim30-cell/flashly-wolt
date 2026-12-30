/**
 * FLASHLY — Kuryer Sənədlərinin Avtomatik Google Diskə Köçürülməsi (Google Apps Script)
 *
 * QURAŞDIRMA (5 dəqiqə):
 * 1. https://script.google.com ünvanına flashfleet6@gmail.com hesabı ilə daxil olun.
 * 2. "New project" (Yeni layihə) basın və bu fayldakı bütün kodu yapışdırın.
 * 3. (Tövsiyə olunur) Sol menyuda "Project Settings" (çarx işarəsi) → "Script Properties" →
 *    "Add script property" basın:
 *      Property: UPLOAD_SECRET
 *      Value: özünüzün seçdiyi uzun gizli kod (məs: flashly_drive_92837465_secret)
 * 4. Yuxarı sağdan "Deploy" → "New deployment" basın:
 *    - Type: "Web app"
 *    - Execute as: "Me (flashfleet6@gmail.com)"
 *    - Who has access: "Anyone"
 *    (Qovluqlarınız gizli qalır — kənar şəxslər heç bir faylı görə bilməz!)
 * 5. İcazə pəncərəsində Google Drive icazəsini təsdiqləyin və verilən Web App URL-ni (/exec ilə bitən) kopyalayın.
 * 6. Netlify → Site configuration → Environment variables bölməsinə əlavə edin:
 *      DRIVE_WEBHOOK_URL = (kopyaladığınız /exec linki)
 *      DRIVE_UPLOAD_SECRET = (3-cü addımda yazdığınız gizli kod)
 * 7. Netlify-da saytı yenidən deploy edin. Hazırdır!
 */

var ROOT_FOLDER_NAME = 'FLASHLY Kuryer Sənədləri';
var BOLT_ROOT_FOLDER_NAME = 'FLASHLY Bolt Food Sənədləri';

var FILE_NAME_MAP = {
  id_front: '1_vesiqe_on',
  id_back: '2_vesiqe_arxa',
  selfie: '3_selfie',
  dl_front: '4_suruculuk_on',
  dl_back: '5_suruculuk_arxa',
  tech_front: '6_texpasport_on',
  tech_back: '7_texpasport_arxa',
  parent_consent: '8_valideyn_icaze',
};

function sanitizePart(val, maxLen) {
  return String(val || '')
    .replace(/[\\/:*?"<>|\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen || 60);
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateRootFolder(platform) {
  var name = String(platform || '').toLowerCase() === 'bolt' ? BOLT_ROOT_FOLDER_NAME : ROOT_FOLDER_NAME;
  var it = DriveApp.getFoldersByName(name);
  if (it.hasNext()) {
    return it.next();
  }
  return DriveApp.createFolder(name);
}

function getOrCreateCourierFolder(rootFolder, folderId, meta, registrationId) {
  if (folderId) {
    try {
      var existing = DriveApp.getFolderById(String(folderId).trim());
      if (existing) return existing;
    } catch (e) {}
  }

  var safeName = sanitizePart(meta.fullName || 'Namized', 60) || 'Namized';
  var safePhone = sanitizePart(meta.phone || meta.whatsapp || '', 24);
  var dateStr = Utilities.formatDate(new Date(), 'Asia/Baku', 'yyyy-MM-dd');
  var parts = [safeName];
  if (safePhone) parts.push(safePhone);
  parts.push(dateStr);
  var folderName = parts.join(' - ').slice(0, 120);

  // Reuse folder with the same name only if description matches this registrationId
  var matches = rootFolder.getFoldersByName(folderName);
  while (matches.hasNext()) {
    var f = matches.next();
    if (registrationId && String(f.getDescription() || '').indexOf(registrationId) !== -1) {
      return f;
    }
  }

  var created = rootFolder.createFolder(folderName);
  created.setDescription('FLASHLY Reg ID: ' + String(registrationId || '').slice(0, 80));
  return created;
}

function upsertInfoFile(folder, meta, registrationId) {
  var existing = folder.getFilesByName('melumat.txt');
  if (existing.hasNext()) return;

  var isBolt = String(meta.platform || '').toLowerCase() === 'bolt';
  var planLabel = String(meta.payoutPlan || '');
  if (isBolt) {
    planLabel = planLabel === 'biweekly_15'
      ? '15 günlük qazanc (15% tutulur / 85% kuryer)'
      : planLabel === 'weekly_18'
        ? 'Həftəlik qazanc (18% tutulur / 82% kuryer)'
        : planLabel || '-';
  } else {
    planLabel = planLabel === 'biweekly_82_18'
      ? '15 günlük qazanc (82% / 18%)'
      : planLabel === 'daily_80_20'
        ? 'Gündəlik qazanc (80% / 20%)'
        : planLabel || '-';
  }

  var lines = isBolt ? [
    'FLASHLY — BOLT FOOD KURYER QEYDİYYAT MƏLUMATI',
    '==============================================',
    'Platforma: Bolt Food',
    'Ad Soyad: ' + String(meta.fullName || '-'),
    'Telefon (M10): ' + String(meta.phone || '-'),
    'WhatsApp: ' + String(meta.whatsapp || '-'),
    'Gmail: ' + String(meta.email || '-'),
    'Şəhər: ' + String(meta.city || '-'),
    'Yaş qrupu: ' + String(meta.ageGroup || '-'),
    'Nəqliyyat: ' + String(meta.transport || '-'),
    'İcarə lazımdır: ' + (meta.wantsRental ? 'Bəli' : 'Xeyr'),
    'Qazanc sistemi: ' + planLabel,
    'Qeydiyyat haqqı: Ödənişsiz (çanta depoziti yoxdur)',
    'Qeydiyyat ID: ' + String(registrationId || '-'),
    'Tarix (Bakı): ' + Utilities.formatDate(new Date(), 'Asia/Baku', 'dd.MM.yyyy HH:mm'),
  ] : [
    'FLASHLY — KURYER QEYDİYYAT MƏLUMATI',
    '====================================',
    'Ad Soyad: ' + String(meta.fullName || '-'),
    'Telefon: ' + String(meta.phone || '-'),
    'WhatsApp: ' + String(meta.whatsapp || '-'),
    'Gmail: ' + String(meta.email || '-'),
    'Şəhər: ' + String(meta.city || '-'),
    'Yaş qrupu: ' + String(meta.ageGroup || '-'),
    'Nəqliyyat: ' + String(meta.transport || '-'),
    'İcarə lazımdır: ' + (meta.wantsRental ? 'Bəli' : 'Xeyr'),
    'Qazanc sistemi: ' + planLabel,
    'M10: ' + String(meta.m10 || '-'),
    'Wolt ID: ' + String(meta.woltId || '-'),
    'Dəvət kodu: ' + String(meta.invitedByCode || '-'),
    'Qeydiyyat ID: ' + String(registrationId || '-'),
    'Tarix (Bakı): ' + Utilities.formatDate(new Date(), 'Asia/Baku', 'dd.MM.yyyy HH:mm'),
  ];
  folder.createFile('melumat.txt', lines.join('\n'), 'text/plain; charset=utf-8');
}

function removeExistingFilesByName(folder, fileName) {
  var it = folder.getFilesByName(fileName);
  while (it.hasNext()) {
    try {
      it.next().setTrashed(true);
    } catch (e) {}
  }
}

function doGet() {
  return jsonOut({ ok: true, service: 'flashly-drive-uploader' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (lockErr) {
    return jsonOut({ ok: false, error: 'busy' });
  }

  try {
    var rawBody = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
    if (!rawBody) {
      return jsonOut({ ok: false, error: 'empty_body' });
    }
    var payload = JSON.parse(rawBody);

    var expectedSecret = String(PropertiesService.getScriptProperties().getProperty('UPLOAD_SECRET') || '').trim();
    if (expectedSecret) {
      var gotSecret = String(payload.secret || '').trim();
      if (gotSecret !== expectedSecret) {
        return jsonOut({ ok: false, error: 'unauthorized' });
      }
    }

    var registrationId = sanitizePart(payload.registrationId || '', 80);
    if (registrationId.length < 6) {
      return jsonOut({ ok: false, error: 'invalid_registration_id' });
    }

    var meta = payload.meta && typeof payload.meta === 'object' ? payload.meta : {};
    var docs = Array.isArray(payload.docs) ? payload.docs : [];
    if (docs.length === 0) {
      return jsonOut({ ok: false, error: 'no_docs' });
    }

    var rootFolder = getOrCreateRootFolder(meta.platform);
    var folder = getOrCreateCourierFolder(rootFolder, payload.folderId || '', meta, registrationId);
    upsertInfoFile(folder, meta, registrationId);

    var savedKeys = [];
    var failedDocs = [];

    for (var i = 0; i < docs.length; i++) {
      var item = docs[i] || {};
      var docKey = String(item.docKey || '').trim();
      var baseName = FILE_NAME_MAP[docKey];
      var dataUrl = String(item.dataUrl || '').trim();

      if (!baseName) {
        failedDocs.push({ docKey: docKey, reason: 'invalid_doc_key' });
        continue;
      }

      var m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!m) {
        failedDocs.push({ docKey: docKey, reason: 'invalid_image_data' });
        continue;
      }

      try {
        var mime = m[1];
        var ext = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : '.jpg';
        var fileName = baseName + ext;
        var bytes = Utilities.base64Decode(m[2]);
        var blob = Utilities.newBlob(bytes, mime, fileName);
        removeExistingFilesByName(folder, fileName);
        folder.createFile(blob);
        savedKeys.push(docKey);
      } catch (fileErr) {
        failedDocs.push({ docKey: docKey, reason: String(fileErr && fileErr.message ? fileErr.message : fileErr) });
      }
    }

    return jsonOut({
      ok: savedKeys.length > 0 && failedDocs.length === 0,
      folderId: folder.getId(),
      folderUrl: folder.getUrl(),
      savedKeys: savedKeys,
      failedDocs: failedDocs,
    });
  } catch (err) {
    return jsonOut({
      ok: false,
      error: String(err && err.message ? err.message : err),
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (e2) {}
  }
}
