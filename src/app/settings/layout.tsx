import { privatePage } from "@/lib/seo";

export const metadata = privatePage("Настройки");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
