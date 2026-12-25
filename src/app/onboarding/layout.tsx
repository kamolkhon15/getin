import { privatePage } from "@/lib/seo";

export const metadata = privatePage("Профиль");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
