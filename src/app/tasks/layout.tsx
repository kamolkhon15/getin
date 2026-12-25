import { privatePage } from "@/lib/seo";

export const metadata = privatePage("Задачи дня");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
