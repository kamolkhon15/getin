import { publicPage } from "@/lib/seo";

export const metadata = publicPage({
  title: "Олимпиады, хакатоны, MUN и волонтёрство для школьников",
  description: "Возможности для школьников в Ташкенте и онлайн: олимпиады, хакатоны, MUN, волонтёрство, программы и даты SAT и IELTS. Список обновляется.",
  path: "/events",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
