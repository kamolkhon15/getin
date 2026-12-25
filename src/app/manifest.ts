import type { MetadataRoute } from "next";

/** Lets students add Getin to the home screen; iPhone needs this for notifications too. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Getin: план поступления",
    short_name: "Getin",
    description: "Дорожная карта поступления в топ-вузы: задачи на сегодня, дедлайны и ИИ-ментор.",
    lang: "ru",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#070b1c",
    theme_color: "#070b1c",
    categories: ["education"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Задачи дня", url: "/tasks" },
      { name: "ИИ-ментор", url: "/mentor" },
    ],
  };
}
