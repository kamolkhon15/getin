"""Final word models, English and Russian."""
import json,sys,numpy as np,pandas as pd
import cv_words as CB
from cv_words import *
A0=pd.read_pickle('T.pkl')
def dump(cv,keep,c,path):
    w=c.coef_[0];s=float(np.abs(w).max()/127);v=np.array(cv.get_feature_names_out())[keep]
    json.dump({'v':[str(x) for x in v],'w':np.round(w/s).astype(int).tolist(),'s':round(s,6),'b':round(float(c.intercept_[0]),4)},open(path,'w'),ensure_ascii=False,separators=(',',':'))
def score(path,texts):
    M=json.load(open(path));cv=CountVectorizer(analyzer=grams(2),vocabulary={v:i for i,v in enumerate(M['v'])},dtype=np.float32)
    return cnt(cv.transform(texts))@(np.array(M['w'])*M['s'])+M['b']
if __name__=='__main__':
    X,Y,W=domain(-9,6,25,20,3);b=CB.T;cv=CountVectorizer(analyzer=grams(2),min_df=30,dtype=np.float32);A=cv.fit_transform(list(b.text)+X)
    keep=np.sort(np.argsort(-np.asarray((A>0).mean(0)).ravel())[:20000]);c=LogisticRegression(C=1,max_iter=300,tol=2e-3).fit(cnt(A[:,keep]),np.r_[b.y,Y],sample_weight=np.r_[np.where(b.src=='own',6,1.),W]);dump(cv,keep,c,'../../src/lib/essay-ai-model.json')
    T=A0[A0.lang=='ru'];cv=CountVectorizer(analyzer=grams(2),min_df=20,dtype=np.float32);A=cv.fit_transform(T.text);keep=np.sort(np.argsort(-np.asarray((A>0).mean(0)).ravel())[:8000]);c=LogisticRegression(C=2,max_iter=300,tol=2e-3).fit(cnt(A[:,keep]),T.y);dump(cv,keep,c,'../../src/lib/essay-ai-model-ru.json')
