// una partita vera, fotogramma per fotogramma, sullo schermo del telefono
const {open}=require('./pw.js');const fs=require('fs');(async()=>{const a=await open('?sblocca&lang=it',{dsf:2,cx:{viewport:{width:390,height:844}},init:`(()=>{let T=0,q=[],id=0;performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return ++id;};window.__tick=ms=>{T+=ms;const p=q;q=[];p.forEach(f=>f(T));};})()`});const p=a.pg;await p.waitForTimeout(400);
const ev=s=>p.evaluate(s=>window.__t.ev(s),s);const tick=(n,ms)=>p.evaluate(([n,ms])=>{for(let i=0;i<n;i++)window.__tick(ms);},[n,ms||1000/60]);
await tick(4);await ev(`(function(){setLevel(57);fresh();tickets=[];window.__rn=rng(11);window.__best=function(){var b=null,c=-1e9,k;for(k=0;k<bodies.length;k++){var o=bodies[k];if(o.t===cur){var cov=0;for(var j=0;j<bodies.length;j++){var w=bodies[j];if(w!==o&&w.y<o.y&&Math.hypot(w.x-o.x,w.z-o.z)<w.r)cov+=50;}var v=-o.y-cov;if(v>c){c=v;b=o;}}}
  if(!b){var lo=-1e9;for(k=0;k<14;k++){var q={x:GEO.cx+(__rn()-.5)*300,z:GEO.cz+(__rn()-.5)*300};mouth2(q,RAD[cur]);var h=1e9;for(var j=0;j<bodies.length;j++){var w=bodies[j];if(Math.hypot(w.x-q.x,w.z-q.z)<w.r+RAD[cur])h=Math.min(h,w.y-w.r);}h=Math.min(h,480);if(h>lo){lo=h;b=q;}}}
  var r={x:b.x,z:b.z};mouth2(r,RAD[cur]);return r;};})()`);
await ev(`(function(){var sd=rng(5),k=0;var ty=[24,2,17,6,11,20,3,14,8,22,5,12,1,18,9,4,15,7,0,10,13,3,21,6,16,2,8,5];for(var i=0;i<ty.length;i++){var t=ty[i],q={x:GEO.cx+(sd()-.5)*300,z:GEO.cz+(sd()-.5)*300};mouth2(q,RAD[t]);var b=mk(t,q.x,-40);b.z=q.z;b.vy=400;bodies.push(b);maxTier=Math.max(maxTier,t);for(var j=0;j<26;j++){stepN(STEP);overT=0;over=false;tickets=[];}}score=18450;})()`);
for(let i=0;i<4;i++){await ev(`(function(){tickets=[];paused=false;overT=0;if(canDrop&&!over){var b=__best();holdX=b.x;holdZ=b.z;drop();}})()`);await tick(40);}
console.log(await ev('[level,TOP,bodies.length,maxTier,over,paused,tickets.length].join()'));
fs.rmSync('play',{recursive:true,force:true});fs.mkdirSync('play');
/* 180 fotogrammi: mira, gira, lascia cadere */
const drops=[12,38,84,104,126,148,168];let from=null,to=null,di=0;
for(let f=0;f<186;f++){
 if(f===57||f===66)await ev('turn2()');
 const nd=drops[di];
 if(nd!=null){ if(!to&&await ev('canDrop')){from=JSON.parse(await ev('JSON.stringify({x:holdX,z:holdZ})'));to=JSON.parse(await ev('JSON.stringify(__best())'));to.f=f;}
  if(to){const k=Math.min(1,(f-to.f)/Math.max(1,nd-3-to.f)),e=k*k*(3-2*k);await ev(`(function(){holdX=${from.x+(to.x-from.x)*e};holdZ=${from.z+(to.z-from.z)*e};})()`);}
  if(f>=nd&&to){await ev('drop()');to=null;di++;}}
 await ev('tickets=[]');await tick(2);
 fs.writeFileSync('play/'+String(f).padStart(4,'0')+'.jpg',await p.screenshot({type:'jpeg',quality:92}));}
console.log(await ev('[level,TOP,bodies.length,maxTier,over,paused,yaw].join()'));await a.close();})();
