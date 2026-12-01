import json, difflib, re
from pocketsphinx import Decoder
raw=open('narr16k.raw','rb').read(); SR=16000; dur=len(raw)/2/SR
W=json.load(open('words.json')); words=W['words']; line_of=W['line_of']; spoken=W['spoken']
import os
asr=json.load(open('asr.json')) if os.path.exists('asr.json') else []
d=Decoder(samprate=16000) if not asr else None
win=8.0; t=0.0 if not asr else 1e9
while t<dur:
    a=int(t*SR)*2; b=int(min(dur,t+win)*SR)*2
    d.start_utt(); d.process_raw(raw[a:b],full_utt=True); d.end_utt()
    for s in (d.seg() or []):
        w=re.sub(r'\(\d+\)$','',s.word)
        if w.startswith('<') or w.startswith('[') or w in ('(NULL)',): continue
        asr.append((w, t+s.start_frame/100, t+(s.end_frame+1)/100))
    t+=win
json.dump(asr,open('asr.json','w'))
print('asr words',len(asr))
# DP alignment script words vs asr words
n,m=len(words),len(asr)
def sim(a,b):
    if a==b: return 2.0
    r=difflib.SequenceMatcher(None,a,b).ratio()
    return 1.0 if r>=0.75 else (-0.6 if r<0.4 else -0.2)
G=-0.45
import numpy as np
S=np.zeros((n+1,m+1)); B=np.zeros((n+1,m+1),dtype=np.int8)
S[1:,0]=G*np.arange(1,n+1); S[0,1:]=G*np.arange(1,m+1)
for i in range(1,n+1):
    wi=words[i-1]
    for j in range(1,m+1):
        c=[S[i-1,j-1]+sim(wi,asr[j-1][0]), S[i-1,j]+G, S[i,j-1]+G]
        k=int(np.argmax(c)); S[i,j]=c[k]; B[i,j]=k
i,j=n,m; match={}
while i>0 and j>0:
    k=B[i,j]
    if k==0:
        if sim(words[i-1],asr[j-1][0])>=1.0: match[i-1]=j-1
        i-=1; j-=1
    elif k==1: i-=1
    else: j-=1
print('anchored script words',len(match),'of',n)
# times: anchors -> interpolate by word index
st=[None]*n; en=[None]*n
for i,j in match.items(): st[i]=asr[j][1]; en[i]=asr[j][2]
idx=[i for i in range(n) if st[i] is not None]
import bisect
for i in range(n):
    if st[i] is None:
        k=bisect.bisect_left(idx,i)
        if k==0: a=idx[0]; st[i]=max(0,st[a]-0.3*(a-i)); en[i]=st[i]+0.25
        elif k==len(idx): a=idx[-1]; st[i]=min(dur,en[a]+0.3*(i-a)); en[i]=st[i]+0.25
        else:
            a,b=idx[k-1],idx[k]; f=(i-a)/(b-a); st[i]=en[a]+(st[b]-en[a])*f; en[i]=st[i]+(st[b]-en[a])/(b-a)
lines=[]
for li,txt in enumerate(spoken):
    ids=[i for i in range(n) if line_of[i]==li]
    if not ids: continue
    anch=sum(1 for i in ids if i in match)
    lines.append({'i':li,'text':txt,'start':round(st[ids[0]],2),'end':round(en[ids[-1]],2),'anch':f'{anch}/{len(ids)}'})
json.dump({'words':[{'w':words[i],'s':round(st[i],2),'e':round(en[i],2),'line':line_of[i],'anchor':i in match} for i in range(n)],'lines':lines,'dur':dur},open('timing.json','w'),indent=0)
for l in lines: print(f"{l['start']:7.2f}-{l['end']:7.2f} [{l['anch']:>5}] {l['text'][:70]}")
