import numpy as np, subprocess, sys
from scipy.signal import lfilter, butter, sosfilt
SR=32000; rng=np.random.default_rng(11)
NT={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def hz(n):
    s=NT[n[0]]; i=1
    while n[i] in '#b': s+=1 if n[i]=='#' else -1; i+=1
    return 440*2**((s+12*(int(n[i:])+1)-69)/12)
def pluck(f,d,g=.996,br=.5,amp=1):
    n=int(SR*d); P=SR/f-.5; N=int(P); fr=P-N; N=max(N,2)
    L=int(SR/f)+1; x=np.zeros(n); b=rng.uniform(-1,1,L); b=lfilter([br],[1,br-1],b); b-=b.mean()
    k=max(1,int(L*.18)); b=b-np.r_[np.zeros(k),b[:-k]]*.7   # point d'attaque près du chevalet
    m=min(L,n); x[:m]=b[:m]; a=np.zeros(N+3); a[0]=1; h=np.convolve([.5,.5],[1-fr,fr])*g**(1 if f>200 else .7); a[N:N+3]-=h
    y=lfilter([1],a,x); e=np.minimum(1,np.arange(n)/40)*np.minimum(1,(n-np.arange(n))/(.05*SR)); return amp*y*e/(np.abs(y).max()+1e-9)
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(n/SR-t)/r))
def flute(f,d,amp=1):
    n=int(SR*(d+.08)); t=np.arange(n)/SR; vib=1+.005*np.sin(2*np.pi*5.2*t)*np.clip((t-.18)*4,0,1); ph=2*np.pi*np.cumsum(f*vib)/SR
    y=np.sin(ph)+.32*np.sin(2*ph)+.12*np.sin(3*ph)+.04*np.sin(4*ph); br=sosfilt(butter(2,[min(f*1.5,9000),min(f*4,14000)],'band',fs=SR,output='sos'),rng.normal(0,1,n))
    return amp*(y*.7+br*.10*np.exp(-t*3)+br*.025)*env(n,.035,.09)
def corde(f,d,amp=1,cut=1800,a=.09,det=.004):
    n=int(SR*(d+.15)); t=np.arange(n)/SR; y=0
    for k in (-1,0,1):
        ph=np.cumsum(f*(1+k*det)*(1+.003*np.sin(2*np.pi*(4.8+.3*k)*t+k)))/SR+rng.uniform(); y=y+2*(ph%1)-1
    y=sosfilt(butter(2,min(cut,f*7+400),'low',fs=SR,output='sos'),y); return amp*y/3*env(n,a,.18)
def cuivre(f,d,amp=1):
    n=int(SR*(d+.1)); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f*(1+.0025*np.sin(2*np.pi*5*t)))/SR; b=np.clip(t/.09,0,1)*(.75+.25*np.exp(-t*3))
    y=sum(np.sin(k*ph)*b**(k*.45)/k**1.15 for k in range(1,9)); return amp*.55*y*env(n,.04,.1)
def tamb(f0=130,f1=58,d=.45,amp=1,br=.25):
    n=int(SR*d); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*28))/SR
    return amp*(np.sin(ph)*np.exp(-t*9)+br*sosfilt(butter(2,1400,'low',fs=SR,output='sos'),rng.normal(0,1,n))*np.exp(-t*45))
def grelot(d=.12,amp=1):
    n=int(SR*d); t=np.arange(n)/SR; return amp*sosfilt(butter(2,6500,'high',fs=SR,output='sos'),rng.normal(0,1,n))*np.exp(-t*38)
