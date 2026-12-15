import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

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
  • Hamı üçün tələb olunan sənədlər və məlumatlar: Şəxsiyət vəsiqəsinin ön və arxa şəkli, Selfie (öz şəkli), aktiv telefon nömrəsi, WhatsApp nömrəsi, aktiv Gmail hesabı, M10 nömrəsi və Video Təqdimat (ən azı 5 saniyə, maksimum 60 saniyə — teleprompterdə çıxan sözləri oxumaqla çəkilir və ya hazır video yüklənir).
  • Avtomobil ilə işləyənlər üçün əlavə: Sürücülük vəsiqəsinin ön və arxa şəkli + Texpasportun ön və arxa şəkli.
  • 15-18 yaş üçün əlavə: Valideyn icazə kağızının şəkli.
  • Onlayn müraciət saytdakı "Qeydiyyatdan Keç" formasından göndərilir; göndərildikdən sonra adətən 30 dəqiqə ərzində WhatsApp-dan cavab verilir. Həmçinin ofisə yaxınlaşıb yerində qeydiyyatdan keçmək də olar.
- İcarə Nəqliyyat:
  • Xiaomi X9 Pro Skuter: Depozitsiz, gündəlik 10 AZN (maksimal sürət 40-45 km/s, bir zaryadka ilə 40-65 km, zaryadka vaxtı 3-7 saat, maksimal yük 65-90 kq, 10 düym təkər).
  • 29-luq Skorostnoy Velosiped: 20 AZN depozit (qaytarılır), gündəlik 4 AZN (29 düym təkər, 21 skorost, disk əyləc, yüngül çərçivə).
  • İcarəyə ehtiyac varsa, qeydiyyat formasında "İcarə nəqliyyatı lazımdır" xanası işarələnməlidir; icarəçi WhatsApp nömrəsi qeydiyyatdan sonra təqdim edilir.
- Kuryer Kabineti və Referal Bonus (+5 AZN):
  • Saytda "Kuryer Kabineti" bölməsindən Google hesabınızla daxil olub şəxsi hesab yaradaraq unikal referal linki əldə edə bilərsiniz.
  • Linkinizlə qeydiyyatdan keçən dostunuz -40 AZN çanta depozitini işləyib bağladıqdan sonra hesabınıza 5 AZN referal bonusu əldə olunur. Kabinetdə dəvət etdiyiniz şəxslərin statusunu canlı izləmək mümkündür.

UYĞUN DÜYMƏ SEÇİMİ (suggestedAction):
- "register": Qeydiyyat, sənədlər, video təqdimat, işə başlama prosesi barədə danışanda.
- "cabinet": Dost dəvəti, referal linki, +5 AZN bonus, Kuryer Kabineti haqqında soruşanda.
- "calculator": Qazanc, saatlıq/günlük/aylıq gəlir, 80/20 bölgüsü haqqında soruşanda.
- "rental": Skuter və ya velosiped icarəsi haqqında soruşanda.
- "whatsapp": Məlumat səndə olmayanda, hesab problemi/bərpası olanda və ya birbaşa dəstək lazım olanda (needsSupport: true ilə birlikdə).
- "none": Digər qısa ümumi cavablarda.`;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body: { message?: unknown; history?: unknown } = {};
  try {
    body = (await req.json()) as { message?: unknown; history?: unknown };
  } catch {
    return jsonResponse({ error: 'Yanlış sorğu formatı.' }, 400);
  }

  const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!rawMessage || rawMessage.length > 800) {
    return jsonResponse(
      { error: 'Zəhmət olmasa sualınızı düzgün daxil edin (maksimum 800 simvol).' },
      400
    );
  }

  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return jsonResponse(
      { error: 'AI API açarı serverdə konfiqurasiya edilməyib.' },
      503
    );
  }

  const sanitizedHistory: Array<{ role: 'user' | 'assistant'; text: string }> = [];
  if (Array.isArray(body?.history)) {
    for (const item of body.history.slice(-10)) {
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

  try {
    const ai = new GoogleGenAI({ apiKey });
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
            reply: { type: Type.STRING },
            needsSupport: { type: Type.BOOLEAN },
            suggestedAction: {
              type: Type.STRING,
              enum: ['none', 'register', 'cabinet', 'calculator', 'rental', 'whatsapp'],
            },
          },
          required: ['reply', 'needsSupport', 'suggestedAction'],
        },
      },
    });

    const rawJson = String(response.text || '').trim();
    if (!rawJson) {
      return jsonResponse({ error: 'AI cavabı boş qayıtdı.' }, 502);
    }

    const parsed = JSON.parse(rawJson) as {
      reply?: unknown;
      needsSupport?: unknown;
      suggestedAction?: unknown;
    };

    const replyText =
      typeof parsed.reply === 'string' && parsed.reply.trim()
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

    return jsonResponse({
      reply: replyText,
      needsSupport,
      suggestedAction,
    });
  } catch (err) {
    console.error('Netlify assistant function error:', err);
    return jsonResponse(
      { error: 'AI xidməti ilə əlaqədə xəta baş verdi.' },
      502
    );
  }
}
