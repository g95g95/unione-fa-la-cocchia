import * as THREE from 'three';
const Q=new URLSearchParams(location.search),SC=+(Q.get('s')||1),W=Math.round(1920*SC),H=Math.round(1080*SC),NS=+(Q.get('n')||8),FPS=30;
const A=window.CocchiaArt,TAU=Math.PI*2;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const out=document.createElement('canvas'),OS=+(Q.get('o')||1);out.width=1920*OS;out.height=1080*OS;const c2=out.getContext('2d');document.body.appendChild(out);
/* ---------- utilita' ---------- */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},outC=x=>1-Math.pow(1-cl(x),3),outE=x=>x>=1?1:1-Math.pow(2,-10*cl(x)),inC=x=>Math.pow(cl(x),3),
 io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;},spring=(x,f=3.2,d=6)=>x<=0?0:1-Math.exp(-d*x)*Math.cos(f*TAU*x*.5),hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const col=c=>new THREE.Color(c);
/* ---------- le cocchie in 3D ---------- */
const IT_A=["pistacchio","arachide","nocciola","mandorla","castagna","noce","uovo","vongola","cozza","lumaca","riccio di mare","granchio","cocco","tartaruga","Cocchia d'oro","formaggio"],
 IT_I=["sassolino","biglia","bottone","tappo","metacrilato","sasso","ginocchio","boccia","pietra","vetro","oblò","palla da bowling","macina","travertino","Cocchia d'oro grezza","forma di formaggio"];
const PAIR=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,14],CHAIN=[];PAIR.forEach(t=>{CHAIN.push(['i',t],['a',t]);});
/* [ruvidita', metallo, lucido sopra, rilievo] */
const MAT={a0:[.62,0,.1,3],a1:[.85,0,0,5],a2:[.5,0,.25,3],a3:[.7,0,0,4],a4:[.28,0,.8,2],a5:[.75,0,0,6],a6:[.42,0,.25,1.5],a7:[.4,0,.4,5],a8:[.2,0,.9,3],a9:[.3,0,.7,4],a10:[.55,0,.2,8],a11:[.32,0,.6,4],a12:[.95,0,0,8],a13:[.35,0,.6,6],a14:[.24,.72,.7,3],a15:[.45,0,.45,5],
 i0:[.9,0,0,5],i1:[.04,0,1,1],i2:[.25,0,.8,4],i3:[.3,.7,.3,5],i4:[.03,0,1,2],i5:[.7,0,.1,4],i6:[.55,0,.15,2],i7:[.14,1,.4,4],i8:[.5,0,.4,3],i9:[.05,0,1,2],i10:[.25,.75,.5,5],i11:[.06,0,1,2],i12:[.95,0,0,8],i13:[.6,0,.2,5],i14:[.38,.85,.1,4],i15:[.5,0,.3,5]};
