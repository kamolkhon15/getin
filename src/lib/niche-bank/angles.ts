/** Ways of looking at the same thing. Each student gets the ones that others in the field got least, so equal answers still lead to different ideas. */
export const ANGLES: Record<string, string> = {
  sound: "what it sounds like, and what can be told by ear alone",
  time: "its exact timing: rhythm, delays, what happens first",
  mistake: "the mistakes made there and what they give away",
  unsaid: "a rule everyone follows and nobody has ever said aloud",
  trace: "the traces it leaves behind and what they still tell a day later",
  colour: "colours, shades and marks, and who can tell them apart",
  newcomer: "what an expert notices at once and a newcomer misses",
  copy: "what gets lost when it is copied, retold or taught to the next person",
  map: "where exactly things happen: paths, distances, favourite spots",
  choice: "how a choice is made there and what quietly changes it",
  name: "the words, names and nicknames used for it",
  value: "what it is worth to different people, and in what they pay besides money",
  memory: "what people remember about it compared with what really happened",
  absence: "what changes when one usual part is missing",
  shape: "shapes, folds, patterns and the geometry behind them",
  machine: "what a phone, a camera or an AI gets wrong about it",
  hands: "movements of hands and body that nobody thinks about",
  crowd: "how one is different from many together",
  weather: "how the season, the hour or the weather changes it",
  prediction: "what can be guessed in advance, and who guesses better",
  repair: "how it is fixed, reused or kept going longer than intended",
  border: "the exact point where it stops being one thing and becomes another",
  trust: "how people decide to believe it, or not",
  scale: "what happens when it is made ten times smaller, slower or longer",
};
const IDS = Object.keys(ANGLES);

/** The n angles used least so far; equal ones in random order. */
export function pickAngles(used: Record<string, number>, n: number, not: string[] = [], rnd: () => number = Math.random) {
  return IDS.filter((a) => !not.includes(a)).map((a) => ({ a, s: (used[a] ?? 0) + rnd() * 0.9 })).sort((x, y) => x.s - y.s).slice(0, n).map((x) => x.a);
}
