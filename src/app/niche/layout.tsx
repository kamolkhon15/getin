import { privatePage } from "@/lib/seo";

export const metadata = privatePage("Моя ниша");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
