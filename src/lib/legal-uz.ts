/**
 * Uzbek (Latin) translation of the legal documents in legal.ts. Same structure and numbering.
 * DRAFT translation: the Russian text is the governing version until a lawyer approves this one.
 */
import { OPERATOR, operatorDetails, operatorSection, type LegalDoc } from "./legal";

export const LEGAL_DATE_UZ = "2026-yil 27-dekabr";

const O = OPERATOR;
const NAME = O.name || "Getin xizmati egasi";
const NONE = "rekvizitlar hali eʼlon qilinmagan, ofertaning 14-boʻlimiga qara";
/** How to reach the operator: "write …" */
const VIA = O.email ? `${O.email} manziliga` : "saytdagi «Fikr qoldirish» shakli orqali";

const offer: LegalDoc = {
  slug: "offer",
  title: "Ommaviy oferta (foydalanuvchi shartnomasi)",
  short: "Oferta",
  lead: "Getin xizmatidan foydalanish shartlari. Xizmatdan foydalanishni boshlash bilan sen ushbu shartlarni qabul qilasan.",
  sections: [
    {
      h: "1. Umumiy qoidalar",
      p: [
        `1.1. Ushbu hujjat Oʻzbekiston Respublikasi Fuqarolik kodeksining 367 va 369-moddalariga muvofiq ${NAME} ${operatorDetails({ tin: "STIR" }, NONE, "keyingi oʻrinlarda «Operator»")} tomonidan ${O.site} sayti va uning ilovalaridan (keyingi oʻrinlarda «Xizmat») foydalanadigan har qanday shaxsga qaratilgan ommaviy ofertadir.`,
        "1.2. Ofertaning aksepti (OʻzR FK 370-moddasi) deb quyidagi harakatlardan biri hisoblanadi: roʻyxatdan oʻtish, profilni toʻldirish, «Shartlarni qabul qilaman» belgisini qoʻyish, AI mentor yoki Xizmatning boshqa funksiyalaridan foydalanish. Aksept oferta, Maxfiylik siyosati va Shaxsga doir maʼlumotlarni qayta ishlashga rozilikning barcha shartlarini toʻliq va soʻzsiz qabul qilishni anglatadi.",
        "1.3. Agar shartlarga rozi boʻlmasang, Xizmatdan foydalanma.",
      ],
    },
    {
      h: "2. Atamalar",
      p: [[
        "Foydalanuvchi: ofertani qabul qilgan jismoniy shaxs.",
        "Qonuniy vakil: voyaga yetmagan Foydalanuvchining ota-onasi, farzandlikka oluvchisi, vasiysi yoki homiysi.",
        "Profil: Foydalanuvchi oʻzi haqida kiritadigan maʼlumotlar (oʻqish, imtihonlar, faoliyat, maqsadlar, esselar).",
        "AI mentor: sunʼiy intellekt texnologiyalari yordamida javob va tavsiyalar yaratadigan Xizmat funksiyasi.",
        "Foydalanuvchi kontenti: Foydalanuvchi Xizmatga yuklaydigan yoki unda yaratadigan matnlar, esselar, xabarlar, fayllar va boshqa materiallar.",
      ]],
    },
    {
      h: "3. Yosh va voyaga yetmaganlar",
      p: [
        "3.1. Xizmat maktab oʻquvchilari va abituriyentlar uchun moʻljallangan. 18 yoshga toʻlmagan Foydalanuvchi Xizmatdan faqat qonuniy vakilining roziligi bilan foydalanishi mumkin.",
        "3.2. Ofertani qabul qilish orqali voyaga yetmagan Foydalanuvchi qonuniy vakili oferta va Maxfiylik siyosati bilan tanishib chiqqanini hamda uning shaxsga doir maʼlumotlarini qayta ishlashga rozilik berganini tasdiqlaydi (OʻzR «Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonunining 21-moddasi).",
        "3.3. 14 yoshga toʻlmagan Foydalanuvchi Xizmatdan faqat oʻz nomidan roʻyxatdan oʻtadigan va ofertani qabul qiladigan qonuniy vakili orqali foydalanishi mumkin.",
        "3.4. Operator qonuniy vakil roziligini tasdiqlashni soʻrashga va u olinguncha kirishni cheklashga haqli.",
      ],
    },
    {
      h: "4. Predmet va xizmatlar",
      p: [
        "4.1. Operator Foydalanuvchiga Xizmatdan foydalanish imkonini beradi: universitetlar katalogi, qabul yoʻl xaritasini tuzish, vazifalar rejasi, darsdan tashqari loyiha (nisha) tanlash, esse boʻyicha yordam, tadbirlar taqvimi, AI mentor va boshqa funksiyalar.",
        "4.2. Asosiy funksiyalar bepul taqdim etiladi. Pullik funksiyalar paydo boʻlsa, toʻlov vaqtida Xizmatda eʼlon qilingan tariflar boʻyicha toʻlanadi. Toʻlov tarifga rozilikni anglatadi.",
        "4.3. Xizmat «boricha» taqdim etiladi. Operator funksiyalarni oʻzgartirish, qoʻshish va oʻchirishga haqli.",
      ],
    },
    {
      h: "5. Xizmatning axborot xarakteri va AI mentor",
      p: [
        "5.1. Xizmat tavsiyalari, shu jumladan AI mentor javoblari axborot va taʼlim xarakteriga ega. Ular qabul kafolati, universitetlarning rasmiy pozitsiyasi, yuridik, moliyaviy yoki tibbiy maslahat emas.",
        "5.2. AI mentor javoblari avtomatik yaratiladi va xatolar yoki eskirgan maʼlumotlarni oʻz ichiga olishi mumkin. Talablar, muddatlar va oʻqish narxini Foydalanuvchi universitetlar va imtihon tashkilotchilarining rasmiy saytlarida tekshirishi shart.",
        "5.3. Qabul, universitet tanlash, hujjat topshirish va xarajatlar haqidagi qarorlarni Foydalanuvchi (voyaga yetmaganlar uchun qonuniy vakil ham) mustaqil qabul qiladi.",
        "5.4. AI mentor ishlashi uchun Operator uchinchi tomon AI provayderlaridan foydalanadi (Groq, Cerebras, OpenRouter, Cloudflare, Anthropic va boshqalar, roʻyxat Maxfiylik siyosatida). Javob tayyorlash uchun Foydalanuvchi xabarlari va profilning kerakli maʼlumotlari ularga uzatiladi. Provayderlar bilan shartnomalar tarafi Operator boʻlib, provayderlarni tanlash uchun Foydalanuvchi oldida javobgar. Operator provayderlarning limitlari yoki nosozliklari sababli AI funksiyalarining vaqtincha ishlamasligi uchun javobgar emas.",
        "5.5. Tadbirlar haqidagi maʼlumotlar ochiq manbalardan, jumladan ommaviy Telegram kanallari va tashkilotchilar saytlaridan yigʻiladi. Operator ushbu tadbirlarning tashkilotchisi emas va ularning oʻtkazilishi, oʻzgarishi yoki bekor qilinishi uchun javobgar emas.",
      ],
    },
    {
      h: "6. Foydalanuvchining huquq va majburiyatlari",
      p: [
        "6.1. Foydalanuvchi Xizmat funksiyalaridan foydalanish, yordam olish, oʻz profili va maʼlumotlarini oʻchirish, shaxsga doir maʼlumotlarni qayta ishlashga rozilikni qaytarib olish huquqiga ega.",
        "6.2. Foydalanuvchi quyidagilarga majbur: haqqoniy maʼlumotlarni koʻrsatish; akkauntga kirish huquqini uchinchi shaxslarga bermaslik; uchinchi shaxslar huquqlari yoki OʻzR qonunchiligini buzadigan materiallarni yuklamaslik; Xizmatni buzish, ortiqcha yuklash yoki nusxalashga urinmaslik; AI mentordan taqiqlangan kontent yaratish uchun foydalanmaslik.",
        "6.3. Foydalanuvchi toʻliq AI tomonidan yozilgan esseni topshirish universitetlarning akademik halollik qoidalarini buzishi mumkinligini tushunadi. Xizmat gʻoyalar, tuzilma va tahrirda yordam beradi, yakuniy matnni esa Foydalanuvchi oʻzi yozadi.",
      ],
    },
    {
      h: "7. Operatorning huquq va majburiyatlari",
      p: [
        "7.1. Operator Xizmat ishlashini oqilona doirada taʼminlash va shaxsga doir maʼlumotlarni Maxfiylik siyosatiga muvofiq himoya qilish majburiyatini oladi.",
        "7.2. Operator quyidagilarga haqli: oferta buzilganda Foydalanuvchining kirishini toʻxtatib turish yoki tugatish; texnik ishlarni oʻtkazish; ofertani 11-boʻlimda belgilangan tartibda oʻzgartirish.",
      ],
    },
    {
      h: "8. Intellektual mulk",
      p: [
        "8.1. Xizmatga boʻlgan barcha mutlaq huquqlar, jumladan dastur kodi, maʼlumotlar bazalari, dizayn, matnlar, metodikalar, tavsiya algoritmlari, «Getin» nomi, logotip va AI mentor personaji Operatorga tegishli va OʻzR qonunchiligi, shu jumladan «Mualliflik huquqi va turdosh huquqlar toʻgʻrisida»gi Qonun hamda «EHM uchun dasturlar va maʼlumotlar bazalarining huquqiy himoyasi toʻgʻrisida»gi Qonun bilan himoya qilinadi.",
        "8.2. Foydalanuvchiga oferta amal qilish muddatiga Xizmatdan uning maqsadiga koʻra foydalanish uchun oddiy (nomutlaq), boshqaga berilmaydigan, bepul litsenziya beriladi. Operatorning yozma ruxsatisiz Xizmatni nusxalash, dekompilyatsiya qilish, tarqatish, sotish, hosila mahsulotlar yaratish va Xizmat maʼlumotlarini (shu jumladan parsing orqali) olish taqiqlanadi.",
        "8.3. Foydalanuvchi kontentiga (esselar, matnlar, xabarlar) boʻlgan huquqlar Foydalanuvchida qoladi.",
        "8.4. Ofertani qabul qilish orqali Foydalanuvchi Operatorga butun dunyo hududida maʼlumotlarni saqlash muddatiga Foydalanuvchi kontentini Xizmat ishlashi uchun zarur hajmda (shu jumladan javob tayyorlash uchun AI provayderga uzatish) saqlash, qayta ishlash, takrorlash va tahlil qilish uchun bepul nomutlaq litsenziya beradi.",
        "8.5. Operator shaxssizlashtirilgan va umumlashtirilgan maʼlumotlardan (Foydalanuvchi shaxsini aniqlash imkonisiz) Xizmatni yaxshilash, tahlil va tadqiqotlar uchun foydalanishga haqli. Operator alohida yozma rozilik boʻlmasa, Foydalanuvchi kontentini chop etmaydi va reklamada ishlatmaydi.",
        "8.6. Xizmatni yaxshilash boʻyicha fikr va takliflardan Operator haq toʻlamasdan foydalanishga haqli.",
      ],
    },
    {
      h: "9. Javobgarlik",
      p: [
        "9.1. Operator qabul natijalari, qabul komissiyalarining qarorlari, universitet talablarining oʻzgarishi, shuningdek Xizmat yoki AI mentor tavsiyalaridan foydalanish natijasida yetgan zarar uchun javobgar emas.",
        "9.2. Operator Xizmatdagi havolalar olib boradigan uchinchi tomon saytlari va Telegram kanallarining mazmuni uchun javobgar emas.",
        "9.3. Agar Operatorning javobgarligini qonunga koʻra istisno qilib boʻlmasa, u Foydalanuvchi oxirgi 3 oyda pullik funksiyalar uchun haqiqatda toʻlagan summa bilan cheklanadi. Bu cheklov isteʼmolchilar huquqlarini himoya qilish toʻgʻrisidagi qonunchilik taqiqlagan hollarda qoʻllanilmaydi.",
        "9.4. Tomonlar yengib boʻlmaydigan kuch holatlari tufayli majburiyatlarni bajarmaganlik uchun javobgarlikdan ozod qilinadi.",
      ],
    },
    {
      h: "10. Amal qilish muddati va tugatish",
      p: [
        "10.1. Oferta aksept qilingan paytdan boshlab Foydalanuvchi profilni oʻchirgunga yoki Operator kirishni tugatgunga qadar amal qiladi.",
        "10.2. Foydalanuvchi istalgan vaqtda sozlamalarda profilni oʻchirishi yoki Operatorga yozishi mumkin. Maʼlumotlar Maxfiylik siyosatida koʻrsatilgan muddatlarda oʻchiriladi.",
      ],
    },
    {
      h: "11. Ofertani oʻzgartirish",
      p: [
        "11.1. Operator ofertani oʻzgartirishga haqli. Agar unda boshqacha koʻrsatilmagan boʻlsa, yangi tahrir Xizmatda eʼlon qilinganidan 10 kun oʻtib kuchga kiradi. Muhim oʻzgarishlar haqida Operator Xizmatda yoki elektron pochta orqali xabar beradi.",
        "11.2. Oʻzgarishlar kuchga kirgandan keyin Xizmatdan foydalanishni davom ettirish ularni qabul qilishni anglatadi.",
      ],
    },
    {
      h: "12. Qoʻllaniladigan huquq va nizolar",
      p: [
        "12.1. Ofertaga Oʻzbekiston Respublikasi qonunchiligi qoʻllaniladi.",
        `12.2. Nizolar muzokaralar yoʻli bilan hal qilinadi. Daʼvo ${VIA} yuboriladi, javob muddati: 15 ish kuni. Agar nizo hal qilinmasa, isteʼmolchilar huquqlarini himoya qilish toʻgʻrisidagi qonunchilikda boshqacha nazarda tutilmagan boʻlsa, u Operator joylashgan yerdagi sud tomonidan koʻrib chiqiladi.`,
      ],
    },
    {
      h: "13. Aloqa maʼlumotlari va xabarlar",
      p: [
        "13.1. Operator Foydalanuvchi koʻrsatgan aloqa maʼlumotlarini yigʻishga va saqlashga haqli: elektron pochta manzili, telefon raqami, Telegram, voyaga yetmaganlar uchun esa qonuniy vakilning aloqa maʼlumotlari ham.",
        "13.2. Operator bu maʼlumotlardan xizmat xabarlarini (kirish, eslatmalar, Xizmatdagi oʻzgarishlar) hamda oʻqish va qabulga oid foydali takliflarni, shu jumladan hamkorlar, masalan repetitorlar, kurslar va oʻquv markazlarining takliflarini yuborish uchun foydalanadi.",
        "13.3. Takliflarni Operatorning oʻzi yuboradi. Aloqa maʼlumotlari hamkorlarga faqat Foydalanuvchining alohida roziligi bilan beriladi. Voyaga yetmaganlarga takliflar yuborish va ularning aloqa maʼlumotlarini berish uchun qonuniy vakilning roziligi talab qilinadi.",
        `13.4. Takliflardan istalgan vaqtda ${VIA} yozib voz kechish mumkin. Voz kechish Xizmatdan foydalanishga taʼsir qilmaydi.`,
      ],
    },
    {
      h: "14. Operator rekvizitlari",
      p: operatorSection(
        { name: "Nomi", tin: "STIR", address: "Manzil", email: "E-mail", phone: "Telefon" },
        (f) => `Operatorning hali eʼlon qilinmagan rekvizitlari: ${f}. Ular shu boʻlimda paydo boʻladi.`,
        `Operator bilan ${VIA} bogʻlanish mumkin. Javob olish uchun shaklda Telegram yoki e-mail qoldir.`,
      ),
    },
  ],
};

