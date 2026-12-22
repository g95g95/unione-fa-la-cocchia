#!/usr/bin/env python3
"""Seconda taratura: parte dai punti (m, log10 p) gia' misurati, stima la retta e rimisura con piu' partite.
Uso: python3 tara2.py <cartella con i <livello>.err> <N> <giri> [livelli...]     punti nuovi in coda agli stessi file"""
import sys,os,re,math,subprocess,time
from concurrent.futures import ThreadPoolExecutor
D='.'
Q=os.path.dirname(os.path.abspath(__file__))
def voluta(n):return -math.log10(3)+(n-21)/39*(math.log10(3)-5)
def punti(n):
    o=[]
    for r in open('%s/%d.err'%(D,n)):
        m=re.match(r'\d+ m ([\d.]+) log10 p (-?[\d.]+) (?:N (\d+))?',r)
        if m:o.append((float(m[1]),float(m[2]),int(m[3] or 60)))
    return o
def stima(P,T,b0=-14.,sb=5.):
    """retta y=a+b(m-c) con pesi N/(1+distanza dal bersaglio) e pendenza tenuta vicina a quella tipica; torna la m che da' T"""
    W=[N/60/(.16*(1+(y-T)**2)) for _,y,N in P];c=sum(w*m for w,(m,_,_) in zip(W,P))/sum(W)
    s=sum(W);yb=sum(w*y for w,(_,y,_) in zip(W,P))/s
    b=(b0/sb**2+sum(w*(m-c)*(y-yb) for w,(m,y,_) in zip(W,P)))/(1/sb**2+sum(w*(m-c)**2 for w,(m,_,_) in zip(W,P)));b=min(b,-6)
    return c+(T-yb)/b,b
if __name__=='__main__':
    D,N,G=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);LV=[int(x) for x in sys.argv[4:]] or list(range(21,61))
    def lavora(n):
        while not(os.path.exists('%s/%d.txt'%(D,n)) and os.path.getsize('%s/%d.txt'%(D,n))):time.sleep(5)
        for g in range(G):
            m,_=stima(punti(n),voluta(n))
            r=subprocess.run(['./montecarlo','livelli.txt','split',str(n),'%.4f'%m,str(N),'1',str(100+g+n)],cwd=Q,env={**os.environ,'NT':'1'},capture_output=True,text=True).stdout
            p=float(re.search(r' p ([\d.e+-]+)',r)[1]);y=math.log10(p) if p>0 else voluta(n)-1.5
            open('%s/%d.err'%(D,n),'a').write('%d m %.4f log10 p %.2f N %d\n'%(n,m,y,N))
        m,b=stima(punti(n),voluta(n));print('%d %.3f %.2f %.1f'%(n,m,voluta(n),b),flush=True)
    with ThreadPoolExecutor(int(os.environ.get('PAR','4'))) as e:list(e.map(lavora,LV))
