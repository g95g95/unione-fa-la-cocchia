// i 40 cocchiodromi con un mucchio dentro, per la parete del video
const {open}=require('./pw.js');const fs=require('fs');(async()=>{const a=await open('?sblocca&lang=it');await a.pg.waitForTimeout(300);const o=[];
for(let n=21;n<=60;n++)o.push(await a.pg.evaluate(n=>window.__t.ev(`(function(){setLevel(${n});fresh();bodies=[];paused=true;tickets=[];var sd=rng(${n}*91),nx=0,k=0;
 for(var s=0;s<440;s++){if(k<26&&s>=nx){nx+=9;var t=Math.floor(sd()*TOP*.93),q={x:GEO.cx+(sd()-.5)*(GEO.x1-GEO.x0)*.8,z:GEO.cz+(sd()-.5)*GEO.dz*.8};mouth2(q,RAD[t]);var b=mk(t,q.x,-60);b.z=q.z;b.vy=500;bodies.push(b);k++;}stepN(STEP);overT=0;over=false;winAt=0;tickets=[];}
 var g=GEO;var r={b:bodies.map(function(b){return[b.t,+b.x.toFixed(1),+b.y.toFixed(1),+b.z.toFixed(1),+b.r.toFixed(1)];}),chain:CH,g:{k:g.k,poly:g.poly,cx:g.cx,cz:g.cz,fy:g.fy,dz:g.dz,Rm:g.Rm||0,ob:g.ob,pr:g.L.pr||null,x0:g.x0,x1:g.x1}};bodies=[];return r;})()`),n));
fs.writeFileSync('wall-data.js','window.WALL='+JSON.stringify(o));console.log(o.map(x=>x.b.length).join());await a.close();})();