const privacy: LegalDoc = {
  slug: "privacy",
  title: "Maxfiylik siyosati",
  short: "Maxfiylik",
  lead: "Qanday maʼlumotlarni yigʻamiz, nima uchun, qayerda saqlaymiz va ularni qanday boshqarishing mumkin.",
  sections: [
    {
      h: "1. Maʼlumotlarni kim qayta ishlaydi",
      p: [
        `1.1. Shaxsga doir maʼlumotlarning mulkdori va operatori ${NAME} ${operatorDetails({ tin: "STIR", address: "manzil" }, NONE)}, keyingi oʻrinlarda «Operator».`,
        "1.2. Siyosat Oʻzbekiston Respublikasining 2019-yil 2-iyuldagi OʻRQ-547-son «Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonuniga muvofiq ishlab chiqilgan va Operator Getin Xizmati orqali oladigan barcha maʼlumotlarga nisbatan qoʻllaniladi.",
        `1.3. Maʼlumotlarga oid barcha savollar boʻyicha ${VIA} yoz.`,
      ],
    },
    {
      h: "2. Qanday maʼlumotlarni yigʻamiz",
      p: [[
        "Profil maʼlumotlari: ism, mamlakat, sinf, maktabni bitirish yili, oʻquv dasturi, oʻrtacha baho, imtihon natijalari (SAT, ACT, IELTS, TOEFL, Duolingo va boshqalar), faoliyat va yutuqlar, tanlangan universitetlar va maqsadlar.",
        "Akkaunt maʼlumotlari: elektron pochta manzili va parol (faqat xesh koʻrinishida saqlanadi). Google orqali kirganda: ism, elektron pochta manzili va Google akkaunt identifikatori; Google parolini biz olmaymiz.",
        "Kontent: esselar, qoralamalar, qaydlar, AI mentorga xabarlar va uning javoblari, vazifalar va natijalar.",
        "Aloqa maʼlumotlari (agar koʻrsatsang): elektron pochta manzili, telefon raqami, Telegram, qonuniy vakil maʼlumotlari.",
        "Xizmat haqidagi fikrlar: matn, baho, fikr yuborilgan sahifa, interfeys tili va qoldirgan boʻlsang, aloqa maʼlumoting.",
        "Texnik maʼlumotlar: IP-manzil, qurilma va brauzer turi, til, harakatlar sanasi va vaqti, brauzerning lokal xotirasi (localStorage) va cookie fayllari maʼlumotlari; bildirishnomalarni yoqsang, qurilmangning obuna manzili.",
        "Tashriflar: akkauntga kirgan holda Xizmatning qaysi boʻlimlarini, necha marta va qachon ochganing. Akkauntsiz faqat tashriflarning umumiy sonini hisoblaymiz va ularni sen bilan bogʻlamaymiz.",
      ],
        "Biz biometrik, genetik maʼlumotlar, salomatlik, din haqidagi maʼlumotlar va boshqa maxsus toifadagi maʼlumotlarni yigʻmaymiz. Iltimos, ularni Xizmatga, jumladan AI mentorga xabarlarda kiritma.",
      ],
    },
    {
      h: "3. Maʼlumotlarni nima uchun qayta ishlaymiz",
      p: [[
        "profilni universitet talablari bilan solishtirish va shaxsiy yoʻl xaritasini tuzish uchun;",
        "AI mentor profilingni hisobga olib javob berishi va oldingi suhbatlar kontekstini eslab qolishi uchun;",
        "vazifalar, loyihalar, tadbirlar va eslatmalarni tanlash uchun;",
        "sen bilan bogʻlanish uchun: xizmat xabarlari, fikrlaringga javoblar hamda oʻqish va qabulga oid foydali takliflar, shu jumladan hamkorlar, masalan repetitorlar, kurslar va oʻquv markazlarining takliflari;",
        "xavfsizlikni taʼminlash, suiisteʼmollarning oldini olish va xatolarni tuzatish uchun;",
        "oʻquvchilar qaysi boʻlimlardan foydalanishini koʻrish va Xizmatni yaxshilash uchun. Akkauntlar boʻyicha tashriflarni faqat Operator koʻradi, ularni reklama beruvchilar va hamkorlarga bermaymiz;",
        "OʻzR qonunchiligi talablarini bajarish uchun.",
      ]],
    },
    {
      h: "4. Qayta ishlash asoslari",
      p: [
        "4.1. Biz maʼlumotlarni roʻyxatdan oʻtishda yoki profilni toʻldirishda beradigan roziliging asosida («Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonunning 21-moddasi), shuningdek ofertani va qonun talablarini bajarish uchun qayta ishlaymiz.",
        "4.2. Voyaga yetmaganlarning maʼlumotlari qonuniy vakil roziligi bilan qayta ishlanadi. Agar bolaning maʼlumotlarini bunday roziliksiz olganimizni bilsak, ularni oʻchirib tashlaymiz.",
      ],
    },
    {
      h: "5. Maʼlumotlar qayerda saqlanadi",
      p: [
        "5.1. Maʼlumotlarning bir qismi faqat brauzeringda (localStorage) saqlanadi va akkauntga kirmaguningcha bizga uzatilmaydi. Ularni sozlamalarda yoki brauzer maʼlumotlarini tozalab oʻchirishing mumkin.",
        "5.2. Akkaunt maʼlumotlari Operator yoki uning xosting provayderlari serverlarida saqlanadi. Biz «Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonunning 27¹-moddasida nazarda tutilgan ayrim toifadagi maʼlumotlarni Oʻzbekiston Respublikasi hududida saqlash talablariga rioya qilamiz va zarur hollarda maʼlumotlar bazalarini Shaxsga doir maʼlumotlar bazalari davlat reyestrida roʻyxatdan oʻtkazamiz.",
      ],
    },
    {
      h: "6. Uchinchi shaxslarga va chet elga uzatish",
      p: [
        "6.1. Biz shaxsga doir maʼlumotlarni sotmaymiz. Foydali takliflarni, shu jumladan hamkorlarning takliflarini oʻzimiz yuboramiz, aloqa maʼlumotlaringni esa hamkorlarga (masalan, repetitorlarga) faqat sening alohida roziliging bilan beramiz.",
        "6.2. Alohida roziliksiz biz maʼlumotlarni faqat Xizmat ularsiz ishlamaydigan pudratchilarga, shartnoma asosida va eng kam zarur hajmda uzatamiz:",
        [
          "AI mentor javoblari va boshqa AI funksiyalari uchun sunʼiy intellekt texnologiyalari provayderlariga: Groq, Inc. (AQSH); ulanganda Cerebras Systems, Inc. (AQSH), OpenRouter, Inc. (AQSH, soʻrovni tanlangan modelning ishlab chiquvchisiga uzatadi), Cloudflare, Inc. (AQSH) va Anthropic PBC (AQSH). Xabar matni, suhbat tarixi va javob uchun kerakli profil maʼlumotlari (sinf, ballar, imtihonlar, faoliyat, maqsadlar, tanlangan universitetlar) uzatiladi. Ism, kontaktlar va ota-onalar maʼlumotlarini javob uchun kerak boʻlmasa, uzatmaslikka harakat qilamiz;",
          "maʼlumotlarni saqlash va sayt ishlashi uchun xosting va bulut provayderlariga;",
          "bildirishnomalarni yoqsang, bildirishnoma yuborish xizmatlariga.",
        ],
        "6.3. Maʼlumotlarni Oʻzbekiston Respublikasidan tashqaridagi provayderlarga uzatish transchegaraviy uzatish hisoblanadi (Qonunning 15-moddasi). Rozilik berish orqali sen bunday uzatishga rozi boʻlasan. Har bir provayder maʼlumotlarni oʻz shartlari va maxfiylik siyosati asosida qayta ishlaydi. Biz soʻrovlar modellarni oʻqitish uchun ishlatilmaydigan provayder va sozlamalarni tanlaymiz (masalan, Groq oʻz shartlariga koʻra mijozlar maʼlumotlarida modellarni oʻqitmaydi). Agar ishlatilayotgan model soʻrovlarni provayder tomonidan saqlash yoki ishlatishga yoʻl qoʻysa, buni Xizmatda koʻrsatamiz.",
        "6.4. AI provayderlari bilan shartnomalarni Foydalanuvchi emas, Operator (voyaga yetgan shaxs) tuzadi. Voyaga yetmagan Foydalanuvchilar tomonidan AIdan foydalanish qonunchilik va provayderlar shartlariga mos boʻlishi uchun Operator javobgar: qayta ishlash faqat qonuniy vakil roziligi bilan amalga oshiriladi, AI mentor esa taʼlim va qabul mavzulariga sozlangan.",
        "6.5. AI mentorga parollar, hujjat raqamlari, salomatlik haqidagi maʼlumotlar va boshqa nozik maʼlumotlarni yuborma.",
        "6.6. Biz maʼlumotlarni davlat organlariga faqat qonunda bevosita nazarda tutilgan hollarda oshkor qilamiz.",
      ],
    },
    {
      h: "7. Saqlash muddatlari",
      p: [
        "7.1. Maʼlumotlar akkaunting mavjud ekan yoki rozilik amal qilar ekan saqlanadi.",
        "7.2. Akkaunt oʻchirilgandan yoki rozilik qaytarib olingandan keyin qonun uzoqroq saqlashni talab qiladigan maʼlumotlardan tashqari, biz maʼlumotlarni 30 kun ichida oʻchiramiz yoki shaxssizlashtiramiz.",
        "7.3. Zaxira nusxalar 90 kun ichida qayta yoziladi.",
      ],
    },
    {
      h: "8. Sening huquqlaring",
      p: [
        "«Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonunning 30-moddasiga muvofiq sen (voyaga yetmaganlar uchun qonuniy vakil ham) quyidagi huquqlarga egasan:",
        [
          "maʼlumotlaring qayta ishlanayotganini bilish va ularni qayta ishlash haqida maʼlumot olish;",
          "notoʻgʻri yoki eskirgan maʼlumotlarni tuzatishni talab qilish;",
          "maʼlumotlarni oʻchirish yoki qayta ishlashni toʻxtatib turishni talab qilish;",
          "qayta ishlashga rozilikni istalgan vaqtda qaytarib olish;",
          "Xizmatdan foydalanishni saqlagan holda foydali takliflar va hamkorlar takliflaridan istalgan vaqtda voz kechish;",
          "oʻz maʼlumotlaringning nusxasini olish (eksport sozlamalarda mavjud);",
          "Operator harakatlari ustidan shaxsga doir maʼlumotlarni himoya qilish boʻyicha vakolatli davlat organiga yoki sudga shikoyat qilish.",
        ],
        `Soʻrovlarni ${VIA} yubor. Biz qonunda belgilangan muddatlarda, lekin 10 kundan kechiktirmay javob beramiz.`,
      ],
    },
    {
      h: "9. Maʼlumotlarni himoya qilish",
      p: [
        "Biz uzatishda shifrlash (HTTPS), xodimlarning kirish huquqlarini chegaralash, harakatlarni jurnalga yozish va muntazam zaxira nusxalashdan foydalanamiz. Agar senga taalluqli maʼlumotlar sizib chiqsa, bu haqda senga va qonun talab qilsa, vakolatli organga xabar beramiz.",
      ],
    },
    {
      h: "10. Cookie va lokal xotira",
      p: [
        "Profiling, tiling va sozlamalaringni saqlash hamda akkauntda qolishing uchun localStorage va cookie fayllaridan foydalanamiz. Bir mehmon bir kunda ikki marta hisoblanmasligi uchun brauzerda oxirgi tashrif sanasi ham saqlanadi. Reklama trekerlaridan foydalanmaymiz. Bu maʼlumotlarni brauzer sozlamalarida oʻchirishing mumkin, lekin unda brauzerda saqlangan natijalar yoʻqoladi.",
      ],
    },
    {
      h: "11. Siyosatdagi oʻzgarishlar",
      p: [
        "Biz siyosatni yangilashimiz mumkin. Amaldagi tahrir doim shu sahifada mavjud, tahrir sanasi yuqorida koʻrsatilgan. Muhim oʻzgarishlar haqida Xizmatda ogohlantiramiz.",
      ],
    },
  ],
};

