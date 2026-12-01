import sys, re, json, time
from pocketsphinx import Decoder, get_model_path
lines=[l.strip() for l in open('script.txt').read().split('\n')]
skip={'HOOK','ENDING',''}
spoken=[]
for i,l in enumerate(lines):
    if i<2 or l in skip: continue
    spoken.append(l)
nums={'1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven'}
def norm(s):
    s=s.replace('…',' ').replace('’',"'").replace('TV',' tv ')
    s=re.sub(r'RULE (\d)',lambda m:'rule '+nums[m.group(1)],s)
    s=s.lower()
    s=re.sub(r"[^a-z' ]",' ',s)
    return [w.strip("'") for w in s.split() if w.strip("'")]
dic={}
for l in open(get_model_path()+'/en-us/cmudict-en-us.dict'):
    w=l.split()[0]; dic.setdefault(re.sub(r'\(\d+\)$','',w),1)
words=[]; line_of=[]
for li,l in enumerate(spoken):
    for w in norm(l): words.append(w); line_of.append(li)
oov=sorted(set(w for w in words if w not in dic))
print('words',len(words),'OOV',oov)
json.dump({'spoken':spoken,'words':words,'line_of':line_of},open('words.json','w'))
if oov and '--force' not in sys.argv: sys.exit(0)
d=Decoder(samprate=16000, bestpath=False)
PR={'glitching':'G L IH CH IH NG','unplugging':'AH N P L AH G IH NG','tv':'T IY V IY'}
for w in oov: d.add_word(w,PR[w],True)
d.set_align_text(' '.join(words))
raw=open('narr16k.raw','rb').read()
t=time.time(); d.start_utt(); d.process_raw(raw,full_utt=True); d.end_utt(); print('aligned in',round(time.time()-t,1),'s')
segs=[(s.word,s.start_frame/100,(s.end_frame+1)/100) for s in d.seg()]
json.dump(segs,open('segs.json','w'))
ws=[s for s in segs if s[0] not in ('<s>','</s>','<sil>','(NULL)')]
print('aligned words',len(ws)); print(ws[:12]); print(ws[-8:])
