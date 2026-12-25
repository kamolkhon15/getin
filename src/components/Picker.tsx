"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Sheet } from "@/components/Sheet";
import { searchOptions, type Option } from "@/lib/pick";
import type { Locale } from "@/lib/types";

const TXT: Record<Locale, { search: string; none: string; close: string; clear: string }> = {
  ru: { search: "Начни вводить название", none: "Ничего не нашлось. Попробуй другое слово.", close: "Закрыть", clear: "Убрать" },
  en: { search: "Start typing a name", none: "Nothing found. Try another word.", close: "Close", clear: "Remove" },
  uz: { search: "Nomini yoza boshla", none: "Hech narsa topilmadi. Boshqa soʻz bilan urinib koʻr.", close: "Yopish", clear: "Olib tashlash" },
};

/** Choose one answer from a long fixed list. The student searches, but can only save a real option. */
export function Picker({ label, placeholder, value, options, groups, locale, onChange, onClear, error }: {
  label: string;
  placeholder: string;
  value: string;
  options: Option[];
  /** Headings by option.group, shown while nothing is typed. */
  groups?: Record<string, string>;
  locale: Locale;
  onChange: (id: string) => void;
  /** Shows a cross that empties an optional answer. */
  onClear?: () => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const L = TXT[locale];
  const list = useMemo(() => searchOptions(options, q), [options, q]);
  const current = options.find((o) => o.id === value);

  const show = () => { setQ(""); setActive(Math.max(0, options.findIndex((o) => o.id === value))); setOpen(true); };
  const pick = (o: Option) => { onChange(o.id); setOpen(false); };
  const move = (i: number) => {
    setActive(i);
    listRef.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(Math.min(list.length - 1, active + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(Math.max(0, active - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (list[active]) pick(list[active]); }
  };

  return (
    <div>
      <span className="label" id={`${id}-l`}>{label}</span>
      <div className="relative">
      <button type="button" onClick={show} aria-haspopup="dialog" aria-labelledby={`${id}-l ${id}-v`} aria-describedby={error ? `${id}-e` : undefined} className={`input flex items-center justify-between gap-3 text-left ${onClear ? "!pr-12" : ""} ${error ? "!border-bad" : ""}`}>
        <span id={`${id}-v`} className={`truncate ${current || value ? "" : "text-muted"}`}>{current?.label[locale] ?? (value || placeholder)}</span>
        {!onClear && <ChevronDown size={18} className="shrink-0 text-muted" />}
      </button>
      {onClear && <button type="button" onClick={onClear} aria-label={`${L.clear}: ${current?.label[locale] ?? value}`} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted hover:text-bad"><X size={18} /></button>}
      </div>
      {error && <span id={`${id}-e`} role="alert" className="mt-1 block text-xs font-semibold text-bad">{error}</span>}
      <Sheet open={open} onClose={() => setOpen(false)} title={label} closeLabel={L.close}>
        {open && (
          <>
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                autoFocus className="input !rounded-full !pl-11" type="search" autoComplete="off" enterKeyHint="done" placeholder={L.search}
                role="combobox" aria-expanded="true" aria-label={label} aria-controls={`${id}-list`} aria-activedescendant={list[active] ? `${id}-${list[active].id}` : undefined}
                value={q} onChange={(e) => { setQ(e.target.value); setActive(0); listRef.current?.scrollTo({ top: 0 }); }} onKeyDown={onKey}
              />
            </div>
            <ul ref={listRef} id={`${id}-list`} role="listbox" aria-label={label} className="mt-3 h-[52dvh] overflow-y-auto overscroll-contain pb-4 sm:h-[380px]">
              {list.map((o, i) => (
                <li key={o.id} role="presentation">
                  {!q.trim() && groups && o.group && o.group !== list[i - 1]?.group && <p className="eyebrow px-3 pb-1 pt-4">{groups[o.group]}</p>}
                  <button
                    type="button" role="option" tabIndex={-1} id={`${id}-${o.id}`} data-i={i} aria-selected={o.id === value} onClick={() => pick(o)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] hover:bg-soft ${i === active ? "bg-soft" : ""} ${o.id === value ? "font-bold" : ""}`}
                  >
                    {o.label[locale]}
                    {o.id === value && <Check size={17} className="shrink-0 text-pink" />}
                  </button>
                </li>
              ))}
              {!list.length && <li className="p-4 text-sm text-muted">{L.none}</li>}
            </ul>
          </>
        )}
      </Sheet>
    </div>
  );
}
