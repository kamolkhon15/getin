"use client";
import { tx } from "@/lib/lang";

import Link from "next/link";
import { notFound } from "next/navigation";
import { motion } from "motion/react";
import { Traps } from "./Traps";
import { useApp } from "@/lib/store";
import { universities, universityById } from "@/data/universities";
import { analyse, upcomingDeadlines } from "@/lib/engine";
import { assess } from "@/lib/readiness";
import { ReadinessPanel } from "./ReadinessPanel";
import { Ring, stagger } from "@/components/motion";
import { countryName, fmtDate, StatusPill } from "@/components/ui";
import { HAS_PHOTO, photo, photoCredit } from "@/lib/photos";
import { useState } from "react";
import { UniFacts } from "./UniFacts";
import { Segments } from "./phone/parts";
import { UNI_EXTRA } from "@/data/uniExtra";
import { UniCover } from "./UniPhoto";
import { Bar } from "./kit";
import { ArrowLeft, ArrowRight, ExternalLink, Heart, Scale } from "lucide-react";
import { subjectName, subjectPlace, subjectsOf } from "@/lib/subjects";

export function UniversityDetail({ id }: { id: string }) {
  const { t, locale, profile, toggleTarget, compare, toggleCompare, ready, done, extra } = useApp();
  const U = t.unis;
  const C = t.catalog;
  const [tab, setTab] = useState<"req" | "about">("req");
  const only = (k: typeof tab) => (tab === k ? "" : "max-sm:hidden");
  const u = universityById(id);
  if (!u) notFound();
  // Everything except dates renders right away, so the page is complete for search engines too.
  const deadlines = ready ? upcomingDeadlines(u) : [];
  const nearby = universities.filter((x) => x.country === u.country && x.id !== u.id).sort((a, b) => Math.abs(a.qsRank - u.qsRank) - Math.abs(b.qsRank - u.qsRank)).slice(0, 6);
  const added = !!profile?.targets.some((x) => x.universityId === u.id);
  const items = profile ? analyse(profile, u) : null;
  const score = profile ? assess(profile, u, { done, extra }) : null;
  const statusOf = (rid: string) => items?.find((i) => i.requirement.id === rid)?.status;
  const inCompare = compare.includes(u.id);

  return (
    <div className="pb-16">
      <section className="on-photo relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {HAS_PHOTO.has(u.id) ? <img src={photo(u.id)} alt={u.name} className="absolute inset-0 h-full w-full object-cover" /> : <UniCover id={u.id} />}
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/55 to-paper/10" />
        <div className="relative mx-auto flex min-h-[300px] max-w-5xl flex-col justify-between gap-10 px-[var(--gut)] pb-5 pt-4 sm:min-h-[46vh] sm:py-6 lg:px-5">
          <Link href="/universities" className="w-fit rounded-full bg-paper/70 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-paper"><span className="flex items-center gap-1.5"><ArrowLeft size={15} /> {t.nav.universities}</span></Link>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap gap-1.5 text-xs font-bold sm:gap-2 sm:text-sm">
                <span className="rounded-full bg-pink px-3 py-1 text-on-primary">QS #{u.qsRank}</span>
                {subjectsOf(profile).map((s) => { const place = subjectPlace(u.id, s); return place && <span key={s} className="rounded-full bg-paper/70 px-3 py-1 text-pink backdrop-blur">{subjectName(s, locale)} #{place.replace("=", "")}</span>; })}
                <span className="rounded-full bg-paper/70 px-3 py-1 backdrop-blur">{countryName(u.country, locale)}</span>
                <span className="rounded-full bg-paper/70 px-3 py-1 backdrop-blur">{C.systems[u.system]}</span>
                <span className="rounded-full bg-paper/70 px-3 py-1 backdrop-blur">{U.aid[u.aidForInternationals]}</span>
              </div>
              <h1 className="mt-3 max-w-2xl font-display text-[clamp(24px,7vw,30px)] font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">{u.name}</h1>
            </div>
            {score && (
              <div className="hidden rounded-3xl bg-paper/70 p-3 backdrop-blur sm:block">
                <Ring value={score.value} size={96} stroke={9} label={t.dash.overall} />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-[var(--gut)] lg:px-5">
        {score && (
          <div className="card mt-1 flex items-center gap-3 p-3.5 sm:hidden">
            <span className="text-sm font-semibold text-muted">{t.dash.overall}</span>
            <div className="flex-1"><Bar value={score.value} color="bg-mint" /></div>
            <b className="font-display">{score.value}%</b>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3 [&>*]:max-sm:!px-3 [&>:last-child:nth-child(odd)]:max-sm:col-span-2">
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => toggleTarget(u.id)} className={added ? "btn-ghost !border-pink" : "btn-primary"}>
            <Heart size={17} fill={added ? "currentColor" : "none"} /> {added ? U.added : U.add}
          </motion.button>
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => toggleCompare(u.id)} className={`btn-ghost ${inCompare ? "!border-lilac !bg-lilac !text-on-primary" : ""}`}>
            <Scale size={17} /> {inCompare ? C.inCompare : C.compare}
          </motion.button>
          {inCompare && <Link href="/compare" className="btn-ghost">{C.openCompare} →</Link>}
          {(() => { const site = u.officialUrl.includes("google.com/search") ? UNI_EXTRA[u.id]?.w ?? u.officialUrl : u.officialUrl; return <a href={site} target="_blank" rel="noreferrer" className="btn-ghost">{site.includes("google.com/search") ? (locale === "ru" ? "Найти сайт приёмной комиссии" : locale === "uz" ? "Qabul saytini topish" : "Find the admissions site") : U.official} <ExternalLink size={15} /></a>; })()}
        </div>
        {!profile && (
          <Link href="/onboarding" className="mt-4 block rounded-2xl bg-accent-soft p-4 text-sm font-semibold text-pink hover:underline">
            {locale === "ru" ? "Заполни профиль, чтобы увидеть, чего не хватает именно тебе →" : locale === "uz" ? "Shaxsan senga nima kerakligini koʻrish uchun profilni toʻldir →" : "Fill in your profile to see what you personally need →"}
          </Link>
        )}

        <div className="sticky top-[var(--topbar)] z-20 -mx-[var(--gut)] mt-3 bg-paper/95 px-[var(--gut)] py-3 backdrop-blur sm:hidden">
          <Segments id="uni" value={tab} onChange={setTab} items={[{ key: "req", label: U.requirements }, { key: "about", label: locale === "ru" ? "О вузе" : locale === "uz" ? "Universitet haqida" : "About" }]} />
        </div>
        <div className={only("req")}>
        <h2 className="mt-3 font-display text-xl font-bold sm:mt-10">{U.deadlines}</h2>
        <motion.ul variants={stagger.container} key={ready ? "dates" : "wait"} initial="hidden" animate="show" className="mt-4 grid min-h-28 grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {deadlines.map((d, i) => (
            <motion.li variants={stagger.item} key={d.type} className={`rounded-[22px] p-4 text-on-primary sm:p-5 ${["bg-pink", "bg-lilac", "bg-mint"][i % 3]}`}>
              <p className="text-sm font-bold opacity-70">{d.type === "early" ? "Early" : d.type === "ucas" ? "UCAS" : "Regular"}</p>
              <p className="mt-1 font-display text-2xl font-bold sm:text-3xl">{d.days} <span className="text-base">{t.dash.days}</span></p>
              <p className="text-sm font-semibold opacity-70">{fmtDate(d.date, locale, true)}</p>
            </motion.li>
          ))}
        </motion.ul>

        {score && <ReadinessPanel list={[score]} className="mt-8 sm:mt-10" />}
        <Traps uni={u} className="mt-4" />

        <h2 className="mt-8 font-display text-xl font-bold sm:mt-10">{U.requirements}</h2>
        <motion.ul variants={stagger.container} initial={false} animate="show" className="mt-4 grid max-sm:card max-sm:divide-y max-sm:divide-line sm:grid-cols-2 sm:gap-3">
          {u.requirements.map((r) => {
            const st = statusOf(r.id);
            return (
              <motion.li variants={stagger.item} key={r.id} className="flex flex-col gap-2 p-4 sm:card sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-muted">{U.importance[r.importance]}</span>
                  {st && st !== "not_applicable" && <StatusPill status={st} />}
                </div>
                <p>{tx(r.note, locale)}</p>
              </motion.li>
            );
          })}
        </motion.ul>
        {!u.verifiedAt && <p className="mt-4 rounded-2xl bg-warn-soft px-4 py-3 text-sm font-semibold text-warn">{U.unverifiedHint}</p>}
        </div>
        <div className={only("about")}>
        <UniFacts id={u.id} name={u.name} />
        {nearby.length > 0 && (
          <>
            <h2 className="mt-8 font-display text-xl font-bold sm:mt-10">{countryName(u.country, locale)}: {locale === "ru" ? "другие вузы" : locale === "uz" ? "boshqa universitetlar" : "more universities"}</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {nearby.map((x) => (
                <li key={x.id}>
                  <Link href={`/universities/${x.id}`} className="card flex items-center gap-3 !rounded-2xl px-4 py-3 transition hover:border-pink/50">
                    <span className="w-11 shrink-0 text-sm font-bold text-pink">#{x.qsRank}</span>
                    <span className="min-w-0 flex-1 font-semibold leading-snug">{x.name}</span>
                    <ArrowRight size={16} className="shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        </div>
        {photoCredit(u.id) && (() => { const c = photoCredit(u.id)!; return <p className="mt-8 text-xs text-muted">{locale === "ru" ? "Фото" : locale === "uz" ? "Surat" : "Photo"}: {c.by} · {c.lic} · <a href={c.src} target="_blank" rel="noreferrer" className="underline">Wikimedia Commons</a></p>; })()}
      </div>
    </div>
  );
}
