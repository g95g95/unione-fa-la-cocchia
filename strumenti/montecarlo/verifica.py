#!/usr/bin/env python3
"""Le misure finali, con la m che sta nel gioco (livelli.txt).
  python3 verifica.py misura <cartella> <N> <partite dell'esperto> [livelli...]   aggiunge a <cartella>/<livello>.ver la probabilita' a caso e le vittorie dell'esperto
  python3 verifica.py tabella <cartella>                                          mette insieme tutti i punti misurati e scrive risultati.csv"""
import sys,os,re,math,subprocess,csv,json
from concurrent.futures import ThreadPoolExecutor
from tara2 import voluta,stima
Q=os.path.dirname(os.path.abspath(__file__));D=os.path.abspath(sys.argv[2])
def giro(*a):return subprocess.run(['./montecarlo','livelli.txt',*map(str,a)],cwd=Q,env={**os.environ,'NT':'1'},capture_output=True,text=True).stdout
def due(x):
    e=10**(math.floor(math.log10(x))-1);return int(round(x/e)*e) if x>=10 else round(x)
def misura(n):
    o=open('%s/%d.ver'%(D,n),'a')
    if E:
        r=giro('esperto',n,0,E,4000+n);m=re.search(r'vinte (\d+)/(\d+)',r);o.write('esperto %s %s\n'%(m[1],m[2]));o.flush()
    if N:
        r=giro('split',n,0,N,1,7000+n);m=re.search(r'm ([\d.]+) p ([\d.e+-]+)',r);o.write('caso %s %s %d\n'%(m[1],m[2],N));o.flush()
    print(n,open('%s/%d.ver'%(D,n)).read().replace('\n',' | '),flush=True)
if sys.argv[1]=='misura':
    N,E=int(sys.argv[3]),int(sys.argv[4]);L=[int(x) for x in sys.argv[5:]] or list(range(60,20,-1))
    with ThreadPoolExecutor(int(os.environ.get('PAR','4'))) as e:list(e.map(misura,L))
else:
    from tara2 import punti
    import tara2;tara2.D=D
    info=json.loads(subprocess.run(['node','livelli.js','nomi'],cwd=Q,capture_output=True,text=True).stdout.strip().splitlines()[-1])
    W=csv.writer(open(Q+'/risultati.csv','w'));W.writerow(['livello','nome','cocchie','m','obiettivo','misurato','errore','esperto'])
    for n in range(21,61):
        nome,k,m0=info[n-21];P=punti(n);v=w=0
        for r in open('%s/%d.ver'%(D,n)):
            r=r.split()
            if r[0]=='esperto':v+=int(r[1]);w+=int(r[2])
            elif float(r[2])>0:P.append((float(r[1]),math.log10(float(r[2])),int(r[3])))
        _,b=stima(P,voluta(n));V=[(y+b*(m0-m),N) for m,y,N in P if abs(m-m0)<.06];s=sum(N for _,N in V);y=sum(y*N for y,N in V)/s
        er=math.sqrt(sum(N*(a-y)**2 for a,N in V)/s/max(1,len(V)-1)) if len(V)>1 else .4
        W.writerow([n,nome,k,m0,due(10**-voluta(n)),due(max(1,10**-y)),'%.2f'%er,'%d su %d'%(v,w)])
