import type { T3 } from "./types";

/**
 * Consultation content. The questions follow each other: the field decides the topics, what the student has close by decides
 * what we ask about it, and the field decides what to look for there. Together they collect material nobody else can write.
 */

export const TOPICS: Record<string, { q: T3; options: { id: string; label: T3 }[] }> = {
  cs: { q: ["Что в IT тянет сильнее?", "What pulls you most in computing?", "ITda seni nima koʻproq tortadi?"], options: [
    { id: "ml", label: ["ИИ и модели, которые учатся", "AI and models that learn", "AI va oʻrganadigan modellar"] },
    { id: "lang", label: ["Как машины понимают язык", "How machines understand language", "Mashinalar tilni qanday tushunadi"] },
    { id: "apps", label: ["Делать вещи, которыми пользуются", "Making things people use", "Odamlar ishlatadigan narsalar yaratish"] },
    { id: "sec", label: ["Безопасность, взлом, обман", "Security, hacking, scams", "Xavfsizlik, buzish, firibgarlik"] },
    { id: "games", label: ["Игры и симуляции", "Games and simulations", "Oʻyinlar va simulyatsiyalar"] }] },
  eng: { q: ["Что в инженерии хочется трогать руками?", "Which engineering would you get your hands on?", "Muhandislikda nimani qoʻling bilan ushlab koʻrging keladi?"], options: [
    { id: "mech", label: ["Механизмы и инструменты", "Mechanisms and tools", "Mexanizmlar va asboblar"] },
    { id: "elec", label: ["Электроника и датчики", "Electronics and sensors", "Elektronika va datchiklar"] },
    { id: "robot", label: ["Роботы и управление", "Robots and control", "Robotlar va boshqaruv"] },
    { id: "energy", label: ["Тепло и энергия", "Heat and energy", "Issiqlik va energiya"] },
    { id: "build", label: ["Здания и материалы", "Buildings and materials", "Binolar va materiallar"] }] },
  bio: { q: ["Что в медицине и биологии самое интересное?", "What is most interesting in medicine and biology?", "Tibbiyot va biologiyada eng qizigʻi nima?"], options: [
    { id: "brain", label: ["Мозг и чувства", "The brain and senses", "Miya va sezgilar"] },
    { id: "micro", label: ["Микробы и клетки", "Microbes and cells", "Mikroblar va hujayralar"] },
    { id: "public", label: ["Почему болеют люди вокруг", "Why people around me get ill", "Atrofdagilar nega kasal boʻladi"] },
    { id: "body", label: ["Тело и движение", "The body in motion", "Tana va harakat"] },
    { id: "gen", label: ["Растения, животные, эволюция", "Plants, animals, evolution", "Oʻsimliklar, hayvonlar, evolyutsiya"] }] },
  econ: { q: ["Какой вопрос про деньги интереснее?", "Which question about money is more interesting?", "Pul haqidagi qaysi savol qiziqroq?"], options: [
    { id: "behav", label: ["Почему люди тратят так странно", "Why people spend so strangely", "Odamlar nega bunday gʻalati sarflaydi"] },
    { id: "firm", label: ["Как устроен бизнес изнутри", "How a business works inside", "Biznes ichkaridan qanday ishlaydi"] },
    { id: "dev", label: ["Почему одни бедные, а другие нет", "Why some are poor and others aren't", "Nega birov kambagʻal, birov yoʻq"] },
    { id: "fin", label: ["Цены, инфляция, рынки", "Prices, inflation, markets", "Narxlar, inflyatsiya, bozorlar"] },
    { id: "mkt", label: ["Как людей заставляют хотеть", "How people are made to want things", "Odamlarda istak qanday uygʻotiladi"] }] },
  eco: { q: ["Что в природе беспокоит сильнее?", "What about nature worries you most?", "Tabiatda seni nima koʻproq tashvishga soladi?"], options: [
    { id: "water", label: ["Вода", "Water", "Suv"] },
    { id: "climate", label: ["Жара и климат", "Heat and climate", "Jazirama va iqlim"] },
    { id: "waste", label: ["Вещи, которые выбрасывают", "Things we throw away", "Tashlab yuboriladigan narsalar"] },
    { id: "bio", label: ["Животные, деревья, почва", "Animals, trees, soil", "Hayvonlar, daraxtlar, tuproq"] },
    { id: "air", label: ["Воздух, шум, энергия", "Air, noise, energy", "Havo, shovqin, energiya"] }] },
  law: { q: ["Какая несправедливость или загадка цепляет?", "Which injustice or puzzle hooks you?", "Qaysi adolatsizlik yoki jumboq seni qiziqtiradi?"], options: [
    { id: "rights", label: ["Люди не знают своих прав", "People don't know their rights", "Odamlar oʻz huquqini bilmaydi"] },
    { id: "justice", label: ["Как честно решать споры", "How to settle disputes fairly", "Nizoni qanday adolatli hal qilish"] },
    { id: "gov", label: ["Кто и как принимает решения", "Who decides, and how", "Kim va qanday qaror qabul qiladi"] },
    { id: "intl", label: ["Отношения между странами", "Relations between countries", "Davlatlar oʻrtasidagi munosabatlar"] },
    { id: "hist", label: ["Откуда взялись правила", "Where the rules came from", "Qoidalar qayerdan kelgan"] }] },
  psy: { q: ["Что в людях хочется разгадать?", "What about people do you want to figure out?", "Odamlardagi qaysi sirni ochging keladi?"], options: [
    { id: "mind", label: ["Память, внимание, решения", "Memory, attention, decisions", "Xotira, diqqat, qarorlar"] },
    { id: "emo", label: ["Страх, злость, радость", "Fear, anger, joy", "Qoʻrquv, jahl, quvonch"] },
    { id: "learn", label: ["Как люди учатся", "How people learn", "Odamlar qanday oʻrganadi"] },
    { id: "social", label: ["Как на нас влияют другие", "How others influence us", "Boshqalar bizga qanday taʼsir qiladi"] },
    { id: "child", label: ["Дети", "Children", "Bolalar"] }] },
  art: { q: ["Через что ты говоришь лучше всего?", "What do you speak through best?", "Fikringni nima orqali yaxshiroq aytasan?"], options: [
    { id: "visual", label: ["Рисунок, графика, шрифт", "Drawing, graphics, type", "Rasm, grafika, shrift"] },
    { id: "film", label: ["Видео, фото, истории", "Video, photo, stories", "Video, foto, hikoyalar"] },
    { id: "arch", label: ["Пространство и архитектура", "Space and architecture", "Makon va arxitektura"] },
    { id: "fashion", label: ["Ткань, одежда, предметы", "Textiles, clothes, objects", "Mato, kiyim, buyumlar"] },
    { id: "sound", label: ["Звук", "Sound", "Tovush"] }] },
  math: { q: ["Какая задача затягивает на час?", "Which problem can swallow an hour?", "Qaysi masala seni bir soatga band qila oladi?"], options: [
    { id: "stat", label: ["Случайность и данные", "Chance and data", "Tasodif va maʼlumotlar"] },
    { id: "geom", label: ["Формы и симметрия", "Shapes and symmetry", "Shakllar va simmetriya"] },
    { id: "opt", label: ["Найти лучший вариант", "Finding the best option", "Eng yaxshi variantni topish"] },
    { id: "phys", label: ["Почему физический мир такой", "Why the physical world is so", "Fizik olam nega shunday"] },
    { id: "model", label: ["Описать жизнь формулой", "Describing life with a formula", "Hayotni formula bilan yozish"] }] },
};

