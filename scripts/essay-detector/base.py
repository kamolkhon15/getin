"""First pass over all English texts."""
import pandas as pd, torch
from net import *

T = pd.read_pickle('T.pkl'); T = T[T.lang == 'en']
m, k = load('nreimers/MiniLM-L6-H384-uncased')
for part, lr, seed in ((T.iloc[:16000], 5e-5, 0), (T.iloc[16000:], 4e-5, 3)):
    train(m, k, part.text, part.y, lr=lr, seed=seed)
m.save_pretrained('base'); k.save_pretrained('base')
