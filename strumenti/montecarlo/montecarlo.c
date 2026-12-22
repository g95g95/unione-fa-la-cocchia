/* Il Monte Carlo del secondo e del terzo giro (livelli 21-100 di index.html).
 *
 * E' la stessa fisica di stepN() e delle funzioni *2 di index.html, riscritta in C nello stesso ordine: con le stesse mosse da' gli stessi
 * numeri, bit per bit (lo controlla prova.js). Se si tocca la fisica nel gioco va toccata anche qui.
 *
 * I giocatori:
 *   caso    lascia cadere ogni cocchia in un punto qualunque della bocca, appena puo'; usa una scossa quando il troppo pieno sta per scattare
 *           e gratta tutti i biglietti. E' lui che definisce la difficolta': o = 1 / probabilita' che vinca.
 *   esperto prova col motore un po' di punti dove far cadere la cocchia, guarda come finisce il mucchio e sceglie il migliore.
 *           Serve a controllare che giocando bene il livello si possa vincere davvero.
 *
 * Per probabilita' come 1 su 100.000 contare le vittorie a mano sarebbe lunghissimo: si usa la "multilevel splitting". La partita si divide in
 * tappe (la cocchia piu' grossa raggiunta); per ogni tappa si riparte N volte da stati veri di chi ci e' arrivato, e si guarda quanti passano
 * alla tappa dopo. Il prodotto delle frazioni e' una stima senza distorsione della probabilita' di vincere. Dove si vince abbastanza spesso
 * (comando "conta") la si confronta con il conteggio diretto.
 *
 *   gcc -O3 -march=native -ffp-contract=off -o montecarlo montecarlo.c -lm -lpthread
 *   ./montecarlo livelli.txt split <livello> <m|0> <N> <giri> <seme>     probabilita' del giocatore a caso
 *   ./montecarlo livelli.txt conta <livello> <m|0> <partite> <seme>      la stessa, contando
 *   ./montecarlo livelli.txt esperto <livello> <m|0> <partite> <seme>    quante ne vince l'esperto
 *   ./montecarlo livelli.txt tara <livello> <m di partenza> <N> <passi> <seme>   cerca la m che da' la probabilita' voluta (voluta(), in fondo)
 *   ./montecarlo livelli.txt mosse <livello> <file>                      rigioca le mosse di un file (per prova.js)
 * m e' la misura delle cocchie (0 = quella del livello). livelli.txt lo scrive livelli.js. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>

#define MAXB 260
#define MAXS 64
#define LINE_Y 108.0
#define HOLD_Y 52.0
#define STEP (1.0/120)
#define ITER 8
typedef struct{double ax,ay,bx,by,ux,uy,nx,ny,len,x0,x1,y0,y1,vx,vy;int cv;}Seg;
typedef struct{int n,k,kinds,ns,np,no;double m,g,re,mu,tx,tz,os,op,sw,cx,cz,R,Rm,fy,x0,x1,z0,z1,dz;Seg s[MAXS];double p[MAXS][2],o[16][10];double A[13][MAXS],P[4][MAXS];double rad[40];int top;}Lev;
typedef struct{double x,y,z,vx,vy,vz,r,R,im,born;int t,id;}Body;
typedef struct{int flat;Body b[MAXB];int n,idc,cur,next,maxT,shakes,picks,canDrop,over,won,seen[40],tkc,drops,shakeK,ntk,frame;double time,dropAt,overT,winAt,graceAt,shakeAt,tkP[40],tkAt;double sh[2];}St;
typedef struct{uint64_t a,b;int half;}Rng;
static Lev LV[256];static int nLV;
static double u01(Rng*r){if(r->half)return .5;uint64_t x=r->a,y=r->b;r->a=y;x^=x<<23;r->b=x^y^(x>>17)^(y>>26);return((r->b+y)>>11)*(1.0/9007199254740992.0);}
static void seedR(Rng*r,uint64_t s){uint64_t z;r->half=0;for(int i=0;i<2;i++){s+=0x9E3779B97F4A7C15ull;z=s;z=(z^(z>>30))*0xBF58476D1CE4E5B9ull;z=(z^(z>>27))*0x94D049BB133111EBull;(&r->a)[i]=z^(z>>31);}}

static inline double segHit(double X,double Y,const Seg*s,double R,double*HX,double*HY){
  double px=X-s->ax,py=Y-s->ay,t=px*s->ux+py*s->uy;
  if(t>=0&&t<=s->len){double sd=px*s->nx+py*s->ny;if(sd>=R||sd<-8)return 0;*HX=s->nx;*HY=s->ny;return R-sd;}
  if(t<0||!s->cv)return 0;
  px=X-s->bx;py=Y-s->by;if(px*s->vx+py*s->vy>=0)return 0;
  double d2=px*px+py*py;if(d2>=R*R)return 0;double d=sqrt(d2);if(d==0)d=1e-4;*HX=px/d;*HY=py/d;return R-d;
}
/* le stesse operazioni di prima ma su tutti i segmenti insieme, cosi' il compilatore usa i registri vettoriali; i numeri non cambiano */
static int inPoly(const Lev*L,double x,double y){int n=L->np;long c=0;const double*ax=L->P[0],*ay=L->P[1],*bx=L->P[2],*by=L->P[3];
  for(int i=0;i<n;i++){long u=(ay[i]>y),v=(by[i]>y),w=x<(bx[i]-ax[i])*(y-ay[i])/(by[i]-ay[i])+ax[i];c+=(u^v)&w;}return c&1;}
