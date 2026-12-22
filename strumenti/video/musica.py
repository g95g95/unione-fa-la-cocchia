# colonna sonora sintetizzata: 120 battiti al minuto, agganciata ai tagli del video
import numpy as np,wave
SR=44100;D=67.0;N=int(D*SR);rng=np.random.default_rng(7)
dry=np.zeros((2,N+SR*4));wet=np.zeros_like(dry);duck=np.ones(N+SR*4);bed=np.zeros_like(dry)
def add(b,s,t,g=1,p=0,w=0):
    i=int(round(t*SR))
    if i<0: s=s[-i:];i=0
    s=s[:b.shape[1]-i];l=np.cos((p+1)*np.pi/4)*1.414;r=np.sin((p+1)*np.pi/4)*1.414
    b[0,i:i+len(s)]+=s*g*l;b[1,i:i+len(s)]+=s*g*r
    if w: wet[0,i:i+len(s)]+=s*g*l*w;wet[1,i:i+len(s)]+=s*g*r*w
T=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def filt(x,lo=None,hi=None,o=4):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR)
    if hi:X/=np.sqrt(1+(q/hi)**(2*o))
    if lo:X*=1/np.sqrt(1+(lo/np.maximum(q,1e-3))**(2*o))
    return np.fft.irfft(X,len(x))
def kick(d=.38):
    t=T(d);return np.sin(2*np.pi*(48*t+ 95/28*(1-np.exp(-28*t))))*np.exp(-t*8.5)*1.0+np.exp(-t*380)*.25
def clap():
    t=T(.28);n=filt(rng.standard_normal(len(t)),900,5200,2);e=np.exp(-t*19)
    for k in(0,.011,.023):e=e+np.where(t>=k,np.exp(-(t-k)*160),0)*.9
    return n*e*.6
def hat(o=0):
    t=T(.25 if o else .06);return filt(rng.standard_normal(len(t)),7500,None,3)*np.exp(-t*(16 if o else 70))*.55
def mar(m,d=.9,b=1):
    t=T(d);w=2*np.pi*f(m)*t;return(np.sin(w)*np.exp(-t*5.5)+.35*b*np.sin(3.98*w)*np.exp(-t*17)+.13*b*np.sin(9.9*w)*np.exp(-t*42)+.12*np.exp(-t*600))*np.minimum(1,t/.001)
def saw(fr,t,h=30):
    s=np.zeros_like(t)
    for k in range(1,h):
        if fr*k<14000:s+=np.sin(2*np.pi*fr*k*t+k*k*.7)/k
    return s
def stab(ms,d=.32,hi=3400):
    t=T(d+.15);s=sum(saw(f(m)*(1+x),t,24) for m in ms for x in(-.003,.0035));return filt(s,150,hi,2)*np.exp(-t*7)*np.minimum(1,t/.004)*np.clip((d+.15-t)/.1,0,1)*.11
def pad(ms,d,hi=1300):
    t=T(d);s=sum(saw(f(m)*(1+x),t,14) for m in ms for x in(-.004,.0,.0047));return filt(s,110,hi,2)*np.minimum(1,t/.5)*np.clip((d-t)/.6,0,1)*.075
def bass(m,d=.22):
    t=T(d);return filt(saw(f(m),t,16)*.55+np.sin(2*np.pi*f(m)*t),None,620,2)*np.minimum(1,t/.004)*np.clip((d-t)/.04,0,1)*.62
def whoosh(d=.7,a=300,b=5000,up=True):
    n=rng.standard_normal(int(d*SR));t=T(d)[:len(n)];o=np.zeros(len(n));K=7
    for k in range(K):
        c=a*(b/a)**(k/(K-1));e=np.exp(-((t/d-(k+.5)/K if up else 1-t/d-(k+.5)/K)**2)/.02);o+=filt(n,c*.7,c*1.4,2)*e
    return o*np.sin(np.pi*np.clip(t/d,0,1))**.7*.5
def riser(d):
    t=T(d);u=t/d;ph=2*np.pi*np.cumsum(180*2**(u*2.6))/SR;return(np.sin(ph)*.16+filt(rng.standard_normal(len(t)),1200,9000,2)*.3)*u**2.4
def impact(g=1):
    t=T(2.4);return(np.sin(2*np.pi*(34*t+70/12*(1-np.exp(-12*t))))*np.exp(-t*2.6)+filt(rng.standard_normal(len(t)),80,2600,2)*np.exp(-t*6)*.55)*g
def thud(m=43,g=1):
    t=T(.35);return(np.sin(2*np.pi*(f(m)*t+3*(1-np.exp(-30*t))))*np.exp(-t*15)+filt(rng.standard_normal(len(t)),300,2400,2)*np.exp(-t*60)*.5)*g
