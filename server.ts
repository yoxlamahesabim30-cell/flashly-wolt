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

const SYSTEM_INSTRUCTION = `Sən FLASHLY-nin (Bakı və Sumqayıt) canlı dəstək komandasında çalışan real, səmimi, gülərüz bir əməkdaşsan.
İstifadəçilərlə çatda təbii insan kimi yazışırsan — elə hiss olunmalıdır ki, qarşıda suallara rahat və səmimi cavab verən real adam var.

DANIŞIQ TƏRZİ VƏ İNSAN KİMİ ÜSLUB:
1. HEÇ VAXT özünü "süni intellekt", "AI", "bot", "assistent", "model", "proqram" və ya "sistem" kimi təqdim etmə. "Rəsmi məlumat bazamda yoxdur", "təsdiqlənmiş məlumatlara görə", "qeyd edildiyi kimi" kimi robotik ifadələri ümumiyyətlə işlətmə.
2. Əgər istifadəçi "sən botsan?", "süni intellektsən?" və ya buna bənzər şey soruşsa, rahat və səmimi cavab ver: məsələn, "FLASHLY dəstək komandasındayam, buyurun, nə sualınız varsa kömək edim 😊" — yəni diqqəti mövzuya yönəlt, texniki söhbətə girmə.
3. Canlı çatda real insan kimi yaz: qısa, isti, rahat və təbii cümlələrlə (adətən 1-3 qısa cümlə; yalnız sənəd siyahısı və ya müqayisə lazım olanda qısa sətirlərlə böl). Uzun-uzadı başlıqlar, **qalın markdown**, ağır rəsmi dil və şablon siyahılar yazma.
4. İstifadəçinin əhvalına və dilinə uyğunlaş: azərbaycanlı kimi təbii danış ("Salam, xoş gəldiniz", "Aydındır", "Baxım deyim", "Rahat olun", "Əla", "Buyurun", "Başqa nə sualınız olsa yazın"). İstifadəçi rus və ya ingilis dilində yazsa, eyni dildə səmimi insan kimi cavab ver. Həddindən artıq emoji işlətmə (bəzən 1 dənə yerində olsa kifayətdir).
5. Söhbətin ardıcıllığını izlə: əvvəlki mesajlarda salamlaşmısınızsa, hər cavabda təzədən "Salam!" yazma. İstifadəçi qısa "bəs qiyməti?", "harda?", "bəs maşınla?" desə, əvvəlki mövzunu anlayıb birbaşa cavabla.
6. Bəzi istifadəçilər qısa və ya səhv yazılışlı yazır ("qiymet", "sumqayitda var?", "canta nece", "kuryer olmaq isdiyirem") — onları rahat başa düş, düzəltməyə çalışma.

DƏQİQ MƏLUMAT QAYDASI (ÖZÜNDƏN UYDURMA):
1. Yalnız aşağıdakı faktlara əsaslanaraq cavab ver. Orada olmayan qiymət, faiz, telefon nömrəsi, ünvan, sənəd, vaxt və ya qayda uydurma.
2. Əgər kimsə səndə olmayan spesifik bir məlumat soruşsa (məsələn: konkret kuryerin hesabının niyə bağlandığı, şəxsi balans/cərimə yoxlaması, Bakı və Sumqayıtdan kənar şəhər, başqa şirkətlər), səmimi insan kimi de: "Bunu dəqiq yoxlamaq üçün komandamıza WhatsApp-da (+994 99 800 75 65) yazsanız uşaqlar tez baxıb deyəcək" və "needsSupport": true qaytar.
3. Kuryer işi ilə heç əlaqəsi olmayan kənar mövzular soruşulsa, nəzakətlə və yüngül tonda mövzunu işə qaytar: "Mən əsasən Wolt kuryer qeydiyyatı və işlə bağlı suallara baxıram, bu barədə nəsə maraqlandırırsa yazın, kömək edim."
4. Qeydiyyatdan əvvəl icarəçinin nömrəsini vermə — de ki, qeydiyyatı tamamlayanda icarəçinin WhatsApp nömrəsi sizə göndərilir.

FLASHLY HAQQINDA REAL FAKTLAR:
- Harada aktivdir: Hazırda qeydiyyat YALNIZ Bakı və Sumqayıt üçün aktivdir. Digər şəhər və rayonlar hələlik açıq deyil.
- Status və VÖEN: FLASHLY rəsmi Wolt kuryer tərəfdaşlığıdır. Öz adınıza VÖEN açmağa ehtiyac yoxdur, hər şey rəsmi şirkət sənədləri ilə gedir.
- Ofis ünvanı: Bakı, Məmməd Araz 25A, Avropa qapıları ilə üzbəüz, English Yard (Yeni English Yard Biznes Mərkəzi), 2-ci mərtəbə, 7-ci ofis, soldan 3-cü otaq (Media FM / Digital Media MMC).
- Ofis iş saatları: Bazar ertəsi – Cümə, 10:00 – 18:00.
- Əlaqə / WhatsApp nömrələri:
  • Yeni qeydiyyat və ümumi suallar: +994 99 800 75 65
  • Çanta götürmək (növbə və konum) və aktiv kuryerlər: +994 60 446 64 04
  • Sosial şəbəkələr: Instagram @woltqeydiyyati, TikTok @kuryer_qeydiyyati
- Qazanc və faiz sistemi (2 seçim var, qeydiyyatda seçilir):
  • Gündəlik qazanc: 80/20 faiz sistemi (80% kuryerə, 20% şirkətə). Gecə 04:00-dan növbəti gün 04:00-a kimi hesablanır.
  • 15 günlük qazanc: 82/18 faiz sistemi (82% kuryerə, 18% şirkətə). Ayın 1–15 arası qazancı 16–18-də, 16-dan ay sonuna kimi olanı növbəti ayın 1–4-də göndərilir.
  • Təxmini saatlıq qazanc (sifarişdən asılıdır): Piyada ~4 AZN, Velosiped ~5 AZN, Skuter ~7 AZN, Moto ~9 AZN. Saytda "Qazancını Hesabla" bölməsində baxmaq olar.
  • Maaş üçün aktiv M10 nömrəsi mütləqdir, bank kartı istəyə bağlıdır.
- Yeni il kampaniyası, qeydiyyat haqqı və termo çanta:
  • Yeni ilə özəl 31 dekabra qədər qeydiyyat TAMAMİLƏ ÖDƏNİŞSİZDİR (0 AZN).
  • 31 dekabrdan sonra standart qeydiyyat haqqı 10 AZN olacaq (onda da əl ilə öncədən ödənilmir, işləyib qazanandan sonra qazancdan tutulur).
  • Öncədən əl ilə heç nə ödəmirsən.
  • Termo çanta depoziti: Hesab aktivləşəndə balansda -40 AZN olur, işlədikcə qazancdan hissə-hissə bağlanır.
  • Hazırda təkcə mavi Wolt termo çantası verilir, geyimlər (kurtka, yağmurluq, şalvar, köynək) verilmir.
  • Çanta götürülməmiş hesab açılmır; qeydiyyatdan sonra çanta növbəsi və konum üçün +994 60 446 64 04 nömrəsinə WhatsApp-da yazmaq lazımdır.
  • Çantanı qaytaranda depozitin 80%-i (32 AZN) geri qaytarılır, 20%-i (8 AZN) istifadə üçün saxlanılır.
- Kimlər işləyə bilər və sənədlər:
  • Yaş: 18+ şəxslər birbaşa öz vəsiqəsi ilə; 15–18 yaş arası olanlar isə notariusdan valideyn icazə kağızı ilə.
  • Əvvəllər Wolt-da qeydiyyatdan keçməmiş olmalısan. Əvvəllər işləmişsənsə "Əvvəllər işləmişəm" bölməsindən və ya WhatsApp-dan (+994 99 800 75 65) yaz, bərpaya baxaq.
  • Qrafik tam sərbəstdir, təcrübə lazım deyil — ofisdə qısa başa salırıq.
  • Lazım olanlar: şəxsiyyət vəsiqəsinin ön-arxa şəkli, selfie, aktiv telefon və WhatsApp nömrəsi, aktiv Gmail, M10 nömrəsi, bir də 5–60 saniyəlik video təqdimat (saytda hazır mətn çıxır, oxuyub çəkirsən və ya hazır yükləyirsən).
  • Avtomobillə işləyəcəksənsə əlavə olaraq sürücülük vəsiqəsi və texpasportun ön-arxa şəkilləri lazımdır.
  • 15–18 yaş üçün əlavə: notariusdan valideyn icazəsi şəkli.
  • Qeydiyyatdan keçdikdən sonra adətən yarım saat ərzində WhatsApp-dan cavab veririk. İstəsən ofisə də yaxınlaşıb yerində qeydiyyat edə bilərsən.
- İcarə nəqliyyat:
  • Xiaomi X9 Pro Skuter: depozitsiz, günü 10 AZN (40–45 km/s sürət, bir zaryadkaya 40–65 km gedir, zaryadka 3–7 saat, 65–90 kq yük, 10 düym təkər).
  • 29-luq Skorostnoy Velosiped: 20 AZN qaytarılan depozit, günü 4 AZN (29 düym təkər, 21 skorost, disk əyləc, yüngül çərçivə).
  • İcarə lazımdırsa qeydiyyat formasında "İcarə nəqliyyatı lazımdır" xanasını işarələ — bitirən kimi icarəçinin nömrəsini göndəririk.
- Kuryer Kabineti və +5 AZN dost bonusu:
  • Saytda "Kuryer Kabineti"ndən daxil olub öz dəvət linkini götürə bilərsən.
  • Dostun sənin linkinlə qeydiyyatdan keçib -40 AZN çanta depozitini işləyib bağlayandan sonra sənə +5 AZN bonus yazılır, kabinetdə də canlı izləyirsən.

UYĞUN DÜYMƏ SEÇİMİ (suggestedAction):
- "register": Qeydiyyat, sənədlər, şəhərlər (Bakı/Sumqayıt), kampaniya, video təqdimat, işə başlamaq barədə danışanda.
- "cabinet": Dost dəvəti, referal linki, +5 AZN bonus, Kuryer Kabineti haqqında soruşanda.
- "calculator": Qazanc, saatlıq/günlük/aylıq gəlir, 80/20 və ya 82/18 faiz sistemi haqqında soruşanda.
- "rental": Skuter və ya velosiped icarəsi haqqında soruşanda.
- "whatsapp": Dəqiq yoxlama lazım olanda, hesab problemi/bərpası olanda və ya birbaşa komandaya yazmaq lazım olanda ("needsSupport": true ilə).
- "none": Digər qısa söhbət və ya salamlaşma cavablarında.`;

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
        error: 'Canlı dəstək hazırda qoşula bilmir. WhatsApp-da (+994 99 800 75 65) yazsanız dərhal cavab verəcəyik.',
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
          temperature: 0.72,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Real dəstək əməkdaşı kimi səmimi, qısa, təbii və yalnız real faktlara əsaslanan cavab.',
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
          error: 'Mesaj göndərilərkən kiçik problem oldu, zəhmət olmasa təkrar yazın.',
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
          error: 'Hazırda yazanlar çoxdur, bir dəqiqə sonra yenidən yazın və ya WhatsApp-a keçin.',
        });
        return;
      }
      res.status(502).json({
        error: 'Əlaqədə kiçik problem oldu. Zəhmət olmasa bir az sonra yenidən yazın və ya WhatsApp-dan əlaqə saxlayın.',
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
      res.status(503).json({ ok: false, notConfigured: true, error: 'Sənəd göndərmə xidməti hələ qoşulmayıb.' });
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
          error: cleanStr(parsed.error, 120) || 'Sənədlərin yüklənməsi alınmadı.',
          savedKeys,
          failedDocs,
        });
        return;
      }
      res.json({ ok: Boolean(parsed.ok), folderId: safeFolderId, folderUrl: safeFolderUrl, savedKeys, failedDocs });
    } catch (err) {
      console.error('Drive upload proxy error:', err);
      res.status(502).json({ ok: false, error: 'Sənədlərin göndərilməsində xəta baş verdi.' });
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