/* segmenti che la palla potrebbe toccare: scarto largo e veloce, poi decide segHit */
static inline uint64_t near(const Lev*L,double X,double Y,double R){double h[MAXS];int n=L->ns;const double*ax=L->A[0],*ay=L->A[1],*nx=L->A[2],*ny=L->A[3];double q=R+1;
  for(int i=0;i<n;i++)h[i]=(X-ax[i])*nx[i]+(Y-ay[i])*ny[i];
  uint64_t m=0;for(int i=0;i<n;i++)m|=(uint64_t)(h[i]<q&&h[i]>-q-9)<<i;return m;}
typedef struct{int a,b;double nx,ny,nz,jn,bias;}Con;
/* dov'e' un ostacolo al tempo tm, come obAt() nel gioco */
static inline double osc(double p){p-=floor(p);return p<.5?16*p*(.5-p):-16*(p-.5)*(1-p);}
static inline void obAt(const double*o,double tm,double*X,double*Z,double*Y){*X=o[0];*Z=o[1];*Y=0;if(o[8]!=0){double p=tm/o[8]+o[9],q=osc(p+.25);*X+=o[5]*osc(p);*Z+=o[6]*q;*Y=o[7]*q;}}
/* le pareti: scrive in w fino a nw contatti {nx,ny,nz,d} */
static int walls(const Lev*g,double tm,double x,double y,double z,double R,double w[][4]){
  int n=0,i;double d,hx,hy;
  #define F(a,b,c,e) do{w[n][0]=a;w[n][1]=b;w[n][2]=c;w[n][3]=e;n++;}while(0)
  if(g->k==0){double ex=x-g->cx,ez=z-g->cz,rho=sqrt(ex*ex+ez*ez);if(rho>.5){ex/=rho;ez/=rho;}else{ex=1;ez=0;}
    for(uint64_t mm=near(g,rho,y,R);mm;mm&=mm-1){i=__builtin_ctzll(mm);d=segHit(rho,y,&g->s[i],R,&hx,&hy);if(d>0)F(hx*ex,hy,hx*ez,d);}}
  else if(g->k==1){for(uint64_t mm=near(g,x,y,R);mm;mm&=mm-1){i=__builtin_ctzll(mm);d=segHit(x,y,&g->s[i],R,&hx,&hy);if(d>0)F(hx,hy,0,d);}
    if((d=R-z)>0)F(0,0,1,d);if((d=R-(g->dz-z))>0)F(0,0,-1,d);}
  else{if((d=R-(g->fy-y))>0)F(0,-1,0,d);
    for(uint64_t mm=near(g,x,z,R);mm;mm&=mm-1){i=__builtin_ctzll(mm);d=segHit(x,z,&g->s[i],R,&hx,&hy);if(d>0)F(hx,0,hy,d);}}
  for(i=0;i<g->no;i++){const double*o=g->o[i];double OX,OZ,OY;obAt(o,tm,&OX,&OZ,&OY);double cy=y<o[3]+OY?o[3]+OY:y>o[4]+OY?o[4]+OY:y,dx=x-OX,dy=y-cy,dz=z-OZ;d=dx*dx+dy*dy+dz*dz;
    if(d<(R+o[2])*(R+o[2])){d=sqrt(d);if(d<.01)F(0,-1,0,R+o[2]);else F(dx/d,dy/d,dz/d,R+o[2]-d);}}
  return n;
}
/* come walls, ma applicando subito ogni spinta come fa fixWall (il gioco misura tutte le pareti dalla posizione di partenza solo per il profilo:
   qui si rifa' lo stesso ordine di letture) */
