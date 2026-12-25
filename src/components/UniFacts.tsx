"use client";

import { intlTag, tx, uzOn, type Txt } from "@/lib/lang";
import { useApp } from "@/lib/store";
import { countryName } from "@/components/ui";
import { universityById } from "@/data/universities";
import { UNI_EXTRA } from "@/data/uniExtra";
import { ExternalLink } from "lucide-react";

type L = Txt;
type Portal = { title: L; url: string };

/** Official application platforms and government scholarship / study portals by country. */
const PORTALS: Record<string, Portal[]> = {
  US: [
    { title: { ru: "Common App: общая заявка", en: "Common App", uz: "Common App: umumiy ariza" }, url: "https://www.commonapp.org" },
    { title: { ru: "BigFuture: профили вузов и цены", en: "BigFuture: college profiles and costs", uz: "BigFuture: universitet profillari va narxlar" }, url: "https://bigfuture.collegeboard.org" },
    { title: { ru: "EducationUSA: бесплатные консультации", en: "EducationUSA advising", uz: "EducationUSA: bepul maslahatlar" }, url: "https://educationusa.state.gov" },
  ],
  UK: [
    { title: { ru: "UCAS: подача заявки", en: "UCAS application", uz: "UCAS: ariza topshirish" }, url: "https://www.ucas.com" },
    { title: { ru: "Study UK (British Council)", en: "Study UK (British Council)" }, url: "https://study-uk.britishcouncil.org" },
  ],
  CA: [
    { title: { ru: "OUAC: заявка в вузы Онтарио", en: "OUAC (Ontario applications)", uz: "OUAC: Ontario universitetlariga ariza" }, url: "https://www.ouac.on.ca" },
    { title: { ru: "EduCanada: учёба в Канаде", en: "EduCanada", uz: "EduCanada: Kanadada oʻqish" }, url: "https://www.educanada.ca" },
  ],
  AU: [{ title: { ru: "Study Australia (гос. портал)", en: "Study Australia", uz: "Study Australia (davlat portali)" }, url: "https://www.studyaustralia.gov.au" }],
  NZ: [{ title: { ru: "Study with New Zealand", en: "Study with New Zealand" }, url: "https://www.studywithnewzealand.govt.nz" }],
  DE: [
    { title: { ru: "uni-assist: проверка документов", en: "uni-assist", uz: "uni-assist: hujjatlarni tekshirish" }, url: "https://www.uni-assist.de" },
    { title: { ru: "DAAD: стипендии и поиск программ", en: "DAAD: scholarships and programmes", uz: "DAAD: stipendiyalar va dasturlar" }, url: "https://www.daad.de/en/" },
  ],
  FR: [{ title: { ru: "Campus France", en: "Campus France" }, url: "https://www.campusfrance.org" }],
  NL: [
    { title: { ru: "Studielink: подача заявки", en: "Studielink", uz: "Studielink: ariza topshirish" }, url: "https://www.studielink.nl" },
    { title: { ru: "Study in NL", en: "Study in NL" }, url: "https://www.studyinnl.org" },
  ],
  SE: [{ title: { ru: "University Admissions: подача заявки", en: "University Admissions Sweden", uz: "University Admissions: ariza topshirish" }, url: "https://www.universityadmissions.se" }],
  DK: [{ title: { ru: "Optagelse.dk: подача заявки", en: "Optagelse.dk", uz: "Optagelse.dk: ariza topshirish" }, url: "https://optagelse.dk" }],
  FI: [{ title: { ru: "Studyinfo: подача заявки", en: "Studyinfo", uz: "Studyinfo: ariza topshirish" }, url: "https://studyinfo.fi" }],
  NO: [{ title: { ru: "Samordna opptak", en: "Samordna opptak" }, url: "https://www.samordnaopptak.no" }],
  IE: [{ title: { ru: "CAO: подача заявки", en: "CAO applications", uz: "CAO: ariza topshirish" }, url: "https://www.cao.ie" }],
  IT: [{ title: { ru: "Universitaly: предзаявка", en: "Universitaly", uz: "Universitaly: dastlabki ariza" }, url: "https://www.universitaly.it" }],
  CH: [{ title: { ru: "swissuniversities: поступление", en: "swissuniversities admission", uz: "swissuniversities: qabul" }, url: "https://www.swissuniversities.ch" }],
  JP: [{ title: { ru: "Study in Japan (JASSO) и стипендия MEXT", en: "Study in Japan (JASSO) and MEXT", uz: "Study in Japan (JASSO) va MEXT stipendiyasi" }, url: "https://www.studyinjapan.go.jp/en/" }],
  KR: [{ title: { ru: "Study in Korea и стипендия GKS", en: "Study in Korea and GKS", uz: "Study in Korea va GKS stipendiyasi" }, url: "https://www.studyinkorea.go.kr" }],
  CN: [{ title: { ru: "Campus China: стипендия CSC", en: "Campus China: CSC scholarship", uz: "Campus China: CSC stipendiyasi" }, url: "https://www.campuschina.org" }],
  TW: [{ title: { ru: "Study in Taiwan", en: "Study in Taiwan" }, url: "https://www.studyintaiwan.org" }],
  MY: [{ title: { ru: "EducationMalaysia (EMGS)", en: "EducationMalaysia (EMGS)" }, url: "https://educationmalaysia.gov.my" }],
};

