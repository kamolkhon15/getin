import { HAS_PHOTO, photo } from "@/lib/photos";
import { nick } from "./ui";
import { universityById } from "@/data/universities";

/** Covers for universities without a photo: a palette picked from the id, so each one looks different but stays on brand. */
const PALETTES = [
  ["#fdbddf", "#41153f"], ["#b8b2ff", "#1d1846"], ["#9fe6c3", "#0f2f2a"], ["#ffd27a", "#3a2412"],
  ["#ff7dbf", "#2a0f2b"], ["#8fd3ff", "#0d2440"], ["#c9b8ff", "#2a1d45"], ["#ffb38a", "#3a1a14"],
];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function UniCover({ id, className = "" }: { id: string; className?: string }) {
  const u = universityById(id);
  const [fg, bg] = PALETTES[hash(id) % PALETTES.length];
  const label = u ? nick(u.name) : id;
  const mono = label.length <= 6 ? label : label.split(/[\s-]+/).filter((w) => /^[A-ZА-ЯÀ-Ö]/.test(w)).map((w) => w[0]).join("").slice(0, 4) || label.slice(0, 3);
  const h = hash(id);
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ background: `radial-gradient(120% 90% at ${20 + (h % 60)}% ${10 + (h % 40)}%, ${fg}55, transparent 60%), linear-gradient(135deg, ${bg}, #070b1c)` }}>
      <svg className="absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden>
        <defs>
          <pattern id={`p-${id}`} width="28" height="28" patternUnits="userSpaceOnUse" patternTransform={`rotate(${h % 90})`}>
            <path d="M0 14h28" stroke={fg} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#p-${id})`} />
      </svg>
      <span className="absolute right-4 top-1/2 -translate-y-1/2 select-none font-display text-[72px] font-extrabold leading-none tracking-tighter" style={{ color: fg, opacity: 0.9 }}>{mono}</span>
    </div>
  );
}

/** University photo with a gradient for text on top. */
export function UniPhoto({ id, className = "", alt = "" }: { id: string; className?: string; alt?: string }) {
  return (
    <div className={`on-photo relative overflow-hidden bg-soft ${className}`}>
      {HAS_PHOTO.has(id) ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={photo(id)} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"><UniCover id={id} /></div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-paper/95 via-paper/20 to-transparent" />
    </div>
  );
}
