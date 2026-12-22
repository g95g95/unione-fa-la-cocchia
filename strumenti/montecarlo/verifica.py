#!/usr/bin/env python3
"""Le misure finali, con la m che sta nel gioco (livelli.txt).
  python3 verifica.py misura <cartella> <N> <partite dell'esperto> [livelli...]   aggiunge a <cartella>/<livello>.ver la probabilita' a caso e le vittorie dell'esperto
  (i livelli da 121 a 200 sono le versioni 2D dal 21 al 100)
  python3 verifica.py tabella <cartella>                                          mette insieme tutti i punti misurati e scrive risultati.csv"""
import sys,os,re,math,subprocess,csv,json
from concurrent.futures import ThreadPoolExecutor
from tara2 import voluta
Q=os.path.dirname(os.path.abspath(__file__));D=os.path.abspath(sys.argv[2])
def giro(*a):return subprocess.run(['./montecarlo','livelli.txt',*map(str,a)],cwd=Q,env={**os.environ,'NT':'1'},capture_output=True,text=True).stdout
def due(x): # due cifre
    e=10**(math.floor(math.log10(x))-1);return int(round(x/e)*e) if x>=10 else round(x)
def misura(n):
    F='%s/%d.ver'%(D,n);k=len(open(F).read().split('\n')) if os.path.exists(F) else 0 # ogni giro nuovo ha un seme nuovo
    o=open(F,'a')
    if E:
        r=giro('esperto',n,0,E,4000+n+100*k);m=re.search(r'vinte (\d+)/(\d+)',r);o.write('esperto %s %s\n'%(m[1],m[2]));o.flush()
    if N:
        r=giro('split',n,0,N,1,7000+n+100*k);m=re.search(r'm ([\d.]+) p ([\d.e+-]+)',r);o.write('caso %s %s %d\n'%(m[1],m[2],N));o.flush()
    print(n,open(F).read().replace('\n',' | '),flush=True)
if sys.argv[1]=='misura':
    N,E=int(sys.argv[3]),int(sys.argv[4]);L=[int(x) for x in sys.argv[5:]] or list(range(100,20,-1))
    with ThreadPoolExecutor(int(os.environ.get('PAR','4'))) as e:list(e.map(misura,L))
else:
    """solo le partite di verifica, giocate dopo la taratura con altri semi. Si fa la media delle probabilita' (e' quella che lo splitting stima
    senza errore sistematico), non dei logaritmi."""
    info=json.loads(subprocess.run(['node','livelli.js','nomi'],cwd=Q,capture_output=True,text=True).stdout.strip().splitlines()[-1])
    W=csv.writer(open(Q+'/risultati.csv','w'));W.writerow(['livello','versione','nome','cocchie','m','obiettivo','misurato','misure','esperto'])
    for n in [*range(21,101),*range(121,201)]:
        nome,k,m3,m2=info[(n-100 if n>100 else n)-21];m0=m2 if n>100 else m3;V=[];v=w=0
        for r in open('%s/%d.ver'%(D,n)):
            r=r.split()
            if r[0]=='esperto':v+=int(r[1]);w+=int(r[2])
            elif abs(float(r[1])-m0)<.0006:V.append((float(r[2]),int(r[3])))
        p=sum(a*N for a,N in V)/sum(N for _,N in V) if V else 0;print(n,nome,'voluto %.2f'%voluta(n),'misurato %.2f'%math.log10(p) if p else '-',['%.2g'%a for a,_ in V],'%d/%d'%(v,w))
        W.writerow([n-100 if n>100 else n,'2D' if n>100 else '3D',nome,k,m0,due(10**-voluta(n)),due(1/p) if p else '',len(V),'%d su %d'%(v,w)])
