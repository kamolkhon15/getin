"use client";

import { useMemo } from "react";
import { useApp } from "@/lib/store";
import type { usePlan } from "@/lib/usePlan";
import { buildPlan } from "@/lib/plan";

/** The whole road. Heavier than one day, so only the pages that draw it ask for it. */
export function useFullPlan({ date, unis }: Pick<ReturnType<typeof usePlan>, "date" | "unis">) {
  const { profile, extra, done } = useApp();
  return useMemo(() => (profile && date ? buildPlan(profile, unis, extra, done, date) : null), [profile, unis, extra, done, date]);
}