function face(g,e){ /* e: apri 0..1, px,py sguardo, bocca: s sorriso, o stupore, g grande */
  const op=e.open==null?1:e.open;
  for(const s of [-1,1]){
    if(op<.15){g.strokeStyle='#1a1408';g.lineWidth=.05;g.lineCap='round';g.beginPath();g.arc(s*.3,.06,.11,.15*Math.PI,.85*Math.PI);g.stroke();continue;}
    g.fillStyle='#fffaf0';g.beginPath();g.ellipse(s*.3,.1,.135,.145*op,0,0,TAU);g.fill();g.save();g.clip();g.fillStyle='#1a1408';g.beginPath();g.ellipse(s*.3+.02+(e.px||0)*.055,.115+(e.py||0)*.055,.08,.09,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(s*.3-.012+(e.px||0)*.055,.078+(e.py||0)*.055,.03,0,TAU);g.fill();g.restore();}
  g.strokeStyle='#1a1408';g.lineWidth=.055;g.lineCap='round';
  if(e.m==='o'){g.fillStyle='#4a1a10';g.beginPath();g.ellipse(0,.42,.075,.095,0,0,TAU);g.fill();g.stroke();}
  else if(e.m==='g'){g.fillStyle='#4a1a10';g.beginPath();g.moveTo(-.17,.33);g.quadraticCurveTo(0,.31,.17,.33);g.quadraticCurveTo(.12,.55,0,.55);g.quadraticCurveTo(-.12,.55,-.17,.33);g.fill();g.stroke();}
  else{g.beginPath();g.arc(0,.3,.13,.15*Math.PI,.85*Math.PI);g.stroke();}
}
const EX={n:{},blink:{open:0},l:{px:-1},r:{px:1},u:{py:-1},d:{py:1},o:{m:'o',open:1.1},g:{m:'g'},gg:{m:'g',open:0}};
const texC={};
function tex(set,t,ex){
  const k=set+t+ex;if(texC[k])return texC[k];const N=1024,c=document.createElement('canvas');c.width=2*N;c.height=N;const g=c.getContext('2d'),S=(set==='i'?A.SHELL_I:A.SHELL_A)[t];
  for(let h=0;h<2;h++){g.save();g.beginPath();g.rect(h*N,0,N,N);g.clip();g.translate(h*N+N/2,N/2);g.scale(N*.488,N*.488);
    const gr=g.createRadialGradient(-.1,-.15,.1,0,0,1.25);gr.addColorStop(0,S.c[0]);gr.addColorStop(1,S.c[1]);g.fillStyle=gr;g.fillRect(-2,-2,4,4);g.save();g.beginPath();g.arc(0,0,1.02,0,TAU);g.clip();S.p(g);g.restore();if(h===0&&set==='a')face(g,EX[ex]);g.restore();}
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4;x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;return texC[k]=x;
}
let SPH=null;
function sphere(){if(SPH)return SPH;const g=new THREE.SphereGeometry(1,72,48);g.rotateX(Math.PI/2);const n=g.toNonIndexed(),p=n.attributes.position,u=n.attributes.uv;
  for(let i=0;i<p.count;i+=3){const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;for(let k=i;k<i+3;k++)u.setXY(k,(z>=0?.25:.75)+p.getX(k)*.244,.5+p.getY(k)*.488);}
  return SPH=n;}
function ball(set,t,r=1){const M=MAT[set+t],m=new THREE.MeshPhysicalMaterial({map:tex(set,t,'n'),bumpMap:tex(set,t,'n'),bumpScale:M[3]*.9,roughness:M[0],metalness:M[1],clearcoat:M[2],clearcoatRoughness:.12,envMapIntensity:M[1]?1.5:.95});
  const b=new THREE.Mesh(sphere(),m);b.castShadow=b.receiveShadow=true;b.scale.setScalar(r);b.ud={set,t,ex:'n'};return b;}
function look(b,ex){if(b.ud.set==='i'||b.ud.ex===ex)return;b.ud.ex=ex;b.material.map=tex('a',b.ud.t,ex);}
/* ---------- luce da studio ---------- */
const pm=new THREE.PMREMGenerator(R),envC={};
function env(key){if(envC[key])return envC[key];const [amb,warm,k]=key.split('|'),s=new THREE.Scene();s.background=col(amb);
  const box=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  box(-5,6,4,5,3.4,'#ffffff',9*k);box(6,3,3,1.4,6,warm,7*k);box(0,8,-3,8,2,'#ffffff',4*k);box(-7,1,-3,1,6,warm,3*k);box(0,-6,2,10,10,amb,1.2);
  return envC[key]=pm.fromScene(s,.015).texture;}
function grad(a,b,cy=.42){ /* sfumatura in virgola mobile: a 8 bit sui toni scuri si vedrebbero le righe */
  const w=240,h=135,d=new Uint16Array(w*h*4),A=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)/255),B=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16)/255),L=x=>x<.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=cl((Math.hypot((x+.5)-120,(h-y-.5)-h*cy)-5)/165),k=u,o=(y*w+x)*4;for(let i=0;i<3;i++)d[o+i]=THREE.DataUtils.toHalfFloat(L(mix(A[i],B[i],k)));d[o+3]=THREE.DataUtils.toHalfFloat(1);}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}
