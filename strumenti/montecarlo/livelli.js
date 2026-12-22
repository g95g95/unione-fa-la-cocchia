/* Scrive livelli.txt (la geometria dei livelli 21-100 letta dal gioco vero; 121-200 sono le versioni 2D) e prova che montecarlo.c faccia la stessa fisica di index.html.
     node livelli.js            scrive livelli.txt
     node livelli.js prova      e poi rigioca le stesse mosse nel gioco e in C, e confronta le posizioni bit per bit
     node livelli.js nomi       e scrive anche nome, numero di cocchie e m di ogni livello (lo usa verifica.py)
   Serve Playwright con Chromium. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const D=__dirname,ROOT=path.join(D,'..','..');
(async()=>{
  const br=await chromium.launch(),pg=await br.newPage(),END='})();\n</script>';
  let t=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const i=t.lastIndexOf(END);
  t=t.slice(0,i)+'window.__t=function(s){return eval(s);};\n'+t.slice(i);
  await pg.route('**/*',r=>r.request().url()==='http://cocchia.test/index.html?sblocca'?r.fulfill({contentType:'text/html',body:t}):r.abort());
  await pg.goto('http://cocchia.test/index.html?sblocca');
  const txt=await pg.evaluate(()=>window.__t(`(function(){var o=[];for(var f=0;f<2;f++)for(var n=G2_FROM;n<=LV.length;n++){setLevel(n,f);var g=GEO,L=GEO.L;
    o.push([n+100*f,{rev:0,ext:1,pri:2}[g.k],CH.length,L.m||1,GG,GR,GM,L.tx||0,L.tz||0,L.os||0,L.op||1,L.sw||0].join(" "));
    o.push([g.cx,g.cz,g.R||0,g.Rm||0,g.fy,g.x0,g.x1,g.z0,g.z1,g.dz].join(" "));
    o.push(g.sg.length);g.sg.forEach(function(s){o.push([s.ax,s.ay,s.bx,s.by,s.ux,s.uy,s.nx,s.ny,s.len,s.cv?1:0,s.vx,s.vy].join(" "));});
    o.push(g.poly.length);g.poly.forEach(function(p){o.push(p.join(" "));});o.push(g.ob.length);g.ob.forEach(function(p){o.push(p.concat([0,0,0,0,0]).slice(0,10).join(" "));});}return o.join("\\n")+"\\n";})()`));
  fs.writeFileSync(path.join(D,'livelli.txt'),txt);console.log('livelli.txt scritto');
  if(process.argv[2]==='nomi')console.log(await pg.evaluate(()=>window.__t(`(function(){useSkin(false);var o=[];for(var n=G2_FROM;n<=LV.length;n++){setLevel(n);o.push([LV[n-1].n,CH.length,LV[n-1].m||1,M2[n-G2_FROM]]);}return JSON.stringify(o);})()`)));
  if(process.argv[2]==='prova'){let bad=0;
    for(let q=0;q<160;q++){const n=q<80?21+q:41+q;
      const r=await pg.evaluate(n=>window.__t(`(function(){var MR=Math.random,q=${n},mv=[],x,z,t,k;setLevel(q>100?q-100:q,q>100);Math.random=function(){return.5;};fresh();var sd=rng(q*31);
        for(var i=0;i<90&&!over;i++){if(i%25===24){mv.push("0 0 -1 200");shakes=9;paused=false;shake();for(k=0;k<200&&!over;k++){stepN(STEP);tickets=[];}continue;}
          t=Math.floor(sd()*Math.min(TOP-3,9+i/6));x=GEO.x0+sd()*(GEO.x1-GEO.x0);z=GEO.z0+sd()*GEO.dz;k=40+Math.floor(sd()*50);mv.push([x,z,t,k].join(" "));
          cur=t;canDrop=true;holdX=x;holdZ=z;clampHoldN();var b=mk(t,holdX,HOLD_Y);b.vy=60;b.z=holdZ;bodies.push(b);for(var j=0;j<k&&!over;j++)stepN(STEP);}
        Math.random=MR;var r={m:mv.length+"\\n"+mv.join("\\n")+"\\n",b:bodies.map(function(b){return[b.t,b.x,b.y,b.z];}),t:time};over=false;tickets=[];$("over").classList.remove("on");return r;})()`),n);
      fs.writeFileSync(path.join(D,'mosse.tmp'),r.m);
      const c=execFileSync(path.join(D,'montecarlo'),[path.join(D,'livelli.txt'),'mosse',String(n),path.join(D,'mosse.tmp')]).toString().trim().split('\n').map(l=>l.split(' ').map(Number));
      const same=c[0][0]===r.b.length&&c[0][1]===r.t&&r.b.every((b,i)=>b.every((v,j)=>v===c[i+1][j]));
      let e=0;if(!same){bad++;r.b.forEach((b,i)=>{if(c[i+1])for(let j=1;j<4;j++)e=Math.max(e,Math.abs(b[j]-c[i+1][j]));});}
      console.log(n,same?'uguale':'DIVERSO, scarto '+e+' corpi '+r.b.length+'/'+c[0][0],'('+r.b.length+' cocchie, '+r.t.toFixed(1)+' s)');}
    fs.unlinkSync(path.join(D,'mosse.tmp'));console.log(bad?bad+' livelli diversi':'tutti uguali');process.exitCode=bad?1:0;}
  await br.close();
})();
