"""Network, cross-validated on the same folds. Needs base/ from base.py."""
import sys,random,numpy as np,pandas as pd,torch
from nn import *
import cv_words as V, cut as B
torch.set_num_threads(4);E=V.E
def dom(f):
    d=E[(E.fold>=0)&(E.fold!=f)];R=random.Random(f);X=[]
    for t,y,s in zip(d.text,d.y,d.src):
        n=2 if s[0]=='L' else 1
        X+=[(t,y,1.5)]+[(B.cut(t,R),y,1.5) for _ in range(n)]
    o=V.T;o=pd.concat([o[o.src=='own'].sample(250,random_state=1),o[o.src!='own'].sample(2250,random_state=2)])
    return X+[(t,y,1.) for t,y in zip(o.text,o.y)]
if __name__=='__main__':
    Z=[]
    for f in range(4):
        m,k=load('base');X=dom(f);print('fold',f,len(X),flush=True)
        train(m,k,[x[0] for x in X],[x[1] for x in X],[x[2] for x in X],ep=1,lr=4e-5,seed=f)
        # own fold plus, for all folds, the untouched tests
        z=score(m,k,E.text) if f==0 else np.full(len(E),np.nan);i=np.where((E.fold==f)|(E.src.isin(['stories opus-5.6']))|E.src.str.startswith('W '))[0]
        if f: z[i]=score(m,k,E.text.iloc[i])
        Z.append(z);np.save('cv_net.npy',np.array(Z))
    Z=np.array(Z);out=np.nanmean(Z,0);m=E.fold.values>=0;out[m]=Z[E.fold.values[m],np.where(m)[0]];E['nn']=out;E.to_pickle('cv_net.pkl');print('DONE')
