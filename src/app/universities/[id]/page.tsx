import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { UniversityDetail } from "@/components/UniversityDetail";
import { countryName } from "@/lib/countries";
import { UNI_EXTRA } from "@/data/uniExtra";
import { universities, universityById } from "@/data/universities";
import { requirementOf } from "@/lib/engine";
import { HAS_PHOTO, photo } from "@/lib/photos";
import { publicPage } from "@/lib/seo";
import { abs } from "@/lib/site";

export function generateStaticParams() {
  return universities.map((u) => ({ id: u.id }));
}

const AID = { need_blind: "need-blind финпомощь", need_aware: "финпомощь иностранцам", limited: "ограниченная финпомощь" };

export async function generateMetadata({ params }: PageProps<"/universities/[id]">): Promise<Metadata> {
  const { id } = await params;
  const u = universityById(id);
  if (!u) return { title: "Вуз не найден", robots: { index: false } };
  const x = UNI_EXTRA[u.id];
  const tests = requirementOf(u, "standardized_test");
  const sat = tests && tests.importance !== "not_used" ? tests.options?.find((o) => o.test === "SAT")?.competitive : undefined;
  const ielts = requirementOf(u, "english_test")?.options?.find((o) => o.test === "IELTS")?.min;
  const facts = [sat && `SAT ${sat}+`, ielts && `IELTS ${ielts}+`, AID[u.aidForInternationals]].filter(Boolean).join(", ");
  const local = x?.ru && x.ru !== u.name ? `${x.ru}, ` : "";
  return publicPage({
    title: `${u.name}: как поступить, требования и дедлайны`,
    description: `${local}${countryName(u.country, "ru")}, №${u.qsRank} в QS 2027. Что нужно для поступления${facts ? `: ${facts}` : ""}. Сроки подачи и проверка твоего профиля.`,
    path: `/universities/${u.id}`,
    image: HAS_PHOTO.has(u.id) ? { url: photo(u.id), alt: u.name } : undefined,
  });
}

export default async function UniversityPage({ params }: PageProps<"/universities/[id]">) {
  const { id } = await params;
  const u = universityById(id);
  if (!u) notFound();
  const x = UNI_EXTRA[u.id];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollegeOrUniversity", name: u.name, ...(x?.ru && x.ru !== u.name ? { alternateName: x.ru } : {}), ...(x?.w ? { url: x.w } : {}),
              ...(x?.f ? { foundingDate: String(x.f) } : {}), ...(HAS_PHOTO.has(u.id) ? { image: abs(photo(u.id)) } : {}), address: { "@type": "PostalAddress", addressCountry: u.country === "UK" ? "GB" : u.country },
              ...(x?.wk?.en ? { sameAs: [x.wk.en] } : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Вузы", item: abs("/universities") },
                { "@type": "ListItem", position: 2, name: u.name, item: abs(`/universities/${u.id}`) },
              ],
            },
          ],
        }}
      />
      <UniversityDetail id={u.id} />
    </>
  );
}