function stage(o){const s=new THREE.Scene();s.background=grad(o.a,o.b,o.cy);s.environment=env((o.amb||'#30281a')+'|'+(o.warm||'#ffd9a0')+'|'+(o.k||1));s.environmentIntensity=(o.ei||.55)*1.15;s.add(new THREE.HemisphereLight('#fff6e6',o.a,o.hl==null?.75:o.hl));
  const L=new THREE.DirectionalLight(o.lc||'#fff1dc',o.li||3);L.castShadow=true;L.shadow.mapSize.set(o.sm||1024,o.sm||1024);const e=o.ext||6;Object.assign(L.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:.5,far:40});L.shadow.bias=-.0006;L.shadow.normalBias=.03;L.lp=new THREE.Vector3(...(o.lp||[-5,9,6]));L.position.copy(L.lp);s.add(L,L.target);s.key=L;s.soft=o.soft||.9;
  if(o.rim){const r=new THREE.DirectionalLight(o.rim,o.ri||2);r.position.set(5,3,-6);s.add(r);}
  if(o.floor!==false){const f=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.ShadowMaterial({opacity:o.so||.42,color:col(o.sc||'#000')}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);s.floor=f;}
  s.cam=new THREE.PerspectiveCamera(o.fov||28,16/9,.1,200);s.ap=o.ap||0;s.foc=new THREE.Vector3();s.exp=o.exp||1;return s;}
function shot(s,p,t){s.cam.position.set(...p);s.foc.set(...t);}
/* ---------- somma dei campioni: bordi, profondita' di campo, ombre morbide e mosso tutti insieme ---------- */
const mk=(w,h,t)=>new THREE.WebGLRenderTarget(w,h,{type:t||THREE.HalfFloatType,depthBuffer:w===W,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const rtS=mk(W,H),rtA=mk(W,H,THREE.FloatType),b1=mk(W>>2,H>>2),b2=mk(W>>2,H>>2),b3=mk(W>>4,H>>4),b4=mk(W>>4,H>>4);
const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(fs,u,ex){const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,depthTest:false,depthWrite:false,...ex}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),s=new THREE.Scene();q.frustumCulled=false;s.add(q);s.u=u;return s;}
const pAdd=pass('uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(24.))*k,1.);}',{a:{value:rtS.texture},k:{value:1}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
const pBr=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 q=texture2D(a,v+vec2(float(i),float(j))*d).rgb;c+=max(q-1.05,0.);}gl_FragColor=vec4(c/9.,1.);}',{a:{value:rtA.texture},d:{value:new THREE.Vector2(1.4/W,1.4/H)}});
const pBl=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.2;float w=.2;for(int i=1;i<9;i++){float g=exp(-float(i*i)/22.)*.2;c+=(texture2D(a,v+d*float(i)).rgb+texture2D(a,v-d*float(i)).rgb)*g;w+=2.*g;}gl_FragColor=vec4(c/w,1.);}',{a:{value:null},d:{value:new THREE.Vector2()}});
const pOut=pass(`uniform sampler2D a,b,c;uniform float e,fl,bl,vg,sd;uniform vec3 fc;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 q=texture2D(a,v).rgb+texture2D(b,v).rgb*.35*bl+texture2D(c,v).rgb*.5*bl;vec2 p=v-.5;q*=e*(1.-vg*dot(p,p)*1.5);
 vec3 g=mix(q,aces(q*.86),smoothstep(.35,1.1,max(q.r,max(q.g,q.b))));g=clamp(g,0.,1.);g=mix(g*12.92,1.055*pow(g,vec3(1./2.4))-.055,step(.0031308,g));
 g=mix(g,fc,fl);float n=fract(sin(dot(gl_FragCoord.xy+sd,vec2(12.9898,78.233)))*43758.5453)-.5;g+=n*.018;gl_FragColor=vec4(g,1.);}`,{a:{value:rtA.texture},b:{value:b2.texture},c:{value:b4.texture},e:{value:1},fl:{value:0},bl:{value:1},vg:{value:.35},sd:{value:0},fc:{value:new THREE.Color('#fff')}});
