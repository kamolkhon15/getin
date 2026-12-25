"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "@/lib/store";
import { universities } from "@/data/universities";
import { requirementOf, testPolicy, upcomingDeadlines } from "@/lib/engine";
import { Heart, Search, Scale } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { fmtDate } from "@/components/ui";
import type { University } from "@/lib/types";
import { countryName } from "@/components/ui";
import { UniPhoto } from "@/components/UniPhoto";
import { PhoneUniRow } from "@/components/phone/PhoneUniRow";
import { usePhone } from "@/lib/usePhone";
import { AfterBachelorNote, SubjectPlaces, UniSuggest } from "@/components/UniSuggest";
import { sortBySubjects, subjectName, subjectsOf, type SubjectId } from "@/lib/subjects";

/** "field" = all chosen fields together; `field:med` = one QS subject. */
type Sort = "rank" | "deadline" | "name" | "field" | `field:${SubjectId}`;
const short = (name: string) => name.replace(/ \(.*\)/, "");
const satOf = (u: University) => {
  const r = requirementOf(u, "standardized_test");
  const o = r?.options?.find((x) => x.test === "SAT");
  return r && r.importance !== "not_used" && o?.competitive ? `${o.competitive}+` : "—";
};
const ieltsOf = (u: University) => {
  const r = requirementOf(u, "english_test");
  const o = r?.options?.find((x) => x.test === "IELTS");
  return o?.min ? `${o.min}+` : "—";
};

