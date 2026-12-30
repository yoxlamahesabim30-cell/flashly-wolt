const ALLOWED_DOC_KEYS = new Set([
  'id_front',
  'id_back',
  'selfie',
  'dl_front',
  'dl_back',
  'tech_front',
  'tech_back',
  'parent_consent',
]);

const SAFE_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{6,80}$/;
const SAFE_FOLDER_ID_RE = /^[a-zA-Z0-9_-]{0,100}$/;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const webhookUrl = String(process.env.DRIVE_WEBHOOK_URL || '').trim();
  if (!webhookUrl || webhookUrl === 'MY_DRIVE_WEBHOOK_URL' || !webhookUrl.startsWith('https://script.google.com/')) {
    return jsonResponse(
      { ok: false, notConfigured: true, error: 'Sənəd göndərmə xidməti hələ qoşulmayıb.' },
      503
    );
  }

  const uploadSecret = String(process.env.DRIVE_UPLOAD_SECRET || '').trim();

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Yanlış sorğu formatı.' }, 400);
  }

  const registrationId = cleanStr(body.registrationId, 80);
  if (!SAFE_ID_RE.test(registrationId)) {
    return jsonResponse({ ok: false, error: 'Yanlış qeydiyyat ID-si.' }, 400);
  }

  const folderId = cleanStr(body.folderId, 100);
  if (!SAFE_FOLDER_ID_RE.test(folderId)) {
    return jsonResponse({ ok: false, error: 'Yanlış qovluq ID-si.' }, 400);
  }

  const rawDocs = Array.isArray(body.docs) ? body.docs : [];
  if (rawDocs.length === 0 || rawDocs.length > 8) {
    return jsonResponse({ ok: false, error: 'Göndəriləcək sənəd tapılmadı.' }, 400);
  }

  const docs: Array<{ docKey: string; label: string; dataUrl: string }> = [];
  for (const entry of rawDocs) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const docKey = cleanStr(item.docKey, 32);
    const label = cleanStr(item.label, 80) || docKey;
    const dataUrl = typeof item.dataUrl === 'string' ? item.dataUrl.trim() : '';
    if (!ALLOWED_DOC_KEYS.has(docKey)) {
      return jsonResponse({ ok: false, error: `Dəstəklənməyən sənəd növü: ${docKey}` }, 400);
    }
    if (!SAFE_DATA_URL_RE.test(dataUrl) || dataUrl.length > 750_000) {
      return jsonResponse({ ok: false, error: `Sənəd şəkli uyğun deyil: ${label}` }, 400);
    }
    docs.push({ docKey, label, dataUrl });
  }

  if (docs.length === 0) {
    return jsonResponse({ ok: false, error: 'Keçərli sənəd şəkli yoxdur.' }, 400);
  }

  const rawMeta = body.meta && typeof body.meta === 'object' ? (body.meta as Record<string, unknown>) : {};
  const rawPlatform = cleanStr(rawMeta.platform, 16).toLowerCase();
  const meta = {
    platform: rawPlatform === 'bolt' ? 'bolt' : 'wolt',
    payoutPlan: cleanStr(rawMeta.payoutPlan, 32),
    fullName: cleanStr(rawMeta.fullName, 100),
    phone: cleanStr(rawMeta.phone, 30),
    whatsapp: cleanStr(rawMeta.whatsapp, 30),
    email: cleanStr(rawMeta.email, 120),
    city: cleanStr(rawMeta.city, 60),
    ageGroup: cleanStr(rawMeta.ageGroup, 12),
    transport: cleanStr(rawMeta.transport, 40),
    wantsRental: Boolean(rawMeta.wantsRental),
    m10: cleanStr(rawMeta.m10, 40),
    woltId: cleanStr(rawMeta.woltId, 24),
    invitedByCode: cleanStr(rawMeta.invitedByCode, 32),
  };

  try {
    const upstreamResp = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      redirect: 'follow',
      body: JSON.stringify({
        secret: uploadSecret,
        registrationId,
        folderId,
        meta,
        docs,
      }),
    });

    const text = await upstreamResp.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return jsonResponse(
        { ok: false, error: 'Sənədlər göndərilərkən düzgün cavab alınmadı.' },
        502
      );
    }

    const returnedUrl = cleanStr(parsed.folderUrl, 300);
    const safeFolderUrl = returnedUrl.startsWith('https://drive.google.com/') ? returnedUrl : '';
    const returnedFolderId = cleanStr(parsed.folderId, 100);
    const safeFolderId = SAFE_FOLDER_ID_RE.test(returnedFolderId) ? returnedFolderId : '';
    const savedKeys = Array.isArray(parsed.savedKeys)
      ? parsed.savedKeys.filter((k): k is string => typeof k === 'string' && ALLOWED_DOC_KEYS.has(k))
      : [];
    const failedDocs = Array.isArray(parsed.failedDocs) ? parsed.failedDocs : [];

    if (!parsed.ok && savedKeys.length === 0) {
      return jsonResponse(
        {
          ok: false,
          error: cleanStr(parsed.error, 120) || 'Sənədlərin yüklənməsi alınmadı.',
          savedKeys,
          failedDocs,
        },
        502
      );
    }

    return jsonResponse({
      ok: Boolean(parsed.ok),
      folderId: safeFolderId,
      folderUrl: safeFolderUrl,
      savedKeys,
      failedDocs,
    });
  } catch (err) {
    console.error('Netlify drive-upload error:', err);
    return jsonResponse({ ok: false, error: 'Sənədlərin göndərilməsində xəta baş verdi.' }, 502);
  }
}
