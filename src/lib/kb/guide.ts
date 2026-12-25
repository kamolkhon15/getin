import type { Locale } from "../types";
import type { KbCard } from "./search";

/**
 * Rules by country and by step of the application, for students with an Uzbek school certificate.
 * Each was read on the page in `sources` in December 2026. Change a fact only together with its source.
 */
type L3 = Record<Locale, string>;
interface Guide { id: string; topic: string; title: L3; text: L3; tags: string[]; sources: { title: string; url: string }[] }

const GUIDE: Guide[] = [
  // ---------- visas and proof of money ----------
  {
    id: "visa-uk-money", topic: "visa",
    title: { ru: "Виза в Британию: сколько денег показать", en: "UK student visa: how much money to show", uz: "Britaniya vizasi: qancha pul koʻrsatish kerak" },
    text: {
      ru: "Нужны оплата первого года учёбы плюс жизнь: £1 570 в месяц в Лондоне или £1 203 вне Лондона, максимум за 9 месяцев (£14 130 или £10 827). Деньги должны лежать на счёте не меньше 28 дней подряд, и этот срок должен закончиться не раньше чем за 31 день до подачи. Частая причина отказа: сумма хоть на день опустилась ниже нужной. Перевод от родственника за неделю до подачи не подойдёт.",
      en: "You need the first year's tuition plus living costs: £1,570 a month in London or £1,203 outside it, for up to 9 months (£14,130 or £10,827). The money must sit in the account for at least 28 days in a row, ending within 31 days of your application. If the balance dips below the sum for even one day, the 28 days don't count. A transfer from a relative a week before applying won't work.",
      uz: "Birinchi yil oʻqish puli va yashash xarajati kerak: Londonda oyiga £1 570, boshqa shaharlarda £1 203, koʻpi bilan 9 oy uchun (£14 130 yoki £10 827). Pul hisobda ketma-ket kamida 28 kun turishi va bu muddat ariza berishdan koʻpi bilan 31 kun oldin tugashi kerak. Summa bir kunga ham kamaysa, 28 kun hisoblanmaydi. Topshirishdan bir hafta oldin qarindoshdan oʻtkazma olish yordam bermaydi.",
    },
    tags: ["виза", "британия", "англия", "visa", "uk visa", "деньги на счёте", "28 дней", "bank statement", "proof of funds", "viza", "london"],
    sources: [{ title: "GOV.UK: Student visa money", url: "https://www.gov.uk/student-visa/money" }],
  },
  {
    id: "visa-germany-money", topic: "visa",
    title: { ru: "Виза в Германию: блокированный счёт и сроки в Ташкенте", en: "German student visa: blocked account and timing in Tashkent", uz: "Germaniya vizasi: bloklangan hisob va Toshkentdagi muddatlar" },
    text: {
      ru: "Учёба в большинстве государственных вузов бесплатна, а деньги на жизнь надо показать заранее. Ориентир МИД Германии: 11 904 € на год, снимать можно 992 € в месяц. Вместо счёта подойдут государственная стипендия или Verpflichtungserklärung (обязательство человека, который живёт в Германии). В памятке посольства в Ташкенте встречается старая сумма 10 332 €: бери новую и уточни перед подачей. Виза обычно занимает 6–8 недель и дольше, запись только онлайн, поэтому записывайся сразу, а документы собирай параллельно.",
      en: "Most public universities charge no tuition, but you must show living money up front. The German foreign office figure is €11,904 for the year, with €992 a month available to withdraw. Instead of the account you can use a public scholarship or a Verpflichtungserklärung (a formal pledge by someone living in Germany). A leaflet of the Tashkent embassy still shows the old €10,332: plan for the new sum and confirm before applying. The visa usually takes 6–8 weeks or more and appointments are online only, so book early and collect papers meanwhile.",
      uz: "Koʻpchilik davlat universitetlarida oʻqish bepul, lekin yashash pulini oldindan koʻrsatish kerak. Germaniya TIV koʻrsatkichi: yiliga 11 904 €, oyiga 992 € yechib olish mumkin. Hisob oʻrniga davlat stipendiyasi yoki Verpflichtungserklärung (Germaniyada yashovchi odamning rasmiy kafolati) ham boʻladi. Toshkentdagi elchixona varaqasida eski 10 332 € uchraydi: yangi summani ol va topshirishdan oldin aniqlashtir. Viza odatda 6–8 hafta yoki undan koʻp vaqt oladi, navbat faqat onlayn, shuning uchun erta yozil.",
    },
    tags: ["германия", "виза", "germany visa", "sperrkonto", "blocked account", "блокированный счёт", "посольство", "viza", "germaniya", "бесплатно", "free", "money", "tekin", "деньги"],
    sources: [{ title: "Auswärtiges Amt: Sperrkonto", url: "https://www.auswaertiges-amt.de/en/sperrkonto/388600" }, { title: "Посольство Германии в Ташкенте", url: "https://taschkent.diplo.de/resource/blob/2122768/e65c24fa93a4abd5ac5b128fe0f7f9ca/nationales-visum-studium-data.pdf" }],
  },
  {
    id: "visa-canada-money", topic: "visa",
    title: { ru: "Виза в Канаду: сумма выросла с 1 сентября 2026", en: "Canada study permit: the sum went up on 1 September 2026", uz: "Kanada oʻquv ruxsati: summa 2026-yil 1-sentyabrdan oshdi" },
    text: {
      ru: "На одного студента надо показать 23 448 канадских долларов на жизнь, и сверх этого оплату учёбы и дорогу. Старые статьи с меньшей суммой уже неверны. У Квебека (McGill, Concordia, Montréal) свои правила и своя сумма: смотри их отдельно.",
      en: "A single student must show CAD 23,448 for living costs, on top of tuition and travel. Older articles with a lower sum are out of date. Quebec (McGill, Concordia, Montréal) has its own rules and its own sum, so check those separately.",
      uz: "Bitta talaba yashash uchun 23 448 Kanada dollarini koʻrsatishi kerak, oʻqish puli va yoʻl xarajati bunga kirmaydi. Kamroq summa yozilgan eski maqolalar endi notoʻgʻri. Kvebekda (McGill, Concordia, Montréal) alohida qoida va summa bor.",
    },
    tags: ["канада", "виза", "canada", "canadian visa", "study permit", "proof of funds", "деньги на счёте", "квебек", "kanada", "viza"],
    sources: [{ title: "CIC News: proof of funds 2026", url: "https://www.cicnews.com/2026/08/canada-hikes-funds-needed-by-study-permit-applicants-0879805.html" }],
  },
  {
    id: "visa-italy-docs", topic: "visa",
    title: { ru: "Виза в Италию из Ташкента: документы, на которых теряют время", en: "Italian study visa from Tashkent: the papers that cost time", uz: "Toshkentdan Italiya vizasi: vaqt oladigan hujjatlar" },
    text: {
      ru: "Порядок такой: заявка на universitaly.it, одобрение вуза, потом виза. Аттестат нужен с апостилем, перевод только у переводчиков из списка посольства, плюс Declaration of Value или сертификат CIMEA, если вуз его принимает. Выписки со счёта за 3 месяца с живой печатью банка, не старше 10 рабочих дней. Если тебе нет 18, в посольство должны прийти оба родителя. Рассмотрение до 90 дней, и паспорт всё это время у них.",
      en: "The order is: application on universitaly.it, the university's approval, then the visa. The certificate needs an apostille, a translation by one of the embassy's listed translators, and a Declaration of Value or a CIMEA certificate if the university accepts it. Bank statements cover 3 months, carry a wet stamp and are no older than 10 working days. If you are under 18, both parents must come to the embassy. It can take up to 90 days, and they keep the passport meanwhile.",
      uz: "Tartib shunday: universitaly.it dagi ariza, universitet tasdigʻi, keyin viza. Attestat apostilli boʻlishi, tarjima elchixona roʻyxatidagi tarjimondan olinishi, yana Declaration of Value yoki (universitet qabul qilsa) CIMEA sertifikati kerak. Bank koʻchirmasi 3 oylik, muhrli va 10 ish kunidan eski boʻlmasin. 18 yoshga toʻlmagan boʻlsang, elchixonaga ikkala ota-ona keladi. Koʻrib chiqish 90 kungacha, pasport shu vaqt ularda turadi.",
    },
    tags: ["италия", "виза", "italy", "universitaly", "cimea", "declaration of value", "апостиль", "italiya", "viza", "документы"],
    sources: [{ title: "Посольство Италии в Ташкенте: Study enrolment", url: "https://ambtashkent.esteri.it/wp-content/uploads/2026/05/6.-Study-enrolment-and-foundation-years-ENGLISH-rev.pdf" }],
  },
  {
    id: "australia-visa-fee", topic: "visa",
    title: { ru: "Австралия: одна визовая анкета стоит 2 500 австралийских долларов", en: "Australia: the visa application alone costs AUD 2,500", uz: "Avstraliya: birgina viza arizasi 2 500 avstraliya dollari" },
    text: {
      ru: "С 1 июля 2026 сбор за студенческую визу вырос с 2 000 до 2 500 AUD. Считай его в бюджет до подачи в вуз. Узбекский аттестат в Австралии часто ведёт через foundation, поэтому сначала спроси приёмную, берут ли тебя сразу на первый курс.",
      en: "Since 1 July 2026 the student visa charge is AUD 2,500, up from 2,000. Put it in the budget before you apply. With an Uzbek certificate the route often goes through a foundation year, so first ask admissions whether they take you straight into year one.",
      uz: "2026-yil 1-iyuldan talaba vizasi yigʻimi 2 000 dan 2 500 AUD ga oshdi. Buni universitetga topshirishdan oldin byudjetga qoʻsh. Oʻzbek attestati bilan yoʻl koʻpincha foundation orqali oʻtadi, shuning uchun avval qabul boʻlimidan birinchi kursga toʻgʻridan-toʻgʻri olishadimi, deb soʻra.",
    },
    tags: ["австралия", "australia", "виза", "visa fee", "melbourne", "sydney", "anu", "avstraliya", "viza"],
    sources: [{ title: "Study Australia: visa charge", url: "https://www.studyaustralia.gov.au/en/Agent-Hub/agent-news-index/student-visa-application-charge-increase" }],
  },
  {
    id: "visa-us-interview", topic: "visa",
    title: { ru: "Собеседование на визу США: что решает за две минуты", en: "The US visa interview: what decides it in two minutes", uz: "AQSH vizasi suhbati: ikki daqiqada nima hal qiladi" },
    text: {
      ru: "По закону ты «будущий иммигрант», пока не показал обратное: заранее реши, как расскажешь о связи с домом (семья, план работы, проект). Отвечай сам, коротко, на английском: почему этот вуз, эта специальность, кто платит. Не заучивай речь. Цифры в финансовых документах должны совпадать с I-20. Укажи все соцсети за 5 лет. При отказе вежливо попроси назвать причину письменно и не спорь.",
      en: "By law you count as an intending immigrant until you show otherwise, so decide in advance how you'll describe your ties to home (family, career plan, project). Answer yourself, briefly and in English: why this university, this major, and who pays. Don't recite a speech. The numbers in your financial papers must match the I-20. List every social account of the last 5 years. If refused, politely ask for the reason in writing and don't argue.",
      uz: "Qonunga koʻra aksini koʻrsatmaguningcha «boʻlajak immigrant» hisoblanasan, shuning uchun uy bilan bogʻliqligingni (oila, ish rejasi, loyiha) qanday aytishni oldindan hal qil. Oʻzing, qisqa va inglizcha javob ber: nega shu universitet, shu yoʻnalish, kim toʻlaydi. Nutqni yodlama. Moliyaviy hujjatlardagi raqamlar I-20 bilan bir xil boʻlsin. Oxirgi 5 yildagi barcha ijtimoiy tarmoqlarni yoz. Rad etishsa, sababini yozma soʻra va bahslashma.",
    },
    tags: ["виза", "сша", "собеседование", "visa interview", "214b", "i-20", "f-1", "посольство", "отказ в визе", "viza", "suhbat", "elchixona"],
    sources: [{ title: "NAFSA: 10 points for a student visa", url: "https://www.nafsa.org/professional-resources/browse-by-interest/10-points-remember-when-applying-student-visa" }],
  },
  {
    id: "visa-us-2026", topic: "visa",
    title: { ru: "Виза США в 2026: новый сбор $250 и что не вступило в силу", en: "US visa in 2026: the new $250 fee, and the rule that never took effect", uz: "AQSH vizasi 2026: yangi $250 yigʻim va kuchga kirmagan qoida" },
    text: {
      ru: "Visa Integrity Fee $250 платят после одобрения визы; консульства вводят её постепенно, заложи её в бюджет. Правило «виза максимум на 4 года» суд отменил 16 ноября 2026: студентов F-1 по-прежнему впускают на весь срок учёбы, но власти думают о новых шагах. В списке ограничений на въезд от декабря 2025 Узбекистана нет. Всё это меняется быстро: перед подачей проверь сайт посольства.",
      en: "The $250 Visa Integrity Fee is paid after the visa is approved; consulates are phasing it in, so budget for it. The “4 years maximum” rule was struck down by a court on 16 November 2026: F-1 students are still admitted for the whole length of study, though the government is weighing next steps. Uzbekistan isn't on the December 2025 list of entry restrictions. This changes fast, so check the embassy site before applying.",
      uz: "Visa Integrity Fee ($250) viza tasdiqlangach toʻlanadi; konsulliklar uni bosqichma-bosqich joriy qilmoqda, byudjetga qoʻsh. «Viza koʻpi bilan 4 yil» qoidasini sud 2026-yil 16-noyabrda bekor qildi: F-1 talabalari hamon butun oʻqish muddatiga kiritiladi, lekin hukumat keyingi qadamlarni oʻylamoqda. 2025-yil dekabrdagi kirish cheklovlari roʻyxatida Oʻzbekiston yoʻq. Bular tez oʻzgaradi, topshirishdan oldin elchixona saytini tekshir.",
    },
    tags: ["виза", "сша", "visa integrity fee", "250", "f-1", "запрет на въезд", "travel ban", "duration of status", "4 года", "viza", "aqsh"],
    sources: [{ title: "Boston University: Visa Integrity Fee", url: "https://www.bu.edu/isso/2026/05/19/visa-integrity-fee/" }, { title: "Presidents' Alliance v. DHS (обзор)", url: "https://makilawfirm.com/immigration-updates/duration-of-status-rule-presidents-alliance-v-dhs/" }],
  },
  // ---------- scholarships ----------
  {
    id: "elyurt-round", topic: "aid",
    title: { ru: "El-Yurt Umidi: как прошёл последний конкурс на бакалавриат", en: "El-Yurt Umidi: how the last bachelor's round worked", uz: "El-Yurt Umidi: bakalavriat boʻyicha oxirgi tanlov qanday oʻtdi" },
    text: {
      ru: "Второй конкурс 2026 года принимал заявки 1–15 ноября: 101 место на бакалавриат из 290. Возраст до 30 лет, IELTS от 6. Нужны письмо о зачислении от зарубежного вуза, аттестат, сертификат и мотивационное эссе. Значит, сначала поступаешь, потом подаёшься на стипендию. Покрывают учёбу, жильё, визу, страховку и одну поездку в год. Даты следующего конкурса смотри на el-yurt.uz: окно длится всего две недели.",
      en: "The second round of 2026 took applications on 1–15 November, with 101 of 290 places for bachelor's students. Age up to 30, IELTS from 6. You need an acceptance letter from a foreign university, your certificate, the language score and a motivation essay. So you get admitted first and apply for the scholarship second. It covers tuition, housing, visa, insurance and one trip a year. Watch el-yurt.uz for the next dates: the window is only two weeks long.",
      uz: "2026-yilgi ikkinchi tanlov 1–15-noyabrda ariza qabul qildi: 290 oʻrindan 101 tasi bakalavriatga. Yosh 30 gacha, IELTS 6 dan. Xorijiy universitetning qabul xati, attestat, til sertifikati va motivatsion esse kerak. Demak, avval universitetga kirasan, keyin stipendiyaga topshirasan. Oʻqish, turar joy, viza, sugʻurta va yiliga bir safar qoplanadi. Keyingi sanalarni el-yurt.uz da kuzat: oyna atigi ikki hafta ochiq.",
    },
    tags: ["el-yurt umidi", "эль юрт умиди", "elyurt", "государственная стипендия", "конкурс", "tanlov", "davlat stipendiyasi", "ariza muddati"],
    sources: [{ title: "Spot.uz: El-yurt umidi tanlovi", url: "https://www.spot.uz/oz/2026/10/29/el-yurt-umidi/" }],
  },
  {
    id: "gks-uz", topic: "aid",
    title: { ru: "GKS (Корея): у Узбекистана единицы мест, ищи второй вход", en: "GKS (Korea): Uzbekistan gets a handful of places, use the second door", uz: "GKS (Koreya): Oʻzbekistonga bir necha oʻrin, ikkinchi eshikdan foydalan" },
    text: {
      ru: "В правилах 2026 года на Узбекистан через посольство дали 3 места: 1 общее, 1 для этнических корейцев, 1 в региональные вузы. На 2027 год есть вход через вуз: программа UIC, 100 мест на все страны. Нужны оценки от 80% (или топ-20% класса) и возраст до 25 лет. Документы с апостилем или консульским заверением. Заявки открываются в сентябре. TOPIK необязателен, но 3 уровень и выше даёт баллы. Стипендия покрывает учёбу, год корейского, перелёт и жизнь.",
      en: "In the 2026 guidelines Uzbekistan had 3 embassy places: 1 general, 1 for overseas Koreans, 1 at regional universities. For 2027 there is also the university track: the UIC programme with 100 places open to all countries. You need grades of 80% or more (or the top 20% of your class) and to be under 25. Papers need an apostille or consular confirmation. Applications open in September. TOPIK is optional, but level 3+ adds points. It covers tuition, a year of Korean, flights and living costs.",
      uz: "2026-yilgi qoidalarda Oʻzbekistonga elchixona orqali 3 oʻrin berilgan: 1 umumiy, 1 etnik koreyslar uchun, 1 hududiy universitetlarga. 2027-yil uchun universitet orqali yoʻl ham bor: UIC dasturi, barcha davlatlarga 100 oʻrin. Baho 80% dan (yoki sinfning top-20%) va yosh 25 gacha. Hujjatlar apostil yoki konsullik tasdigʻi bilan. Arizalar sentyabrda ochiladi. TOPIK majburiy emas, lekin 3-daraja va undan yuqorisi ball qoʻshadi. Oʻqish, bir yil koreys tili, parvoz va yashash qoplanadi.",
    },
    tags: ["gks", "корея", "korea", "kgsp", "стипендия", "topik", "квота", "koreya", "kvota", "грант корея"],
    sources: [{ title: "GKS-U Guidelines 2026", url: "https://partiuintercambio.org/wp-content/uploads/2025/09/2026-GKS-U-Application-Guidelines-English-1.pdf" }, { title: "Korea JoongAng Daily: GKS-U 2027", url: "https://www.koreajoongangdaily.com/korea/gksu-2027-what-international-students-need-to-know-before-applying/12878569" }],
  },
  {
    id: "gist-korea", topic: "aid",
    title: { ru: "GIST (Корея): приём до 29 января, около 15 мест", en: "GIST (Korea): open until 29 January, about 15 places", uz: "GIST (Koreya): 29-yanvargacha, 15 ga yaqin oʻrin" },
    text: {
      ru: "Технический институт в Кванджу берёт на осень 2027 около 15 иностранцев, заявки 1 декабря – 29 января. Обязательны английский тест и хотя бы один из: SAT, ACT, A-level, IB, AP или диплом международной олимпиады. Дипломы национальных олимпиад не принимают. Школу надо закончить до 31 июля 2027. Условия стипендии проверь на сайте приёма.",
      en: "This science institute in Gwangju takes about 15 international students for autumn 2027, with applications from 1 December to 29 January. An English test is required, plus at least one of SAT, ACT, A-level, IB, AP or an international olympiad certificate. National olympiad certificates are not accepted. You must finish school by 31 July 2027. Check the scholarship terms on the admissions site.",
      uz: "Kvanjudagi texnika instituti 2027-yil kuziga 15 ga yaqin xorijlikni oladi, arizalar 1-dekabr – 29-yanvar. Ingliz tili testi va SAT, ACT, A-level, IB, AP yoki xalqaro olimpiada diplomidan kamida bittasi majburiy. Milliy olimpiada diplomlari qabul qilinmaydi. Maktabni 2027-yil 31-iyulgacha tugatish kerak. Stipendiya shartlarini qabul saytida tekshir.",
    },
    tags: ["gist", "корея", "korea", "kaist", "unist", "postech", "dgist", "олимпиада", "инженерия", "koreya"],
    sources: [{ title: "GIST: Admission Guideline Fall 2027", url: "https://ewww.gist.ac.kr/iuadm/img/sub02/2027_Fall_Undergraduate_Admission_Guideline.pdf" }],
  },
  {
    id: "mext-uz", topic: "aid",
    title: { ru: "MEXT (Япония): экзамены в Ташкенте, японский обязателен", en: "MEXT (Japan): exams in Tashkent, Japanese is required", uz: "MEXT (Yaponiya): Toshkentda imtihon, yapon tili majburiy" },
    text: {
      ru: "Посольство Японии в Ташкенте принимает документы примерно с середины апреля до конца мая, письменный экзамен в июне, интервью в июле, выезд в апреле следующего года. Все сдают японский, английский и математику; технари ещё химию и физику или биологию. В памятке посольства сказано: 0 баллов по японскому, и шансов нет. Значит, начинай японский минимум за год. Стипендия на бакалавриате 117 000 иен в месяц, для набора 2027 надо было родиться 2 апреля 2002 или позже.",
      en: "The Japanese embassy in Tashkent takes documents from about mid-April to late May, with a written exam in June, an interview in July and departure the next April. Everyone sits Japanese, English and maths; science applicants add chemistry and physics or biology. The embassy's leaflet says a zero in Japanese ends your chances, so start Japanese at least a year ahead. The bachelor's stipend is 117,000 yen a month. For the 2027 intake you had to be born on or after 2 April 2002.",
      uz: "Yaponiyaning Toshkentdagi elchixonasi hujjatlarni taxminan aprel oʻrtasidan may oxirigacha oladi, yozma imtihon iyunda, suhbat iyulda, joʻnash keyingi aprelda. Hamma yapon, ingliz tili va matematika topshiradi; tabiiy yoʻnalishlar yana kimyo va fizika yoki biologiya. Elchixona varaqasida yozilgan: yapon tilidan 0 ball olsang, imkoniyat yoʻq. Demak, yapon tilini kamida bir yil oldin boshla. Bakalavriat stipendiyasi oyiga 117 000 iyena. 2027-yil qabuliga 2002-yil 2-aprel yoki undan keyin tugʻilganlar mos edi.",
    },
    tags: ["mext", "япония", "japan", "monbukagakusho", "стипендия", "японский", "yaponiya", "посольство японии"],
    sources: [{ title: "Посольство Японии в Узбекистане: MEXT, бакалавриат", url: "https://www.uz.emb-japan.go.jp/files/100832225.pdf" }, { title: "MEXT 2027", url: "https://www.mext.go.jp/content/20261209-mxt-kotokoku01-000053940_02.pdf" }],
  },
  {
    id: "turkiye-burslari", topic: "aid",
    title: { ru: "Türkiye Bursları: 10 января – 20 февраля, можно подать на русском", en: "Türkiye Bursları: 10 January to 20 February, Russian accepted", uz: "Türkiye Bursları: 10-yanvar – 20-fevral, ariza rus tilida ham boʻladi" },
    text: {
      ru: "Обычное окно подачи 10 января – 20 февраля, подача бесплатная. Возраст на бакалавриат до 21 года, оценки от 70%, на медицину, стоматологию и фармацию от 90%. Покрывают учёбу, год турецкого, жильё, страховку, один перелёт и стипендию. Заявку можно заполнить на русском. Ученик выпускного класса подаёт без аттестата. Даты этого года сверь на turkiyeburslari.gov.tr.",
      en: "The usual window is 10 January to 20 February and applying is free. For a bachelor's you must be under 21 with grades of 70% or more, or 90% for medicine, dentistry and pharmacy. It covers tuition, a year of Turkish, housing, insurance, one flight and a stipend. The form can be filled in Russian or English. Final-year pupils apply without a certificate. Check this year's dates on turkiyeburslari.gov.tr.",
      uz: "Odatdagi muddat 10-yanvar – 20-fevral, topshirish bepul. Bakalavriat uchun yosh 21 gacha, baho 70% dan, tibbiyot, stomatologiya va farmatsevtikaga 90% dan. Oʻqish, bir yil turk tili, turar joy, sugʻurta, bitta parvoz va stipendiya qoplanadi. Arizani rus yoki ingliz tilida toʻldirsa boʻladi. Bitiruvchi sinf oʻquvchisi attestatsiz topshiradi. Bu yilgi sanalarni turkiyeburslari.gov.tr da tekshir.",
    },
    tags: ["турция", "turkiye burslari", "türkiye bursları", "turkey", "стипендия", "turkiya", "стамбул", "медицина"],
    sources: [{ title: "Türkiye Scholarships: brochure", url: "https://mfa.gov.bz/wp-content/uploads/2026/01/BROCHURE-ENG_compressed.pdf" }, { title: "Türkiye Bursları", url: "https://www.turkiyeburslari.gov.tr" }],
  },
  {
    id: "china-csca", topic: "aid",
    title: { ru: "Китай: без экзамена CSCA на стипендию CSC не подать", en: "China: no CSC scholarship without the CSCA exam", uz: "Xitoy: CSCA imtihonisiz CSC stipendiyasiga topshirib boʻlmaydi" },
    text: {
      ru: "С набора 2026 на бакалавриат по стипендии правительства Китая нужен экзамен CSCA. Математика обязательна всем, для инженерии и медицины ещё физика или химия. Их можно сдать на английском; профессиональный китайский не нужен, если программа полностью на английском. Сессии: январь, март, апрель, июнь, декабрь, есть онлайн-формат из дома. Цена 450 юаней за один предмет, 700 за два и больше. Возраст до 25 лет. Программы Tsinghua на английском просят IELTS или TOEFL, а SAT, AP и олимпиады там плюс, но не требование.",
      en: "Since the 2026 intake, bachelor's applicants for the Chinese government scholarship need the CSCA exam. Maths is required for everyone; engineering and medicine add physics or chemistry. These can be taken in English, and professional Chinese isn't needed for fully English-taught programmes. Sessions run in January, March, April, June and December, and there is a home-based online format. It costs 450 yuan for one subject, 700 for two or more. You must be under 25. Tsinghua's English-taught programmes ask for IELTS or TOEFL; SAT, AP and olympiads are optional extras.",
      uz: "2026-yil qabulidan boshlab Xitoy hukumati stipendiyasi bilan bakalavriatga CSCA imtihoni kerak. Matematika hammaga majburiy, muhandislik va tibbiyotga yana fizika yoki kimyo. Ularni ingliz tilida topshirsa boʻladi; dastur toʻliq inglizcha boʻlsa, professional xitoy tili kerak emas. Sessiyalar: yanvar, mart, aprel, iyun, dekabr, uydan onlayn format ham bor. Narxi bitta fan 450 yuan, ikki va undan koʻp 700. Yosh 25 gacha. Tsinghua ingliz dasturlari IELTS yoki TOEFL soʻraydi, SAT, AP va olimpiadalar esa majburiy emas, plyus.",
    },
    tags: ["китай", "china", "csca", "csc", "chinese government scholarship", "tsinghua", "peking", "цинхуа", "пекинский", "xitoy", "hsk"],
    sources: [{ title: "Shanghai.gov.cn: CSCA guide", url: "https://english.shanghai.gov.cn/en-Individuals-Education-CSCA/20260813/9565875c1c214744971b07e9236da16f.html" }, { title: "Tsinghua: Eligibility", url: "https://international.join-tsinghua.edu.cn/Admission1/Eligibility.htm" }],
  },
  {
    id: "berea", topic: "aid",
    title: { ru: "Berea College: всё оплачено, а знают о нём немногие", en: "Berea College: fully funded, and few people know it", uz: "Berea College: hammasi toʻlangan, lekin kam odam biladi" },
    text: {
      ru: "Небольшой колледж в Кентукки покрывает всем принятым иностранцам 100% учёбы, жилья, еды и сборов. Взамен все студенты работают в кампусе не меньше 10 часов в неделю. Берут до 40 иностранцев в год. Дедлайн 30 ноября, без продлений. Минимумы скромные: IELTS 6 (не ниже 5 за часть), или SAT 980, или Duolingo 95. До выдачи I-20 просят депозит $2 200, его могут уменьшить. Тесты старше двух лет почти не принимают.",
      en: "This small Kentucky college covers 100% of tuition, housing, food and fees for every international student it admits. In return all students work on campus at least 10 hours a week. It takes up to 40 international students a year. The deadline is 30 November with no extensions. Minimums are modest: IELTS 6 (5 in each part), or SAT 980, or Duolingo 95. A $2,200 deposit is due before the I-20, and it can be reduced. Scores older than two years are almost never accepted.",
      uz: "Kentukkidagi kichik kollej qabul qilingan har bir xorijlik uchun oʻqish, turar joy, ovqat va yigʻimlarning 100% ini qoplaydi. Evaziga barcha talabalar kampusda haftasiga kamida 10 soat ishlaydi. Yiliga 40 tagacha xorijlik olinadi. Muddat 30-noyabr, uzaytirilmaydi. Minimal talab past: IELTS 6 (har qismi 5 dan), yoki SAT 980, yoki Duolingo 95. I-20 dan oldin $2 200 depozit soʻraladi, uni kamaytirishlari mumkin. Ikki yildan eski natijalar deyarli olinmaydi.",
    },
    tags: ["berea", "полный грант", "full ride", "полная стипендия", "сша грант", "бесплатно в сша", "toʻliq grant", "tekin oʻqish", "бюджетный вариант", "низкий балл"],
    sources: [{ title: "Berea College: International applicants", url: "https://www.berea.edu/admissions/admission-information/apply/checklist-items/international-faqs" }],
  },
  {
    id: "minerva", topic: "aid",
    title: { ru: "Minerva: без SAT и взноса, но полных грантов нет", en: "Minerva: no SAT, no fee, but no full rides", uz: "Minerva: SAT va toʻlovsiz, lekin toʻliq grant yoʻq" },
    text: {
      ru: "Подача бесплатная, SAT не нужен, учишься в нескольких городах мира. Но вуз need-aware: просьба о деньгах учитывается в решении, а помощь начинается с кредита, потом работа и стипендия. Полных грантов нет, это написано у них прямо. Нужен CSS Profile. Если семья не может платить вообще ничего, держи Minerva запасным вариантом, не главным.",
      en: "Applying is free, no SAT is needed, and you study in several cities around the world. But it is need-aware: asking for money counts in the decision, and aid starts with a loan, then work, then scholarship. There are no full rides, and they say so openly. The CSS Profile is required. If your family can't pay anything at all, keep Minerva as a backup, not the main plan.",
      uz: "Topshirish bepul, SAT kerak emas, dunyoning bir necha shahrida oʻqiysan. Lekin universitet need-aware: pul soʻrash qarorga taʼsir qiladi, yordam esa kreditdan boshlanadi, keyin ish va stipendiya. Toʻliq grant yoʻq, buni oʻzlari ochiq yozgan. CSS Profile kerak. Oila umuman toʻlay olmasa, Minervani zaxira variant qil, asosiy emas.",
    },
    tags: ["minerva", "минерва", "без sat", "без взноса", "no application fee", "need-aware"],
    sources: [{ title: "Minerva: FAQ", url: "https://minerva.edu/faq" }],
  },
  {
    id: "canada-big-awards", topic: "aid",
    title: { ru: "Pearson и UBC: стипендию начинает школа, и уже в сентябре", en: "Pearson and UBC: your school starts it, and in September", uz: "Pearson va UBC: stipendiyani maktab boshlaydi, sentyabrdayoq" },
    text: {
      ru: "Lester B. Pearson (Торонто) покрывает 4 года учёбы, книги, сборы и жильё, но школа может выдвинуть только одного ученика. Для набора 2027: номинация до 9 октября, заявка в вуз до 16 октября, анкета до 6 ноября. Если школы нет в системе, директор должен зарегистрировать её до того же дня. UBC International Scholars: приём на 2027 закрылся 2 декабря, нужны номинант и другой учитель, 4 эссе и доказанная нужда в деньгах. Если тебе поступать в 2028, поговори с директором в августе.",
      en: "Lester B. Pearson (Toronto) covers 4 years of tuition, books, fees and residence, but a school may nominate only one student. For the 2027 intake: nomination by 9 October, university application by 16 October, scholarship form by 6 November. If your school isn't in the system, it has to register by the same day. UBC International Scholars closed on 2 December for 2027; it needs a nominator and a different teacher as referee, 4 essays and proven financial need. If you apply for 2028, talk to your principal in August.",
      uz: "Lester B. Pearson (Toronto) 4 yillik oʻqish, kitoblar, yigʻimlar va turar joyni qoplaydi, lekin maktab faqat bitta oʻquvchini koʻrsata oladi. 2027-yil qabuli uchun: nominatsiya 9-oktyabrgacha, universitetga ariza 16-oktyabrgacha, stipendiya anketasi 6-noyabrgacha. Maktab tizimda boʻlmasa, shu kungacha roʻyxatdan oʻtishi kerak. UBC International Scholars 2027 uchun 2-dekabrda yopildi: nominator va boshqa oʻqituvchi, 4 esse va moliyaviy ehtiyoj isboti kerak. 2028-yilga topshirsang, avgustda direktor bilan gaplash.",
    },
    tags: ["канада", "pearson", "торонто", "toronto", "ubc", "international scholars", "полная стипендия", "номинация", "kanada", "utoronto"],
    sources: [{ title: "U of T: Lester B. Pearson", url: "https://future.utoronto.ca/scholarships/lester-b-pearson-international-scholarship-program" }, { title: "UBC: International Scholars", url: "https://you.ubc.ca/financial-planning/scholarships-awards-international-students/international-scholars/" }],
  },
  {
    id: "olympiad-money", topic: "aid",
    title: { ru: "Медаль международной олимпиады: до 937,5 млн сумов", en: "An international olympiad medal: up to 937.5 million soums", uz: "Xalqaro olimpiada medali: 937,5 mln soʻmgacha" },
    text: {
      ru: "По правилам 2025 года ученику за престижную международную олимпиаду платят 2 500 БРВ за золото, 1 500 за серебро, 1 000 за бронзу (тогда это было 937,5, 562,5 и 375 млн сумов). За обычную международную: 150, 100 и 50 БРВ. Учитель получает отдельно. Этих денег хватает на все экзамены, заявки и первый год жизни. Какие олимпиады считаются престижными, уточни до участия.",
      en: "Under the 2025 rules a pupil gets 2,500 base units for gold at a prestigious international olympiad, 1,500 for silver and 1,000 for bronze (937.5, 562.5 and 375 million soums at the time). Ordinary international olympiads pay 150, 100 and 50 units. The teacher is paid separately. That covers all exams, application fees and a first year of living. Check in advance which olympiads count as prestigious.",
      uz: "2025-yilgi qoidaga koʻra nufuzli xalqaro olimpiadada oltin uchun 2 500 BHM, kumush uchun 1 500, bronza uchun 1 000 beriladi (oʻsha paytda 937,5, 562,5 va 375 mln soʻm). Oddiy xalqaro olimpiadalarda 150, 100 va 50 BHM. Oʻqituvchiga alohida toʻlanadi. Bu barcha imtihon, ariza va birinchi yil xarajatiga yetadi. Qaysi olimpiadalar nufuzli hisoblanishini oldindan aniqlashtir.",
    },
    tags: ["олимпиада", "премия", "деньги за медаль", "olimpiada", "medal", "mukofot", "imo", "ioi", "ibo"],
    sources: [{ title: "Abt.uz: olimpiada mukofotlari", url: "https://abt.uz/blog/xalqaro-fan-olimpiadalari-goliblari-uchun-mukofot-puli-1-milliard-somgachaoshirildi" }],
  },
  {
    id: "fee-waivers", topic: "aid",
    title: { ru: "Fee waiver: что иностранцу доступно, а что нет", en: "Fee waivers: what's open to international students and what isn't", uz: "Fee waiver: xorijlikka nima mumkin, nima yoʻq" },
    text: {
      ru: "SAT: скидок иностранцам, которые живут за пределами США, не дают. Common App: ты можешь отметить fee waiver по доходу в разделе Profile, но вуз сам решает, принимать ли его от иностранца. Проще всего выбрать из 500+ вузов, которые с иностранцев взнос не берут: фильтр есть в Common App. QuestBridge тебе не подойдёт, если ты живёшь не в США и у тебя нет гражданства США. Вежливое письмо в приёмную с одной фразой о доходе семьи часто решает вопрос.",
      en: "SAT: no fee waivers for non-US citizens living outside the US. Common App: you can tick the need-based waiver in the Profile section, but each college decides whether to accept it from an international student. The easiest route is the 500+ colleges that charge international students nothing: there is a filter in Common App. QuestBridge isn't open to you if you live outside the US without US citizenship. A polite email to admissions with one line on family income often settles it.",
      uz: "SAT: AQSHdan tashqarida yashaydigan xorijliklarga chegirma berilmaydi. Common App: Profile boʻlimida daromad boʻyicha fee waiver belgilash mumkin, lekin uni xorijlikdan qabul qilishni har universitet oʻzi hal qiladi. Eng osoni xorijlikdan toʻlov olmaydigan 500+ universitetdan tanlash: Common App da filtr bor. AQSH fuqaroligisiz va AQSHdan tashqarida yashasang, QuestBridge senga toʻgʻri kelmaydi. Oila daromadi haqida bir jumla bilan yozilgan muloyim xat koʻpincha masalani hal qiladi.",
    },
    tags: ["fee waiver", "взнос", "бесплатная подача", "questbridge", "скидка sat", "application fee", "toʻlov", "chegirma"],
    sources: [{ title: "College Board: fee waivers abroad", url: "https://satsuite.collegeboard.org/help-center/are-foreign-born-and-international-students-eligible-receive-fee-waivers" }, { title: "Common App: international applicants", url: "https://www.commonapp.org/static/86c21eb1e58b9961d498aa931e04d31c/Resource_FY_International_ENG_2025.06.24_0.pdf" }, { title: "QuestBridge: who can apply", url: "https://www.questbridge.org/high-school-students/national-college-match/who-should-apply" }],
  },
  {
    id: "deferral-by-uni", topic: "us",
    title: { ru: "Deferral в этом цикле: что шлют Yale, MIT, Harvard и Princeton", en: "Deferred this cycle: what Yale, MIT, Harvard and Princeton want", uz: "Bu siklda deferral: Yale, MIT, Harvard va Princeton nimani kutadi" },
    text: {
      ru: "Общее правило: ничего не переписывай и не засыпай вуз письмами. Yale: обязательны только полугодовые оценки от школы (январь–февраль). Одно короткое письмо по желанию, после Нового года и до середины февраля, когда комитет вернётся к заявкам: что было с 1 ноября и чему это научило, можно пунктами. MIT: форма February Updates & Notes до 250 слов, ссылку пришлют на почту; новые рекомендации и эссе не берут; за последние годы из отложенных принимали 150–250 человек. Harvard: Midyear Report до 1 февраля, новости через портал и только значимые. Princeton: важное обновление через портал или почту приёмной. Решение придёт вместе с Regular, поэтому доделай остальные заявки сейчас.",
      en: "The common rule: don't redo anything and don't flood them with letters. Yale: only mid-year grades from your school are required (January–February). One short optional letter, after New Year and before mid-February when the committee returns to the files: what you have done since 1 November and what it taught you, bullets are fine. MIT: the February Updates & Notes form, up to 250 words, the link comes by email; no new recommendations or essays; in recent years 150–250 deferred students were admitted. Harvard: Midyear Report by 1 February, news through the portal and only if significant. Princeton: a significant update through the portal or the admissions email. The decision comes with Regular, so finish your other applications now.",
      uz: "Umumiy qoida: hech narsani qayta yozma va xat yogʻdirma. Yale: faqat maktabdan yarim yillik baholar majburiy (yanvar–fevral). Ixtiyoriy bitta qisqa xat, Yangi yildan keyin va komissiya arizalarga qaytadigan fevral oʻrtasigacha: 1-noyabrdan beri nima qilding va bu nimani oʻrgatdi, punktlar bilan ham boʻladi. MIT: February Updates & Notes formasi, 250 soʻzgacha, havola pochtaga keladi; yangi tavsiyanoma va esse olinmaydi; soʻnggi yillarda deferral olganlardan 150–250 kishi qabul qilingan. Harvard: Midyear Report 1-fevralgacha, yangiliklar portal orqali va faqat muhimlari. Princeton: muhim yangilik portal yoki qabul boʻlimi pochtasi orqali. Qaror Regular bilan birga keladi, shuning uchun boshqa arizalarni hozir tugat.",
    },
    tags: ["deferral", "deferred", "отложили", "отложен", "midyear report", "loci", "yale", "mit", "harvard", "princeton", "qoldirishdi"],
    sources: [{ title: "Yale: Application Cycle Update", url: "https://admissions.yale.edu/posts/2026-12-14-2026-27-application-cycle-update-5" }, { title: "MIT: EA Deferred FAQs", url: "https://mitadmissions.org/pages/ea-deferred-faq/" }, { title: "Harvard: I was deferred", url: "https://college.harvard.edu/resources/faq/i-was-deferred-what-can-i-do-improve-my-chances-admission" }],
  },
  {
    id: "ed-release", topic: "us",
    title: { ru: "Early Decision и нехватка денег: можно ли отказаться", en: "Early Decision and not enough aid: can you get out", uz: "Early Decision va pul yetmasa: voz kechish mumkinmi" },
    text: {
      ru: "Да, если помощи реально не хватает. Например, Dartmouth пишет: сначала попробуют пересмотреть помощь по новым документам, и если учиться всё равно не на что, отпустят тебя подавать в другие вузы. Условие: ты запросил помощь при подаче и честно показал доходы. До подачи ED посчитай сумму на Net Price Calculator вуза. Отказаться просто потому, что понравился другой вуз, нельзя.",
      en: "Yes, if the aid truly isn't enough. Dartmouth, for example, says it will first try to adjust the award using new information, and if you still can't afford it, release you to apply elsewhere. The condition is that you asked for aid when applying and showed your income honestly. Before ED, run the university's Net Price Calculator. You can't leave just because you like another place more.",
      uz: "Ha, yordam haqiqatan yetmasa. Masalan, Dartmouth yozadi: avval yangi maʼlumot asosida yordamni qayta koʻradi, baribir yetmasa, boshqa universitetlarga topshirishga ruxsat beradi. Shart: topshirishda yordam soʻragan va daromadni halol koʻrsatgan boʻlishing kerak. ED dan oldin universitetning Net Price Calculator ida hisobla. Shunchaki boshqa universitet yoqib qolgani uchun voz kechib boʻlmaydi.",
    },
    tags: ["early decision", "ed", "отказаться от ed", "binding", "не хватает денег", "net price", "dartmouth", "апелляция"],
    sources: [{ title: "Dartmouth: ED and financial reasons", url: "https://admissions.dartmouth.edu/node/38311" }],
  },
  // ---------- entry rules by country ----------
  {
    id: "uk-by-university", topic: "uk",
    title: { ru: "Британия с узбекским аттестатом: что пишет каждый вуз", en: "The UK with an Uzbek certificate: what each university says", uz: "Oʻzbek attestati bilan Britaniya: har universitet nima yozadi" },
    text: {
      ru: "• Liverpool: с SAT, A-level или IB можно сразу на первый курс, с одним аттестатом через Foundation.\n• Nottingham: foundation либо 1–2 года в признанном вузе (средний балл 4 для социальных наук, 3 для инженерии).\n• Cardiff: аттестат от 4.0 плюс foundation, иногда год профильного вуза.\n• Edinburgh: аттестат от 70% плюс foundation, либо A-level, IB, SAT/ACT/AP.\n• St Andrews: foundation, A-level или IB.\n• LSE аттестат не принимает.\nВывод: SAT и 3–5 AP открывают больше дверей без лишнего года, чем foundation.",
      en: "• Liverpool: SAT, A-levels or IB can take you straight into year one; the certificate alone goes through Foundation.\n• Nottingham: foundation, or 1–2 years at a recognised institution (average 4 for social sciences, 3 for engineering).\n• Cardiff: certificate of 4.0+ plus foundation, sometimes one relevant university year.\n• Edinburgh: certificate of 70%+ plus foundation, or A-levels, IB, SAT/ACT/AP.\n• St Andrews: foundation, A-levels or IB.\n• LSE doesn't accept the certificate.\nSo SAT plus 3–5 APs open more doors without an extra year than a foundation does.",
      uz: "• Liverpool: SAT, A-level yoki IB bilan toʻgʻri birinchi kursga, faqat attestat bilan Foundation orqali.\n• Nottingham: foundation yoki tan olingan oliygohda 1–2 yil (ijtimoiy fanlarga oʻrtacha 4, muhandislikka 3).\n• Cardiff: attestat 4.0 dan va foundation, baʼzan mos yoʻnalishda bir yil oliygoh.\n• Edinburgh: attestat 70% dan va foundation, yoki A-level, IB, SAT/ACT/AP.\n• St Andrews: foundation, A-level yoki IB.\n• LSE attestatni qabul qilmaydi.\nXulosa: SAT va 3–5 AP ortiqcha yilsiz foundation dan koʻproq eshik ochadi.",
    },
    tags: ["британия", "англия", "uk", "foundation", "аттестат", "liverpool", "nottingham", "cardiff", "edinburgh", "st andrews", "warwick", "britaniya", "attestat"],
    sources: [{ title: "Liverpool: Uzbekistan", url: "https://www.liverpool.ac.uk/international/countries/uzbekistan.php" }, { title: "Edinburgh: Uzbekistan", url: "https://www.ed.ac.uk/studying/international/country/asia/central-west-asia/uzbekistan" }, { title: "Nottingham: Uzbekistan", url: "https://nottingham.ac.uk/studywithus/international-applicants/country-info/countryinformation/uzbekistan.aspx" }],
  },
  {
    id: "canada-entry", topic: "world",
    title: { ru: "Канада: туда часто берут сразу после 11 класса", en: "Canada: often takes you straight after grade 11", uz: "Kanada: koʻpincha 11-sinfdan keyin toʻgʻridan-toʻgʻri oladi" },
    text: {
      ru: "Memorial University прямо пишет про Узбекистан: аттестат или диплом лицея, средний балл от 4 по английскому, математике, естественной науке и гуманитарному предмету, плюс тест по английскому. McGill просит признанный диплом, который даёт право на вуз в твоей стране, и минимум B+ (на деле выше), дедлайн 15 января, документы до 1 марта. Диплом техникума обычно не подходит. Осторожно: если ты уже учился в вузе, Memorial считает тебя переводом, а не первокурсником.",
      en: "Memorial University has a page on Uzbekistan: the school certificate or lyceum diploma, an average of 4 or more in English, maths, a lab science and a humanities subject, plus an English test. McGill asks for a recognised diploma that leads to university in your country and at least a B+ average (more in practice), with a 15 January deadline and documents by 1 March. Vocational diplomas usually don't qualify. Careful: if you have already studied at a university, Memorial treats you as a transfer student.",
      uz: "Memorial University Oʻzbekiston haqida aniq yozgan: attestat yoki litsey diplomi, ingliz tili, matematika, tabiiy fan va gumanitar fandan oʻrtacha 4 dan, yana ingliz tili testi. McGill oʻz davlatingda universitetga huquq beradigan tan olingan diplom va kamida B+ (amalda yuqoriroq) soʻraydi, muddat 15-yanvar, hujjatlar 1-martgacha. Texnikum diplomi odatda toʻgʻri kelmaydi. Ehtiyot boʻl: oliygohda oʻqib boʻlgan boʻlsang, Memorial seni birinchi kurs emas, transfer deb hisoblaydi.",
    },
    tags: ["канада", "canada", "аттестат", "memorial", "mcgill", "11 классов", "без foundation", "kanada", "attestat"],
    sources: [{ title: "Memorial University: Uzbekistan", url: "https://www.mun.ca/undergrad/admissions/i-want-to-apply/international-high-school-curriculum-requirements/uzbekistan/" }, { title: "McGill: Other international high schools", url: "https://www.mcgill.ca/undergraduate-admissions/apply/requirements/international/other" }],
  },
  {
    id: "poland-entry", topic: "europe",
    title: { ru: "Польша: аттестат подходит без лишнего года, но нужна справка NAWA", en: "Poland: the certificate works without an extra year, with a NAWA letter", uz: "Polsha: attestat ortiqcha yilsiz oʻtadi, lekin NAWA maʼlumotnomasi kerak" },
    text: {
      ru: "Польское агентство NAWA относит узбекский аттестат об общем среднем образовании к документам, с которыми можно на бакалавриат. Условие: до зачисления получить от NAWA индивидуальную информацию о документе, без неё вуз не примет. Подай на неё заранее. Свидетельство за 9 классов не подходит, и иногда просят показать оба документа.",
      en: "Poland's NAWA agency lists the Uzbek general secondary certificate among documents that give access to a bachelor's degree. The condition is an individual information letter from NAWA about your document, which universities must have before enrolling you. Apply for it early. The 9-year certificate doesn't count, and sometimes both papers are requested.",
      uz: "Polshaning NAWA agentligi oʻzbek umumiy oʻrta taʼlim attestatini bakalavriatga huquq beradigan hujjatlar qatoriga kiritgan. Shart: oʻqishga kirishdan oldin NAWA dan hujjating boʻyicha individual maʼlumotnoma olish, usiz universitet qabul qilmaydi. Unga oldindan topshir. 9 yillik shahodatnoma oʻtmaydi, baʼzan ikkala hujjatni soʻrashadi.",
    },
    tags: ["польша", "poland", "варшава", "nawa", "аттестат", "polsha", "дешёвая европа", "без foundation", "11 классов"],
    sources: [{ title: "NAWA: Uzbekistan", url: "https://nawa.gov.pl/images/OPRACOWANIA-2025/Uzbekistan_1.pdf" }],
  },
  {
    id: "polimi-bocconi", topic: "europe",
    title: { ru: "Милан: Politecnico и Bocconi, что важно с 11 классами", en: "Milan: Politecnico and Bocconi with 11 years of school", uz: "Milan: 11 yillik maktab bilan Politecnico va Bocconi" },
    text: {
      ru: "Politecnico просит 12 лет школы; недостающий год закрывают сданные экзамены вуза или foundation на год. Тест TOL идёт онлайн, и его можно сдать уже в предпоследнем классе (Early TOL), в зачёт идёт лучший результат. Bocconi смотрит только на две вещи: 55% тест (SAT, ACT или свой) и 45% оценки за два года до выпускного. Рекомендации и мотивационные письма не читают вообще. Зимняя сессия на 2027/28 закрывается 26 января 2027, 15:00 по Италии. Стипендия ISU для иностранцев в этом цикле закрылась 30 ноября.",
      en: "Politecnico asks for 12 years of school; the missing year can be covered by passed university exams or a one-year foundation course. Its TOL test runs online and can be taken a year early (Early TOL), with your best score counted. Bocconi looks at just two things: 55% test (SAT, ACT or its own) and 45% grades from the two years before the final one. It doesn't read recommendations or motivation letters at all. The winter session for 2027/28 closes on 26 January 2027, 3 pm Italian time. The ISU scholarship window for international students closed on 30 November this cycle.",
      uz: "Politecnico 12 yillik maktab soʻraydi; yetishmagan yilni oliygohda topshirilgan imtihonlar yoki bir yillik foundation yopadi. TOL testi onlayn, uni bitiruvdan bir yil oldin ham topshirsa boʻladi (Early TOL), eng yaxshi natija olinadi. Bocconi faqat ikki narsaga qaraydi: 55% test (SAT, ACT yoki oʻziniki) va 45% bitiruv sinfidan oldingi ikki yil baholari. Tavsiyanoma va motivatsion xatlarni umuman oʻqimaydi. 2027/28 qishki sessiyasi 2027-yil 26-yanvarda (Italiya vaqti 15:00) yopiladi. Xorijliklar uchun ISU stipendiyasi bu siklda 30-noyabrda yopilgan.",
    },
    tags: ["bocconi", "боккони", "politecnico", "polimi", "милан", "italy", "италия", "tol", "italiya", "sat"],
    sources: [{ title: "Bocconi: Timeline and selection", url: "https://www.unibocconi.it/en/programs/bachelor-science/application-and-admission/timeline-and-selection" }, { title: "Politecnico: Non-Italian qualification", url: "https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-programmes/students-with-non-italian-qualification" }],
  },
  {
    id: "eth-window", topic: "europe",
    title: { ru: "ETH Zurich: окно 1 декабря – 31 марта, немецкий к этому же дню", en: "ETH Zurich: 1 December to 31 March, German by the same day", uz: "ETH Zurich: 1-dekabr – 31-mart, nemis tili ham shu kungacha" },
    text: {
      ru: "Заявки на бакалавриат с иностранным аттестатом принимают с 1 декабря по 31 марта, учёба только с осени. Преподают в основном на немецком, и сертификат нужен до 31 марта: без него заявку отклоняют. Многим назначают вступительный экзамен ETH, регистрация на него 15 сентября – 15 октября. Поэтому начинать надо за 1,5–2 года: сначала немецкий, потом математика и физика на нём.",
      en: "Bachelor's applications with a foreign certificate are open from 1 December to 31 March, for autumn start only. Teaching is mostly in German, and the language certificate is due by 31 March: without it the application is rejected. Many applicants must sit the ETH entrance exam, with registration from 15 September to 15 October. So start 1.5–2 years ahead: German first, then maths and physics in German.",
      uz: "Xorijiy attestat bilan bakalavriatga arizalar 1-dekabrdan 31-martgacha, oʻqish faqat kuzdan. Darslar asosan nemis tilida, sertifikat 31-martgacha kerak: usiz ariza rad etiladi. Koʻpchilikka ETH kirish imtihoni belgilanadi, unga roʻyxat 15-sentyabr – 15-oktyabr. Shuning uchun 1,5–2 yil oldin boshla: avval nemis tili, keyin shu tilda matematika va fizika.",
    },
    tags: ["eth", "eth zurich", "цюрих", "швейцария", "switzerland", "shveytsariya", "немецкий", "вступительный экзамен"],
    sources: [{ title: "ETH: Application process", url: "https://ethz.ch/en/studies/registration-application/bachelor/other-certificates/application.html" }],
  },
  {
    id: "nl-scholarship", topic: "europe",
    title: { ru: "NL Scholarship: 5 000 € один раз, на учёбу этого не хватит", en: "NL Scholarship: €5,000 once, not enough for tuition", uz: "NL Scholarship: bir marta 5 000 €, oʻqishga yetmaydi" },
    text: {
      ru: "Стипендия Нидерландов для студентов не из ЕЭЗ даёт 5 000 € только в первый год. Платят на бакалавриате и магистратуре, дедлайн свой у каждого вуза. Не строй на ней план: остальные годы платишь сам. Если денег нет, смотри Венгрию (Stipendium Hungaricum) или Италию с региональной стипендией по доходу.",
      en: "The Dutch scholarship for non-EEA students gives €5,000 in the first year only. It covers bachelor's and master's students, and each university sets its own deadline. Don't build the plan on it: you pay for the other years yourself. If money is short, look at Hungary (Stipendium Hungaricum) or Italy with income-based regional grants.",
      uz: "Yevropa iqtisodiy hududidan tashqari talabalar uchun Niderlandiya stipendiyasi faqat birinchi yilda 5 000 € beradi. Bakalavr va magistrlarga, muddatni har universitet oʻzi belgilaydi. Rejani shunga qurma: qolgan yillarni oʻzing toʻlaysan. Pul boʻlmasa, Vengriya (Stipendium Hungaricum) yoki daromadga qarab hududiy stipendiya beradigan Italiyaga qara.",
    },
    tags: ["нидерланды", "голландия", "netherlands", "holland scholarship", "nl scholarship", "амстердам", "delft", "niderlandiya"],
    sources: [{ title: "Study in NL: NL Scholarship", url: "https://www.studyinnl.org/hollandscholarship" }],
  },
  {
    id: "hong-kong-scores", topic: "world",
    title: { ru: "Гонконг: какой SAT и сколько AP ждут HKU и CUHK", en: "Hong Kong: the SAT and APs HKU and CUHK expect", uz: "Gonkong: HKU va CUHK qanday SAT va nechta AP kutadi" },
    text: {
      ru: "HKU называет нижнюю границу по программам: большинство гуманитарных SAT 1380 или 5 AP на 3, инженерия SAT 1500 плюс 3 AP на 4 и 2 на 3, бизнес-школа SAT 1500 или 6 AP на 5. CUHK мягче: диплом о среднем образовании, SAT 1190 и 2 AP на 3, IELTS 6.0. В HKU первыми читают заявки до 25 ноября, дальше приём идёт по мере мест до августа. На стипендии рассматривают всех автоматически, вплоть до полной оплаты учёбы и жизни. Без стипендии год стоит 250–280 тысяч HKD.",
      en: "HKU gives a lower boundary by programme: most arts SAT 1380 or 5 APs at grade 3, engineering SAT 1500 plus 3 APs at 4 and 2 at 3, the business school SAT 1500 or 6 APs at 5. CUHK is softer: a secondary diploma, SAT 1190 and 2 APs at grade 3, IELTS 6.0. HKU reads applications sent by 25 November first, then keeps admitting until August while places last. Everyone is considered for scholarships automatically, up to full tuition and living costs. Without one, a year costs HKD 250,000–280,000.",
      uz: "HKU dasturlar boʻyicha quyi chegarani aytadi: koʻp gumanitar yoʻnalishlar SAT 1380 yoki 5 ta AP 3 bahoga, muhandislik SAT 1500 va 3 ta AP 4 ga, 2 tasi 3 ga, biznes maktabi SAT 1500 yoki 6 ta AP 5 ga. CUHK yumshoqroq: oʻrta taʼlim diplomi, SAT 1190 va 2 ta AP 3 ga, IELTS 6.0. HKU 25-noyabrgacha kelgan arizalarni birinchi oʻqiydi, keyin oʻrin qolguncha avgustgacha qabul qiladi. Stipendiyaga hamma avtomatik koʻriladi, toʻliq oʻqish va yashashgacha. Stipendiyasiz bir yil 250–280 ming HKD.",
    },
    tags: ["гонконг", "hong kong", "hku", "cuhk", "hkust", "sat", "ap", "gonkong"],
    sources: [{ title: "HKU: International Admissions 2027", url: "https://admissions.hku.hk/sites/default/files/2026-12/HKU%20International%20UG%20Admissions%20Brochuret%202027.pdf" }, { title: "CUHK: Requirements", url: "https://admission.cuhk.edu.hk/application/overseas-other-qualifications-non-local-international-team/requirements/" }],
  },
  {
    id: "ntu-other", topic: "world",
    title: { ru: "NTU (Сингапур): три AP на 4–5, для инженерии Calculus BC", en: "NTU (Singapore): three APs at 4–5, Calculus BC for engineering", uz: "NTU (Singapur): 4–5 bahoga uchta AP, muhandislikka Calculus BC" },
    text: {
      ru: "Для «других» международных аттестатов NTU ждёт минимум 3 AP на 4 и 5. Инженерии и большинству наук обязателен AP Calculus BC, программам с физикой AP Physics C. Баллы AP должны прийти до 15 июля 2027. Английский можно закрыть SAT 1250 (от 600 за Reading and Writing) или IELTS 6.5. Если итоговый аттестат приходит после 1 апреля, на медицину и Renaissance Engineering в этот год не возьмут, а после 1 июля закрыты и гуманитарные, и естественные программы. Узнай в школе точный день выдачи.",
      en: "For “other” international certificates NTU expects at least 3 APs at grades 4 and 5. AP Calculus BC is required for engineering and most sciences, AP Physics C where physics is required. AP scores must arrive by 15 July 2027. SAT 1250 (600+ in Reading and Writing) or IELTS 6.5 covers English. If your final results come after 1 April you can't get into medicine or Renaissance Engineering that year, and after 1 July arts and science programmes are closed too. Ask your school for the exact date.",
      uz: "«Boshqa» xalqaro attestatlar uchun NTU 4 va 5 bahoga kamida 3 ta AP kutadi. Muhandislik va koʻp tabiiy fanlarga AP Calculus BC, fizika kerak boʻlgan dasturlarga AP Physics C majburiy. AP ballari 2027-yil 15-iyulgacha yetib borishi kerak. Ingliz tilini SAT 1250 (Reading and Writing 600 dan) yoki IELTS 6.5 yopadi. Yakuniy natijang 1-apreldan keyin chiqsa, tibbiyot va Renaissance Engineering bu yil yopiq, 1-iyuldan keyin gumanitar va tabiiy fanlar ham. Maktabdan aniq sanani soʻra.",
    },
    tags: ["ntu", "сингапур", "singapore", "nus", "ap calculus bc", "singapur", "инженерия"],
    sources: [{ title: "NTU: Other international qualifications", url: "https://www.ntu.edu.sg/admissions/undergraduate/admissions/general-admission-requirements/international-qualifications/other-international-qualifications" }],
  },
  {
    id: "nyuad-rules", topic: "world",
    title: { ru: "NYU Abu Dhabi: SAT необязателен, но тебе должно быть 17", en: "NYU Abu Dhabi: SAT is optional, but you must be 17", uz: "NYU Abu Dhabi: SAT majburiy emas, lekin 17 yosh kerak" },
    text: {
      ru: "До цикла 2027–2028 включительно тесты сдавать не обязательно. Английский подтверждают почти все, чей родной язык другой, тест не старше двух лет. К 1 августа года поступления должно исполниться 17. Одна рекомендация, Common App и своя анкета. Раунды: ED I (ответ к середине декабря), ED II (конец февраля), RD (1 апреля). Лучших зовут на Candidate Weekend, это последний этап отбора. Решение о деньгах приходит вместе с зачислением.",
      en: "Tests are optional through the 2027–2028 cycle. Almost everyone whose first language isn't English must send an English test no older than two years. You must be 17 by 1 August of the entry year. It takes one recommendation, the Common App and NYUAD's own profile form. Rounds: ED I (reply by mid-December), ED II (end of February), RD (1 April). The strongest are invited to Candidate Weekend, the final stage. The aid decision comes together with the admission.",
      uz: "2027–2028 sikligacha testlar majburiy emas. Ona tili inglizcha boʻlmagan deyarli hamma ikki yildan eski boʻlmagan ingliz tili testini yuboradi. Kirish yilining 1-avgustigacha 17 yoshga toʻlishing kerak. Bitta tavsiyanoma, Common App va oʻz anketasi. Raundlar: ED I (javob dekabr oʻrtasida), ED II (fevral oxiri), RD (1-aprel). Eng kuchlilar Candidate Weekend ga chaqiriladi, bu oxirgi bosqich. Pul haqidagi qaror qabul bilan birga keladi.",
    },
    tags: ["nyuad", "nyu abu dhabi", "абу-даби", "оаэ", "candidate weekend", "без sat", "test optional", "abu dabi", "baa"],
    sources: [{ title: "NYUAD: Entry requirements", url: "https://nyuad.nyu.edu/en/admissions/undergraduate/entry-requirements.html" }, { title: "NYUAD: Admission FAQs", url: "https://nyuad.nyu.edu/en/admissions/admission-faqs.html" }],
  },
  // ---------- steps of the application ----------
  {
    id: "ap-where", topic: "tests",
    title: { ru: "Где сдать AP из Узбекистана", en: "Where to take AP exams from Uzbekistan", uz: "Oʻzbekistondan AP ni qayerda topshirish mumkin" },
    text: {
      ru: "Сначала спроси международные школы Ташкента, пускают ли они чужих учеников: открытого списка таких мест мы не нашли. Запасной путь: центр Prometric в Стамбуле принимает любого школьника из любой страны. Экзамены 3–14 мая 2027, поздние 17–21 мая. До 5 марта 2027 можно записаться по $279 за экзамен (до 6 ноября было $239). Шаг 1: код экзамена в My AP. Шаг 2: оплата Prometric до срока. Без оплаты места нет. Сдавай 3 экзамена за одну поездку.",
      en: "First ask the international schools in Tashkent whether they admit outside students: we found no public list. The fallback is the Prometric centre in Istanbul, which takes any secondary student from any country. Exams run 3–14 May 2027, late testing 17–21 May. Registration is open until 5 March 2027 at $279 an exam (it was $239 until 6 November). Step 1: the exam join code in My AP. Step 2: pay Prometric before the deadline. No payment, no seat. Take 3 exams in one trip.",
      uz: "Avval Toshkentdagi xalqaro maktablardan begona oʻquvchini qoʻyadimi, deb soʻra: bunday joylarning ochiq roʻyxatini topmadik. Zaxira yoʻl: Istanbuldagi Prometric markazi istalgan davlatdan har qanday maktab oʻquvchisini oladi. Imtihonlar 2027-yil 3–14-may, kechki muddat 17–21-may. 2027-yil 5-martgacha imtihoniga $279 dan yozilish mumkin (6-noyabrgacha $239 edi). 1-qadam: My AP da imtihon kodi. 2-qadam: muddatgacha Prometric toʻlovi. Toʻlovsiz oʻrin yoʻq. Bir safarda 3 ta imtihon topshir.",
    },
    tags: ["ap", "ap exam", "где сдать ap", "advanced placement", "calculus bc", "prometric", "стамбул", "ташкент", "qayerda topshirish", "tashkent"],
    sources: [{ title: "Prometric Türkiye: AP", url: "https://www.prometric.com/exams/cbaptr" }, { title: "College Board: AP outside the US", url: "https://apstudents.collegeboard.org/help-center/where-can-i-sign-ap-exam-if-i-dont-live-united-states" }],
  },
  {
    id: "translations-us", topic: "us",
    title: { ru: "Кто может переводить твои документы для США", en: "Who may translate your documents for the US", uz: "AQSH uchun hujjatlaringni kim tarjima qila oladi" },
    text: {
      ru: "Себе самому переводить нельзя: так пишут и Harvard, и MIT. Дорогой переводчик при этом не обязателен: подойдёт школьный учитель, например английского. В переводе указывают имя переводчика, кем он тебе приходится и контакты, подпись и дату. Harvard разрешает помощь ИИ, если назвать программу и человек проверил весь текст. Всегда прикладывай оригинал. Рекомендации правила те же: учитель пишет на своём языке, другой человек переводит.",
      en: "You can't translate your own papers: both Harvard and MIT say so. But you don't need an expensive translator: a school teacher, for example of English, is fine. The translation should name the translator, their relationship to you and contacts, with a signature and date. Harvard allows AI help if the tool is named and a person has reviewed the whole text. Always attach the original. The same goes for recommendations: the teacher writes in their language and someone else translates.",
      uz: "Oʻz hujjatlaringni oʻzing tarjima qila olmaysan: Harvard ham, MIT ham shunday yozadi. Lekin qimmat tarjimon shart emas: maktab oʻqituvchisi, masalan ingliz tilidan, boʻladi. Tarjimada tarjimon ismi, senga kim boʻlishi, aloqasi, imzo va sana yoziladi. Harvard SI yordamiga ruxsat beradi, agar dastur nomi yozilsa va odam butun matnni tekshirgan boʻlsa. Har doim asl nusxani qoʻsh. Tavsiyanomalar ham shunday: oʻqituvchi oʻz tilida yozadi, boshqa odam tarjima qiladi.",
    },
    tags: ["перевод документов", "сам переведу", "перевести аттестат", "translation", "переводчик", "самому перевести", "transcript", "рекомендация перевод", "tarjima", "нотариус", "harvard", "mit"],
    sources: [{ title: "Harvard: International applicants", url: "https://college.harvard.edu/admissions/apply/international-applicants" }, { title: "MIT: Translated materials", url: "https://mitadmissions.org/help/faq/translated-materials-materials-in-english/" }],
  },
  {
    id: "apostille-uz", topic: "us",
    title: { ru: "Апостиль на аттестат: где, сколько дней, сколько стоит", en: "Apostille on a school certificate: where, how long, how much", uz: "Attestatga apostil: qayerda, necha kun, qancha" },
    text: {
      ru: "По правилам кабмина апостиль ставят за 2 рабочих дня, а если надо проверить подпись или печать школы, до 10. Сбор 20% БРВ. Подать можно через центр госуслуг или онлайн, нужны документ с читаемыми печатью и подписью и нотариальная копия. Отказывают, если печать смазана или подписавший не имел права подписи, поэтому проверь аттестат в день выдачи. Нужен в основном для Италии, Кореи и Германии; вузам США при подаче апостиль обычно не нужен.",
      en: "Under the cabinet rules an apostille takes 2 working days, or up to 10 if the school's signature or seal must be verified. The fee is 20% of the base unit. Apply at a public service centre or online, with a document whose seal and signature are legible and a notarised copy. It is refused if the seal is smudged or the signer had no authority, so check the certificate the day you get it. You need it mainly for Italy, Korea and Germany; US universities usually don't ask for one when you apply.",
      uz: "Vazirlar Mahkamasi qoidasiga koʻra apostil 2 ish kunida, maktab imzosi yoki muhrini tekshirish kerak boʻlsa, 10 kungacha qoʻyiladi. Yigʻim BHM ning 20% i. Davlat xizmatlari markazi orqali yoki onlayn topshiriladi, muhri va imzosi oʻqiladigan hujjat va notarial nusxa kerak. Muhr chaplangan yoki imzolagan odam vakolatsiz boʻlsa, rad etiladi, shuning uchun attestatni olgan kuni tekshir. Asosan Italiya, Koreya va Germaniya uchun kerak; AQSH universitetlari topshirishda odatda soʻramaydi.",
    },
    tags: ["апостиль", "apostille", "apostil", "аттестат", "нотариус", "легализация", "документы", "attestat"],
    sources: [{ title: "Lex.uz: №732", url: "https://lex.uz/en/docs/6118008" }],
  },
  {
    id: "transfer-us", topic: "us",
    title: { ru: "Перевод (transfer) в топ США: Harvard берёт около 12 человек", en: "Transferring to a top US university: Harvard takes about 12", uz: "AQSH top universitetiga transfer: Harvard 12 ga yaqin odam oladi" },
    text: {
      ru: "Harvard принимает переводом в среднем 12 человек из 2 000+ заявок, Yale в 2026 взял 28. Нужен минимум один и максимум два полных года очного вуза, SAT или ACT, дедлайн Harvard 1 марта. Просить финпомощь иностранцу при переводе в Harvard можно. План «поступлю дома, потом переведусь в Harvard» слабее, чем gap year и заявка на первый курс. Реальнее переводы в сильные вузы второго ряда: сначала спроси, дают ли они деньги переводным иностранцам.",
      en: "Harvard takes about 12 transfers a year out of 2,000+ applications; Yale took 28 in 2026. You need at least one and at most two full years of in-person university, the SAT or ACT, and Harvard's deadline is 1 March. International transfers may ask Harvard for aid. “I'll start at home and then transfer to Harvard” is a weaker plan than a gap year and a first-year application. Strong second-tier universities are more realistic: ask first whether they fund international transfers.",
      uz: "Harvard transfer orqali 2 000+ arizadan oʻrtacha 12 kishini oladi, Yale 2026-yilda 28 kishini oldi. Kamida bir, koʻpi bilan ikki toʻliq yil kunduzgi oliygoh, SAT yoki ACT kerak, Harvard muddati 1-mart. Harvardga transferda xorijlik ham moliyaviy yordam soʻrashi mumkin. «Uyda oʻqishni boshlab, keyin Harvardga oʻtaman» rejasi gap year va birinchi kursga topshirishdan kuchsizroq. Ikkinchi qatordagi kuchli universitetlar realroq: avval xorijlik transferlarga pul berishadimi, deb soʻra.",
    },
    tags: ["transfer", "перевод в другой вуз", "перевестись", "перевод из вуза", "harvard transfer", "yale", "oʻqishni koʻchirish", "после первого курса"],
    sources: [{ title: "Harvard: Transfer applicants", url: "https://college.harvard.edu/admissions/apply/transfer-applicants" }, { title: "Yale: Transfer program", url: "https://admissions.yale.edu/faq/transfer-program" }],
  },
  {
    id: "transfer-home", topic: "world",
    title: { ru: "Вернуться в узбекский вуз и признать диплом", en: "Coming back to an Uzbek university and getting a degree recognised", uz: "Oʻzbekiston oliygohiga qaytish va diplomni tan oldirish" },
    text: {
      ru: "Диплом вуза из топ-1000 QS, THE или ARWU признают без экзаменов, поэтому проверь место вуза до поступления. Перевестись из зарубежного вуза в узбекский государственный в 2026 можно только на ту же или близкую специальность и через экзамен, даже если вуз в топ-1000. Уважительные причины не учитывают. Не дотянул до проходного: иногда предлагают повышенный контракт.",
      en: "A degree from a university in the QS, THE or ARWU top 1,000 is recognised without exams, so check the ranking before you enrol. Moving from a foreign university to an Uzbek state one in 2026 is only possible into the same or a related field and through an exam, even from a top-1,000 university. Personal circumstances don't count. If you miss the pass mark, a higher-priced contract is sometimes offered.",
      uz: "QS, THE yoki ARWU top-1000 dagi universitet diplomi imtihonsiz tan olinadi, shuning uchun kirishdan oldin oʻrnini tekshir. 2026-yilda xorijiy oliygohdan davlat oliygohiga oʻqishni faqat shu yoki yaqin yoʻnalishga va imtihon orqali koʻchirish mumkin, top-1000 dan boʻlsa ham. Uzrli sabablar hisobga olinmaydi. Oʻtish baliga yetmasang, baʼzan oshirilgan kontrakt taklif qilinadi.",
    },
    tags: ["признание диплома", "нострификация", "топ-1000", "вернуться", "перевод в узбекистан", "diplom tan olish", "oʻqishni koʻchirish", "nostrifikatsiya"],
    sources: [{ title: "Gov.uz: признание документов", url: "https://gov.uz/en/uzbmb/news/view/208423" }, { title: "Infoedu.uz: oʻqishni koʻchirish 2026", url: "https://infoedu.uz/xorijdan-oqishni-kochirish-2026-yilda-qanday-amalga-oshiriladi" }],
  },
  {
    id: "twelve-year-reform", topic: "world",
    title: { ru: "12-летка в Узбекистане: помогает ли она с NUS и Европой", en: "Uzbekistan's 12-year school: does it help with NUS and Europe", uz: "Oʻzbekistonda 12 yillik taʼlim: NUS va Yevropaga yordam beradimi" },
    text: {
      ru: "Двенадцатый год добавили снизу: это подготовительный класс для шестилеток, а не 12 класс. Нынешние старшеклассники по-прежнему выпускаются с 11 годами. Зачтут ли зарубежные вузы подготовительный год, пока неизвестно. Поэтому не рассчитывай на реформу: закрывай разницу экзаменами AP или A-level, foundation или вузом, который берёт после 11 классов.",
      en: "The twelfth year was added at the bottom: it is a preparatory class for six-year-olds, not a grade 12. Today's older pupils still finish with 11 years. Whether foreign universities will count the preparatory year isn't known yet. So don't rely on the reform: cover the gap with AP or A-level exams, a foundation year, or a university that takes 11 years.",
      uz: "Oʻn ikkinchi yil pastdan qoʻshildi: bu 12-sinf emas, olti yoshlilar uchun tayyorlov sinfi. Hozirgi yuqori sinf oʻquvchilari hamon 11 yil bilan bitiradi. Xorijiy universitetlar tayyorlov yilini hisobga oladimi, hali nomaʼlum. Shuning uchun islohotga ishonib qolma: farqni AP yoki A-level, foundation yoki 11 yildan keyin oladigan universitet bilan yop.",
    },
    tags: ["12 лет", "12 классов", "12-летка", "11 классов", "реформа", "12 yillik", "nus", "attestat"],
    sources: [{ title: "Kun.uz: 12-year education", url: "https://kun.uz/en/news/2025/09/09/uzbekistan-announces-transition-to-12-year-school-education" }, { title: "Spot.uz: tayyorlov sinflari", url: "https://www.spot.uz/oz/2026/02/07/preparatory-classes/" }],
  },
  {
    id: "integrity-check", topic: "strategy",
    title: { ru: "Проверяют ли вузы активности и эссе", en: "Do universities check activities and essays", uz: "Universitetlar faoliyat va esselarni tekshiradimi" },
    text: {
      ru: "Да. Brown выборочно проверяет зачисленных и просит школу подтвердить детали. ИИ там разрешён только для орфографии и грамматики. За неправду отзывают место, исключают и лишают диплома даже потом. Правило: в списке активностей пиши только то, что подтвердит учитель или ссылка. Агент, который обещает «гарантированное поступление» или пишет эссе за тебя, рискует твоим местом, а не своим.",
      en: "Yes. Brown checks a random sample of admitted students and asks schools to confirm details. AI is allowed there only for spelling and grammar. False claims can cost the offer, the place and even the degree later. A rule of thumb: list only activities that a teacher or a link can confirm. An agent who promises “guaranteed admission” or writes the essay for you is risking your place, not theirs.",
      uz: "Ha. Brown qabul qilinganlarni tanlab tekshiradi va maktabdan tafsilotlarni tasdiqlashni soʻraydi. SI u yerda faqat imlo va grammatika uchun mumkin. Yolgʻon uchun joyni qaytarib olishadi, haydashadi, hatto keyin diplomni bekor qilishadi. Qoida: faoliyat roʻyxatiga faqat oʻqituvchi yoki havola tasdiqlaydigan narsani yoz. «Kafolatlangan qabul» vaʼda qilgan yoki esseni oʻrningga yozadigan agent oʻzining emas, sening joyingni xavf ostiga qoʻyadi.",
    },
    tags: ["проверяют", "обман", "соврать", "приукрасить", "агент", "агентство", "гарантированное поступление", "fraud", "integrity", "ии эссе", "agent", "yolgʻon", "tekshiradi"],
    sources: [{ title: "Brown: Integrity in the application", url: "https://admission.brown.edu/apply/how-apply/integrity-application-process" }],
  },
  {
    id: "educationusa-uz", topic: "us",
    title: { ru: "EducationUSA: официальные консультанты по США в Узбекистане", en: "EducationUSA: official US advisers in Uzbekistan", uz: "EducationUSA: Oʻzbekistonda AQSH boʻyicha rasmiy maslahatchilar" },
    text: {
      ru: "Центры есть в Ташкенте, Карши и Намангане, а 30 ноября 2026 в Ташкенте открылся ещё один, его финансирует и El-Yurt Umidi. Прежде чем платить агентству за США, сходи туда и задай те же вопросы. Возьми с собой список вузов и вопросы о финпомощи.",
      en: "There are centres in Tashkent, Karshi and Namangan, and another opened in Tashkent on 30 November 2026, co-funded by El-Yurt Umidi. Before paying an agency for the US, go there and ask the same questions. Bring your university list and your questions about aid.",
      uz: "Markazlar Toshkent, Qarshi va Namanganda bor, 2026-yil 30-noyabrda Toshkentda yana biri ochildi, uni El-Yurt Umidi ham moliyalashtiradi. AQSH uchun agentlikka pul toʻlashdan oldin oʻsha yerga borib, shu savollarni ber. Universitetlar roʻyxati va moliyaviy yordam haqidagi savollaringni olib bor.",
    },
    tags: ["educationusa", "консультация", "агентство", "ташкент", "карши", "наманган", "maslahat", "консультант", "qarshi", "namangan"],
    sources: [{ title: "UzDaily: EducationUSA", url: "https://www.uzdaily.uz/en/fourth-educationusa-advising-centre-opens-in-tashkent/" }],
  },
  {
    id: "flex-uz", topic: "niche",
    title: { ru: "FLEX: школьный год в США для учеников из Узбекистана", en: "FLEX: a school year in the US for pupils from Uzbekistan", uz: "FLEX: oʻzbekistonlik oʻquvchilar uchun AQSHda bir oʻquv yili" },
    text: {
      ru: "Нужны гражданство Узбекистана, учёба в школе, лицее или колледже, хорошие и отличные оценки, подходящий возраст и класс. Набор открывается в конце лета или начале осени. Три тура: онлайн-анкета с тремя эссе (на неё 10 дней с начала заполнения), онлайн-тест по английскому, потом интервью и эссе на месте. Точные даты дают в соцсетях FLEX Uzbekistan. Подумай заранее, как год за границей ляжет на твой выпускной класс.",
      en: "You need Uzbek citizenship, enrolment in a school, lyceum or college, good or excellent grades, and the right age and grade. It opens in late summer or early autumn. There are three rounds: an online form with three essays (10 days once you start), an online English test, then an interview and essays in person. Exact dates appear on FLEX Uzbekistan's social media. Think ahead about how a year abroad fits with your final year.",
      uz: "Oʻzbekiston fuqaroligi, maktab, litsey yoki kollejda oʻqish, yaxshi va aʼlo baholar, mos yosh va sinf kerak. Qabul yoz oxiri yoki kuz boshida ochiladi. Uch bosqich: uchta esse bilan onlayn anketa (boshlagach 10 kun), onlayn ingliz tili testi, keyin suhbat va joyida esse. Aniq sanalar FLEX Uzbekistan ijtimoiy tarmoqlarida. Xorijdagi yil bitiruv sinfingga qanday toʻgʻri kelishini oldindan oʻyla.",
    },
    tags: ["flex", "обмен", "exchange", "american councils", "школьный обмен", "almashinuv", "future leaders"],
    sources: [{ title: "American Councils Uzbekistan: FLEX", url: "https://uzbekistan.americancouncils.org/flex-en" }],
  },
];

export const GUIDE_CARDS: KbCard[] = GUIDE.map((x) => ({ id: x.id, topic: x.topic, title: x.title.ru, text: x.text.ru, tags: x.tags, links: x.sources }));
export const guideIn = (l: Locale) => Object.fromEntries(GUIDE.map((x) => [x.id, { title: x.title[l], text: x.text[l] }]));
