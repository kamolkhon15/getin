import re,json,random,pandas as pd,numpy as np
from joblib import Parallel,delayed
D='data/';R=random.Random(7)
TOK=re.compile(r"[a-z]+(?:'[a-z]+)*|[0-9]+|[.,;:!?()\"-]")
def norm(t):
    t=t.replace('\u2019',"'").replace('\u2018',"'").replace('\u201c','"').replace('\u201d','"')
    t=re.sub(r'\s*[\u2014\u2013]\s*|\s+-+\s+',' - ',t); return t.lower()
def toks(t): return ['0' if x[0].isdigit() else x for x in TOK.findall(norm(t))]
def cut(t,r):
    # random window of sentences, 60..500 words
    s=re.split(r'(?<=[.!?])\s+',t.strip()); n=r.choice([80,120,180,250,350,500]); i=r.randrange(max(1,len(s)//3)) if len(t.split())>n*1.3 else 0
    out=[];c=0
    for x in s[i:]:
        out.append(x);c+=len(x.split())
        if c>=n:break
    return ' '.join(out)
if __name__=='__main__':
    rows=[] # text,label,src,doc
    h=lambda f:pd.read_parquet(D+f'h2_hape2-text_{f}.parquet').dropna()
    G={'blog':1,'fic':1,'spok':.6,'news':.6,'acad':.3,'tvm':.15}
    def add(df,label,src,frac):
        for d,t in zip(df.doc_id,df.text):
            g=d.split('_')[0]
            if R.random()<G.get(g,.3)*frac and len(t.split())>50: rows.append((cut(t,R),label,src,d.split('@')[0]))
    add(h('chunk_2'),0,'h_chunk2',1);add(h('chunk_1'),0,'h_chunk1',1)
    for m,f in [('claude-haiku-4-5-20251001',.7),('gpt-5-mini-2025-08-07',.7),('gpt-4o-2024-08-06',.6),('gpt-4o-mini-2024-07-18',.35),('Meta-Llama-3-70B-Instruct',.35),('gemma-2-27b-it',.35),('gemma-2-9b-it',.15),('Meta-Llama-3-8B-Instruct',.15)]: add(h(m),1,'a_'+m,f)
    v=pd.read_csv(D+'v3.csv');v=v[v.text.str.split().str.len()>60]
    for s,n in [('persuade_corpus',7000),('train_essays',1300)]:
        for i,t in enumerate(v[(v.source==s)&(v.label==0)].text.sample(n,random_state=1,replace=False) if n<=((v.source==s)&(v.label==0)).sum() else v[(v.source==s)&(v.label==0)].text): rows.append((cut(t,R),0,'h_'+s,f'{s}{i}'))
    for s,n in [('chat_gpt_moth',1200),('darragh_claude_v7',900),('darragh_claude_v6',500),('nima_gpt4',900),('radekgpt4',150),('llama2_chat',800),('mistral7binstruct_v2',800),('kingki19_palm',600),('Mistral7B_CME_v7',500),('llama_70b_v1',500),('falcon_180b_v1',400),('text-davinci-003',300)]:
        x=v[(v.source==s)&(v.label==1)].text
        for i,t in enumerate(x.sample(min(n,len(x)),random_state=1)): rows.append((cut(t,R),1,'a_'+s,f'{s}{i}'))
    ie=pd.read_parquet(D+'ielts.parquet');ie=ie[(ie.overall_band<=6)]
    print('ielts<=6',len(ie))
    for i,t in enumerate(ie.essay_text.sample(min(2500,len(ie)),random_state=1)):
        if len(t.split())>60: rows.append((cut(t,R),0,'h_ielts',f'ie{i}'))
    d=pd.DataFrame(rows,columns=['text','y','src','doc']);d.to_pickle('train.pkl')
    print(d.groupby(['y','src']).size().to_string(),len(d))
    ev=[]
    for x in json.load(open(D+'liang.json')): ev.append((x['text'],int(x['kind']!='Human-Written'),x['name']))
    c=pd.read_csv(D+'coll.csv')
    for t in c.Essay.dropna(): ev.append((t,0,'coll85'))
    ie2=pd.read_parquet(D+'ielts.parquet');
    for t in ie2[ie2.overall_band>=7].essay_text.sample(400,random_state=2): ev.append((t,0,'ielts7+ (maybe AI)'))
    for f in ('ai_generated_2026-09-29','human_pmc_ccby_nonanglophone'):
        for l in open(D+f'ts_{f}.jsonl'):
            j=json.loads(l);ev.append((j['text'],int(j['label']=='ai'),'ts26_'+j['source'] if j['label']=='ai' else 'pmc'))
    pd.DataFrame(ev,columns=['text','y','src']).to_pickle('eval.pkl')
