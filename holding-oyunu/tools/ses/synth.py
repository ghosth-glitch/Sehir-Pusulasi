import numpy as np, wave, subprocess, os
SR=44100; rng=np.random.default_rng(7); W=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(W,'../../assets/ses')
f=lambda m:440*2**((m-69)/12)
t_=lambda d:np.arange(int(d*SR))/SR
def env(t,a,d):return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
def bell(m,d=.5,b=1.):  # yumuşak metalik
    t=t_(d*4);w=2*np.pi*f(m)*t
    return env(t,.002,d)*(np.sin(w+b*np.exp(-t/.08)*np.sin(3.01*w))+.25*np.exp(-t/(d*.4))*np.sin(2.76*w))*.7
def mar(m,d=.28):       # marimba
    t=t_(d*4);w=2*np.pi*f(m)*t
    return env(t,.003,d)*np.sin(w)+.35*env(t,.001,.05)*np.sin(3.93*w)
def keys(m,d=1.4,h=3.):  # elektrikli piyano
    t=t_(h);w=2*np.pi*f(m)*t
    rel=np.clip((h-t)/.35,0,1)
    return env(t,.012,d)*rel*(np.sin(w+.55*np.exp(-t/.5)*np.sin(w)+.12*np.exp(-t/.12)*np.sin(14*w)))
def brass(m,h):
    t=t_(h+.25);w=2*np.pi*f(m)*(t+.0006*np.sin(2*np.pi*5*t)*np.clip(t-.2,0,1))
    a=np.minimum(1,t/.03)*np.clip((h+.25-t)/.25,0,1)
    return a*sum(np.sin(k*w)/k**(1.3+.5*np.exp(-t/.08)) for k in range(1,8))*.6
def noise(d):return rng.standard_normal(int(d*SR))
def lp(x,fc):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/fc)**4)**.5,len(x))
def hp(x,fc):return x-lp(x,fc)
def mix(n,parts):
    y=np.zeros(int(n*SR))
    for at,g,x in parts:
        i=int(at*SR);k=min(len(x),len(y)-i);y[i:i+k]+=g*x[:k]
    return y
def verb(x,mixv=.18,d=.5):
    t=t_(d*3);r=[]
    for s in range(2):
        ir=np.random.default_rng(20+s).standard_normal(len(t))*np.exp(-t/d*2.2);ir=lp(ir,4500);ir/=np.sqrt((ir**2).sum())
        n=len(x)+len(ir);r.append(x+0 if mixv==0 else (x+mixv*np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n)[:len(x)]))
    return np.stack(r,1)
def save(name,y,peak,kb=96,fade=.02):
    if y.ndim==1:y=np.stack([y,y],1)
    n=int(fade*SR);y=y.copy();y[-n:]*=np.linspace(1,0,n)[:,None]
    y*=10**(peak/20)/np.abs(y).max()
    with wave.open(f'{W}/{name}.wav','wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{W}/{name}.wav','-codec:a','libmp3lame','-b:a',f'{kb}k']+(['-ac','1'] if name!='muzik' else [])+[f'{OUT}/{name}.mp3'],check=True)
# --- efektler (hepsi Re majör ailesinden)
save('dokunus',mix(.12,[(0,1,mar(86,.025)),(0,.15,hp(noise(.02)*np.exp(-t_(.02)/.004),2500))]),-14,64)
save('para',verb(mix(.9,[(0,.7,bell(86,.12)),(.07,1,bell(93,.22)),(.0,.12,hp(noise(.05)*np.exp(-t_(.05)/.012),4000))])),-8,64)
save('gider',verb(mix(.6,[(0,1,mar(74,.12)),(.09,.9,mar(69,.16))]),.12),-10,64)
save('satinal',verb(mix(.9,[(0,.8,mar(74,.12)),(.08,.8,mar(78,.12)),(.16,1,bell(86,.2,.6))])),-8,64)
ham=lambda g:lp(noise(.12)*np.exp(-t_(.12)/.02),1800)*.6*g
hit=lambda:mix(.3,[(0,1,ham(1)),(0,.7,np.sin(2*np.pi*(150*np.exp(-t_(.25)/.05)+60)*t_(.25))*np.exp(-t_(.25)/.07)),(0,.25,bell(98,.05,2))])
save('insaat',verb(mix(1.5,[(0,.8,hit()),(.17,.9,hit()),(.34,1.1,hit()),(.55,.5,mar(74,.2)),(.63,.5,mar(78,.2)),(.71,.55,mar(81,.2)),(.79,.6,bell(86,.25,.6))])),-7,64)
fan=[(0,.16,(62,69)),(.18,.12,(62,69)),(.32,.12,(66,74)),(.46,.34,(69,78)),(.84,.16,(67,76)),(1.02,1.1,(66,74,81))]
save('fanfar',verb(mix(3.2,[(a,.5,brass(m,h)) for a,h,c in fan for m in c]+[(1.02,.35,brass(50,1.1))]+[(1.04+i*.07,.4,bell(m,.4,.7)) for i,m in enumerate([86,90,93,98,102])]+[(1.0,.5,hp(noise(1.4)*np.exp(-t_(1.4)/.35),5000)*.25)]),.3,.8),-5,96,.3)
save('uyari',verb(mix(.9,[(0,.8,mar(81,.14)),(.16,.8,mar(76,.14)),(.34,.8,mar(81,.14)),(.5,.8,mar(76,.18))]),.12),-9,64)
save('kotu',verb(mix(1.8,[(0,.6,keys(62,.6,1.)),(.02,.5,keys(65,.6,1.)),(.32,.6,keys(60,.6,1.)),(.34,.5,keys(63,.6,1.)),(.66,.7,keys(55,.8,1.1)),(.68,.5,keys(58,.8,1.1)),(.66,.6,keys(43,.8,1.1))]),.25),-7,64,.1)
def swish(d):
    t=t_(d);x=noise(d);return hp(lp(x,2600),500)*np.sin(np.pi*t/d)**2
