"""Builds T.pkl (training texts) and E.pkl (test texts, never in training). Cleaning in norm() must match cleanText in src/lib/essayDetect.ts."""
import re,json,random,unicodedata,pandas as pd,numpy as np
D='data/';O='data/';R=random.Random(11)
def norm(t):
    t=unicodedata.normalize('NFKC',str(t)).replace('\u2019',"'").replace('\u2018',"'").replace('\u02bb',"'")
    t=re.sub('[\u201c\u201d\u201e\u00ab\u00bb]','"',t).replace('\u200b','').replace('\u00ad','')
    t=re.sub(r'(?m)^\s*(?:#{1,6}\s+.*|[-*_]{3,}\s*)$','',t);t=re.sub(r'\*\*|__|`','',t);t=re.sub(r'(?m)^\s*[-*•]\s+','',t)
    t=re.sub(r'\s*[\u2014\u2013]\s*|\s+-+\s+',' - ',t)
    return re.sub(r'\s+',' ',t).strip()
def cut(t,n=None):
    n=n or R.choice([90,120,170,220,280,350]);s=re.split(r'(?<=[.!?])\s+',t);w=len(t.split())
    i=R.randrange(max(1,len(s)*2//3)) if w>n*1.3 else 0
    out=[];c=0
    for x in s[i:]:
        out.append(x);c+=len(x.split())
        if c>=n:break
    r=' '.join(out);
    return ' '.join(r.split()[:420]) if len(r.split())>=70 else ' '.join(t.split()[:n+40])
def typo(t):
    w=t.split()
    for _ in range(max(1,len(w)//R.choice([25,40,60]))):
        i=R.randrange(len(w));x=w[i]
        if len(x)>4 and x.isalpha():
            j=R.randrange(1,len(x)-1);w[i]=R.choice([x[:j]+x[j+1:],x[:j]+x[j+1]+x[j]+x[j+2:],x[:j]+x[j]+x[j:]])
        elif R.random()<.3 and x.endswith(','): w[i]=x[:-1]
    return ' '.join(w)
rows=[];ev=[]
def add(ts,y,lang,src,gen='human',k=1,aug=.12):
    for i,t in enumerate(ts):
        t=norm(t)
        if len(t.split())<75: continue
        for _ in range(k):
            x=cut(t)
            if y and R.random()<aug: x=typo(x)
            rows.append((x,y,lang,src,gen))
def test(ts,y,lang,src): ev.extend((norm(t),y,lang,src) for t in ts if len(norm(t).split())>=75)
sam=lambda s,n:list(s.sample(min(n,len(s)),random_state=3))
# school essays
p=pd.read_csv(D+'persuade.csv',low_memory=False);col=[c for c in p.columns if 'full_text' in c][0];p=p.drop_duplicates(col)[col].dropna().sample(frac=1,random_state=5)
key=lambda t:re.sub(r'\W+','',norm(t).lower())[:100]
w=pd.read_parquet(D+'wasit.parquet');w=w[w.text.notna()];bad={key(t) for t in w.text}
p=p[~p.map(key).isin(bad)]
test(p[:1000],0,'en','school');add(p[1000:7500],0,'en','persuade')
ie=pd.read_parquet(O+'ielts.parquet');test(sam(ie[ie.overall_band<=6].essay_text.iloc[-600:],300),0,'en','ielts<=6');add(sam(ie[ie.overall_band<=6].essay_text.iloc[:-600],2200),0,'en','ielts')
g=pd.read_parquet(D+'gb_train.parquet');g.label=g.label.astype(str);add(g[g.label=='6'].text,0,'en','gb',k=2);[add(g[g.label==l].text.iloc[:400],1,'en','gb',f'gb{l}') for l in '012345']
t=pd.read_pickle('tldr.pkl').sample(6000,random_state=1).text;test(t[:500],0,'en','posts');add(t[500:],0,'en','tldr')
h=lambda f:pd.read_parquet(O+f'h2_hape2-text_{f}.parquet').dropna()
G={'blog':1,'fic':1,'spok':.35,'news':.6,'acad':.3,'tvm':.05}
def hap(f,y,n,gen='human'):
    d=h(f);k=d.doc_id.str.split('_').str[0].map(G).fillna(.2);d=d[[R.random()<x for x in k]];add(sam(d.text,n),y,'en','hape',gen)
hap('chunk_1',0,3500);hap('chunk_2',0,3500)
for m,n in [('claude-haiku-4-5-20251001',1700),('gpt-5-mini-2025-08-07',1700),('gpt-4o-2024-08-06',1300),('gpt-4o-mini-2024-07-18',600),('Meta-Llama-3-70B-Instruct',600),('gemma-2-27b-it',600)]: hap(m,1,n,m)
# LLMTrace
def lt(f):
    d=pd.DataFrame(json.loads(l) for l in open(D+f'lt_{f}.jsonl'));d['n']=d.text.str.split().str.len();d=d[(d.n>=75)&(d.data_type!='poetry')&(d.data_type!='paper_abstract')];d.lang=d.lang.map({'eng':'en','ru':'ru'});return d
a,b=lt('train'),lt('test');print(a.groupby(['lang','label','data_type']).size().to_string());print(a[a.label=='ai'].groupby(['lang','model']).size().to_string())
for lang,nh,na in [('en',5000,5000),('ru',15000,15000)]:
    q=a[a.lang==lang];hu=q[q.label=='human'];ai=q[q.label=='ai']
    I=re.compile(r'\b(?:I|my)\b' if lang=='en' else r'\b(?:[Яя]|мне|меня|мой|моя)\b');cnt=lambda s:s.map(lambda t:len(I.findall(t)))
    f=cnt(hu.text)>=3;add(sam(hu[f].text,int(nh*.6)),0,lang,'llmtrace');add(sam(hu[~f].text,int(nh*.4)),0,lang,'llmtrace')
    f=cnt(ai.text)>=3
    for q2,n in [(ai[f],int(na*.6)),(ai[~f],int(na*.4))]:
        for m,z in q2.sample(min(n,len(q2)),random_state=2).groupby('model'): add(z.text,1,lang,'llmtrace',m)
    q=b[b.lang==lang];f=cnt(q.text)>=3
    for y,l in((0,'human'),(1,'ai')):
        test(sam(q[(q.label==l)&f].text,700),y,lang,f'trace-{lang}-I-{l}');test(sam(q[(q.label==l)&~f].text,500),y,lang,f'trace-{lang}-other-{l}')
# stories by late-2026 models
def lat(fs):
    d=pd.concat([pd.read_parquet(D+f+'.parquet') for f in fs]);return d[(d.role=='author')&d.stage.str.match('P0|R')&(d.status=='ok')]
add(lat(['opus55','opus55c']).model_response,1,'en','stories','opus55',k=2);add(lat(['qwen38']).model_response,1,'en','stories','qwen38',k=2)
test(lat([f'gpt55_{i}' for i in(1,2,3,4)]).model_response,1,'en','stories gpt-5.5')
add([[m['content'] for m in json.loads(l)['messages'] if m['role']=='assistant'][0] for l in open(D+'sonnet46.jsonl')],1,'en','stories','sonnet46',k=2)
add([json.loads(l)['response'] for l in open(D+'gem3.jsonl')][:1500],1,'en','stories','gem3')
sp=lambda f:[x.strip() for x in open(f).read().split('###')]
add(sp('stories-train.txt'),1,'en','own','opus56',k=20)
test(sp('stories.txt'),1,'en','stories opus-5.6');test(sp('stories-ru.txt'),1,'ru','stories opus-5.6 ru')
d=pd.read_csv(O+'drop_ai.csv')
for m,z in d.groupby('model'): test(z.text,1,'en','drop '+m)
for x in json.load(open(O+'liang.json')): test([x['text']],int(x['kind']!='Human-Written'),'en','L '+x['name'])
c=pd.read_csv(O+'coll.csv');test(c.Essay.dropna(),0,'en','coll85')
w=w[w.lang=='en']
for (l,gr),z in w.groupby([w.label.astype(str),w.group.astype(str)]): test(z.text,int(l!='human'),'en','W '+gr)
T=pd.DataFrame(rows,columns=['text','y','lang','src','gen']);E=pd.DataFrame(ev,columns=['text','y','lang','src'])
E=E[~E.text.map(key).duplicated()];ks=set(E.text.map(key));n=len(T);T=T[~T.text.map(key).isin(ks)];print('leak removed',n-len(T))
T=T.sample(frac=1,random_state=1).reset_index(drop=True);T.to_pickle('T.pkl');E.reset_index(drop=True).to_pickle('E.pkl')
print(T.groupby(['lang','y','src']).size().to_string());print(E.groupby(['lang','y','src']).size().to_string())
