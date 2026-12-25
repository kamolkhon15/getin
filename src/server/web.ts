import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/** Blocks requests to the server's own network (localhost, private ranges, cloud metadata). */
function privateIp(ip: string) {
  if (isIP(ip) === 6) {
    const s = ip.toLowerCase();
    if (s.startsWith("::ffff:")) return privateIp(s.slice(7));
    return s === "::1" || s === "::" || s.startsWith("fc") || s.startsWith("fd") || s.startsWith("fe80");
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Fetches a public https page and returns readable text (for the mentor's read_webpage tool). */
export async function readWebpage(raw: string) {
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error("invalid URL"); }
  for (let hop = 0; hop < 4; hop++) {
    if (url.protocol !== "https:") throw new Error("only https URLs");
    const host = url.hostname;
    const ips = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address);
    if (!ips.length || ips.some(privateIp)) throw new Error("host not allowed");
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12_000), headers: { "user-agent": "Mozilla/5.0 (compatible; GetinMentor/1.0)", accept: "text/html,text/plain" } });
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) { url = new URL(r.headers.get("location")!, url); continue; }
    if (!r.ok) throw new Error(`page returned ${r.status}`);
    const type = r.headers.get("content-type") ?? "";
    if (!/text\/(html|plain)/.test(type)) throw new Error("not a text page");
    const html = (await r.text()).slice(0, 800_000);
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
    const text = html
      .replace(/<(script|style|noscript|svg|nav|footer|header)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
      .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
      .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
    return { url: url.toString(), title, text };
  }
  throw new Error("too many redirects");
}
