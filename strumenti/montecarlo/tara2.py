#!/usr/bin/env python3
"""Taratura: per ogni livello cerca la m con cui il giocatore a caso vince con la probabilita' voluta.
  python3 tara2.py <cartella> <N> <giri> <tolleranza> [livelli...]
Parte dalla m del gioco (livelli.txt), misura con lo splitting a N partite per traguardo, corregge con la pendenza e ripete finche' lo scarto,
in potenze di dieci, sta nella tolleranza. I punti misurati restano in <cartella>/<livello>.pt: 'm log10p N'.
La m trovata dallo splitting semplice con poche partite era sbagliata anche di cento volte: contano poche partite fortunate, quelle con tante
scosse da parte. Per questo montecarlo.c riparte piu' spesso da chi ha piu' scosse (vedi guida())."""
import sys,os,re,math,subprocess
from concurrent.futures import ThreadPoolExecutor
Q=os.path.dirname(os.path.abspath(__file__))
def voluta(n):
    if n>100:n-=100 # le versioni 2D hanno gli stessi obiettivi
    if n>60:return -2-(n-61)*3/39 # il terzo giro: da 1 su 100 a 1 su 100.000
    return -math.log10(3)+(n-21)/39*(math.log10(3)-5)
def pend(n):
    if n>100:return -(11+27*min(1,(n-121)/20)) # dal 141 in su sempre -38
    return -(14+10*min(1,(n-21)/39))
def punti(D,n):
    f='%s/%d.pt'%(D,n);return [tuple(float(x) for x in r.split()) for r in open(f)] if os.path.exists(f) else []
def stima(P,T,b0,sb=7.):
    """retta vicino al bersaglio, con la pendenza tenuta verso quella tipica; torna la m che da' T e la pendenza"""
    W=[N/150/(.05+.25*(y-T)**2) for _,y,N in P];s=sum(W);c=sum(w*p[0] for w,p in zip(W,P))/s;yb=sum(w*p[1] for w,p in zip(W,P))/s
    b=(b0/sb**2+sum(w*(p[0]-c)*(p[1]-yb) for w,p in zip(W,P)))/(1/sb**2+sum(w*(p[0]-c)**2 for w,p in zip(W,P)));b=min(b,-8)
    return c+(T-yb)/b,b
def misura(n,m,N,seme):
    r=subprocess.run(['./montecarlo',os.environ.get('LIV','livelli.txt'),'split',str(n),'%.4f'%m,str(N),'1',str(seme)],cwd=Q,env={**os.environ,'NT':'1'},capture_output=True,text=True).stdout
    p=float(re.search(r' p ([\d.e+-]+)',r)[1]);return math.log10(p) if p>0 else None
if __name__=='__main__':
    D,N,G,E=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]);LV=[int(x) for x in sys.argv[5:]] or list(range(100,20,-1))
    M0={}
    L=open(os.environ.get('LIV',Q+'/livelli.txt')).read().split('\n')
    for r in L:
        r=r.split()
        if len(r)==12 and r[0].isdigit() and 21<=int(r[0])<=200 and r[1] in '012' and 16<=float(r[2])<=32:M0.setdefault(int(r[0]),float(r[3]))
    def lavora(n):
        T=voluta(n)
        for g in range(G):
            P=punti(D,n)
            if P:
                v=min(P,key=lambda p:abs(p[1]-T))
                if abs(v[1]-T)<E:break
                m,_=stima(P,T,pend(n),14. if n>100 else 7.);d=(.045 if n>100 else .1)*(1 if abs(v[1]-T)<1.2 else 2);m=max(v[0]-d,min(v[0]+d,m))
            else:m=M0[n]
            y=misura(n,m,N,31*n+g+len(P));y=T-1.5 if y is None else y
            open('%s/%d.pt'%(D,n),'a').write('%.4f %.3f %d\n'%(m,y,N));print('.',n,'%.4f %.2f voluto %.2f'%(m,y,T),flush=True)
        P=punti(D,n);m,b=stima(P,T,pend(n),14. if n>100 else 7.);print(n,'%.3f %.2f %.1f'%(m,T,b),flush=True)
    with ThreadPoolExecutor(int(os.environ.get('PAR','4'))) as e:list(e.map(lavora,LV))