class M:
    def __init__(s,bpm,beats): s.b=60/bpm; s.n=int(round(beats*s.b*SR)); s.x=np.zeros((2,s.n)); s.w=np.zeros((2,s.n))
    def add(s,y,beat,pan=0,rev=.3):
        i=(int(beat*s.b*SR)+np.arange(len(y)))%s.n
        for c,g in ((0,np.cos((pan+1)*np.pi/4)),(1,np.sin((pan+1)*np.pi/4))): np.add.at(s.x[c],i,y*g); np.add.at(s.w[c],i,y*g*rev)
    def seq(s,txt,f,start=0,pan=0,rev=.3,leg=1,**k):
        t=start
        for w in txt.replace('|',' ').split():
            n,d=w.split(':'); d=float(d)
            if n!='-': s.add(f(hz(n),d*s.b*leg,**k),t+rng.normal(0,.008),pan,rev)
            t+=d
        return t
    def fin(s,nom,T=1.9):
        m=int(SR*T); t=np.arange(m)/SR; out=s.x.copy()
        for c in (0,1):
            ir=rng.normal(0,1,m)*np.exp(-t*3.4)*np.clip(t/.012,0,1); ir=sosfilt(butter(1,[250,4200],'band',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
            h=np.zeros(s.n); h[:min(m,s.n)]=ir[:s.n]; out[c]+=.9*np.fft.irfft(np.fft.rfft(s.w[c])*np.fft.rfft(h),s.n)   # réverbération circulaire : boucle sans couture
        out/=np.sqrt((out**2).mean())/.13; out=np.tanh(out*1.1)/1.1; mg=int(.3*SR); y=np.concatenate([out[:,-mg:],out,out[:,:mg]],1)
        p=(np.clip(y,-1,1)*32000).astype('<i2').T.tobytes(); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-b:a','88k',f'pg/mus/{nom}.mp3'],input=p,check=True); print(nom,round(s.n/SR,3),'s  pic',np.abs(y).max().round(2))
AC={'Dm':'D3 A3 D4 F4','C':'C3 G3 C4 E4','Am':'A2 E3 A3 C4','G':'G2 D3 G3 B3','F':'F2 C3 F3 A3','Bb':'Bb2 F3 Bb3 D4','Gm':'G2 D3 G3 Bb3','A':'A2 E3 A3 C#4','Em':'E2 B2 E3 G3','B7':'B2 F#3 A3 D#4','Dsus':'D3 A3 D4 G4','Cm':'C3 G3 C4 Eb4'}
AC={k:v.split() for k,v in AC.items()}
def taverne():   # gigue à 6/8, mode de ré ; 1 temps = 1 croche
    A1="D5:2 E5:1 F5:2 D5:1 | E5:2 C5:1 G4:3 | A4:1 B4:1 C5:1 D5:2 A4:1 | C5:2 B4:1 A4:3 | D5:2 E5:1 F5:1 G5:1 F5:1 | E5:2 D5:1 C5:2 E5:1 | D5:1 C5:1 B4:1 C5:2 B4:1 | "
    A=A1+"A4:3 -:3 | "+A1+"D5:4 -:2 |"
    B1="A5:3 G5:2 F5:1 | E5:2 F5:1 G5:3 | F5:2 E5:1 D5:2 C5:1 | D5:2 E5:1 A4:3 | B4:2 D5:1 G5:2 F5:1 | E5:2 C5:1 E5:2 G5:1 | "
    B=B1+"F5:1 E5:1 D5:1 E5:2 C5:1 | A4:4 -:2 | "+B1+"F5:1 E5:1 D5:1 C5:2 E5:1 | D5:4 -:2 |"
    hA="Dm C Am Am Dm C G Am Dm C Am Am Dm C G Dm".split(); hB="F C Dm Am G C Dm Am F C Dm Am G C C Dm".split()
    H=hA+hB+hA; m=M(318,6*len(H))
    m.seq(A,pluck,0,-.25,.35,1.6,amp=.62,br=.6); m.seq(B,flute,96,.2,.45,.95,amp=.36); m.seq(A,flute,192,.2,.45,.92,amp=.30); m.seq(A,pluck,192,-.3,.3,1.5,amp=.42,br=.6)
    for i,c in enumerate(H):
        n=AC[c]; t=i*6
        for o,j,v in ((0,0,.55),(2,2,.28),(3,1,.42),(4,3,.26),(5,2,.26)): m.add(pluck(hz(n[j]),1.3,amp=v,br=.42),t+o+rng.normal(0,.01),.35,.3)
        m.add(tamb(amp=.5),t,0,.2); m.add(tamb(170,95,.25,.24),t+3,0,.2)
        if i%2: m.add(tamb(170,95,.2,.16),t+5,0,.2)
        if i>=16:
            for o in (0,2,3,5): m.add(grelot(amp=.10 if o in(0,3) else .055),t+o,-.4,.2)
        if i%2==0: m.add(corde(hz('D3' if c in('Dm','G') else n[0]),12*m.b,.10,900,.3),t,0,.5)
    m.fin('taverne')
def duel():      # marche tendue à 4/4
    H="Dm Dm Bb C Dm Dm Gm A  Dm C Bb A Dm C Bb A  F C Gm Dm F C A A".split(); m=M(104,4*len(H))
    m1="D4:1.5 E4:.5 F4:1 A4:1 | G4:1.5 F4:.5 E4:1 D4:1 | F4:1.5 G4:.5 A4:1 Bb4:1 | G4:3 -:1 | A4:1.5 G4:.5 F4:1 D4:1 | F4:1 E4:1 D4:1 A3:1 | Bb3:1 D4:1 G4:1 F4:1 | E4:3 -:1 |"
    m2="F5:2 E5:1 D5:1 | E5:2 C5:2 | D5:1.5 C5:.5 Bb4:1 D5:1 | C#5:3 -:1 | F5:1.5 E5:.5 F5:1 A5:1 | G5:2 E5:1 C5:1 | D5:1 F5:1 E5:1 D5:1 | C#5:2 E5:2 |"
    m3="A4:2 C5:1 F5:1 | E5:1.5 D5:.5 C5:2 | Bb4:1 D5:1 G5:1 F5:1 | A5:3 G5:1 | F5:2 A5:1 F5:1 | G5:1.5 F5:.5 E5:2 | E5:1 F5:1 G5:1 E5:1 | C#5:2 A4:2 |"
    m.seq(m1,corde,0,-.2,.45,1,amp=.42,cut=2400); m.seq(m2,flute,32,.2,.5,.95,amp=.33); m.seq(m2.replace('5:','4:').replace('4:','4:'),corde,32,-.3,.45,1,amp=.0) ; m.seq(m3,corde,64,-.2,.45,1,amp=.40,cut=2800); m.seq(m3,flute,64,.25,.5,.95,amp=.20)
    for i,c in enumerate(H):
        n=AC[c]; t=i*4
        for e in range(8): m.add(corde(hz(n[0])*(1 if hz(n[0])<140 else .5),.24*m.b*2*.5,.34 if e%4==0 else .2,700,.012),t+e*.5,.1,.18)
        for e,j in enumerate((0,2,3,2,1,3,2,3)): m.add(pluck(hz(n[j])*2,.9,amp=.20,br=.5),t+e*.5+rng.normal(0,.008),.45,.35)
        for o,v in ((0,.75),(1.5,.35),(2,.55),(3.5,.3)): m.add(tamb(105,46,.6,v,.3),t+o,0,.28)
        for o in (1,3): m.add(tamb(220,150,.14,.20,.8),t+o,-.2,.3)
        for j in (1,2): m.add(corde(hz(n[j]),4*m.b,.085,1100,.35),t,(-.5,.5)[j-1],.6)
    m.fin('duel')
def champion():  # combat de champion, 3+3+2
    H="Em Em C B7 Em G Am B7  G D Em C G D B7 B7  Em C Am B7 Em C B7 Em".split(); AC['D']='D3 A3 D4 F#4'.split(); m=M(138,4*len(H))
    m1="E4:1.5 B4:1.5 A4:1 | G4:1.5 F#4:1.5 E4:1 | G4:1.5 A4:1.5 C5:1 | B4:3 -:1 | E5:1.5 D5:1.5 B4:1 | D5:1.5 B4:1.5 G4:1 | A4:1.5 C5:1.5 E5:1 | D#5:3 -:1 |"
    m2="G5:2 F#5:1 G5:1 | A5:1.5 F#5:1.5 D5:1 | G5:2 E5:1 B4:1 | C5:1.5 D5:1.5 E5:1 | D5:2 G5:1 B5:1 | A5:1.5 G5:1.5 F#5:1 | F#5:1 G5:1 A5:1 F#5:1 | D#5:2 B4:2 |"
    m3="B4:1.5 E5:1.5 G5:1 | E5:1.5 G5:1.5 C5:1 | A4:1.5 C5:1.5 E5:1 | F#5:2 D#5:2 | G5:1.5 F#5:1.5 E5:1 | C5:1.5 E5:1.5 G5:1 | F#5:1 E5:1 D#5:1 F#5:1 | E5:3 -:1 |"
    m.seq(m1,cuivre,0,-.15,.45,.95,amp=.40); m.seq(m2,corde,32,.1,.5,1,amp=.42,cut=3200); m.seq(m2,flute,32,.3,.5,.95,amp=.20); m.seq(m3,cuivre,64,-.15,.45,.95,amp=.40); m.seq(m3,corde,64,.25,.5,1,amp=.26,cut=3000)
    for i,c in enumerate(H):
        n=AC[c]; t=i*4; b=hz(n[0]); b=b/2 if b>120 else b
        for e in range(8): m.add(corde(b,.2*m.b*2*.5,.36 if e in(0,3,6) else .19,800,.01),t+e*.5,.1,.15)
        for o,v in ((0,.85),(1.5,.6),(3,.55),(3.5,.35)): m.add(tamb(115,44,.55,v,.35),t+o,0,.25)
        for e in range(8): m.add(grelot(.07,.07 if e%2 else .035),t+e*.5,.4,.15)
        m.add(tamb(240,170,.14,.28,.9),t+2,-.2,.35)
        for o in (0,1.5,3): 
            for j in (1,2,3): m.add(pluck(hz(n[j]),.7,amp=.17,br=.7),t+o+j*.015,-.5,.3)
        for j in (1,2,3): m.add(corde(hz(n[j]),4*m.b,.075,1400,.25),t,(j-2)*.6,.6)
    m.fin('champion')
import os; os.makedirs('pg/mus',exist_ok=True); taverne(); duel(); champion()