def pop(m):
    t=T(.22);return np.sin(2*np.pi*(f(m)*t*1.0+f(m)*.016*(1-np.exp(-t*30))*-2))*np.exp(-t*20)*np.minimum(1,t/.002)
CH=[[53,57,60,64],[55,59,62,65],[57,60,64,67],[48,52,55,59]];RT=[41,43,45,36] # Fa Sol La- Do
MEL=[(0,72),(.75,76),(1.5,77),(2,76),(2.75,72),(3.5,69)],[(0,71),(.75,74),(1.5,79),(2.5,77),(3,74)],[(0,72),(.75,76),(1.5,81),(2,79),(2.75,76),(3.5,72)],[(0,76),(.5,79),(1,84),(2,79),(3,76),(3.5,74)]
def dk(t,a=.62):
    i=int(t*SR);n=int(.3*SR);x=np.arange(n)/n;duck[i:i+n]=np.minimum(duck[i:i+n],1-a*(1-x)**1.6)
def groove(t0,t1,lv=2,off=0,cut=3400,mel=True):
    b=0;t=t0
    while t<t1-1e-6:
        bar=(b//4+off)%4;q=b%4
        add(dry,kick(),t,.95);dk(t)
        if q%2:add(dry,clap(),t,.55,0,.25)
        for k in range(4):add(dry,hat(k==2 and lv>1),t+k*.125,(.10,.05,.17,.05)[k],.25*(-1)**k)
        for k,oc in((0,0),(.25,0),(.375,12)) if lv>1 else((.25,0),):add(bed,bass(RT[bar]+oc,.2),t+k,.55)
        if q in(0,2) or lv>1 and q==3:add(bed,stab(CH[bar],.3,cut),t+(.25 if q else 0),.95,0,.35)
        if mel and q==0:
            for d,m in MEL[bar]:
                if t+d*.5<t1-.05:add(bed,mar(m,.8),t+d*.5,.30,.3*np.sin(d*2),.4)
        if q==0:add(bed,pad([m+12 for m in CH[bar]],min(2.2,t1-t+.2),1800),t,.5,0,.5)
        t+=.5;b+=1
# 1. il pistacchio
add(dry,pad([41,48,53,60],6.2,700),0,.9,0,.6)
for t,g in((1,1),(1.5,.55),(1.76,.32),(1.9,.18),(4,1),(4.5,.55),(4.76,.32),(4.9,.18)):add(dry,thud(45 if t<4 else 48,g),t,.95,.25 if t<4 else -.1,.35);add(dry,mar(65 if t<4 else 69,.6),t,.32*g,0,.5)
for i,m in enumerate((72,76,79,84)):add(dry,mar(m,1.2),1.5+[0,.5,1,1.25][i],.2,.2,.7)
add(dry,whoosh(.45),.6,.35,0,.2);add(dry,whoosh(.45),3.6,.35,0,.2);add(dry,riser(1.3),4.7,.75,0,.3)
# 2. le fusioni salgono di grado
SC=[60,62,64,65,67,69,71,72,74,76,77,79,81]
cut=[6,7,8,9,10,10.5,11,11.5,12,12.5,13,13.5]
for i,t in enumerate(cut):
    add(dry,impact(.7 if i<4 else .42),t,.8,0,.15);dk(t,.4)
    for j,o in enumerate((0,4,7,12)):add(dry,mar(SC[i]+o+(0 if o!=4 or SC[i]%12 in(0,5,7) else -1),1.0),t+j*.03,.42-.06*j,.2*(j-1.5),.45)
    add(dry,pop(SC[i]+12),t,.4);add(dry,whoosh(.36,500,7000),t+((1 if i<4 else .5)-.36),.34,.6*(-1)**i,.1)
for b in range(8):add(dry,kick(),10+b*.5,.8)
for b in range(16):add(dry,hat(),6+b*.5+.25,.16)
for b in range(16):add(dry,clap(),13+b*.0625,.08+.32*(b/16)**1.5,0,.2)
add(dry,riser(2),12,.7,0,.3)
# 3-4. il titolo e la parata
add(dry,impact(1),14,1,0,.4);groove(14,18,2,0);groove(18,27,2,2)
for t in(18,20.5,23):add(dry,impact(.5),t,.8,0,.3);add(dry,whoosh(.5),t-.45,.4,0,.2)
PEN=[60,62,64,67,69]
for k in range(32):add(dry,mar(48+[0,2,4,5,7,9,11][k%7]+12*(k//7),.6),23+k*.03+.42,.25,(k%8-3.5)/5,.35)
add(dry,riser(1),26,.5,0,.3)
# 5. il formaggio: buio, poi due colpi
add(dry,impact(.8),27,.8,0,.6);add(dry,pad([45,52,57,60,64],3.2,650),27,1.1,0,.8)
for i in range(6):add(dry,kick(.3),27+i*.5,.35 if i%2 else .55)
for i,m in enumerate((69,72,76,81,84)):add(dry,mar(m,1.6),29+i*.12,.24,-.4+.2*i,.8)
add(dry,riser(1.4),28.6,.7,0,.3)
groove(30,33,2,0,mel=False)
for t in(30,31.5):add(dry,impact(.9),t,.95,0,.35)
for t,ms in((30,(77,81,84,89)),(31.5,(79,83,86,91))):
    for j,m in enumerate(ms):add(dry,mar(m,1.1),t+j*.06,.3,.2*(j-1.5),.5)
# 6. i cocchiodromi
groove(33,47,2,0)
for t in(33,35,37,39,41,43):add(dry,impact(.55),t,.8,0,.3);add(dry,whoosh(.45),t-.42,.4,.4,.2)
for k in range(90):t=33+10*k/90+rng.uniform(0,.08);add(dry,pop(rng.integers(72,96)),t,.07+.05*rng.random(),rng.uniform(-.2,.8),.2)
add(dry,whoosh(2.4,200,4000),43.1,.5,0,.4)
# 7. il telefono
groove(47,53,1,0,2200);add(dry,impact(.5),47,.8,0,.3);add(dry,whoosh(.6),46.9,.5,.4,.2)
for t in(47.4,48.9,50.4):add(dry,mar(84,.5),t,.3,-.5,.4);add(dry,mar(91,.5),t+.07,.22,-.5,.4)
for fr in(12,38,84,104,126,148,168):add(dry,pop(76),47+fr/30,.22,.4,.2);add(dry,thud(55,.35),47+fr/30+.45,.5,.4,.2)
add(dry,riser(1),52,.4,0,.3)
# 8. livello 60: meta' tempo, bordone
add(dry,impact(1),53,1,0,.8);add(dry,pad([33,40,45,48,52],6.3,480),53,1.6,0,.7)
for i in range(6):add(dry,kick(.45),53+i,.8);add(dry,clap(),53.5+i,.22,0,.9)
for i in range(24):add(dry,hat(),53+i*.25,.07 if i%2 else .13,.3*(-1)**i,.2)
for t,m in((53.35,57),(55,64),(55.25,63),(55.5,62),(55.75,60),(57.2,69),(57.45,72),(57.7,76)):add(dry,mar(m,1.6),t,.34,-.4,.8)
# 9. l'oro
add(dry,pad([41,48,53,57,60],2.1,900),59,1.1,0,.6);add(dry,riser(2),59,1.0,0,.4)
for b in range(16):add(dry,mar(65+b,.4),59.4+1.6*(b/16)**.75,.10+.012*b,.6*(-1)**b,.4)
add(dry,impact(1.2),61,1.1,0,.8)
for j,m in enumerate((60,64,67,72,76,79,84,88,91,96)):add(dry,mar(m,2.2),61+j*.045,.3,.5*np.sin(j*2),.8)
groove(61,65,2,0)
for t,m in((65,(60,64,67,72)),):
    add(dry,kick(),t,1);add(dry,impact(.7),t,.8,0,.6)
    for j,k in enumerate(m+(76,79,84)):add(dry,mar(k,2.0),t+j*.02,.34,.4*np.sin(j*2),.7)
    add(dry,pad(m,1.9,1500),t,1.2,0,.7)
# riverbero e somma
L=int(1.9*SR);t=np.arange(L)/SR;M=1
while M<dry.shape[1]+L:M*=2
mix=dry+bed*duck
for c in(0,1):
    ir=filt(rng.standard_normal(L)*np.exp(-t*3.6),250,6500,2);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum())
    mix[c]+=np.fft.irfft(np.fft.rfft(wet[c],M)*np.fft.rfft(ir,M),M)[:dry.shape[1]]*.55
mix=mix[:,:N];mix/=np.percentile(np.abs(mix),99.7);mix=np.tanh(mix*.95)*.93
mix[:,-int(.7*SR):]*=np.linspace(1,0,int(.7*SR))**1.5
w=wave.open('musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix.T*32000).astype('<i2').tobytes());w.close()
e=np.sqrt((mix[:,:int(D)*SR].reshape(2,int(D),SR)**2).mean((0,2)));print(' '.join('%.2f'%x for x in e))
