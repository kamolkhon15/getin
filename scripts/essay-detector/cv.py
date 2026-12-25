import pandas as pd,numpy as np,sys,random,os,pickle
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from joblib import Parallel,delayed
from prep import toks,cut
import scipy.sparse as sp
def an(t):
    w=toks(t); return w+[a+' '+b for a,b in zip(w,w[1:])]
d=pd.read_pickle('train.pkl');e=pd.read_pickle('eval.pkl')
d=d[~d.src.isin(['a_text-davinci-003','a_falcon_180b_v1'])].sample(24000,random_state=3)
dom=e[e.src.isin(['Real College Essays','coll85','Fake College Essays - GPT3','Fake College Essays - GPT3 Prompt Engineered','Real TOEFL','Fake TOEFL - GPT4 - PE'])].copy()
dom['k']=dom.text.str.lower().str.replace(r'\W+','',regex=True).str[:120]; print('dups',dom.k.duplicated().sum()); dom=dom.drop_duplicates('k').reset_index(drop=True)
R=random.Random(5)
def windows(t,n=6): return [t]+[cut(t,R) for _ in range(n)]
def l2(X): return sp.diags(1/np.maximum(np.sqrt(np.asarray(X.multiply(X).sum(1)).ravel()),1e-9))@X
def pr(X): X=X.tocsr().astype(np.float64);X.data=1+np.log(X.data);return l2(X)
def fit(trd,trdom,C,wd,K,seed=0):
    aug=[(w,y) for t,y in zip(trdom.text,trdom.y) for w in windows(t)]
    texts=list(trd.text)+[a for a,_ in aug];y=np.r_[trd.y.values,[b for _,b in aug]]
    sw=np.r_[np.ones(len(trd)),np.full(len(aug),wd)]
    cv=CountVectorizer(analyzer=an,min_df=40,dtype=np.float32);A=cv.fit_transform(texts)
    df=np.asarray((A>0).mean(0)).ravel();keep=np.sort(np.argsort(-df)[:K]);X=pr(A[:,keep])
    c=LogisticRegression(C=C,max_iter=150,tol=1e-3).fit(X,y,sample_weight=sw)
    return cv,keep,c
def score(m,texts): cv,keep,c=m;return c.decision_function(pr(cv.transform(texts)[:,keep]))
if __name__=='__main__':
    fold=np.random.RandomState(1).permutation(len(dom))%4
    def run(C,wd,K,f):
        m=fit(d,dom[fold!=f],C,wd,K);return f,score(m,dom.text[fold==f])
    for C,wd,K in ((1,6,5000),(4,6,5000)):
        z=np.zeros(len(dom))
        for f,s in Parallel(4)(delayed(run)(C,wd,K,f) for f in range(4)): z[fold==f]=s
        dom['z']=z;print('\nC',C,'wd',wd,'K',K,'AUC all',round(roc_auc_score(dom.y,z),4),'college',round(roc_auc_score(*[dom[dom.src.str.contains('ollege|coll')][k] for k in('y','z')]),4))
        print(dom.groupby('src').z.describe(percentiles=[.05,.1,.5,.9,.95,.98]).round(2).drop(columns=['mean','std']).to_string())
