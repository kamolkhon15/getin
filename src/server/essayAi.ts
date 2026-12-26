import { readFile } from "node:fs/promises";
import path from "node:path";
import type { InferenceSession } from "onnxruntime-web";

/**
 * The second half of the AI check: a small network (MiniLM, 23 MB) fine-tuned on human and AI essays. It runs inside our own
 * server, so it is free, has no daily limit and sends the text to nobody. The browser joins its answer with the word model
 * (src/lib/essayDetect.ts). English only. How it was trained: scripts/essay-detector.
 */
const DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "src/server/essay-ai");
const CLS = 101, SEP = 102, UNK = 100;
/** Word pieces the network reads at once, and how many such windows a long essay gets. */
const SIZE = 254, WINDOWS = 4;

interface Net { ort: typeof import("onnxruntime-web"); session: InferenceSession; vocab: Map<string, number> }
const g = globalThis as unknown as { __essayAi?: Promise<Net> };
function net() {
  g.__essayAi ??= (async () => {
    const [ort, model, words] = await Promise.all([import("onnxruntime-web/wasm"), readFile(path.join(DIR, "model.onnx")), readFile(path.join(DIR, "vocab.txt"), "utf8")]);
    ort.env.wasm.numThreads = 1;
    const session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
    return { ort, session, vocab: new Map(words.split("\n").map((w, i) => [w, i])) };
  })().catch((e) => { g.__essayAi = undefined; throw e; });
  return g.__essayAi;
}

/** BERT's uncased word pieces. */
export function pieces(text: string, vocab: Map<string, number>) {
  const out: number[] = [];
  const words = text.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "").match(/[\p{P}$+<=>^`|~]|[^\s\p{P}$+<=>^`|~]+/gu) ?? [];
  for (const w of words) {
    const ids: number[] = [];
    let from = 0;
    while (from < w.length) {
      let to = w.length, id: number | undefined;
      for (; to > from; to--) if ((id = vocab.get((from ? "##" : "") + w.slice(from, to))) !== undefined) break;
      if (id === undefined || w.length > 100) { ids.splice(0, ids.length, UNK); break; }
      ids.push(id);
      from = to;
    }
    out.push(...ids);
  }
  return out;
}

/** How much the text (already cleaned by `cleanText`) reads like AI: above zero means more like AI than not. */
export async function aiScore(text: string) {
  const { ort, session, vocab } = await net();
  const ids = pieces(text, vocab);
  const n = ids.length <= SIZE ? 1 : Math.max(2, Math.min(WINDOWS, Math.round(ids.length / SIZE + 0.2)));
  const end = Math.min(ids.length, SIZE * WINDOWS) - SIZE;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const at = n === 1 ? 0 : Math.round((i * end) / (n - 1));
    const part = BigInt64Array.from([CLS, ...ids.slice(at, at + SIZE), SEP], BigInt);
    const dims = [1, part.length];
    const r = await session.run({ ids: new ort.Tensor("int64", part, dims), mask: new ort.Tensor("int64", new BigInt64Array(part.length).fill(BigInt(1)), dims) });
    sum += Number(r.z.data[0]);
  }
  return sum / n;
}
