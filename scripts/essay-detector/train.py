"""Fits the final model on everything and writes src/lib/essay-ai-model.json. Run prep.py first, cv.py shows honest numbers."""
import json
from cv import d, dom, fit, np

cv, keep, c = fit(d, dom, 1, 6, 5000)
w = c.coef_[0]
scale = float(np.abs(w).max() / 127)
voc = [str(v) for v in np.array(cv.get_feature_names_out())[keep]]
with open("../../src/lib/essay-ai-model.json", "w") as f:
    # Zero weights stay: they count towards the length of the text vector.
    json.dump({"v": voc, "w": np.round(w / scale).astype(int).tolist(), "s": round(scale, 6), "b": round(float(c.intercept_[0]), 4)}, f, ensure_ascii=False, separators=(",", ":"))
