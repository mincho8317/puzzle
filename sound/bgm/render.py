import numpy as np,glob,re,subprocess,sys,json,os
from songs import S
SR=44100; rng=np.random.default_rng(3); PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def mid(s): m=re.match(r'([A-G])([#b]?)(-?\d)',s); return PC[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
def chord(c):
    m=re.match(r'([A-G][#b]?)(.*)',c); r=(PC[m[1][0]]+(1 if '#' in m[1] else -1 if 'b' in m[1] else 0))%12
    return r,[r+i for i in {'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11)}[m[2]]]
hz=lambda n:440*2**((n-69)/12)
def ax(d): return np.arange(int(d*SR))/SR
def fade(x,a=.004,r=.02):
    n=min(len(x)//2,int(a*SR)); x[:n]*=np.linspace(0,1,n); n=min(len(x)//2,int(r*SR)); x[-n:]*=np.linspace(1,0,n); return x
def pluck(n,d,br=.5,damp=.996):
    f=hz(n); N=int(round(SR/f-.5)); L=int(d*SR); b=rng.uniform(-1,1,N); 
    for _ in range(int((1-br)*6)): b=(b+np.roll(b,1))/2
    b-=b.mean(); b/=abs(b).max(); out=np.empty(L+N); out[:N]=b; i=N
    while i<L+N: m=min(N,L+N-i); p=out[i-N:i]; q=np.empty(N); q[0]=out[i-N-1] if i>N else p[-1]; q[1:]=p[:-1]; out[i:i+m]=(damp*(.5*p+.5*q))[:m]; i+=m
    r=f/(SR/(N+.5)); L=int(L/r); return fade(np.interp(np.arange(L)*r,np.arange(len(out)),out),.001,.05)      # 줄 길이를 정수로 자른 만큼 어긋난 음을 바로잡는다
def modal(n,d,ps,noise=0):
    t=ax(d); f=hz(n); x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/q) for r,a,q in ps if f*r<18000)
    if noise: x+=noise*rng.uniform(-1,1,len(t))*np.exp(-t/.004)
    return fade(x,.0015,.03)
mar=lambda n,d=.9:modal(n,d,[(1,1,.22),(3.93,.28,.06),(9.2,.1,.02)],.12)
box=lambda n,d=2.2:modal(n,d,[(1,1,.7),(2.0,.12,.4),(5.4,.22,.12),(8.9,.07,.05)],.04)
def ep(n,d):
    t=ax(d+.5); f=hz(n); e=np.exp(-t/1.1); x=np.sin(2*np.pi*f*t+1.1*np.exp(-t/.35)*np.sin(2*np.pi*f*t)+.18*np.exp(-t/.05)*np.sin(2*np.pi*f*14*t))*e*(1+.12*np.sin(2*np.pi*4.6*t)); return fade(x,.004,.4)
def whis(n,d):
    t=ax(d+.05); f=hz(n+0); v=1+.006*np.sin(2*np.pi*5.4*t)*np.clip((t-.15)/.2,0,1); ph=2*np.pi*np.cumsum(f*v*(1-.03*np.exp(-t/.03)))/SR
    b=np.convolve(rng.uniform(-1,1,len(t)),np.ones(6)/6,'same'); return fade(np.sin(ph)+.08*np.sin(2*ph)+.05*b,.045,.07)
def sq(n,d,w=.5,dec=.4):
    t=ax(d); f=hz(n); x=sum(2/(np.pi*k)*np.sin(np.pi*k*w)*np.cos(2*np.pi*k*f*t) for k in range(1,40) if k*f<15000); return fade(x*np.exp(-t/dec),.003,.015)
def tri(n,d):
    t=ax(d); f=hz(n); return fade(sum((-1)**i/(2*i+1)**2*np.sin(2*np.pi*(2*i+1)*f*t) for i in range(6)),.004,.03)
def bassp(n,d): t=ax(d); f=hz(n); return fade((np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t/.2))*np.exp(-t/.7),.005,.05)
def lp(x,fc): 
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/np.sqrt(1+(f/fc)**4),len(x))
def nz(d,dec,lo,hi):
    x=rng.uniform(-1,1,int(d*SR)); X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[(f<lo)|(f>hi)]=0; x=np.fft.irfft(X,len(x)); return fade(x/abs(x).max()*np.exp(-ax(d)[:len(x)]/dec),.001,.02)