static void fixw(const Lev*g,double tm,Body*b){
  double R=b->r,d,hx,hy;int i;
  if(g->k==0){double ex=b->x-g->cx,ez=b->z-g->cz,rho=sqrt(ex*ex+ez*ez);if(rho>.5){ex/=rho;ez/=rho;}else{ex=1;ez=0;}double y=b->y;
    for(uint64_t mm=near(g,rho,y,R);mm;mm&=mm-1){i=__builtin_ctzll(mm);d=segHit(rho,y,&g->s[i],R,&hx,&hy);if(d>0){b->x+=hx*ex*d;b->y+=hy*d;b->z+=hx*ez*d;}}}
  else if(g->k==1){double x=b->x,y=b->y;for(uint64_t mm=near(g,x,y,R);mm;mm&=mm-1){i=__builtin_ctzll(mm);d=segHit(x,y,&g->s[i],R,&hx,&hy);if(d>0){b->x+=hx*d;b->y+=hy*d;}}
    if((d=R-b->z)>0)b->z+=1*d;if((d=R-(g->dz-b->z))>0)b->z+=-1*d;}
  else{if((d=R-(g->fy-b->y))>0)b->y+=-1*d;double x=b->x,z=b->z;
    for(uint64_t mm=near(g,x,z,R);mm;mm&=mm-1){i=__builtin_ctzll(mm);d=segHit(x,z,&g->s[i],R,&hx,&hy);if(d>0){b->x+=hx*d;b->z+=hy*d;}}}
  for(i=0;i<g->no;i++){const double*o=g->o[i];double OX,OZ,OY;obAt(o,tm,&OX,&OZ,&OY);double cy=b->y<o[3]+OY?o[3]+OY:b->y>o[4]+OY?o[4]+OY:b->y,dx=b->x-OX,dy=b->y-cy,dz=b->z-OZ;d=dx*dx+dy*dy+dz*dz;
    if(d<(R+o[2])*(R+o[2])){d=sqrt(d);if(d<.01)b->y+=-1*(R+o[2]);else{double q=R+o[2]-d;b->x+=dx/d*q;b->y+=dy/d*q;b->z+=dz/d*q;}}}
}
static void back2(const Lev*g,Body*b){
  double ex=0,ez=0,px,py,bd=1e9,nx=0,ny=0;
  if(g->k==0){ex=b->x-g->cx;ez=b->z-g->cz;double rho=sqrt(ex*ex+ez*ez);if(rho>.5){ex/=rho;ez/=rho;}else{ex=1;ez=0;}px=rho;py=b->y;}
  else if(g->k==1){px=b->x;py=b->y;if(b->z<1)b->z=1;if(b->z>g->dz-1)b->z=g->dz-1;}
  else{px=b->x;py=b->z;if(b->y>g->fy-1)b->y=g->fy-1;}
  if(inPoly(g,px,py))return;
  for(int i=0;i<g->ns;i++){const Seg*s=&g->s[i];double t=fmax(0,fmin(s->len,(px-s->ax)*s->ux+(py-s->ay)*s->uy)),qx=s->ax+s->ux*t,qy=s->ay+s->uy*t,d=(px-qx)*(px-qx)+(py-qy)*(py-qy);
    if(d<bd){bd=d;nx=qx+s->nx*2;ny=qy+s->ny*2;}}
  if(g->k==0){nx=fmax(0,nx);b->x=g->cx+ex*nx;b->z=g->cz+ez*nx;b->y=ny;}else if(g->k==1){b->x=nx;b->y=ny;}else{b->x=nx;b->z=ny;}
  b->vx=b->vy=b->vz=0;
}
static void mouth(const Lev*g,double*x,double*z,double r){
  double d;int i,k;
  if(g->k==0){double ex=*x-g->cx,ez=*z-g->cz,m=g->R-r-.5;d=sqrt(ex*ex+ez*ez);if(d>m){*x=g->cx+ex/d*m;*z=g->cz+ez/d*m;}return;}
  if(g->k==1){*x=fmax(g->x0+r+.5,fmin(g->x1-r-.5,*x));*z=g->n>100?g->cz:fmax(r+.5,fmin(g->dz-r-.5,*z));return;} /* i livelli da 121 a 200 sono le versioni 2D: tutto sullo stesso piano */
  for(k=0;k<8;k++){
    if(!inPoly(g,*x,*z)){double bd=1e9,nx=0,nz=0;
      for(i=0;i<g->ns;i++){const Seg*s=&g->s[i];double t=fmax(0,fmin(s->len,(*x-s->ax)*s->ux+(*z-s->ay)*s->uy)),qx=s->ax+s->ux*t,qz=s->ay+s->uy*t;d=(*x-qx)*(*x-qx)+(*z-qz)*(*z-qz);if(d<bd){bd=d;nx=qx+s->nx*(r+.5);nz=qz+s->ny*(r+.5);}}
      *x=nx;*z=nz;}
    int ok=1;double X=*x,Z=*z,hx,hy;for(i=0;i<g->ns;i++){d=segHit(X,Z,&g->s[i],r+.5,&hx,&hy);if(d>.001){X+=hx*d;Z+=hy*d;ok=0;}}*x=X;*z=Z;if(ok)return;}
}
static void mk(const Lev*L,St*s,Body*b,int t,double x,double y,double z){double R=L->rad[t],m=R*R/1000;memset(b,0,sizeof *b);b->id=s->idc++;b->t=t;b->x=x;b->y=y;b->z=z;b->r=b->R=R;b->im=1/m;b->born=s->time;}
static int hitN(const Lev*L,const St*s,double x,double y,double z,double r){double w[MAXS][4];if(walls(L,s->time,x,y,z,r,w))return 1;
  for(int i=0;i<s->n;i++){const Body*b=&s->b[i];double dx=b->x-x,dy=b->y-y,dz=b->z-z,rr=b->r+r;if(dx*dx+dy*dy+dz*dz<rr*rr)return 1;}return 0;}
static double landN(const Lev*L,const St*s,double x,double z,double r){double y=HOLD_Y;while(y<L->fy&&!hitN(L,s,x,y+4,z,r))y+=4;return y;}
static int hiTier(const Lev*L,const St*s){int m=s->maxT,T=L->top;if(m<=5)return m-1>0?m-1:0;return m-1-(m-5)*(T<18?4:T<23?3:2)/(T-5);}
static int pick(const Lev*L,St*s,Rng*r){int h=hiTier(L,s),l=h-4>0?h-4:0;
  if(++s->picks%7==0){int c[40]={0};for(int i=0;i<s->n;i++)if(s->b[i].t<l)c[s->b[i].t]++;for(int t=0;t<l;t++)if(c[t]%2)return t;}
  return l+(int)floor(u01(r)*(h-l+1));}
static void fresh(const Lev*L,St*s,Rng*r){
  memset(s,0,sizeof *s);s->flat=L->n>100;s->idc=1;s->shakes=2;s->canDrop=1;s->shakeAt=-9;s->shakeK=4;
  s->cur=pick(L,s,r);s->next=pick(L,s,r);
  for(int i=0;i<3;i++){double x=L->x0+(L->x1-L->x0)*(.25+.25*i),z=L->z0+L->dz*(.35+.15*i);mouth(L,&x,&z,L->rad[0]);double y=landN(L,s,x,z,L->rad[0]);mk(L,s,&s->b[s->n],0,x,y,z);s->b[s->n].born=-5;s->n++;}
}
static const double SK_T[4]={0,.13,.26,.39},SK_X[4]={1,-2,2,-1},SK_Z[4]={1.3,-1.3,-1.3,1.3};
static void shakeStep(St*s,Rng*r){while(s->shakeK<4&&s->time-s->shakeAt>=SK_T[s->shakeK]){int k=s->shakeK++;double ax=s->sh[0]*SK_X[k]*520,az=s->sh[1]*SK_Z[k]*520;
  for(int i=0;i<s->n;i++){Body*b=&s->b[i];b->vx+=ax;b->vy-=k?160:420+u01(r)*160;if(!s->flat)b->vz+=az;}}}
