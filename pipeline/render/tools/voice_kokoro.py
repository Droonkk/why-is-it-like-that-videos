# usage: python3 voice_kokoro.py page.html out_prefix [voice] [speed]
# Natural voice with Kokoro. Writes out_prefix.wav (24 kHz mono) and out_prefix.json (start/end per line)
import re, sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import os
D=os.environ.get('KOKORO_DIR','/tmp/claude-0/s/906243221346/scratchpad/kokoro/').rstrip('/')+'/'
page,out=sys.argv[1],sys.argv[2]
voice=sys.argv[3] if len(sys.argv)>3 else 'af_heart'
speed=float(sys.argv[4]) if len(sys.argv)>4 else 0.92
k=Kokoro(D+'kokoro-v1.0.onnx',D+'voices-v1.0.bin')
src=open(page).read()
lines=re.findall(r'^ \["(.*?)","\w+"',src,re.M)
m=re.search(r'window\.PRON=(\{.*?\});',src)
PRON=json.loads(m.group(1)) if m else {}
def say(s):
    for a,b in PRON.items(): s=re.sub(r'(?<!\w)'+re.escape(a)+r'(?!\w)',b,s)
    return s
LEAD,GAP=0.2,0.38
parts=[];t=LEAD;timing=[];sr=24000
parts.append(np.zeros(int(LEAD*sr),np.float32))
for s in lines:
    a,sr=k.create(say(s).replace('…','.'),voice=voice,speed=speed,lang='en-us')
    a=a.astype(np.float32)
    # trim silence the model adds at the edges, so timings are tight
    nz=np.where(np.abs(a)>0.01)[0]
    a=a[max(0,nz[0]-240):nz[-1]+1200] if len(nz) else a
    d=len(a)/sr;timing.append([round(t,3),round(t+d,3)])
    parts+= [a,np.zeros(int(GAP*sr),np.float32)];t+=d+GAP
x=np.concatenate(parts);x=x/np.max(np.abs(x))*0.89
sf.write(out+'.wav',x,sr);json.dump(timing,open(out+'.json','w'))
print(voice,speed,len(lines),'lines',round(t,2),'s')
