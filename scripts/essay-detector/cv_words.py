"""Word model, cross-validated: every AI model of late 2026 and every quarter of the admission essays is hidden in turn."""
import re,json,random,sys,numpy as np,pandas as pd
import warnings;warnings.filterwarnings('ignore')
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from joblib import Parallel,delayed
from text import cnt,TOK
import cut as B
T=pd.read_pickle('T.pkl');T=T[T.lang=='en'];E=pd.read_pickle('E.pkl');E=E[E.lang=='en'].reset_index(drop=True)
LI=[s for s in E.src.unique() if s.startswith('L ')];DR=sorted(s for s in E.src.unique() if s.startswith('drop '))
fold=np.full(len(E),-1);r=np.random.RandomState(1)
for s in LI: i=np.where(E.src==s)[0];fold[i]=r.permutation(len(i))%4
for k,s in enumerate(DR): fold[E.src==s]=k
E['fold']=fold
def grams(n):
    def g(t):
        w=['0' if x[0].isdigit() else x for x in TOK.findall(t.lower())];o=list(w)
        for k in range(2,n+1): o+=[' '.join(x) for x in zip(*[w[i:] for i in range(k)])]
        return o
    return g
def domain(f,w,wh,wd=6,kd=1):
    d=E[(E.fold>=0)&(E.fold!=f)];X=[];Y=[];W=[];R=random.Random(f)
    for t,y,s in zip(d.text,d.y,d.src):
        for x in [t]+[B.cut(t,R) for _ in range(4 if s[0]=='L' else kd)]: X.append(x);Y.append(y);W.append(wh if s in('L Real College Essays',) else wd if s[0]=='d' else w)
    return X,Y,W
def run(f,n,K,C,w,wh,ws,wd=6,kd=1):
    X,Y,W=domain(f,w,wh,wd,kd);b=T;cv=CountVectorizer(analyzer=grams(n),min_df=30,dtype=np.float32)
    A=cv.fit_transform(list(b.text)+X);keep=np.sort(np.argsort(-np.asarray((A>0).mean(0)).ravel())[:K])
    sw=np.r_[np.where(b.src=='own',ws,1.),W]
    c=LogisticRegression(C=C,max_iter=200,tol=2e-3).fit(cnt(A[:,keep]),np.r_[b.y,Y],sample_weight=sw)
    z=c.decision_function(cnt(cv.transform(E.text)[:,keep]));return z
def oof(Z):
    Z=np.array(Z);out=Z.mean(0);m=E.fold.values>=0;out[m]=Z[E.fold.values[m],np.where(m)[0]];return out
if __name__=='__main__':
    cfgs={'e':(2,20000,1,6,25,6,20,3)}
    jobs=[(k,f) for k in cfgs for f in range(4)]
    R=Parallel(4)(delayed(run)(f,*cfgs[k]) for k,f in jobs)
    for k in cfgs: E[k]=oof([r for r,(kk,f) in zip(R,jobs) if kk==k])
    E.to_pickle('cv_words.pkl')