static void shake(St*s,Rng*r){if(s->over||s->winAt||s->shakes<=0)return;s->shakes--;s->shakeAt=s->time;s->shakeK=0;for(int i=0;i<2;i++)s->sh[i]=u01(r)<.5?1:-1;s->graceAt=s->time+2;s->overT=0;}
static void merge(const Lev*L,St*s,int ia,int ib){
  Body a=s->b[ia],b=s->b[ib];int hi=ia>ib?ia:ib,lo=ia<ib?ia:ib;
  memmove(&s->b[hi],&s->b[hi+1],(s->n-hi-1)*sizeof(Body));s->n--;memmove(&s->b[lo],&s->b[lo+1],(s->n-lo-1)*sizeof(Body));s->n--;
  int nt=a.t+1;Body*q=&s->b[s->n];mk(L,s,q,nt,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);q->r=L->rad[a.t];q->vx=(a.vx+b.vx)*.3;q->vy=(a.vy+b.vy)*.3;q->vz=(a.vz+b.vz)*.3;s->n++;
  if(nt>s->maxT)s->maxT=nt;
  if(!s->seen[nt]){s->seen[nt]=1;int T=L->top,e=(int)floor((T-2)/10.0+.5);if(e<1)e=1;if(nt>=2&&nt<T&&nt%e==0){s->tkP[s->ntk++]=fmin(.95,.33+.05*s->tkc);s->tkc++;s->tkAt=s->time+.9;}}
  if(nt==L->top){s->winAt=s->time+1.8;s->canDrop=0;s->dropAt=s->time+99;}
}
static void stepN(const Lev*L,St*s,Rng*rg){
  const double dt=STEP;s->time+=dt;if(s->shakeK<4)shakeStep(s,rg);int n=s->n,i,j,it,nc=0,ma=-1,mb=-1;static __thread Con cs[8192];double w[MAXS][4];
  double fx=L->tx,fz=L->tz;if(L->os){double p=s->time/L->op;p-=floor(p);fx+=L->os*(p<.5?16*p*(.5-p):-16*(p-.5)*(1-p));}
  for(i=0;i<n;i++){Body*b=&s->b[i];b->vy+=L->g*dt;
    double ax=fx,az=fz;if(L->sw){double ex=b->x-L->cx,ez=b->z-L->cz;ax-=L->sw*ez/L->Rm;az+=L->sw*ex/L->Rm;}b->vx+=ax*dt;b->vz+=az*dt;
    if(b->r<b->R)b->r=fmin(b->R,b->r+b->R*dt*7);
    double sp=sqrt(b->vx*b->vx+b->vy*b->vy+b->vz*b->vz);if(sp>1500){sp=1500/sp;b->vx*=sp;b->vy*=sp;b->vz*=sp;}}
  static __thread double PX[MAXB],PY[MAXB],PZ[MAXB],PR[MAXB],D2[MAXB],Q2[MAXB];for(i=0;i<n;i++){PX[i]=s->b[i].x;PY[i]=s->b[i].y;PZ[i]=s->b[i].z;PR[i]=s->b[i].r;}
  for(i=0;i<n;i++){Body*a=&s->b[i];int k=walls(L,s->time,a->x,a->y,a->z,a->r+.6,w);
    for(j=0;j<k;j++){Con*c=&cs[nc++];c->a=-1;c->b=i;c->nx=w[j][0];c->ny=w[j][1];c->nz=w[j][2];c->jn=0;c->bias=0;}
    {double ax=PX[i],ay=PY[i],az=PZ[i],ar=PR[i];for(j=i+1;j<n;j++){double dx=PX[j]-ax,dy=PY[j]-ay,dz=PZ[j]-az,rr=ar+PR[j]+.6;D2[j]=dx*dx+dy*dy+dz*dz;Q2[j]=rr*rr;}}
    for(j=i+1;j<n;j++){if(D2[j]<Q2[j]){Body*b=&s->b[j];double dx=b->x-a->x,dy=b->y-a->y,dz=b->z-a->z,d2=D2[j];
        if(a->t==b->t&&a->t<L->top&&ma<0&&a->r>=a->R*.9&&b->r>=b->R*.9){ma=i;mb=j;continue;}
        double d=sqrt(d2);if(d==0)d=1e-4;Con*c=&cs[nc++];c->a=i;c->b=j;c->nx=dx/d;c->ny=dy/d;c->nz=dz/d;c->jn=0;c->bias=0;}}
    if(nc>8000)break;}
  static const Body Z0;
  for(it=-1;it<=ITER;it++)for(i=0;i<nc;i++){Con*c=&cs[i];Body*a=c->a<0?(Body*)&Z0:&s->b[c->a],*b=&s->b[c->b];double ima=c->a<0?0:a->im;
    double rx=b->vx-a->vx,ry=b->vy-a->vy,rz=b->vz-a->vz,vn=rx*c->nx+ry*c->ny+rz*c->nz,dj,j0;
    if(it<0){c->bias=vn<-140?-L->re*vn:0;continue;}
    if(it<ITER){dj=(c->bias-vn)/(ima+b->im);j0=c->jn;c->jn=fmax(j0+dj,0);dj=c->jn-j0;
      b->vx+=dj*c->nx*b->im;b->vy+=dj*c->ny*b->im;b->vz+=dj*c->nz*b->im;
      if(c->a>=0){a->vx-=dj*c->nx*ima;a->vy-=dj*c->ny*ima;a->vz-=dj*c->nz*ima;}
      continue;}
    rx-=vn*c->nx;ry-=vn*c->ny;rz-=vn*c->nz;double tl=sqrt(rx*rx+ry*ry+rz*rz);if(tl<1e-6)continue;
    dj=fmin(tl/(ima+b->im),L->mu*c->jn)/tl;
    b->vx-=rx*dj*b->im;b->vy-=ry*dj*b->im;b->vz-=rz*dj*b->im;
    if(c->a>=0){a->vx+=rx*dj*ima;a->vy+=ry*dj*ima;a->vz+=rz*dj*ima;}}
  if(s->time<s->graceAt)for(i=0;i<n;i++){Body*b=&s->b[i];double room=b->y-b->r-LINE_Y-6,v=room>0?-sqrt(2*L->g*room):0;if(b->vy<v)b->vy=v;}
  for(i=0;i<n;i++){Body*b=&s->b[i];b->x+=b->vx*dt;b->y+=b->vy*dt;b->z+=b->vz*dt;}
  for(it=0;it<3;it++){
    for(i=0;i<nc;i++){Con*c=&cs[i];if(c->a<0)continue;Body*a=&s->b[c->a],*b=&s->b[c->b];
      double ex=b->x-a->x,ey=b->y-a->y,ez=b->z-a->z,ed=sqrt(ex*ex+ey*ey+ez*ez);if(ed==0)ed=1e-4;double pen=a->r+b->r-ed;
      if(pen>.4){double k=(pen-.4)*.45/(a->im+b->im)/ed;a->x-=ex*k*a->im;a->y-=ey*k*a->im;a->z-=ez*k*a->im;b->x+=ex*k*b->im;b->y+=ey*k*b->im;b->z+=ez*k*b->im;}}
    for(i=0;i<n;i++){Body*b=&s->b[i];fixw(L,s->time,b);back2(L,b);if(b->y<b->r&&s->time-b->born>.2){b->y=b->r;if(b->vy<0)b->vy=0;}}}
  if(ma>=0)merge(L,s,ma,mb);
  /* troppo pieno */
  int hot=0;for(i=0;i<s->n;i++){Body*b=&s->b[i];if(s->time-b->born>1.1&&b->y-b->r<LINE_Y){hot=1;break;}}
  if(s->winAt){s->overT=0;if(s->time>s->winAt){s->over=1;s->won=1;}return;}
  if(s->time<s->graceAt)return;
  if(s->time<s->graceAt+2){for(i=0;i<s->n;i++){Body*b=&s->b[i];if(b->vx*b->vx+b->vy*b->vy+b->vz*b->vz>150*150)return;}}
  s->overT=hot?s->overT+dt:fmax(0,s->overT-dt*2);if(s->overT>2.4)s->over=1;
}
/* il resto del ciclo del gioco: dopo mezzo secondo tocca alla cocchia dopo, e i biglietti si grattano */
static void after(const Lev*L,St*s,Rng*r){
  if(!s->canDrop&&!s->winAt&&s->time-s->dropAt>.5){s->cur=s->next;s->next=pick(L,s,r);s->canDrop=1;}
  if(s->ntk&&!s->winAt&&!s->over&&s->time>s->tkAt){double p=s->tkP[0];memmove(s->tkP,s->tkP+1,(--s->ntk)*sizeof(double));s->tkAt=s->time+.5;
    if(u01(r)<p)s->shakes+=u01(r)<1.0/15?3:1;else if(u01(r)<.05)s->shakes++;}
}
static void drop(const Lev*L,St*s,double x,double z){mouth(L,&x,&z,L->rad[s->cur]);if(s->n>=MAXB-2){s->over=1;return;}mk(L,s,&s->b[s->n],s->cur,x,HOLD_Y,z);s->b[s->n].vy=60;s->n++;s->canDrop=0;s->dropAt=s->time;s->drops++;}
static void tick(const Lev*L,St*s,Rng*r){for(int k=0;k<2&&!s->over;k++)stepN(L,s,r);if(!s->over)after(L,s,r);}
static void inside(const Lev*L,Rng*r,double*x,double*z){int k=0;do{*x=L->x0+u01(r)*(L->x1-L->x0);*z=L->z0+u01(r)*L->dz;
  if(L->k==0){double ex=*x-L->cx,ez=*z-L->cz;if(ex*ex+ez*ez<L->R*L->R)return;}else if(L->k==1)return;else if(inPoly(L,*x,*z))return;}while(++k<200);}
