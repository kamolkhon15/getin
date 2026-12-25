"use client";

import { useRouter } from "next/navigation";
import { useContext, useEffect, useMemo, type ReactNode } from "react";
import { getDict } from "@/lib/i18n";
import { setCurrentLocale } from "@/lib/lang";
import { landingPath } from "@/lib/locale-path";
import { AppContext } from "@/lib/store";
import type { Locale } from "@/lib/types";

/**
 * /en and /uz are the landing page in a fixed language, so search engines can index each one.
 * Inside this scope the page speaks that language from the first byte; the rest of the app then keeps it.
 */
export function LocaleScope({ locale, children }: { locale: Locale | null; children: ReactNode }) {
  const app = useContext(AppContext);
  const router = useRouter();
  const ready = !!app?.ready;
  const current = app?.locale;

  useEffect(() => {
    if (locale && ready && current !== locale) app?.setLocale(locale);
    // Only when the address changes: the switcher below changes the address itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, ready]);

  const value = useMemo(() => {
    if (!app || !locale) return app;
    return { ...app, locale, t: getDict(locale), setLocale: (l: Locale) => { app.setLocale(l); router.push(landingPath(l), { scroll: false }); } };
  }, [app, locale, router]);

  if (!locale) return children;
  setCurrentLocale(locale);
  return <AppContext.Provider value={value}><div lang={locale === "uz" ? "uz-Latn" : locale} className="contents">{children}</div></AppContext.Provider>;
}
