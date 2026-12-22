import './film.js';
const {THREE,R,W,H,NS,FPS,A,TAU,cl,mix,sm,outC,outE,inC,io,spring,hash,col,ball,look,stage,shot,accumulate,finish,title,small,c2,out,CHAIN,sphere}=window.F;
const V=THREE.Vector3,CREAM='#fff6e0',GOLD='#ffd34d',DARK='#2a1a0c';
/* un colore di scena per ogni cocchia animata */
const BG=[['#5b7a35','#26380f'],['#b98644','#5c3a15'],['#a8622e','#4a2710'],['#c98d5a','#6b3f1d'],['#5d2f1c','#220e06'],['#8a5f35','#3b2411'],['#e2a37a','#8f4e2c'],['#6f8f9a','#26404a'],['#33507e','#0e1a35'],['#a97a4b','#4a2f17'],['#5f3f7a','#23133a'],['#d9573a','#6f1a0d'],['#7a4e2e','#2c190b'],['#3f8f6a','#11402c'],['#b8860b','#3d2703'],['#f0b429','#a86400']];
/* ---------- rotolamento: le pose della fisica non hanno la rotazione, la si ricava dal cammino ---------- */
function rollFrom(q,dx,dz,r){const d=Math.hypot(dx,dz);if(d<1e-5)return;q.premultiply(new THREE.Quaternion().setFromAxisAngle(new V(dz/d,0,-dx/d),d/r));}
/* ---------- particelle ---------- */
function burst(scene,n,seed,c,sz){const g=new THREE.IcosahedronGeometry(1,1),m=new THREE.MeshStandardMaterial({color:col(c),roughness:.35,metalness:.2,emissive:col(c),emissiveIntensity:.35}),I=new THREE.InstancedMesh(g,m,n),o=new THREE.Object3D();I.frustumCulled=false;I.visible=false;scene.add(I);
  return (t,x,y,z,p=1,grav=7)=>{I.visible=t>0&&t<2.2;if(!I.visible)return;for(let i=0;i<n;i++){const a=hash(i+seed)*TAU,u=hash(i*3.7+seed)*1.7-.55,v=(2.2+4.5*hash(i*9.1+seed))*p,s=Math.sqrt(Math.max(0,1-u*u)),k=1-Math.exp(-2.2*t),L=.8+.7*hash(i*5.3+seed);
    o.position.set(x+Math.cos(a)*s*v*k*.6,y+u*v*k*.6+v*.12*t-grav*.12*t*t,z+Math.sin(a)*s*v*k*.6);o.scale.setScalar(sz*(.35+hash(i*2.3+seed))*Math.max(0,1-t/L));o.updateMatrix();I.setMatrixAt(i,o.matrix);}I.instanceMatrix.needsUpdate=true;};}