/* un turno del giocatore a caso */
static void caso(const Lev*L,St*s,Rng*r){
  if(s->overT>1.2&&s->shakes>0)shake(s,r);
  if(s->canDrop&&!s->winAt){double x,z;inside(L,r,&x,&z);drop(L,s,x,z);}
  tick(L,s,r);
}
/* ---------- l'esperto ---------- */
/* quanto e' messo male un mucchio: spazio occupato, coppie lontane, piccole sepolte, altezza */
static double value(const Lev*L,const St*s){
  double v=0,top=1e9;int i,j;if(s->won||s->winAt)return 1e9;if(s->over)return -1e9;
  double T=L->top,RT=L->rad[L->top];int lo=hiTier(L,s)-4;
  for(i=0;i<s->n;i++){const Body*b=&s->b[i];double q=b->R/RT;v-=1.0+2.2*q*q*q*6;if(b->y-b->r<top)top=b->y-b->r;
    if(b->y-b->r<LINE_Y+40){double h=(LINE_Y+40-(b->y-b->r))/40;v-=6*h*h;}
    double best=1e9,near1=1e9;for(j=0;j<s->n;j++)if(j!=i){const Body*c=&s->b[j];double dx=b->x-c->x,dy=b->y-c->y,dz=b->z-c->z,g=sqrt(dx*dx+dy*dy+dz*dz)-b->r-c->r;
      if(c->t==b->t&&g<best)best=g;if(c->t==b->t+1&&g<near1)near1=g;}
    if(best<1e8)v+=1.1*exp(-best/40)*(1+b->t/T);if(near1<1e8)v+=.55*exp(-near1/30)*(1+b->t/T);
    /* le piccole che non cadono piu': meglio in basso; le grosse pure, con le piccole sopra raggiungibili */
    v-=.35*(L->fy-b->y)/400*(1+3*q);if(b->t<lo)v-=.3;}
  v+=s->maxT*1.5;v+=2.0*s->shakes;return v;
}
static void sim(const Lev*L,St*q,Rng*r,double secs){double t=q->time+secs;q->canDrop=0;double keep=q->dropAt;q->dropAt=1e9;while(q->time<t&&!q->over&&!q->winAt)stepN(L,q,r);q->dropAt=keep;}
static int CAND=26;
static void esperto(const Lev*L,St*s,Rng*r){
  if(s->overT>1.0&&s->shakes>0){shake(s,r);for(int k=0;k<90&&!s->over;k++)tick(L,s,r);return;}
  if(!(s->canDrop&&!s->winAt)){tick(L,s,r);return;}
  /* aspetta che il mucchio si calmi un po' */
  if(s->time-s->dropAt<.9){tick(L,s,r);return;}
  static __thread St q,q1;double bv=-1e18,bx=0,bz=0;double cx[80],cz[80];int nc=0;double rc=L->rad[s->cur];
  for(int i=0;i<s->n&&nc<14;i++)if(s->b[i].t==s->cur){cx[nc]=s->b[i].x;cz[nc++]=s->b[i].z;}
  for(int i=0;i<s->n&&nc<22;i++)if(s->b[i].t==s->cur+1){cx[nc]=s->b[i].x+(u01(r)-.5)*rc;cz[nc++]=s->b[i].z+(u01(r)-.5)*rc;}
  int base=nc;while(nc<base+CAND&&nc<78){inside(L,r,&cx[nc],&cz[nc]);nc++;}
  double val[80];int best3[3]={0,0,0};
  for(int c=0;c<nc;c++){mouth(L,&cx[c],&cz[c],rc);q=*s;Rng r2=*r;drop(L,&q,cx[c],cz[c]);sim(L,&q,&r2,1.0);val[c]=value(L,&q);}
  /* i tre migliori si guardano anche con la cocchia dopo */
  for(int k=0;k<3;k++){int b=-1;for(int c=0;c<nc;c++){int used=0;for(int e=0;e<k;e++)if(best3[e]==c)used=1;if(!used&&(b<0||val[c]>val[b]))b=c;}best3[k]=b;}
  for(int k=0;k<3;k++){int c=best3[k];q=*s;Rng r2=*r;drop(L,&q,cx[c],cz[c]);sim(L,&q,&r2,.8);double b2=-1e18;
    if(!q.over&&!q.winAt){double ax[24],az[24];int na=0;double rn=L->rad[q.next];for(int i=0;i<q.n&&na<6;i++)if(q.b[i].t==q.next){ax[na]=q.b[i].x;az[na++]=q.b[i].z;}Rng r3=*r;while(na<12){inside(L,&r3,&ax[na],&az[na]);na++;}
      for(int e=0;e<na;e++){q1=q;q1.cur=q.next;double X=ax[e],Z=az[e];mouth(L,&X,&Z,rn);drop(L,&q1,X,Z);sim(L,&q1,&r3,.7);double v=value(L,&q1);if(v>b2)b2=v;}}
    else b2=value(L,&q);
    if(b2>bv){bv=b2;bx=cx[c];bz=cz[c];}}
  drop(L,s,bx,bz);tick(L,s,r);
}
/* ---------- caricamento ---------- */
static double RA=24,RB=76;
static void radii(Lev*L,double m){L->m=m;for(int i=0;i<=L->top;i++)L->rad[i]=floor(m*RA*pow(RB/RA,(double)i/L->top)*100+.5)/100;}
static void load(const char*f){FILE*h=fopen(f,"r");if(!h){perror(f);exit(1);}
  while(1){Lev*L=&LV[nLV];memset(L,0,sizeof *L);if(fscanf(h,"%d %d %d %lf %lf %lf %lf %lf %lf %lf %lf %lf",&L->n,&L->k,&L->kinds,&L->m,&L->g,&L->re,&L->mu,&L->tx,&L->tz,&L->os,&L->op,&L->sw)!=12)break;
    fscanf(h,"%lf %lf %lf %lf %lf %lf %lf %lf %lf %lf",&L->cx,&L->cz,&L->R,&L->Rm,&L->fy,&L->x0,&L->x1,&L->z0,&L->z1,&L->dz);
    fscanf(h,"%d",&L->ns);for(int i=0;i<L->ns;i++){Seg*s=&L->s[i];fscanf(h,"%lf %lf %lf %lf %lf %lf %lf %lf %lf %d %lf %lf",&s->ax,&s->ay,&s->bx,&s->by,&s->ux,&s->uy,&s->nx,&s->ny,&s->len,&s->cv,&s->vx,&s->vy);}
    fscanf(h,"%d",&L->np);for(int i=0;i<L->np;i++)fscanf(h,"%lf %lf",&L->p[i][0],&L->p[i][1]);
    fscanf(h,"%d",&L->no);for(int i=0;i<L->no;i++)for(int j=0;j<10;j++)fscanf(h,"%lf",&L->o[i][j]);
    for(int i=0;i<L->ns;i++){L->A[0][i]=L->s[i].ax;L->A[1][i]=L->s[i].ay;L->A[2][i]=L->s[i].nx;L->A[3][i]=L->s[i].ny;}
    for(int i=0,j=L->np-1;i<L->np;j=i++){L->P[0][i]=L->p[i][0];L->P[1][i]=L->p[i][1];L->P[2][i]=L->p[j][0];L->P[3][i]=L->p[j][1];}
    L->top=L->kinds-1;radii(L,L->m);nLV++;}
  fclose(h);}
