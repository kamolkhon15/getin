import { LegalView } from "@/components/LegalView";
import { publicPage } from "@/lib/seo";

export const metadata = publicPage({ title: "Правовая информация", description: "Публичная оферта, политика конфиденциальности и согласие на обработку данных Getin.", path: "/legal" });

export default function LegalIndex() {
  return <LegalView />;
}
