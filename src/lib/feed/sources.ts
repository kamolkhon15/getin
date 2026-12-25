/**
 * Where fresh events come from. Add a channel here (or in the TG_CHANNELS env var, comma-separated) and it is
 * read on the next refresh. Only public channels work: their posts are visible at https://t.me/s/<name>.
 */
export const TG_CHANNELS = [
  "startupchoyxona", // Стартап-Чайхана: хакатоны, конференции, гранты в Центральной Азии
  "muncentralasia", // MUN Central Asia: модели ООН, бизнес-кейсы, хакатоны в Ташкенте
  "joinyouthuz", // Grants and Opportunities: программы, летние школы, конкурсы
  "thinkstepp", // ThinkStep: олимпиады, эссе-конкурсы, MUN для школьников
  "jasa_project", // Jasa Opportunities: возможности для подростков Центральной Азии
  "wydaopportunities", // KazYouthDiplomacy: MUN и дипломатия
];

/** RSS feeds of opportunity sites. Only posts that mention school students are kept. */
export const WEB_FEEDS = [
  "https://opportunitydesk.org/feed/",
];

export function channels(env = typeof process !== "undefined" ? process.env.TG_CHANNELS : undefined) {
  const extra = (env ?? "").split(",").map((s) => s.trim().replace(/^@|^https?:\/\/t\.me\/(s\/)?/g, "")).filter((s) => /^\w{4,32}$/.test(s));
  return [...new Set([...TG_CHANNELS, ...extra])];
}