static Lev*find(int n){for(int i=0;i<nLV;i++)if(LV[i].n==n)return &LV[i];fprintf(stderr,"livello %d?\n",n);exit(1);}
/* ---------- lavori in parallelo ---------- */
static int NT;static const Lev*WL;static int JN,Jnext;static uint64_t JS;static void(*JF)(int,Rng*);static pthread_mutex_t MX=PTHREAD_MUTEX_INITIALIZER;
static void*wk(void*a){(void)a;for(;;){int i=__sync_fetch_and_add(&Jnext,1);if(i>=JN)return 0;Rng r;seedR(&r,JS*1000003ull+i*7919ull+17);JF(i,&r);}}
static void par(int n,uint64_t seed,void(*f)(int,Rng*)){pthread_t t[64];JN=n;Jnext=0;JS=seed;JF=f;for(int i=0;i<NT;i++)pthread_create(&t[i],0,wk,0);for(int i=0;i<NT;i++)pthread_join(t[i],0);}
/* ---------- splitting ---------- */
static St*SA,*SB;static double*wA,*wB;static int*anc;static int nA,nB,goal;static long dropsTot;
#define LIMIT 1600 /* secondi di gioco: una partita vera finisce molto prima */
static double BETA=.8;
/* chi va piu' lontano, a pari cocchia massima, e' soprattutto chi ha ancora scosse (correlazione 0,7-0,8 col rango finale, misurata su 560 partite) */
static double guida(const St*s){return exp(BETA*(s->shakes>8?8:s->shakes));}
static void splitJob(int i,Rng*r){static __thread St s;double w=wA[i];if(nA)s=SA[anc[i]];else fresh(WL,&s,r);
  while(!s.over&&s.maxT<goal&&s.time<LIMIT)caso(WL,&s,r);
  if(s.maxT>=goal){pthread_mutex_lock(&MX);wB[nB]=w;SB[nB++]=s;dropsTot+=s.drops;pthread_mutex_unlock(&MX);}}
