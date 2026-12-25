import { privatePage } from "@/lib/seo";

export const metadata = privatePage("Дорожная карта");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
