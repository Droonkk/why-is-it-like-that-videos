# usage: python3 music.py out.wav seconds [seed]
# Original calm ambient bed: warm pad chords + soft sparse bell notes + reverb. Royalty-free (generated).
import sys, numpy as np, soundfile as sf
out,dur=sys.argv[1],float(sys.argv[2]);seed=int(sys.argv[3]) if len(sys.argv)>3 else 3
sr=44100;n=int(dur*sr);t=np.arange(n)/sr;rng=np.random.default_rng(seed)
f=lambda m:440*2**((m-69)/12)
L=np.zeros(n);R=np.zeros(n)
# Cmaj9 - Am9 - Fmaj7 - Gsus2, 5s each
chords=[[48,55,64,67,74],[45,52,60,64,71],[41,53,57,64,69],[43,50,57,62,67]]
CL=5.0
def env(start,length,att=1.6,rel=2.2):
    e=np.zeros(n);a=int(start*sr);b=min(n,int((start+length+rel)*sr))
    if a>=n:return e
    tt=(np.arange(a,b)-a)/sr
    up=np.clip(tt/att,0,1);down=np.clip((start+length+rel-(tt+start))/rel,0,1)
    e[a:b]=np.minimum(up,down)**1.5;return e
i=0;s=0.0
while s<dur:
    ch=chords[i%4];e=env(s,CL)
    for m in ch:
        for det,pan in((-0.11,0.3),(0.11,0.7)):
            fr=f(m)*(1+det/100*2)
            w=np.sin(2*np.pi*fr*t)+0.18*np.sin(2*np.pi*2*fr*t)+0.05*np.sin(2*np.pi*3*fr*t)
            g=0.05*(0.75 if m>66 else 1)
            L+=w*e*g*(1-pan);R+=w*e*g*pan
    s+=CL;i+=1
# soft bell notes from C major pentatonic, sparse
pent=[72,74,76,79,81,84]
bt=1.25
for k in range(int(dur/bt)):
    if rng.random()<0.42:
        m=pent[rng.integers(len(pent))];st=k*bt+rng.uniform(0,.15);a=int(st*sr)
        if a>=n:continue
        tt=t[a:]-st;fr=f(m)
        w=(np.sin(2*np.pi*fr*tt)+0.25*np.sin(2*np.pi*2.01*fr*tt))*np.exp(-tt*1.6)*np.clip(tt/0.01,0,1)*0.045
        p=rng.uniform(.3,.7);L[a:]+=w*(1-p);R[a:]+=w*p
# gentle low-pass (one-pole) and reverb (decaying noise impulse)
def lp(x,c=0.12):
    y=np.empty_like(x);acc=0.0
    import scipy.signal as ss
    return ss.lfilter([c],[1,-(1-c)],x)
L,R=lp(L),lp(R)
ir_len=int(2.8*sr);ir_t=np.arange(ir_len)/sr
def rev(x,s):
    ir=np.random.default_rng(s).standard_normal(ir_len)*np.exp(-ir_t*2.3);ir=lp(ir,0.2);ir/=np.sqrt(np.sum(ir**2))
    from scipy.signal import fftconvolve
    return fftconvolve(x,ir)[:n]
L2=0.7*L+0.45*rev(L,11);R2=0.7*R+0.45*rev(R,12)
fade=1 if '--loop' in sys.argv else np.minimum(np.clip(t/1.5,0,1),np.clip((dur-t)/2.5,0,1))
st=np.stack([L2*fade,R2*fade],1);st/=np.max(np.abs(st));st*=0.8
sf.write(out,st.astype(np.float32),sr);print('music',dur,'s')