save('karar',verb(mix(1.1,[(0,.5,swish(.28)),(.16,.7,bell(74,.25,.5)),(.28,.8,bell(81,.35,.5))])),-9,64,.1)
save('hedef',verb(mix(1.8,[(i*.085,.7+.05*i,bell(m,.28,.7)) for i,m in enumerate([74,78,81,86,90])]+[(.42,.4,bell(93,.5,.6))]),.25),-7,64,.1)
cl=lambda:sum(g*np.sin(2*np.pi*880*r*t_(2.2))*np.exp(-t_(2.2)/d) for r,g,d in [(1,1,.7),(2.0,.6,.5),(2.4,.45,.35),(3.0,.35,.3),(4.5,.2,.15),(5.3,.12,.1)])*np.minimum(1,t_(2.2)/.002)
save('can',verb(mix(2.4,[(0,.8,cl()),(.2,.8,cl()),(.4,1,cl())]),.2),-9,64,.2)
# --- müzik: 80 vuruş/dk, 16 ölçü = 48 sn
B=.75;BAR=4*B;N=16*BAR
prog=[[50,57,61,66,69],[47,57,62,66,69],[43,55,59,62,66],[45,55,59,62,64]]*2+[[43,55,59,62,66],[45,57,61,64,67],[42,57,61,64,69],[47,57,62,66,69],[40,55,59,62,66],[45,55,59,64,66],[43,57,59,62,66],[50,57,61,64,66]]
L=[];R=[]
def add(at,g,x,pan=0.):L.append((at,g*(1-pan)**.5,x));R.append((at,g*(1+pan)**.5,x))
for b,c in enumerate(prog):
    T=b*BAR;last=b==15
    for i,m in enumerate(c[1:]):
        add(T+i*.018,.17,keys(m,1.5,BAR*.98 if not last else 2.9),(-.3+.2*i))
        if not last and b%2:add(T+2.5*B+i*.012,.08,keys(m,.8,1.2),(-.3+.2*i))
    t=t_(2.);bass=lambda m,d:env(t,.015,d)*(np.sin(2*np.pi*f(m)*t)+.25*np.sin(4*np.pi*f(m)*t))
    lo=c[0]-(0 if c[0]<46 else 12)+(12 if c[0]<34 else 0)
    add(T,.34,bass(lo,.55))
    if not last:add(T+2.5*B,.24,bass(lo+(7 if b%4!=3 else 2),.35))
    if b>=2 and not last:
        for k in range(8):
            add(T+k*B/2+(.045 if k%2 else 0),(.035 if k%2 else .022),hp(noise(.09)*np.exp(-t_(.09)/.018),6500),.35)
        for k in (1,3):add(T+k*B,.10,hp(lp(noise(.16)*np.exp(-t_(.16)/.04),5000),900),-.1)
        for k in (0,2):add(T+k*B,.30,np.sin(2*np.pi*(48*t_(.3)+2.2*(1-np.exp(-t_(.3)/.03))))*np.exp(-t_(.3)/.09))
mel={4:[(0,81),(1.5,78),(2,76),(3,74)],5:[(.5,78),(1.5,74),(2.5,69)],6:[(0,71),(1,74),(2,78),(3,76)],7:[(0,74),(2,71)],8:[(0,78),(1,79),(1.5,78),(2.5,74)],9:[(.5,76),(1.5,73),(2.5,69)],10:[(0,81),(1,78),(2,76)],11:[(0,74),(1.5,76),(2,78)],12:[(0,79),(1,78),(2,74),(3,71)],13:[(.5,74),(1.5,76),(2.5,71)],14:[(0,69),(1,71),(2,74)],15:[(0,74)]}
for b,ns in mel.items():
    for k,m in ns:
        for e,g in ((0,.2),(B*.75,.06),(B*1.5,.025)):add(b*BAR+k*B+e,g,mar(m,.33),.25 if e==0 else -.4)
y=np.stack([mix(N,L),mix(N,R)],1);v=np.stack([verb(y[:,i],.22,.9)[:,i] for i in (0,1)],1)
n=int(1.2*SR);v[-n:]*=(np.cos(np.linspace(0,np.pi,n))/2+.5)[:,None]
v=np.tanh(v*1.1)
save('muzik',v,-6,80,.01)
