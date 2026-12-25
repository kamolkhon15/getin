import { publicPage } from "@/lib/seo";

export const metadata = publicPage({
  title: "250 лучших вузов мира: требования, SAT, IELTS, дедлайны",
  description: "Каталог 250 вузов из рейтинга QS 2027: баллы SAT и IELTS, дедлайны, финансовая помощь иностранцам. Фильтры по странам и сравнение.",
  path: "/universities",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
