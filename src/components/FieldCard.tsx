"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Bot, Compass, Repeat2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { usePlan } from "@/lib/usePlan";
import { askLater } from "@/lib/mentorBus";
import { openFieldSwitch } from "./FieldSwitch";
import { homeName, isHomeCode } from "@/lib/countries";
import { majorNames, shortUni, testMajorsOf, tracksOf, ukTests, UNDECIDED } from "@/lib/fields";

/** What the chosen field and country change: the profile to build, tests, a contest, a project and a question for the mentor. */
export function FieldCard() {
  const { profile, locale } = useApp();
  const plan = usePlan();
  const router = useRouter();
  if (!profile) return null;
  const L = (ru: string, en: string, uz: string) => (locale === "ru" ? ru : locale === "uz" ? uz : en);
  const [main, ...more] = tracksOf(profile);
  const track = main?.track;
  const country = isHomeCode(profile.country) ? homeName(profile.country, locale) : "";

  const tried = testMajorsOf(profile).map((m) => m.label[locale]).join(", ");

  if (!track)
    return (
      <section className="card flex flex-wrap items-center gap-4 p-4 sm:p-6">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="font-display text-xl font-bold">{L("Направление ещё не выбрано", "No field chosen yet", "Yoʻnalish hali tanlanmagan")}</h2>
          <p className="mt-1 text-sm text-muted">{tried ? `${L("По тесту тебе подходят", "The test suggests", "Test boʻyicha senga mos")}: ${tried}.` : L("Выбери его, и задачи, план и ментор подстроятся под твою сферу.", "Choose one, and your tasks, plan and mentor will adapt to it.", "Tanlasang, vazifalar, reja va mentor sohangga moslashadi.")}</p>
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          {profile.major === UNDECIDED && !tried && <Link href="/onboarding?step=field&test=1" className="btn-primary !py-2.5 text-sm max-sm:w-full">{L("Пройти тест", "Take the test", "Testdan oʻtish")} <ArrowRight size={16} /></Link>}
          <Link href="/onboarding?step=field" className={`${profile.major === UNDECIDED && !tried ? "btn-ghost" : "btn-primary"} !py-2.5 text-sm max-sm:w-full`}>{L("Выбрать направление", "Choose a field", "Yoʻnalish tanlash")}</Link>
        </div>
      </section>
    );

  const tests = ukTests(profile, plan.unis);
  const rows = [
    [L("Что ценят", "What readers value", "Nima qadrlanadi"), track.signal[locale], undefined],
    [L("Проект", "Project", "Loyiha"), track.project[locale], undefined],
    [L("Конкурс", "Contest", "Tanlov"), track.contest.title[locale], track.contest.url],
    ...(tests.length ? [[L("Тесты в твоих вузах", "Tests at your universities", "Universitetlaringdagi testlar"), tests.map((x) => `${shortUni(x.uni)}: ${x.test}`).join(", "), undefined] as const] : []),
    ...more.map((x) => [x.major.label[locale], x.track.signal[locale], x.track.contest.url] as const),
  ] as const;

  return (
    <section className="card p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2"><Compass size={14} className="text-pink" /> {L("План под твоё направление", "Shaped by your field", "Yoʻnalishingga mos reja")}</p>
          <h2 className="mt-1 font-display text-xl font-bold">{majorNames(profile, locale)}{country && <span className="text-muted"> · {country}</span>}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
        <button onClick={() => openFieldSwitch()} className="btn-ghost !py-2 text-sm"><Repeat2 size={16} className="shrink-0" /> {L("Сменить сферу", "Change field", "Sohani oʻzgartirish")}</button>
        <button onClick={() => { askLater(track.ask[locale]); router.push("/mentor"); }} className="btn-ghost !py-2 text-left text-sm"><Bot size={16} className="shrink-0" /> {track.ask[locale]}</button>
        </div>
      </div>
      <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {rows.map(([k, v, url]) => (
          <div key={k}>
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd className="mt-0.5 text-[15px] leading-snug">{v}{url && <> <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-bold text-pink hover:underline">{L("Сайт", "Website", "Sayt")} <ArrowUpRight size={14} /></a></>}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
