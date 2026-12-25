import { getDict } from "@/lib/i18n";
import { landingPath } from "@/lib/locale-path";
import { LANDING_META } from "@/lib/seo";
import { abs, SITE_NAME } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { JsonLd } from "./JsonLd";
import { Landing } from "./Landing";

/** The landing page plus its structured data, in one language. */
export function LandingPage({ locale }: { locale: Locale }) {
  const url = abs(landingPath(locale));
  const org = { "@type": "Organization", "@id": `${abs("/")}#org`, name: SITE_NAME, url: abs("/"), logo: abs("/icon-512.png") };
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            org,
            { "@type": "WebSite", "@id": `${abs("/")}#site`, name: SITE_NAME, url: abs("/"), inLanguage: ["ru", "en", "uz"], publisher: { "@id": org["@id"] } },
            {
              "@type": "WebApplication", name: SITE_NAME, url, description: LANDING_META[locale].description, inLanguage: locale,
              applicationCategory: "EducationalApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": org["@id"] },
            },
            {
              "@type": "FAQPage", inLanguage: locale,
              mainEntity: getDict(locale).faq.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
            },
          ],
        }}
      />
      <Landing />
    </>
  );
}
