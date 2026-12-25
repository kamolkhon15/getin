import { LandingPage } from "@/components/LandingPage";
import { landingPath } from "@/lib/locale-path";
import { LANDING_LANGUAGES, LANDING_META, publicPage } from "@/lib/seo";

export const metadata = publicPage({ ...LANDING_META.uz, path: landingPath("uz"), lang: "uz", absolute: true, languages: LANDING_LANGUAGES });

export default function Home() {
  return <LandingPage locale="uz" />;
}