/** What the student has close by and most applicants don't. ask/ph: the follow-up about it. own: why nobody can copy the idea. */
export interface World { id: string; label: T3; ask: T3; ph: T3; own: T3 }
export const WORLDS: World[] = [
  { id: "trade", label: ["Рынок, магазин, семейное дело", "A market, a shop, a family business", "Bozor, doʻkon, oilaviy biznes"],
    ask: ["Чем там торгуют и кого из продавцов ты знаешь?", "What is sold there, and which sellers do you know?", "U yerda nima sotiladi va qaysi sotuvchini taniysan?"],
    ph: ["Например: у дяди прилавок со специями, по субботам я помогаю", "e.g. my uncle has a spice stall and I help on Saturdays", "Masalan: amakimning ziravor doʻkoni bor, shanba kunlari yordam beraman"],
    own: ["Чтобы собрать эти данные, нужен свой человек за прилавком. У тебя он есть, в интернете таких записей нет.", "You need someone you know behind the counter to get this data. You have them, and it isn't online.", "Bu maʼlumot uchun peshtaxta ortida tanish odam kerak. Senda u bor, internetda esa bunday yozuvlar yoʻq."] },
  { id: "land", label: ["Участок, огород, животные, село", "Land, a garden, animals, a village", "Tomorqa, bogʻ, hayvonlar, qishloq"],
    ask: ["Что там растёт или живёт и кто за этим ухаживает?", "What grows or lives there, and who looks after it?", "U yerda nima oʻsadi yoki yashaydi va kim qaraydi?"],
    ph: ["Например: дедушка выращивает виноград, воду дают раз в неделю", "e.g. my grandfather grows grapes; water comes once a week", "Masalan: bobom uzum yetishtiradi, suv haftada bir marta keladi"],
    own: ["Для этого нужен целый сезон на одном и том же участке. У тебя он за дверью.", "This takes a season on the same plot of land. Yours is outside the door.", "Buning uchun bitta yerda butun mavsum kerak. Seniki eshik ortida turibdi."] },
  { id: "care", label: ["Врач, медсестра или больной человек в семье", "A doctor, nurse or ill relative in the family", "Oilada shifokor, hamshira yoki bemor bor"],
    ask: ["Что ты видишь вблизи, чего не видят другие? Без имён и диагнозов", "What do you see up close that others don't? No names or diagnoses", "Boshqalar koʻrmaydigan nimani yaqindan koʻrasan? Ism va tashxislarsiz"],
    ph: ["Например: мама медсестра, дома говорит, что люди путают таблетки", "e.g. my mum is a nurse and says people mix up their pills", "Masalan: onam hamshira, odamlar dorilarni adashtirishini aytadi"],
    own: ["Ты видишь это вблизи и можешь спросить медика напрямую. Большинство пишет о медицине по статьям.", "You see this up close and can ask a clinician directly. Most people write about medicine from articles.", "Sen buni yaqindan koʻrasan va shifokordan toʻgʻridan-toʻgʻri soʻray olasan. Koʻpchilik tibbiyot haqida maqolalardan yozadi."] },
  { id: "food", label: ["Кухня, пекарня, кафе, домашние рецепты", "A kitchen, bakery, café, home recipes", "Oshxona, novvoyxona, kafe, uy retseptlari"],
    ask: ["Что там готовят и чем это отличается от других?", "What is made there, and how is it different?", "U yerda nima tayyorlanadi va boshqalardan farqi nima?"],
    ph: ["Например: бабушка печёт лепёшки в тандыре и никогда не взвешивает муку", "e.g. my grandmother bakes in a clay oven and never weighs flour", "Masalan: buvim tandirda non yopadi va unni hech qachon tortmaydi"],
    own: ["Материал лежит на твоей кухне: рецепт, человек и способ, которых нет в книгах.", "The material is in your kitchen: a recipe, a person and a method no book has.", "Material sening oshxonangda: kitoblarda yoʻq retsept, odam va usul."] },
  { id: "craft", label: ["Мастерская, ремесло, ремонт, шитьё", "A workshop, craft, repairs, sewing", "Ustaxona, hunar, taʼmirlash, tikuvchilik"],
    ask: ["Какое это ремесло и что мастер умеет лучше всех?", "Which craft is it, and what does the maker do better than anyone?", "Bu qaysi hunar va usta nimani hammadan yaxshi qiladi?"],
    ph: ["Например: отец чинит машины и слышит поломку по звуку", "e.g. my father repairs cars and hears a fault by its sound", "Masalan: otam mashina tuzatadi va nosozlikni tovushidan biladi"],
    own: ["Мастер пустит тебя к работе и ответит на глупые вопросы. Постороннего он бы не пустил.", "The maker will let you watch and answer your silly questions. A stranger wouldn't get in.", "Usta seni ishiga qoʻyadi va savollaringga javob beradi. Begonani qoʻymagan boʻlardi."] },
  { id: "sport", label: ["Спорт, секция, команда", "Sport, a club, a team", "Sport, toʻgarak, jamoa"],
    ask: ["Какой спорт, сколько лет и какая у тебя роль?", "Which sport, how long, and what is your role?", "Qaysi sport, necha yildan beri va sening oʻrning qanday?"],
    ph: ["Например: шесть лет занимаюсь борьбой, помогаю тренеру с младшими", "e.g. six years of wrestling, I help coach the younger ones", "Masalan: olti yildan beri kurash, murabbiyga kichiklar bilan yordam beraman"],
    own: ["Команда тебе доверяет, поэтому люди согласятся на замеры каждую неделю.", "The team trusts you, so people will agree to be measured every week.", "Jamoa senga ishonadi, shuning uchun odamlar har hafta oʻlchovga rozi boʻladi."] },
  { id: "stage", label: ["Музыка, танец, театр, праздники", "Music, dance, theatre, celebrations", "Musiqa, raqs, teatr, toʻylar"],
    ask: ["На чём играешь или что исполняешь и где это звучит?", "What do you play or perform, and where?", "Nima chalasan yoki ijro etasan va qayerda?"],
    ph: ["Например: играю на дойре, выступаем на свадьбах", "e.g. I play the frame drum and we perform at weddings", "Masalan: doira chalaman, toʻylarda chiqamiz"],
    own: ["Чтобы услышать эту деталь, нужно самому стоять на сцене. Исследователь со стороны её пропустит.", "You have to stand on that stage to notice this detail. An outside researcher would miss it.", "Bu tafsilotni sezish uchun sahnada oʻzing turishing kerak. Chetdan kelgan tadqiqotchi uni oʻtkazib yuboradi."] },
  { id: "screen", label: ["Игры, чаты, онлайн-сообщества", "Games, chats, online communities", "Oʻyinlar, chatlar, onlayn hamjamiyatlar"],
    ask: ["В какой игре или сообществе ты свой человек?", "In which game or community are you an insider?", "Qaysi oʻyin yoki hamjamiyatda sen oʻz odamisan?"],
    ph: ["Например: админ чата на две тысячи человек, играю в Dota с 12 лет", "e.g. I admin a chat of two thousand and have played Dota since I was 12", "Masalan: ikki ming kishilik chat adminiman, 12 yoshdan Dota oʻynayman"],
    own: ["Ты знаешь это сообщество изнутри: язык, правила, людей. Со стороны данные выглядят как шум.", "You know this community from inside: its language, rules and people. To an outsider the data is noise.", "Sen bu hamjamiyatni ichidan bilasan: tili, qoidalari, odamlari. Chetdan qaraganga bu maʼlumot shovqin boʻlib koʻrinadi."] },
  { id: "elders", label: ["Старшие, семейные истории, диалект", "Elders, family stories, a dialect", "Keksalar, oila hikoyalari, sheva"],
    ask: ["Кто этот человек и что он помнит или умеет, чего уже почти никто не умеет?", "Who is this person, and what do they remember or do that almost nobody can now?", "Bu odam kim va endi deyarli hech kim bilmaydigan nimani eslaydi yoki biladi?"],
    ph: ["Например: прабабушка говорит на диалекте и знает старые приметы о погоде", "e.g. my great-grandmother speaks a dialect and knows old weather signs", "Masalan: katta buvim shevada gapiradi va eski ob-havo alomatlarini biladi"],
    own: ["Эти люди расскажут всё тебе, а не незнакомцу с диктофоном. И времени на это не бесконечно много.", "These people will tell you, not a stranger with a recorder. And there isn't endless time for it.", "Bu odamlar begonaga emas, senga aytib beradi. Buning vaqti ham cheksiz emas."] },
  { id: "school", label: ["Школа, младшие, те, кого ты учишь", "School, younger kids, people you teach", "Maktab, kichiklar, sen oʻrgatadiganlar"],
    ask: ["Кого и чему ты учишь или что в школе знаешь лучше взрослых?", "Whom do you teach and what, or what do you know about school better than adults?", "Kimga nimani oʻrgatasan yoki maktabda nimani kattalardan yaxshi bilasan?"],
    ph: ["Например: объясняю младшему брату дроби, он всегда ошибается одинаково", "e.g. I explain fractions to my brother and he always slips in the same place", "Masalan: ukamga kasrlarni tushuntiraman, u doim bir xil xato qiladi"],
    own: ["Взрослым ученики так не ответят. Ты внутри и видишь то, что исчезает, когда входит учитель.", "Students won't answer adults like this. You're inside and see what vanishes when a teacher walks in.", "Oʻquvchilar kattalarga bunday javob bermaydi. Sen ichkaridasan va oʻqituvchi kirganda yoʻqoladigan narsani koʻrasan."] },
  { id: "street", label: ["Мой район, дорога, транспорт, двор", "My district, roads, transport, courtyard", "Mahallam, yoʻl, transport, hovli"],
    ask: ["Какое это место и сколько раз в неделю ты там бываешь?", "Which place is it, and how many times a week are you there?", "Bu qaysi joy va haftasiga necha marta u yerda boʻlasan?"],
    ph: ["Например: старый квартал у вокзала, каждый день еду оттуда на автобусе", "e.g. an old quarter by the station; I take the bus there every day", "Masalan: vokzal yonidagi eski mahalla, har kuni u yerdan avtobusda ketaman"],
    own: ["Ты проходишь здесь каждый день и можешь собирать данные месяцами, а не за одну поездку.", "You pass here every day and can collect data for months, not in one visit.", "Sen bu yerdan har kuni oʻtasan va maʼlumotni bir kelishda emas, oylab yigʻa olasan."] },
];