export default function Universities() {
  const { t, locale, profile, toggleTarget, addTargets, compare, toggleCompare, clearCompare, ready } = useApp();
  const U = t.unis;
  const C = t.catalog;
  const L = (ru: string, en: string, uz: string) => (locale === "ru" ? ru : locale === "uz" ? uz : en);
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [sat, setSat] = useState<"any" | "required" | "not">("any");
  const [aid, setAid] = useState("all");
  const mine = useMemo(() => subjectsOf(profile), [profile]);
  const [chosenSort, setSort] = useState<Sort | null>(null);
  // Until the student picks an order, the list follows their fields of study.
  const sort: Sort = chosenSort ?? (mine.length ? "field" : "rank");
  const subjects = useMemo(() => (sort === "field" ? mine : sort.startsWith("field:") ? [sort.slice(6) as SubjectId] : []), [sort, mine]);
  const [band, setBand] = useState<"all" | "25" | "100" | "250">("all");
  const [limit, setLimit] = useState(24);
  const phone = usePhone();

  const countries = useMemo(() => {
    const n = new Map<string, number>();
    universities.forEach((u) => n.set(u.country, (n.get(u.country) ?? 0) + 1));
    return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  }, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = universities.filter(
      (u) =>
        `${u.name} ${countryName(u.country, "ru")} ${countryName(u.country, "en")}`.toLowerCase().includes(needle) &&
        (country === "all" || u.country === country) &&
        (sat === "any" || testPolicy(u) === sat) &&
        (aid === "all" || u.aidForInternationals === aid) &&
        (band === "all" || (band === "25" ? u.qsRank <= 25 : band === "100" ? u.qsRank > 25 && u.qsRank <= 100 : u.qsRank > 100)),
    );
    if (sort === "name") out.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "deadline") out.sort((a, b) => upcomingDeadlines(a)[0].days - upcomingDeadlines(b)[0].days);
    return sortBySubjects(out, subjects);
  }, [q, country, sat, aid, sort, band, subjects]);

  // Before the browser is ready (and for search engines) the list renders without "days left": that depends on today's date.
  const reset = () => {
    setQ("");
    setCountry("all");
    setSat("any");
    setAid("all");
    setSort(null);
    setBand("all");
  };

  return (
    <Page wide>
      <PageHead title={U.title} lead={U.lead}>
        <div className="relative w-full sm:w-80">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !rounded-full !pl-11" placeholder={U.search} value={q} onChange={(e) => { setQ(e.target.value); setLimit(24); }} />
        </div>
      </PageHead>

      <div className="bleed no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 sm:mt-6">
        <button onClick={() => setCountry("all")} className={`chip ${country === "all" ? "!border-ink bg-ink text-paper" : "text-muted"}`}>{C.allCountries}</button>
        {countries.map((c) => (
          <button key={c} onClick={() => setCountry(country === c ? "all" : c)} className={`chip ${country === c ? "!border-ink bg-ink text-paper" : "text-muted"}`}>
            {countryName(c, locale)}
          </button>
        ))}
      </div>
      <div className="bleed no-scrollbar mt-2 flex items-center gap-2 overflow-x-auto pb-1 sm:mt-3 sm:flex-wrap [&>*]:shrink-0">
        <select className="chip cursor-pointer bg-paper text-muted outline-none" value={sat} onChange={(e) => setSat(e.target.value as typeof sat)} aria-label={C.sat}>
          <option value="any">{C.sat}: {C.satAny}</option>
          <option value="required">{C.sat}: {C.satRequired}</option>
          <option value="not">{C.sat}: {C.satNot}</option>
        </select>
        <select className="chip cursor-pointer bg-paper text-muted outline-none" value={aid} onChange={(e) => setAid(e.target.value)} aria-label={C.aidAll}>
          <option value="all">{C.aidAll}</option>
          {Object.entries(U.aid).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="chip cursor-pointer bg-paper text-muted outline-none" value={band} onChange={(e) => { setBand(e.target.value as typeof band); setLimit(24); }} aria-label="QS">
          <option value="all">QS: {locale === "ru" ? "все 250" : locale === "uz" ? "barcha 250 ta" : "all 250"}</option>
          <option value="25">QS: 1–25</option>
          <option value="100">QS: 26–100</option>
          <option value="250">QS: 101–250</option>
        </select>
        <select className="chip cursor-pointer bg-paper text-muted outline-none" value={sort} onChange={(e) => { setSort(e.target.value as Sort); setLimit(24); }} aria-label={C.sort}>
          {mine.length > 0 && <option value="field">{L("По направлению", "By field", "Yoʻnalish boʻyicha")}: {mine.map((s) => subjectName(s, locale)).join(" + ")}</option>}
          {mine.length > 1 && mine.map((s) => <option key={s} value={`field:${s}`}>{L("Только", "Only", "Faqat")}: {subjectName(s, locale)}</option>)}
          <option value="rank">{C.sortRank}</option>
          <option value="deadline">{C.sortDeadline}</option>
          <option value="name">{C.sortName}</option>
        </select>
        {(q || country !== "all" || sat !== "any" || aid !== "all" || chosenSort !== null || band !== "all") && <button onClick={reset} className="chip text-pink">{C.reset}</button>}
        <span className="ml-auto hidden text-sm text-muted sm:inline">{C.found}: <b className="text-ink">{list.length}</b></span>
      </div>
      <p className="mt-3 text-sm text-muted sm:hidden">{C.found}: <b className="text-ink">{list.length}</b></p>
      {universities.some((u) => !u.verifiedAt) && <p className="mt-2 text-xs font-semibold leading-snug text-warn sm:mt-3">● {U.unverifiedHint}</p>}

      {subjects.length > 0 && <>
        <p className="mt-2 text-xs leading-snug text-muted">{L("Места по направлению: QS World University Rankings by Subject 2026. Если вуза в таблице нет, он стоит ниже.", "Field places: QS World University Rankings by Subject 2026. Universities missing from the table come after it.", "Yoʻnalish boʻyicha oʻrinlar: QS World University Rankings by Subject 2026. Jadvalda yoʻq universitetlar pastda turadi.")}</p>
        <AfterBachelorNote profile={profile} locale={locale} className="mt-2" />
      </>}
      {profile && mine.length > 0 && profile.targets.length < 6 && !q && country === "all" && <div className="mt-4 sm:mt-6"><UniSuggest profile={profile} onAdd={addTargets} /></div>}

      <motion.div layout className="mt-4 grid gap-2.5 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.slice(0, limit).map((u) => {
            const added = !!profile?.targets.some((x) => x.universityId === u.id);
            const inCompare = compare.includes(u.id);
            const next = ready ? upcomingDeadlines(u)[0] : null;
            if (phone) return <PhoneUniRow key={u.id} u={u} sat={satOf(u)} ielts={ieltsOf(u)} next={next} added={added} inCompare={inCompare} place={<SubjectPlaces id={u.id} subjects={subjects.length ? subjects : mine} locale={locale} className="mt-0.5 truncate text-xs font-semibold" />} />;
            return (
              <motion.div
                layout
                key={u.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="card group overflow-hidden transition hover:-translate-y-1 hover:border-ink/30"
              >
                <Link href={`/universities/${u.id}`} className="on-photo relative block">
                  <UniPhoto id={u.id} alt={u.name} className="aspect-[16/10]" />
                  <span className="absolute left-3 top-3 rounded-full bg-paper/80 px-3 py-1 text-sm font-bold backdrop-blur">QS #{u.qsRank}</span>
                  <span className="absolute right-3 top-3 rounded-full bg-paper/80 px-3 py-1 text-xs font-semibold backdrop-blur">{countryName(u.country, locale)}</span>
                  <p className="absolute inset-x-4 bottom-3 font-display text-xl font-bold leading-tight">{short(u.name)}</p>
                </Link>
                <SubjectPlaces id={u.id} subjects={subjects.length ? subjects : mine} locale={locale} className="truncate border-t border-line px-4 py-2 text-sm font-semibold" />
                <div className="grid grid-cols-3 gap-px border-y border-line bg-line text-center">
                  {[["SAT", satOf(u)], ["IELTS", ieltsOf(u)], [locale === "ru" ? "Дедлайн" : locale === "uz" ? "Muddat" : "Deadline", next ? fmtDate(next.date, locale) : "…"]].map(([k, v]) => (
                    <div key={k} className="bg-card px-2 py-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{k}</p>
                      <p className="mt-0.5 text-sm font-bold">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    {next && <p className={`text-xs font-bold ${next.days < 60 ? "text-bad" : next.days < 150 ? "text-warn" : "text-mint"}`}>{next.days} {t.dash.days}</p>}
                    <p className="truncate text-xs text-muted">{U.aid[u.aidForInternationals]}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      onClick={() => toggleCompare(u.id)}
                      aria-pressed={inCompare}
                      aria-label={inCompare ? C.inCompare : C.compare}
                      title={inCompare ? C.inCompare : C.compare}
                      className={`grid h-11 w-11 place-items-center rounded-full border transition sm:h-9 sm:w-9 ${inCompare ? "border-lilac bg-lilac text-on-primary" : "border-line hover:border-lilac"}`}
                    >
                      <Scale size={16} />
                    </button>
                    <button
                      onClick={() => toggleTarget(u.id)}
                      aria-pressed={added}
                      aria-label={added ? U.added : U.add}
                      title={added ? U.added : U.add}
                      className={`grid h-11 w-11 place-items-center rounded-full border transition sm:h-9 sm:w-9 ${added ? "border-pink bg-pink text-on-primary" : "border-line hover:border-pink"}`}
                    >
                      <Heart size={16} fill={added ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {list.length > limit && (
        <div className="mt-8 flex justify-center">
          <button onClick={() => setLimit((n) => n + 36)} className="btn-ghost">
            {locale === "ru" ? `Показать ещё · осталось ${list.length - limit}` : locale === "uz" ? `Yana koʻrsatish · ${list.length - limit} ta qoldi` : `Show more · ${list.length - limit} left`}
          </button>
        </div>
      )}

      {list.length === 0 && (
        <div className="card mt-6 flex flex-wrap items-center justify-center gap-3 p-8 text-muted">
          {C.nothing}
          <button onClick={reset} className="btn-ghost !py-2 text-sm">{C.reset}</button>
        </div>
      )}

      <AnimatePresence>
        {compare.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
            className="fixed inset-x-0 bottom-[calc(var(--tabbar)+0.75rem)] z-30 mx-auto flex w-[min(640px,calc(100%-2rem))] lg:bottom-6 lg:left-64 items-center gap-3 rounded-full bg-lilac py-2 pl-5 pr-2 text-on-primary shadow-2xl"
          >
            <span className="flex items-center gap-1.5 text-sm font-bold"><Scale size={16} /> {compare.length}/3</span>
            <div className="hidden flex-1 gap-1.5 overflow-hidden sm:flex">
              {compare.map((id) => (
                <span key={id} className="truncate rounded-full bg-plum/10 px-2.5 py-0.5 text-xs font-semibold">{short(universities.find((u) => u.id === id)?.name ?? "")}</span>
              ))}
            </div>
            <button onClick={clearCompare} className="ml-auto text-sm font-semibold opacity-70 hover:opacity-100 sm:ml-0">{C.clear}</button>
            <Link href="/compare" className="rounded-full bg-plum px-5 py-2 text-sm font-bold text-[var(--lilac)] hover:bg-wine">{C.openCompare} →</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
