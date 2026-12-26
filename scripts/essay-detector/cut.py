import re
def cut(t,R,n=None):
    n=n or R.choice([90,120,170,220,280,350]);s=re.split(r'(?<=[.!?])\s+',t);w=len(t.split())
    i=R.randrange(max(1,len(s)*2//3)) if w>n*1.3 else 0
    out=[];c=0
    for x in s[i:]:
        out.append(x);c+=len(x.split())
        if c>=n:break
    r=' '.join(out);
    return ' '.join(r.split()[:420]) if len(r.split())>=70 else ' '.join(t.split()[:n+40])
