// traiettorie dalla fisica vera del gioco: versa cocchie in alcuni livelli e registra ogni 1/30 s
const {open}=require('./pw.js');const fs=require('fs');(async()=>{const a=await open('?sblocca&lang=it');await a.pg.waitForTimeout(300);
const out={};for(const [n,secs,gap,cnt] of [[57,4,.075,46],[44,4,.085,42],[59,4,.075,46],[30,4,.085,40],[60,5,.06,60],[21,4,.1,30]]){
 out[n]=await a.pg.evaluate(([n,secs,gap,cnt])=>window.__t.ev(`(function(){setLevel(${n});fresh();bodies=[];paused=true;tickets=[];var sd=rng(${n}*77),fr=[],T=0,nx=0,k=0,f=0,info={},steps=Math.round(${secs}*120);
  for(var s=0;s<steps;s++){if(k<${cnt}&&s>=nx){nx+=${gap}*120;var t=Math.floor(sd()*TOP*.93),q={x:GEO.cx+(sd()-.5)*(GEO.x1-GEO.x0)*.8,z:GEO.cz+(sd()-.5)*GEO.dz*.8};mouth2(q,RAD[t]);var b=mk(t,q.x,-60-sd()*60);b.z=q.z;b.vy=500;bodies.push(b);k++;}
   stepN(STEP);overT=0;over=false;winAt=0;tickets=[];
   if(s%4===3)fr.push(bodies.map(function(b){return[b.id,b.t,+b.x.toFixed(1),+b.y.toFixed(1),+b.z.toFixed(1),+b.r.toFixed(1)];}));}
  var g=GEO;var r={fr:fr,chain:CH,rad:RAD,g:{k:g.k,poly:g.poly,cx:g.cx,cz:g.cz,fy:g.fy,dz:g.dz,Rm:g.Rm||0,ob:g.ob,pr:g.L.pr||null},name:lvName(${n})};bodies=[];return r;})()`),[n,secs,gap,cnt]);console.log(n,out[n].fr.length,out[n].fr.at(-1).length);}
fs.writeFileSync('traj-data.js','window.TRAJ='+JSON.stringify(out)+';');await a.close();})();