/* Ogni traguardo: chi ci e' arrivato (con il suo peso) viene copiato n volte in tutto, in proporzione a peso x guida; il peso della copia si divide
   per la guida, cosi' la somma dei pesi resta una stima corretta della probabilita' qualunque sia la guida: cambia solo quanto balla.
   La scelta e' sistematica (un solo numero a caso, poi passi uguali): chi conta uguale viene copiato lo stesso numero di volte. */
static double split(const Lev*L,int N,uint64_t seed,int verb){
  int M=2*N,g0=(int)(L->top*.55),g1=(int)(L->top*.70);WL=L;double p=1;nA=0;Rng rs;seedR(&rs,seed*7+5);
  SA=malloc(sizeof(St)*M);SB=malloc(sizeof(St)*M);wA=malloc(sizeof(double)*M);wB=malloc(sizeof(double)*M);anc=malloc(sizeof(int)*M);double*g=malloc(sizeof(double)*M);
  for(goal=g0;goal<=L->top;goal++){int n=goal<g1?N:M;
    if(!nA)for(int i=0;i<n;i++)wA[i]=1.0/n;
    else{double S=0;for(int i=0;i<nA;i++){g[i]=guida(&SA[i]);S+=wB[i]*g[i];}
      double u=u01(&rs),c=0;int k=0;for(int i=0;i<nA;i++){c+=wB[i]*g[i]/S*n;while(k<n&&k+u<c){anc[k]=i;wA[k]=S/n/g[i];k++;}}while(k<n){anc[k]=nA-1;wA[k]=S/n/g[nA-1];k++;}}
    nB=0;dropsTot=0;par(n,seed*131+goal,splitJob);double pp=p;p=0;for(int i=0;i<nB;i++)p+=wB[i];
    if(verb>0)printf("  rango %d: %d su %d (cadute %.0f, p %.3g)\n",goal+1,nB,n,nB?(double)dropsTot/nB:0,p);
    St*t=SA;SA=SB;SB=t;nA=nB;if(!nB){p=verb<0?pp*pow(.12,L->top-goal+1)*.2:0;break;}}
  free(SA);free(SB);free(wA);free(wB);free(anc);free(g);return p;}
