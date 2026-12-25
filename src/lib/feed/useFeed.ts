"use client";

import { useEffect, useState } from "react";
import type { FeedEvent } from "./parse";
import type { Feed } from "./collect";
import snapshot from "@/data/feed-snapshot.json";

/** Uzbek texts for the parts of a feed card that Getin writes itself (posts keep their original language). */
const GIVES_UZ: Record<FeedEvent["kind"], string> = {
  exam: "Ariza uchun ball",
  olympiad: "Honors uchun mukofot, texnik yoʻnalishlar uchun kuchli satr",
  hackathon: "Portfolio uchun loyiha, jamoa, baʼzan sovrin",
  mun: "Debat, notiqlik, delegat mukofotlari",
  talk: "Tanishuvlar va nishang uchun gʻoyalar",
  volunteer: "Volontyorlik soatlari va Activities uchun satr",
  program: "Arizangni ajratib turadigan dastur yoki grant",
  competition: "Honors uchun sovrinli oʻrin",
};
const withUz = (e: FeedEvent): FeedEvent => ({
  ...e,
  gives: { ...e.gives, uz: GIVES_UZ[e.kind] },
  ages: { ...e.ages, uz: e.ages.en === "School students" ? "Maktab oʻquvchilari" : "Oʻquvchilar va talabalar" },
});

/**
 * Fresh events for the browser. Starts with the snapshot that ships with the site (instant, works offline and
 * in the static preview), then swaps in the live list from /api/events. Live wins for the same id; snapshot
 * events that are still upcoming stay, so a channel that is down for an hour doesn't empty the page.
 */
const raw = snapshot as unknown as Feed;
const base: Feed = { ...raw, events: raw.events.map(withUz) };
let live: Promise<Feed | null> | null = null;

function loadLive() {
  if (!live) {
    live = fetch("/api/events", { headers: { accept: "application/json" } })
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? (r.json() as Promise<Feed>) : null))
      .then((f) => (f && Array.isArray(f.events) ? f : null))
      .catch(() => null);
  }
  return live;
}

export function mergeFeeds(a: Feed, b: Feed | null): Feed & { live: boolean } {
  if (!b) return { ...a, live: false };
  const byId = new Map<string, FeedEvent>(a.events.map((e) => [e.id, e]));
  for (const e of b.events) byId.set(e.id, withUz(e));
  const newer = b.updatedAt > a.updatedAt ? b : a;
  return { updatedAt: newer.updatedAt, sources: b.sources.length ? b.sources : a.sources, events: [...byId.values()], live: true };
}

export function useFeed() {
  const [feed, setFeed] = useState<Feed & { live: boolean; loading: boolean; ageMin: number | null }>({ ...base, live: false, loading: true, ageMin: null });
  useEffect(() => {
    let alive = true;
    void loadLive().then((f) => {
      if (!alive) return;
      const m = mergeFeeds(base, f);
      setFeed({ ...m, loading: false, ageMin: Math.max(0, Math.round((Date.now() - new Date(m.updatedAt).getTime()) / 6e4)) });
    });
    return () => { alive = false; };
  }, []);
  return feed;
}

export const isFeedEvent = (e: { id: string }): e is FeedEvent => "via" in e;
