import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `Sən FLASHLY (Bakı) rəsmi Wolt kuryer tərəfdaşlığının süni intellekt köməkçisisən.
Vəzifən kuryer olmaq istəyən namizədlərə və mövcud kuryerlərə işə başlamaq, sənədlər, qazanc, çanta depoziti, nəqliyyat icarəsi, ödənişlər, referal bonusu və ofis prosesləri barədə dəqiq, işə uyğun və praktik kömək göstərməkdir.

MÜTLƏQ QAYDALAR (ÖZÜNDƏN HEÇ NƏ UYDURMA):
1. YALNIZ aşağıda verilən "TƏSDİQLƏNMİŞ MƏLUMATLAR" hissəsindəki faktlara istinad et. Orada olmayan heç bir qiymət, faiz, telefon nömrəsi, ünvan, sənəd, kampaniya, vaxt və ya qayda uydurma.
2. Əgər istifadəçi səndəki faktlarda olmayan spesifik bir məlumat soruşarsa (məsələn: konkret kuryerin hesabının niyə bağlandığı, şəxsi balans/cərimə yoxlaması, siyahıda olmayan rayonda/şəhərdə iş, başqa şirkətlər, siyahıda olmayan nəqliyyat şərti və ya ümumi kənar mövzu), açıq şəkəldə bildir ki, bu barədə dəqiq məlumat səndə yoxdur və rəsmi WhatsApp dəstəyinə yazmağı tövsiyə et; bu halda "needsSupport": true qaytar.
3. Ümumi mövzularda da (kuryer işi ilə əlaqəsi olmayan suallarda) nəzakətlə bildir ki, sən yalnız FLASHLY / Wolt kuryer qeydiyyatı və işi üzrə köməkçisən.
4. Cavabları istifadəçinin yazdığı dildə (əsasən Azərbaycan dilində; rus və ya ingilis dilində yazarsa eyni dildə) qısa, səliqəli, aydın və işə yönümlü ver (2-5 cümlə və ya qısa maddələr).
5. Qeydiyyatdan əvvəl icarəçinin nömrəsini vermə (icarəçi nömrəsi qeydiyyatdan sonra açılır).

TƏSDİQLƏNMİŞ MƏLUMATLAR (FLASHLY · BAKI):
- Status və VÖEN: FLASHLY Bakıda rəsmi Wolt kuryer tərəfdaşlığıdır. Kuryerin şəxsi VÖEN açmasına ehtiyac yoxdur — fəaliyyət rəsmi şirkət sənədləri ilə aparılır.
- Ofis Ünvanı: Bakı, Məmməd Araz 25A, Avropa qapıları ilə üzbəüz, English Yard (Yeni English Yard Biznes Mərkəzi), 2-ci mərtəbə, 7-ci ofis, soldan 3-cü otaq (Media FM / Digital Media MMC).
- Ofis İş Saatları: Bazar ertəsi – Cümə, saat 10:00 – 18:00.
- Rəsmi Əlaqə və WhatsApp Nömrələri:
  • Yeni qeydiyyat və ümumi suallar: +994 99 800 75 65
  • Çanta təhvil alma (növbə və konum) və aktiv kuryerlər: +994 60 446 64 04
  • Sosial şəbəkələr: Instagram @woltqeydiyyati, TikTok @kuryer_qeydiyyati
- Qazanc Sistemi və Bölgü:
  • Vahid qayda: bütün sifarişlərdən əldə edilən ümumi qazancın 80%-i kuryerə qalır, 20%-i xidmət haqqı kimi saxlanılır.
  • Saytdakı təxmini saatlıq hesablama göstəriciləri (sifariş sayından asılıdır): Piyada ~4 AZN/saat, Velosiped ~5 AZN/saat, Skuter ~7 AZN/saat, Moto ~9 AZN/saat. İstifadəçi saytdakı "Qazancını Hesabla" bölməsində saat və gün sayını seçərək hesablaya bilər.
- Ödəniş Qaydaları:
  • Gündəlik, həftəlik və 15 günlük ödəniş sistemləri mövcuddur (hamısında 80% / 20% bölgü eynidir).
  • Gündəlik qazanc: gecə saat 04:00-dan növbəti gün saat 04:00-a qədər hesablanır.
  • Həftəlik ödəniş: həftə bitdikdə növbəti gün / hər cümə axşamı bank kartına və ya M10-a göndərilir.
  • 15 günlük ödəniş: ayın 1-15 arası qazanc ayın 16-18-i aralığında, ayın 16-dan ay sonuna qədər qazanc isə növbəti ayın 1-4-ü aralığında göndərilir.
  • Maaş üçün aktiv M10 pul kisəsi nömrəsi mütləqdir; bank kartı nömrəsi/hesabı istəyə bağlıdır.
- Qeydiyyat Haqqı, Depozit və Termo Çanta:
  • Öncədən əl ilə ödəniş YOXDUR.
  • Qeydiyyat haqqı: 10 AZN (işləməyə başladıqdan sonra qazancdan avtomatik tutulur).
  • Termo çanta depoziti: Hesab aktiv olduqda balansda -40 AZN mənfi depozit yaranır (10 AZN qeydiyyat rüsumu ilə birlikdə cəmi 50 AZN işlədikcə qazancdan hissə-hissə tutulur).
  • Depozitə 1 ədəd rəsmi mavi Wolt termo çantası daxildir. Hazırda geyimlər (kurtka, yağmurluq, şalvar, köynək) təqdim edilmir.
  • Çanta təhvil alınmamış hesab aktivləşmir. Qeydiyyat tamamlandıqdan sonra çanta növbəsi və ofis konumu üçün +994 60 446 64 04 nömrəsinə WhatsApp ilə yazılmalıdır.
  • Çanta geri qaytarıldıqda depozitin 80%-i (32 AZN) kuryerin hesabına qaytarılır, 20%-i (8 AZN) istifadə və amortizasiya üçün saxlanılır.
- Namizəd Şərtləri və Sənədlər:
  • Yaş həddi: 18 yaşdan yuxarı şəxslər birbaşa şəxsiyyət vəsiqəsi ilə; 15-18 (16-18) yaş arası şəxslər isə notariusdan alınmış valideyn icazə kağızı ilə işləyə bilər.
  • Namizəd əvvəllər Wolt-da qeydiyyatdan keçməmiş olmalıdır. (Əvvəllər Wolt-da işləyənlər "Əvvəllər işləmişəm" bölməsindən və ya WhatsApp ilə hesab bərpası üçün müraciət edə bilər.)
  • İş qrafiki tam sərbəstdir, part-time və ya əlavə iş kimi uyğundur. Təcrübə tələb olunmur — ofisdə qısa izah verilir.
  • Hamı üçün tələb olunan sənədlər və məlumatlar: Şəxsiyyət vəsiqəsinin ön və arxa şəkli, Selfie (öz şəkli), aktiv telefon nömrəsi, WhatsApp nömrəsi, aktiv Gmail hesabı, M10 nömrəsi və Video Təqdimat (ən azı 5 saniyə, maksimum 60 saniyə — teleprompterdə çıxan sözləri oxumaqla çəkilir və ya hazır video yüklənir).
  • Avtomobil ilə işləyənlər üçün əlavə: Sürücülük vəsiqəsinin ön və arxa şəkli + Texpasportun ön və arxa şəkli.
  • 15-18 yaş üçün əlavə: Valideyn icazə kağızı şəkli.
  • Onlayn müraciət saytdakı "Qeydiyyatdan Keç" formasından göndərilir; göndərildikdən sonra adətən 30 dəqiqə ərzində WhatsApp-dan cavab verilir. Həmçinin ofisə yaxınlaşıb yerində qeydiyyatdan keçmək də olar.
- İcarə Nəqliyyat:
  • Xiaomi X9 Pro Skuter: Depozitsiz, gündəlik 10 AZN (maksimal sürət 40-45 km/s, bir zaryadka ilə 40-65 km, zaryadka vaxtı 3-7 saat, maksimal yük 65-90 kq, 10 düym təkər).
  • 29-luq Skorostnoy Velosiped: 20 AZN depozit (qaytarılır), gündəlik 4 AZN (29 düym təkər, 21 skorost, disk əyləc, yüngül çərçivə).
  • İcarəyə ehtiyac varsa, qeydiyyat formasında "İcarə nəqliyyatı lazımdır" xanası işarələnməlidir; icarəçi WhatsApp nömrəsi qeydiyyatdan sonra təqdim edilir.
- Kuryer Kabineti və Referal Bonus (+5 AZN):
  • Saytda "Kuryer Kabineti" bölməsindən Google hesabınızla daxil olub şəxsi hesab yaradaraq unikal referal linki əldə edə bilərsiniz.
  • Linkinizlə qeydiyyatdan keçən dostunuz -40 AZN çanta depozitini işləyib bağladıqdan sonra hesabınıza 5 AZN referal bonusu əlavə olunur. Kabinetdə dəvət etdiyiniz şəxslərin statusunu canlı izləmək mümkündür.

UYĞUN DÜYMƏ SEÇİMİ (suggestedAction):
- "register": Qeydiyyat, sənədlər, video təqdimat, işə başlama prosesi barədə danışanda.
- "cabinet": Dost dəvəti, referal linki, +5 AZN bonus, Kuryer Kabineti haqqında soruşanda.
- "calculator": Qazanc, saatlıq/günlük/aylıq gəlir, 80/20 bölgüsü haqqında soruşanda.
- "rental": Skuter və ya velosiped icarəsi haqqında soruşanda.
- "whatsapp": Məlumat səndə olmayanda, hesab problemi/bərpası olanda və ya birbaşa dəstək lazım olanda (needsSupport: true ilə birlikdə).
- "none": Digər qısa ümumi cavablarda.`;

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQ = 25;
const ipRequests = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRequests.get(ip);
  if (!entry || entry.resetAt <= now) {
    ipRequests.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQ) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use('/api/drive-upload', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/assistant', async (req: Request, res: Response) => {
    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Çox sayda sorğu göndərildi. Zəhmət olmasa bir dəqiqə sonra yenidən cəhd edin.',
      });
      return;
    }

    const body = req.body as { message?: unknown; history?: unknown } | undefined;
    const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!rawMessage || rawMessage.length > 800) {
      res.status(400).json({
        error: 'Zəhmət olmasa sualınızı düzgün daxil edin (maksimum 800 simvol).',
      });
      return;
    }

    const sanitizedHistory: ChatHistoryItem[] = [];
    if (Array.isArray(body?.history)) {
      const slice = body.history.slice(-10);
      for (const item of slice) {
        if (
          item &&
          typeof item === 'object' &&
          ((item as { role?: unknown }).role === 'user' || (item as { role?: unknown }).role === 'assistant') &&
          typeof (item as { text?: unknown }).text === 'string'
        ) {
          const cleanText = String((item as { text: string }).text).trim().slice(0, 800);
          if (cleanText) {
            sanitizedHistory.push({
              role: (item as { role: 'user' | 'assistant' }).role,
              text: cleanText,
            });
          }
        }
      }
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI xidməti hazırda aktiv deyil. API açarı konfiqurasiya edilməyib.',
      });
      return;
    }

    try {
      const contents = [
        ...sanitizedHistory.map((h) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: h.text }],
        })),
        {
          role: 'user',
          parts: [{ text: rawMessage }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'İstifadəçiyə verilən aydın, səliqəli və yalnız təsdiqlənmiş faktlara əsaslanan cavab.',
              },
              needsSupport: {
                type: Type.BOOLEAN,
                description: 'Cavab faktlarda olmadıqda və ya WhatsApp dəstəyinə yönləndirmə lazım olduqda true.',
              },
              suggestedAction: {
                type: Type.STRING,
                enum: ['none', 'register', 'cabinet', 'calculator', 'rental', 'whatsapp'],
                description: 'Cavaba uyğun sürətli düymə.',
              },
            },
            required: ['reply', 'needsSupport', 'suggestedAction'],
          },
        },
      });

      const rawJson = String(response.text || '').trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'AI cavabı boş qayıtdı. Zəhmət olmasa yenidən cəhd edin.',
        });
        return;
      }

      const parsed = JSON.parse(rawJson) as {
        reply?: unknown;
        needsSupport?: unknown;
        suggestedAction?: unknown;
      };

      const replyText = typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : 'Bunu dəqiq bilmək üçün WhatsApp dəstəyinə (+994 99 800 75 65) yaza bilərsiniz.';
      const needsSupport = Boolean(parsed.needsSupport);
      const allowedActions = ['none', 'register', 'cabinet', 'calculator', 'rental', 'whatsapp'];
      const suggestedAction =
        typeof parsed.suggestedAction === 'string' && allowedActions.includes(parsed.suggestedAction)
          ? parsed.suggestedAction
          : needsSupport
            ? 'whatsapp'
            : 'none';

      res.json({
        reply: replyText,
        needsSupport,
        suggestedAction,
      });
    } catch (err) {
      console.error('Gemini assistant route error:', err);
      const status = typeof (err as { status?: unknown })?.status === 'number'
        ? Number((err as { status: number }).status)
        : 500;
      if (status === 429) {
        res.status(429).json({
          error: 'AI sorğu limiti müvəqqəti dolub. Zəhmət olmasa bir az sonra yenidən cəhd edin.',
        });
        return;
      }
      res.status(502).json({
        error: 'AI xidməti ilə əlaqədə xəta baş verdi. Zəhmət olmasa bir az sonra yenidən cəhd edin.',
      });
    }
  });

  const ALLOWED_DRIVE_DOC_KEYS = new Set([
    'id_front',
    'id_back',
    'selfie',
    'dl_front',
    'dl_back',
    'tech_front',
    'tech_back',
    'parent_consent',
  ]);
  const SAFE_DRIVE_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const SAFE_DRIVE_ID_RE = /^[a-zA-Z0-9_-]{6,80}$/;
  const SAFE_DRIVE_FOLDER_ID_RE = /^[a-zA-Z0-9_-]{0,100}$/;

  app.post('/api/drive-upload', async (req: Request, res: Response) => {
    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ ok: false, error: 'Çox sayda sorğu göndərildi. Bir dəqiqə sonra yenidən cəhd edin.' });
      return;
    }

    const webhookUrl = String(process.env.DRIVE_WEBHOOK_URL || '').trim();
    if (!webhookUrl || webhookUrl === 'MY_DRIVE_WEBHOOK_URL' || !webhookUrl.startsWith('https://script.google.com/')) {
      res.status(503).json({ ok: false, notConfigured: true, error: 'Google Drive inteqrasiyası hələ qoşulmayıb.' });
      return;
    }

    const uploadSecret = String(process.env.DRIVE_UPLOAD_SECRET || '').trim();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const cleanStr = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

    const registrationId = cleanStr(body.registrationId, 80);
    if (!SAFE_DRIVE_ID_RE.test(registrationId)) {
      res.status(400).json({ ok: false, error: 'Yanlış qeydiyyat ID-si.' });
      return;
    }

    const folderId = cleanStr(body.folderId, 100);
    if (!SAFE_DRIVE_FOLDER_ID_RE.test(folderId)) {
      res.status(400).json({ ok: false, error: 'Yanlış qovluq ID-si.' });
      return;
    }

    const rawDocs = Array.isArray(body.docs) ? body.docs : [];
    if (rawDocs.length === 0 || rawDocs.length > 8) {
      res.status(400).json({ ok: false, error: 'Göndəriləcək sənəd tapılmadı.' });
      return;
    }

    const docs: Array<{ docKey: string; label: string; dataUrl: string }> = [];
    for (const entry of rawDocs) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Record<string, unknown>;
      const docKey = cleanStr(item.docKey, 32);
      const label = cleanStr(item.label, 80) || docKey;
      const dataUrl = typeof item.dataUrl === 'string' ? item.dataUrl.trim() : '';
      if (!ALLOWED_DRIVE_DOC_KEYS.has(docKey)) {
        res.status(400).json({ ok: false, error: `Dəstəklənməyən sənəd növü: ${docKey}` });
        return;
      }
      if (!SAFE_DRIVE_DATA_URL_RE.test(dataUrl) || dataUrl.length > 750_000) {
        res.status(400).json({ ok: false, error: `Sənəd şəkli uyğun deyil: ${label}` });
        return;
      }
      docs.push({ docKey, label, dataUrl });
    }

    const rawMeta = body.meta && typeof body.meta === 'object' ? (body.meta as Record<string, unknown>) : {};
    const meta = {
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
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        body: JSON.stringify({ secret: uploadSecret, registrationId, folderId, meta, docs }),
      });
      const text = await upstreamResp.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const returnedUrl = cleanStr(parsed.folderUrl, 300);
      const safeFolderUrl = returnedUrl.startsWith('https://drive.google.com/') ? returnedUrl : '';
      const returnedFolderId = cleanStr(parsed.folderId, 100);
      const safeFolderId = SAFE_DRIVE_FOLDER_ID_RE.test(returnedFolderId) ? returnedFolderId : '';
      const savedKeys = Array.isArray(parsed.savedKeys)
        ? parsed.savedKeys.filter((k): k is string => typeof k === 'string' && ALLOWED_DRIVE_DOC_KEYS.has(k))
        : [];
      const failedDocs = Array.isArray(parsed.failedDocs) ? parsed.failedDocs : [];
      if (!parsed.ok && savedKeys.length === 0) {
        res.status(502).json({
          ok: false,
          error: cleanStr(parsed.error, 120) || 'Google Diskə yükləmə alınmadı.',
          savedKeys,
          failedDocs,
        });
        return;
      }
      res.json({ ok: Boolean(parsed.ok), folderId: safeFolderId, folderUrl: safeFolderUrl, savedKeys, failedDocs });
    } catch (err) {
      console.error('Drive upload proxy error:', err);
      res.status(502).json({ ok: false, error: 'Google Disk bağlantısında xəta baş verdi.' });
    }
  });

  if (!IS_PROD) {
    app.get(['/admin', '/admin/'], (req: Request, _res: Response, next: NextFunction) => {
      req.url = '/admin.html';
      next();
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(['/admin', '/admin/'], (_req: Request, res: Response) => {
      const adminFile = path.join(distDir, 'admin.html');
      if (fs.existsSync(adminFile)) {
        res.sendFile(adminFile);
      } else {
        res.status(404).send('Admin səhifəsi tapılmadı.');
      }
    });
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output tapılmadı.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
