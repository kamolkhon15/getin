import { notFound } from "next/navigation";
import { LEGAL_DOCS, type LegalSlug } from "@/lib/legal";
import { publicPage } from "@/lib/seo";
import { LegalView } from "@/components/LegalView";

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCS).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[doc]">) {
  const { doc } = await params;
  if (!(doc in LEGAL_DOCS)) return { robots: { index: false } };
  const d = LEGAL_DOCS[doc as LegalSlug];
  return publicPage({ title: d.title, description: d.lead, path: `/legal/${doc}` });
}

export default async function LegalPage({ params }: PageProps<"/legal/[doc]">) {
  const { doc } = await params;
  if (!(doc in LEGAL_DOCS)) notFound();
  return <LegalView slug={doc as LegalSlug} />;
}