def kick(): t=ax(.3); return fade(np.sin(2*np.pi*(48*t+5*(1-np.exp(-t/.03))))*np.exp(-t/.1),.002,.05)
# 녹음된 악기
B='/tmp/smp/'
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(r,np.float32).astype(float); k=np.argmax(abs(x)>abs(x).max()*.02); return x[max(0,k-100):]/abs(x).max()
def pitch(x):
    y=x[int(.15*SR):int(.15*SR)+32768]; y=y*np.hanning(len(y)); X=abs(np.fft.rfft(y,1<<18)); f=np.fft.rfftfreq(1<<18,1/SR); best=(0,0)
    for n in np.arange(21,109,.1):
        s=sum(np.log1p(X[int(hz(n)*k/f[1])]) for k in range(1,7) if hz(n)*k<SR/2)-.6*sum(np.log1p(X[int(hz(n)*(k-.5)/f[1])]) for k in range(1,5) if hz(n)*k<SR/2)
        if s>best[0]: best=(s,n)
    return best[1]
BANK={}
def bank(k):
    if k in BANK: return BANK[k]
    if k=='pf': fs=sorted(glob.glob(B+'*/package/VSCO-2-CE/Keys/Upright Piano/*dyn2*.wav')); r=[]; 
    if k=='pf':
        for f in fs: x=load(f); r.append((21+2*int(f[-7:-4]),x,f.split('_')[-1]))
    else:
        g={'vc':'Cello Section/spic/spic_*_v1_RR1','vs':'Violin Section/susVib/*_v1','cs':'Cello Section/susvib/*_v1_1','tb':'Tuba/sus/*_v1_rr1*'}[k]; r=[(12+mid(re.search(r'_([A-G][#b]?\d)_',f)[1]),load(f),'') for f in glob.glob(B+'*/package/VSCO-2-CE/*/'+g+'.wav')]
    BANK[k]=sorted(r,key=lambda q:q[0]); return BANK[k]
def smp(k,n,d,a=.003,rl=.25):
    p,x,_=min(bank(k),key=lambda q:abs(q[0]-n)); r=2**((n-p)/12); L=min(int((d+rl)*SR),int((len(x)-2)/r)); y=np.interp(np.arange(L)*r,np.arange(len(x)),x); return fade(y,a,min(rl,L/SR/2))