function accumulate(s,upd,t,N,sh=.5){
  const cam=s.cam;R.setRenderTarget(rtA);R.setClearColor(0,1);R.clear();R.autoClear=true;pAdd.u.k.value=1/N;const P=new THREE.Vector3(),f=new THREE.Vector3(),r=new THREE.Vector3(),u=new THREE.Vector3();
  for(let i=0;i<N;i++){const h=(i+.5)/N;if(upd)upd(t+(h-.5)*sh/FPS);cam.aspect=W/H;
    const a1=i*2.399963,r1=Math.sqrt(h);cam.lookAt(s.foc);P.copy(cam.position);cam.updateMatrixWorld();
    if(s.ap){r.setFromMatrixColumn(cam.matrixWorld,0);u.setFromMatrixColumn(cam.matrixWorld,1);cam.position.addScaledVector(r,Math.cos(a1)*r1*s.ap).addScaledVector(u,Math.sin(a1)*r1*s.ap);cam.lookAt(s.foc);}
    cam.setViewOffset(W,H,((i*.7548776662)%1)-.5,((i*.5698402910)%1)-.5,W,H);
    const K=s.key;K.position.copy(K.lp).add(f.set(Math.cos(a1*1.7)*r1*s.soft,0,Math.sin(a1*1.7)*r1*s.soft)).add(K.target.position);
    R.setRenderTarget(rtS);R.clear();R.render(s,cam);cam.position.copy(P);
    R.autoClear=false;R.setRenderTarget(rtA);R.render(pAdd,oc);R.autoClear=true;}
}
function finish(o){const go=(p,t)=>{R.setRenderTarget(t);R.render(p,oc);};
  go(pBr,b1);const bl=(a,b,w,h)=>{pBl.u.a.value=a.texture;pBl.u.d.value.set(1.3/w,0);go(pBl,b);pBl.u.a.value=b.texture;pBl.u.d.value.set(0,1.3/h);go(pBl,a);};
  bl(b1,b2,W>>2,H>>2);pBl.u.a.value=b1.texture;pBl.u.d.value.set(1.3/(W>>2),0);go(pBl,b2);
  pBl.u.a.value=b1.texture;pBl.u.d.value.set(4/(W>>2),0);go(pBl,b4);bl(b4,b3,W>>4,H>>4);
  const u=pOut.u;u.e.value=o.exp==null?1:o.exp;u.fl.value=o.fl||0;u.fc.value.set(o.fc||'#fff').convertLinearToSRGB();u.bl.value=o.bl==null?1:o.bl;u.vg.value=o.vg==null?.35:o.vg;u.sd.value=o.t*7.13%50;go(pOut,null);
  c2.setTransform(1,0,0,1,0,0);c2.globalAlpha=1;c2.imageSmoothingQuality='high';c2.drawImage(R.domElement,0,0,out.width,out.height);c2.setTransform(OS,0,0,OS,0,0);}
/* ---------- titoli: ogni parola sale da sotto una maschera ---------- */
function title(lines,o){ /* o: t tempo locale, i entrata, o uscita, x,y,size,al,col,lh,stag */
  const t=o.t;if(t<o.i||t>o.o+.45)return;const sz=o.size||150,lh=(o.lh||1)*sz;c2.save();c2.font=(o.font||'800 ')+sz+'px '+(o.fam||'Bri');c2.letterSpacing=(o.ls==null?-.025:o.ls)*sz+'px';c2.textBaseline='alphabetic';let k=0;
  lines.forEach((ln,j)=>{const ws=ln.split(' '),sp=c2.measureText(' ').width,w=c2.measureText(ln).width;let x=o.x==null?960-w/2:o.al==='r'?o.x-w:o.al==='c'?o.x-w/2:o.x,y=o.y+j*lh;
    ws.forEach(wd=>{const ww=c2.measureText(wd).width,a=outE((t-o.i-k*(o.stag||.07))/.65),b=inC((t-o.o-k*.02)/.38);k++;
      c2.save();c2.beginPath();c2.rect(x-sz*.12,y-sz*1.02,ww+sz*.24,sz*1.34);c2.clip();c2.globalAlpha=cl(a*1.6)*(1-b);c2.fillStyle=(o.hi&&o.hi[wd])||o.col||'#fff6e0';c2.fillText(wd,x,y+(1-a)*sz*1.15-b*sz*.9);c2.restore();x+=ww+sp;});});
  c2.restore();}
function small(s,x,y,o){c2.save();c2.globalAlpha=o.a==null?1:o.a;c2.font=(o.w||700)+' '+(o.size||30)+'px Fig';c2.letterSpacing=(o.ls||0)+'px';c2.textAlign=o.al||'center';c2.fillStyle=o.col||'#fff6e0';c2.fillText(s,x,y);c2.restore();}
window.F={THREE,R,W,H,SC,NS,FPS,A,TAU,cl,mix,sm,outC,outE,inC,io,spring,hash,col,ball,look,tex,stage,shot,accumulate,finish,title,small,c2,out,CHAIN,IT_A,IT_I,grad,env,sphere,MAT};
