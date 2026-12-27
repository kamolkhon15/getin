"use client";

import { fmtDateL, tx, uzOn } from "@/lib/lang";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, BookmarkCheck, CalendarDays, ExternalLink, Globe2, Loader2, MapPin, Radio, Search, Send, Sparkles } from "lucide-react";
import { useApp, today } from "@/lib/store";
import { usePlan } from "@/lib/usePlan";
import { useAI, aiErrorText } from "@/lib/ai";
import { examPlans } from "@/lib/plan/exams";
import { studentFields } from "@/lib/niche";
import { homeName } from "@/lib/countries";
import { majorNames } from "@/lib/fields";
import { CITIES, EVENTS, KIND_LABEL, citiesFor, evTitle, daysUntil, eventCity, eventFit, eventOpen, type EventKind, type Opportunity } from "@/data/events";
import { Page, PageHead } from "@/components/kit";
import { useFeed, isFeedEvent } from "@/lib/feed/useFeed";
import type { FeedEvent } from "@/lib/feed/parse";

type Found = { title: string; date: string; where: string; what: string; url: string };

export default function EventsPage() {
  const { locale, profile, ready, extra, updateExtra } = useApp();
  const plan = usePlan();
  const ai = useAI();
  const ru = locale === "ru";
  const [kind, setKind] = useState<EventKind | "all" | "saved" | "fresh">("all");
  const feed = useFeed();
  const [found, setFound] = useState<Found[] | null>(null);
  const [sources, setSources] = useState<{ url: string; title: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const home = profile?.country;
  const city = eventCity(extra.city, home);
  const date = ready ? today() : "2000-01-01";

  const fields = useMemo(() => studentFields(profile, extra.niche), [extra.niche, profile]);
  const exams = useMemo(() => (profile && ready ? examPlans(profile, plan.unis, extra, date) : []), [profile, plan.unis, extra, date, ready]);
  const needsSat = exams.some((e) => e.test === "SAT");
  const needsIelts = exams.some((e) => e.test === "IELTS") || (!!profile && !profile.nativeEnglish && !profile.tests.some((t) => t.type === "IELTS" && (t.score ?? 0) >= 7));

  const list = useMemo(() => {
    // Curated list + fresh posts from Telegram and the web + feed events the student saved earlier (they may have left the feed).
    const pool = new Map<string, Opportunity | FeedEvent>();
    for (const e of [...EVENTS, ...(extra.savedFeed ?? []), ...feed.events]) pool.set(e.id, e);
    return [...pool.values()].filter((e) => eventOpen(e, city, home))
      .filter((e) => !e.date || daysUntil(e.date, date) >= -1)
      .filter((e) => (kind === "all" ? true : kind === "saved" ? extra.savedEvents?.includes(e.id) : kind === "fresh" ? isFeedEvent(e) : e.kind === kind))
      .map((e) => ({ e, fit: eventFit(e, fields, needsSat, needsIelts), d: e.date ? daysUntil(e.date, date) : 9999 }))
      .sort((a, b) => (b.fit >= 3 ? 1 : 0) - (a.fit >= 3 ? 1 : 0) || a.d - b.d);
  }, [city, home, kind, fields, needsSat, needsIelts, extra.savedEvents, extra.savedFeed, feed.events, date]);

  const PER = 12;
  const [limit, setLimit] = useState(PER);

  const setCity = (c: string) => updateExtra((e) => ({ ...e, city: c }));
  const toggleSave = (ev: Opportunity) => updateExtra((e) => {
    const on = e.savedEvents?.includes(ev.id);
    // A feed event is copied into the profile: the channel post can scroll away, the bookmark must not.
    const savedFeed = isFeedEvent(ev) ? (on ? (e.savedFeed ?? []).filter((x) => x.id !== ev.id) : [...(e.savedFeed ?? []).filter((x) => x.id !== ev.id), ev]) : e.savedFeed;
    return { ...e, savedEvents: on ? (e.savedEvents ?? []).filter((x) => x !== ev.id) : [...(e.savedEvents ?? []), ev.id], savedFeed };
  });
  const cityName = (() => { const c = CITIES.find((c) => c.id === city); return c ? tx(c, locale) : city; })();
  const kinds = [...new Set([...EVENTS, ...feed.events].map((e) => e.kind))];
  const fresh = feed.events.filter((e) => eventOpen(e, city, home) && (!e.date || daysUntil(e.date, date) >= -1));
  const tgCount = fresh.filter((e) => e.via === "tg").length;

  const searchLive = async () => {
    if (!ai.sample) return;
    setBusy(true);
    setErr(null);
    try {
      const interests = [majorNames(profile, "en"), ...fields].filter(Boolean).join(", ") || "any";
      const r = await ai.sample(
        `Find 6 upcoming opportunities for high-school students (age 14-18) in ${[city === "other" ? "" : CITIES.find((c) => c.id === city)?.en ?? city, home ? homeName(home, "en") : "Uzbekistan"].filter(Boolean).join(", ")} or online, happening after ${date}: olympiads, hackathons, volunteering, Model UN, TEDx, summer programs, competitions, grants. Prefer ones related to: ${interests}. Only include real events you found in search results with a source link; skip anything you are unsure about.
Reply in ${ru ? "Russian" : uzOn() ? "Uzbek (Latin script)" : "English"} with ONLY a JSON array: [{"title": string, "date": string (exact or month), "where": string, "what": string (one sentence, what the student gets), "url": string (https source)}]`,
        { webSearch: true, cache: { gcTime: 3600000 } },
      );
      const m = r.text.match(/\[[\s\S]*\]/);
      const arr = m ? (JSON.parse(m[0]) as Found[]) : [];
      setFound(arr.filter((x) => x && x.title && typeof x.url === "string" && x.url.startsWith("https://")).slice(0, 8));
      setSources((r.sources ?? []).filter((s) => s.url?.startsWith("https://")).slice(0, 6));
    } catch (e) {
      const code = ai.fail(e);
      setErr(aiErrorText(code, ru) || null);
      setFound([]);
    }
    setBusy(false);
  };

  return (
    <Page wide>
      <PageHead
        title={ru ? <>Рядом с тобой</> : uzOn() ? <>Yaqin atrofda</> : <>Near you</>}
        lead={ru ? "Олимпиады, хакатоны, волонтёрство, MUN и экзамены в твоём городе. Сверху то, что подходит к твоему направлению и нише." : uzOn() ? "Shahringdagi olimpiadalar, xakatonlar, volontyorlik, MUN va imtihonlar. Yoʻnalishing va nishangga mosi birinchi turadi." : "Olympiads, hackathons, volunteering, MUN and exams in your city. What fits your field and niche comes first."}
      >
        <label className="chip relative w-full cursor-pointer sm:w-auto sm:pr-3">
          <MapPin size={15} className="text-pink" />
          <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full cursor-pointer appearance-none bg-transparent py-1 font-bold outline-none sm:w-auto sm:py-0" aria-label={ru ? "Город" : uzOn() ? "Shahar" : "City"}>
            {citiesFor(home).map((c) => <option key={c.id} value={c.id} className="bg-paper">{tx(c, locale)}{c.ready ? "" : ru ? " (скоро)" : uzOn() ? " (tez orada)" : " (soon)"}</option>)}
          </select>
        </label>
      </PageHead>

      <div className={`relative mt-4 overflow-hidden rounded-[22px] ${CITIES.find((c) => c.id === city)?.ready && !ai.search ? "max-sm:hidden" : ""} sm:mt-6 sm:rounded-[26px] border border-line bg-card`}>
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: "radial-gradient(60% 120% at 85% 20%, rgba(253,189,223,.18), transparent 60%), radial-gradient(50% 100% at 10% 100%, rgba(184,178,255,.15), transparent 60%)" }} />
        <div className="relative flex flex-wrap items-center gap-3.5 p-4 sm:gap-6 sm:p-6">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-pink sm:h-16 sm:w-16 text-on-primary"><MapPin size={28} /></div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold sm:text-2xl">{cityName}</p>
            <p className="text-sm text-muted">{CITIES.find((c) => c.id === city)?.ready ? (ru ? `${list.length} возможностей · данные собраны из открытых источников, даты у «≈» уточняй по ссылке` : uzOn() ? `${list.length} ta imkoniyat · ochiq manbalardan; "≈" sanalarni havola orqali tekshir` : `${list.length} opportunities · from public sources; check "≈" dates via the link`) : (ru ? "Для этого города база ещё собирается. Пока показываю онлайн-возможности, а свежие события можно найти через ИИ." : uzOn() ? "Bu shahar roʻyxati hali tuzilmoqda. Hozircha onlayn imkoniyatlar koʻrsatilgan; yangilarini topish uchun AI qidiruvdan foydalan." : "This city's list is still being built. Showing online options; use AI search for fresh events.")}</p>
          </div>
          {ai.search && (
            <button onClick={() => void searchLive()} disabled={busy} className="btn-primary disabled:opacity-50 max-sm:w-full">
              {busy ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />} {ru ? "Найти свежие в интернете" : uzOn() ? "Internetdan yangilarini qidirish" : "Search the web for new ones"}
            </button>
          )}
        </div>
      </div>

      <FeedStrip feed={feed} tg={tgCount} web={fresh.length - tgCount} onShow={() => setKind("fresh")} />

      <AnimatePresence>
        {found && (
          <motion.section initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card mt-4 p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Globe2 size={18} className="text-mint" /> {ru ? "Нашёл в интернете" : uzOn() ? "Internetda topildi" : "Found on the web"}</h2>
            {err && <p className="mt-2 text-sm text-warn">{err}</p>}
            {!found.length && !err && <p className="mt-2 text-sm text-muted">{ru ? "Ничего надёжного не нашлось. Попробуй позже." : uzOn() ? "Ishonchli hech narsa topilmadi. Keyinroq urinib koʻr." : "Nothing reliable found. Try later."}</p>}
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {found.map((f) => (
                <li key={f.url + f.title} className="rounded-2xl border border-line p-4">
                  <p className="font-bold">{f.title}</p>
                  <p className="mt-1 text-xs font-semibold text-pink">{f.date} · {f.where}</p>
                  <p className="mt-2 text-sm text-muted">{f.what}</p>
                  <a href={f.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-mint hover:underline">{ru ? "Источник" : uzOn() ? "Manba" : "Source"} <ExternalLink size={12} /></a>
                </li>
              ))}
            </ul>
            {sources.length > 0 && <p className="mt-4 text-xs text-muted">{ru ? "Источники поиска: " : uzOn() ? "Qidiruv manbalari: " : "Search sources: "}{sources.map((s, i) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="hover:text-ink">{i ? ", " : ""}{s.title || new URL(s.url).hostname}</a>)}</p>}
          </motion.section>
        )}
      </AnimatePresence>

      <div className="bleed no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 sm:mt-6">
        {(["all", "fresh", "saved", ...kinds] as const).map((k) => (
          <button key={k} onClick={() => { setKind(k); setLimit(PER); }} className={`chip shrink-0 ${kind === k ? "!border-ink bg-ink text-paper" : "text-muted"}`}>
            {k === "all" ? (ru ? "Все" : uzOn() ? "Hammasi" : "All") : k === "fresh" ? <><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-pink" /></span> {ru ? "Свежее" : uzOn() ? "Yangi" : "Fresh"} {fresh.length ? `· ${fresh.length}` : ""}</> : k === "saved" ? <><Bookmark size={14} /> {ru ? "Мои" : uzOn() ? "Saqlangan" : "Saved"} {extra.savedEvents?.length ? `· ${extra.savedEvents.length}` : ""}</> : tx(KIND_LABEL[k], locale)}
          </button>
        ))}
      </div>

      <motion.div layout className="mt-4 grid gap-3 sm:mt-5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, limit).map(({ e, fit, d }) => <EventCard key={e.id} e={e} fit={fit >= 3} days={ready ? d : null} saved={!!extra.savedEvents?.includes(e.id)} onSave={() => toggleSave(e)} />)}
      </motion.div>
      {list.length > limit && (
        <div className="mt-6 flex justify-center">
          <button onClick={() => setLimit((n) => n + PER * 2)} className="btn-ghost max-sm:w-full">{ru ? `Показать ещё · осталось ${list.length - limit}` : uzOn() ? `Yana koʻrsatish · ${list.length - limit} ta qoldi` : `Show more · ${list.length - limit} left`}</button>
        </div>
      )}
      {!list.length && <p className="card mt-5 p-8 text-center text-muted">{kind === "fresh" ? (feed.loading ? (ru ? "Загружаю свежие посты…" : uzOn() ? "Yangi postlar yuklanmoqda…" : "Loading fresh posts…") : (ru ? "В каналах пока нет новых анонсов для твоего города. Загляни позже: список обновляется каждый час." : uzOn() ? "Shahring uchun hozircha yangi eʼlonlar yoʻq. Roʻyxat har soatda yangilanadi." : "No new announcements for your city yet. The list refreshes every hour.")) : kind === "saved" ? (ru ? "Сохраняй события закладкой, и они появятся здесь и в задачах." : uzOn() ? "Tadbirlarni xatchoʻpga qoʻsh, ular shu yerda va vazifalaringda chiqadi." : "Bookmark events and they'll show up here and in your tasks.") : (ru ? "Пока пусто." : uzOn() ? "Hozircha hech narsa yoʻq." : "Nothing yet.")}</p>}
    </Page>
  );
}

const KIND_COLOR: Record<EventKind, string> = {
  exam: "bg-warn", olympiad: "bg-lilac", hackathon: "bg-pink", mun: "bg-mint", talk: "bg-hot", volunteer: "bg-mint", program: "bg-lilac", competition: "bg-pink",
};

function FeedStrip({ feed, tg, web, onShow }: { feed: ReturnType<typeof useFeed>; tg: number; web: number; onShow: () => void }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const mins = feed.ageMin ?? 0;
  const ago = mins < 60 ? (ru ? `${mins} мин назад` : uzOn() ? `${mins} daqiqa oldin` : `${mins} min ago`) : mins < 1440 ? (ru ? `${Math.round(mins / 60)} ч назад` : uzOn() ? `${Math.round(mins / 60)} soat oldin` : `${Math.round(mins / 60)} h ago`) : (ru ? `${Math.round(mins / 1440)} дн. назад` : uzOn() ? `${Math.round(mins / 1440)} kun oldin` : `${Math.round(mins / 1440)} days ago`);
  const ok = feed.sources.filter((s) => s.ok);
  return (
    <div className="mt-3 flex items-center gap-3 rounded-[22px] border border-line bg-card/60 px-4 py-3.5 sm:mt-4 sm:px-5 sm:py-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-paper max-sm:hidden">{feed.loading ? <Loader2 size={18} className="animate-spin" /> : <Radio size={18} />}</span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-bold">
          {ru ? "Свежее из Telegram и сети" : uzOn() ? "Telegram va internetdagi yangiliklar" : "Fresh from Telegram and the web"}
          <span className="ml-2 text-xs font-semibold text-muted max-sm:ml-0 max-sm:block">{feed.sources.length && feed.ageMin !== null ? (ru ? `обновлено ${ago}` : uzOn() ? `yangilandi: ${ago}` : `updated ${ago}`) : ""}</span>
        </p>
        <p className="mt-0.5 text-xs text-muted">
          {ru ? `${tg} из каналов · ${web} с сайтов. ` : uzOn() ? `Kanallardan ${tg} ta · saytlardan ${web} ta. ` : `${tg} from channels · ${web} from sites. `}
          <span className="max-sm:hidden">{ok.length > 0 && (ru ? "Источники: " : uzOn() ? "Manbalar: " : "Sources: ")}
          {ok.map((s, i) => <a key={s.url} href={s.url.replace("/s/", "/")} target="_blank" rel="noreferrer" className="hover:text-ink">{i ? ", " : ""}{s.name}</a>)}</span>
        </p>
      </div>
      {tg + web > 0 && <button onClick={onShow} className="chip shrink-0 font-bold">{ru ? "Показать" : uzOn() ? "Koʻrsatish" : "Show"}</button>}
    </div>
  );
}

function EventCard({ e, fit, days, saved, onSave }: { e: Opportunity | FeedEvent; fit: boolean; days: number | null; saved: boolean; onSave: () => void }) {
  const { locale } = useApp();
  const ru = locale === "ru";
  const fe = isFeedEvent(e) ? e : null;
  const dt = e.date ? new Date(`${e.date}T12:00:00`) : null;
  const [full, setFull] = useState(false);
  const dl = e.deadline && days !== null ? daysUntil(e.deadline, today()) : null;
  return (
    <motion.article layout initial={days === null ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`card relative flex flex-col p-4 sm:p-5 ${fit ? "border-pink/40" : ""}`}>
      {fe?.image && (
        // Telegram CDN image; plain <img> because the host and size are unknown at build time.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fe.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(ev) => { ev.currentTarget.style.display = "none"; }} className="-mx-4 -mt-4 mb-4 h-36 w-[calc(100%+2rem)] sm:-mx-5 sm:-mt-5 sm:w-[calc(100%+2.5rem)] max-w-none rounded-t-[inherit] object-cover" />
      )}
      <div className="flex items-start gap-3 sm:gap-4">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-center sm:h-16 sm:w-16 leading-none ${dt ? "bg-soft" : "bg-soft/60"}`}>
          {dt ? (
            <div>
              <p className="font-display text-xl font-bold sm:text-2xl">{e.approx ? "≈" : ""}{dt.getDate()}</p>
              <p className="mt-1 text-[11px] font-bold uppercase text-muted">{fmtDateL(dt, locale, { month: "short" }).replace(".", "")}</p>
            </div>
          ) : <CalendarDays size={22} className="text-muted" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold text-on-primary ${KIND_COLOR[e.kind]}`}>{tx(KIND_LABEL[e.kind], locale)}</span>
            {fit && <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-pink"><Sparkles size={11} /> {ru ? "под тебя" : uzOn() ? "senga mos" : "for you"}</span>}
            {fe && <span className="flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[11px] font-bold text-muted max-sm:hidden">{fe.via === "tg" ? <Send size={10} /> : <Globe2 size={10} />} {fe.via === "tg" ? `@${fe.source}` : fe.source}</span>}
            {e.cost === "free" && <span className="rounded-full bg-good-soft px-2 py-0.5 text-[11px] font-bold text-good">{ru ? "бесплатно" : uzOn() ? "bepul" : "free"}</span>}
          </div>
          <h3 className={`mt-2 font-display text-[15px] font-bold leading-tight sm:text-[17px] ${fe ? "line-clamp-3" : ""}`} title={fe ? e.title : undefined}>{evTitle(e, locale)}</h3>
          <p className="mt-0.5 truncate text-xs text-muted">{fe ? (ru ? `пост от ${new Date(fe.published).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}` : uzOn() ? `post sanasi: ${fmtDateL(new Date(fe.published), "uz", { day: "numeric", month: "long" })}` : `posted ${new Date(fe.published).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`) : tx(e.org, locale)}</p>
        </div>
        <button onClick={onSave} aria-pressed={saved} aria-label={ru ? "Сохранить" : uzOn() ? "Saqlash" : "Save"} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition sm:h-9 sm:w-9 ${saved ? "border-pink bg-pink text-on-primary" : "border-line hover:border-pink"}`}>
          {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        </button>
      </div>
      <p onClick={() => setFull(!full)} className={`mt-3 flex-1 text-sm leading-relaxed text-muted sm:mt-4 ${full ? "" : "max-sm:line-clamp-2"} ${fe ? "sm:line-clamp-5" : ""}`}>{tx(e.desc, locale)}</p>
      <p className="mt-2 text-sm sm:mt-3"><b>{ru ? "Даст: " : uzOn() ? "Nima beradi: " : "Gives: "}</b>{tx(e.gives, locale)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-2 text-xs font-semibold sm:mt-4 sm:pt-3">
        {dt ? days !== null && <span className={days <= 30 ? "text-warn" : "text-muted"}>{e.approx ? (ru ? "≈ по прошлому году" : uzOn() ? "≈ oʻtgan yil boʻyicha" : "≈ based on last year") : days === 0 ? (ru ? "сегодня" : uzOn() ? "bugun" : "today") : ru ? `через ${days} дн.` : uzOn() ? `${days} kundan keyin` : `in ${days} days`}</span> : <span className="text-mint">{ru ? "круглый год" : uzOn() ? "yil boʻyi" : "all year"}</span>}
        {dl !== null && dl >= 0 && <span className={dl <= 14 ? "text-bad" : "text-muted"}>{ru ? `регистрация: ${dl} дн.` : uzOn() ? `roʻyxatdan oʻtish: ${dl} kun` : `register: ${dl} days`}</span>}
        <span className={`text-muted ${fe ? "max-sm:hidden" : ""}`}>{tx(e.ages, locale)}</span>
        {fe && fe.url !== fe.postUrl && <a href={fe.postUrl} target="_blank" rel="noreferrer" className="-my-1 ml-auto flex items-center gap-1 py-2 text-muted hover:text-ink">{ru ? "Пост" : uzOn() ? "Post" : "Post"}</a>}
        <a href={e.url} target="_blank" rel="noreferrer" className={`${fe && fe.url !== fe.postUrl ? "" : "ml-auto "}-my-1 flex items-center gap-1 py-2 text-pink hover:underline`}>{ru ? "Подробнее" : uzOn() ? "Batafsil" : "Details"} <ExternalLink size={12} /></a>
      </div>
    </motion.article>
  );
}
