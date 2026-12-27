/**
 * Extra facts and links for every university. Generated from Wikidata (CC0) and
 * Wikimedia Commons on 2026-12-20. Photos: Wikimedia Commons, free licences, credited via `ph`.
 * w=website f=founded s=students st=academic staff c=[lat,lon] m=motto d=description ru=Russian name
 * wk=Wikipedia links q=Wikidata id so=[network,url][] ph=photo credit
 */
export interface UniExtra {
  w?: string; f?: number; s?: number; st?: number; c?: [number, number]; m?: string;
  d?: { ru?: string | null; en?: string | null }; ru?: string; wk?: { ru?: string | null; en?: string | null }; q?: string;
  so?: [string, string][]; ph?: { by: string; lic: string; src: string };
}
export const UNI_EXTRA: Record<string, UniExtra> = {
"mit": {
"w": "https://mit.edu",
"f": 1861,
"s": 11836,
"st": 14032,
"c": [
42.35972,
-71.09194
],
"m": "mens et manus",
"d": {
"ru": "университет и исследовательский центр в Кембридже, штат Массачусетс, США",
"en": "private university in Cambridge, Massachusetts, USA"
},
"ru": "Массачусетский технологический институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/Massachusetts_Institute_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D1%81%D1%81%D0%B0%D1%87%D1%83%D1%81%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82"
},
"q": "Q49108",
"so": [
[
"instagram",
"https://www.instagram.com/mitpics/"
],
[
"x",
"https://x.com/mit"
],
[
"youtube",
"https://www.youtube.com/channel/UCFe-pfe0a9bDvWy74Jd7vFg"
],
[
"linkedin",
"https://www.linkedin.com/company/mit/"
],
[
"facebook",
"https://www.facebook.com/MITnews"
],
[
"reddit",
"https://www.reddit.com/r/mit/"
]
]
},
"imperial": {
"w": "https://www.imperial.ac.uk/",
"f": 1907,
"s": 17565,
"st": 7705,
"c": [
51.49831,
-0.17688
],
"m": "Scientia imperii decus et tutamen",
"d": {
"ru": null,
"en": "public research university located in London, United Kingdom"
},
"ru": "Имперский колледж Лондона",
"wk": {
"en": "https://en.wikipedia.org/wiki/Imperial_College_London",
"ru": "https://ru.wikipedia.org/wiki/%D0%98%D0%BC%D0%BF%D0%B5%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%B4%D0%B6_%D0%9B%D0%BE%D0%BD%D0%B4%D0%BE%D0%BD%D0%B0"
},
"q": "Q189022",
"so": [
[
"instagram",
"https://www.instagram.com/imperialcollege/"
],
[
"x",
"https://x.com/imperialcollege"
],
[
"youtube",
"https://www.youtube.com/channel/UCcRV5FPxxWFdS4Fjnk9FQvA"
],
[
"linkedin",
"https://www.linkedin.com/company/imperial-college-london/"
],
[
"facebook",
"https://www.facebook.com/imperialcollegelondon"
],
[
"reddit",
"https://www.reddit.com/r/imperial/"
]
]
},
"stanford": {
"w": "https://stanford.edu",
"f": 1885,
"s": 17246,
"st": 16673,
"c": [
37.4275,
-122.17028
],
"m": "Die Luft der Freiheit weht",
"d": {
"ru": "частный университет в штате Калифорния (США)",
"en": "private research university in Stanford, California, USA"
},
"ru": "Стэнфордский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Stanford_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D1%82%D1%8D%D0%BD%D1%84%D0%BE%D1%80%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q41506",
"so": [
[
"instagram",
"https://www.instagram.com/stanford/"
],
[
"x",
"https://x.com/stanford"
],
[
"youtube",
"https://www.youtube.com/channel/UC-EnprmCZ3OXyAoG7vjVNCA"
],
[
"linkedin",
"https://www.linkedin.com/company/stanford-university/"
],
[
"facebook",
"https://www.facebook.com/stanford"
],
[
"tiktok",
"https://www.tiktok.com/@stanford"
],
[
"reddit",
"https://www.reddit.com/r/stanford/"
]
]
},
"oxford": {
"w": "https://ox.ac.uk/",
"f": 1096,
"s": 19791,
"c": [
51.755,
-1.255
],
"m": "Dominus illuminatio mea",
"d": {
"ru": "университет в городе Оксфорд, Англия, Великобритания",
"en": "collegiate research university in Oxford, England"
},
"ru": "Оксфордский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Oxford",
"ru": "https://ru.wikipedia.org/wiki/%D0%9E%D0%BA%D1%81%D1%84%D0%BE%D1%80%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q34433",
"so": [
[
"instagram",
"https://www.instagram.com/oxford_uni/"
],
[
"x",
"https://x.com/uniofoxford"
],
[
"youtube",
"https://www.youtube.com/channel/UCK8f1CUe8y403u3b0gCINww"
],
[
"linkedin",
"https://www.linkedin.com/company/oxforduni/"
],
[
"facebook",
"https://www.facebook.com/the.university.of.oxford"
],
[
"reddit",
"https://www.reddit.com/r/oxforduni/"
]
]
},
"harvard": {
"w": "https://www.harvard.edu",
"f": 1636,
"s": 24555,
"c": [
42.37444,
-71.11694
],
"m": "Veritas",
"d": {
"ru": "университет в Кембридже, Массачусетс, США; один из самых известных университетов США и всего мира",
"en": "private university in Cambridge, Massachusetts"
},
"ru": "Гарвардский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Harvard_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%B0%D1%80%D0%B2%D0%B0%D1%80%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q13371",
"so": [
[
"instagram",
"https://www.instagram.com/harvard/"
],
[
"x",
"https://x.com/Harvard"
],
[
"youtube",
"https://www.youtube.com/channel/UCLv7Gzc3VTO6ggFlXY0sOyw"
],
[
"linkedin",
"https://www.linkedin.com/company/harvard-university/"
],
[
"facebook",
"https://www.facebook.com/Harvard"
],
[
"reddit",
"https://www.reddit.com/r/harvard/"
]
]
},
"cambridge": {
"w": "https://www.cam.ac.uk/",
"f": 1209,
"s": 18977,
"c": [
52.20536,
0.11316
],
"m": "Hinc lucem et pocula sacra",
"d": {
"ru": "университет в Великобритании",
"en": "collegiate public research university in Cambridge, England, United Kingdom"
},
"ru": "Кембриджский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Cambridge",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B5%D0%BC%D0%B1%D1%80%D0%B8%D0%B4%D0%B6%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q35794",
"so": [
[
"instagram",
"https://www.instagram.com/cambridgeuniversity/"
],
[
"x",
"https://x.com/Cambridge_Uni"
],
[
"youtube",
"https://www.youtube.com/channel/UCc5vZEM1MLUzCrg_aZIJdeA"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-cambridge/"
],
[
"facebook",
"https://www.facebook.com/cambridge.university"
],
[
"reddit",
"https://www.reddit.com/r/cambridge_uni/"
]
]
},
"caltech": {
"w": "https://caltech.edu",
"f": 1891,
"s": 2397,
"st": 979,
"c": [
34.1385,
-118.1244
],
"m": "The truth shall make you free",
"d": {
"ru": null,
"en": "private research university located in Pasadena, California, USA"
},
"ru": "Калифорнийский технологический институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/California_Institute_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82"
},
"q": "Q161562",
"so": [
[
"instagram",
"https://www.instagram.com/caltechedu/"
],
[
"x",
"https://x.com/caltech"
],
[
"youtube",
"https://www.youtube.com/channel/UClGTZDyz3CSl92TgDqIr0nw"
],
[
"facebook",
"https://www.facebook.com/californiainstituteoftechnology"
],
[
"reddit",
"https://www.reddit.com/r/Caltech/"
]
]
},
"eth": {
"w": "https://www.ethz.ch/",
"f": 1855,
"s": 23420,
"c": [
47.37645,
8.54785
],
"d": {
"ru": "высшее учебное заведение в городе Цюрих, Швейцария",
"en": "public research university in Zurich"
},
"ru": "Швейцарская высшая техническая школа Цюриха",
"wk": {
"en": "https://en.wikipedia.org/wiki/ETH_Zurich",
"ru": "https://ru.wikipedia.org/wiki/%D0%A8%D0%B2%D0%B5%D0%B9%D1%86%D0%B0%D1%80%D1%81%D0%BA%D0%B0%D1%8F_%D0%B2%D1%8B%D1%81%D1%88%D0%B0%D1%8F_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0%D1%8F_%D1%88%D0%BA%D0%BE%D0%BB%D0%B0_%D0%A6%D1%8E%D1%80%D0%B8%D1%85%D0%B0"
},
"q": "Q11942",
"so": [
[
"instagram",
"https://www.instagram.com/ethzurich/"
],
[
"x",
"https://x.com/ETH"
],
[
"youtube",
"https://www.youtube.com/channel/UCRNo2gqj3GiHlmT_OnqkouA"
],
[
"linkedin",
"https://www.linkedin.com/company/eth-zurich/"
],
[
"facebook",
"https://www.facebook.com/eth"
],
[
"tiktok",
"https://www.tiktok.com/@ethzurich"
],
[
"reddit",
"https://www.reddit.com/r/ethz/"
]
]
},
"ucl": {
"w": "https://www.ucl.ac.uk",
"f": 1826,
"s": 23250,
"st": 12830,
"c": [
51.52472,
-0.13361
],
"m": "Cuncti adsint meritaeque expectent praemia palmae.",
"d": {
"ru": "вуз, входящий в состав Лондонского университета",
"en": "public research university in London, England, United Kingdom"
},
"ru": "Университетский колледж Лондона",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_College_London",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%B4%D0%B6_%D0%9B%D0%BE%D0%BD%D0%B4%D0%BE%D0%BD%D0%B0"
},
"q": "Q193196",
"so": [
[
"instagram",
"https://www.instagram.com/ucl/"
],
[
"x",
"https://x.com/ucl"
],
[
"youtube",
"https://www.youtube.com/channel/UC4jcptjdFE31PnI7a2yfXIw"
],
[
"linkedin",
"https://www.linkedin.com/company/university-college-london/"
],
[
"facebook",
"https://www.facebook.com/uclofficial"
],
[
"tiktok",
"https://www.tiktok.com/@uclofficial"
],
[
"reddit",
"https://www.reddit.com/r/ucl/"
]
]
},
"nus": {
"w": "https://nus.edu.sg",
"f": 1905,
"s": 30098,
"st": 19029,
"c": [
1.29556,
103.77667
],
"d": {
"ru": null,
"en": "autonomous research university in Singapore"
},
"ru": "Национальный университет Сингапура",
"wk": {
"en": "https://en.wikipedia.org/wiki/National_University_of_Singapore",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A1%D0%B8%D0%BD%D0%B3%D0%B0%D0%BF%D1%83%D1%80%D0%B0"
},
"q": "Q738236",
"so": [
[
"instagram",
"https://www.instagram.com/nus_singapore/"
],
[
"x",
"https://x.com/NUSingapore"
],
[
"youtube",
"https://www.youtube.com/channel/UChXZqIuwcw-vVCLSyqqUNfA"
],
[
"facebook",
"https://www.facebook.com/nus.singapore"
],
[
"reddit",
"https://www.reddit.com/r/nus/"
]
]
},
"hku": {
"w": "https://hku.hk",
"f": 1911,
"s": 21652,
"c": [
22.28417,
114.13778
],
"m": "Sapientia et Virtus",
"d": {
"ru": null,
"en": "public research university in Hong Kong established in 1911"
},
"ru": "Гонконгский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Hong_Kong",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D0%BD%D0%BA%D0%BE%D0%BD%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q15568",
"so": [
[
"instagram",
"https://www.instagram.com/hkuniversity/"
],
[
"x",
"https://x.com/HKUniversity"
],
[
"youtube",
"https://www.youtube.com/channel/UCvZ4seZaqaO_A_WPfL-d9WQ"
],
[
"facebook",
"https://www.facebook.com/hkuofficial"
],
[
"reddit",
"https://www.reddit.com/r/UniversityOfHongKong/"
]
]
},
"ntu": {
"w": "https://ntu.edu.sg",
"f": 1991,
"st": 8331,
"c": [
1.34472,
103.68139
],
"d": {
"ru": null,
"en": "autonomous university in Singapore"
},
"ru": "Наньянский технологический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Nanyang_Technological_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BD%D1%8C%D1%8F%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q721064",
"so": [
[
"instagram",
"https://www.instagram.com/ntu_sg/"
],
[
"x",
"https://x.com/ntusg"
],
[
"youtube",
"https://www.youtube.com/channel/UC7ggK2wDrW6pIbKmvOrA_Kw"
],
[
"linkedin",
"https://www.linkedin.com/company/165091/"
],
[
"facebook",
"https://www.facebook.com/NTUsg"
],
[
"reddit",
"https://www.reddit.com/r/NTU/"
]
]
},
"pku": {
"w": "https://pku.edu.cn",
"f": 1898,
"s": 44730,
"st": 11337,
"c": [
39.98972,
116.30528
],
"d": {
"ru": null,
"en": "university in Beijing, China"
},
"ru": "Пекинский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Peking_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D0%B5%D0%BA%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q16952",
"so": [
[
"instagram",
"https://www.instagram.com/pku1898/"
],
[
"x",
"https://x.com/PKU1898"
],
[
"youtube",
"https://www.youtube.com/channel/UCE4U908y-nBHcNazDnX0xvw"
],
[
"linkedin",
"https://www.linkedin.com/company/peking-university/"
],
[
"facebook",
"https://www.facebook.com/PKU1898"
]
]
},
"tsinghua": {
"w": "https://www.tsinghua.edu.cn",
"f": 1911,
"c": [
40,
116.32667
],
"m": "自强不息，厚德载物",
"d": {
"ru": null,
"en": "public university in Beijing, China"
},
"ru": "Университет Цинхуа",
"wk": {
"en": "https://en.wikipedia.org/wiki/Tsinghua_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A6%D0%B8%D0%BD%D1%85%D1%83%D0%B0"
},
"q": "Q16955",
"so": [
[
"instagram",
"https://www.instagram.com/tsinghua_uni/"
],
[
"x",
"https://x.com/tsinghua_uni"
],
[
"youtube",
"https://www.youtube.com/channel/UCBQfynxNKHvKjGPOJXYQqzQ"
],
[
"linkedin",
"https://www.linkedin.com/company/tsinghua-university/"
],
[
"facebook",
"https://www.facebook.com/Tsinghua"
]
]
},
"upenn": {
"w": "https://upenn.edu",
"f": 1740,
"s": 24699,
"st": 19456,
"c": [
39.95194,
-75.19361
],
"d": {
"ru": "частный исследовательский университет в Филадельфии (штат Пенсильвания, США)",
"en": "private research university in Philadelphia, Pennsylvania, United States"
},
"ru": "Пенсильванский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Pennsylvania",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D0%B5%D0%BD%D1%81%D0%B8%D0%BB%D1%8C%D0%B2%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49117",
"so": [
[
"instagram",
"https://www.instagram.com/uofpenn/"
],
[
"x",
"https://x.com/Penn"
],
[
"youtube",
"https://www.youtube.com/channel/UCZuzhTcxpJZ1VEJ5s9H9MdA"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-pennsylvania/"
],
[
"facebook",
"https://www.facebook.com/UnivPennsylvania"
],
[
"reddit",
"https://www.reddit.com/r/UPenn/"
]
]
},
"cornell": {
"w": "https://cornell.edu",
"f": 1865,
"s": 24900,
"st": 11062,
"c": [
42.44917,
-76.48389
],
"m": "I would found an institution where any person can find instruction in any study",
"d": {
"ru": null,
"en": "private and statutory land-grant research university in Ithaca, New York, USA"
},
"ru": "Корнеллский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Cornell_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%BD%D0%B5%D0%BB%D0%BB%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49115",
"so": [
[
"instagram",
"https://www.instagram.com/cornelluniversity/"
],
[
"x",
"https://x.com/Cornell"
],
[
"youtube",
"https://www.youtube.com/channel/UCfTfuTTALrsxUWjisrdOWtA"
],
[
"linkedin",
"https://www.linkedin.com/company/cornell-university/"
],
[
"facebook",
"https://www.facebook.com/Cornell"
],
[
"reddit",
"https://www.reddit.com/r/Cornell/"
]
]
},
"yale": {
"w": "https://yale.edu",
"f": 1701,
"s": 14429,
"st": 3619,
"c": [
41.31111,
-72.92667
],
"m": "Lux et Veritas",
"d": {
"ru": "университет в Нью-Хейвене, Коннектикут, США",
"en": "private university in New Haven, Connecticut"
},
"ru": "Йельский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Yale_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%99%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49112",
"so": [
[
"instagram",
"https://www.instagram.com/yale/"
],
[
"x",
"https://x.com/Yale"
],
[
"youtube",
"https://www.youtube.com/channel/UCSh-dNnqe1agUSzPM01LgBA"
],
[
"linkedin",
"https://www.linkedin.com/company/yale-university/"
],
[
"facebook",
"https://www.facebook.com/YaleUniversity"
],
[
"reddit",
"https://www.reddit.com/r/yale/"
]
]
},
"cuhk": {
"w": "https://cuhk.edu.hk",
"f": 1963,
"s": 19861,
"c": [
22.41972,
114.20679
],
"m": "博文約禮",
"d": {
"ru": null,
"en": "public research university in Hong Kong established in 1963"
},
"ru": "Китайский университет Гонконга",
"wk": {
"en": "https://en.wikipedia.org/wiki/Chinese_University_of_Hong_Kong",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B8%D1%82%D0%B0%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%93%D0%BE%D0%BD%D0%BA%D0%BE%D0%BD%D0%B3%D0%B0"
},
"q": "Q15570",
"so": [
[
"instagram",
"https://www.instagram.com/thechineseuniversityofhongkong/"
],
[
"x",
"https://x.com/cuhkofficial"
],
[
"youtube",
"https://www.youtube.com/channel/UCeG0cjZClabYTnYZldpCNwQ"
],
[
"linkedin",
"https://www.linkedin.com/company/the-chinese-university-of-hong-kong/"
],
[
"facebook",
"https://www.facebook.com/CUHKofficial"
],
[
"reddit",
"https://www.reddit.com/r/cuhk/"
],
[
"telegram",
"https://t.me/cuhkofficialnews"
]
]
},
"unsw": {
"w": "https://www.unsw.edu.au/",
"f": 1949,
"s": 63864,
"st": 3251,
"c": [
-33.91692,
151.23251
],
"d": {
"ru": null,
"en": "public research university in Kensington, Sydney, Australia"
},
"ru": "Университет Нового Южного Уэльса",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_New_South_Wales",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9D%D0%BE%D0%B2%D0%BE%D0%B3%D0%BE_%D0%AE%D0%B6%D0%BD%D0%BE%D0%B3%D0%BE_%D0%A3%D1%8D%D0%BB%D1%8C%D1%81%D0%B0"
},
"q": "Q734764",
"so": [
[
"instagram",
"https://www.instagram.com/unsw/"
],
[
"x",
"https://x.com/UNSW"
],
[
"youtube",
"https://www.youtube.com/channel/UCGlpjRTn0sFRbgm_BMledhg"
],
[
"linkedin",
"https://www.linkedin.com/company/unsw/"
],
[
"facebook",
"https://www.facebook.com/unsw"
],
[
"tiktok",
"https://www.tiktok.com/@unsw"
],
[
"reddit",
"https://www.reddit.com/r/unsw/"
]
]
},
"jhu": {
"w": "https://jhu.edu",
"f": 1876,
"s": 21186,
"st": 19469,
"c": [
39.32889,
-76.62056
],
"m": "Veritas vos liberabit",
"d": {
"ru": "университет в Балтиморе, Мэриленд, США",
"en": "private university in Baltimore, Maryland, USA"
},
"ru": "Университет Джонса Хопкинса",
"wk": {
"en": "https://en.wikipedia.org/wiki/Johns_Hopkins_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%94%D0%B6%D0%BE%D0%BD%D1%81%D0%B0_%D0%A5%D0%BE%D0%BF%D0%BA%D0%B8%D0%BD%D1%81%D0%B0"
},
"q": "Q193727",
"so": [
[
"instagram",
"https://www.instagram.com/johnshopkinsu/"
],
[
"x",
"https://x.com/JohnsHopkins"
],
[
"youtube",
"https://www.youtube.com/channel/UCeohrwR6-fO1EMk8FkJrlzw"
],
[
"linkedin",
"https://www.linkedin.com/company/johns-hopkins-university/"
],
[
"facebook",
"https://www.facebook.com/johnshopkinsuniversity"
],
[
"reddit",
"https://www.reddit.com/r/jhu/"
]
]
},
"berkeley": {
"w": "https://berkeley.edu",
"f": 1868,
"s": 45057,
"st": 12122,
"c": [
37.87194,
-122.25833
],
"d": {
"ru": "университет в Беркли, Калифорния, США",
"en": "public university in Berkeley, California, USA"
},
"ru": "Калифорнийский университет в Беркли",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_California%2C_Berkeley",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%91%D0%B5%D1%80%D0%BA%D0%BB%D0%B8"
},
"q": "Q168756",
"so": [
[
"instagram",
"https://www.instagram.com/ucberkeleyofficial/"
],
[
"x",
"https://x.com/UCBerkeley"
],
[
"youtube",
"https://www.youtube.com/channel/UCZAXKyvvIV4uU4YvP5dmrmA"
],
[
"linkedin",
"https://www.linkedin.com/company/uc-berkeley/"
],
[
"facebook",
"https://www.facebook.com/UCBerkeley"
],
[
"reddit",
"https://www.reddit.com/r/berkeley/"
]
]
},
"epfl": {
"w": "https://www.epfl.ch/",
"f": 1969,
"s": 12576,
"c": [
46.52028,
6.56556
],
"d": {
"ru": null,
"en": "university in Ecublens, Switzerland"
},
"ru": "Федеральная политехническая школа Лозанны",
"wk": {
"en": "https://en.wikipedia.org/wiki/%C3%89cole_Polytechnique_F%C3%A9d%C3%A9rale_de_Lausanne",
"ru": "https://ru.wikipedia.org/wiki/%D0%A4%D0%B5%D0%B4%D0%B5%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0%D1%8F_%D1%88%D0%BA%D0%BE%D0%BB%D0%B0_%D0%9B%D0%BE%D0%B7%D0%B0%D0%BD%D0%BD%D1%8B"
},
"q": "Q262760",
"so": [
[
"instagram",
"https://www.instagram.com/epflcampus/"
],
[
"x",
"https://x.com/epfl"
],
[
"youtube",
"https://www.youtube.com/channel/UClMJeVIVyGp-3_kWtspkS0Q"
],
[
"linkedin",
"https://www.linkedin.com/company/epfl/"
],
[
"facebook",
"https://www.facebook.com/epflcampus"
],
[
"reddit",
"https://www.reddit.com/r/epfl/"
]
]
},
"melbourne": {
"w": "https://www.unimelb.edu.au/",
"f": 1853,
"s": 77162,
"c": [
-37.7963,
144.9614
],
"m": "Postera Crescam Laude",
"d": {
"ru": null,
"en": "Australian public university located in Melbourne, Victoria, Australia"
},
"ru": "Мельбурнский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Melbourne",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B5%D0%BB%D1%8C%D0%B1%D1%83%D1%80%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q319078",
"so": [
[
"instagram",
"https://www.instagram.com/unimelb/"
],
[
"x",
"https://x.com/unimelb"
],
[
"youtube",
"https://www.youtube.com/channel/UCbQofpGfudo6nVDG8DyMFtg"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-melbourne/"
],
[
"facebook",
"https://www.facebook.com/unimelb"
],
[
"tiktok",
"https://www.tiktok.com/@unimelb"
],
[
"reddit",
"https://www.reddit.com/r/unimelb/"
]
]
},
"uchicago": {
"w": "https://uchicago.edu/",
"f": 1890,
"s": 18504,
"st": 2350,
"c": [
41.78972,
-87.59972
],
"m": "crescat scientia vita excolatur",
"d": {
"ru": "частный университет в Чикаго, Иллинойс, США",
"en": "private university in Chicago, Illinois"
},
"ru": "Чикагский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Chicago",
"ru": "https://ru.wikipedia.org/wiki/%D0%A7%D0%B8%D0%BA%D0%B0%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q131252",
"so": [
[
"instagram",
"https://www.instagram.com/uchicago/"
],
[
"x",
"https://x.com/UChicago"
],
[
"youtube",
"https://www.youtube.com/channel/UCGINcKuFbysZAslgL46KeOA"
],
[
"linkedin",
"https://www.linkedin.com/company/uchicago/"
],
[
"facebook",
"https://www.facebook.com/uchicago"
],
[
"reddit",
"https://www.reddit.com/r/uchicago/"
]
]
},
"tum": {
"w": "https://www.tum.de/",
"f": 1868,
"s": 44000,
"st": 12051,
"c": [
48.14806,
11.56806
],
"m": "Die unternehmerische Universität",
"d": {
"ru": "вуз Германии",
"en": "public research university in Germany"
},
"ru": "Мюнхенский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Technical_University_of_Munich",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D1%8E%D0%BD%D1%85%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q157808",
"so": [
[
"instagram",
"https://www.instagram.com/tu.muenchen/"
],
[
"x",
"https://x.com/TU_Muenchen"
],
[
"youtube",
"https://www.youtube.com/channel/UCD9OIFnCLtXbvMKRI1vufhQ"
],
[
"facebook",
"https://www.facebook.com/TU.Muenchen"
]
]
},
"fudan": {
"w": "https://www.fudan.edu.cn",
"f": 1905,
"s": 44300,
"c": [
31.29889,
121.49917
],
"m": "博学而笃志，切问而近思",
"d": {
"ru": null,
"en": "university in Shanghai, China"
},
"ru": "Фуданьский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Fudan_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A4%D1%83%D0%B4%D0%B0%D0%BD%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q495015",
"so": [
[
"reddit",
"https://www.reddit.com/r/fudan/"
]
],
"ph": {
"by": "Andrew Lih",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Fudan_university.jpg"
}
},
"princeton": {
"w": "https://princeton.edu",
"f": 1746,
"s": 8799,
"st": 1140,
"c": [
40.34528,
-74.65611
],
"m": "Dei Sub Numine Viget",
"d": {
"ru": "частный университет в Принстоне, Нью-Джерси, США",
"en": "private Ivy League research university in Princeton, New Jersey, United States"
},
"ru": "Принстонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Princeton_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BD%D1%81%D1%82%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q21578",
"so": [
[
"instagram",
"https://www.instagram.com/princeton/"
],
[
"x",
"https://x.com/princeton"
],
[
"youtube",
"https://www.youtube.com/channel/UCcBYSgQTxc126-lj_gdrO8Q"
],
[
"linkedin",
"https://www.linkedin.com/company/princeton-university/"
],
[
"facebook",
"https://www.facebook.com/princetonu"
],
[
"reddit",
"https://www.reddit.com/r/princeton/"
]
],
"ph": {
"by": "Magneticcarpet",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:ClevelandTowerWatercolor20060829.jpg"
}
},
"sydney": {
"w": "https://www.sydney.edu.au/",
"f": 1850,
"s": 63602,
"st": 10201,
"c": [
-33.8875,
151.19
],
"m": "Sidere mens eadem mutato.",
"d": {
"ru": "университет в Сиднее, Австралия",
"en": "Australian university founded in 1850"
},
"ru": "Сиднейский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Sydney",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B8%D0%B4%D0%BD%D0%B5%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q487556",
"so": [
[
"instagram",
"https://www.instagram.com/sydney_uni/"
],
[
"x",
"https://x.com/sydney_uni"
],
[
"facebook",
"https://www.facebook.com/sydneyuni"
],
[
"reddit",
"https://www.reddit.com/r/usyd/"
]
],
"ph": {
"by": "No machine-readable author provided. KittySaturn~commonswiki assumed (based on c",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Sydney_Main_Quadrangle.jpg"
}
},
"anu": {
"w": "https://www.anu.edu.au/",
"f": 1947,
"s": 17380,
"st": 4955,
"c": [
-35.2778,
149.1205
],
"m": "Naturam Primum Cognoscere Rerum",
"d": {
"ru": "университет в Канберре, Австралия",
"en": "national research university in Canberra, Australian Capital Territory"
},
"ru": "Австралийский национальный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Australian_National_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%90%D0%B2%D1%81%D1%82%D1%80%D0%B0%D0%BB%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D0%BD%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q127990",
"so": [
[
"x",
"https://x.com/anumedia"
],
[
"youtube",
"https://www.youtube.com/channel/UCxzvNYT-17mjYJMuDzGx7AA"
],
[
"linkedin",
"https://www.linkedin.com/company/162587/"
],
[
"facebook",
"https://www.facebook.com/TheAustralianNationalUniversity"
],
[
"reddit",
"https://www.reddit.com/r/anu/"
]
],
"ph": {
"by": "Dave Snowden",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:University_House_ANU_Canberra_(2948649223).jpg"
}
},
"mcgill": {
"w": "https://www.mcgill.ca/",
"f": 1821,
"s": 37888,
"c": [
45.505,
-73.5775
],
"m": "Grandescunt Aucta Labore",
"d": {
"ru": "Высшее учебное заведение в Канаде",
"en": "English-language public research university in Montreal, Quebec, Canada"
},
"ru": "Университет Макгилла",
"wk": {
"en": "https://en.wikipedia.org/wiki/McGill_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%BA%D0%B3%D0%B8%D0%BB%D0%BB%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q201492",
"so": [
[
"instagram",
"https://www.instagram.com/mcgillu/"
],
[
"x",
"https://x.com/mcgillu"
],
[
"facebook",
"https://www.facebook.com/McGillUniversity"
],
[
"reddit",
"https://www.reddit.com/r/mcgill/"
]
],
"ph": {
"by": "D. Benjamin Miller",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Arts_Building,_McGill_University,_Aug_31_2022.jpg"
}
},
"monash": {
"w": "https://www.monash.edu/",
"f": 1958,
"s": 55000,
"st": 9157,
"c": [
-37.90833,
145.13806
],
"m": "Ancora imparo",
"d": {
"ru": "высшее учебное заведение в Мельбурне, Австралия",
"en": "public university based in Melbourne, Australia"
},
"ru": "Университет Монаша",
"wk": {
"en": "https://en.wikipedia.org/wiki/Monash_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9C%D0%BE%D0%BD%D0%B0%D1%88%D0%B0"
},
"q": "Q598841",
"so": [
[
"instagram",
"https://www.instagram.com/monash_uni/"
],
[
"x",
"https://x.com/MonashUni"
],
[
"youtube",
"https://www.youtube.com/channel/UCO3krgSinpAjqXE1DU47-cA"
],
[
"linkedin",
"https://www.linkedin.com/company/monash-university/"
],
[
"facebook",
"https://www.facebook.com/Monash.University"
],
[
"reddit",
"https://www.reddit.com/r/monash/"
]
],
"ph": {
"by": "No machine-readable author provided. Firmatic assumed (based on copyright claims",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Monashcaulfield2.jpg"
}
},
"toronto": {
"w": "https://www.utoronto.ca/",
"f": 1827,
"s": 102431,
"c": [
43.66292,
-79.39575
],
"m": "Velut arbor ævo",
"d": {
"ru": "высшее учебное заведение в Торонто (Канада)",
"en": "public research university in Ontario, Canada"
},
"ru": "Университет Торонто",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Toronto",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A2%D0%BE%D1%80%D0%BE%D0%BD%D1%82%D0%BE"
},
"q": "Q180865",
"so": [
[
"instagram",
"https://www.instagram.com/uoft/"
],
[
"x",
"https://x.com/uoft"
],
[
"youtube",
"https://www.youtube.com/channel/UCXmZkD_OFXayyq8Pr3c13ow"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-toronto/"
],
[
"facebook",
"https://www.facebook.com/universitytoronto"
],
[
"tiktok",
"https://www.tiktok.com/@uoft"
],
[
"reddit",
"https://www.reddit.com/r/UofT/"
]
],
"ph": {
"by": "KTMAR",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Facing_North.jpg"
}
},
"hkust": {
"w": "https://hkust.edu.hk",
"f": 1991,
"s": 29927,
"c": [
22.3375,
114.263
],
"d": {
"ru": "Общественный исследовательский университет",
"en": "public research university in Clear Water Bay, Hong Kong"
},
"ru": "Гонконгский университет науки и технологии",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hong_Kong_University_of_Science_and_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D0%BD%D0%BA%D0%BE%D0%BD%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%BD%D0%B0%D1%83%D0%BA%D0%B8_%D0%B8_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D0%B8"
},
"q": "Q1333303",
"so": [
[
"instagram",
"https://www.instagram.com/hkust/"
],
[
"linkedin",
"https://www.linkedin.com/company/hkust/"
],
[
"facebook",
"https://www.facebook.com/hkust"
],
[
"reddit",
"https://www.reddit.com/r/HKUST/"
]
],
"ph": {
"by": "Hkust pao",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:HKUST_campus_view_looking_from_above.jpg"
}
},
"psl": {
"w": "https://psl.eu",
"f": 2019,
"s": 18378,
"c": [
48.8402,
2.35256
],
"d": {
"ru": null,
"en": "French university in Paris"
},
"ru": "Париж науки и гуманистика — Латинский квартал",
"wk": {
"en": "https://en.wikipedia.org/wiki/Paris_Sciences_et_Lettres_University",
"ru": "https://ru.wikipedia.org/wiki/Paris_Sciences_et_Lettres"
},
"q": "Q1163431",
"so": [
[
"instagram",
"https://www.instagram.com/psl_univ/"
],
[
"x",
"https://x.com/psl_univ"
],
[
"youtube",
"https://www.youtube.com/channel/UCJeinKLg1dOGIOvS9m07vcg"
],
[
"linkedin",
"https://www.linkedin.com/company/université-psl/"
],
[
"facebook",
"https://www.facebook.com/PSLuniv"
]
],
"ph": {
"by": "Celette",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:60_rue_Mazarine,_Paris_6e.jpg"
}
},
"edinburgh": {
"w": "https://www.ed.ac.uk",
"f": 1583,
"s": 26138,
"c": [
55.94739,
-3.18719
],
"d": {
"ru": "ВУЗ в Шотландии",
"en": "public university in Edinburgh, Scotland, United Kingdom"
},
"ru": "Эдинбургский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Edinburgh",
"ru": "https://ru.wikipedia.org/wiki/%D0%AD%D0%B4%D0%B8%D0%BD%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q160302",
"so": [
[
"instagram",
"https://www.instagram.com/edinburghuniversity/"
],
[
"x",
"https://x.com/EdinburghUni"
],
[
"youtube",
"https://www.youtube.com/channel/UCZv8UXOfXHaQaalmp7AMLwg"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-edinburgh/"
],
[
"facebook",
"https://www.facebook.com/UniversityOfEdinburgh"
],
[
"reddit",
"https://www.reddit.com/r/Edinburgh_University/"
]
],
"ph": {
"by": "Theoden sA",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Old_College_Quad.jpg"
}
},
"shanghai-jiao-tong": {
"w": "https://www.sjtu.edu.cn/",
"f": 1896,
"s": 46443,
"c": [
31.20083,
121.42972
],
"m": "饮水思源，爱国荣校",
"d": {
"ru": "Государственный университет",
"en": "university in Shanghai, China"
},
"ru": "Шанхайский университет транспорта",
"wk": {
"en": "https://en.wikipedia.org/wiki/Shanghai_Jiao_Tong_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A8%D0%B0%D0%BD%D1%85%D0%B0%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A6%D0%B7%D1%8F%D0%BE%D1%82%D1%83%D0%BD"
},
"q": "Q525169",
"so": [
[
"instagram",
"https://www.instagram.com/sjtu_1896/"
],
[
"x",
"https://x.com/sjtu1896"
],
[
"youtube",
"https://www.youtube.com/channel/UCJou8J3EmwHe_YmIfpkY4sA"
],
[
"linkedin",
"https://www.linkedin.com/company/sjtu1896/"
],
[
"facebook",
"https://www.facebook.com/sjtu1896"
]
],
"ph": {
"by": "This illustration was made by Peter Potrowl. Please credit this with : © Peter P",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Shanghai_Jiao_Tong_University_1.jpg"
}
},
"kcl": {
"w": "https://kcl.ac.uk/",
"f": 1829,
"s": 18630,
"st": 7250,
"c": [
51.51194,
-0.11611
],
"d": {
"ru": null,
"en": "public research university in London, United Kingdom"
},
"ru": "Королевский колледж Лондона",
"wk": {
"en": "https://en.wikipedia.org/wiki/King%27s_College_London",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%BE%D0%BB%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%B4%D0%B6_%D0%9B%D0%BE%D0%BD%D0%B4%D0%BE%D0%BD%D0%B0"
},
"q": "Q245247",
"so": [
[
"instagram",
"https://www.instagram.com/lifeatkings/"
],
[
"x",
"https://x.com/KingsCollegeLon"
],
[
"facebook",
"https://www.facebook.com/kingscollegelondon"
],
[
"reddit",
"https://www.reddit.com/r/KCL/"
]
],
"ph": {
"by": "Flaming Ferrari (talk)",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Strand102.jpg"
}
},
"seoul-national": {
"w": "https://www.snu.ac.kr",
"f": 1946,
"c": [
37.46,
126.9525
],
"d": {
"ru": null,
"en": "national research university in Seoul, Republic of Korea"
},
"ru": "Сеульский национальный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Seoul_National_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B5%D1%83%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q39913",
"so": [
[
"x",
"https://x.com/snunow"
],
[
"youtube",
"https://www.youtube.com/channel/UCJ_3L5ElVq7fI0AAB91tfng"
],
[
"facebook",
"https://www.facebook.com/SeoulNationalUniversity"
]
],
"ph": {
"by": "Deuterium 001",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:SeoulNatlUnivMainGateAtNight.jpg"
}
},
"tokyo": {
"w": "https://www.u-tokyo.ac.jp/ja/index.html",
"f": 1877,
"s": 28918,
"st": 8192,
"c": [
35.71339,
139.76232
],
"m": "Into a Sea of Diversity: Creating the Future through Dialogue",
"d": {
"ru": "университет в Японии",
"en": "national university in Tokyo, Japan"
},
"ru": "Токийский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Tokyo",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%BE%D0%BA%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q7842",
"so": [
[
"x",
"https://x.com/UTokyo_News"
],
[
"youtube",
"https://www.youtube.com/channel/UCYI6VqtL5HFWdVhfD4oFPoA"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-tokyo/"
],
[
"facebook",
"https://www.facebook.com/UTokyo.News"
],
[
"reddit",
"https://www.reddit.com/r/UTokyo/"
]
],
"ph": {
"by": "Kakidai",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Yasuda_Auditorium_-_Tokyo_University_3.jpg"
}
},
"manchester": {
"w": "https://manchester.ac.uk",
"f": 1824,
"c": [
53.46611,
-2.23194
],
"d": {
"ru": "британский публичный университет",
"en": "public research university in Manchester, England, United Kingdom"
},
"ru": "Манчестерский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Manchester",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%BD%D1%87%D0%B5%D1%81%D1%82%D0%B5%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q230899",
"so": [
[
"instagram",
"https://www.instagram.com/officialuom/"
],
[
"x",
"https://x.com/OfficialUoM"
],
[
"youtube",
"https://www.youtube.com/channel/UCb8fvnW_oO5EsjV1X3ENS6g"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-manchester/"
],
[
"facebook",
"https://www.facebook.com/TheUniversityOfManchester"
],
[
"tiktok",
"https://www.tiktok.com/@officialuom"
],
[
"reddit",
"https://www.reddit.com/r/manchester_uni/"
]
],
"ph": {
"by": "DrPhoenix",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Whitworth_Hall.jpg"
}
},
"queensland": {
"w": "https://www.uq.edu.au",
"f": 1909,
"s": 48771,
"c": [
-27.49722,
153.01306
],
"m": "By means of knowledge and hard work",
"d": {
"ru": null,
"en": "university in Australia"
},
"ru": "Квинслендский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Queensland",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B2%D0%B8%D0%BD%D1%81%D0%BB%D0%B5%D0%BD%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q866012",
"so": [
[
"instagram",
"https://www.instagram.com/uniofqld/"
],
[
"x",
"https://x.com/uq_news"
],
[
"youtube",
"https://www.youtube.com/channel/UCLn-woG_1bJB3onhK80GKmA"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-queensland/"
],
[
"facebook",
"https://www.facebook.com/uniofqld"
],
[
"reddit",
"https://www.reddit.com/r/uqreddit/"
]
],
"ph": {
"by": "The original uploader was Gaz at English Wikipedia.",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:UQ-SteeleBldg800.jpg"
}
},
"yonsei": {
"w": "https://www.yonsei.ac.kr/",
"f": 1957,
"s": 27245,
"c": [
37.56028,
126.93694
],
"d": {
"ru": null,
"en": "private university with campuses in Seoul and Incheon in South Korea"
},
"ru": "Университет Ёнсе",
"wk": {
"en": "https://en.wikipedia.org/wiki/Yonsei_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%81%D0%BD%D1%81%D0%B5"
},
"q": "Q39988",
"so": [
[
"instagram",
"https://www.instagram.com/yonsei_global/"
],
[
"facebook",
"https://www.facebook.com/yonsei.eng"
]
],
"ph": {
"by": "콩가루",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Yeonsei_university_2011_(16).JPG"
}
},
"columbia": {
"w": "https://columbia.edu",
"f": 1754,
"s": 33413,
"st": 20861,
"c": [
40.8075,
-73.96194
],
"m": "In lumine Tuo videbimus lumen",
"d": {
"ru": "частный университет в Нью-Йорке",
"en": "private university in New York City, New York, US"
},
"ru": "Колумбийский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Columbia_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BB%D1%83%D0%BC%D0%B1%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49088",
"so": [
[
"instagram",
"https://www.instagram.com/columbia/"
],
[
"x",
"https://x.com/Columbia"
],
[
"youtube",
"https://www.youtube.com/channel/UChzhFUxUZFAQSJZ_Tp4B1fA"
],
[
"linkedin",
"https://www.linkedin.com/company/columbia-university/"
],
[
"facebook",
"https://www.facebook.com/columbia"
],
[
"reddit",
"https://www.reddit.com/r/columbia/"
]
],
"ph": {
"by": "Ajay Suresh from New York, NY, USA",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Columbia_University_-_Low_Memorial_Library_(48170370506).jpg"
}
},
"institut-polytechnique-paris": {
"w": "https://www.ip-paris.fr/",
"f": 2019,
"c": [
48.71071,
2.21901
],
"d": {
"ru": null,
"en": "French research university of engineering schools in Paris-Saclay"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/Polytechnic_Institute_of_Paris",
"ru": null
},
"q": "Q48759778",
"so": [
[
"instagram",
"https://www.instagram.com/ip_paris_/"
],
[
"x",
"https://x.com/IP_Paris_"
],
[
"youtube",
"https://www.youtube.com/channel/UCaxra_1kClW70KStY8O8jmg"
],
[
"linkedin",
"https://www.linkedin.com/company/institut-polytechnique-de-paris/"
],
[
"facebook",
"https://www.facebook.com/InstitutPolytechniquedeParis"
]
],
"ph": {
"by": "Jérémy Barande",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Campus_Ecole_polytechnique_de_palaiseau.jpg"
}
},
"northwestern": {
"f": 1851,
"s": 20360,
"st": 3915,
"c": [
42.05646,
-87.67527
],
"m": "Quaecumque sunt vera",
"d": {
"ru": "университет в Иллинойсе, США",
"en": "private university in Evanston, Illinois, U.S."
},
"ru": "Северо-Западный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Northwestern_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B2%D0%B5%D1%80%D0%BE-%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q309350",
"so": [
[
"instagram",
"https://www.instagram.com/northwesternu/"
],
[
"x",
"https://x.com/northwesternu"
],
[
"youtube",
"https://www.youtube.com/channel/UCJEiIxcZVfCpQ9zWQxPJWbA"
],
[
"linkedin",
"https://www.linkedin.com/company/northwestern-university/"
],
[
"facebook",
"https://www.facebook.com/NorthwesternU"
],
[
"tiktok",
"https://www.tiktok.com/@northwestern.u"
],
[
"reddit",
"https://www.reddit.com/r/Northwestern/"
]
],
"ph": {
"by": "Rdsmith4",
"lic": "CC BY-SA 2.5",
"src": "https://commons.wikimedia.org/wiki/File:Northwestern_Arch.jpg"
}
},
"ubc": {
"w": "https://www.ubc.ca/",
"f": 1908,
"s": 71201,
"st": 31918,
"c": [
49.26472,
-123.25278
],
"d": {
"ru": null,
"en": "public research university in British Columbia, Canada"
},
"ru": "Университет Британской Колумбии",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_British_Columbia",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%91%D1%80%D0%B8%D1%82%D0%B0%D0%BD%D1%81%D0%BA%D0%BE%D0%B9_%D0%9A%D0%BE%D0%BB%D1%83%D0%BC%D0%B1%D0%B8%D0%B8"
},
"q": "Q391028",
"so": [
[
"instagram",
"https://www.instagram.com/universityofbc/"
],
[
"x",
"https://x.com/ubc"
],
[
"youtube",
"https://www.youtube.com/channel/UC327M9im1ba32Pv32LR118w"
],
[
"facebook",
"https://www.facebook.com/universityofbc"
],
[
"reddit",
"https://www.reddit.com/r/UBC/"
]
],
"ph": {
"by": "CjayD",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Irving_K._Barber_Library.jpg"
}
},
"zhejiang": {
"w": "https://www.zju.edu.cn",
"f": 1897,
"s": 39000,
"c": [
30.26361,
120.12083
],
"d": {
"ru": null,
"en": "university in Hangzhou, China"
},
"ru": "Чжэцзянский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Zhejiang_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A7%D0%B6%D1%8D%D1%86%D0%B7%D1%8F%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q197543",
"so": [
[
"instagram",
"https://www.instagram.com/zhejianguniversity/"
],
[
"x",
"https://x.com/ZJU_China"
],
[
"youtube",
"https://www.youtube.com/channel/UC__NrJouaoTYNrlxPquMKYg"
],
[
"linkedin",
"https://www.linkedin.com/company/zhejiang-university/"
],
[
"facebook",
"https://www.facebook.com/ZhejiangUniversityChina"
]
],
"ph": {
"by": "Zhangzhugang",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Hangzhou_Zhijiang_Daxue_20120518-25.jpg"
}
},
"tu-delft": {
"w": "https://www.tudelft.nl/",
"f": 1842,
"s": 24703,
"st": 5421,
"c": [
52.00167,
4.3725
],
"d": {
"ru": null,
"en": "Dutch university"
},
"ru": "Делфтский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Delft_University_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%94%D0%B5%D0%BB%D1%84%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q752663",
"so": [
[
"instagram",
"https://www.instagram.com/tudelft/"
],
[
"x",
"https://x.com/tudelft"
],
[
"youtube",
"https://www.youtube.com/channel/UC2Cn5pOKmQWrhcEFjZB8HuA"
],
[
"linkedin",
"https://www.linkedin.com/company/tu-delft/"
],
[
"facebook",
"https://www.facebook.com/TUDelft"
],
[
"reddit",
"https://www.reddit.com/r/tudelft/"
]
],
"ph": {
"by": "Nol Aders",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:TU-Delft-Bibl-1.jpg"
}
},
"ucla": {
"w": "https://ucla.edu",
"f": 1919,
"s": 46000,
"st": 25256,
"c": [
34.07222,
-118.44278
],
"m": "Fiat Lux",
"d": {
"ru": null,
"en": "public university in Los Angeles, California, USA"
},
"ru": "Калифорнийский университет в Лос-Анджелесе",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_California%2C_Los_Angeles",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%9B%D0%BE%D1%81-%D0%90%D0%BD%D0%B4%D0%B6%D0%B5%D0%BB%D0%B5%D1%81%D0%B5"
},
"q": "Q174710",
"so": [
[
"instagram",
"https://www.instagram.com/ucla/"
],
[
"x",
"https://x.com/UCLA"
],
[
"youtube",
"https://www.youtube.com/channel/UCPpw6jRIL1B9nU0k7-GujOQ"
],
[
"linkedin",
"https://www.linkedin.com/company/ucla/"
],
[
"facebook",
"https://www.facebook.com/uclabruins"
],
[
"tiktok",
"https://www.tiktok.com/@ucla"
],
[
"reddit",
"https://www.reddit.com/r/ucla/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Royce_Hall,_University_of_California,_Los_Angeles_(23-09-2003).jpg"
}
},
"polyu": {
"w": "https://polyu.edu.hk",
"f": 1937,
"c": [
22.305,
114.18
],
"m": "開物成務，勵學利民",
"d": {
"ru": "университет Гонконга",
"en": "public university in Hong Kong"
},
"ru": "Гонконгский политехнический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hong_Kong_Polytechnic_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D0%BD%D0%BA%D0%BE%D0%BD%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1187271",
"so": [
[
"instagram",
"https://www.instagram.com/hongkongpolyu/"
],
[
"x",
"https://x.com/HongKongPolyU"
],
[
"youtube",
"https://www.youtube.com/channel/UCkio4asleKcQVRVEM8RnXlQ"
],
[
"linkedin",
"https://www.linkedin.com/company/hong-kong-polytechnic-university/"
],
[
"facebook",
"https://www.facebook.com/HongKongPolyU"
]
],
"ph": {
"by": "Simon Shek",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Hkpolyu.jpg"
}
},
"michigan": {
"w": "https://umich.edu",
"f": 1817,
"s": 58910,
"st": 24605,
"c": [
42.27694,
-83.73806
],
"m": "Artes, Scientia, Veritas",
"d": {
"ru": null,
"en": "public research university in Ann Arbor, Michigan"
},
"ru": "Мичиганский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Michigan",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B8%D1%87%D0%B8%D0%B3%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q230492",
"so": [
[
"instagram",
"https://www.instagram.com/uofmichigan/"
],
[
"x",
"https://x.com/UMich"
],
[
"youtube",
"https://www.youtube.com/channel/UC9JPJoeQo9ohpzZUzEsU6Og"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-michigan/"
],
[
"facebook",
"https://www.facebook.com/universityofmichigan"
],
[
"tiktok",
"https://www.tiktok.com/@uofmichigan"
],
[
"reddit",
"https://www.reddit.com/r/uofm/"
]
],
"ph": {
"by": "User: (WT-shared) Jha4ceb at wts wikivoyage",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:A_picture_of_the_University_of_Michigan_campus_in_Ann_Arbor,_Michigan,_USA.jpg"
}
},
"cityuhk": {
"w": "https://cityu.edu.hk",
"f": 1984,
"c": [
22.33642,
114.17299
],
"d": {
"ru": null,
"en": "public research university in Hong Kong"
},
"ru": "Городской университет Гонконга",
"wk": {
"en": "https://en.wikipedia.org/wiki/City_University_of_Hong_Kong",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%BE%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%93%D0%BE%D0%BD%D0%BA%D0%BE%D0%BD%D0%B3%D0%B0"
},
"q": "Q787360",
"so": [
[
"instagram",
"https://www.instagram.com/cityuhongkong/"
],
[
"x",
"https://x.com/CityUHongKong"
],
[
"youtube",
"https://www.youtube.com/channel/UC1OVYBbIxEFAzm_Hc4nvG9w"
],
[
"linkedin",
"https://www.linkedin.com/company/cityu/"
],
[
"facebook",
"https://www.facebook.com/cityuniversityhongkong"
]
],
"ph": {
"by": "City University of Hong Kong",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:C01-086.jpg"
}
},
"korea": {
"w": "http://www.korea.ac.kr/",
"f": 1905,
"s": 24351,
"c": [
37.58917,
127.0325
],
"d": {
"ru": "университет в Южной Корее",
"en": "university in Seoul, South Korea"
},
"ru": "Корейский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Korea_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D0%BE%D1%80%D1%91"
},
"q": "Q39997",
"so": [
[
"facebook",
"https://www.facebook.com/ku1905"
]
],
"ph": {
"by": "Cho's",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Aegineung_Park_in_Science_Campus_of_Korea_University_-_panoramio.jpg"
}
},
"national-taiwan": {
"w": "https://www.ntu.edu.tw",
"f": 1928,
"s": 33882,
"st": 2097,
"c": [
25.01682,
121.53846
],
"d": {
"ru": null,
"en": "national university located in Taipei, Taiwan"
},
"ru": "Тайваньский национальный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/National_Taiwan_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A2%D0%B0%D0%B9%D0%B2%D0%B0%D0%BD%D1%8F"
},
"q": "Q32746",
"so": [
[
"instagram",
"https://www.instagram.com/ntu.taiwan/"
],
[
"x",
"https://x.com/NTU_TW"
],
[
"youtube",
"https://www.youtube.com/channel/UCRuugcPKPxWeVtAKU5Ol0eQ"
],
[
"linkedin",
"https://www.linkedin.com/company/national-taiwan-university/"
],
[
"facebook",
"https://www.facebook.com/iloventu"
]
],
"ph": {
"by": "peellden",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:National_Taiwan_University_Library_20060802.jpg"
}
},
"cmu": {
"w": "https://cmu.edu",
"f": 1900,
"s": 15136,
"st": 1440,
"c": [
40.4425,
-79.94333
],
"d": {
"ru": "частный университет и исследовательский центр в Питтсбурге, Пенсильвания, США",
"en": "private research university in Pittsburgh, Pennsylvania, United States"
},
"ru": "Университет Карнеги — Меллона",
"wk": {
"en": "https://en.wikipedia.org/wiki/Carnegie_Mellon_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D0%B0%D1%80%D0%BD%D0%B5%D0%B3%D0%B8_%E2%80%94_%D0%9C%D0%B5%D0%BB%D0%BB%D0%BE%D0%BD%D0%B0"
},
"q": "Q190080",
"so": [
[
"instagram",
"https://www.instagram.com/carnegiemellon/"
],
[
"x",
"https://x.com/carnegiemellon"
],
[
"youtube",
"https://www.youtube.com/channel/UCf-COwmdNelXvbj-KaMCuLw"
],
[
"linkedin",
"https://www.linkedin.com/company/carnegie-mellon-university/"
],
[
"facebook",
"https://www.facebook.com/carnegiemellonu"
],
[
"reddit",
"https://www.reddit.com/r/cmu/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:CMU_campus_Cathedral_Learning_background.jpg"
}
},
"malaya": {
"w": "https://www.um.edu.my/",
"f": 1934,
"c": [
3.12083,
101.65639
],
"d": {
"ru": "Университет в Малайзии",
"en": "Public university in Kuala Lumpur, Malaysia"
},
"ru": "Университет Малайя",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Malaya",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9C%D0%B0%D0%BB%D0%B0%D0%B9%D1%8F"
},
"q": "Q1142924",
"so": [
[
"instagram",
"https://www.instagram.com/unimalaya/"
],
[
"x",
"https://x.com/unimalaya"
],
[
"youtube",
"https://www.youtube.com/channel/UCoObO28XEzA7ud_Z6trpa3w"
],
[
"facebook",
"https://www.facebook.com/UniversityOfMalaya"
],
[
"tiktok",
"https://www.tiktok.com/@unimalaya"
]
],
"ph": {
"by": "*angys*",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Universiti_Malaya_KL_gate.jpg"
}
},
"bristol": {
"w": "https://bristol.ac.uk",
"f": 1909,
"s": 27513,
"c": [
51.45639,
-2.60444
],
"m": "im promovet insitam",
"d": {
"ru": null,
"en": "research university located in Bristol, United Kingdom"
},
"ru": "Бристольский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Bristol",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D1%80%D0%B8%D1%81%D1%82%D0%BE%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q459506",
"so": [
[
"instagram",
"https://www.instagram.com/universityofbristol/"
],
[
"x",
"https://x.com/BristolUni"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-bristol/"
],
[
"facebook",
"https://www.facebook.com/bristoluniversity"
],
[
"reddit",
"https://www.reddit.com/r/UOB/"
]
],
"ph": {
"by": "Simon Cobb",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Bristol.jpg"
}
},
"nyu": {
"w": "https://nyu.edu",
"f": 1831,
"s": 57270,
"st": 17000,
"c": [
40.73,
-73.995
],
"m": "Perstare et praestare",
"d": {
"ru": "частный университет в Нью-Йорке, США",
"en": "private university in New York City"
},
"ru": "Нью-Йоркский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/New_York_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D1%8C%D1%8E-%D0%99%D0%BE%D1%80%D0%BA%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49210",
"so": [
[
"instagram",
"https://www.instagram.com/nyuniversity/"
],
[
"x",
"https://x.com/nyuniversity"
],
[
"youtube",
"https://www.youtube.com/channel/UCWbOgmmhIvrmcxKiAF8twPA"
],
[
"linkedin",
"https://www.linkedin.com/company/new-york-university/"
],
[
"facebook",
"https://www.facebook.com/NYU"
],
[
"reddit",
"https://www.reddit.com/r/nyu/"
]
],
"ph": {
"by": "Jonathan71",
"lic": "CC BY-SA 2.5",
"src": "https://commons.wikimedia.org/wiki/File:NYU07.JPG"
}
},
"ku-leuven": {
"w": "https://www.kuleuven.be/",
"f": 1968,
"s": 62693,
"d": {
"ru": null,
"en": "University since 1968 with its main campus in Leuven, Belgium"
},
"ru": "Лёвенский католический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/KU_Leuven",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D1%91%D0%B2%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%B0%D1%82%D0%BE%D0%BB%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q833670",
"so": [
[
"instagram",
"https://www.instagram.com/kuleuven/"
],
[
"x",
"https://x.com/KU_Leuven"
],
[
"youtube",
"https://www.youtube.com/channel/UCw5SiHhsastHxT6dgF7rcJQ"
],
[
"linkedin",
"https://www.linkedin.com/company/ku_leuven/"
],
[
"facebook",
"https://www.facebook.com/KULeuven"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Leuven-University-Library.jpg"
}
},
"uva": {
"w": "https://www.uva.nl/",
"f": 1632,
"s": 41000,
"st": 6200,
"c": [
52.36833,
4.89028
],
"d": {
"ru": null,
"en": "public university in Amsterdam, Netherlands"
},
"ru": "Амстердамский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Amsterdam",
"ru": "https://ru.wikipedia.org/wiki/%D0%90%D0%BC%D1%81%D1%82%D0%B5%D1%80%D0%B4%D0%B0%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q214341",
"so": [
[
"x",
"https://x.com/UvA_Amsterdam"
],
[
"reddit",
"https://www.reddit.com/r/universityofamsterdam/"
]
],
"ph": {
"by": "C messier",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Amsterdam_235_2094.jpg"
}
},
"lmu": {
"w": "https://www.lmu.de/",
"f": 1472,
"s": 52418,
"st": 16049,
"c": [
48.15083,
11.58028
],
"d": {
"ru": "университет в Мюнхене, Германия",
"en": "public university in Munich, Germany"
},
"ru": "Мюнхенский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/LMU_Munich",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D1%8E%D0%BD%D1%85%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q55044",
"so": [
[
"instagram",
"https://www.instagram.com/lmu.muenchen/"
],
[
"x",
"https://x.com/LMU_Muenchen"
]
],
"ph": {
"by": "Diego Delso",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Facultad_de_Derecho_de_la_Universidad_Ludwig-Maximilian,_M%C3%BAnich,_Alemania,_2012-04-30,_DD_02.jpg"
}
},
"lse": {
"w": "https://lse.ac.uk",
"f": 1895,
"s": 9218,
"c": [
51.51389,
-0.11667
],
"m": "Rerum cognoscere causas",
"d": {
"ru": "подразделение Лондонского университета",
"en": "public university in London, United Kingdom"
},
"ru": "Лондонская школа экономики и политических наук",
"wk": {
"en": "https://en.wikipedia.org/wiki/London_School_of_Economics",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%BE%D0%BD%D0%B4%D0%BE%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D1%88%D0%BA%D0%BE%D0%BB%D0%B0_%D1%8D%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B8_%D0%B8_%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D1%85_%D0%BD%D0%B0%D1%83%D0%BA"
},
"q": "Q174570",
"so": [
[
"instagram",
"https://www.instagram.com/londonschoolofeconomics/"
],
[
"x",
"https://x.com/LSEnews"
],
[
"linkedin",
"https://www.linkedin.com/company/london-school-of-economics/"
],
[
"facebook",
"https://www.facebook.com/lseps"
],
[
"reddit",
"https://www.reddit.com/r/TheLse/"
]
],
"ph": {
"by": "The original uploader was Secretlondon at English Wikipedia.",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:LondonSchoolofEconomics_cford.jpg"
}
},
"kfupm": {
"w": "http://www.kfupm.edu.sa",
"f": 1963,
"s": 7500,
"c": [
26.30972,
50.14389
],
"m": "Lord increase my knowledge",
"d": {
"ru": "университет в Саудовской Аравии",
"en": "Saudi university"
},
"ru": "Университет нефти и ископаемых имени короля Фахда",
"wk": {
"en": "https://en.wikipedia.org/wiki/King_Fahd_University_of_Petroleum_and_Minerals",
"ru": null
},
"q": "Q4116241",
"so": [
[
"instagram",
"https://www.instagram.com/kfupm/"
],
[
"x",
"https://x.com/KFUPM"
],
[
"linkedin",
"https://www.linkedin.com/company/kfupm/"
]
],
"ph": {
"by": "Ahmed",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:KFUPM.jpg"
}
},
"kyoto": {
"w": "http://kyoto-u.ac.jp",
"f": 1897,
"s": 22365,
"c": [
35.02621,
135.78084
],
"m": "自由の学風",
"d": {
"ru": "государственный университет в Киото, Япония",
"en": "national university located in Kyoto, Japan"
},
"ru": "Киотский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Kyoto_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B8%D0%BE%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q336264",
"so": [
[
"instagram",
"https://www.instagram.com/kyotouniversity.jp/"
],
[
"x",
"https://x.com/univkyoto"
],
[
"youtube",
"https://www.youtube.com/channel/UC3ikR0k6iSoz7DcdRsXS2xA"
],
[
"facebook",
"https://www.facebook.com/Kyoto.Univ"
]
],
"ph": {
"by": "Soraie8288",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Kyoto_University_Clock_Tower.jpg"
}
},
"kaist": {
"w": "https://kaist.ac.kr",
"f": 1971,
"s": 10249,
"c": [
36.372,
127.363
],
"d": {
"ru": null,
"en": "South Korean public research university"
},
"ru": "KAIST",
"wk": {
"en": "https://en.wikipedia.org/wiki/KAIST",
"ru": "https://ru.wikipedia.org/wiki/KAIST"
},
"q": "Q39949",
"so": [
[
"instagram",
"https://www.instagram.com/official_kaist/"
],
[
"x",
"https://x.com/kaistpr"
],
[
"youtube",
"https://www.youtube.com/channel/UC8JOLZ-YA34ylQTz2tqSlGw"
],
[
"facebook",
"https://www.facebook.com/KAIST.official"
],
[
"reddit",
"https://www.reddit.com/r/KAIST/"
]
],
"ph": {
"by": "Original uploader was Dr.aleks at en.wikipedia",
"lic": "CC BY 2.5",
"src": "https://commons.wikimedia.org/wiki/File:KAIST-Symbol-01.jpg"
}
},
"brown": {
"w": "https://www.brown.edu/",
"f": 1765,
"s": 10338,
"st": 4654,
"c": [
41.82611,
-71.40306
],
"m": "In Deo Speramus",
"d": {
"ru": null,
"en": "private university in Providence, Rhode Island, United States"
},
"ru": "Брауновский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Brown_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D1%80%D0%B0%D1%83%D0%BD%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49114",
"so": [
[
"instagram",
"https://www.instagram.com/brownu/"
],
[
"x",
"https://x.com/BrownUniversity"
],
[
"youtube",
"https://www.youtube.com/channel/UCjnWysJh9-r9wo82zlbMT3A"
],
[
"facebook",
"https://www.facebook.com/BrownUniversity"
],
[
"reddit",
"https://www.reddit.com/r/BrownU/"
]
],
"ph": {
"by": "No machine-readable author provided. Dale182 assumed (based on copyright claims)",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Manning_Chapel.jpg"
}
},
"auckland": {
"w": "https://www.auckland.ac.nz/en.html",
"f": 1883,
"st": 8818,
"c": [
-36.8502,
174.76949
],
"m": "Ingenio et Labore",
"d": {
"ru": null,
"en": "university in Auckland, New Zealand"
},
"ru": "Оклендский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Auckland",
"ru": "https://ru.wikipedia.org/wiki/%D0%9E%D0%BA%D0%BB%D0%B5%D0%BD%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q492467",
"so": [
[
"instagram",
"https://www.instagram.com/universityofauckland/"
],
[
"x",
"https://x.com/AucklandUni"
],
[
"reddit",
"https://www.reddit.com/r/universityofauckland/"
]
],
"ph": {
"by": "Colin Rose from Montreal, Canada",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Auckland_Clock_Tower.jpg"
}
},
"warwick": {
"w": "https://warwick.ac.uk/",
"f": 1965,
"s": 25615,
"c": [
52.38008,
-1.56193
],
"m": "Mind moves matter",
"d": {
"ru": "университет в Ковентри, Великобритания",
"en": "university in Coventry, United Kingdom"
},
"ru": "Уорикский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Warwick",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BE%D1%80%D0%B8%D0%BA%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q865528",
"so": [
[
"instagram",
"https://www.instagram.com/universityofwarwick/"
],
[
"x",
"https://x.com/warwickuni"
],
[
"youtube",
"https://www.youtube.com/channel/UCCT15s8fKYcquEB1zJ8a50A"
],
[
"facebook",
"https://www.facebook.com/warwickuniversity"
],
[
"reddit",
"https://www.reddit.com/r/UniversityOfWarwick/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Warwick_University_House.jpg"
}
},
"birmingham": {
"w": "https://birmingham.ac.uk/",
"f": 1900,
"s": 30832,
"c": [
52.45056,
-1.93056
],
"d": {
"ru": null,
"en": "university in Birmingham, England, United Kingdom"
},
"ru": "Бирмингемский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Birmingham",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%B8%D1%80%D0%BC%D0%B8%D0%BD%D0%B3%D0%B5%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q223429",
"so": [
[
"instagram",
"https://www.instagram.com/unibirmingham/"
],
[
"x",
"https://x.com/unibirmingham"
],
[
"youtube",
"https://www.youtube.com/channel/UC5G3iPIJk_s7El-ck-BL1wA"
],
[
"linkedin",
"https://www.linkedin.com/company/166627/"
],
[
"facebook",
"https://www.facebook.com/unibirmingham"
],
[
"reddit",
"https://www.reddit.com/r/UofB/"
]
],
"ph": {
"by": "Simonham",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Aston_Webb_buildings_in_snow,_The_University_of_Birmingham,_Dec_2009.jpg"
}
},
"duke": {
"w": "https://duke.edu",
"f": 1838,
"s": 18003,
"st": 19108,
"c": [
36.00111,
-78.93889
],
"m": "Eruditio et Religio",
"d": {
"ru": "частный университет в городе Дарем, штат Северная Каролина, США",
"en": "private university in Durham, North Carolina, USA"
},
"ru": "Университет Дьюка",
"wk": {
"en": "https://en.wikipedia.org/wiki/Duke_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%94%D1%8C%D1%8E%D0%BA%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q168751",
"so": [
[
"instagram",
"https://www.instagram.com/dukeuniversity/"
],
[
"x",
"https://x.com/DukeU"
],
[
"youtube",
"https://www.youtube.com/channel/UCtXRIIGnq4rU8REt1vAuttw"
],
[
"linkedin",
"https://www.linkedin.com/company/duke-university/"
],
[
"facebook",
"https://www.facebook.com/DukeUniv"
],
[
"reddit",
"https://www.reddit.com/r/duke/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Duke_Chapel_4_16_05.jpg"
}
},
"lund": {
"w": "https://www.lu.se",
"f": 1666,
"s": 40000,
"c": [
55.70583,
13.19333
],
"m": "Ad utrumque paratus",
"d": {
"ru": "ВУЗ в Швеции основанный в 1666 году",
"en": "university located in the city of Lund in the province of Scania, Sweden"
},
"ru": "Лундский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Lund_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D1%83%D0%BD%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q218506",
"so": [
[
"instagram",
"https://www.instagram.com/lundsuniversitet/"
],
[
"x",
"https://x.com/lundsuni"
],
[
"youtube",
"https://www.youtube.com/channel/UCIzc0kTQRpk7z1CmPnAJzpw"
],
[
"linkedin",
"https://www.linkedin.com/company/lunduniversity/"
],
[
"facebook",
"https://www.facebook.com/lunduniversity"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Universitetsbyggnaden,_Lund.JPG"
}
},
"texas-austin": {
"w": "https://www.utexas.edu/",
"f": 1883,
"s": 40804,
"st": 16607,
"c": [
30.28614,
-97.73942
],
"m": "Disciplina praesidium civitatis, « What starts here changes the world »",
"d": {
"ru": "университет в Остине, Техас, США",
"en": "public university in Austin, Texas, USA"
},
"ru": "Техасский университет в Остине",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Texas_at_Austin",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%B0%D1%81%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%9E%D1%81%D1%82%D0%B8%D0%BD%D0%B5"
},
"q": "Q49213",
"so": [
[
"instagram",
"https://www.instagram.com/utaustintx/"
],
[
"x",
"https://x.com/UTAustin"
],
[
"youtube",
"https://www.youtube.com/channel/UCCLiPoSjzG1PVWyRtq0G3Fw"
],
[
"linkedin",
"https://www.linkedin.com/company/theuniversityoftexasataustin-/"
],
[
"facebook",
"https://www.facebook.com/UTAustinTX"
],
[
"reddit",
"https://www.reddit.com/r/UTAustin/"
]
],
"ph": {
"by": "Kurt Kaiser",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Texas_Main_Building_Tower_3.jpg"
}
},
"sorbonne": {
"w": "https://www.sorbonne-universite.fr/",
"f": 2018,
"s": 56821,
"st": 8000,
"c": [
48.85062,
2.34031
],
"d": {
"ru": "университет в Париже, созданный в 2018 году путём объединения Университета Париж IV и Униерситета Париж VI",
"en": "French university located in Paris, created in 2018 from the merger of Université Paris IV and Université Paris VI"
},
"ru": "Университет Сорбонны",
"wk": {
"en": "https://en.wikipedia.org/wiki/Sorbonne_University",
"ru": null
},
"q": "Q41497113",
"so": [
[
"instagram",
"https://www.instagram.com/sorbonne_univ/"
],
[
"x",
"https://x.com/Sorbonne_Univ_"
],
[
"youtube",
"https://www.youtube.com/channel/UCJRfmVMO9aeYDHDAJuEv6bw"
],
[
"linkedin",
"https://www.linkedin.com/company/sorbonne-universite/"
],
[
"facebook",
"https://www.facebook.com/sorbonne.univ.paris"
]
],
"ph": {
"by": "Moonik",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Chapelle_Sainte-Ursule_de_la_Sorbonne,_Paris_001.jpg"
}
},
"uiuc": {
"w": "https://illinois.edu",
"f": 1867,
"s": 83119,
"st": 8085,
"c": [
40.11054,
-88.22841
],
"m": "Learning and Labor",
"d": {
"ru": null,
"en": "public research university in Urbana and Champaign, Illinois, United States"
},
"ru": "Иллинойский университет в Урбана-Шампейне",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Illinois_Urbana-Champaign",
"ru": "https://ru.wikipedia.org/wiki/%D0%98%D0%BB%D0%BB%D0%B8%D0%BD%D0%BE%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%A3%D1%80%D0%B1%D0%B0%D0%BD%D0%B5-%D0%A8%D0%B0%D0%BC%D0%BF%D0%B5%D0%B9%D0%BD%D0%B5"
},
"q": "Q457281",
"so": [
[
"instagram",
"https://www.instagram.com/illinois1867/"
],
[
"x",
"https://x.com/Illinois_Alma"
],
[
"youtube",
"https://www.youtube.com/channel/UCzq2rnoZ4iC-30wYZkqRrGw"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-illinois-urbana-champaign/"
],
[
"facebook",
"https://www.facebook.com/illinois.edu"
],
[
"reddit",
"https://www.reddit.com/r/UIUC/"
]
],
"ph": {
"by": "Daniel Schwen",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:UIUC_Illini_Union_and_Main_Quad.jpg"
}
},
"tcd": {
"w": "https://www.tcd.ie/",
"f": 1592,
"s": 18174,
"st": 4008,
"c": [
53.3444,
-6.2577
],
"m": "Perpetuis futuris temporibus duraturam",
"d": {
"ru": null,
"en": "constituent college of the University of Dublin in Ireland"
},
"ru": "Тринити Колледж",
"wk": {
"en": "https://en.wikipedia.org/wiki/Trinity_College_Dublin",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%BD%D0%B8%D1%82%D0%B8-%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%B4%D0%B6_%28%D0%94%D1%83%D0%B1%D0%BB%D0%B8%D0%BD%29"
},
"q": "Q258464",
"so": [
[
"instagram",
"https://www.instagram.com/trinitycollegedublin/"
],
[
"x",
"https://x.com/tcddublin"
],
[
"youtube",
"https://www.youtube.com/channel/UCVVuAYyOt54zkIT0sezX-4Q"
],
[
"facebook",
"https://www.facebook.com/trinitycollegedublin"
],
[
"reddit",
"https://www.reddit.com/r/TCD/"
]
],
"ph": {
"by": "Imelda Casey",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:ImeldaCasey_TrinityatNight.jpg"
}
},
"paris-saclay": {
"w": "https://www.universite-paris-saclay.fr",
"f": 2019,
"s": 48722,
"c": [
48.70821,
2.16447
],
"d": {
"ru": null,
"en": "university consortium in the South of Paris"
},
"ru": "Университет Париж-Сакле",
"wk": {
"en": "https://en.wikipedia.org/wiki/Paris-Saclay_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9F%D0%B0%D1%80%D0%B8%D0%B6-%D0%A1%D0%B0%D0%BA%D0%BB%D0%B5"
},
"q": "Q109409389",
"so": [
[
"instagram",
"https://www.instagram.com/universite_paris_saclay/"
],
[
"x",
"https://x.com/UnivParisSaclay"
],
[
"youtube",
"https://www.youtube.com/channel/UCmXYWuRIjeUQJ4ermmlAAag"
],
[
"linkedin",
"https://www.linkedin.com/company/université-paris-saclay/"
],
[
"facebook",
"https://www.facebook.com/UParisSaclay"
]
],
"ph": {
"by": "Jmex",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:All%C3%A9e_des_sciences_Paris-Saclay.jpg"
}
},
"uwa": {
"w": "https://www.uwa.edu.au/",
"f": 1911,
"s": 25000,
"c": [
-31.98028,
115.81861
],
"d": {
"ru": "государственный университет на западе Австралии",
"en": "university in Perth, Western Australia"
},
"ru": "Университет Западной Австралии",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Western_Australia",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D0%BE%D0%B9_%D0%90%D0%B2%D1%81%D1%82%D1%80%D0%B0%D0%BB%D0%B8%D0%B8"
},
"q": "Q1517021",
"so": [
[
"instagram",
"https://www.instagram.com/universitywa/"
],
[
"x",
"https://x.com/uwanews"
],
[
"facebook",
"https://www.facebook.com/universitywa"
],
[
"reddit",
"https://www.reddit.com/r/uwa/"
]
],
"ph": {
"by": "-wuppertaler",
"lic": "CC BY 4.0",
"src": "https://commons.wikimedia.org/wiki/File:AUS_Perth,_Central_Business_District,_University_of_Western_Australia_0008.jpg"
}
},
"leeds": {
"w": "https://leeds.ac.uk/",
"f": 1904,
"c": [
53.80722,
-1.55167
],
"d": {
"ru": null,
"en": "university in Leeds, United Kingdom"
},
"ru": "Лидсский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Leeds",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%B8%D0%B4%D1%81%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q503424",
"so": [
[
"instagram",
"https://www.instagram.com/universityofleeds/"
],
[
"x",
"https://x.com/UniversityLeeds"
],
[
"youtube",
"https://www.youtube.com/channel/UCCXPGCJ6IGcYC-bTOd9HZrw"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-leeds/"
],
[
"facebook",
"https://www.facebook.com/universityofleeds"
],
[
"reddit",
"https://www.reddit.com/r/LeedsUni/"
]
],
"ph": {
"by": "Tim Green from Bradford",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Parkinson_Building,_Leeds_University,_England-12Sept2010.jpg"
}
},
"adelaide": {
"w": "https://adelaide.edu.au/",
"f": 2026,
"s": 74000,
"st": 8,
"c": [
-34.9204,
138.6068
],
"m": "A university for the future",
"d": {
"ru": null,
"en": "public university in South Australia"
},
"ru": "Аделаидский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Adelaide_University",
"ru": null
},
"q": "Q123125135",
"so": [
[
"instagram",
"https://www.instagram.com/adelaideuni/"
],
[
"youtube",
"https://www.youtube.com/channel/UCF9LObuThf_u28W1NzJvy6g"
],
[
"linkedin",
"https://www.linkedin.com/company/adelaideuni/"
],
[
"facebook",
"https://www.facebook.com/adelaideuni"
]
],
"ph": {
"by": "Yu Chu Chin",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Adelaide_University_in_May_2026_(DSCF7059).jpg"
}
},
"glasgow": {
"w": "https://gla.ac.uk/",
"f": 1451,
"c": [
55.87222,
-4.28806
],
"d": {
"ru": null,
"en": "university in Glasgow, Scotland, United Kingdom, founded in 1451"
},
"ru": "Университет Глазго",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Glasgow",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%93%D0%BB%D0%B0%D0%B7%D0%B3%D0%BE"
},
"q": "Q192775",
"so": [
[
"instagram",
"https://www.instagram.com/uofglasgow/"
],
[
"x",
"https://x.com/UofGlasgow"
],
[
"facebook",
"https://www.facebook.com/UofGlasgow"
],
[
"reddit",
"https://www.reddit.com/r/GlasgowUni/"
]
],
"ph": {
"by": "Diliff",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Glasgow_Gilbert_Scott_Building_-_Feb_2008.jpg"
}
},
"ucsd": {
"w": "https://ucsd.edu",
"f": 1960,
"s": 42875,
"st": 16266,
"c": [
32.87889,
-117.23611
],
"d": {
"ru": null,
"en": "public university in La Jolla, California, United States"
},
"ru": "Университет Калифорнии в Сан-Диего",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_California%2C_San_Diego",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%A1%D0%B0%D0%BD-%D0%94%D0%B8%D0%B5%D0%B3%D0%BE"
},
"q": "Q622664",
"so": [
[
"instagram",
"https://www.instagram.com/ucsandiego/"
],
[
"x",
"https://x.com/UCSanDiego"
],
[
"linkedin",
"https://www.linkedin.com/company/ucsandiego/"
],
[
"facebook",
"https://www.facebook.com/UCSanDiego"
],
[
"reddit",
"https://www.reddit.com/r/UCSD/"
]
],
"ph": {
"by": "Alex Hansen",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Price_Center,_UCSD.jpg"
}
},
"kth-royal": {
"w": "https://www.kth.se",
"f": 1827,
"s": 14278,
"c": [
59.34722,
18.07278
],
"m": "Vetenskap och Konst",
"d": {
"ru": "университет в Стокгольме, Швеция",
"en": "university in Stockholm, Sweden"
},
"ru": "Королевский технологический институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/KTH_Royal_Institute_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%BE%D0%BB%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82"
},
"q": "Q854280",
"so": [
[
"x",
"https://x.com/KTHuniversity"
],
[
"facebook",
"https://www.facebook.com/kth"
],
[
"reddit",
"https://www.reddit.com/r/kth/"
]
],
"ph": {
"by": "Jonas Bergsten",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Royal_institute_of_technology_Sweden_20050616.jpg"
}
},
"sheffield": {
"w": "https://sheffield.ac.uk/",
"f": 1905,
"c": [
53.38072,
-1.48881
],
"d": {
"ru": null,
"en": "university in Sheffield, United Kingdom"
},
"ru": "Шеффилдский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Sheffield",
"ru": "https://ru.wikipedia.org/wiki/%D0%A8%D0%B5%D1%84%D1%84%D0%B8%D0%BB%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q823917",
"so": [
[
"instagram",
"https://www.instagram.com/theuniversityofsheffield/"
],
[
"x",
"https://x.com/sheffielduni"
],
[
"facebook",
"https://www.facebook.com/theuniversityofsheffield"
],
[
"reddit",
"https://www.reddit.com/r/uos/"
]
],
"ph": {
"by": "Paolo Margari from Sheffield, United Kingdom / Italy",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Sir_Frederick_Mappin_Building.jpg"
}
},
"uba": {
"w": "https://uba.ar",
"f": 1821,
"s": 367762,
"c": [
-34.59972,
-58.37306
],
"m": "Argentum virtus robur et studium",
"d": {
"ru": "крупнейший университет Аргентины",
"en": "public research university in Buenos Aires, Argentina"
},
"ru": "Университет Буэнос-Айреса",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Buenos_Aires",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%91%D1%83%D1%8D%D0%BD%D0%BE%D1%81-%D0%90%D0%B9%D1%80%D0%B5%D1%81%D0%B0"
},
"q": "Q194223",
"so": [
[
"x",
"https://x.com/ubaonline"
]
],
"ph": {
"by": "JonySniuk",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Fachada_Facultad_de_Ciencias_Econ%C3%B3micas_UBA_(2).jpg"
}
},
"durham": {
"w": "https://durham.ac.uk",
"f": 1832,
"s": 19520,
"st": 4270,
"c": [
54.775,
-1.575
],
"m": "Fundamenta eius super montibus sanctis",
"d": {
"ru": null,
"en": "collegiate public research university in Durham, England, United Kingdom"
},
"ru": "Даремский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Durham_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%94%D0%B0%D1%80%D0%B5%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q458393",
"so": [
[
"instagram",
"https://www.instagram.com/durhamuniversity/"
],
[
"x",
"https://x.com/durham_uni"
],
[
"facebook",
"https://www.facebook.com/durhamuniversity"
]
],
"ph": {
"by": "Benjamin Smith",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Durham_-_Castle_-_02.jpg"
}
},
"heidelberg": {
"w": "https://www.uni-heidelberg.de/",
"f": 1386,
"s": 28413,
"c": [
49.41028,
8.70639
],
"d": {
"ru": "университет в Гейдельберге, Германия",
"en": "public research university in Heidelberg, Baden-Württemberg, Germany"
},
"ru": "Гейдельбергский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Heidelberg_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%B5%D0%B9%D0%B4%D0%B5%D0%BB%D1%8C%D0%B1%D0%B5%D1%80%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q151510",
"so": [
[
"instagram",
"https://www.instagram.com/uniheidelberg/"
],
[
"x",
"https://x.com/uniheidelberg"
],
[
"youtube",
"https://www.youtube.com/channel/UCb9svouAi1XHRqlOs8LXbBg"
],
[
"linkedin",
"https://www.linkedin.com/company/uni-heidelberg/"
],
[
"facebook",
"https://www.facebook.com/uniheidelberg"
]
],
"ph": {
"by": "4028mdk09",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Friedrichsbau_Heidelberg_Altstadt_Bunsen_Statue.JPG"
}
},
"politecnico-milano": {
"w": "https://www.polimi.it",
"f": 1863,
"c": [
45.47803,
9.22732
],
"d": {
"ru": "университет в Милане, Италия",
"en": "technical university in Milan, Italy"
},
"ru": "Миланский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Polytechnic_University_of_Milan",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B8%D0%BB%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q392904",
"so": [
[
"instagram",
"https://www.instagram.com/polimi/"
],
[
"x",
"https://x.com/polimi"
],
[
"youtube",
"https://www.youtube.com/channel/UCpsWnYht0ZrX85Qn0mn7QkQ"
],
[
"facebook",
"https://www.facebook.com/polimi"
]
],
"ph": {
"by": "NuclearNiranjan",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Polimi_Leonardo_campus_main_building.jpg"
}
},
"uts": {
"w": "https://www.uts.edu.au/",
"f": 1988,
"st": 3977,
"c": [
-33.88326,
151.20041
],
"d": {
"ru": "университет в Сиднее (Австралия)",
"en": "university in Sydney, Australia"
},
"ru": "Технологический университет Сиднея",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Technology_Sydney",
"ru": null
},
"q": "Q1145731",
"so": [
[
"instagram",
"https://www.instagram.com/utsengage/"
],
[
"x",
"https://x.com/utsengage"
],
[
"facebook",
"https://www.facebook.com/UTSEngage"
],
[
"reddit",
"https://www.reddit.com/r/uts/"
]
],
"ph": {
"by": "J Bar",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Ultimo_UTS_Tower.JPG"
}
},
"uppsala": {
"w": "https://www.uu.se",
"f": 1477,
"c": [
59.8575,
17.62889
],
"m": "Gratiae veritas naturae",
"d": {
"ru": "университет в Уппсале, Швеция",
"en": "research university in Uppsala, Sweden"
},
"ru": "Уппсальский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Uppsala_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BF%D0%BF%D1%81%D0%B0%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q185246",
"so": [
[
"instagram",
"https://www.instagram.com/uppsalauniversity/"
],
[
"x",
"https://x.com/uppsalauni"
],
[
"facebook",
"https://www.facebook.com/uppsala.universitet"
]
],
"ph": {
"by": "This image was produced by me, David Castor (user:dcastor). The pictures I submi",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Universitas_Regia_Upsaliensis.jpg"
}
},
"nanjing": {
"w": "https://www.nju.edu.cn/main.htm",
"f": 1915,
"st": 2135,
"c": [
32.05611,
118.775
],
"m": "Sincerity with Aspiration, Perseverance with Integrity.",
"d": {
"ru": null,
"en": "public university in Nanjing, China"
},
"ru": "Нанкинский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Nanjing_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BD%D0%BA%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q683580",
"so": [
[
"instagram",
"https://www.instagram.com/nanjinguniversity1902/"
],
[
"x",
"https://x.com/NJU1902"
],
[
"youtube",
"https://www.youtube.com/channel/UCsvpp3GPU4q5-wdTzASqzdA"
],
[
"linkedin",
"https://www.linkedin.com/company/nanjing-university/"
],
[
"facebook",
"https://www.facebook.com/61571910657395"
],
[
"reddit",
"https://www.reddit.com/r/NJU/"
]
],
"ph": {
"by": "猫猫的日记本",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Main_Gate_of_Nanjing_University_Gulou_Campus_2012-11.JPG"
}
},
"copenhagen": {
"w": "https://www.ku.dk/",
"f": 1479,
"c": [
55.67972,
12.5725
],
"d": {
"ru": "университет в Копенгагене, Дания",
"en": "public research university in Copenhagen, Denmark"
},
"ru": "Копенгагенский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Copenhagen",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BF%D0%B5%D0%BD%D0%B3%D0%B0%D0%B3%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q186285",
"so": [
[
"instagram",
"https://www.instagram.com/university_of_copenhagen/"
],
[
"x",
"https://x.com/koebenhavns_uni"
],
[
"youtube",
"https://www.youtube.com/channel/UCm-QStA4kGkuOiH9Cla4QLw"
],
[
"facebook",
"https://www.facebook.com/universitet"
]
],
"ph": {
"by": "Mik Hartwell",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:University_Main_Building.jpg"
}
},
"pennsylvania-state": {
"f": 1855,
"s": 78323,
"st": 23115,
"c": [
40.79611,
-77.86278
],
"d": {
"ru": null,
"en": "public university in Pennsylvania, United States"
},
"ru": "Университет штата Пенсильвания",
"wk": {
"en": "https://en.wikipedia.org/wiki/Pennsylvania_State_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D1%88%D1%82%D0%B0%D1%82%D0%B0_%D0%9F%D0%B5%D0%BD%D1%81%D0%B8%D0%BB%D1%8C%D0%B2%D0%B0%D0%BD%D0%B8%D1%8F"
},
"q": "Q739627",
"so": [
[
"instagram",
"https://www.instagram.com/pennstate/"
],
[
"x",
"https://x.com/penn_state"
],
[
"youtube",
"https://www.youtube.com/channel/UCGPaHt4t8pJx2TD9GGQQWDQ"
],
[
"facebook",
"https://www.facebook.com/pennstate"
],
[
"tiktok",
"https://www.tiktok.com/@pennstate"
],
[
"reddit",
"https://www.reddit.com/r/PennStateUniversity/"
]
],
"ph": {
"by": "George Chriss",
"lic": "CC BY 2.5",
"src": "https://commons.wikimedia.org/wiki/File:Penn_state_old_main_summer.jpg"
}
},
"washington": {
"w": "https://washington.edu",
"f": 1861,
"s": 47571,
"st": 16174,
"c": [
47.65417,
-122.30806
],
"m": "Lux sit",
"d": {
"ru": "государственный научно-исследовательский университет в Сиэтле, штат Вашингтон",
"en": "public research university in Seattle, Washington, United States"
},
"ru": "Вашингтонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Washington",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D0%B0%D1%88%D0%B8%D0%BD%D0%B3%D1%82%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q219563",
"so": [
[
"instagram",
"https://www.instagram.com/uofwa/"
],
[
"x",
"https://x.com/UW"
],
[
"youtube",
"https://www.youtube.com/channel/UCJgq3uJ5jFCbNB06TC9BFBw"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-washington/"
],
[
"facebook",
"https://www.facebook.com/UofWA"
],
[
"reddit",
"https://www.reddit.com/r/udub/"
]
],
"ph": {
"by": "Martin Kraft",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:MK03244_University_of_Washington_Drumheller_Fountain.jpg"
}
},
"bu": {
"w": "https://bu.edu/",
"f": 1869,
"s": 29338,
"st": 7450,
"c": [
42.34889,
-71.10028
],
"d": {
"ru": null,
"en": "private research university in Boston, Massachusetts, United States"
},
"ru": "Бостонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Boston_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%BE%D1%81%D1%82%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q49110",
"so": [
[
"x",
"https://x.com/BU_Tweets"
],
[
"youtube",
"https://www.youtube.com/channel/UCuNjAAXrEmQyxLAanISnZUw"
],
[
"linkedin",
"https://www.linkedin.com/company/boston-university/"
],
[
"facebook",
"https://www.facebook.com/BostonUniversity"
],
[
"reddit",
"https://www.reddit.com/r/BostonU/"
]
],
"ph": {
"by": "Fletcher6",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:BU_College_of_Communication.jpg"
}
},
"osaka": {
"w": "https://www.osaka-u.ac.jp/ja",
"f": 1931,
"s": 23234,
"c": [
34.81917,
135.52667
],
"d": {
"ru": null,
"en": "higher education institution in Osaka Prefecture, Japan"
},
"ru": "Осакский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Osaka",
"ru": "https://ru.wikipedia.org/wiki/%D0%9E%D1%81%D0%B0%D0%BA%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q651233",
"so": [
[
"instagram",
"https://www.instagram.com/osakauniversity/"
],
[
"x",
"https://x.com/osaka_univ_e"
],
[
"facebook",
"https://www.facebook.com/OsakaUniversity"
]
],
"ph": {
"by": "ignis",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Osaka_University_Faculty_of_Medicine.jpg"
}
},
"alberta": {
"w": "https://www.ualberta.ca",
"f": 1906,
"s": 31185,
"st": 14892,
"c": [
53.52444,
-113.52444
],
"m": "Quaecumque vera",
"d": {
"ru": "университет в Эдмонтоне, Альберта, Канада",
"en": "public research university in Edmonton, Alberta, Canada"
},
"ru": "Альбертский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Alberta",
"ru": "https://ru.wikipedia.org/wiki/%D0%90%D0%BB%D1%8C%D0%B1%D0%B5%D1%80%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q640694",
"so": [
[
"instagram",
"https://www.instagram.com/ualberta/"
],
[
"x",
"https://x.com/ualbertaalumni"
],
[
"facebook",
"https://www.facebook.com/ualberta"
],
[
"reddit",
"https://www.reddit.com/r/uAlberta/"
]
],
"ph": {
"by": "WinterforceMedia WinterE229",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Convocation_Hall_University_of_Alberta_Edmonton_Alberta_Canada_02.jpg"
}
},
"science-tokyo": {
"w": "https://www.isct.ac.jp/",
"f": 2024,
"s": 13000,
"c": [
35.6066,
139.6838
],
"d": {
"ru": "Национальный университет в Токио, Япония",
"en": "public research university in Tokyo, Japan"
},
"ru": "Токийский университет науки",
"wk": {
"en": "https://en.wikipedia.org/wiki/Institute_of_Science_Tokyo",
"ru": null
},
"q": "Q116264906",
"so": [
[
"instagram",
"https://www.instagram.com/sciencetokyo_ja/"
],
[
"x",
"https://x.com/sciencetokyo_ja"
]
],
"ph": {
"by": "Kakidai",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Main_Building_-_Tokyo_Institute_of_Technology.jpg"
}
},
"nottingham": {
"w": "https://www.nottingham.ac.uk/",
"f": 1881,
"c": [
52.93889,
-1.19694
],
"d": {
"ru": null,
"en": "public research university in Nottingham, England"
},
"ru": "Ноттингемский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Nottingham",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%BE%D1%82%D1%82%D0%B8%D0%BD%D0%B3%D0%B5%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q472316",
"so": [
[
"instagram",
"https://www.instagram.com/uniofnottingham/"
],
[
"x",
"https://x.com/UniofNottingham"
],
[
"facebook",
"https://www.facebook.com/UniofNottingham"
]
],
"ph": {
"by": "Greentreepencil",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Nottingham,_Trent_Building.jpg"
}
},
"freie-berlin": {
"w": "https://www.fu-berlin.de/",
"f": 1948,
"s": 37908,
"st": 7856,
"c": [
52.45432,
13.29348
],
"m": "Veritas, Iustitia, Libertas",
"d": {
"ru": "университет в Берлине",
"en": "public research university in Berlin, Germany"
},
"ru": "Свободный университет Берлина",
"wk": {
"en": "https://en.wikipedia.org/wiki/Free_University_of_Berlin",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%91%D0%B5%D1%80%D0%BB%D0%B8%D0%BD%D0%B0"
},
"q": "Q153006",
"so": [
[
"instagram",
"https://www.instagram.com/fu_berlin/"
],
[
"x",
"https://x.com/FU_Berlin"
],
[
"youtube",
"https://www.youtube.com/channel/UChGMnECSItBUYZH1YIXLj-w"
],
[
"linkedin",
"https://www.linkedin.com/company/freie-universitat-berlin/"
],
[
"facebook",
"https://www.facebook.com/freieuniversitaetberlin"
]
],
"ph": {
"by": "torinberl",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Freie_Universitaet_Berlin_-_Gebaeudekomplex_Rost-_und_Silberlaube.jpg"
}
},
"uzh": {
"w": "https://www.uzh.ch/",
"f": 1833,
"s": 25732,
"c": [
47.37472,
8.54833
],
"d": {
"ru": "университет в Цюрихе, Швейцария",
"en": "public research university in Zurich, Switzerland"
},
"ru": "Цюрихский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Zurich",
"ru": "https://ru.wikipedia.org/wiki/%D0%A6%D1%8E%D1%80%D0%B8%D1%85%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q206702",
"so": [
[
"instagram",
"https://www.instagram.com/uzh.ch/"
],
[
"x",
"https://x.com/uzh_ch"
],
[
"youtube",
"https://www.youtube.com/channel/UCFOGIrrWJ_HTObJxzLAjAVA"
],
[
"facebook",
"https://www.facebook.com/uzh.ch"
],
[
"reddit",
"https://www.reddit.com/r/uzh/"
]
],
"ph": {
"by": "CEphoto, Uwe Aranas",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_Switzerland-University-of-Zurich-Main-Building-01.jpg"
}
},
"purdue": {
"w": "https://purdue.edu",
"f": 1869,
"s": 59034,
"st": 11369,
"c": [
40.425,
-86.92306
],
"d": {
"ru": null,
"en": "public research university in West Lafayette, Indiana, United States"
},
"ru": "Университет Пердью",
"wk": {
"en": "https://en.wikipedia.org/wiki/Purdue_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D1%91%D1%80%D0%B4%D1%8C%D1%8E%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q217741",
"so": [
[
"instagram",
"https://www.instagram.com/lifeatpurdue/"
],
[
"x",
"https://x.com/lifeatpurdue"
],
[
"youtube",
"https://www.youtube.com/channel/UCOSY-LKMuJZn4HGsJZHfQDw"
],
[
"linkedin",
"https://www.linkedin.com/company/purdue-university/"
],
[
"facebook",
"https://www.facebook.com/PurdueUniversity"
],
[
"reddit",
"https://www.reddit.com/r/Purdue/"
]
],
"ph": {
"by": "Abhijitsathe",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:2816_px_-_University_Hall_Purdue_University_Fall_2006.JPG"
}
},
"ucd": {
"w": "https://www.ucd.ie/",
"f": 1854,
"s": 33321,
"c": [
53.3076,
-6.21981
],
"d": {
"ru": "университет",
"en": "university located in Dublin, Ireland"
},
"ru": "Дублинский университетский колледж",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_College_Dublin",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%B4%D0%B6_%D0%94%D1%83%D0%B1%D0%BB%D0%B8%D0%BD%D0%B0"
},
"q": "Q1068258",
"so": [
[
"instagram",
"https://www.instagram.com/universitycollegedublin/"
],
[
"x",
"https://x.com/ucddublin"
],
[
"youtube",
"https://www.youtube.com/channel/UCFNm26OW87Dm3fZ1txX1vGA"
],
[
"linkedin",
"https://www.linkedin.com/company/8462/"
],
[
"facebook",
"https://www.facebook.com/universitycollegedublin"
],
[
"reddit",
"https://www.reddit.com/r/ucd/"
]
],
"ph": {
"by": "Leandro Neumann Ciuffo",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:University_College_Dublin_Campus_Photo1.jpg"
}
},
"tohoku": {
"w": "http://www.tohoku.ac.jp/",
"f": 1907,
"s": 17975,
"c": [
38.25417,
140.87361
],
"m": "研究第一主義門戸開放実学尊重の精神",
"d": {
"ru": null,
"en": "Higher education institution in Miyagi Prefecture, Japan"
},
"ru": "Университет Тохоку",
"wk": {
"en": "https://en.wikipedia.org/wiki/Tohoku_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A2%D0%BE%D1%85%D0%BE%D0%BA%D1%83"
},
"q": "Q1062129",
"so": [
[
"instagram",
"https://www.instagram.com/tohoku_uni/"
],
[
"x",
"https://x.com/TohokuUniPR"
],
[
"facebook",
"https://www.facebook.com/TohokuUniversityPR"
]
],
"ph": {
"by": "掬茶",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Kawauchi_campus_of_Tohoku_University_20220910a.jpg"
}
},
"qmul": {
"w": "https://qmul.ac.uk",
"f": 1882,
"s": 16000,
"st": 3000,
"c": [
51.52407,
-0.04037
],
"d": {
"ru": "ВУЗ в Лондоне",
"en": "public research university in London, United Kingdom; constituent college of the federal University of London"
},
"ru": "Лондонский университет королевы Марии",
"wk": {
"en": "https://en.wikipedia.org/wiki/Queen_Mary_University_of_London",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%BE%D0%BD%D0%B4%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%BA%D0%BE%D1%80%D0%BE%D0%BB%D0%B5%D0%B2%D1%8B_%D0%9C%D0%B0%D1%80%D0%B8%D0%B8"
},
"q": "Q195668",
"so": [
[
"instagram",
"https://www.instagram.com/officialqmul/"
],
[
"x",
"https://x.com/QMUL"
],
[
"facebook",
"https://www.facebook.com/QMUL"
]
],
"ph": {
"by": "Ewan Munro from London, UK",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Queens%27_Building_(2899476115).jpg"
}
},
"rwth-aachen": {
"w": "https://www.rwth-aachen.de/",
"f": 1870,
"s": 47521,
"st": 10292,
"c": [
50.77778,
6.07806
],
"d": {
"ru": "высшее учебное заведение в Ахене, Германия",
"en": "university in Aachen, Germany"
},
"ru": "Рейнско-Вестфальский технический университет Ахена",
"wk": {
"en": "https://en.wikipedia.org/wiki/RWTH_Aachen_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A0%D0%B5%D0%B9%D0%BD%D1%81%D0%BA%D0%BE-%D0%92%D0%B5%D1%81%D1%82%D1%84%D0%B0%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%90%D1%85%D0%B5%D0%BD%D0%B0"
},
"q": "Q273263",
"so": [
[
"instagram",
"https://www.instagram.com/rwthaachenuniversity/"
],
[
"x",
"https://x.com/RWTH"
],
[
"youtube",
"https://www.youtube.com/channel/UCEZcpB-TGUZ6dtNMutKaL6g"
],
[
"linkedin",
"https://www.linkedin.com/company/rwth-aachen-university/"
],
[
"facebook",
"https://www.facebook.com/RWTHAachenUniversity"
],
[
"tiktok",
"https://www.tiktok.com/@rwth_aachen_university"
],
[
"reddit",
"https://www.reddit.com/r/rwth/"
]
],
"ph": {
"by": "Hendrik Brixius",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:1196-18-rwth-aachen-hg-von-hendrik-brixius.jpg"
}
},
"dtu": {
"w": "https://www.dtu.dk/",
"f": 1829,
"st": 5800,
"c": [
55.78615,
12.52336
],
"m": "Det bli'r til noget",
"d": {
"ru": null,
"en": "university in the town Kongens Lyngby"
},
"ru": "Датский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Technical_University_of_Denmark",
"ru": "https://ru.wikipedia.org/wiki/%D0%94%D0%B0%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1269766",
"so": [
[
"instagram",
"https://www.instagram.com/dtudk/"
],
[
"x",
"https://x.com/DTUtweet"
],
[
"facebook",
"https://www.facebook.com/dtudk"
]
],
"ph": {
"by": "This file was made by Thomas Hindsgaul, and should be credited as such. If you m",
"lic": "CC BY 2.5 dk",
"src": "https://commons.wikimedia.org/wiki/File:DTU_03-05-06_03.jpg"
}
},
"postech": {
"w": "http://www.postech.edu/",
"f": 1986,
"c": [
36.01088,
129.32267
],
"d": {
"ru": null,
"en": "private university based in Pohang, South Korea"
},
"ru": "Пхоханский университет науки и технологии",
"wk": {
"en": "https://en.wikipedia.org/wiki/Pohang_University_of_Science_and_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D1%85%D0%BE%D1%85%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%BD%D0%B0%D1%83%D0%BA%D0%B8_%D0%B8_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D0%B8"
},
"q": "Q40018",
"so": [
[
"instagram",
"https://www.instagram.com/postech2020/"
],
[
"x",
"https://x.com/postech2020"
],
[
"facebook",
"https://www.facebook.com/POSTECH1986"
]
],
"ph": {
"by": "My own work",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:POSTECH_plaza.jpg"
}
},
"king-saud": {
"w": "https://ksu.edu.sa",
"f": 1957,
"s": 61412,
"st": 6322,
"c": [
24.722,
46.627
],
"m": "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ",
"d": {
"ru": null,
"en": "University in Saudi Arabia"
},
"ru": "Университет короля Сауда",
"wk": {
"en": "https://en.wikipedia.org/wiki/King_Saud_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%BA%D0%BE%D1%80%D0%BE%D0%BB%D1%8F_%D0%A1%D0%B0%D1%83%D0%B4%D0%B0"
},
"q": "Q1752043",
"so": [
[
"instagram",
"https://www.instagram.com/king_saud_university/"
],
[
"x",
"https://x.com/_ksu"
],
[
"youtube",
"https://www.youtube.com/channel/UCb60XLNuuc5TjZZ5xvqBOYQ"
],
[
"linkedin",
"https://www.linkedin.com/company/king-saud-university/"
],
[
"facebook",
"https://www.facebook.com/King.Saud.University"
]
],
"ph": {
"by": "Abrnkak",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:King_saud_university_entrance.jpg"
}
},
"skku": {
"w": "https://www.skku.edu/",
"f": 1398,
"s": 36136,
"c": [
37.58722,
126.99417
],
"d": {
"ru": "Знания страны",
"en": "private university in Seoul and Suwon, South Korea"
},
"ru": "Университет Сонгюнгван",
"wk": {
"en": "https://en.wikipedia.org/wiki/Sungkyunkwan_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A1%D0%BE%D0%BD%D0%B3%D1%8E%D0%BD%D0%B3%D0%B2%D0%B0%D0%BD"
},
"q": "Q41085",
"so": [
[
"instagram",
"https://www.instagram.com/sungkyunkwan_univ_official/"
],
[
"facebook",
"https://www.facebook.com/sungkyunkwanuniversity1398"
]
],
"ph": {
"by": "Christian Bolz",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:600_Anniversary_Hall_(3).JPG"
}
},
"qatar": {
"w": "http://www.qu.edu.qa",
"f": 1973,
"s": 20000,
"st": 700,
"c": [
25.3746,
51.4902
],
"d": {
"ru": null,
"en": "public university in Qatar"
},
"ru": "Университет Катара",
"wk": {
"en": "https://en.wikipedia.org/wiki/Qatar_University",
"ru": null
},
"q": "Q1574578",
"so": [
[
"instagram",
"https://www.instagram.com/qataruniversity/"
],
[
"x",
"https://x.com/qataruniversity"
],
[
"facebook",
"https://www.facebook.com/qataruniversity"
]
],
"ph": {
"by": "Hamran",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:QatarUniversityEastView.jpg"
}
},
"kit": {
"w": "https://www.kit.edu/",
"f": 2009,
"s": 23321,
"c": [
49.0996,
8.4319
],
"d": {
"ru": "институт в Карлсруэ, Германия",
"en": "technical university and research center in Karlsruhe, Germany"
},
"ru": "Технологический институт Карлсруэ",
"wk": {
"en": "https://en.wikipedia.org/wiki/Karlsruhe_Institute_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82_%D0%9A%D0%B0%D1%80%D0%BB%D1%81%D1%80%D1%83%D1%8D"
},
"q": "Q309988",
"so": [
[
"x",
"https://x.com/kitkarlsruhe"
],
[
"facebook",
"https://www.facebook.com/KIT.Karlsruhe.Official"
]
],
"ph": {
"by": "AlterVista at German Wikipedia",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Karlsruhe_Uni_Hauptgebaeude.jpg"
}
},
"sapienza-rome": {
"w": "https://www.uniroma1.it/it/",
"f": 1303,
"s": 100155,
"st": 8502,
"c": [
41.90333,
12.51583
],
"m": "Il futuro è passato qui",
"d": {
"ru": null,
"en": "Italian university founded in Rome in 1303"
},
"ru": "Римский университет Ла Сапиенца",
"wk": {
"en": "https://en.wikipedia.org/wiki/Sapienza_University_of_Rome",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BF%D0%B8%D0%B5%D0%BD%D1%86%D0%B0_%28%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%29"
},
"q": "Q209344",
"so": [
[
"instagram",
"https://www.instagram.com/sapienzaroma/"
],
[
"x",
"https://x.com/SapienzaRoma"
],
[
"facebook",
"https://www.facebook.com/SapienzaRoma"
]
],
"ph": {
"by": "Melirius",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Sapienza_entrance_(20040201351).jpg"
}
},
"southampton": {
"w": "https://southampton.ac.uk/",
"f": 1862,
"s": 21335,
"c": [
50.93463,
-1.39595
],
"d": {
"ru": "университет в Англии",
"en": "research university located in Southampton, United Kingdom"
},
"ru": "Саутгемптонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Southampton",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B0%D1%83%D1%82%D0%B3%D0%B5%D0%BC%D0%BF%D1%82%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q76473",
"so": [
[
"instagram",
"https://www.instagram.com/uni_southampton/"
],
[
"x",
"https://x.com/unisouthampton"
],
[
"facebook",
"https://www.facebook.com/unisouthampton"
]
],
"ph": {
"by": "Iamtheabelman",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:HartleyLibraryFront.JPG"
}
},
"waterloo": {
"w": "https://uwaterloo.ca",
"f": 1956,
"s": 29956,
"st": 12016,
"c": [
43.46889,
-80.54
],
"m": "Concordia cum veritate",
"d": {
"ru": null,
"en": "public research university in Waterloo, Ontario, Canada"
},
"ru": "Университет Уотерлу",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Waterloo",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A3%D0%BE%D1%82%D0%B5%D1%80%D0%BB%D1%83"
},
"q": "Q1049470",
"so": [
[
"x",
"https://x.com/uWaterloo"
],
[
"facebook",
"https://www.facebook.com/university.waterloo"
],
[
"reddit",
"https://www.reddit.com/r/uwaterloo/"
]
],
"ph": {
"by": "JFVoll",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Waterloo_(Waterloo_Campus)_-_Waterloo,_Ontario.jpg"
}
},
"utrecht": {
"w": "https://www.uu.nl/",
"f": 1636,
"st": 6700,
"c": [
52.08528,
5.175
],
"d": {
"ru": "ВУЗ в Нидерландах",
"en": "university in the Netherlands"
},
"ru": "Утрехтский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Utrecht_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D1%82%D1%80%D0%B5%D1%85%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q221653",
"so": [
[
"instagram",
"https://www.instagram.com/utrechtuniversity/"
],
[
"x",
"https://x.com/uniutrecht"
],
[
"facebook",
"https://www.facebook.com/UtrechtUniversity"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 2.5",
"src": "https://commons.wikimedia.org/wiki/File:Academiegebouw-utrecht-the-netherlands.png"
}
},
"lomonosov-moscow-state": {
"w": "https://www.msu.ru/",
"f": 1755,
"s": 38150,
"c": [
55.7025,
37.53056
],
"m": "Scientia est clara cognitio veritatis, illustratio mentis",
"d": {
"ru": "университет в Москве, Россия; один из старейших и крупнейших университетов России",
"en": "public research university in Moscow, Russia"
},
"ru": "Московский государственный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Moscow_State_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%B3%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q13164",
"so": [
[
"instagram",
"https://www.instagram.com/official_msu/"
],
[
"x",
"https://x.com/MSU_1755"
],
[
"youtube",
"https://www.youtube.com/channel/UCcg5I66BEM776H-qZIx2V_w"
],
[
"facebook",
"https://www.facebook.com/MoscowStateUniversity"
],
[
"telegram",
"https://t.me/naukamsu"
]
],
"ph": {
"by": "I.s.kopytov",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:%D0%9C%D0%93%D0%A3,_%D0%B2%D0%B8%D0%B4_%D1%81_%D0%B2%D0%BE%D0%B7%D0%B4%D1%83%D1%85%D0%B0.jpg"
}
},
"st-andrews": {
"w": "https://st-andrews.ac.uk",
"f": 1413,
"s": 10425,
"c": [
56.34121,
-2.79301
],
"d": {
"ru": "старейший университет в Шотландии в городе Сент-Андрус",
"en": "university in St Andrews, Fife, Scotland, UK"
},
"ru": "Сент-Эндрюсский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_St_Andrews",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D0%B5%D0%BD%D1%82-%D0%AD%D0%BD%D0%B4%D1%80%D1%8E%D1%81%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q216273",
"so": [
[
"instagram",
"https://www.instagram.com/uniofstandrews/"
],
[
"x",
"https://x.com/univofstandrews"
],
[
"facebook",
"https://www.facebook.com/uniofsta"
],
[
"reddit",
"https://www.reddit.com/r/standrews/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:St_Andrews_University_Classics_Building.jpg"
}
},
"iitd": {
"w": "http://www.iitd.ac.in",
"f": 1961,
"c": [
28.54358,
77.19312
],
"d": {
"ru": null,
"en": "public research university located in Delhi"
},
"ru": "Индийский технический институт в Дели",
"wk": {
"en": "https://en.wikipedia.org/wiki/IIT_Delhi",
"ru": null
},
"q": "Q1194650",
"ph": {
"by": "Nithinmohan",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:IIT_Delhi.JPG"
}
},
"leiden": {
"w": "https://www.universiteitleiden.nl/",
"f": 1575,
"s": 33474,
"st": 7860,
"c": [
52.15694,
4.48528
],
"m": "Libertatis Praesidium",
"d": {
"ru": "университет в Нидерландах",
"en": "public university in the Netherlands"
},
"ru": "Лейденский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Leiden_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%B5%D0%B9%D0%B4%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q156598",
"so": [
[
"instagram",
"https://www.instagram.com/universiteitleiden/"
],
[
"x",
"https://x.com/UniLeiden"
],
[
"youtube",
"https://www.youtube.com/channel/UCVYvjcAFF4urHb8X5Tmt_vA"
],
[
"facebook",
"https://www.facebook.com/UniversiteitLeiden"
]
],
"ph": {
"by": "Rudolphous",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Leiden_-_Rapenburg_73.jpg"
}
},
"pontificia-catolica-chile": {
"w": "https://www.uc.cl/",
"f": 1888,
"c": [
-33.44115,
-70.64069
],
"d": {
"ru": null,
"en": "Chilean university"
},
"ru": "Папский католический университет Чили",
"wk": {
"en": "https://en.wikipedia.org/wiki/Pontifical_Catholic_University_of_Chile",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D1%82%D0%BE%D0%BB%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A7%D0%B8%D0%BB%D0%B8"
},
"q": "Q1129925",
"so": [
[
"instagram",
"https://www.instagram.com/ucatolicaoficial/"
],
[
"x",
"https://x.com/ucatolica"
],
[
"youtube",
"https://www.youtube.com/channel/UCAfl9v22I3cD2SZB9z3kNMw"
],
[
"linkedin",
"https://www.linkedin.com/company/pontificia-universidad-cat-lica-de-chile/"
],
[
"facebook",
"https://www.facebook.com/ucatolica"
],
[
"reddit",
"https://www.reddit.com/r/PUC/"
]
],
"ph": {
"by": "Sfs90",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Casa_Central_Pontificia_Universidad_Catolica_de_Chile.JPG"
}
},
"rmit": {
"w": "https://www.rmit.edu.au/",
"f": 1887,
"st": 3230,
"c": [
-37.80778,
144.96333
],
"m": "Perita manus mens exculta",
"d": {
"ru": null,
"en": "public Australian university based in Melbourne"
},
"ru": "Мельбурнский королевский технологический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Royal_Melbourne_Institute_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B5%D0%BB%D1%8C%D0%B1%D1%83%D1%80%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%BE%D1%80%D0%BE%D0%BB%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1057890",
"so": [
[
"instagram",
"https://www.instagram.com/rmituwc/"
],
[
"x",
"https://x.com/rmitslab"
]
],
"ph": {
"by": "Donaldytong",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:RMIT_University_Building_01.jpg"
}
},
"rice": {
"w": "https://rice.edu",
"f": 1891,
"s": 7956,
"st": 3543,
"c": [
29.71694,
-95.40278
],
"m": "Letters, Science, Art",
"d": {
"ru": "университет",
"en": "private university in Houston, Texas, USA"
},
"ru": "Университет Райса",
"wk": {
"en": "https://en.wikipedia.org/wiki/Rice_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A0%D0%B0%D0%B9%D1%81%D0%B0"
},
"q": "Q842909",
"so": [
[
"instagram",
"https://www.instagram.com/riceuniversity/"
],
[
"x",
"https://x.com/RiceUniversity"
],
[
"youtube",
"https://www.youtube.com/channel/UCv9Cpo9OqV8_kEyKfCDnScA"
],
[
"linkedin",
"https://www.linkedin.com/company/riceuniversity/"
],
[
"facebook",
"https://www.facebook.com/RiceUniversity"
],
[
"reddit",
"https://www.reddit.com/r/RiceUniversity/"
]
],
"ph": {
"by": "Daderot",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Rice_University_-_Sally_Port.JPG"
}
},
"bologna": {
"w": "https://www.unibo.it",
"f": 1088,
"s": 96945,
"st": 7688,
"c": [
44.49389,
11.34278
],
"m": "Alma Mater Studiorum. Petrus ubique pater legum Bononia mater",
"d": {
"ru": "ВУЗ в Италии; старейший университет в мире",
"en": "university in Bologna, Italy"
},
"ru": "Болонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Bologna",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%BE%D0%BB%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q131262",
"so": [
[
"instagram",
"https://www.instagram.com/unibo/"
],
[
"x",
"https://x.com/unibomagazine"
],
[
"youtube",
"https://www.youtube.com/channel/UC8SLkcHgiWGTA8hwI-RcWmw"
],
[
"facebook",
"https://www.facebook.com/unibo.it"
]
],
"ph": {
"by": "Utente:Mattia Barci",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Palazzo_Poggi_UniBo.jpg"
}
},
"helsinki": {
"w": "https://www.helsinki.fi/en",
"f": 1640,
"s": 31312,
"c": [
60.16944,
24.95
],
"d": {
"ru": "университет в Финляндии",
"en": "public university in Helsinki, Finland"
},
"ru": "Хельсинкский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Helsinki",
"ru": "https://ru.wikipedia.org/wiki/%D0%A5%D0%B5%D0%BB%D1%8C%D1%81%D0%B8%D0%BD%D0%BA%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q28695",
"so": [
[
"instagram",
"https://www.instagram.com/universityofhelsinki/"
],
[
"x",
"https://x.com/helsinkiuni"
],
[
"youtube",
"https://www.youtube.com/channel/UCfyixY7KHwkorb7M1dp-SdA"
],
[
"facebook",
"https://www.facebook.com/HelsinkiUniversity"
]
],
"ph": {
"by": "Marty B",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Helsinki,_Main_Building_(52890870759).jpg"
}
},
"bath": {
"w": "https://www.bath.ac.uk/",
"f": 1966,
"c": [
51.3796,
-2.328
],
"d": {
"ru": "университет в Англии",
"en": "university in Bath, United Kingdom"
},
"ru": "Батский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Bath",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%91%D0%B0%D1%82%D0%B0"
},
"q": "Q1422458",
"so": [
[
"x",
"https://x.com/UniofBath"
],
[
"facebook",
"https://www.facebook.com/uniofbath"
],
[
"reddit",
"https://www.reddit.com/r/bathuni/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Bath.jpg"
}
},
"aalto": {
"w": "https://www.aalto.fi/",
"f": 2010,
"s": 12000,
"st": 4000,
"c": [
60.18611,
24.82861
],
"d": {
"ru": "финский университет, образованный путём слияния трёх высших учебный заведений города Хельсинки, специализирующихся в области технологий и дизайна",
"en": "Finnish university"
},
"ru": "Университет Аалто",
"wk": {
"en": "https://en.wikipedia.org/wiki/Aalto_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%90%D0%B0%D0%BB%D1%82%D0%BE"
},
"q": "Q300980",
"so": [
[
"instagram",
"https://www.instagram.com/aaltouniversity/"
],
[
"x",
"https://x.com/aaltouniversity"
]
],
"ph": {
"by": "Aatu Dorochenko",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Aalto_yliopisto_Otaniemi_2018.jpg"
}
},
"macquarie": {
"w": "https://www.mq.edu.au/",
"f": 1964,
"s": 38747,
"c": [
-33.77526,
151.11291
],
"m": "And gladly teche oneself",
"d": {
"ru": null,
"en": "university in Sydney, New South Wales"
},
"ru": "Университет Маккуори",
"wk": {
"en": "https://en.wikipedia.org/wiki/Macquarie_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9C%D0%B0%D0%BA%D0%BA%D1%83%D0%BE%D1%80%D0%B8"
},
"q": "Q741082",
"so": [
[
"instagram",
"https://www.instagram.com/macquarieuni/"
],
[
"x",
"https://x.com/Macquarie_Uni"
],
[
"facebook",
"https://www.facebook.com/macquarieuni"
],
[
"reddit",
"https://www.reddit.com/r/MacUni/"
]
],
"ph": {
"by": "Mw12310",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Macquarie_University_New_Library_2011.jpg"
}
},
"aarhus": {
"w": "https://www.au.dk/",
"f": 1928,
"s": 33020,
"st": 8028,
"c": [
56.17056,
10.20111
],
"d": {
"ru": "один из крупнейших в Дании университетов",
"en": "public university in Aarhus, Denmark"
},
"ru": "Орхусский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Aarhus_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9E%D1%80%D1%85%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q924265",
"so": [
[
"x",
"https://x.com/AarhusUni"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 2.5",
"src": "https://commons.wikimedia.org/wiki/File:IMF_AU.jpg"
}
},
"usm": {
"w": "http://www.usm.my/",
"f": 1969,
"c": [
5.35694,
100.30139
],
"m": "Kami Memimpin",
"d": {
"ru": null,
"en": "Public research university in Malaysia"
},
"ru": "Научный университет Малайзии",
"wk": {
"en": "https://en.wikipedia.org/wiki/Universiti_Sains_Malaysia",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%BD%D0%B0%D1%83%D0%BA_%D0%9C%D0%B0%D0%BB%D0%B0%D0%B9%D0%B7%D0%B8%D0%B8"
},
"q": "Q1973130",
"so": [
[
"instagram",
"https://www.instagram.com/usmofficial1969/"
],
[
"x",
"https://x.com/USMOfficial1969"
],
[
"facebook",
"https://www.facebook.com/USMOfficial1969"
]
],
"ph": {
"by": "Dnydegger at en.wikipedia",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Main_gate_at_the_Universiti_Sains_Malaysia.jpg"
}
},
"ukm": {
"w": "https://www.ukm.my/portalukm/",
"f": 1970,
"s": 28776,
"c": [
2.925,
101.78139
],
"d": {
"ru": null,
"en": "public research university in Bangi, near Kuala Lumpur, Malaysia"
},
"ru": "Национальный университет Малайзии",
"wk": {
"en": "https://en.wikipedia.org/wiki/National_University_of_Malaysia",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9C%D0%B0%D0%BB%D0%B0%D0%B9%D0%B7%D0%B8%D0%B8"
},
"q": "Q1444125",
"ph": {
"by": "پوویا",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Ukm2.jpg"
}
},
"oslo": {
"w": "https://www.uio.no",
"f": 1811,
"s": 26650,
"st": 7029,
"c": [
59.93994,
10.72206
],
"d": {
"ru": "университет в Осло, Норвегия",
"en": "Norwegian public research university"
},
"ru": "Университет Осло",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Oslo",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9E%D1%81%D0%BB%D0%BE"
},
"q": "Q486156",
"so": [
[
"instagram",
"https://www.instagram.com/unioslo/"
],
[
"x",
"https://x.com/UniOslo"
],
[
"linkedin",
"https://www.linkedin.com/company/universitetet-i-oslo/"
],
[
"facebook",
"https://www.facebook.com/uniOslo"
]
],
"ph": {
"by": "hirotomo t from japan",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:The_University_of_Oslo.jpg"
}
},
"wisconsin": {
"w": "https://wisc.edu",
"f": 1848,
"s": 45540,
"st": 23917,
"c": [
43.07528,
-89.40417
],
"m": "Numen Lumen",
"d": {
"ru": null,
"en": "public research university in Madison, Wisconsin, USA"
},
"ru": "Висконсинский университет в Мадисоне",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Wisconsin%E2%80%93Madison",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D0%B8%D1%81%D0%BA%D0%BE%D0%BD%D1%81%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%9C%D0%B0%D0%B4%D0%B8%D1%81%D0%BE%D0%BD%D0%B5"
},
"q": "Q838330",
"so": [
[
"instagram",
"https://www.instagram.com/uwmadison/"
],
[
"x",
"https://x.com/UWMadison"
],
[
"youtube",
"https://www.youtube.com/channel/UCkLUUkaWP8Axn4LKa-v9MKA"
],
[
"linkedin",
"https://www.linkedin.com/company/uwmadison/"
],
[
"facebook",
"https://www.facebook.com/UWMadison"
],
[
"reddit",
"https://www.reddit.com/r/UWMadison/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:BascomHill.JPG"
}
},
"usp": {
"w": "https://www.usp.br",
"f": 1934,
"s": 97964,
"c": [
-23.5614,
-46.73079
],
"m": "Scientia Vinces",
"d": {
"ru": "университет в Сан-Паулу, Бразилия",
"en": "public state university in Brazil"
},
"ru": "Университет Сан-Паулу",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_S%C3%A3o_Paulo",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A1%D0%B0%D0%BD-%D0%9F%D0%B0%D1%83%D0%BB%D1%83"
},
"q": "Q835960",
"so": [
[
"facebook",
"https://www.facebook.com/usponline"
],
[
"reddit",
"https://www.reddit.com/r/usp/"
]
],
"ph": {
"by": "Hector.carvalho",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Cidade_universit%C3%A1ria_da_Universidade_de_S%C3%A3o_Paulo_(USP).jpg"
}
},
"iitb": {
"w": "https://www.iitb.ac.in",
"f": 1958,
"s": 4800,
"c": [
19.13361,
72.91694
],
"m": "ज्ञानम् परमम् ध्येयम्",
"d": {
"ru": null,
"en": "public engineering institution located in Powai, Mumbai"
},
"ru": "Индийский технологический институт Бомбея",
"wk": {
"en": "https://en.wikipedia.org/wiki/IIT_Bombay",
"ru": null
},
"q": "Q1661242",
"so": [
[
"x",
"https://x.com/iitbombay"
],
[
"facebook",
"https://www.facebook.com/iitbombay"
],
[
"reddit",
"https://www.reddit.com/r/iitb/"
]
],
"ph": {
"by": "Arne Hückelheim",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:IITBMainBuildingCROP.jpg"
}
},
"ustc": {
"w": "https://ustc.edu.cn",
"f": 1958,
"st": 1542,
"c": [
31.84167,
117.25889
],
"d": {
"ru": null,
"en": "university in Hefei, China"
},
"ru": "Научно-технический университет Китая",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Science_and_Technology_of_China",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D1%83%D1%87%D0%BD%D0%BE-%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D0%B8%D1%82%D0%B0%D1%8F"
},
"q": "Q1074103",
"ph": {
"by": "Ryanli",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Gate_of_USTC.JPG"
}
},
"exeter": {
"w": "https://www.exeter.ac.uk/",
"f": 1955,
"c": [
50.73611,
-3.535
],
"d": {
"ru": null,
"en": "public research university located in Exeter, United Kingdom"
},
"ru": "Эксетерский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Exeter",
"ru": "https://ru.wikipedia.org/wiki/%D0%AD%D0%BA%D1%81%D0%B5%D1%82%D0%B5%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1414861",
"so": [
[
"instagram",
"https://www.instagram.com/uniofexeter/"
],
[
"x",
"https://x.com/UniofExeter"
],
[
"youtube",
"https://www.youtube.com/channel/UCPwftEor7g8nOg6cu-R0KXw"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-exeter/"
],
[
"facebook",
"https://www.facebook.com/exeteruni"
],
[
"reddit",
"https://www.reddit.com/r/exe/"
]
],
"ph": {
"by": "Myself, Benjamin Evans",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Exeter_Clock_tower.jpg"
}
},
"california-davis": {
"w": "https://ucdavis.edu",
"f": 1905,
"s": 36959,
"st": 13755,
"c": [
38.54,
-121.75
],
"d": {
"ru": null,
"en": "public university in the Davis, California area; part of the University of California system"
},
"ru": "Калифорнийский университет в Девисе",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_California%2C_Davis",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%94%D0%B5%D0%B9%D0%B2%D0%B8%D1%81%D0%B5"
},
"q": "Q129421",
"so": [
[
"instagram",
"https://www.instagram.com/ucdavis/"
],
[
"x",
"https://x.com/ucdavis"
],
[
"youtube",
"https://www.youtube.com/channel/UCnqC-ju1PS3cEPWAbFBom6A"
],
[
"linkedin",
"https://www.linkedin.com/company/uc-davis/"
],
[
"facebook",
"https://www.facebook.com/UCDavis"
],
[
"reddit",
"https://www.reddit.com/r/ucdavis/"
]
],
"ph": {
"by": "Arlen from SF, CA",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_UC_Davis.jpg"
}
},
"upm": {
"w": "http://www.upm.edu.my/",
"f": 1931,
"c": [
2.99917,
101.70778
],
"d": {
"ru": null,
"en": "public research university in Serdang, Selangor, Malaysia"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Putra_Malaysia",
"ru": null
},
"q": "Q1458579",
"so": [
[
"instagram",
"https://www.instagram.com/uniputramalaysia/"
],
[
"x",
"https://x.com/uputramalaysia"
]
],
"ph": {
"by": "Wee Hong",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Anjung_Putra,_UPM.jpg"
}
},
"liverpool": {
"w": "https://liverpool.ac.uk/",
"f": 1903,
"s": 28693,
"c": [
53.406,
-2.967
],
"d": {
"ru": "университет в Великобритании",
"en": "university in Liverpool, United Kingdom"
},
"ru": "Ливерпульский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Liverpool",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%B8%D0%B2%D0%B5%D1%80%D0%BF%D1%83%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q499510",
"so": [
[
"instagram",
"https://www.instagram.com/livuni/"
],
[
"x",
"https://x.com/LivUni"
],
[
"youtube",
"https://www.youtube.com/channel/UCnZnzfIYtLTG9ys0yDrtaYQ"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-liverpool/"
],
[
"facebook",
"https://www.facebook.com/UniversityofLiverpool"
],
[
"tiktok",
"https://www.tiktok.com/@liverpooluni"
]
],
"ph": {
"by": "User:Chowells",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Liverpool_Building.jpg"
}
},
"humboldt-berlin": {
"w": "https://www.hu-berlin.de/",
"f": 1809,
"s": 36232,
"st": 7088,
"c": [
52.51806,
13.39333
],
"m": "Universitas litterarum",
"d": {
"ru": "университет в Берлине",
"en": "public research university in Berlin, Germany"
},
"ru": "Берлинский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Humboldt_University_of_Berlin",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%B5%D1%80%D0%BB%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%93%D1%83%D0%BC%D0%B1%D0%BE%D0%BB%D1%8C%D0%B4%D1%82%D0%B0"
},
"q": "Q152087",
"so": [
[
"instagram",
"https://www.instagram.com/humboldt.uni/"
],
[
"x",
"https://x.com/humboldtUni"
],
[
"youtube",
"https://www.youtube.com/channel/UC4wo_7pOtMhCG-_UBHotvhg"
],
[
"linkedin",
"https://www.linkedin.com/company/humboldt-university-berlin/"
],
[
"facebook",
"https://www.facebook.com/humboldtuni"
]
],
"ph": {
"by": "VitVit",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Berl%C3%ADn_Humboldtova_univerzita_3.jpg"
}
},
"vienna": {
"w": "https://www.univie.ac.at/",
"f": 1365,
"s": 93628,
"c": [
48.21306,
16.35972
],
"d": {
"ru": "государственный университет в Вене, Австрия",
"en": "public university in Vienna, Austria"
},
"ru": "Венский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Vienna",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q165980",
"so": [
[
"instagram",
"https://www.instagram.com/univienna/"
],
[
"x",
"https://x.com/univienna"
],
[
"facebook",
"https://www.facebook.com/univienna"
]
],
"ph": {
"by": "C.Stadler/Bwag",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Wien_-_Universit%C3%A4t_(2).JPG"
}
},
"georgia": {
"w": "https://gatech.edu",
"f": 1885,
"s": 36489,
"st": 8607,
"c": [
33.77581,
-84.39469
],
"d": {
"ru": null,
"en": "public research university in Atlanta, Georgia, United States"
},
"ru": "Технологический институт Джорджии",
"wk": {
"en": "https://en.wikipedia.org/wiki/Georgia_Tech",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82_%D0%94%D0%B6%D0%BE%D1%80%D0%B4%D0%B6%D0%B8%D0%B8"
},
"q": "Q864855",
"so": [
[
"instagram",
"https://www.instagram.com/georgiatech/"
],
[
"x",
"https://x.com/georgiatech"
],
[
"youtube",
"https://www.youtube.com/channel/UCFkaWOGpyFBVRf5jEeD_wrA"
],
[
"linkedin",
"https://www.linkedin.com/company/georgia-institute-of-technology/"
],
[
"facebook",
"https://www.facebook.com/georgiatech"
],
[
"reddit",
"https://www.reddit.com/r/gatech/"
]
],
"ph": {
"by": "User:TheCustomOfLife",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Georgiatechsign2.jpg"
}
},
"national-tsing-hua": {
"w": "https://www.nthu.edu.tw/",
"f": 1911,
"s": 16647,
"st": 857,
"c": [
24.79361,
120.99278
],
"d": {
"ru": null,
"en": "national research university in Hsinchu City, Taiwan"
},
"ru": "Национальный университет Цинхуа",
"wk": {
"en": "https://en.wikipedia.org/wiki/National_Tsing_Hua_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A6%D0%B8%D0%BD%D1%85%D1%83%D0%B0"
},
"q": "Q43406",
"so": [
[
"linkedin",
"https://www.linkedin.com/company/national-tsing-hua-university/"
],
[
"facebook",
"https://www.facebook.com/nthu.tw"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:NTHU_entrance.JPG"
}
},
"western": {
"w": "https://www.uwo.ca/",
"f": 1878,
"s": 21836,
"st": 14629,
"c": [
43.00964,
-81.27378
],
"d": {
"ru": null,
"en": "public research university located in London, Ontario, Canada"
},
"ru": "Университет Западного Онтарио",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Western_Ontario",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D0%BE%D0%B3%D0%BE_%D0%9E%D0%BD%D1%82%D0%B0%D1%80%D0%B8%D0%BE"
},
"q": "Q1144262",
"so": [
[
"instagram",
"https://www.instagram.com/westernuniversity/"
],
[
"x",
"https://x.com/westernu"
],
[
"youtube",
"https://www.youtube.com/channel/UCY8jDqi-AsmocBDcDs0ltfw"
],
[
"facebook",
"https://www.facebook.com/WesternUniversity"
],
[
"reddit",
"https://www.reddit.com/r/uwo/"
]
],
"ph": {
"by": "R.schneider101",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:University_College,_Western_University.jpg"
}
},
"unam": {
"w": "https://www.unam.mx/",
"f": 1910,
"s": 360883,
"c": [
19.32889,
-99.18722
],
"d": {
"ru": "университет в Мехико, Мексика",
"en": "public research university in Mexico"
},
"ru": "Национальный автономный университет Мексики",
"wk": {
"en": "https://en.wikipedia.org/wiki/National_Autonomous_University_of_Mexico",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%B0%D0%B2%D1%82%D0%BE%D0%BD%D0%BE%D0%BC%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9C%D0%B5%D0%BA%D1%81%D0%B8%D0%BA%D0%B8"
},
"q": "Q222738",
"so": [
[
"instagram",
"https://www.instagram.com/unam_mx/"
],
[
"x",
"https://x.com/UNAM_MX"
],
[
"facebook",
"https://www.facebook.com/UNAM.MX.Oficial"
]
],
"ph": {
"by": "Arne Müseler",
"lic": "CC BY-SA 3.0 de",
"src": "https://commons.wikimedia.org/wiki/File:Mexico_city_Universidad_Nacional_Aut%C3%B3noma_de_M%C3%A9xico_UNAM.JPG"
}
},
"tongji": {
"w": "https://www.tongji.edu.cn/",
"f": 1907,
"st": 2786,
"c": [
31.2827,
121.50663
],
"m": "同舟共济",
"d": {
"ru": null,
"en": "university located in Shanghai, China"
},
"ru": "Университет Тунцзи",
"wk": {
"en": "https://en.wikipedia.org/wiki/Tongji_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A2%D1%83%D0%BD%D1%86%D0%B7%D0%B8"
},
"q": "Q16947",
"ph": {
"by": "Fayhoo",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Tongjidaxue_Tushuguan.JPG"
}
},
"khalifa": {
"w": "http://ku.ac.ae/",
"f": 2007,
"c": [
24.44736,
54.39494
],
"d": {
"ru": null,
"en": "university in the United Arab Emirates"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/Khalifa_University",
"ru": null
},
"q": "Q6399651",
"so": [
[
"instagram",
"https://www.instagram.com/khalifa_university/"
],
[
"x",
"https://x.com/KhalifaUni"
],
[
"youtube",
"https://www.youtube.com/channel/UCQe3Bp2TEEtsKPji6B5_vhQ"
],
[
"linkedin",
"https://www.linkedin.com/company/khalifauniversity/"
],
[
"facebook",
"https://www.facebook.com/khalifauniversity"
]
]
},
"erasmus-rotterdam": {
"w": "http://www.eur.nl/",
"f": 1913,
"c": [
51.91806,
4.52583
],
"m": "Make it Happen",
"d": {
"ru": null,
"en": "public research university in the Netherlands"
},
"ru": "Университет Эразма Роттердамского",
"wk": {
"en": "https://en.wikipedia.org/wiki/Erasmus_University_Rotterdam",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8_%D0%AD%D1%80%D0%B0%D0%B7%D0%BC%D0%B0_%D0%A0%D0%BE%D1%82%D1%82%D0%B5%D1%80%D0%B4%D0%B0%D0%BC%D1%81%D0%BA%D0%BE%D0%B3%D0%BE"
},
"q": "Q633529",
"so": [
[
"instagram",
"https://www.instagram.com/erasmusuniversity/"
],
[
"x",
"https://x.com/erasmusuni"
],
[
"youtube",
"https://www.youtube.com/channel/UCVu_gFmKMDsZmHU8IYp9H1A"
],
[
"facebook",
"https://www.facebook.com/ErasmusUniversity"
]
],
"ph": {
"by": "Erasmus University Rotterdam",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:EURbuilding.jpg"
}
},
"newcastle": {
"w": "https://www.ncl.ac.uk/",
"f": 1963,
"c": [
54.978,
-1.615
],
"d": {
"ru": null,
"en": "university in Newcastle upon Tyne, United Kingdom"
},
"ru": "Ньюкаслский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Newcastle_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D1%8C%D1%8E%D0%BA%D0%B0%D1%81%D0%BB%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q837164",
"so": [
[
"instagram",
"https://www.instagram.com/newcastleuni/"
],
[
"x",
"https://x.com/UniofNewcastle"
],
[
"youtube",
"https://www.youtube.com/channel/UCcjrC8BFmC04Pjy9yiyJsag"
],
[
"linkedin",
"https://www.linkedin.com/company/newcastle-university/"
],
[
"facebook",
"https://www.facebook.com/newcastleuniversity"
],
[
"reddit",
"https://www.reddit.com/r/NCLUni/"
]
],
"ph": {
"by": "Chemical Engineer",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Ncle_Union_2012.jpg"
}
},
"ghent": {
"w": "https://www.ugent.be/",
"f": 1817,
"s": 50000,
"st": 15500,
"c": [
51.04389,
3.72611
],
"d": {
"ru": null,
"en": "Dutch-speaking university in Belgium"
},
"ru": "Гентский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Ghent_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%B5%D0%BD%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1137665",
"so": [
[
"instagram",
"https://www.instagram.com/ugent/"
],
[
"x",
"https://x.com/ugent"
],
[
"facebook",
"https://www.facebook.com/ugent"
]
],
"ph": {
"by": "Pieter Morlion",
"lic": "CC BY 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Boekentoren_2010PM_1184_21H9022.JPG"
}
},
"basel": {
"w": "https://www.unibas.ch/",
"f": 1460,
"s": 12896,
"c": [
47.55852,
7.58346
],
"d": {
"ru": "университет в Швейцарии",
"en": "public university in Basel, Switzerland"
},
"ru": "Базельский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Basel",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%B0%D0%B7%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q372608",
"so": [
[
"instagram",
"https://www.instagram.com/unibasel/"
],
[
"x",
"https://x.com/unibasel"
]
],
"ph": {
"by": "Gulliveig",
"lic": "Attribution",
"src": "https://commons.wikimedia.org/wiki/File:Old_University_Basel.jpg"
}
},
"eindhoven": {
"w": "http://www.tue.nl",
"f": 1956,
"s": 13069,
"st": 3000,
"c": [
51.44806,
5.48972
],
"d": {
"ru": null,
"en": "public technical university in Eindhoven, Netherlands"
},
"ru": "Технический университет Эйндховена",
"wk": {
"en": "https://en.wikipedia.org/wiki/Eindhoven_University_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%AD%D0%B9%D0%BD%D0%B4%D1%85%D0%BE%D0%B2%D0%B5%D0%BD%D0%B0"
},
"q": "Q280824",
"so": [
[
"instagram",
"https://www.instagram.com/tueindhoven/"
],
[
"x",
"https://x.com/TUeindhoven"
],
[
"facebook",
"https://www.facebook.com/TU.Eindhoven"
]
],
"ph": {
"by": "Arno van den Tillaart from Eindhoven, Netherlands",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:TU_Eindhoven.jpg"
}
},
"usc": {
"w": "https://usc.edu",
"f": 1880,
"s": 48500,
"st": 28873,
"c": [
34.02167,
-118.28528
],
"m": "Palmam qui meruit ferat",
"d": {
"ru": "университет в Лос-Анджелесе, Калифорния, США",
"en": "private university in Los Angeles, California, United States"
},
"ru": "Университет Южной Калифорнии",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Southern_California",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%AE%D0%B6%D0%BD%D0%BE%D0%B9_%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B8"
},
"q": "Q4614",
"so": [
[
"instagram",
"https://www.instagram.com/uscedu/"
],
[
"x",
"https://x.com/USC"
],
[
"youtube",
"https://www.youtube.com/channel/UCJDGYVOYi13IqD3CYfETe0w"
],
[
"facebook",
"https://www.facebook.com/usc"
],
[
"reddit",
"https://www.reddit.com/r/USC/"
]
],
"ph": {
"by": "Bobak Ha'Eri",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:052607-016-BovardHall-USC.jpg"
}
},
"wageningen-research": {
"w": "https://www.wur.nl/",
"f": 1876,
"s": 12819,
"st": 4912,
"c": [
51.98528,
5.66367
],
"d": {
"ru": null,
"en": "university in the Netherlands"
},
"ru": "Вагенингенский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Wageningen_University_%26_Research",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D0%B0%D0%B3%D0%B5%D0%BD%D0%B8%D0%BD%D0%B3%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q422208",
"so": [
[
"x",
"https://x.com/WUR"
],
[
"linkedin",
"https://www.linkedin.com/company/wageningenuniversity/"
],
[
"facebook",
"https://www.facebook.com/WUR"
]
],
"ph": {
"by": "DirkV",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:WUR_forum_building.JPG"
}
},
"hanyang": {
"w": "https://hanyang.ac.kr",
"f": 1939,
"c": [
37.55639,
127.04444
],
"d": {
"ru": null,
"en": "private research university in South Korea"
},
"ru": "Ханьянский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hanyang_University",
"ru": null
},
"q": "Q40006",
"so": [
[
"instagram",
"https://www.instagram.com/hanyang_univ/"
],
[
"facebook",
"https://www.facebook.com/HanyangUniv"
]
],
"ph": {
"by": "Jocelyndurrey",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:%ED%95%9C%EC%96%91%EB%8C%80%ED%95%99%EA%B5%90.jpg"
}
},
"nagoya": {
"w": "https://www.nagoya-u.ac.jp",
"f": 1939,
"s": 15959,
"c": [
35.1525,
136.96861
],
"d": {
"ru": null,
"en": "national university of Japan"
},
"ru": "Нагойский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Nagoya_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9D%D0%B0%D0%B3%D0%BE%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1191132",
"so": [
[
"x",
"https://x.com/NagoyaUniv_info"
],
[
"facebook",
"https://www.facebook.com/Nagoya.Univ.info"
]
],
"ph": {
"by": "DrKssn",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Nagoya_University_dk4591.jpg"
}
},
"groningen": {
"w": "https://www.rug.nl/",
"f": 1614,
"s": 34000,
"st": 6100,
"c": [
53.21917,
6.56278
],
"d": {
"ru": null,
"en": "public research university in Groningen, Netherlands"
},
"ru": "Университет Гронингена",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Groningen",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D1%80%D0%BE%D0%BD%D0%B8%D0%BD%D0%B3%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q850730",
"so": [
[
"instagram",
"https://www.instagram.com/universityofgroningen/"
],
[
"x",
"https://x.com/univgroningen"
],
[
"linkedin",
"https://www.linkedin.com/company/rijksuniversiteit-groningen/"
],
[
"facebook",
"https://www.facebook.com/universityofgroningen"
]
],
"ph": {
"by": "Fruggo",
"lic": "CC BY 1.0",
"src": "https://commons.wikimedia.org/wiki/File:RijksUniversiteit_Groningen_-_University_of_Groningen.jpg"
}
},
"technische-berlin": {
"w": "https://www.tu.berlin/",
"f": 1946,
"s": 34842,
"st": 7179,
"c": [
52.51194,
13.32639
],
"m": "Wir haben die Ideen für die Zukunft",
"d": {
"ru": "университет в Берлине",
"en": "public research university in Berlin, Germany"
},
"ru": "Берлинский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Technische_Universit%C3%A4t_Berlin",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%B5%D1%80%D0%BB%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q51985",
"so": [
[
"instagram",
"https://www.instagram.com/tu_berlin/"
],
[
"x",
"https://x.com/TUBerlin"
],
[
"youtube",
"https://www.youtube.com/channel/UCeH4whDP6cyiWjDPCpMVjuw"
],
[
"linkedin",
"https://www.linkedin.com/company/tuberlin/"
],
[
"facebook",
"https://www.facebook.com/TU.Berlin"
],
[
"tiktok",
"https://www.tiktok.com/@tu_berlin"
],
[
"reddit",
"https://www.reddit.com/r/tuberlin/"
]
],
"ph": {
"by": "TU Berlin/Pressestelle/Ulrich Dahl",
"lic": "Copyrighted free use",
"src": "https://commons.wikimedia.org/wiki/File:TU_Berlin_Hauptgebaeude070710_UlrichDahl.jpg"
}
},
"utm": {
"w": "http://www.utm.my",
"f": 1904,
"c": [
1.55917,
103.64139
],
"d": {
"ru": null,
"en": "Public Research University in Skudai, Johor, Malaysia"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Technology_Malaysia",
"ru": null
},
"q": "Q24401",
"so": [
[
"instagram",
"https://www.instagram.com/utmofficial/"
],
[
"x",
"https://x.com/utm_my"
],
[
"facebook",
"https://www.facebook.com/univteknologimalaysia"
]
],
"ph": {
"by": "Chongkian",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Sultan_Ibrahim_Chancellor_Building.jpg"
}
},
"north-carolina-chapel-hill": {
"w": "https://unc.edu",
"f": 1789,
"s": 29462,
"st": 14404,
"c": [
35.90861,
-79.04917
],
"d": {
"ru": "американский государственный университет",
"en": "public research university in Chapel Hill, North Carolina, United States"
},
"ru": "Университет Северной Каролины в Чапел-Хилле",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_North_Carolina_at_Chapel_Hill",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A1%D0%B5%D0%B2%D0%B5%D1%80%D0%BD%D0%BE%D0%B9_%D0%9A%D0%B0%D1%80%D0%BE%D0%BB%D0%B8%D0%BD%D1%8B_%D0%B2_%D0%A7%D0%B0%D0%BF%D0%B5%D0%BB-%D0%A5%D0%B8%D0%BB%D0%BB%D0%B5"
},
"q": "Q192334",
"so": [
[
"instagram",
"https://www.instagram.com/uncchapelhill/"
],
[
"x",
"https://x.com/unc"
],
[
"youtube",
"https://www.youtube.com/channel/UCP36jc1waljKyZ43tNCq29g"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-north-carolina-at-chapel-hill/"
],
[
"facebook",
"https://www.facebook.com/uncchapelhill"
],
[
"reddit",
"https://www.reddit.com/r/tarheels/"
]
],
"ph": {
"by": "(User:Wgreaves)",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:UNC_South_Building.jpg"
}
},
"york": {
"w": "https://york.ac.uk/",
"f": 1963,
"s": 17155,
"st": 3091,
"c": [
53.94659,
-1.0525
],
"m": "In limine sapientia",
"d": {
"ru": "высшее учебное заведение в Йорке, Англия",
"en": "university in York, North Yorkshire, England"
},
"ru": "Университет Йорка",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_York",
"ru": "https://ru.wikipedia.org/wiki/%D0%99%D0%BE%D1%80%D0%BA%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%28%D0%90%D0%BD%D0%B3%D0%BB%D0%B8%D1%8F%29"
},
"q": "Q967165",
"so": [
[
"instagram",
"https://www.instagram.com/uniofyork/"
],
[
"x",
"https://x.com/UniOfYork"
],
[
"youtube",
"https://www.youtube.com/channel/UCNGHhdmMVZ_mc1lHLrDXWBg"
],
[
"linkedin",
"https://www.linkedin.com/company/uniofyork/"
],
[
"facebook",
"https://www.facebook.com/universityofyork"
],
[
"reddit",
"https://www.reddit.com/r/universityofyork/"
]
],
"ph": {
"by": "Johnteslade at English Wikipedia",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:York_central_hall.jpg"
}
},
"montreal": {
"w": "https://www.umontreal.ca/",
"f": 1878,
"s": 66972,
"st": 11336,
"c": [
45.50414,
-73.61433
],
"m": "Fide splendet et scientia",
"d": {
"ru": null,
"en": "university in Montreal, Quebec, Canada"
},
"ru": "Монреальский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Universit%C3%A9_de_Montr%C3%A9al",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BD%D1%80%D0%B5%D0%B0%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q392189",
"so": [
[
"instagram",
"https://www.instagram.com/umontreal/"
],
[
"x",
"https://x.com/umontreal"
],
[
"youtube",
"https://www.youtube.com/channel/UCcyNlC1EtH1k-2KS--TmZkQ"
],
[
"linkedin",
"https://www.linkedin.com/company/universite-de-montreal/"
],
[
"facebook",
"https://www.facebook.com/umontreal"
],
[
"reddit",
"https://www.reddit.com/r/UdeM/"
]
],
"ph": {
"by": "Laurent Bélanger",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Universit%C3%A9_de_Montr%C3%A9al,_Pavillon_Roger-Gaudry.JPG"
}
},
"washu": {
"w": "https://washu.edu/",
"f": 1853,
"s": 15417,
"st": 16902,
"c": [
38.648,
-90.305
],
"m": "Per veritatem vis",
"d": {
"ru": "частный исследовательский университет в Сент-Луисе, штат Миссури, США",
"en": "private research university in St. Louis, Missouri, United States"
},
"ru": "Университет Вашингтона в Сент-Луисе",
"wk": {
"en": "https://en.wikipedia.org/wiki/Washington_University_in_St._Louis",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%92%D0%B0%D1%88%D0%B8%D0%BD%D0%B3%D1%82%D0%BE%D0%BD%D0%B0_%D0%B2_%D0%A1%D0%B5%D0%BD%D1%82-%D0%9B%D1%83%D0%B8%D1%81%D0%B5"
},
"q": "Q777403",
"so": [
[
"instagram",
"https://www.instagram.com/wustl_official/"
],
[
"x",
"https://x.com/WUSTL"
],
[
"youtube",
"https://www.youtube.com/channel/UCZInJskrOiCsvw2fFnrpqXA"
],
[
"facebook",
"https://www.facebook.com/wustl"
],
[
"tiktok",
"https://www.tiktok.com/@wustl_official"
],
[
"reddit",
"https://www.reddit.com/r/washu/"
]
],
"ph": {
"by": "Baili Min",
"lic": "Attribution",
"src": "https://commons.wikimedia.org/wiki/File:Olin_Library_-_Danforth_Campus_at_Washington_University_in_St._Louis.jpg"
}
},
"lancaster": {
"w": "https://www.lancaster.ac.uk/",
"f": 1964,
"s": 12000,
"st": 2250,
"c": [
54.01066,
-2.78824
],
"d": {
"ru": "университет в Ланкастере, Англия, Великобритания",
"en": "research university in Lancaster, United Kingdom"
},
"ru": "Ланкастерский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Lancaster_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%B0%D0%BD%D0%BA%D0%B0%D1%81%D1%82%D0%B5%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q262854",
"so": [
[
"instagram",
"https://www.instagram.com/lancasteruni/"
],
[
"x",
"https://x.com/LancasterUni"
],
[
"facebook",
"https://www.facebook.com/lancasteruniversity"
],
[
"reddit",
"https://www.reddit.com/r/lancasteruni/"
]
],
"ph": {
"by": "Christoph Michels",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Lancaster_University_Courtyard.JPG"
}
},
"barcelona": {
"w": "https://web.ub.edu/web/ub/",
"f": 1842,
"s": 64236,
"c": [
41.38667,
2.16389
],
"m": "Libertas perfundet omnia luce",
"d": {
"ru": "университет в Барселоне, Каталония",
"en": "public research university located in Barcelona, Catalonia"
},
"ru": "Барселонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Barcelona",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%B0%D1%80%D1%81%D0%B5%D0%BB%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q219615",
"so": [
[
"x",
"https://x.com/UniBarcelona"
],
[
"youtube",
"https://www.youtube.com/channel/UC_GiZI1PNCEPJ3lP_21Vtiw"
],
[
"facebook",
"https://www.facebook.com/UniversitatdeBarcelona"
]
],
"ph": {
"by": "Mister No",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Universitat_de_Barcelona_-_panoramio_(1).jpg"
}
},
"wuhan": {
"w": "http://www.whu.edu.cn",
"f": 1926,
"s": 53000,
"st": 5000,
"c": [
30.54083,
114.36111
],
"m": "Strength through self-renewal, strive to persevere, aspire for the truth, toil to discover.",
"d": {
"ru": "университет в Ухане, Китай",
"en": "university in Wuhan, China"
},
"ru": "Уханьский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Wuhan_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D1%85%D0%B0%D0%BD%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1108197",
"so": [
[
"instagram",
"https://www.instagram.com/wuhan_university/"
],
[
"x",
"https://x.com/WHU_1893"
],
[
"linkedin",
"https://www.linkedin.com/company/wuhan-university/"
],
[
"facebook",
"https://www.facebook.com/CNWuhanUniversity"
]
],
"ph": {
"by": "Howchou",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Whu_old_library_1.JPG"
}
},
"stockholm": {
"w": "https://su.se",
"f": 1878,
"s": 37484,
"c": [
59.36306,
18.06056
],
"m": "Ex lege libertas",
"d": {
"ru": null,
"en": "state university of Stockholm, Sweden"
},
"ru": "Стокгольмский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Stockholm_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D1%82%D0%BE%D0%BA%D0%B3%D0%BE%D0%BB%D1%8C%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q221645",
"so": [
[
"instagram",
"https://www.instagram.com/stockholmuniversity/"
],
[
"x",
"https://x.com/stockholms_univ"
],
[
"youtube",
"https://www.youtube.com/channel/UCjrVdw58YFSawXuBvCz_sXw"
],
[
"linkedin",
"https://www.linkedin.com/company/stockholm-university/"
],
[
"facebook",
"https://www.facebook.com/stockholmuniversity"
]
],
"ph": {
"by": "Jan Norrman",
"lic": "CC BY 2.5",
"src": "https://commons.wikimedia.org/wiki/File:Stockholms_universitet_-_KMB_-_16000300026090.jpg"
}
},
"geneva": {
"w": "https://www.unige.ch",
"f": 1559,
"s": 19078,
"st": 4645,
"c": [
46.19899,
6.14446
],
"d": {
"ru": "старейший университет Швейцарии",
"en": "public research university located in Geneva, Switzerland"
},
"ru": "Женевский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Geneva",
"ru": "https://ru.wikipedia.org/wiki/%D0%96%D0%B5%D0%BD%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q503473",
"so": [
[
"instagram",
"https://www.instagram.com/unigeneve/"
],
[
"x",
"https://x.com/unigenews"
],
[
"youtube",
"https://www.youtube.com/channel/UCLVD78-qZV06ULrJ6eKJIiQ"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-geneva/"
],
[
"facebook",
"https://www.facebook.com/unigeneve"
]
],
"ph": {
"by": "Alexmar983",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:GenevaUniversity.JPG"
}
},
"texas-a-m": {
"w": "https://www.tamu.edu",
"f": 1876,
"s": 69465,
"st": 11260,
"c": [
30.61037,
-96.34406
],
"d": {
"ru": null,
"en": "public research university in College Station, Texas, United States"
},
"ru": "Техасский университет A&M",
"wk": {
"en": "https://en.wikipedia.org/wiki/Texas_A%26M_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%B0%D1%81%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_A%26M"
},
"q": "Q49212",
"so": [
[
"instagram",
"https://www.instagram.com/tamu/"
],
[
"x",
"https://x.com/TAMU"
],
[
"youtube",
"https://www.youtube.com/channel/UCOsw8OTNbXrtTurx5c3RDLQ"
],
[
"linkedin",
"https://www.linkedin.com/company/texas-a&m-university/"
],
[
"facebook",
"https://www.facebook.com/tamu"
],
[
"reddit",
"https://www.reddit.com/r/aggies/"
]
],
"ph": {
"by": "Oldag07",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:TAMU_Harrington1.JPG"
}
},
"iitm": {
"w": "http://www.iitm.ac.in",
"f": 1959,
"s": 10000,
"st": 1710,
"c": [
12.99167,
80.23389
],
"m": "सिद्धिर्भवति कर्मजा",
"d": {
"ru": null,
"en": "autonomous public engineering and research institution located in Chennai, Tamil Nadu"
},
"ru": "Индийский технологический институт Мадраса",
"wk": {
"en": "https://en.wikipedia.org/wiki/IIT_Madras",
"ru": "https://ru.wikipedia.org/wiki/%D0%98%D0%BD%D0%B4%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82_%D0%B2_%D0%9C%D0%B0%D0%B4%D1%80%D0%B0%D1%81%D0%B5"
},
"q": "Q858662",
"so": [
[
"instagram",
"https://www.instagram.com/iitmadrasofficial/"
],
[
"reddit",
"https://www.reddit.com/r/iitm/"
]
],
"ph": {
"by": "Mzwirlein",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:IITMmensa.jpg"
}
},
"kyushu": {
"w": "https://www.kyushu-u.ac.jp/ja/",
"f": 1911,
"s": 18813,
"st": 4049,
"c": [
33.59572,
130.21778
],
"d": {
"ru": null,
"en": "higher education institution in Fukuoka, Japan"
},
"ru": "Университет Кюсю",
"wk": {
"en": "https://en.wikipedia.org/wiki/Kyushu_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D1%8E%D1%81%D1%8E"
},
"q": "Q1188786",
"so": [
[
"x",
"https://x.com/KyushuUniv_JP"
],
[
"facebook",
"https://www.facebook.com/KyushuUniv"
]
],
"ph": {
"by": "新幹線",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Kyushu_University_Ito_Campus_Center_Zone_and_East_Zone_20180808.jpg"
}
},
"arizona-state": {
"w": "https://www.asu.edu/",
"f": 1885,
"s": 135729,
"st": 4400,
"c": [
33.42361,
-111.93556
],
"d": {
"ru": "университет в штате Аризона, США",
"en": "public university in Tempe, Arizona, US"
},
"ru": "Университет штата Аризона",
"wk": {
"en": "https://en.wikipedia.org/wiki/Arizona_State_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D1%88%D1%82%D0%B0%D1%82%D0%B0_%D0%90%D1%80%D0%B8%D0%B7%D0%BE%D0%BD%D0%B0"
},
"q": "Q670897",
"so": [
[
"instagram",
"https://www.instagram.com/arizonastateuniversity/"
],
[
"x",
"https://x.com/ASU"
],
[
"youtube",
"https://www.youtube.com/channel/UC027E0kdtyo0h4lLGROg-dA"
],
[
"facebook",
"https://www.facebook.com/arizonastateuniversity"
],
[
"reddit",
"https://www.reddit.com/r/asu/"
]
],
"ph": {
"by": "The original uploader was Schwnj at English Wikipedia.",
"lic": "CC BY-SA 2.5",
"src": "https://commons.wikimedia.org/wiki/File:Asubiodesign.jpg"
}
},
"ucsb": {
"w": "https://ucsb.edu",
"f": 1909,
"s": 26179,
"st": 5156,
"c": [
34.41632,
-119.84639
],
"m": "Fiat Lux",
"d": {
"ru": null,
"en": "public university near Goleta, California, United States and part of the University of California system"
},
"ru": "Калифорнийский университет в Санта-Барбаре",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_California%2C_Santa_Barbara",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BB%D0%B8%D1%84%D0%BE%D1%80%D0%BD%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%A1%D0%B0%D0%BD%D1%82%D0%B0-%D0%91%D0%B0%D1%80%D0%B1%D0%B0%D1%80%D0%B5"
},
"q": "Q263064",
"so": [
[
"x",
"https://x.com/ucsantabarbara"
],
[
"youtube",
"https://www.youtube.com/channel/UCKnreNreB0Ukb5uDh4u5PzA"
],
[
"linkedin",
"https://www.linkedin.com/company/ucsantabarbara/"
],
[
"reddit",
"https://www.reddit.com/r/ucsantabarbara/"
]
],
"ph": {
"by": "Coolcaesar",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:UCSB_University_Center_and_Storke_Tower.jpg"
}
},
"chalmers": {
"w": "http://www.chalmers.se/",
"f": 1829,
"s": 10773,
"st": 3007,
"c": [
57.68833,
11.97667
],
"m": "Avancez",
"d": {
"ru": "университет в Гётеберге, Швеция",
"en": "university in Gothenburg, Sweden"
},
"ru": "Чалмерский технологический институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/Chalmers_University_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A7%D0%B0%D0%BB%D0%BC%D0%B5%D1%80%D1%81%D0%B0"
},
"q": "Q836805",
"so": [
[
"instagram",
"https://www.instagram.com/chalmers.university/"
],
[
"x",
"https://x.com/chalmersnyheter"
],
[
"facebook",
"https://www.facebook.com/chalmersuniversityoftechnology"
],
[
"reddit",
"https://www.reddit.com/r/chalmers/"
]
],
"ph": {
"by": "Adrian Grycuk",
"lic": "CC BY 3.0 pl",
"src": "https://commons.wikimedia.org/wiki/File:Chalmers_University_of_Technology_2026.jpg"
}
},
"mcmaster": {
"w": "https://www.mcmaster.ca/",
"f": 1887,
"s": 27965,
"st": 16091,
"c": [
43.26333,
-79.91889
],
"d": {
"ru": null,
"en": "public research university in Hamilton, Ontario, Canada"
},
"ru": "Университет Макмастера",
"wk": {
"en": "https://en.wikipedia.org/wiki/McMaster_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%BA%D0%BC%D0%B0%D1%81%D1%82%D0%B5%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q632891",
"so": [
[
"instagram",
"https://www.instagram.com/mcmasteru/"
],
[
"x",
"https://x.com/mcmasteru"
],
[
"youtube",
"https://www.youtube.com/channel/UCodBtjzRdgNEesKjou3UbyA"
],
[
"linkedin",
"https://www.linkedin.com/company/mcmaster-university/"
],
[
"facebook",
"https://www.facebook.com/mcmasteruniversity"
],
[
"reddit",
"https://www.reddit.com/r/McMaster/"
]
],
"ph": {
"by": "Jokehoe",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:McMaster_University_campus.jpg"
}
},
"queen-s-belfast": {
"w": "https://qub.ac.uk/",
"f": 1845,
"s": 24560,
"st": 1600,
"c": [
54.58417,
-5.93472
],
"d": {
"ru": "университет",
"en": "public research university in Belfast, United Kingdom"
},
"ru": "Университет Квинс в Белфасте",
"wk": {
"en": "https://en.wikipedia.org/wiki/Queen%27s_University_Belfast",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D0%B2%D0%B8%D0%BD%D1%81_%D0%B2_%D0%91%D0%B5%D0%BB%D1%84%D0%B0%D1%81%D1%82%D0%B5"
},
"q": "Q877925",
"so": [
[
"instagram",
"https://www.instagram.com/qubelfast/"
],
[
"x",
"https://x.com/QUBelfast"
],
[
"facebook",
"https://www.facebook.com/QUBelfast"
],
[
"reddit",
"https://www.reddit.com/r/queensbelfast/"
]
],
"ph": {
"by": "Nick Birse",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Lanyon_Building,_Queen%27s_University,_Belfast.jpg"
}
},
"al-farabi-kazakh-national": {
"w": "https://farabi.university",
"f": 1934,
"s": 20000,
"st": 2000,
"d": {
"ru": "высшее учебное заведение в Алматы, Казахстан",
"en": "university in Almaty, Kazakhstan"
},
"ru": "Казахский национальный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Al-Farabi_Kazakh_National_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D0%B7%D0%B0%D1%85%D1%81%D0%BA%D0%B8%D0%B9_%D0%BD%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q427677",
"ph": {
"by": "Public domainPublic domainfalsefalse This work is in the public domain in the Un",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Kaznu1934.jpg"
}
},
"nycu": {
"w": "https://www.nycu.edu.tw/",
"f": 2021,
"s": 18835,
"st": 1152,
"c": [
24.78671,
120.99829
],
"m": "知新致遠、崇實篤行",
"d": {
"ru": null,
"en": "national research university in Taiwan"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/National_Yang_Ming_Chiao_Tung_University",
"ru": null
},
"q": "Q85877927",
"so": [
[
"instagram",
"https://www.instagram.com/yangmingchiaotung/"
],
[
"x",
"https://x.com/NYCU_official"
],
[
"youtube",
"https://www.youtube.com/channel/UCzMQXhrCiDHdnEOQfasVA7g"
],
[
"facebook",
"https://www.facebook.com/YangMingChiaoTung"
]
],
"ph": {
"by": "陳增澤",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:National_Yang_Ming_Chiao_Tung_University_20210203.jpg"
}
},
"cardiff": {
"w": "https://cardiff.ac.uk/",
"f": 1883,
"s": 30930,
"st": 6092,
"c": [
51.48743,
-3.17823
],
"d": {
"ru": "университет в Уэльсе, Великобритания",
"en": "public research university in Cardiff, United Kingdom"
},
"ru": "Университет Кардиффа",
"wk": {
"en": "https://en.wikipedia.org/wiki/Cardiff_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D0%B4%D0%B8%D1%84%D1%84%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1035745",
"so": [
[
"instagram",
"https://www.instagram.com/cardiffuni/"
],
[
"x",
"https://x.com/cardiffuni"
],
[
"youtube",
"https://www.youtube.com/channel/UCE5QyTQXebPSK8Zcq_xTwUg"
],
[
"facebook",
"https://www.facebook.com/cardiffuni"
]
],
"ph": {
"by": "Stan Zurek",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Cardiff_University_main_building.jpg"
}
},
"hokkaido": {
"w": "https://www.hokudai.ac.jp/",
"f": 1918,
"s": 17770,
"c": [
43.07472,
141.34083
],
"d": {
"ru": null,
"en": "national university in Sapporo, Hokkaido, Japan"
},
"ru": "Университет Хоккайдо",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hokkaido_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A5%D0%BE%D0%BA%D0%BA%D0%B0%D0%B9%D0%B4%D0%BE"
},
"q": "Q1057199",
"so": [
[
"instagram",
"https://www.instagram.com/hokkaidounivpr/"
],
[
"x",
"https://x.com/hokkaidounivpr"
],
[
"youtube",
"https://www.youtube.com/channel/UCKesw74dT0WsEoFd3K01rnA"
],
[
"linkedin",
"https://www.linkedin.com/company/北海道大学/"
],
[
"facebook",
"https://www.facebook.com/HokkaidoUniversity"
]
],
"ph": {
"by": "Kinori",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:HokkaidoDaigakuSapporoKyanpasuSeimon2005-2.jpg"
}
},
"queen-s-kingston": {
"w": "https://queensu.ca/",
"f": 1841,
"s": 28272,
"st": 13784,
"c": [
44.225,
-76.495
],
"m": "Sapientia et Doctrina Stabilitas",
"d": {
"ru": null,
"en": "university in Kingston, Ontario, Canada"
},
"ru": "Университет Куинс",
"wk": {
"en": "https://en.wikipedia.org/wiki/Queen%27s_University_at_Kingston",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D1%83%D0%B8%D0%BD%D1%81_%D0%B2_%D0%9A%D0%B8%D0%BD%D0%B3%D1%81%D1%82%D0%BE%D0%BD%D0%B5"
},
"q": "Q1420038",
"so": [
[
"instagram",
"https://www.instagram.com/queensuniversity/"
],
[
"x",
"https://x.com/queensu"
],
[
"facebook",
"https://www.facebook.com/queensuniversity"
],
[
"reddit",
"https://www.reddit.com/r/queensuniversity/"
]
],
"ph": {
"by": "No machine-readable author provided. GreenCommons assumed (based on copyright cl",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Queen%27sDouglas.JPG"
}
},
"michigan-state": {
"w": "https://msu.edu/",
"f": 1855,
"s": 45314,
"st": 6100,
"c": [
42.70186,
-84.48216
],
"d": {
"ru": null,
"en": "public research university in East Lansing, Michigan, United States"
},
"ru": "Университет штата Мичиган",
"wk": {
"en": "https://en.wikipedia.org/wiki/Michigan_State_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D1%88%D1%82%D0%B0%D1%82%D0%B0_%D0%9C%D0%B8%D1%87%D0%B8%D0%B3%D0%B0%D0%BD"
},
"q": "Q270222",
"so": [
[
"instagram",
"https://www.instagram.com/michiganstateu/"
],
[
"x",
"https://x.com/michiganstateu"
],
[
"youtube",
"https://www.youtube.com/channel/UCwFnbW4MKB9EIrnd04ybQsQ"
],
[
"facebook",
"https://www.facebook.com/spartans.msu"
],
[
"reddit",
"https://www.reddit.com/r/msu/"
]
],
"ph": {
"by": "No machine-readable author provided. Lovelac7~commonswiki assumed (based on copy",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:MSU_Computer_Center.jpg"
}
},
"emory": {
"w": "https://emory.edu",
"f": 1836,
"s": 14915,
"st": 12953,
"c": [
33.7925,
-84.32417
],
"d": {
"ru": "частный исследовательский университет США",
"en": "private research university in Atlanta, Georgia, United States"
},
"ru": "Университет Эмори",
"wk": {
"en": "https://en.wikipedia.org/wiki/Emory_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%AD%D0%BC%D0%BE%D1%80%D0%B8"
},
"q": "Q621043",
"so": [
[
"instagram",
"https://www.instagram.com/emoryuniversity/"
],
[
"x",
"https://x.com/EmoryUniversity"
],
[
"youtube",
"https://www.youtube.com/channel/UCPTZWC3WPdtBbKk1_qlXcUw"
],
[
"linkedin",
"https://www.linkedin.com/company/emory-university/"
],
[
"facebook",
"https://www.facebook.com/EmoryUniversity"
],
[
"tiktok",
"https://www.tiktok.com/@emoryuofficial"
],
[
"reddit",
"https://www.reddit.com/r/emory/"
]
],
"ph": {
"by": "Daniel Mayer",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Candler_School_of_Theology.JPG"
}
},
"cape-town": {
"w": "https://www.uct.ac.za/",
"f": 1829,
"s": 23500,
"st": 5442,
"c": [
-33.9575,
18.46056
],
"d": {
"ru": null,
"en": "public university in Cape Town, South Africa"
},
"ru": "Кейптаунский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Cape_Town",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B5%D0%B9%D0%BF%D1%82%D0%B0%D1%83%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q951305",
"so": [
[
"x",
"https://x.com/UCT_news"
],
[
"facebook",
"https://www.facebook.com/uct.ac.za"
],
[
"reddit",
"https://www.reddit.com/r/UCT/"
]
],
"ph": {
"by": "Adrian Frith",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:UCT_Upper_Campus_landscape_view.jpg"
}
},
"technische-dresden": {
"w": "https://tu-dresden.de/",
"f": 1828,
"s": 31517,
"c": [
51.02806,
13.72667
],
"m": "The Collaborative University",
"d": {
"ru": "университет в Дрездене",
"en": "institute of higher education in the city of Dresden, Saxony, Germany, founded in 1828"
},
"ru": "Дрезденский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/TU_Dresden",
"ru": "https://ru.wikipedia.org/wiki/%D0%94%D1%80%D0%B5%D0%B7%D0%B4%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q158158",
"so": [
[
"instagram",
"https://www.instagram.com/tudresden/"
],
[
"x",
"https://x.com/tudresden_de"
],
[
"youtube",
"https://www.youtube.com/channel/UCMX-Y50DSkJ6-pusWcJrlaA"
],
[
"facebook",
"https://www.facebook.com/TUDresden"
]
],
"ph": {
"by": "Hullbr3ach",
"lic": "CC BY-SA 2.5",
"src": "https://commons.wikimedia.org/wiki/File:TU-Dresden-Georg-Schumann-Bau.jpg"
}
},
"chile": {
"w": "https://www.uchile.cl/",
"f": 1842,
"c": [
-33.44455,
-70.65095
],
"m": "Una universidad cuyo norte sea Chile y las necesidades de su pueblo",
"d": {
"ru": null,
"en": "public university in Santiago, Chile"
},
"ru": "Чилийский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Chile",
"ru": "https://ru.wikipedia.org/wiki/%D0%A7%D0%B8%D0%BB%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q232141",
"so": [
[
"instagram",
"https://www.instagram.com/uchile/"
],
[
"x",
"https://x.com/uchile"
],
[
"linkedin",
"https://www.linkedin.com/company/uchile/"
],
[
"facebook",
"https://www.facebook.com/uchile"
],
[
"telegram",
"https://t.me/uchile"
]
],
"ph": {
"by": "Sisib Universidad de Chile",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Casa_Central_de_la_Universidad_de_Chile.jpg"
}
},
"vrije-universiteit-amsterdam": {
"w": "https://vu.nl",
"f": 1880,
"st": 2200,
"c": [
52.33376,
4.86572
],
"d": {
"ru": null,
"en": "university in Amsterdam, Netherlands"
},
"ru": "Амстердамский свободный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Vrije_Universiteit_Amsterdam",
"ru": "https://ru.wikipedia.org/wiki/%D0%90%D0%BC%D1%81%D1%82%D0%B5%D1%80%D0%B4%D0%B0%D0%BC%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1065414",
"so": [
[
"instagram",
"https://www.instagram.com/vuamsterdam/"
],
[
"x",
"https://x.com/VUamsterdam"
],
[
"facebook",
"https://www.facebook.com/vuamsterdam"
]
],
"ph": {
"by": "Scientist-100 at English Wikipedia",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:VU-campus-02.jpg"
}
},
"tecnologico-monterrey": {
"w": "https://tec.mx/es",
"f": 1943,
"s": 83137,
"st": 27797,
"c": [
25.65143,
-100.29069
],
"d": {
"ru": "учебное заведение в Мексике",
"en": "private multi-campus university in Mexico"
},
"ru": "Монтеррейский технологический институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/Monterrey_Institute_of_Technology_and_Higher_Education",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BD%D1%82%D0%B5%D1%80%D1%80%D0%B5%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82"
},
"q": "Q1343885",
"so": [
[
"x",
"https://x.com/TecdeMonterrey"
],
[
"reddit",
"https://www.reddit.com/r/TecDeMonterrey/"
]
],
"ph": {
"by": "CC-MTY",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Tecnol%C3%B3gico_de_Monterrey,_Campus_Monterrey_-_panoramio.jpg"
}
},
"curtin": {
"w": "https://www.curtin.edu.au/",
"f": 1987,
"s": 58607,
"st": 3713,
"c": [
-32.00486,
115.89367
],
"d": {
"ru": "университет в Перте (Австралия)",
"en": "university in Perth, Western Australia"
},
"ru": "Университет Кёртина",
"wk": {
"en": "https://en.wikipedia.org/wiki/Curtin_University",
"ru": null
},
"q": "Q1145497",
"so": [
[
"instagram",
"https://www.instagram.com/curtinuniversity/"
],
[
"x",
"https://x.com/curtinuni"
],
[
"facebook",
"https://www.facebook.com/curtinuniversity"
],
[
"reddit",
"https://www.reddit.com/r/curtin/"
]
],
"ph": {
"by": "Kookyrabbit",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Curtin_University_from_Edinburgh_Oval.jpg"
}
},
"harbin": {
"w": "http://www.hit.edu.cn/",
"f": 1920,
"c": [
45.747,
126.63069
],
"d": {
"ru": null,
"en": "university in Harbin, China"
},
"ru": "Харбинский политехнический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Harbin_Institute_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D0%B1%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q632558",
"so": [
[
"instagram",
"https://www.instagram.com/hit_1920/"
],
[
"x",
"https://x.com/HIT_1920"
],
[
"youtube",
"https://www.youtube.com/channel/UCwBpG3-s4TQItm6HHubFK7g"
],
[
"linkedin",
"https://www.linkedin.com/company/harbin-institute-of-technology/"
],
[
"facebook",
"https://www.facebook.com/HIT1920"
]
],
"ph": {
"by": "Yoshi Canopus",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Harbin_Institute_of_Technology_-_Main_Bldg.jpg"
}
},
"national-cheng-kung": {
"w": "https://www.ncku.edu.tw/",
"f": 1931,
"s": 21292,
"st": 1335,
"c": [
23,
120.21667
],
"m": "窮理致知",
"d": {
"ru": null,
"en": "national research university in Tainan"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/National_Cheng_Kung_University",
"ru": null
},
"q": "Q706708",
"so": [
[
"instagram",
"https://www.instagram.com/ncku.taiwan/"
],
[
"facebook",
"https://www.facebook.com/ncku.edu.tw"
]
],
"ph": {
"by": "子祺",
"lic": "CC BY 3.0",
"src": "https://commons.wikimedia.org/wiki/File:%E6%88%90%E5%8A%9F%E5%A4%A7%E5%AD%B8_026.jpg"
}
},
"tu-wien": {
"w": "https://www.tuwien.at/",
"f": 1815,
"s": 29341,
"c": [
48.19862,
16.37077
],
"d": {
"ru": "университет в Вене",
"en": "university of technology in Vienna, Austria"
},
"ru": "Венский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/TU_Wien",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q689400",
"so": [
[
"x",
"https://x.com/tu_wien"
],
[
"facebook",
"https://www.facebook.com/tuwien"
],
[
"reddit",
"https://www.reddit.com/r/tuwien/"
]
],
"ph": {
"by": "Peter Haas",
"lic": "CC BY-SA 3.0 at",
"src": "https://commons.wikimedia.org/wiki/File:Technische_Universit%C3%A4t_Wien_mainbuilding_mainentrance_northview.jpg"
}
},
"universitas-indonesia": {
"w": "https://www.ui.ac.id",
"f": 1849,
"st": 2293,
"c": [
-6.36062,
106.82723
],
"d": {
"ru": null,
"en": "national university in Jakarta, Indonesia"
},
"ru": "Университет Индонезии",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Indonesia",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%98%D0%BD%D0%B4%D0%BE%D0%BD%D0%B5%D0%B7%D0%B8%D1%8F"
},
"q": "Q534515",
"so": [
[
"instagram",
"https://www.instagram.com/univ_indonesia/"
],
[
"x",
"https://x.com/univ_indonesia"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-indonesia/"
],
[
"facebook",
"https://www.facebook.com/141006609489"
],
[
"reddit",
"https://www.reddit.com/r/universitasindonesia/"
]
],
"ph": {
"by": "Ilham Kuniawan Gumilang",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:No_18_Rektorat_Universitas_Indonesia.jpg"
}
},
"bern": {
"w": "https://www.unibe.ch/",
"f": 1834,
"s": 19608,
"st": 7702,
"c": [
46.95,
7.437
],
"d": {
"ru": "ВУЗ в Швейцарии",
"en": "university in the Swiss capital of Bern"
},
"ru": "Бернский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Bern",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%B5%D1%80%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q659080",
"so": [
[
"instagram",
"https://www.instagram.com/universitaetbern/"
],
[
"x",
"https://x.com/unibern"
]
],
"ph": {
"by": "Woudloper",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Universit%C3%A4t_Bern.JPG"
}
},
"wollongong": {
"w": "https://uow.edu.au",
"f": 1951,
"s": 31313,
"st": 2602,
"c": [
-34.40617,
150.87954
],
"m": "Excellence Innovation Diversity.",
"d": {
"ru": null,
"en": "public research university in Wollongong, New South Wales, Australia"
},
"ru": "Университет Вуллонгонг",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Wollongong",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D1%83%D0%BB%D0%BB%D0%BE%D0%BD%D0%B3%D0%BE%D0%BD%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1350021",
"so": [
[
"instagram",
"https://www.instagram.com/uow/"
],
[
"x",
"https://x.com/uow"
],
[
"facebook",
"https://www.facebook.com/UOW"
],
[
"reddit",
"https://www.reddit.com/r/uow/"
]
],
"ph": {
"by": "Nikita Sergey",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:UOW_Smart_Infrastructure_Facility.jpg"
}
},
"uclouvain": {
"w": "https://uclouvain.be/",
"f": 1970,
"s": 40000,
"st": 6150,
"c": [
50.66969,
4.61559
],
"d": {
"ru": null,
"en": "French-speaking university in Louvain-la-Neuve, Belgium"
},
"ru": "Лувенский католический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/UCLouvain",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B0%D1%82%D0%BE%D0%BB%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9B%D1%83%D0%B2%D0%B5%D0%BD%D0%B0_%28%D0%9B%D1%83%D0%B2%D0%B5%D0%BD-%D0%BB%D0%B0-%D0%9D%D1%91%D0%B2%29"
},
"q": "Q378134",
"so": [
[
"instagram",
"https://www.instagram.com/uclouvain/"
],
[
"x",
"https://x.com/UCLouvain_be"
],
[
"linkedin",
"https://www.linkedin.com/company/universite-catholique-de-louvain/"
],
[
"facebook",
"https://www.facebook.com/UCLouvain"
]
],
"ph": {
"by": "EmDee",
"lic": "CC BY 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Belgique_-_Brabant_wallon_-_Halles_universitaires_de_Louvain-la-Neuve_-_01.jpg"
}
},
"reading": {
"w": "https://www.reading.ac.uk/",
"f": 1926,
"c": [
51.44194,
-0.94556
],
"d": {
"ru": null,
"en": "university in Reading, Berkshire, England, United Kingdom"
},
"ru": "Редингский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Reading",
"ru": "https://ru.wikipedia.org/wiki/%D0%A0%D0%B5%D0%B4%D0%B8%D0%BD%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1432632",
"so": [
[
"instagram",
"https://www.instagram.com/uniofreading/"
],
[
"x",
"https://x.com/UniofReading"
],
[
"facebook",
"https://www.facebook.com/theuniversityofreading"
]
],
"ph": {
"by": "Andrew Smith",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:The_University_of_Reading.jpg"
}
},
"otago": {
"w": "https://www.otago.ac.nz/",
"f": 1869,
"s": 21240,
"st": 6400,
"c": [
-45.86556,
170.51389
],
"m": "Sapere aude",
"d": {
"ru": null,
"en": "university in New Zealand"
},
"ru": "Университет Отаго",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Otago",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9E%D1%82%D0%B0%D0%B3%D0%BE"
},
"q": "Q1201513",
"so": [
[
"x",
"https://x.com/otago"
],
[
"facebook",
"https://www.facebook.com/otagouniversity"
],
[
"reddit",
"https://www.reddit.com/r/uotago/"
]
],
"ph": {
"by": "Ulrich Lange, Dunedin, New Zealand",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Otago.jpg"
}
},
"complutense-madrid": {
"w": "https://www.ucm.es",
"f": 1970,
"s": 91598,
"st": 10506,
"c": [
40.44904,
-3.72703
],
"d": {
"ru": "университет в Мадриде, Испания",
"en": "public university in Madrid, Spain"
},
"ru": "Мадридский университет Комплутенсе",
"wk": {
"en": "https://en.wikipedia.org/wiki/Complutense_University_of_Madrid",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B4%D1%80%D0%B8%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D0%BE%D0%BC%D0%BF%D0%BB%D1%83%D1%82%D0%B5%D0%BD%D1%81%D0%B5"
},
"q": "Q219694",
"so": [
[
"instagram",
"https://www.instagram.com/uni.complutense/"
],
[
"x",
"https://x.com/unicomplutense"
],
[
"youtube",
"https://www.youtube.com/channel/UCjQQ05hXkKokuGULJRvxiUA"
],
[
"linkedin",
"https://www.linkedin.com/company/universidadcomplutense/"
],
[
"facebook",
"https://www.facebook.com/UniComplutense"
],
[
"tiktok",
"https://www.tiktok.com/@unicomplutense_oficial"
]
],
"ph": {
"by": "Carlos Delgado",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Rectorado_de_la_Universidad_Complutense_de_Madrid.jpg"
}
},
"king-abdulaziz": {
"w": "http://www.kau.edu.sa/home_english.aspx",
"f": 1967,
"c": [
21.49347,
39.2535
],
"d": {
"ru": "университет в Джидде, Саудовская Аравия",
"en": "university in Jeddah, Saudi Arabia"
},
"ru": "Университет короля Абдель-Азиза",
"wk": {
"en": "https://en.wikipedia.org/wiki/King_Abdulaziz_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%BA%D0%BE%D1%80%D0%BE%D0%BB%D1%8F_%D0%90%D0%B1%D0%B4%D1%83%D0%BB-%D0%90%D0%B7%D0%B8%D0%B7%D0%B0"
},
"q": "Q1795928",
"so": [
[
"x",
"https://x.com/kauweb"
]
],
"ph": {
"by": "Ammar shaker",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Kingabdulazizuniversity.jpg"
}
},
"ohio-state": {
"w": "https://osu.edu",
"f": 1870,
"s": 61419,
"st": 5584,
"c": [
40.00056,
-83.01444
],
"d": {
"ru": "государственный исследовательский университет в городе Колумбус, штат Огайо, США, основанный в 1870 году",
"en": "public research university in Columbus, Ohio, United States"
},
"ru": "Университет штата Огайо",
"wk": {
"en": "https://en.wikipedia.org/wiki/Ohio_State_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D1%88%D1%82%D0%B0%D1%82%D0%B0_%D0%9E%D0%B3%D0%B0%D0%B9%D0%BE"
},
"q": "Q309331",
"so": [
[
"instagram",
"https://www.instagram.com/theohiostateuniversity/"
],
[
"x",
"https://x.com/OhioState"
],
[
"youtube",
"https://www.youtube.com/channel/UCZXoQEhiOzsACMFSKoiFcJw"
],
[
"linkedin",
"https://www.linkedin.com/company/the-ohio-state-university/"
],
[
"facebook",
"https://www.facebook.com/osu"
],
[
"reddit",
"https://www.reddit.com/r/OSU/"
]
],
"ph": {
"by": "Michael Barera",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:The_Ohio_State_University_December_2013_24_(University_Hall).jpg"
}
},
"waseda": {
"w": "https://www.waseda.jp/",
"f": 1882,
"s": 47094,
"c": [
35.7092,
139.71933
],
"m": "学問の独立",
"d": {
"ru": "Частный университет со штаб-квартирой в Токио, Япония",
"en": "private university in Tokyo, Japan"
},
"ru": "Университет Васэда",
"wk": {
"en": "https://en.wikipedia.org/wiki/Waseda_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%92%D0%B0%D1%81%D1%8D%D0%B4%D0%B0"
},
"q": "Q274486",
"so": [
[
"instagram",
"https://www.instagram.com/waseda_university/"
],
[
"x",
"https://x.com/waseda_univ"
],
[
"youtube",
"https://www.youtube.com/channel/UCrDO_Ggelqmak9IJ_TtFbMQ"
],
[
"facebook",
"https://www.facebook.com/WasedaU"
]
],
"ph": {
"by": "Wiiii",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Okuma_Auditorium.jpg"
}
},
"loughborough": {
"w": "https://www.lboro.ac.uk/",
"f": 1909,
"s": 19449,
"st": 3567,
"c": [
52.76833,
-1.22861
],
"m": "Veritate, Scientia, Labore",
"d": {
"ru": null,
"en": "public university in Loughborough, UK"
},
"ru": "Университет Лафборо",
"wk": {
"en": "https://en.wikipedia.org/wiki/Loughborough_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9B%D0%B0%D1%84%D0%B1%D0%BE%D1%80%D0%BE"
},
"q": "Q1434547",
"so": [
[
"instagram",
"https://www.instagram.com/lborouniversity/"
],
[
"x",
"https://x.com/lborouniversity"
],
[
"linkedin",
"https://www.linkedin.com/company/loughborough-university/"
],
[
"facebook",
"https://www.facebook.com/lborouniversity"
],
[
"reddit",
"https://www.reddit.com/r/lufbra/"
]
],
"ph": {
"by": "Chick0nPTCG",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Loughborough_University_Entrance.jpg"
}
},
"padua": {
"w": "https://www.unipd.it",
"f": 1222,
"s": 75000,
"st": 2800,
"c": [
45.42,
11.87
],
"m": "Universa universis patavina libertas",
"d": {
"ru": "ВУЗ в Италии",
"en": "university in Italy"
},
"ru": "Падуанский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Padua",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D0%B0%D0%B4%D1%83%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q193510",
"so": [
[
"instagram",
"https://www.instagram.com/unipd/"
],
[
"x",
"https://x.com/UniPadova"
],
[
"facebook",
"https://www.facebook.com/universitapadova"
]
],
"ph": {
"by": "Didier Descouens",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Palazzo_Bo_(Padua).jpg"
}
},
"indian-kharagpur": {
"w": "https://www.iitkgp.ac.in",
"f": 1951,
"c": [
22.31971,
87.30996
],
"d": {
"ru": null,
"en": "Public Technical University in Kharagpur, West Bengal"
},
"ru": "Индийский технологический институт Харагпура",
"wk": {
"en": "https://en.wikipedia.org/wiki/IIT_Kharagpur",
"ru": null
},
"q": "Q1661243",
"so": [
[
"instagram",
"https://www.instagram.com/iit.kgp/"
],
[
"facebook",
"https://www.facebook.com/IIT.Kgp"
],
[
"reddit",
"https://www.reddit.com/r/iitkharagpur/"
]
],
"ph": {
"by": "Shashwata Saha",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:INDIAN_INSTITUTE_OF_TECHNOLOGY,_Kharagpur.JPG"
}
},
"universitas-gadjah-mada": {
"w": "https://www.ugm.ac.id",
"f": 1949,
"c": [
-7.76949,
110.37898
],
"d": {
"ru": null,
"en": "national university in Yogyakarta, Indonesia"
},
"ru": "Университет «Гаджа Мада»",
"wk": {
"en": "https://en.wikipedia.org/wiki/Gadjah_Mada_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%93%D0%B0%D0%B4%D0%B6%D0%B0_%D0%9C%D0%B0%D0%B4%D0%B0"
},
"q": "Q1145992",
"so": [
[
"x",
"https://x.com/UGMYogyakarta"
],
[
"reddit",
"https://www.reddit.com/r/gadjahmada/"
]
],
"ph": {
"by": "Lusia Komala Widiastuti",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Gedung_Pusat_(Rektorat)_UGM.jpg"
}
},
"politecnico-torino": {
"w": "https://www.polito.it",
"f": 1906,
"s": 26000,
"st": 890,
"c": [
45.06309,
7.66108
],
"d": {
"ru": "Университет в Турине, Италия",
"en": "technical university in Turin, Italy"
},
"ru": "Туринский политехнический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Polytechnic_University_of_Turin",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D1%83%D1%80%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q392897",
"so": [
[
"instagram",
"https://www.instagram.com/politecnicoditorino/"
],
[
"facebook",
"https://www.facebook.com/politecnicotorino"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Politecnico_Torino.JPG"
}
},
"tel-aviv": {
"w": "https://www.tau.ac.il/",
"f": 1956,
"s": 27173,
"c": [
32.1125,
34.805
],
"d": {
"ru": "израильский университет в Тель-Авиве",
"en": "University in Tel Aviv, Israel"
},
"ru": "Тель-Авивский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Tel_Aviv_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BB%D1%8C-%D0%90%D0%B2%D0%B8%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q319239",
"so": [
[
"instagram",
"https://www.instagram.com/telavivuni/"
],
[
"x",
"https://x.com/Tel_Aviv_Uni"
],
[
"youtube",
"https://www.youtube.com/channel/UCy0iTe4GdNbyq2S7_Chligg"
],
[
"linkedin",
"https://www.linkedin.com/company/tel-aviv-university/"
],
[
"facebook",
"https://www.facebook.com/tau.main"
],
[
"tiktok",
"https://www.tiktok.com/@telavivuniversity"
]
],
"ph": {
"by": "אור פ",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Tel_Aviv_University_from_Air.jpg"
}
},
"bonn": {
"w": "https://www.uni-bonn.de",
"f": 1818,
"s": 38043,
"st": 7530,
"c": [
50.73389,
7.10222
],
"d": {
"ru": "университет в Бонне, Германия",
"en": "public research university located in Bonn, Germany"
},
"ru": "Боннский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Bonn",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D0%BE%D0%BD%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q152171",
"so": [
[
"instagram",
"https://www.instagram.com/universitaetbonn/"
],
[
"x",
"https://x.com/unibonn"
],
[
"facebook",
"https://www.facebook.com/unibonn"
]
],
"ph": {
"by": "Daniel Tibi (Dti) | daniel-tibi.de",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:University-bonn_2005-11-18.jpg"
}
},
"hamburg": {
"w": "https://www.uni-hamburg.de/",
"f": 1919,
"s": 43957,
"c": [
53.56565,
9.98478
],
"d": {
"ru": "университет в Гамбурге (Германия)",
"en": "university in Hamburg, Germany"
},
"ru": "Гамбургский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Hamburg",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%B0%D0%BC%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q156725",
"so": [
[
"instagram",
"https://www.instagram.com/uni_hamburg/"
],
[
"x",
"https://x.com/unihh"
],
[
"facebook",
"https://www.facebook.com/uni.hamburg"
]
],
"ph": {
"by": "Merlin Senger",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:UniHHHauptgebaeude.jpg"
}
},
"autonoma-barcelona": {
"w": "https://www.uab.cat",
"f": 1968,
"s": 30926,
"c": [
41.50028,
2.10778
],
"d": {
"ru": "государственный университет в Каталонии",
"en": "public university in Barcelona, Catalonia, Spain"
},
"ru": "Барселонский автономный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Autonomous_University_of_Barcelona",
"ru": null
},
"q": "Q43452",
"so": [
[
"instagram",
"https://www.instagram.com/uabbarcelona/"
],
[
"x",
"https://x.com/UABBarcelona"
],
[
"facebook",
"https://www.facebook.com/uabbarcelona"
]
],
"ph": {
"by": "Iván Melenchón Serrano",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Las_cuatro_columnas_en_la_UAB.jpg"
}
},
"chulalongkorn": {
"w": "https://www.chula.ac.th/",
"f": 1917,
"s": 42782,
"c": [
13.73836,
100.53211
],
"m": "ความรู้คู่คุณธรรม",
"d": {
"ru": null,
"en": "autonomous public research university in Bangkok, Thailand"
},
"ru": "Чулалонгкорнский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Chulalongkorn_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A7%D1%83%D0%BB%D0%B0%D0%BB%D0%BE%D0%BD%D0%B3%D0%BA%D0%BE%D1%80%D0%BD%D0%B0"
},
"q": "Q855730",
"so": [
[
"instagram",
"https://www.instagram.com/chulastagram/"
],
[
"x",
"https://x.com/ChulalongkornU"
],
[
"youtube",
"https://www.youtube.com/channel/UCCbHlhMjalbpBxgqgFgMU2A"
],
[
"facebook",
"https://www.facebook.com/ChulalongkornUniversity"
]
],
"ph": {
"by": "Carnopus",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Main_auditorium_of_Chulalongkorn_University_IMG_0338.jpg"
}
},
"hamad-bin-khalifa": {
"w": "http://hbku.edu.qa/",
"f": 2010,
"c": [
25.31413,
51.43234
],
"d": {
"ru": null,
"en": "Public university in Qatar"
},
"ru": "Университет Хамада бин Халифа",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hamad_Bin_Khalifa_University",
"ru": null
},
"q": "Q24911975",
"so": [
[
"instagram",
"https://www.instagram.com/hbku/"
],
[
"x",
"https://x.com/hbku"
],
[
"facebook",
"https://www.facebook.com/HamadbinKhalifaUniversity"
]
],
"ph": {
"by": "Alex Sergeev (www.asergeev.com)",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:HBKU_Research_Center_plaza.jpg"
}
},
"keio": {
"w": "https://www.keio.ac.jp/ja/",
"f": 1858,
"s": 33518,
"c": [
35.64917,
139.74278
],
"m": "実学",
"d": {
"ru": "частный университет в Токио, Япония",
"en": "private university in Tokyo, Japan"
},
"ru": "Университет Кэйо",
"wk": {
"en": "https://en.wikipedia.org/wiki/Keio_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D1%8D%D0%B9%D0%BE"
},
"q": "Q815432",
"so": [
[
"instagram",
"https://www.instagram.com/keio_university/"
],
[
"x",
"https://x.com/keioglobal"
],
[
"facebook",
"https://www.facebook.com/keioglobal"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Keio_University_from_Tokyo_Tower.jpg"
}
},
"massey": {
"w": "https://www.massey.ac.nz",
"f": 1927,
"s": 26505,
"st": 3147,
"c": [
-40.3848,
175.6166
],
"d": {
"ru": null,
"en": "university in New Zealand"
},
"ru": "Университет Мэсси",
"wk": {
"en": "https://en.wikipedia.org/wiki/Massey_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9C%D1%8D%D1%81%D1%81%D0%B8"
},
"q": "Q1134606",
"so": [
[
"instagram",
"https://www.instagram.com/masseyuni/"
],
[
"x",
"https://x.com/MasseyUni"
],
[
"facebook",
"https://www.facebook.com/masseyuniversity"
]
],
"ph": {
"by": "Michal Klajban",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Massey_University,_Palmerston_North_Campus,_New_Zealand_05.jpg"
}
},
"hong-kong-baptist": {
"w": "https://www.hkbu.edu.hk/",
"f": 1956,
"c": [
22.33889,
114.18167
],
"m": "篤信力行",
"d": {
"ru": null,
"en": "university in Hong Kong"
},
"ru": "Гонконгский баптистский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hong_Kong_Baptist_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D0%BD%D0%BA%D0%BE%D0%BD%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D0%B1%D0%B0%D0%BF%D1%82%D0%B8%D1%81%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q603686",
"so": [
[
"instagram",
"https://www.instagram.com/hkbaptistu/"
],
[
"x",
"https://x.com/hkbaptistu"
],
[
"youtube",
"https://www.youtube.com/channel/UC_1bnT3_ELtqWMnTHh82Ljw"
],
[
"linkedin",
"https://www.linkedin.com/company/hong-kong-baptist-university/"
],
[
"facebook",
"https://www.facebook.com/HongKongBaptistUniversity"
]
],
"ph": {
"by": "Chong Fat",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:HK_BaptistUniversity_HoSinHangCampus.JPG"
}
},
"united-arab-emirates": {
"w": "http://www.uaeu.ac.ae/",
"f": 1976,
"c": [
24.22877,
55.74746
],
"d": {
"ru": null,
"en": "university"
},
"ru": "Университет ОАЭ",
"wk": {
"en": "https://en.wikipedia.org/wiki/United_Arab_Emirates_University",
"ru": null
},
"q": "Q1544739",
"so": [
[
"instagram",
"https://www.instagram.com/uaeunews/"
],
[
"x",
"https://x.com/uaeu_news"
],
[
"youtube",
"https://www.youtube.com/channel/UCsrgf8BVBCwZJoDhjwKqlzQ"
],
[
"linkedin",
"https://www.linkedin.com/company/united-arab-emirates-university/"
],
[
"facebook",
"https://www.facebook.com/UAEUNews"
]
]
},
"fau-erlangen-nurnberg": {
"w": "https://www.fau.eu/",
"f": 1961,
"s": 39658,
"c": [
49.60072,
11.00472
],
"d": {
"ru": "университет в Баварии",
"en": "public research university in the cities of Erlangen and Nuremberg in Bavaria, Germany, 1961-"
},
"ru": "Университет Эрлангена — Нюрнберга",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Erlangen%E2%80%93Nuremberg",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%AD%D1%80%D0%BB%D0%B0%D0%BD%D0%B3%D0%B5%D0%BD%D0%B0_%E2%80%94_%D0%9D%D1%8E%D1%80%D0%BD%D0%B1%D0%B5%D1%80%D0%B3%D0%B0"
},
"q": "Q40025",
"so": [
[
"instagram",
"https://www.instagram.com/uni_fau/"
],
[
"x",
"https://x.com/UniFAU"
],
[
"tiktok",
"https://www.tiktok.com/@uni_fau"
]
],
"ph": {
"by": "Akriesch (also de:Benutzer:Akriesch)",
"lic": "CC BY 2.5",
"src": "https://commons.wikimedia.org/wiki/File:Kollegienhaus_universitaet-erlangen.jpg"
}
},
"hebrew-jerusalem": {
"w": "https://new.huji.ac.il/",
"f": 1918,
"s": 22000,
"st": 1200,
"c": [
31.79417,
35.24278
],
"d": {
"ru": "университет в Израиле",
"en": "Israeli university in Jerusalem"
},
"ru": "Еврейский университет в Иерусалиме",
"wk": {
"en": "https://en.wikipedia.org/wiki/Hebrew_University_of_Jerusalem",
"ru": "https://ru.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%B5%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2_%D0%98%D0%B5%D1%80%D1%83%D1%81%D0%B0%D0%BB%D0%B8%D0%BC%D0%B5"
},
"q": "Q174158",
"so": [
[
"instagram",
"https://www.instagram.com/hebrewuniversity/"
],
[
"x",
"https://x.com/Hebrewu_heb"
],
[
"youtube",
"https://www.youtube.com/channel/UCYGQGjMPuZkVk2vy9biZ-2w"
],
[
"linkedin",
"https://www.linkedin.com/company/hebrew-university/"
],
[
"facebook",
"https://www.facebook.com/thehebrewuniversity"
]
],
"ph": {
"by": "Grauesel",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Hebrew_University_Jerusalem_IL_WV.JPG"
}
},
"college-cork": {
"w": "https://www.ucc.ie",
"f": 1845,
"s": 21894,
"st": 3500,
"c": [
51.89291,
-8.49289
],
"m": "Where Finbarr Taught Let Munster Learn",
"d": {
"ru": null,
"en": "constituent university of the National University of Ireland"
},
"ru": "Ирландский национальный университет в Корке",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_College_Cork",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%BE%D0%BB%D0%BB%D0%B5%D0%B4%D0%B6_%D0%9A%D0%BE%D1%80%D0%BA%D0%B0"
},
"q": "Q1574185",
"so": [
[
"instagram",
"https://www.instagram.com/universitycollegecork/"
],
[
"x",
"https://x.com/UCC"
]
],
"ph": {
"by": "Michael O'Sheil",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:County_Cork_-_University_College_Cork_-_20190125141016.jpg"
}
},
"iisc": {
"w": "https://www.iisc.ac.in/",
"f": 1909,
"s": 4695,
"st": 537,
"c": [
13.01978,
77.56605
],
"d": {
"ru": "индийское элитное высшее научно-исследовательское и учебное заведение в Бангалоре",
"en": "public university for scientific research and higher education in Bengaluru"
},
"ru": "Индийский научный институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/Indian_Institute_of_Science",
"ru": "https://ru.wikipedia.org/wiki/%D0%98%D0%BD%D0%B4%D0%B8%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D0%BD%D0%B0%D1%83%D1%87%D0%BD%D1%8B%D0%B9_%D0%B8%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%82"
},
"q": "Q948720",
"so": [
[
"instagram",
"https://www.instagram.com/indian_institute_of_science/"
],
[
"x",
"https://x.com/iiscbangalore"
],
[
"youtube",
"https://www.youtube.com/channel/UCw8h53attkSwTvGRaMcPWBw"
],
[
"linkedin",
"https://www.linkedin.com/company/indian-institute-of-science/"
],
[
"facebook",
"https://www.facebook.com/iiscbangalore"
],
[
"reddit",
"https://www.reddit.com/r/IISc/"
]
],
"ph": {
"by": "Photo taken by Sheeju Chandran, Sheeju at en.wikipedia",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Sheeju_iisc.jpg"
}
},
"indian-kanpur": {
"w": "http://www.iitk.ac.in/",
"f": 1959,
"c": [
26.51138,
80.23493
],
"d": {
"ru": "высшее учебное заведение в Канпуре, Уттар-Прадеш, Индия",
"en": "public engineering institution"
},
"ru": "Индийский технологический институт в Канпуре",
"wk": {
"en": "https://en.wikipedia.org/wiki/IIT_Kanpur",
"ru": null
},
"q": "Q782682",
"so": [
[
"x",
"https://x.com/IITKanpur"
],
[
"reddit",
"https://www.reddit.com/r/IITK/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:IITKLibrary.jpg"
}
},
"aub": {
"w": "https://www.aub.edu.lb",
"f": 1866,
"s": 7220,
"c": [
33.89996,
35.48228
],
"m": "That they may have life and have it more abundantly",
"d": {
"ru": "университет в Ливане",
"en": "private university in Lebanon"
},
"ru": "Американский университет Бейрута",
"wk": {
"en": "https://en.wikipedia.org/wiki/American_University_of_Beirut",
"ru": "https://ru.wikipedia.org/wiki/%D0%90%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%91%D0%B5%D0%B9%D1%80%D1%83%D1%82%D0%B0"
},
"q": "Q469482",
"so": [
[
"x",
"https://x.com/AUB_Lebanon"
]
],
"ph": {
"by": "A.K.Khalifeh",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:AUB_1.jpg"
}
},
"twente": {
"w": "https://www.utwente.nl",
"f": 1961,
"c": [
52.2425,
6.8525
],
"d": {
"ru": "университет в Нидерландах",
"en": "university in Enschede, Netherlands"
},
"ru": "Университет Твенте",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Twente",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A2%D0%B2%D0%B5%D0%BD%D1%82%D0%B5"
},
"q": "Q1547084",
"so": [
[
"instagram",
"https://www.instagram.com/utwente/"
],
[
"x",
"https://x.com/UTwente"
],
[
"facebook",
"https://www.facebook.com/utwente"
],
[
"reddit",
"https://www.reddit.com/r/utwente/"
]
],
"ph": {
"by": "Jessicajoins",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Twente.jpg"
}
},
"gothenburg": {
"w": "https://www.gu.se",
"f": 1954,
"s": 36003,
"c": [
57.69833,
11.97167
],
"m": "Tradita innovare innovata tradere",
"d": {
"ru": "университет в Гётеборге (Швеция)",
"en": "university in Gothenburg, Sweden"
},
"ru": "Гётеборгский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Gothenburg",
"ru": "https://ru.wikipedia.org/wiki/%D0%93%D1%91%D1%82%D0%B5%D0%B1%D0%BE%D1%80%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q371522",
"so": [
[
"instagram",
"https://www.instagram.com/universityofgothenburg/"
],
[
"x",
"https://x.com/goteborgsuni"
],
[
"facebook",
"https://www.facebook.com/goteborgsuniversitet"
]
],
"ph": {
"by": "Axt",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:G%C3%B6teborgs_universitet_-_huvudbyggnaden.jpg"
}
},
"autonoma-madrid": {
"w": "https://www.uam.es",
"f": 1968,
"c": [
40.5453,
-3.69611
],
"d": {
"ru": "университет в Испании",
"en": "Spanish public university established in 1968"
},
"ru": "Мадридский автономный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Autonomous_University_of_Madrid",
"ru": "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B4%D1%80%D0%B8%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D0%B0%D0%B2%D1%82%D0%BE%D0%BD%D0%BE%D0%BC%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q788091",
"ph": {
"by": "Zarateman",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Madrid_-_Campus_de_la_Universidad_Aut%C3%B3noma_de_Madrid_(UAM)-Rectorado_1.JPG"
}
},
"deakin": {
"w": "http://www.deakin.edu.au/",
"f": 1974,
"s": 34616,
"c": [
-38.19789,
144.297
],
"d": {
"ru": null,
"en": "public university in Melbourne, Australia"
},
"ru": "Университет Дикина",
"wk": {
"en": "https://en.wikipedia.org/wiki/Deakin_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%94%D0%B8%D0%BA%D0%B8%D0%BD%D0%B0"
},
"q": "Q1180978",
"so": [
[
"instagram",
"https://www.instagram.com/deakinuniversity/"
],
[
"x",
"https://x.com/deakin"
],
[
"facebook",
"https://www.facebook.com/DeakinUniversity"
]
],
"ph": {
"by": "Donaldytong",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:Deakin_University_Burwood_Campus.jpg"
}
},
"florida": {
"w": "https://www.ufl.edu/",
"f": 1853,
"s": 41823,
"st": 15880,
"c": [
29.6475,
-82.345
],
"d": {
"ru": null,
"en": "public research university in Gainesville, Florida, United States"
},
"ru": "Флоридский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Florida",
"ru": "https://ru.wikipedia.org/wiki/%D0%A4%D0%BB%D0%BE%D1%80%D0%B8%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q501758",
"so": [
[
"instagram",
"https://www.instagram.com/uflorida/"
],
[
"x",
"https://x.com/UF"
],
[
"youtube",
"https://www.youtube.com/channel/UCZQeWLrWCvGd6NEdeFxARDg"
],
[
"linkedin",
"https://www.linkedin.com/company/uflorida/"
],
[
"facebook",
"https://www.facebook.com/uflorida"
],
[
"reddit",
"https://www.reddit.com/r/ufl/"
]
],
"ph": {
"by": "Wikimedia Commons",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Dsg_UF_Reitz_Union_20050507.jpg"
}
},
"ottawa": {
"w": "https://www.uottawa.ca/en",
"f": 1848,
"s": 49000,
"st": 6494,
"c": [
45.4222,
-75.6824
],
"d": {
"ru": null,
"en": "public research university in Ottawa, Ontario, Canada"
},
"ru": "Оттавский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Ottawa",
"ru": "https://ru.wikipedia.org/wiki/%D0%9E%D1%82%D1%82%D0%B0%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q627969",
"so": [
[
"instagram",
"https://www.instagram.com/uottawa/"
],
[
"x",
"https://x.com/uottawa"
],
[
"youtube",
"https://www.youtube.com/channel/UCDRTnOKIuJ12hlJ8x44KyVw"
],
[
"linkedin",
"https://www.linkedin.com/company/uottawa/"
],
[
"facebook",
"https://www.facebook.com/uottawa"
],
[
"reddit",
"https://www.reddit.com/r/geegees/"
]
],
"ph": {
"by": "RobCA",
"lic": "Public domain",
"src": "https://commons.wikimedia.org/wiki/File:UOttawa-Tabaret_Hall-2008-05-05.jpg"
}
},
"tubingen": {
"w": "https://uni-tuebingen.de/",
"f": 1477,
"s": 28238,
"c": [
48.525,
9.05889
],
"d": {
"ru": "университет в Тюбингене, Германия",
"en": "public research university in Tübingen, Germany"
},
"ru": "Тюбингенский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_T%C3%BCbingen",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D1%8E%D0%B1%D0%B8%D0%BD%D0%B3%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q153978",
"so": [
[
"instagram",
"https://www.instagram.com/universitaet.tuebingen/"
],
[
"x",
"https://x.com/uni_tue"
],
[
"youtube",
"https://www.youtube.com/channel/UCfqmh9cUkSo--IVhnO7Lo2A"
],
[
"facebook",
"https://www.facebook.com/unituebingen"
]
],
"ph": {
"by": "Dktue",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Alte-aula-tuebingen-2018.jpg"
}
},
"griffith": {
"w": "http://www.griffith.edu.au/",
"f": 1971,
"st": 4050,
"c": [
-27.5526,
153.0539
],
"d": {
"ru": null,
"en": "public university in south east Queensland, Australia"
},
"wk": {
"en": "https://en.wikipedia.org/wiki/Griffith_University",
"ru": null
},
"q": "Q1202292",
"so": [
[
"instagram",
"https://www.instagram.com/griffithuniversity/"
],
[
"x",
"https://x.com/Griffith_Uni"
],
[
"facebook",
"https://www.facebook.com/griffithuniversity"
],
[
"reddit",
"https://www.reddit.com/r/griffithuni/"
]
],
"ph": {
"by": "www.brisbaneishome.com",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:Griffith_University.jpg"
}
},
"strathclyde": {
"w": "https://www.strath.ac.uk/",
"f": 1796,
"s": 25105,
"st": 3200,
"c": [
55.8617,
-4.2416
],
"d": {
"ru": "университет в Глазго, Шотландия, Великобритания",
"en": "university in Glasgow, Scotland, UK"
},
"ru": "Университет Стратклайда",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Strathclyde",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%A1%D1%82%D1%80%D0%B0%D1%82%D0%BA%D0%BB%D0%B0%D0%B9%D0%B4%D0%B0"
},
"q": "Q1859178",
"so": [
[
"instagram",
"https://www.instagram.com/unistrathclyde/"
],
[
"x",
"https://x.com/UniStrathclyde"
],
[
"linkedin",
"https://www.linkedin.com/company/university-of-strathclyde/"
],
[
"facebook",
"https://www.facebook.com/universityofstrathclyde"
],
[
"reddit",
"https://www.reddit.com/r/strathclyde/"
]
],
"ph": {
"by": "Flickr User StrathclydeGuy",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:University_of_Strathclyde_Campus.jpg"
}
},
"los-andes": {
"w": "https://uniandes.edu.co/",
"f": 1948,
"c": [
4.6012,
-74.0657
],
"d": {
"ru": "частный университет в Боготе, Колумбия",
"en": "private university in Colombia"
},
"ru": "Андский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_the_Andes_%28Colombia%29",
"ru": null
},
"q": "Q1569421",
"so": [
[
"instagram",
"https://www.instagram.com/uniandes/"
],
[
"x",
"https://x.com/Uniandes"
]
],
"ph": {
"by": "JS Rolón",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Uniandes_Campus.jpg"
}
},
"lausanne": {
"w": "https://www.unil.ch/",
"f": 1537,
"s": 16908,
"c": [
46.5225,
6.57944
],
"m": "Le savoir vivant",
"d": {
"ru": null,
"en": "university located in Lausanne, Switzerland"
},
"ru": "Лозаннский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Lausanne",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B7%D0%B0%D0%BD%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q658975",
"so": [
[
"instagram",
"https://www.instagram.com/unilch/"
],
[
"x",
"https://x.com/unil"
],
[
"facebook",
"https://www.facebook.com/unil.ch"
]
],
"ph": {
"by": "Rama",
"lic": "CC BY-SA 2.0 fr",
"src": "https://commons.wikimedia.org/wiki/File:UNIL-p1010656.jpg"
}
},
"ens-lyon": {
"w": "https://www.ens-lyon.fr/",
"f": 2010,
"s": 2297,
"c": [
45.72973,
4.82688
],
"d": {
"ru": null,
"en": "higher education institution in Lyon, France"
},
"ru": "Высшая нормальная школа Лиона",
"wk": {
"en": "https://en.wikipedia.org/wiki/%C3%89cole_normale_sup%C3%A9rieure_de_Lyon",
"ru": "https://ru.wikipedia.org/wiki/%D0%92%D1%8B%D1%81%D1%88%D0%B0%D1%8F_%D0%BD%D0%BE%D1%80%D0%BC%D0%B0%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F_%D1%88%D0%BA%D0%BE%D0%BB%D0%B0_%D0%9B%D0%B8%D0%BE%D0%BD%D0%B0"
},
"q": "Q10159",
"so": [
[
"x",
"https://x.com/ENSdeLyon"
],
[
"facebook",
"https://www.facebook.com/ENSdeLyon"
]
],
"ph": {
"by": "SashiRolls",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:ENS_Lyon.jpg"
}
},
"tianjin": {
"w": "http://www.tju.edu.cn",
"f": 1895,
"st": 4895,
"c": [
39.10694,
117.16917
],
"d": {
"ru": null,
"en": "university in Tianjin, China"
},
"ru": "Тяньцзиньский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Tianjin_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A2%D1%8F%D0%BD%D1%8C%D1%86%D0%B7%D0%B8%D0%BD%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q2031560",
"ph": {
"by": "Flsxx",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:TJU_Gate.JPG"
}
},
"beijing-normal": {
"w": "http://www.bnu.edu.cn/",
"f": 1902,
"c": [
39.95722,
116.3625
],
"d": {
"ru": null,
"en": "public research university in Beijing, China"
},
"ru": "Пекинский педагогический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Beijing_Normal_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%9F%D0%B5%D0%BA%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%B5%D0%B4%D0%B0%D0%B3%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1604022",
"so": [
[
"instagram",
"https://www.instagram.com/bnu_1902/"
],
[
"x",
"https://x.com/BNU_1902"
],
[
"linkedin",
"https://www.linkedin.com/company/beijingnormaluniversity/"
],
[
"facebook",
"https://www.facebook.com/beijingnormaluniversity1902"
]
],
"ph": {
"by": "Flsxx",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:BNU_Gate.jpg"
}
},
"lisboa": {
"w": "https://www.ulisboa.pt/",
"f": 1290,
"s": 50009,
"c": [
38.7525,
-9.15889
],
"d": {
"ru": null,
"en": "public research university in Lisbon, Portugal"
},
"ru": "Лиссабонский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Lisbon",
"ru": "https://ru.wikipedia.org/wiki/%D0%9B%D0%B8%D1%81%D1%81%D0%B0%D0%B1%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1122926",
"so": [
[
"instagram",
"https://www.instagram.com/ulisboa/"
],
[
"x",
"https://x.com/ulisboa_"
],
[
"youtube",
"https://www.youtube.com/channel/UCOkPDtY26xYAy00qLY7TxBQ"
],
[
"facebook",
"https://www.facebook.com/UniversidadedeLisboa"
]
],
"ph": {
"by": "Manuelvbotelho",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Reitoria_Pardal_Monteiro_4330.jpg"
}
},
"central-european": {
"w": "https://www.ceu.edu",
"f": 1991,
"s": 1500,
"st": 392,
"c": [
48.17397,
16.3885
],
"d": {
"ru": "университет в Венгрии",
"en": "University in Vienna and Budapest"
},
"ru": "Центрально-Европейский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Central_European_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D0%BE-%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q757391",
"so": [
[
"instagram",
"https://www.instagram.com/ceuhungary/"
],
[
"x",
"https://x.com/ceuhungary"
],
[
"facebook",
"https://www.facebook.com/ceuhungary"
]
]
},
"qut": {
"w": "https://www.qut.edu.au/",
"f": 1908,
"st": 4816,
"c": [
-27.47694,
153.02806
],
"d": {
"ru": null,
"en": "public research university in Brisbane, Queensland, Australia"
},
"ru": "Квинслендский технологический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Queensland_University_of_Technology",
"ru": "https://ru.wikipedia.org/wiki/%D0%9A%D0%B2%D0%B8%D0%BD%D1%81%D0%BB%D0%B5%D0%BD%D0%B4%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q1144750",
"so": [
[
"instagram",
"https://www.instagram.com/qutrealworld/"
],
[
"x",
"https://x.com/qut"
],
[
"facebook",
"https://www.facebook.com/QUTBrisbane"
],
[
"reddit",
"https://www.reddit.com/r/QUTreddit/"
]
],
"ph": {
"by": "Silje Ljosland Bakke - Silje at Norwegian Wikipedia",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:QUT_KG_CtoA.jpg"
}
},
"la-trobe": {
"w": "https://www.latrobe.edu.au",
"f": 1967,
"s": 7000,
"c": [
-37.72179,
145.04791
],
"d": {
"ru": null,
"en": "university in Victoria, Australia"
},
"ru": "Университет Ла Троба",
"wk": {
"en": "https://en.wikipedia.org/wiki/La_Trobe_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9B%D0%B0_%D0%A2%D1%80%D0%BE%D0%B1%D0%B0"
},
"q": "Q1478723",
"so": [
[
"instagram",
"https://www.instagram.com/latrobeuni/"
],
[
"x",
"https://x.com/latrobe"
],
[
"facebook",
"https://www.facebook.com/latrobe"
],
[
"reddit",
"https://www.reddit.com/r/LaTrobe/"
]
],
"ph": {
"by": "Phil Lees",
"lic": "CC BY-SA 2.0",
"src": "https://commons.wikimedia.org/wiki/File:La_Trobe_University.jpg"
}
},
"victoria-wellington": {
"w": "https://www.victoria.ac.nz/",
"f": 1897,
"st": 4908,
"c": [
-41.28889,
174.76833
],
"m": "Sapientia magis auro desideranda",
"d": {
"ru": null,
"en": "public university in New Zealand"
},
"ru": "Университет королевы Виктории",
"wk": {
"en": "https://en.wikipedia.org/wiki/Victoria_University_of_Wellington",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%92%D0%B8%D0%BA%D1%82%D0%BE%D1%80%D0%B8%D0%B8_%D0%B2_%D0%92%D0%B5%D0%BB%D0%BB%D0%B8%D0%BD%D0%B3%D1%82%D0%BE%D0%BD%D0%B5"
},
"q": "Q1150437",
"so": [
[
"instagram",
"https://www.instagram.com/vicuniwgtn/"
],
[
"x",
"https://x.com/VicUniWgtn"
],
[
"facebook",
"https://www.facebook.com/victoriauniversityofwellington"
]
],
"ph": {
"by": "Phillip Capper",
"lic": "CC BY 2.0",
"src": "https://commons.wikimedia.org/wiki/File:VUW-Kelburn.jpg"
}
},
"beijing": {
"w": "http://www.bit.edu.cn/",
"f": 1940,
"c": [
39.95778,
116.30833
],
"d": {
"ru": "высшее учебное заведение в Пекине, КНР",
"en": "university"
},
"ru": "Пекинский технологический институт",
"wk": {
"en": "https://en.wikipedia.org/wiki/Beijing_Institute_of_Technology",
"ru": null
},
"q": "Q23101",
"ph": {
"by": "N509FZ",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Main_gate_of_Beijing_Institute_of_Technology_main_campus_(20210523072112).jpg"
}
},
"newcastle-au": {
"w": "http://www.newcastle.edu.au/",
"f": 1965,
"st": 3203,
"c": [
-32.89278,
151.70444
],
"d": {
"ru": "университет в Новом Южном Уэльсе, Австралия",
"en": "university in New South Wales, Australia"
},
"ru": "Ньюкаслский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Newcastle_%28Australia%29",
"ru": null
},
"q": "Q531285",
"so": [
[
"instagram",
"https://www.instagram.com/uni_newcastle/"
],
[
"x",
"https://x.com/Uni_Newcastle"
],
[
"youtube",
"https://www.youtube.com/channel/UCZylUy9cnB6GWicod4vskwQ"
],
[
"facebook",
"https://www.facebook.com/TheUniversityofNewcastleAustralia"
]
],
"ph": {
"by": "관인생략",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:UoN_Math_Building.JPG"
}
},
"freiburg": {
"w": "https://uni-freiburg.de/",
"f": 1457,
"s": 23938,
"c": [
47.99417,
7.84694
],
"m": "Die Wahrheit wird euch frei machen.",
"d": {
"ru": "университет во Фрайбурге, Германия",
"en": "university in Freiburg im Breisgau, Germany"
},
"ru": "Фрайбургский университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Freiburg",
"ru": "https://ru.wikipedia.org/wiki/%D0%A4%D1%80%D0%B0%D0%B9%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q153987",
"so": [
[
"instagram",
"https://www.instagram.com/unifreiburg/"
],
[
"x",
"https://x.com/UniFreiburg"
],
[
"facebook",
"https://www.facebook.com/unifreiburg"
]
],
"ph": {
"by": "AlterVista",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Universit%C3%A4t_Freiburg_Epitaph.jpg"
}
},
"paris-1-pantheon-sorbonne": {
"w": "https://www.pantheonsorbonne.fr",
"f": 1971,
"s": 42700,
"c": [
48.84833,
2.34306
],
"d": {
"ru": null,
"en": "French university located at the heart of the Latin Quarter, in Paris"
},
"ru": "Университет Париж 1 Пантеон-Сорбонна",
"wk": {
"en": "https://en.wikipedia.org/wiki/Paris_1_Panth%C3%A9on-Sorbonne_University",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9F%D0%B0%D1%80%D0%B8%D0%B6_1_%D0%9F%D0%B0%D0%BD%D1%82%D0%B5%D0%BE%D0%BD-%D0%A1%D0%BE%D1%80%D0%B1%D0%BE%D0%BD%D0%BD%D0%B0"
},
"q": "Q999763",
"so": [
[
"x",
"https://x.com/SorbonneParis1"
],
[
"youtube",
"https://www.youtube.com/channel/UCmZk9OSmQ_5aw9iYh6xSzoA"
],
[
"facebook",
"https://www.facebook.com/UnivParis1PantheonSorbonne"
]
],
"ph": {
"by": "Moonik",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:Chapelle_Sainte-Ursule_de_la_Sorbonne,_Paris_001.jpg"
}
},
"surrey": {
"w": "https://www.surrey.ac.uk/",
"f": 1966,
"s": 15705,
"st": 2338,
"c": [
51.24306,
-0.58944
],
"d": {
"ru": null,
"en": "public research university located within the county town of Guildford, Surrey"
},
"ru": "Университет Суррея",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Surrey",
"ru": "https://ru.wikipedia.org/wiki/%D0%A1%D1%83%D1%80%D1%80%D0%B5%D0%B9%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q546976",
"so": [
[
"x",
"https://x.com/UniOfSurrey"
]
],
"ph": {
"by": "Mark Boyce",
"lic": "CC BY-SA 3.0",
"src": "https://commons.wikimedia.org/wiki/File:UniSSoM.jpg"
}
},
"libre-bruxelles": {
"w": "https://www.ulb.be/",
"f": 1969,
"s": 31606,
"st": 5000,
"c": [
50.81167,
4.38111
],
"m": "Scientia Vincere Tenebras",
"d": {
"ru": "светский университет основанный в Брюсселе в 1834 году; в 1970 году разделился на два отдельных университета",
"en": "French-speaking university in Brussels, Belgium (since 1970)"
},
"ru": "Брюссельский свободный университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Universit%C3%A9_libre_de_Bruxelles",
"ru": "https://ru.wikipedia.org/wiki/%D0%91%D1%80%D1%8E%D1%81%D1%81%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%BD%D1%8B%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q574606",
"so": [
[
"x",
"https://x.com/ulbruxelles"
],
[
"youtube",
"https://www.youtube.com/channel/UC3leA5MlC1SgQAbQj47fOvw"
]
],
"ph": {
"by": "Roby",
"lic": "CC BY-SA 2.0 be",
"src": "https://commons.wikimedia.org/wiki/File:ULB_20050712.jpg"
}
},
"calgary": {
"w": "https://www.ucalgary.ca/",
"f": 1966,
"s": 33000,
"st": 15690,
"c": [
51.0775,
-114.13306
],
"d": {
"ru": "государственный исследовательский университет, расположенный в Калгари, Альберта",
"en": "public research university located in Calgary, Alberta"
},
"ru": "Университет Калгари",
"wk": {
"en": "https://en.wikipedia.org/wiki/University_of_Calgary",
"ru": "https://ru.wikipedia.org/wiki/%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%9A%D0%B0%D0%BB%D0%B3%D0%B0%D1%80%D0%B8"
},
"q": "Q1067471",
"so": [
[
"instagram",
"https://www.instagram.com/myucalgary/"
],
[
"x",
"https://x.com/UCalgary"
],
[
"linkedin",
"https://www.linkedin.com/company/ucalgary/"
],
[
"facebook",
"https://www.facebook.com/universityofcalgary"
],
[
"reddit",
"https://www.reddit.com/r/UCalgary/"
]
],
"ph": {
"by": "Jgcab",
"lic": "CC BY-SA 4.0",
"src": "https://commons.wikimedia.org/wiki/File:Taylor-Institute-east-exterior-schulich.jpg"
}
},
"technische-darmstadt": {
"w": "https://www.tu-darmstadt.de/",
"f": 1877,
"s": 24969,
"st": 5173,
"c": [
49.875,
8.65639
],
"d": {
"ru": null,
"en": "German university (1877-)"
},
"ru": "Дармштадтский технический университет",
"wk": {
"en": "https://en.wikipedia.org/wiki/Technische_Universit%C3%A4t_Darmstadt",
"ru": "https://ru.wikipedia.org/wiki/%D0%94%D0%B0%D1%80%D0%BC%D1%88%D1%82%D0%B0%D0%B4%D1%82%D1%81%D0%BA%D0%B8%D0%B9_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D1%83%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82"
},
"q": "Q310695",
"so": [
[
"x",
"https://x.com/TUDarmstadt"
]
],
"ph": {
"by": "Grffine",
"lic": "CC0",
"src": "https://commons.wikimedia.org/wiki/File:Karo5_Eingangsgebaeude_Verwaltungsgebaeude_TU_Darmstadt.jpg"
}
}
};