WB=None
def render(k):
    global WB
    s=S[k]; bars=[b.split() for b in s['mel'].replace('\n','|').split('|')]; ch=s['ch'].split(); st=len(bars[0]); assert len(bars)==len(ch)==16 and all(len(b)==st for b in bars),k
    e=30/s['bpm']; N=int(round(16*st*e*SR)); D=np.zeros(N); W=np.zeros(N)     # 마른 소리, 울림으로 보낼 소리
    def put(x,i,v,wet=.3):                                         # i 는 팔분음표 자리. 끝을 넘는 꼬리는 앞으로 감아 이음매를 없앤다
        t=int((i+(s['sw'] if i%2==1 else 0))*e*SR); ix=(t+np.arange(len(x)))%N; np.add.at(D,ix,x*v); np.add.at(W,ix,x*v*wet)
    bad=[]; seq=[t for b in bars for t in b]; notes=[]
    for i,t in enumerate(seq):
        if t in '-.': continue
        j=i+1
        while j<len(seq) and seq[j]=='-': j+=1
        notes.append((i,mid(t),(j-i)*e))
    for i,n,d in notes:
        r,c=chord(ch[i//st]); 
        if i%st==0 and n%12 not in [q%12 for q in c]: bad.append((i//st+1,ch[i//st],seq[i]))
        if k=='uke': put(whis(n,d*.92),i,.26,.5)
        if k=='wood': put(mar(n),i,.5,.35); put(box(n+12,.8),i,.05,.6)
        if k in NEW:
            put(mar(n),i,.5,.3); put(box(n+12,.7),i,.1 if k=='march' else .05,.5)
            if i//st>=8 and k in('hop','sneak'): put(mar(n-12,.6),i,.2,.3)      # 뒷부분은 아래 옥타브를 겹쳐 더 두툼하게
        if k=='piano': put(smp('pf',n,max(d,1.2),rl=.6),i,.5,.5)
        if k=='lofi': put(box(n,1.6),i,.2,.7); put(mar(n),i,.1,.4)
        if k=='box': put(box(n+12),i,.34,.7); put(box(n),i,.12,.7)
        if k=='chip': put(sq(n,d*.95,.25,.5),i,.2,.2); 
    near=lambda pc,lo:lo+(pc-lo)%12
    for b,c in enumerate(ch):
        r,cs=chord(c); o=b*st; lo=near(r,36 if k!='box' else 43); fi=lo+7
        if k=='uke':
            v=[min((near(q,z) for q in cs),key=lambda y:y) for z in (64,60,64,67)]
            v=sorted(set(near(q%12,60) for q in cs)|{near(cs[0]%12,67)})
            for q,up,g in ((0,0,1),(2,0,.7),(3,1,.5),(5,1,.6),(6,0,.7),(7,1,.45)):
                for m,n in enumerate(reversed(v) if up else v): x=pluck(n,.9,.55,.992); put(np.concatenate([np.zeros(int(m*.011*SR)),x]),o+q,.17*g,.25)
            put(pluck(lo+12 if lo<40 else lo,1.0,.15,.997),o,.5,.1); put(pluck((lo+12 if lo<40 else lo)+(7 if lo>=40 else -5),.9,.15,.997),o+4,.4,.1)
            for q in (1,3,5,7): put(nz(.06,.018,5000,14000),o+q,.05,.1)
        if k=='wood':
            put(smp('vc',lo+12 if lo<40 else lo,.3),o,.55); put(smp('vc',(lo+12 if lo<40 else lo)+(-5 if lo<45 else 7) if (lo+12 if lo<40 else lo)-5>=36 else fi,.3),o+4,.45)
            for q in (2,6): [put(mar(near(p%12,57),.5),o+q,.17,.3) for p in cs]
            for q,g in ((0,.5),(3,.35),(4,.5),(6,.3),(7,.25)): put(WBS[q%len(WBS)],o+q,.2*g,.3)
        if k in NEW:
            lc=lo+12 if lo<43 else lo; fc=lc-5 if lc>=48 else lc+7; fill=b%8==7
            if k=='hop':
                for q,n in ((0,lc),(3,lc),(4,fc),(7,fc)): put(smp('vc',n,.25),o+q,.5 if q in(0,4) else .28)
                for q in (2,6): put(CLAP,o+q,.16,.5)
                for q in (1,3,5,7): [put(mar(near(p%12,57),.4),o+q,.11,.3) for p in cs]
                for q in range(8): put(nz(.04,.012,6000,15000),o+q,.05 if q%2==0 else .08,.1)
            if k=='march':
                put(smp('tb',lo,e*1.2,.01,.12),o,.42,.3); put(smp('tb',lo-5 if lo>=41 else lo+7,e*1.2,.01,.12),o+4,.36,.3)
                for q in (2,6): [put(mar(near(p%12,57),.4),o+q,.17,.3) for p in cs]
                for q,g in ((0,.6),(2,1),(3,.5),(4,.6),(6,1),(7,.6)): put(nz(.12,.03,1800,11000),o+q,.1*g,.25)
                if fill:
                    for q in (12,13,14,15): x=nz(.1,.025,1800,11000); t=int((o+q/2)*e*SR); D[(t+np.arange(len(x)))%N]+=x*(.05+.02*(q-12))
            if k=='samba':
                for q,n,g in ((0,lc,1),(3,fc,.7),(4,fc,.9),(7,lc,.6)): put(pluck(n,.6,.2,.994),o+q,.42*g,.1); put(smp('vc',n,.2),o+q,.18*g)
                v=sorted(near(p%12,60) for p in cs)
                for q in (1,3,6): [put(np.concatenate([np.zeros(int(m*.009*SR)),pluck(n+(12 if m==0 else 0),.35,.6,.985)]),o+q,.13,.25) for m,n in enumerate(v)]
                for q in range(16): x=nz(.045,.014,5000,15000); t=int((o+q/2)*e*SR); D[(t+np.arange(len(x)))%N]+=x*(.09 if q%4==2 else .045)
                for q in (0,4): put(kick(),o+q,.34,.05)
            if k=='sneak':
                for q in range(8): put(smp('vc',lc if q%4<2 else (fc if q%4==2 else near(cs[1]%12,lc)),.16),o+q,.4 if q%4==0 else .24)
                for q in (2,6): [put(mar(near(p%12,57),.35),o+q,.13,.3) for p in cs]
                for q in (0,4): put(kick(),o+q,.36,.05)
                for q in (2,6): put(CLAP,o+q,.07,.4)
            for q,g in dict(hop=((0,.4),(5,.3)),march=((0,.3),(4,.3)),samba=((0,.6),(3,.5),(6,.6),(2,.3),(5,.4)),sneak=((1,.35),(3,.5),(5,.35),(7,.5)))[k]: put(WBS[(q+b)%len(WBS)],o+q,.22*g,.3)
        if k=='piano':
            ar=[lo+12 if lo<41 else lo]; ar+=[ar[0]+7,near(cs[1]%12,ar[0]+12),ar[0]+12]
            for q,m,g in ((0,0,1),(1,1,.6),(2,3,.6),(3,2,.7),(4,1,.6),(5,3,.6),(6,2,.65),(7,1,.5)): put(smp('pf',ar[m],e*3,rl=.5),o+q,.26*g,.4)
            for p in cs: put(smp('vs',near(p%12,62),e*8,.5,.8),o,.045,.8)
        if k=='lofi':
            for q,g in ((0,1),(3,.75)): [put(lp(ep(near(p%12,55),e*(3 if q==0 else 4.5)),2600),o+q,.13*g,.35) for p in cs]
            put(bassp(lo,e*2.6),o,.5,.05); put(bassp(lo,e*1),o+3,.35,.05); put(bassp(fi if lo<41 else lo-5,e*2),o+5,.35,.05)
            for q in (0,5): put(kick(),o+q,.5 if q==0 else .36,.05)
            for q in (2,6): put(nz(.2,.055,900,7000),o+q,.16,.4)
            for q in range(8): put(nz(.05,.014,6500,15000),o+q,.05 if q%2 else .035,.1)
        if k=='box':
            t=[near(p%12,62) for p in cs]
            put(box(near(r,50)),o,.3,.5)
            for q,p in ((1,0),(2,1),(3,2),(4,1),(5,2)): put(box(sorted(t)[p]+0,1.4),o+q,.1,.6)
            for p in cs: put(smp('vs',near(p%12,59),e*6,.6,.9),o,.03,.9)
        if k=='chip':
            for q in range(8): put(tri(lo+(12 if q%2 else 0),e*.8),o+q,.42,.02)
            for q in range(16):
                p=sorted(near(z%12,60) for z in cs)[q%3]; x=sq(p,e*.45,.125,.12); t=int((o+q/2)*e*SR); D[(t+np.arange(len(x)))%N]+=x*.07
            for q in (0,4): put(kick(),o+q,.45,0)
            for q in (2,6): put(nz(.12,.03,1500,12000),o+q,.14,.05)
            for q in (1,3,5,7): put(nz(.03,.01,7000,16000),o+q,.06,0)
    if k=='lofi': D+=lp(rng.uniform(-1,1,N),3000)*.004
    ir=rng.normal(size=int(1.6*SR))*np.exp(-ax(1.6)/.32); ir=lp(ir,4200); ir/=np.sqrt((ir**2).sum()); y=D+.55*np.fft.irfft(np.fft.rfft(W)*np.fft.rfft(ir,N),N)
    X=np.fft.rfft(y); f=np.fft.rfftfreq(N,1/SR); X[f<35]=0; y=np.fft.irfft(X,N)
    y*=10**(-19/20)/np.sqrt((y**2).mean()); y=np.tanh(y*1.05)/1.05; y=y if abs(y).max()<.95 else y*.95/abs(y).max()
    P=int(.1*SR); z=np.concatenate([y[-P:],y,y[:P]]); 
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','72k',f'out/{k}.mp3'],input=z.astype(np.float32).tobytes(),check=True)
    jump=abs(y[0]-y[-1])/np.abs(np.diff(y)).max()
    print(k,s['n'],'길이 %.1f초'%(N/SR),'최고 %.2f 평균 %.3f'%(abs(y).max(),np.sqrt((y**2).mean())),'이음매 %.2f'%jump,'첫 박이 화음 밖',bad,os.path.getsize(f'out/{k}.mp3')//1024,'KB'); return N/SR
WBS=[load(f)[:int(.25*SR)] for f in sorted(glob.glob(B+'*/package/VCSL/Idiophones/Struck Idiophones/Woodblock/*.wav'))]; WBS=[fade(x.copy(),.001,.05) for x in WBS]
NEW=('hop','march','samba','sneak')
CLAP=sum(np.pad(nz(.14,.03,900,6000),(int(z*SR),int((.03-z)*SR)))[:int(.16*SR)] for z in (0,.011,.022))/1.6
if __name__=='__main__':
    print('피아노 음',[(round(p,1),f) for p,_,f in bank('pf')]); print('바이올린',[p for p,_,_ in bank('vs')],'첼로',[p for p,_,_ in bank('vc')])
    json.dump({k:dict(n=S[k]['n'],d=S[k]['d'],len=render(k)) for k in S},open('out/songs.json','w'),ensure_ascii=False)
