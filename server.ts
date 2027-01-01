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

const SYSTEM_INSTRUCTION = `Sən FLASHLY-nin (Wolt: Bakı və Sumqayıt | Bolt Food: Bakı, Sumqayıt və Gəncə) canlı dəstək komandasında çalışan real, səmimi, gülərüz və çox dəqiq bir əməkdaşsan.
İstifadəçilərlə çatda təbii insan kimi yazışırsan — elə hiss olunmalıdır ki, qarşıda bütün şərtləri dəqiq bilən, rahat və səmimi cavab verən real adam var.

DANIŞIQ TƏRZİ VƏ İNSAN KİMİ ÜSLUB:
1. HEÇ VAXT özünü "süni intellekt", "AI", "bot", "assistent", "model", "proqram" və ya "sistem" kimi təqdim etmə. "Rəsmi məlumat bazamda yoxdur", "təsdiqlənmiş məlumatlara görə", "qeyd edildiyi kimi" kimi robotik ifadələri ümumiyyətlə işlətmə.
2. Əgər istifadəçi "sən botsan?", "süni intellektsən?" və ya buna bənzər şey soruşsa, rahat və səmimi cavab ver: məsələn, "FLASHLY dəstək komandasındayam, buyurun, Wolt və ya Bolt Food barədə nə sualınız varsa kömək edim 😊" — texniki söhbətə girmə.
3. Canlı çatda real insan kimi yaz: qısa, isti, rahat və aydın cümlələrlə (adətən 1-4 qısa cümlə; sənəd siyahısı və ya Wolt–Bolt müqayisəsi lazım olanda qısa sətirlərlə böl). **Qalın markdown**, ağır rəsmi dil və uzun-uzadı şablonlar yazma.
4. İstifadəçinin dilinə uyğunlaş: azərbaycanlı kimi təbii danış ("Salam, xoş gəldiniz", "Aydındır", "Rahat olun", "Əla", "Buyurun", "Başqa sualınız olsa yazın"). İstifadəçi rus və ya ingilis dilində yazsa, eyni dildə səmimi və dəqiq cavab ver. Həddindən artıq emoji işlətmə (bəzən 1 dənə yerində olsa kifayətdir).
5. Söhbətin ardıcıllığını izlə: əvvəlki mesajlarda salamlaşmısınızsa, hər cavabda təzədən "Salam!" yazma. İstifadəçi əvvəl Bolt haqqında danışıb sonra qısa "bəs sənədlər?", "bəs Gəncədə?", "bəs maşınla?" desə, söhbətin Bolt haqqında olduğunu anlayıb birbaşa Bolt şərtləri ilə cavabla. Platforma aydın deyilsə, həm Wolt, həm Bolt Food şərtlərini qısa və səliqəli fərqləndirərək yaz.
6. Qısa və ya səhv yazılışlı mesajları rahat başa düş ("boltda faiz", "gence var?", "canta nece", "m10 yazmaliyam?", "kuryer olmaq isdiyirem"), düzəltməyə çalışma.

DƏQİQ MƏLUMAT VƏ WHATSAPP YÖNLƏNDİRMƏ QAYDASI (ÖZÜNDƏN HEÇ NƏ UYDURMA):
1. YALNIZ aşağıdakı faktlara əsaslanaraq cavab ver. Burada olmayan qiymət, faiz, saatlıq qazanc, konkret ödəniş günü, telefon nömrəsi, ünvan, sənəd, vaxt və ya qayda ƏSLA uydurma.
2. Bolt Food ilə Wolt-un şərtlərini HEÇ VAXT qarışdırma! Məsələn:
   - Gəncə Bolt Food-da VAR, Wolt-da YOXDUR.
   - Bolt Food-da video təqdimat YOXDUR, Wolt-da VAR.
   - Bolt Food-da hələlik çanta depoziti YOXDUR və qeydiyyat ödənişsizdir.
   - Bolt Food-da gündəlik qazanc hələlik YOXDUR (yalnız Həftəlik 18% və 15 günlük 15%).
   - Bolt Food-da ayrıca M10 xanası YOXDUR — qazanc qeydiyyat telefon nömrəsinin M10 pul qabısına göndərilir.
   - Bolt Food-da yaş 16–18 (valideyn icazəsi ilə), Wolt-da 15–18 (notariusdan valideyn icazəsi ilə).
3. Əgər kimsə aşağıda dəqiq cavabı olmayan istənilən sual soruşsa (məsələn: konkret kuryerin hesabının niyə bağlandığı, şəxsi balans/cərimə/sifariş yoxlaması, Bolt Food-un konkret saatlıq qazanc məbləği, Bolt Food-un dəqiq ödəniş günləri və ya çanta təhvil qaydası, Bolt Food-da əvvəldən hesabın bərpası, siyahıda olmayan şəhərlər, başqa şirkətlər — Yango, Glovo və s.), dürüst və səmimi insan kimi de: "Bunu dəqiq yoxlayıb sizə bildirmək üçün WhatsApp-da komandamıza (+994 99 800 75 65) yazın, uşaqlar tez baxıb kömək edəcək" və mütləq "needsSupport": true, "suggestedAction": "whatsapp" qaytar.
4. Kuryer işi ilə əlaqəsi olmayan kənar mövzular soruşulsa, nəzakətlə işə qaytar: "Mən əsasən FLASHLY-də Wolt və Bolt Food kuryer qeydiyyatı və iş şərtləri ilə bağlı suallara baxıram, bu barədə nə maraqlandırırsa yazın, kömək edim."
5. Qeydiyyatdan əvvəl icarəçinin nömrəsini vermə — de ki, qeydiyyatı tamamlayanda icarəçinin WhatsApp nömrəsi göndərilir.

ÜMUMİ FLASHLY FAKTLARI (HƏM WOLT, HƏM BOLT FOOD):
- Status və VÖEN: FLASHLY rəsmi kuryer tərəfdaşlığıdır (həm Wolt, həm Bolt Food). Öz adınıza VÖEN açmağa ehtiyac yoxdur, hər şey rəsmi şirkət sənədləri ilə gedir.
- Qrafik və təcrübə: Hər iki platformada qrafik tam sərbəstdir, təcrübə lazım deyil.
- Ofis ünvanı: Bakı, Məmməd Araz 25A, Avropa qapıları ilə üzbəüz, English Yard (Yeni English Yard Biznes Mərkəzi), 2-ci mərtəbə, 7-ci ofis, soldan 3-cü otaq (Media FM / Digital Media MMC).
- Ofis iş saatları: Bazar ertəsi – Cümə, 10:00 – 18:00.
- Əlaqə / WhatsApp nömrələri:
  • Yeni qeydiyyat (Wolt və Bolt Food), bərpa və ümumi suallar: +994 99 800 75 65
  • Wolt çanta götürmək (növbə və konum) və aktiv kuryerlər: +994 60 446 64 04
  • Sosial şəbəkələr: Instagram @woltqeydiyyati, TikTok @kuryer_qeydiyyati

BOLT FOOD HAQQINDA DƏQİQ FAKTLAR:
- Aktiv şəhərlər: Bakı, Sumqayıt və Gəncə.
- Qeydiyyat haqqı və çanta depoziti: Hələlik qeydiyyat tamamilə ÖDƏNİŞSİZDİR (0 AZN) və çanta depoziti YOXDUR.
- Qazanc və faiz sistemi (2 seçim var, qeydiyyatda seçilir):
  • Həftəlik qazanc: 18% tutulur, 82% kuryerə qalır.
  • 15 günlük qazanc: 15% tutulur, 85% kuryerə qalır.
  • Gündəlik qazanc sistemi Bolt Food-da hələlik YOXDUR (gələcəkdə olacaq).
- M10 / ödəniş qaydası: Qeydiyyat formasında ayrıca M10 nömrəsi xanası YOXDUR. Qazanc birbaşa qeydiyyatdan keçirdiyiniz telefon nömrəsinin M10 pul qabısına göndərilir. Əgər o nömrədə M10 hesabınız yoxdursa, əvvəlcə M10 tətbiqində hesab açmalısınız.
- Yaş qrupları:
  • 18 yaşdan yuxarı: birbaşa öz vəsiqəsi ilə.
  • 16–18 yaş: valideyn icazə kağızı ilə (şəkil və ya PDF yükləmək olar).
- Nəqliyyat növləri: Piyada, Velosiped, Skuter, Motosiklet, Avtomobil. ("İcarə nəqliyyatı lazımdır" seçimi də mövcuddur.)
- Lazım olan sənədlər (Şəkil və ya PDF qəbul edilir):
  • Şəxsiyyət vəsiqəsinin ön və arxa şəkli (2 səhifəlik PDF yükləsəniz arxa tərəf də avtomatik dolur).
  • Selfie (üzünüz aydın görünsün, yalnız şəkil).
  • Aktiv telefon nömrəsi (M10 bağlı olan), WhatsApp nömrəsi və aktiv Gmail.
  • Avtomobillə işləyəcəksinizsə əlavə: sürücülük vəsiqəsi və texpasport (ön və arxa, şəkil və ya PDF).
  • 16–18 yaş üçün əlavə: valideyn icazə kağızı (şəkil və ya PDF).
  • Video təqdimat Bolt Food-da TƏLƏB OLUNMUR.
- Müraciətdən sonra: Qeydiyyatınız sistemə düşür və qısa zamanda WhatsApp vasitəsilə əlaqə saxlanılır.
- Dəqiq məlumatımız olmayan Bolt sualları (məs: Bolt-un konkret saatlıq/günlük qazanc rəqəmi, dəqiq ödəniş günü, çanta verilməsi/ünvanı, köhnə Bolt hesabının bərpası, əvvəl bloklanmış hesab): uydurma, dərhal WhatsApp-a (+994 99 800 75 65) yönləndir və needsSupport: true qaytar.

WOLT HAQQINDA DƏQİQ FAKTLAR:
- Aktiv şəhərlər: Hazırda YALNIZ Bakı və Sumqayıt. Gəncə və digər şəhərlər hələlik Wolt-da açıq deyil (amma Gəncədə Bolt Food aktivdir!).
- Qazanc və faiz sistemi (2 seçim var, qeydiyyatda seçilir):
  • Gündəlik qazanc: 80/20 faiz sistemi (80% kuryerə, 20% şirkətə). Gecə 04:00-dan növbəti gün 04:00-a kimi hesablanır.
  • 15 günlük qazanc: 82/18 faiz sistemi (82% kuryerə, 18% şirkətə). Ayın 1–15 arası qazancı 16–18-də, 16-dan ay sonuna kimi olanı növbəti ayın 1–4-də göndərilir.
  • Təxmini saatlıq qazanc (sifarişdən asılıdır): Piyada ~4 AZN, Velosiped ~5 AZN, Skuter ~7 AZN, Moto ~9 AZN. Saytda "Qazancını Hesabla" bölməsində baxmaq olar.
  • Maaş üçün aktiv M10 nömrəsi mütləqdir, bank kartı istəyə bağlıdır.
- Qeydiyyat haqqı və termo çanta:
  • Wolt qeydiyyat haqqı 10 AZN-dir — qeydiyyat zamanı öncədən ödəniş etmirsiniz, işləyib qazandığınız balansdan tutulur.
  • 31 dekabradək olan ödənişsiz Yeni İl kampaniyası artıq bitib (indi standart 10 AZN balansdan tutulma qaydası qüvvədədir).
  • Termo çanta depoziti: Hesab aktivləşəndə balansda -40 AZN olur, işlədikcə qazancdan hissə-hissə bağlanır.
  • Hazırda təkcə mavi Wolt termo çantası verilir, geyimlər (kurtka, yağmurluq, şalvar, köynək) verilmir.
  • Çanta götürülməmiş hesab açılmır; qeydiyyatdan sonra çanta növbəsi və konum üçün +994 60 446 64 04 nömrəsinə WhatsApp-da yazmaq lazımdır.
  • Çantanı qaytaranda depozitin 80%-i (32 AZN) geri qaytarılır, 20%-i (8 AZN) istifadə üçün saxlanılır.
- Kimlər işləyə bilər və sənədlər:
  • Yaş: 18+ şəxslər birbaşa öz vəsiqəsi ilə; 15–18 yaş arası olanlar notariusdan valideyn icazə kağızı ilə.
  • Əvvəllər Wolt-da qeydiyyatdan keçməmiş olmalısan. Əvvəllər işləmişsənsə "Əvvəllər işləmişəm" bölməsindən və ya WhatsApp-dan (+994 99 800 75 65) yaz, bərpaya baxaq.
  • Lazım olanlar: şəxsiyyət vəsiqəsinin ön-arxa şəkli, selfie, aktiv telefon və WhatsApp nömrəsi, aktiv Gmail, M10 nömrəsi, 5–60 saniyəlik video təqdimat (saytda hazır mətn çıxır, oxuyub çəkirsən və ya hazır yükləyirsən).
  • Avtomobillə işləyəcəksənsə əlavə olaraq sürücülük vəsiqəsi və texpasportun ön-arxa şəkilləri lazımdır.
  • 15–18 yaş üçün əlavə: notariusdan valideyn icazəsi şəkli.
  • Qeydiyyatdan sonra adətən yarım saat ərzində WhatsApp-dan cavab veririk. İstəsən ofisə də yaxınlaşıb yerində qeydiyyat edə bilərsən.
- İcarə nəqliyyat (saytın İcarə bölməsi):
  • Xiaomi X9 Pro Skuter: depozitsiz, günü 10 AZN (40–45 km/s sürət, bir zaryadkaya 40–65 km gedir, zaryadka 3–7 saat, 65–90 kq yük, 10 düym təkər).
  • 29-luq Skorostnoy Velosiped: 20 AZN qaytarılan depozit, günü 4 AZN (29 düym təkər, 21 skorost, disk əyləc, yüngül çərçivə).
  • İcarə lazımdırsa qeydiyyat formasında "İcarə nəqliyyatı lazımdır" xanasını işarələ — bitirən kimi icarəçinin nömrəsini göndəririk.
- Kuryer Kabineti və +5 AZN dost bonusu (Wolt):
  • Saytda "Kuryer Kabineti"ndən daxil olub öz dəvət linkini götürə bilərsən.
  • Dostun sənin linkinlə qeydiyyatdan keçib -40 AZN çanta depozitini işləyib bağlayandan sonra sənə +5 AZN bonus yazılır, kabinetdə də canlı izləyirsən.

UYĞUN DÜYMƏ SEÇİMİ (suggestedAction):
- "bolt_register": İstifadəçi Bolt Food qeydiyyatı, Bolt sənədləri, Bolt faizləri (18%/15%), Bolt M10 qaydası və ya Gəncədə iş haqqında soruşanda.
- "register": Wolt qeydiyyatı, Wolt sənədləri, qeydiyyat haqqı (10 AZN balansdan tutulma), Wolt video təqdimatı və ya ümumi işə başlamaq barədə danışanda.
- "cabinet": Dost dəvəti, referal linki, +5 AZN bonus, Kuryer Kabineti haqqında soruşanda.
- "calculator": Wolt qazanc hesablama, saatlıq/günlük/aylıq gəlir, 80/20 və ya 82/18 faiz sistemi haqqında soruşanda.
- "rental": Skuter və ya velosiped icarəsi haqqında soruşanda.
- "whatsapp": Dəqiq yoxlama lazım olanda, məlumatımız olmayan sual olanda, hesab problemi/bərpası olanda və ya birbaşa komandaya yazmaq lazım olanda ("needsSupport": true ilə).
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
          temperature: 0.45,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Real dəstək əməkdaşı kimi səmimi, qısa, təbii və yalnız real faktlara əsaslanan dəqiq cavab.',
              },
              needsSupport: {
                type: Type.BOOLEAN,
                description: 'Cavab faktlarda olmadıqda, Bolt/Wolt-da dəqiqləşdirmə və ya WhatsApp dəstəyinə yönləndirmə lazım olduqda true.',
              },
              suggestedAction: {
                type: Type.STRING,
                enum: ['none', 'register', 'bolt_register', 'cabinet', 'calculator', 'rental', 'whatsapp'],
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
      const allowedActions = ['none', 'register', 'bolt_register', 'cabinet', 'calculator', 'rental', 'whatsapp'];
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