function ringFx(scene,c){const m=new THREE.Mesh(new THREE.RingGeometry(.93,1,96),new THREE.MeshBasicMaterial({color:col(c),transparent:true,side:2,depthWrite:false}));scene.add(m);return(t,x,y,z,s,cam)=>{m.visible=t>0&&t<.6;if(!m.visible)return;m.position.set(x,y,z);m.quaternion.copy(cam.quaternion);m.scale.setScalar(s*(1+2.6*outC(t/.6)));m.material.opacity=.4*(1-t/.6);};}
/* vetro: solo riflessi, che si sommano a quel che c'e' dietro */
function glassMat(c='#cfe6ff',k=1){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{c:{value:col(c)},k:{value:k}},
 vertexShader:'varying vec3 N,P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec3 N,P;uniform vec3 c;uniform float k;float box(vec3 r,vec3 d,vec3 u,float w,float h){float z=dot(r,d);if(z<=0.)return 0.;vec3 v=cross(d,u);vec2 q=vec2(dot(r,v),dot(r,u))/z;return smoothstep(w,w*.82,abs(q.x))*smoothstep(h,h*.86,abs(q.y));}
 void main(){vec3 n=normalize(N),v=normalize(cameraPosition-P);float d=abs(dot(n,v));if(dot(n,v)<0.)n=-n;float f=pow(1.-d,3.2);vec3 r=reflect(-v,n);
 float s=box(r,normalize(vec3(-.75,.35,.6)),vec3(0.,1.,0.),.16,1.1)+.45*box(r,normalize(vec3(.85,.25,.45)),vec3(0.,1.,0.),.07,1.3)+.4*box(r,normalize(vec3(.1,.9,.1)),vec3(0.,0.,1.),.8,.3);
 gl_FragColor=vec4((c*(f*.62+.018)+vec3(1.)*s*(.12+.5*f))*k,(f*.22+.02)*k);}`});}
const S={}; /* S[nome]={t0,t1,make()->{draw(t locale, t globale)}} */
const TL=[];function sc(t0,t1,make){TL.push({t0,t1,make,o:null});}
const Rb=24/1;
/* ============ 1. il pistacchio ============ */
sc(0,6,()=>{
  const s=stage({a:'#4b3016',b:'#120a04',cy:.55,fov:24,ap:.09,li:4,lp:[-3.5,8,4.5],ext:6,so:.6,rim:'#ffb45e',ri:3,k:.8,soft:1.3});
  const p=ball('a',0,1),q=ball('a',0,1);s.add(p,q);
  const bounce=(t,T0)=>{t-=T0;if(t<0){const v=t+.75;return v<0?9:1+9*(1-(v/.75)*(v/.75));}let h=2.1,T=.5;for(let i=0;i<4;i++){if(t<T)return 1+4*h*(t/T)*(1-t/T);t-=T;h*=.27;T*=.52;}return 1;};
  const up=t=>{const x2=mix(3.1,.98,io((t-4.55)/.95)),x1=mix(0,-.98,io((t-5.05)/.5));
    const y1=bounce(t,1),y2=bounce(t,4);const push=t>4?0:0;
    p.position.set(x1,y1,0);q.position.set(x2,y2,.0);q.visible=t>3.1;
    const sq=(t,T)=>{const d=t-T;return d>0&&d<.3?1-.2*Math.sin(d/.3*Math.PI)*Math.exp(-d*4):1;};let a=sq(t,1)*(1),b=sq(t,4);p.scale.set(1/Math.sqrt(a),a,1/Math.sqrt(a));q.scale.set(1/Math.sqrt(b),b,1/Math.sqrt(b));p.position.y-=(1-a);q.position.y-=(1-b);
    const tz=mix(-.5,0,sm(1,1.9,t));p.rotation.set(-.12+(1-sm(1,1.8,t))*-1.4,sm(3.6,3.95,t)*.5*(1-sm(5.3,5.6,t))+x1*-.4,x1*-.18);q.rotation.set(-.12+(1-sm(4,4.5,t))*1.2,-.45*sm(4.2,4.6,t),-(x2-3.1)*.12);
    const an=Math.sin(cl((t-5.55)/.45)*Math.PI)*.0;p.position.y+=an;
    const z=mix(17,9.6,outC(t/2.4)),k=io((t-3.4)/1.2);s.cam.position.set(mix(-1.4,.6,sm(0,4,t))+k*.5,mix(2.6,1.75,sm(0,3,t)),z+k*3.2-sm(5.3,6,t)*2.6);s.foc.set(mix(-1.75,1.0,k)*(1-sm(4.9,5.7,t)),1.25,.6);s.key.target.position.set(0,1,0);};
  return{draw(t){look(p,t<1.55?'gg':t<3.3?((t>2.6&&t<2.72)?'blink':'n'):t<4.15?'u':t<4.9?'r':t<5.6?((t>5.1&&t<5.22)?'blink':'n'):'g');look(q,t<4.5?'gg':t<4.9?'l':t<5.6?'n':'g');
    accumulate(s,up,t,NS);finish({t,fl:1-sm(0,.7,t),fc:'#000',exp:mix(.9,1.05,sm(.6,1.6,t))+inC((t-5.6)/.4)*.8});
    title(['Tutto comincia','da un pistacchio.'],{t,i:1.5,o:3.35,size:128,x:150,y:350,al:'l',hi:{'pistacchio.':'#cfe58a'}});}};
});
/* ============ 2. due uguali, una piu' grossa ============ */
const CUT=[[6,1,1],[7,2,1],[8,3,1],[9,4,1],[10,5,.5],[10.5,6,.5],[11,7,.5],[11.5,8,.5],[12,9,.5],[12.5,10,.5],[13,11,.5],[13.5,12,.5]];
CUT.forEach(([T0,k,D],j)=>sc(T0,T0+D,()=>{
  const s=stage({a:BG[k][0],b:BG[k][1],cy:.5,fov:26,ap:.12,li:3.4,lp:[-4,8,5],ext:5,so:.38,sc:BG[k][1],k:1,soft:1.2}),b=ball('a',k,1.5),c=ball('a',k,1.5),fx=burst(s,D>.7?90:60,k*17,mixHex(BG[k][0]),.1),rg=ringFx(s,CREAM);s.add(b,c);const sd=j%2?1:-1;
  const up=t=>{const g=spring(t,D>.7?3.4:4,D>.7?5.5:7),r=mix(.92,1.5,g),e=inC((t-(D-.36))/.36);b.scale.setScalar(r);b.position.set(-sd*e*1.0,r,0);b.rotation.set(-.1,-.35*sd+t*.45*sd,sd*(1-outC(t/.5))*1.1);
    c.visible=t>D-.36;c.scale.setScalar(1.5);c.position.set(sd*mix(9,1.55,e),1.5+Math.sin(e*Math.PI)*.8,0);c.rotation.set(-.1,-.5*sd,-sd*(1-e)*4);
    fx(t+.02,0,1.35,0,1.15);rg(t+.02,0,1.4,0,1.5,s.cam);const w=mix(.35,-.35,(j%3)/2);s.cam.position.set(w*8+t*sd*.6,2.1,mix(9.4,10.4,outC(t/D)));s.foc.set(0,1.62,.8);};
  const T=D>.7?{1:['Due uguali',null],2:['fanno','una più grossa.'],3:null,4:null}[k]:null;
  return{draw(t,g){look(b,t<.2&&D>.7?'gg':t<D-.2?((t>.55&&t<.65)?'blink':'n'):(sd>0?'r':'l'));accumulate(s,up,t,NS);finish({t:g,fl:.22*(1-outC(t/.16)),fc:CREAM,exp:1.02});
    if(g<10){title(['Due uguali.'],{t:g,i:6.12,o:7.55,size:150,x:960,al:'c',y:200});title(['Una più grossa.'],{t:g,i:8.1,o:9.6,size:150,x:960,al:'c',y:200});}
    const nm=window.F.IT_A[k];const a=outE((t-.02)/.25);small(nm,960,1000+(1-a)*30,{size:D>.7?46:58,a:a*(1-inC((t-(D-.1))/.1)),w:700,ls:1});}};
}));
function mixHex(h){const c=col(h).lerp(col('#ffffff'),.55);return '#'+c.getHexString();}
/* ============ 3. il titolo ============ */
sc(14,18,()=>{
  const s=stage({a:'#ffd98a',b:'#e39a2c',cy:.5,fov:30,ap:.16,li:3,lp:[-4,7,7],floor:false,k:1.2,ei:.7,soft:1.4}),L=[];
  for(let i=0;i<44;i++){const c=CHAIN[(i*7+3)%30],r=.35+.75*hash(i+2),b=ball(c[0],c[1],r);s.add(b);const a=TAU*(i+.6*hash(i*1.7+5))/44*3,rad=i%3===0?1:i%3===1?1.24:1.5,z=-5+7.5*hash(i*2.9),pk=(13-z)/13;L.push({b,r,x:Math.cos(a)*rad*5.25*pk,y:Math.sin(a)*rad*2.75*pk,z,w:hash(i*7.7)*2-1,d:hash(i*5.5)*.12});}
  for(let q=0;q<60;q++)for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const A=L[i],B=L[j],x=A.x-B.x,y=A.y-B.y,z=A.z-B.z,d=Math.hypot(x,y,z)||1,m=(A.r+B.r)*1.03-d;if(m>0){const k=m/d/2;A.x+=x*k;A.y+=y*k;A.z+=z*k*.3;B.x-=x*k;B.y-=y*k;B.z-=z*k*.3;}}
  const up=t=>{for(const o of L){const k=outE((t-o.d)/1.5),g=1+t*.018;o.b.position.set(o.x*k*g,o.y*k*g+Math.sin(t*1.1+o.w*9)*.12,o.z*k);o.b.rotation.set(-.2+o.w*.4+t*.12*o.w,o.w*.5+(1-k)*4*o.w,o.w*.5+t*.25*o.w);o.b.scale.setScalar(o.r*Math.min(1,.2+k)*(1+inC((t-3.6)/.4)*.0));}
    s.cam.position.set(0,0,mix(13,14.2,t/4)-inC((t-3.55)/.45)*7);s.foc.set(0,0,0);};
  return{draw(t,g){accumulate(s,up,t,NS);finish({t:g,fl:Math.max(1-outC(t/.3),0),fc:'#fff8e8',vg:.15,exp:1.05});title(["L'unione",'fa la cocchia.'],{t,i:.18,o:3.5,size:210,y:520,lh:.98,col:DARK,stag:.09});}};
});
/* ============ 4. trentadue cocchie ============ */
const RD=i=>.42+.62*i/15;
function row(set,bg,sign){return()=>{
  const s=stage({a:bg[0],b:bg[1],cy:.45,fov:22,ap:.13,li:3.4,lp:[-4,8,5],ext:9,sm:1536,so:.4,sc:bg[1],soft:1.1,rim:'#fff',ri:1.2}),L=[];let x=0;for(let i=0;i<16;i++){const t=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,14][i],r=RD(i);x+=i?RD(i-1)+r+.16:0;const b=ball(set,t,r);s.add(b);L.push({b,x,r});}
  const X=L[15].x;const up=t=>{const u=t/2.5,cx=mix(L[1].x,X-1.2,io(u*.92+.04));L.forEach((o,i)=>{const h=Math.max(0,Math.sin((t*2-i*.13)*Math.PI))**6*.0;o.b.position.set(o.x,o.r+h,0);const n=cl((cx-o.x)/3.5,-1,1);o.b.rotation.set(-.06,n*.55*(set==='a'?1:.3)+(set==='i'?t*.5:0),0);});
    const R0=mix(.5,1,cl(cx/X));s.cam.position.set(cx-1.6*sign,1.15+R0*.6,mix(7.6,10.5,cl(cx/X)));s.foc.set(cx+.35*sign,R0*.98,R0*.8);s.key.target.position.set(cx,0,0);};
  return{L,draw(t,g){if(set==='a')L.forEach((o,i)=>{const k=(t*1.7+i*.37)%2.1;look(o.b,k<.1?'blink':(i*7+Math.floor(t))%5===0?'g':'n');});accumulate(s,up,t,NS);finish({t:g,fl:.35*(1-outC(t/.2)),fc:'#fff8e8',exp:1.04});
    title([set==='a'?'16 animate.':'16 inanimate.'],{t,i:.1,o:2.15,size:170,x:960,al:'c',y:240});}};};}
sc(18,20.5,row('a',['#4d86b8','#16334f'],1));
sc(20.5,23,row('i',['#8d8f98','#33353d'],1));
sc(23,27,()=>{
  const s=stage({a:'#c8452c',b:'#5a130a',cy:.4,fov:26,ap:.1,li:3.6,lp:[-5,10,7],ext:15,sm:2048,so:.42,sc:'#3a0803',soft:1.2}),L=[];
  /* gradinata: quattro file da otto, le piccole davanti */
  for(let k=0;k<32;k++){const c=CHAIN[k],rw=Math.floor(k/8),cl8=k%8,r=.46+.62*k/31,b=ball(c[0],c[1],r);s.add(b);const sp=1.55+rw*.34,x=(cl8-3.5)*sp,z=-rw*2.05,y=rw*rw*.22+rw*.62;L.push({b,x,y:y+r,z,r,k});}
  for(let q=1;q<4;q++){const m=new THREE.Mesh(new THREE.BoxGeometry(40,q*q*.22+q*.62,2.05),new THREE.MeshStandardMaterial({color:col('#b23a22'),roughness:.8}));m.position.set(0,(q*q*.22+q*.62)/2,-q*2.05-(q===3?0:0));m.receiveShadow=true;m.castShadow=true;s.add(m);}
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(60,20),new THREE.MeshStandardMaterial({color:col('#a33520'),roughness:.9}));bk.position.set(0,8,-7.4);bk.receiveShadow=true;s.add(bk);
  const up=t=>{for(const o of L){const d=t-o.k*.03,T=.42;let y=0;if(d<T)y=9*(1-Math.pow(cl(d/T),2));else{const e=d-T;y=e<.34?1.5*o.r*4*(e/.34)*(1-e/.34)*.55:0;}const wv=Math.max(0,Math.sin((t-2.0-o.x*.05+.6)*TAU*.5));if(t>2)y+=.0*wv;const J=t-3+(-o.x*.02);if(J>0&&J<.4)y+=.9*4*(J/.4)*(1-J/.4);o.b.visible=d>0;o.b.position.set(o.x,o.y+y,o.z);o.b.rotation.set(-.02,-o.x*.035,0);}
    s.cam.position.set(mix(-2.2,1.2,t/4),3.6,mix(18.6,20,outC(t/4)));s.foc.set(0,3.75,-1.5);};
  return{draw(t,g){L.forEach(o=>{const k=(t*1.3+o.k*.31)%2.3;look(o.b,t>2.95?'gg':k<.1?'blink':'n');});accumulate(s,up,t,NS);finish({t:g,fl:.4*(1-outC(t/.2)),fc:'#fff8e8',exp:1.08,vg:.3});title(['32 cocchie.'],{t,i:1.25,o:3.6,size:180,x:960,al:'c',y:190});}};
});
/* ============ 5. il formaggio ============ */
sc(27,30,()=>{
  const s=stage({a:'#1d1206',b:'#060301',cy:.5,fov:20,ap:.16,li:1.6,lp:[-6,5,1],floor:false,rim:'#ffc24a',ri:9,k:.35,warm:'#ffb02e',ei:.5,soft:1}),b=ball('a',15,1.6);s.add(b);
  const up=t=>{b.rotation.set(.1,Math.PI*1.25-t*.55,.18);s.cam.position.set(mix(-2.6,-.9,t/3),mix(.9,.35,t/3),mix(6.2,8.6,io(t/3)));s.foc.set(mix(.3,0,t/3),mix(.5,0,t/3),1.2);};
  return{draw(t,g){accumulate(s,up,t,NS);finish({t:g,exp:mix(0,1.25,sm(.35,1.8,t)),bl:1.3,vg:.5});title(['E adesso,'],{t,i:.45,o:1.6,size:150,x:960,al:'c',y:590});title(['il formaggio.'],{t,i:2.0,o:9,size:230,x:960,al:'c',y:610,hi:{'formaggio.':GOLD}});}};
});
sc(30,31.5,()=>cheese('a','Animato.',['#ffcf4d','#e08a06'],DARK));
sc(31.5,33,()=>cheese('i','Inanimato.',['#d9442b','#7d150b'],CREAM));
function cheese(set,tx,bg,tc){
  const s=stage({a:bg[0],b:bg[1],cy:.5,fov:24,ap:.11,li:3.5,lp:[-4,8,5],ext:5,so:.35,sc:bg[1],soft:1.2}),b=ball(set,15,1.75),fx=burst(s,80,set==='a'?5:9,set==='a'?'#fff0b0':'#ffd7a0',.09);s.add(b);const X=2.3;
  const up=t=>{const k=spring(t,3.2,5);b.scale.setScalar(1.75*mix(.6,1,k));b.position.set(X,1.75*mix(.6,1,k),0);b.rotation.set(-.08,-.25+(1-outC(t/.8))*(set==='a'?-2.6:-5)+(set==='i'?t*.25:0),0);fx(t,X,1.7,0,1.2);s.cam.position.set(.3+t*.3,2.1,11.2);s.foc.set(.35,1.75,.6);};
  return{draw(t,g){look(b,t<.5?'gg':t<.78?'n':t<.88?'blink':'l');accumulate(s,up,t,NS);finish({t:g,fl:.4*(1-outC(t/.18)),fc:'#fff8e8',exp:1.04});title([tx],{t,i:.08,o:1.28,size:150,x:130,al:'l',y:600,col:tc});}};
}
/* ============ 6. i cocchiodromi: vetro e fisica vera ============ */
const K=1/62;
function jar(s,T,glassC){const g=T.g,G=new THREE.Group(),P=(x,y,z)=>new V((x-200)*K,(g.fy-y)*K,(z-g.cz)*K),gm=glassMat(glassC),geo=[];let ymin=0,top=g.fy-0;
  const TOPY=70; /* bordo del barattolo, come nel gioco */
  const addTube=(pts,r,closed)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed,'catmullrom',.0),pts.length*4,r,8,closed),glassMat(glassC,1.9));m.renderOrder=5;G.add(m);};
  if(g.k==='rev'){let pr=g.pr.map(p=>[p[0],p[1]]);const last=pr[pr.length-1];if(last[1]>TOPY)pr.push([last[0],TOPY]);
    const mk=(off)=>new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(Math.max(.0001,(p[0]+(p[0]>0?off:0))*K),(g.fy-p[1]-off*.6)*K)),96);
    [3,9].forEach((o,i)=>{const m=new THREE.Mesh(mk(o),gm);m.renderOrder=3+i;G.add(m);});const e=pr[pr.length-1],pt=[];for(let i=0;i<48;i++)pt.push(new V(Math.cos(i/48*TAU)*(e[0]+6)*K,(g.fy-e[1])*K,Math.sin(i/48*TAU)*(e[0]+6)*K));addTube(pt,.055,true);
    G.minY=(g.fy-Math.max(...pr.map(p=>p[1])))*K;
    /* un piedino di vetro scuro sotto il fondo */
  }else if(g.k==='pri'){const pl=g.poly.map(p=>P(p[0],g.fy,p[1])),h=(g.fy-TOPY)*K,n=pl.length,v=[],id=[];
    for(let i=0;i<n;i++){const a=pl[i],b=pl[(i+1)%n],o=v.length/3;v.push(a.x,-.06,a.z,b.x,-.06,b.z,b.x,h,b.z,a.x,h,a.z);id.push(o,o+1,o+2,o,o+2,o+3);}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setIndex(id);q.computeVertexNormals();const m=new THREE.Mesh(q,gm);m.renderOrder=3;G.add(m);
    addTube(pl.map(p=>new V(p.x,h,p.z)),.055,true);addTube(pl.map(p=>new V(p.x,-.06,p.z)),.045,true);if(n<=12)pl.forEach(p=>addTube([new V(p.x,-.06,p.z),new V(p.x,h,p.z)],.028,false));
    for(const o of g.ob||[]){const r=(o[2]-1)*K,y0=(g.fy-o[3])*K,y1=(g.fy-o[4])*K,c=o[3]===o[4]?new THREE.SphereGeometry(r,40,24):new THREE.CylinderGeometry(r,r,Math.max(.01,y0-y1),40),mm=new THREE.Mesh(c,new THREE.MeshPhysicalMaterial({color:col('#ffd98a'),roughness:.25,metalness:.9}));mm.position.set((o[0]-200)*K,(y0+y1)/2,(o[1]-g.cz)*K);mm.castShadow=true;G.add(mm);}
    G.minY=-.06;}
  else{const pr=g.pr,z0=-g.cz*K,z1=(g.dz-g.cz)*K,h=(g.fy-TOPY)*K,F=[],n=pr.length;const X=p=>(p[0]-200)*K,Y=p=>(g.fy-p[1])*K-.06;const v=[],id=[];const quad=(a,b,c,d)=>{const o=v.length/3;[a,b,c,d].forEach(q=>v.push(...q));id.push(o,o+1,o+2,o,o+2,o+3);};
    const A=[X(pr[0]),h],B=[X(pr[n-1]),h],pts=[A,...pr.map(p=>[X(p),Y(p)]),B];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];quad([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]);}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setIndex(id);q.computeVertexNormals();const m=new THREE.Mesh(q,gm);m.renderOrder=3;G.add(m);
    const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));for(const z of [z0,z1]){const w=new THREE.Mesh(new THREE.ShapeGeometry(sh),gm);w.position.z=z;w.renderOrder=4;G.add(w);addTube(pts.map(p=>new V(p[0],p[1],z)),.045,true);}
    addTube([new V(A[0],h,z0),new V(A[0],h,z1)],.045,false);addTube([new V(B[0],h,z0),new V(B[0],h,z1)],.045,false);pr.forEach((p,i)=>{if(n<14)addTube([new V(X(p),Y(p),z0),new V(X(p),Y(p),z1)],.03,false);});
    G.minY=(g.fy-Math.max(...pr.map(p=>p[1])))*K-.06;}
  s.add(G);return G;}
function phys(s,T){const N=T.fr.length,map=new Map(),q=new THREE.Quaternion();
  for(let f=0;f<N;f++)for(const b of T.fr[f]){let m=map.get(b[0]);if(!m){const c=T.chain[b[1]];m={mesh:ball(c.s,c.t,1),a:f,z:f,p:[]};m.mesh.visible=false;s.add(m.mesh);map.set(b[0],m);
      m.q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.45+hash(b[0])*.3,(hash(b[0]*3.3)-.5)*1.1,(hash(b[0]*7.7)-.5)*.9));m.f=[];}
    const L=m.p[m.p.length-1],pt=[(b[2]-200)*K,(T.g.fy-b[3])*K,(b[4]-T.g.cz)*K,b[5]*K];if(L)rollFrom(m.q,pt[0]-L[0],pt[2]-L[2],pt[3]*1.6);m.p.push(pt);m.f.push(m.q.clone());m.z=f;}
  /* fusioni: chi nasce dentro il barattolo nasce con uno scatto */
  return{map,up(u){const x=cl(u*30,0,N-1.001),i=Math.floor(x),k=x-i;for(const m of map.values()){const j=i-m.a;m.mesh.visible=j>=0&&i<=m.z;if(!m.mesh.visible)continue;const a=m.p[Math.min(j,m.p.length-1)],b=m.p[Math.min(j+1,m.p.length-1)];m.mesh.position.set(mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));
      const born=m.p[0][1]<(T.g.fy-20)*K&&m.a>0,g=born?mix(.8,1,spring((j+k)/30,4,8)):1;m.mesh.scale.setScalar(mix(a[3],b[3],k)*g);m.mesh.quaternion.slerpQuaternions(m.f[Math.min(j,m.f.length-1)],m.f[Math.min(j+1,m.f.length-1)],k);}},
    faces(t){for(const [id,m] of map){const k=(t*1.1+hash(id)*7)%2.6;look(m.mesh,k<.12?'blink':hash(id*2.2)<.3?'g':'n');}}};}
function jarScene(n,name,D,o){return()=>{
  const T=window.TRAJ[n],s=stage({a:o.bg[0],b:o.bg[1],cy:.5,fov:24,ap:.1,li:3.6,lp:[-5,10,6],ext:8,sm:1536,so:.45,sc:o.bg[1],soft:1.2,rim:o.rim||'#ffffff',ri:1.8,k:1.05}),J=jar(s,T,o.gl),P=phys(s,T);s.floor.position.y=J.minY-.02;const hh=(T.g.fy-70)*K;
  const up=t=>{P.up((o.t0||0)+t*(o.sp||1.55));const a=(o.a||-.5)+t*(o.w||.32),d=o.d||19.6;s.cam.position.set(Math.sin(a)*d,hh*(o.h||.95),Math.cos(a)*d);s.foc.set(-Math.cos(a)*2.7,hh*(o.fy||.45),Math.sin(a)*2.7);s.key.target.position.set(0,2,0);};
  return{draw(t,g){P.faces(g);accumulate(s,up,t,NS);finish({t:g,fl:.35*(1-outC(t/.2)),fc:'#fff8e8',exp:1.06});
    title(['40 nuovi','cocchiodromi.'],{t:g,i:33.2,o:36.6,size:108,x:110,al:'l',y:500});title(['Tutti','in 3D.'],{t:g,i:37.2,o:40.6,size:190,x:110,al:'l',y:500});
    const a=outE((t-.1)/.4)*(1-inC((t-D+.15)/.15));small('Livello '+n,114,930,{size:32,w:500,al:'left',a:a*.8});small(name,112,990,{size:58,w:700,al:'left',a});}};};}
sc(33,35,jarScene(21,'Boccale',2,{bg:['#4d86b8','#16334f'],t0:1.0,sp:1.45,a:-.6}));
sc(35,37,jarScene(44,'Vulcano',2,{bg:['#d9573a','#5a130a'],t0:1.0,sp:1.45,a:.5,w:-.32,h:1.35,gl:'#ffe0d0'}));
sc(37,39,jarScene(30,'Damigiana',2,{bg:['#3f8f6a','#0f3b28'],t0:1.0,sp:1.45,a:-.5}));
sc(39,41,jarScene(57,'Stella',2,{bg:['#5f3f7a','#1d0f33'],t0:1.0,sp:1.45,a:.5,w:-.32,h:1.5,gl:'#e6d6ff'}));
sc(41,43,jarScene(59,'Clessidra di Cocchior',2,{bg:['#c98d2a','#5c3205'],t0:1.0,sp:1.45,a:-.4,gl:'#fff0cc'}));
/* i quaranta, tutti insieme: barattoli e cocchie veri, su quattro mensole */
sc(43,47,()=>{
  const s=stage({a:'#3a2110',b:'#120a04',cy:.5,fov:24,ap:.12,li:3.4,lp:[-9,16,16],ext:48,sm:3072,so:0,floor:false,k:1,soft:1.6}),SX=7.7,SY=9.6,J=[];
  const wood=new THREE.MeshStandardMaterial({color:col('#6b3f1f'),roughness:.75}),wall=new THREE.Mesh(new THREE.PlaneGeometry(160,90),new THREE.MeshStandardMaterial({color:col('#8a3a22'),roughness:.95}));wall.position.z=-4.2;wall.receiveShadow=true;s.add(wall);
  const lo=new THREE.SphereGeometry(1,28,18);lo.rotateX(Math.PI/2);const g=lo.toNonIndexed(),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i+=3){const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;for(let k=i;k<i+3;k++)u.setXY(k,(z>=0?.25:.75)+p.getX(k)*.244,.5+p.getY(k)*.488);}
  const mats={};for(let q=0;q<4;q++){const m=new THREE.Mesh(new THREE.BoxGeometry(100,.5,8),wood);m.position.set(0,(1.5-q)*SY-4.6,-.4);m.receiveShadow=m.castShadow=true;s.add(m);}
  window.WALL.forEach((T,i)=>{const G=new THREE.Group(),c=i%10,rw=Math.floor(i/10);s.add(G);const j=jar(G,T,['#e8f3ff','#e6ffe9','#e0f4ff','#f0e2ff'][rw]);for(const b of T.b){const q=T.chain[b[0]],k=q.s+q.t;if(!mats[k])mats[k]=ball(q.s,q.t,1).material;const m=new THREE.Mesh(g,mats[k]);m.castShadow=m.receiveShadow=true;m.scale.setScalar(b[4]*K);m.position.set((b[1]-200)*K,(T.g.fy-b[2])*K,(b[3]-T.g.cz)*K);m.rotation.set(-.2+.4*hash(b[1]),(hash(b[2])-.5)*1.1,(hash(b[3])-.5)*.8);G.add(m);}
    G.scale.setScalar(.92);G.position.set((c-4.5)*SX,(1.5-rw)*SY-4.32-j.minY*.92,0);J.push({G,c,rw,y:G.position.y});});
  const cx=(6-4.5)*SX,cy=(1.5-1)*SY-.6;
  const up=t=>{const k=io(t/2.6),d=mix(20,107,k);s.cam.position.set(mix(cx-4,-1.5+(t-2.6)*1.2,k),mix(cy+2,3,k),d);s.foc.set(mix(cx,0,k),mix(cy,-.2,k),0);J.forEach(o=>{const f=t-.0-Math.hypot(o.c-6,(o.rw-1)*1.4)*.05;o.G.rotation.y=.35+Math.sin(t*.9+o.c*.5+o.rw)*.35;});};
  return{draw(t,g){accumulate(s,up,t,NS);const dk=sm(2.0,2.6,t);finish({t:g,fl:.35*(1-outC(t/.2)),fc:'#fff8e8',exp:mix(1.45,.42,dk),vg:.3});title(['Sempre più difficili.'],{t,i:2.2,o:3.6,size:180,x:960,al:'c',y:600});}};});
/* ============ 7. il telefono ============ */
function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s;}
sc(47,53,()=>{
  const s=stage({a:'#ffd98a',b:'#e39a2c',cy:.5,fov:24,ap:.05,li:2.8,lp:[-6,8,8],floor:false,ext:8,k:1.15,ei:.7,soft:1.2}),G=new THREE.Group();s.add(G);const PW=3.9,PH=PW*844/390;
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(PW+.3,PH+.3,.62),{depth:.3,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4,curveSegments:24}),new THREE.MeshPhysicalMaterial({color:col('#1a1512'),roughness:.25,metalness:.9,clearcoat:1}));body.position.z=-.35;body.castShadow=true;G.add(body);
  const sg=new THREE.ShapeGeometry(rr(PW,PH,.5),24),p=sg.attributes.position,u=sg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/PW+.5,p.getY(i)/PH+.5);const tx=new THREE.Texture();tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const scr=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:tx}));scr.position.z=.012;G.add(scr);
  const L=[];[['a',15,1.25,-1.2,3.5,-3],['i',7,.9,6.6,3.2,-2.5],['a',11,1.15,6.9,-2.6,-1.5],['i',1,.7,-6.9,4.0,-3],['a',13,1.1,-2.6,-3.9,-1.5],['a',10,.65,-6.2,-3.9,-1],['i',15,.8,7.6,.5,-3]].forEach((q,i)=>{const b=ball(q[0],q[1],q[2]);s.add(b);L.push({b,q,i});});
  let cur=null;const up=t=>{const k=outE(t/1.2);G.position.set(3.1,mix(-12,0,k)-.0,0);G.rotation.set(mix(-.5,-.02,k),-.38+.16*Math.sin(t*.55)+(1-k)*-1.2,.02);L.forEach(o=>{const q=o.q;o.b.position.set(q[3]+2.9*0,q[4]+Math.sin(t*1.2+o.i*2)*.18+mix(-9,0,outE((t-.1*o.i)/1.3)),q[5]);o.b.rotation.set(-.05+.1*Math.sin(t+o.i),(o.q[0]==='a'?.35*Math.sin(t*.8+o.i):t*.4),.12*Math.sin(t*.9+o.i*3));});s.cam.position.set(0,.2,mix(20.8,19.6,t/6));s.foc.set(0,0,0);};
  return{async pre(t){const i=Math.max(0,Math.min(window.NPLAY-1,Math.floor(t*30)));const im=new Image();im.src='play/'+String(i).padStart(4,'0')+'.jpg';await im.decode();tx.image=im;tx.needsUpdate=true;},
    draw(t,g){L.forEach(o=>look(o.b,(t*1.1+o.i*.6)%2.4<.1?'blink':'n'));accumulate(s,up,t,NS);finish({t:g,fl:.4*(1-outC(t/.2)),fc:'#fff8e8',vg:.12,exp:1.02});
      title(['Miri.'],{t,i:.4,o:5.4,size:140,x:130,al:'l',y:420,col:DARK});title(['Giri.'],{t,i:1.9,o:5.4,size:140,x:130,al:'l',y:575,col:DARK});title(['Lasci cadere.'],{t,i:3.4,o:5.4,size:140,x:130,al:'l',y:730,col:DARK});}};
});
/* ============ 8. livello 60 ============ */
sc(53,59,()=>{
  const T=window.TRAJ[60],s=stage({a:'#33130c',b:'#0a0302',cy:.45,fov:24,ap:.12,li:3.2,lp:[-4,11,5],ext:8,sm:1536,so:.6,rim:'#ff7a3d',ri:5,k:.55,soft:1.2,ei:.5}),J=jar(s,T,'#ffd9c4'),P=phys(s,T);s.floor.position.y=J.minY-.02;const hh=(T.g.fy-70)*K;
  const up=t=>{P.up(.5+t*.75);const a=.75-t*.16;s.cam.position.set(Math.sin(a)*20,hh*1.3,Math.cos(a)*20);s.foc.set(Math.cos(a)*-2.9,hh*.46,Math.sin(a)*2.9);s.key.target.position.set(0,2,0);};
  return{draw(t,g){for(const [id,m] of P.map){const k=(t*1.1+hash(id)*7)%2.6;look(m.mesh,k<.12?'blink':t>4?'l':'n');}accumulate(s,up,t,NS);finish({t:g,fl:1-sm(0,.35,t),fc:'#000',exp:1.15,vg:.5});
    title(['Livello 60.'],{t,i:.35,o:1.75,size:170,x:110,al:'l',y:560});title(['A caso,','si vince','1 volta su','100.000.'],{t,i:2.0,o:3.95,size:150,x:110,al:'l',y:370,hi:{'100.000.':'#ff8a5c'}});title(['Per fortuna,','tu ragioni.'],{t,i:4.2,o:5.7,size:140,x:110,al:'l',y:500});}};
});
/* ============ 9. l'oro e il marchio ============ */
sc(59,61,()=>{
  const s=stage({a:'#3a2606',b:'#0a0601',cy:.5,fov:24,ap:.1,li:3,lp:[-4,8,5],ext:5,so:.5,rim:'#ffcf6b',ri:4,k:.9,amb:'#5a4420',soft:1.2}),a=ball('i',14,1.35),b=ball('i',14,1.35);s.add(a,b);
  const up=t=>{const k=inC(cl((t-.4)/1.6));a.position.set(mix(-4.6,-1.05,k),1.35,0);b.position.set(mix(4.6,1.05,k),1.35,0);a.rotation.set(0,.3,-k*2.6);b.rotation.set(0,-.3,k*2.6);s.cam.position.set(0,1.9,mix(13,8.6,inC(t/2)));s.foc.set(0,1.4,.5);};
  return{draw(t,g){accumulate(s,up,t,NS);finish({t:g,fl:1-sm(0,.3,t),fc:'#000',exp:1.1+inC((t-1.5)/.5)*1.6,vg:.45});}};
});
sc(61,67,()=>{
  const s=stage({a:'#8a5a0c',b:'#1c1003',cy:.42,fov:24,ap:.08,li:3.2,lp:[-4,8,6],ext:6,so:.5,sc:'#1a0e02',rim:'#ffdf9a',ri:3,k:1,amb:'#8f7440',soft:1.2,ei:.85}),b=ball('a',14,1.6),fx=burst(s,220,21,'#ffd34d',.1),f2=burst(s,120,77,'#fff3c4',.06),rg=ringFx(s,'#ffe9a8'),L=[];s.add(b);
  [['a',13,.8],['a',15,.8],['i',15,.72],['a',12,.72],['i',7,.66],['a',11,.66],['a',10,.6],['i',11,.6],['a',6,.54],['i',1,.5],['a',4,.46],['a',0,.4]].forEach((q,i)=>{const m=ball(q[0],q[1],q[2]);s.add(m);const sd=i%2?1:-1,j=Math.floor(i/2);L.push({m,r:q[2],x:sd*(2.55+j*1.32),z:-.6+.12*j*j,i,sd});});
  const up=t=>{const r=1.6*mix(.55,1,spring(t,2.6,4)),h=io((t-1.5)/1.1);b.scale.setScalar(r);b.position.set(0,r,0);b.rotation.set(-.08,(1-outE(t/2.4))*9+.12*Math.sin(t*1.3),0);fx(t*.62,0,1.7,0,2.2,3);f2(t*.5,0,1.7,0,2.8,2);rg(t,0,1.6,0,1.7,s.cam);
    L.forEach(o=>{const d=t-1.6-o.i*.05,k=outC(d/.7);o.m.visible=d>0;const hop=d>0&&d<.7?Math.abs(Math.sin(d/.7*TAU))*(.9-d):0;o.m.position.set(o.x+o.sd*(1-k)*9,o.r+hop,o.z);o.m.rotation.set(-.06,-o.sd*.22,o.sd*(1-k)*-7);});
    s.cam.position.set(0,2.2,mix(9.2,17.8,h));s.foc.set(0,mix(1.6,3.05,h),.3);};
  return{draw(t,g){look(b,t<.7?'gg':(t>3.2&&t<3.32)?'blink':'n');L.forEach(o=>look(o.m,(t+o.i*.41)%2.2<.1?'blink':t>5?'g':'n'));accumulate(s,up,t,NS);finish({t:g,fl:Math.max(1-outC(t/.45),sm(5.55,6,t)),fc:t<2?'#fff3cf':'#000',exp:1.08,vg:.35});
    const fd=1-sm(5.5,5.9,t);c2.save();title(["L'unione fa la cocchia"],{t,i:2.0,o:99,size:150,x:960,al:'c',y:235});c2.restore();
    const a=outE((t-2.8)/.5)*fd,b2=outE((t-3.4)/.5)*fd;small('60 livelli. 32 cocchie. Gratis, nel browser.',960,322+(1-a)*20,{size:44,w:500,a});small('g95g95.github.io/unione-fa-la-cocchia',960,392+(1-b2)*20,{size:36,w:700,a:b2,col:GOLD});
    if(t>5.55){c2.globalAlpha=sm(5.55,5.95,t);c2.fillStyle='#000';c2.fillRect(0,0,1920,1080);c2.globalAlpha=1;}}};
});
/* ---------- */
let live=null;
window.DUR=67;
window.renderAt=async function(f){const t=f/FPS,x=TL.find(o=>t>=o.t0-1e-6&&t<o.t1-1e-6)||TL[TL.length-1];if(live&&live!==x){live.o=null;}if(!x.o){x.o=x.make();if(x.o.ready)await x.o.ready;}live=x;if(x.o.pre)await x.o.pre(t-x.t0);x.o.draw(t-x.t0,t);return true;};
window.ready=(async()=>{await document.fonts.load('800 100px Bri');await document.fonts.load('700 100px Fig');await document.fonts.load('500 100px Fig');})();
