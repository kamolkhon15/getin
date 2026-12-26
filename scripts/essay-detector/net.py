import torch,time,sys,random,numpy as np,pandas as pd,math,argparse
from transformers import AutoTokenizer,AutoModelForSequenceClassification as M
a=argparse.ArgumentParser();a.add_argument('model');a.add_argument('out');a.add_argument('--lang',default='en');a.add_argument('--n',type=int,default=10**9);a.add_argument('--ep',type=int,default=1);a.add_argument('--lr',type=float,default=5e-5);a.add_argument('--threads',type=int,default=4);a.add_argument('--len',type=int,default=256)
def batches(L,bs,rnd):
    i=list(range(len(L)));rnd.shuffle(i);out=[]
    for j in range(0,len(i),bs*40):
        c=sorted(i[j:j+bs*40],key=lambda x:L[x]);out+=[c[k:k+bs] for k in range(0,len(c),bs)]
    rnd.shuffle(out);return out
def train(m,k,texts,y,w=None,ep=1,lr=5e-5,bs=16,mx=256,seed=0,log=True):
    rnd=random.Random(seed);torch.manual_seed(seed);ids=k(list(texts),truncation=True,max_length=mx)['input_ids'];L=[len(x) for x in ids]
    y=torch.tensor(np.asarray(y),dtype=torch.float32);w=torch.ones(len(y)) if w is None else torch.tensor(np.asarray(w),dtype=torch.float32)
    nd=[p for n,p in m.named_parameters() if 'bias' in n or 'LayerNorm' in n];dd=[p for n,p in m.named_parameters() if not('bias' in n or 'LayerNorm' in n)]
    o=torch.optim.AdamW([{'params':dd,'weight_decay':.01},{'params':nd,'weight_decay':0}],lr=lr);tot=ep*math.ceil(len(y)/bs)
    s=torch.optim.lr_scheduler.LambdaLR(o,lambda i:min((i+1)/(.06*tot+1),max(0.02,(tot-i)/tot)));m.train();st=0;run=0;t0=time.time()
    for e in range(ep):
        for b in batches(L,bs,rnd):
            x=k.pad({'input_ids':[ids[i] for i in b]},return_tensors='pt')
            with torch.autocast('cpu',torch.bfloat16): z=m(**x).logits.float().squeeze(-1)
            l=(torch.nn.functional.binary_cross_entropy_with_logits(z,y[b]*.96+.02,reduction='none')*w[b]).mean()
            l.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1.);o.step();s.step();o.zero_grad();st+=1;run+=l.item()
            if log and st%200==0: print(st,tot,round(run/200,4),int(time.time()-t0),'s',flush=True);run=0
def score(m,k,texts,mx=256,bs=48):
    texts=list(texts);ids=k(texts,truncation=True,max_length=mx)['input_ids'];o=sorted(range(len(ids)),key=lambda i:len(ids[i]));z=np.zeros(len(ids));m.eval()
    with torch.inference_mode(),torch.autocast('cpu',torch.bfloat16):
        for j in range(0,len(o),bs):
            b=o[j:j+bs];z[b]=m(**k.pad({'input_ids':[ids[i] for i in b]},return_tensors='pt')).logits.float().squeeze(-1).numpy()
    return z
def load(n):
    k=AutoTokenizer.from_pretrained(n);return M.from_pretrained(n,num_labels=1,dtype=torch.float32,ignore_mismatched_sizes=True),k
if __name__=='__main__':
    p=a.parse_args();torch.set_num_threads(p.threads);T=pd.read_pickle('T.pkl');E=pd.read_pickle('E.pkl')
    if p.lang!='all': T=T[T.lang==p.lang];E=E[E.lang==p.lang].copy()
    T=T.iloc[:p.n];m,k=load(p.model);train(m,k,T.text,T.y,ep=p.ep,lr=p.lr,mx=p.len);m.save_pretrained(p.out);k.save_pretrained(p.out);E['nn']=score(m,k,E.text,p.len);E.to_pickle(p.out+'.pkl')
