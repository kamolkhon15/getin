"""Honest numbers: every text is scored by a model that has not seen it. Writes held-out scores to oof.json (python cv.py)."""
import json, random, re
import numpy as np, pandas as pd, scipy.sparse as sp
from joblib import Parallel, delayed
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from prep import cut, toks

R = random.Random(5)

def grams(t):
    w = toks(t)
    return w + [a + " " + b for a, b in zip(w, w[1:])]

def load():
    d, e = pd.read_pickle("train.pkl"), pd.read_pickle("eval.pkl")
    d = d[~d.src.isin(["a_text-davinci-003", "a_falcon_180b_v1"])].sample(24000, random_state=3)
    # Reddit posts and their GPT-5 mini versions: first-person writing.
    rows = []
    for r in pd.read_parquet("data/tw.parquet").itertuples():
        if 80 <= len(r.output.split()) <= 900:
            rows.append((cut(r.output, R), 0, "h_reddit"))
            c = [c for c in r.completions if c["k"] == 4] or list(r.completions)
            if len(c[0]["text"].split()) >= 80: rows.append((cut(c[0]["text"], R), 1, "a_reddit"))
    base = pd.concat([d, pd.DataFrame(rows, columns=["text", "y", "src"])])
    # Admission and TOEFL essays, the closest to what students check here.
    dom = e[e.src.isin(["Real College Essays", "coll85", "Fake College Essays - GPT3", "Fake College Essays - GPT3 Prompt Engineered", "Real TOEFL", "Fake TOEFL - GPT4 - PE"])].copy()
    dom = dom[~dom.text.str.lower().str.replace(r"\W+", "", regex=True).str[:120].duplicated()].reset_index(drop=True)
    # School essays by models of late 2026, and personal stories by Claude Opus 5.6.
    new = pd.read_csv("data/drop_ai.csv")[["model", "text"]]
    stories = [t.strip() for t in open("stories.txt").read().split("###")]
    return base, dom, new, stories

def counts(X):
    X = X.tocsr().astype(np.float64)
    X.data = 1 + np.log(X.data)
    return sp.diags(1 / np.maximum(np.sqrt(np.asarray(X.multiply(X).sum(1)).ravel()), 1e-9)) @ X

def fit(base, dom, new, stories, C=1, K=8000):
    extra = [(w, y, 6) for t, y in zip(dom.text, dom.y) for w in [t] + [cut(t, R) for _ in range(6)]]
    extra += [(w, 1, 6) for t in new for w in (t, cut(t, R), cut(t, R))]
    extra += [(w, 1, 6) for t in stories for w in [t] * 10 + [cut(t, R) for _ in range(20)]]
    x, y, weight = zip(*extra)
    cv = CountVectorizer(analyzer=grams, min_df=40, dtype=np.float32)
    A = cv.fit_transform(list(base.text) + list(x))
    keep = np.sort(np.argsort(-np.asarray((A > 0).mean(0)).ravel())[:K])
    c = LogisticRegression(C=C, max_iter=200, tol=1e-3).fit(counts(A[:, keep]), np.r_[base.y.values, y], sample_weight=np.r_[np.ones(len(base)), weight])
    return cv, keep, c

def score(m, texts):
    cv, keep, c = m
    return c.decision_function(counts(cv.transform(texts)[:, keep]))

if __name__ == "__main__":
    base, dom, new, stories = load()
    models = sorted(new.model.unique())
    held = base[base.src == "h_persuade_corpus"].sample(800, random_state=2)
    fold = np.random.RandomState(1).permutation(len(dom)) % 4
    def run(f):
        # Each fold also hides one whole AI model, a quarter of the stories and of the held-out school essays.
        hs = held.iloc[f::4]
        m = fit(base[~base.index.isin(hs.index) | (base.src != "h_persuade_corpus")], dom[fold != f], new[new.model != models[f]].text, [s for i, s in enumerate(stories) if i % 4 != f])
        out = [(t, s, "real" if y == 0 else "ai") for t, s, y in zip(dom.text[fold == f], dom.src[fold == f], dom.y[fold == f])]
        out += [(t, models[f], "ai") for t in new[new.model == models[f]].text] + [(t, "stories", "ai") for t in stories[f::4]] + [(t, "school", "real") for t in hs.text]
        return [{"t": t, "s": s, "k": k, "z": float(z)} for (t, s, k), z in zip(out, score(m, [o[0] for o in out]))]
    json.dump([r for part in Parallel(4)(delayed(run)(f) for f in range(4)) for r in part], open("oof.json", "w"))