static int W;static long Wd;static double Wt;static int hist[40];
static void contaJob(int i,Rng*r){(void)i;static __thread St s;fresh(WL,&s,r);while(!s.over&&s.time<LIMIT)caso(WL,&s,r);pthread_mutex_lock(&MX);if(s.won){W++;}Wd+=s.drops;Wt+=s.time;hist[s.maxT]++;pthread_mutex_unlock(&MX);}
static void espJob(int i,Rng*r){(void)i;static __thread St s;fresh(WL,&s,r);while(!s.over&&s.time<LIMIT)esperto(WL,&s,r);pthread_mutex_lock(&MX);if(s.won)W++;Wd+=s.drops;Wt+=s.time;hist[s.maxT]++;pthread_mutex_unlock(&MX);}
/* il livello 21 si vince a caso 1 volta su 3, il 60 1 su 100.000; il terzo giro riparte da 1 su 100 al 61 e arriva a 1 su 100.000 al 100 */
static double voluta(int n){if(n>100)n-=100;if(n>60)return -2-(n-61)*3/39.0;return -log10(3)-(n-21)*(5-log10(3))/39;}
static void tara(Lev*L,double m,int N,int passi,uint64_t sd){
  double X[64],Y[64],T=voluta(L->n),b=-14;int n=0;
  for(int i=0;i<passi;i++){radii(L,m);double lp=log10(split(L,N,sd+i*37,-1));X[n]=m;Y[n]=lp;n++;fprintf(stderr,"%d m %.4f log10 p %.2f (voluto %.2f)\n",L->n,m,lp,T);
    /* retta sui punti, quelli vicini al voluto contano di piu'; la pendenza e' tenuta ferma verso -14 finche' i punti sono pochi */
    double w,sw=0,sx=0,sy=0,sxx=0,sxy=0;for(int k=0;k<n;k++){w=1/(.05+(Y[k]-T)*(Y[k]-T));sw+=w;sx+=w*X[k];sy+=w*Y[k];}sx/=sw;sy/=sw;
    for(int k=0;k<n;k++){w=1/(.05+(Y[k]-T)*(Y[k]-T))/sw;sxx+=w*(X[k]-sx)*(X[k]-sx);sxy+=w*(X[k]-sx)*(Y[k]-sy);}
    b=(sxy-14*.0004)/(sxx+.0004);if(b>-5)b=-5;if(b<-45)b=-45;double d=sx+(T-sy)/b;if(d>m+.2)d=m+.2;if(d<m-.2)d=m-.2;m=fmax(.5,fmin(2.2,d));}
  printf("tara %d m %.4f pendenza %.1f voluto %.2f ultimo %.2f\n",L->n,m,b,T,Y[n-1]);}
int main(int c,char**v){
  if(c<4){fprintf(stderr,"vedi i commenti in cima\n");return 1;}
  if(getenv("RA"))RA=atof(getenv("RA"));if(getenv("RB"))RB=atof(getenv("RB"));load(v[1]);NT=getenv("NT")?atoi(getenv("NT")):(int)sysconf(_SC_NPROCESSORS_ONLN);if(getenv("RA"))RA=atof(getenv("RA"));if(getenv("RB"))RB=atof(getenv("RB"));if(getenv("CAND"))CAND=atoi(getenv("CAND"));if(getenv("BETA"))BETA=atof(getenv("BETA"));const char*cmd=v[2];Lev*L=find(atoi(v[3]));
  if(!strcmp(cmd,"mosse")){ /* file: numero di mosse, poi "x z tipo passi" (tipo -1: scossa); casi fissi a .5; stampa i corpi */
    FILE*h=fopen(v[4],"r");int n;if(!h||fscanf(h,"%d",&n)!=1)return 1;Rng r;seedR(&r,1);r.half=1;static St s;fresh(L,&s,&r);
    for(int i=0;i<n&&!s.over;i++){double x,z;int t,k;if(fscanf(h,"%lf %lf %d %d",&x,&z,&t,&k)!=4)break;if(t<0){s.shakes=9;shake(&s,&r);}else{s.cur=t;drop(L,&s,x,z);}for(int j=0;j<k&&!s.over;j++)stepN(L,&s,&r);}
    printf("%d %.17g\n",s.n,s.time);for(int i=0;i<s.n;i++)printf("%d %.17g %.17g %.17g\n",s.b[i].t,s.b[i].x,s.b[i].y,s.b[i].z);return 0;}
  double m=atof(v[4]);if(m>0)radii(L,m);
  if(!strcmp(cmd,"split")){int N=atoi(v[5]),R=atoi(v[6]);uint64_t sd=atoi(v[7]);double s=0,s2=0;
    for(int i=0;i<R;i++){double p=split(L,N,sd+i*977,getenv("V")!=0);s+=p;s2+=p*p;}s/=R;s2=R>1?sqrt(fmax(0,(s2/R-s*s)/(R-1))):0;printf("split %d m %.4f p %.4g se %.2g\n",L->n,L->m,s,s2);return 0;}
  if(!strcmp(cmd,"tara")){tara(L,m,atoi(v[5]),atoi(v[6]),atoi(v[7]));return 0;}
  WL=L;int N=atoi(v[5]);uint64_t sd=atoi(v[6]);
  par(N,sd,!strcmp(cmd,"esperto")?espJob:contaJob);
  printf("%s %d m %.4f vinte %d/%d p %.4g cadute %.0f secondi %.0f |",cmd,L->n,L->m,W,N,(double)W/N,(double)Wd/N,Wt/N);for(int i=0;i<=L->top;i++)printf(" %d",hist[i]);puts("");return 0;
}