const consent: LegalDoc = {
  slug: "consent",
  title: "Shaxsga doir maʼlumotlarni qayta ishlashga rozilik",
  short: "Maʼlumotlarga rozilik",
  lead: "Profilni toʻldirishda belgi qoʻyish orqali sen (yoki ota-onang) beradigan rozilik matni.",
  sections: [
    {
      h: "Shaxsga doir maʼlumotlar subyektining roziligi",
      p: [
        `Men, Getin xizmati foydalanuvchisi, Oʻzbekiston Respublikasining «Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonuniga muvofiq erkin, oʻz xohishim bilan va oʻz manfaatimda ${NAME}ga ${operatorDetails({ tin: "STIR", address: "manzil" }, NONE)} shaxsga doir maʼlumotlarimni quyidagi shartlarda qayta ishlashga rozilik beraman.`,
      ],
    },
    {
      h: "1. Maʼlumotlar roʻyxati",
      p: [
        "Ism; mamlakat; sinf va maktabni bitirish yili; oʻquv dasturi; oʻrtacha baho; imtihon natijalari; faoliyat va yutuqlar; tanlangan universitetlar va maqsadlar; esselar, qaydlar va AI mentor bilan yozishmalar; Xizmat haqidagi fikrlar; elektron pochta manzili, telefon raqami va Telegram (agar koʻrsatilgan boʻlsa); texnik maʼlumotlar (IP-manzil, qurilma va brauzer haqidagi maʼlumotlar, cookie, localStorage); Xizmatning ochilgan boʻlimlari va tashriflar vaqti.",
      ],
    },
    {
      h: "2. Maqsadlar",
      p: [
        "Xizmat funksiyalarini taqdim etish: qabul yoʻl xaritasini tuzish, shaxsiy tavsiyalar, kontekstni saqlagan holda AI mentor ishi, eslatmalar; xizmat xabarlari hamda oʻqish va qabulga oid foydali takliflarni, shu jumladan hamkorlar (masalan, repetitorlar va oʻquv markazlari) takliflarini yuborish; tashriflar statistikasi asosida Xizmatni yaxshilash; qonunchilik talablarini bajarish.",
      ],
    },
    {
      h: "3. Maʼlumotlar bilan harakatlar",
      p: [
        "Avtomatlashtirish vositalaridan (jumladan sunʼiy intellekt texnologiyalaridan) foydalangan holda ham, ulardan foydalanmasdan ham yigʻish, tizimlashtirish, toʻplash, saqlash, aniqlashtirish (yangilash, oʻzgartirish), foydalanish, shaxssizlashtirish, bloklash, oʻchirish va yoʻq qilish, Operator pudratchilariga uzatish. Aloqa maʼlumotlarim hamkorlarga faqat mening alohida roziligim bilan beriladi.",
      ],
    },
    {
      h: "4. Transchegaraviy uzatish",
      p: [
        "Maʼlumotlarimni faqat Xizmat ishlashi uchun Oʻzbekiston Respublikasidan tashqariga Maxfiylik siyosatida koʻrsatilgan sunʼiy intellekt texnologiyalari provayderlariga (Groq, Inc., Cerebras Systems, Inc., OpenRouter, Inc., Cloudflare, Inc., Anthropic PBC, AQSH) va bulut infratuzilmasiga uzatishga roziman.",
      ],
    },
    {
      h: "5. Ommaviy oshkor qilish",
      p: ["Men maʼlumotlarimni ommaviy tarqatishga rozilik bermayman. Operator alohida roziliksiz maʼlumotlarimni chop etmaydi."],
    },
    {
      h: "6. Rozilik muddati va uni qaytarib olish",
      p: [
        `Rozilik akkauntim oʻchirilgunga yoki u qaytarib olingunga qadar amal qiladi. Men istalgan vaqtda sozlamalarda maʼlumotlarni oʻchirib yoki ${VIA} yozib, rozilikni qaytarib olishim mumkin. Faqat takliflardan voz kechishim ham mumkin. Qaytarib olish undan oldin amalga oshirilgan qayta ishlashning qonuniyligiga taʼsir qilmaydi.`,
      ],
    },
    {
      h: "7. Qonuniy vakilning roziligi (agar foydalanuvchi 18 yoshga toʻlmagan boʻlsa)",
      p: [
        "Men, voyaga yetmagan foydalanuvchining ota-onasi (qonuniy vakili), Ommaviy oferta va Maxfiylik siyosati bilan tanishib chiqqanimni tasdiqlayman va «Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonunning 21-moddasiga muvofiq farzandimning shaxsga doir maʼlumotlarini yuqorida bayon qilingan shartlarda qayta ishlashga rozilik beraman.",
      ],
    },
  ],
};

export const LEGAL_DOCS_UZ = { offer, privacy, consent } as const;
