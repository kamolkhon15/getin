"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useApp } from "@/lib/store";
import { LEGAL_DATE, LEGAL_DOCS, type LegalSlug } from "@/lib/legal";
import { LEGAL_DATE_UZ, LEGAL_DOCS_UZ } from "@/lib/legal-uz";
import { LEGAL_DATE_EN, LEGAL_DOCS_EN } from "@/lib/legal-en";

const ORDER: LegalSlug[] = ["offer", "privacy", "consent"];

const TEXT = {
  ru: {
    docs: LEGAL_DOCS, nav: "Документы", all: "Все документы", heading: "Правовая информация", note: null,
    lead: "Документы, которые регулируют работу Getin и защиту твоих данных.", version: `Редакция от ${LEGAL_DATE}`,
  },
  en: {
    docs: LEGAL_DOCS_EN, nav: "Documents", all: "All documents", heading: "Legal information",
    note: "This is an English translation. If it differs from the Russian version, the Russian version prevails.",
    lead: "The documents that govern Getin and the protection of your data.", version: `Version of ${LEGAL_DATE_EN}`,
  },
  uz: {
    docs: LEGAL_DOCS_UZ, nav: "Hujjatlar", all: "Barcha hujjatlar", heading: "Huquqiy maʼlumotlar",
    note: "Bu hujjatlarning oʻzbekcha tarjimasi. Tafovut boʻlsa, rus tilidagi tahrir ustuvor hisoblanadi.",
    lead: "Getin ishini va maʼlumotlaring himoyasini tartibga soluvchi hujjatlar.", version: `Tahrir sanasi: ${LEGAL_DATE_UZ}`,
  },
};

/** Renders one legal document, or the list of all of them when no slug is given. */
export function LegalView({ slug }: { slug?: LegalSlug }) {
  const { locale } = useApp();
  const T = TEXT[locale];
  const DOCS = T.docs;
  const doc = slug ? DOCS[slug] : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-[var(--gut)] py-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
        <nav className="bleed no-scrollbar flex min-w-0 gap-1 overflow-x-auto [&>a]:shrink-0 lg:mx-0 lg:gap-2 lg:px-0 lg:sticky lg:top-24 lg:flex-col lg:self-start" aria-label={T.nav}>
          <Link href="/legal" className={`rounded-xl px-3 py-2 text-sm font-bold ${!slug ? "bg-soft text-pink" : "text-muted hover:text-ink"}`}>
            {T.all}
          </Link>
          {ORDER.map((k) => (
            <Link key={k} href={`/legal/${k}`} className={`rounded-xl px-3 py-2 text-sm font-bold ${slug === k ? "bg-soft text-pink" : "text-muted hover:text-ink"}`}>
              {DOCS[k].short}
            </Link>
          ))}
        </nav>

        <article className="min-w-0">
          {T.note && <p className="mb-6 rounded-2xl border border-line bg-soft p-4 text-sm text-muted">{T.note}</p>}

          {!doc ? (
            <>
              <h1 className="font-display text-[32px] font-bold leading-[1.05] tracking-tight sm:text-[44px]">{T.heading}</h1>
              <p className="mt-3 max-w-xl text-muted">{T.lead} {T.version}.</p>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {ORDER.map((k) => (
                  <Link key={k} href={`/legal/${k}`} className="card p-6 transition hover:border-pink">
                    <FileText className="text-pink" size={22} />
                    <h2 className="mt-4 font-display text-lg font-bold">{DOCS[k].title}</h2>
                    <p className="mt-2 text-sm text-muted">{DOCS[k].lead}</p>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="eyebrow">{T.version}</p>
              <h1 className="mt-2 font-display text-[min(28px,6.2vw)] [overflow-wrap:anywhere] font-bold leading-[1.1] tracking-tight sm:text-[40px]">{doc.title}</h1>
              <p className="mt-3 max-w-2xl text-muted">{doc.lead}</p>
              <div className="mt-8 space-y-8">
                {doc.sections.map((s) => (
                  <section key={s.h}>
                    <h2 className="font-display text-lg font-bold">{s.h}</h2>
                    <div className="mt-3 space-y-3 leading-relaxed text-ink/85">
                      {s.p.map((x, i) =>
                        Array.isArray(x) ? (
                          <ul key={i} className="list-disc space-y-1.5 pl-5">
                            {x.map((li) => <li key={li}>{li}</li>)}
                          </ul>
                        ) : (
                          <p key={i}>{x}</p>
                        ),
                      )}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
