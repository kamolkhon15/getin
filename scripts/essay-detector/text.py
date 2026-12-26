"""Tokens and text vectors, the same as in src/lib/essayDetect.ts."""
import re, numpy as np, scipy.sparse as sp
TOK=re.compile(r"[^\W\d_]+(?:'[^\W\d_]+)*|[0-9]+|[.,;:!?()\"-]")
def cnt(X):
    X=X.tocsr().astype(np.float64);X.data=1+np.log(X.data);return sp.diags(1/np.maximum(np.sqrt(np.asarray(X.multiply(X).sum(1)).ravel()),1e-9))@X
