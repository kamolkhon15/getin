"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { PREVIEW } from "@/lib/site";
import { sectionOf } from "@/lib/sections";
import { today, useApp } from "@/lib/store";

/** Going back and forth between pages is one visit, not many. */
const PAUSE = 30 * 60_000;
const sent = new Map<string, number>();
const DAY_KEY = "getin.visit";

/** True once a day in this browser: lets the server count guests without knowing who they are. */
function firstToday() {
  try {
    if (localStorage.getItem(DAY_KEY) === today()) return false;
    localStorage.setItem(DAY_KEY, today());
    return true;
  } catch { return false; }
}

/** Tells the server which section was opened: only its name, never what is on the page. */
export function Track() {
  const section = sectionOf(usePathname());
  const { authReady, hasServer, user } = useApp();
  const who = user?.id ?? "guest";
  useEffect(() => {
    if (PREVIEW || !section || !authReady || !hasServer) return;
    const key = `${who}:${section}`;
    if (Date.now() - (sent.get(key) ?? 0) < PAUSE) return;
    sent.set(key, Date.now());
    void fetch("/api/track", {
      method: "POST", credentials: "same-origin", keepalive: true, headers: { "content-type": "application/json" },
      body: JSON.stringify({ section, first: who === "guest" && firstToday() }),
    }).catch(() => {});
  }, [section, authReady, hasServer, who]);
  return null;
}