/** What a person from the field would look for there. */
export const NOTICE: Record<string, { q: T3; ph: T3 }> = {
  cs: { q: ["Что там люди делают по чутью, хотя это мог бы делать алгоритм? Где он точно ошибётся?", "What do people there do by instinct that an algorithm might do? Where would it surely fail?", "U yerda odamlar nimani sezgi bilan qiladi, garchi algoritm ham qila olsa? U qayerda albatta adashadi?"], ph: ["Например: он сразу видит, кто купит, а кто просто смотрит", "e.g. he can tell at once who will buy and who is just looking", "Masalan: kim olishini, kim shunchaki qarayotganini darrov biladi"] },
  eng: { q: ["Что там ломается, мешает или сделано неудобно, а все терпят?", "What breaks, gets in the way or is awkward there, and everyone puts up with it?", "U yerda nima buziladi, xalaqit beradi yoki noqulay, hamma esa chidaydi?"], ph: ["Например: ручку крана держат верёвкой уже три года", "e.g. the tap handle has been held with string for three years", "Masalan: joʻmrak dastasi uch yildan beri ip bilan bogʻlangan"] },
  bio: { q: ["Что с телом, растениями или едой там происходит так, что никто не может объяснить?", "What happens there to bodies, plants or food that nobody can explain?", "U yerda tana, oʻsimlik yoki ovqat bilan hech kim tushuntira olmaydigan nima boʻladi?"], ph: ["Например: в одном углу двора помидоры всегда вянут", "e.g. tomatoes always wilt in one corner of the yard", "Masalan: hovlining bir burchagida pomidor doim soʻliydi"] },
  econ: { q: ["Где там люди платят, торгуются или тратят время так, что это выглядит нелогично?", "Where do people there pay, bargain or spend time in a way that looks illogical?", "U yerda odamlar qayerda mantiqsiz toʻlaydi, savdolashadi yoki vaqt sarflaydi?"], ph: ["Например: едут через весь город ради скидки меньше цены проезда", "e.g. they cross the city for a discount smaller than the fare", "Masalan: yoʻl kirasidan kam chegirma uchun butun shaharni kesib oʻtishadi"] },
  eco: { q: ["Что там тратят, выбрасывают или теряют, а старшие помнят это другим?", "What is wasted, thrown away or lost there that elders remember differently?", "U yerda nima isrof qilinadi, tashlanadi yoki yoʻqolmoqda, kattalar esa boshqacha eslaydi?"], ph: ["Например: раньше у арыка были лягушки, теперь тихо", "e.g. there used to be frogs by the ditch; now it is quiet", "Masalan: ilgari ariqda qurbaqalar bor edi, endi jimjit"] },
  law: { q: ["Какое неписаное правило там все соблюдают? Кому оно выгодно?", "Which unwritten rule does everyone follow there? Whom does it benefit?", "U yerda hamma amal qiladigan qaysi yozilmagan qoida bor? U kimga foydali?"], ph: ["Например: место на рынке передают только своим", "e.g. a place at the market is passed on only to insiders", "Masalan: bozordagi joy faqat oʻzinikilarga beriladi"] },
  psy: { q: ["Что люди там говорят одно, а делают другое? Приведи случай", "Where do people there say one thing and do another? Give one case", "U yerda odamlar nimada boshqacha gapirib, boshqacha ish qiladi? Bitta voqea ayt"], ph: ["Например: все говорят «я не волнуюсь» и по пять раз проверяют форму", "e.g. everyone says “I'm not nervous” and checks their kit five times", "Masalan: hamma «hayajonlanmayapman» deydi-yu, formasini besh marta tekshiradi"] },
  art: { q: ["Какая деталь там красивая или странная, но её никто не замечает?", "Which detail there is beautiful or strange, yet nobody notices it?", "U yerda qaysi tafsilot chiroyli yoki gʻalati, lekin hech kim sezmaydi?"], ph: ["Например: на каждом прилавке свои цифры, как почерк", "e.g. every stall has its own way of drawing numbers, like handwriting", "Masalan: har bir peshtaxtaning raqamlari oʻzicha, xuddi dastxatdek"] },
  math: { q: ["Что там повторяется, колеблется или кажется случайным? Что хочется посчитать?", "What repeats, fluctuates or seems random there? What would you like to count?", "U yerda nima takrorlanadi, oʻzgarib turadi yoki tasodifdek tuyuladi? Nimani sanaging keladi?"], ph: ["Например: автобусы всегда приходят по два", "e.g. buses always arrive in pairs", "Masalan: avtobuslar doim ikkitadan keladi"] },
};