const SOCIAL_NAME: Record<string, string> = {
  instagram: "Instagram", x: "X (Twitter)", youtube: "YouTube", linkedin: "LinkedIn", facebook: "Facebook", tiktok: "TikTok", reddit: "Reddit", telegram: "Telegram",
};

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];

type UniLink = { label: string; url: string; group: "main" | "social" | "more" };

function Group({ title, items }: { title: string; items: UniLink[] }) {
  return items.length ? (
    <div>
      <p className="text-xs font-bold uppercase text-muted">{title}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-2 text-sm font-semibold transition sm:py-1.5 hover:border-pink hover:text-pink">
              {l.label} <ExternalLink size={13} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
}

/** Facts, verified links and country portals for one university. Data: Wikidata (CC0). */
export function UniFacts({ id, name }: { id: string; name: string }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const x = UNI_EXTRA[id];
  const u = universityById(id);
  if (!x || !u) return null;
  const nf = new Intl.NumberFormat(intlTag(locale));
  const kind = /private/i.test(x.d?.en ?? "") ? "Xususiy" : /public|state|national/i.test(x.d?.en ?? "") ? "Davlat" : "";
  // Wikidata has no Uzbek descriptions, so the Uzbek line is composed from the type and the country.
  const desc = locale === "uz" ? `${countryName(u.country, locale)}: ${kind ? `${kind.toLowerCase()} ` : ""}universitet` : (ru ? x.d?.ru : x.d?.en) ?? x.d?.en;

  const facts: [string, string][] = [
    ...(x.f ? [[ru ? "Основан" : uzOn() ? "Tashkil topgan" : "Founded", String(x.f)] as [string, string]] : []),
    ...(x.s ? [[ru ? "Студентов" : uzOn() ? "Talabalar" : "Students", nf.format(x.s)] as [string, string]] : []),
    ...(x.st ? [[ru ? "Преподавателей" : uzOn() ? "Oʻqituvchilar" : "Academic staff", nf.format(x.st)] as [string, string]] : []),
    [ru ? "Рейтинг QS 2027" : uzOn() ? "QS 2027 reytingi" : "QS 2027 rank", `#${u.qsRank}`],
  ];

  const site = x.w;
  const links: UniLink[] = [];
  if (site) {
    links.push({ label: ru ? `Официальный сайт · ${host(site)}` : uzOn() ? `Rasmiy sayt · ${host(site)}` : `Official site · ${host(site)}`, url: site, group: "main" });
    links.push({
      label: ru ? "Страница приёма для иностранцев (поиск по сайту вуза)" : uzOn() ? "Xalqaro qabul sahifasi (universitet saytida qidirish)" : "International admissions page (search the university site)",
      url: `https://www.google.com/search?q=${encodeURIComponent(`site:${host(site)} undergraduate admissions international`)}`,
      group: "main",
    });
    links.push({
      label: ru ? "Стипендии и финансовая помощь (поиск по сайту вуза)" : uzOn() ? "Grantlar va moliyaviy yordam (universitet saytida qidirish)" : "Scholarships and financial aid (search the university site)",
      url: `https://www.google.com/search?q=${encodeURIComponent(`site:${host(site)} scholarships international undergraduate`)}`,
      group: "main",
    });
  }
  for (const [k, url] of x.so ?? []) links.push({ label: SOCIAL_NAME[k] ?? k, url, group: "social" });
  if (x.wk?.ru && ru) links.push({ label: "Википедия", url: x.wk.ru, group: "more" });
  if (x.wk?.en) links.push({ label: ru ? "Wikipedia (англ.)" : uzOn() ? "Vikipediya" : "Wikipedia", url: x.wk.en, group: "more" });
  if (x.c) links.push({ label: ru ? "Кампус на карте" : uzOn() ? "Kampus xaritada" : "Campus on the map", url: `https://www.google.com/maps/search/?api=1&query=${x.c[0]},${x.c[1]}`, group: "more" });
  links.push({
    label: ru ? "Отзывы студентов на YouTube" : uzOn() ? "YouTubeda talabalar vloglari" : "Student vlogs on YouTube",
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} student life vlog`)}`,
    group: "more",
  });

  const portals = PORTALS[u.country] ?? [];

  return (
    <>
      <h2 className="mt-8 font-display text-xl font-bold sm:mt-10">{ru ? "О вузе" : uzOn() ? "Universitet haqida" : "About"}</h2>
      <div className="card mt-4 p-4 sm:p-5">
        {x.ru && ru && x.ru !== name && <p className="text-sm font-semibold text-muted">{x.ru}</p>}
        {desc && <p className="mt-1 first-letter:uppercase">{desc}</p>}
        {x.m && <p className="mt-2 text-sm italic text-muted">{ru ? "Девиз" : uzOn() ? "Shior" : "Motto"}: «{x.m}»</p>}
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-soft p-3">
              <dt className="text-xs font-bold uppercase text-muted">{k}</dt>
              <dd className="mt-1 font-display text-xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <h2 className="mt-8 font-display text-xl font-bold sm:mt-10">{ru ? "Полезные ссылки" : uzOn() ? "Foydali havolalar" : "Useful links"}</h2>
      <div className="card mt-4 flex flex-col gap-5 p-4 sm:p-5">
        <Group title={ru ? "Вуз" : uzOn() ? "Universitet" : "University"} items={links.filter((l) => l.group === "main")} />
        <Group title={ru ? "Соцсети вуза" : uzOn() ? "Ijtimoiy tarmoqlar" : "Social media"} items={links.filter((l) => l.group === "social")} />
        {portals.length > 0 && (
          <Group title={ru ? "Подача и стипендии в этой стране" : uzOn() ? "Bu mamlakatda hujjat topshirish va grantlar" : "Applying and scholarships in this country"} items={portals.map((p) => ({ label: tx(p.title, locale), url: p.url, group: "main" as const }))} />
        )}
        <Group title={ru ? "Ещё" : uzOn() ? "Yana" : "More"} items={links.filter((l) => l.group === "more")} />
        <p className="text-xs text-muted">{ru ? "Сайт, соцсети и факты взяты из Wikidata. Сроки и требования всегда сверяй на официальном сайте." : uzOn() ? "Sayt, ijtimoiy tarmoqlar va faktlar Wikidatadan olingan. Muddat va talablarni har doim rasmiy saytdan tekshir." : "Website, social accounts and facts come from Wikidata. Always confirm deadlines and requirements on the official site."}</p>
      </div>
    </>
  );
}
