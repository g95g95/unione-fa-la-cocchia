// apre index.html con gli interni esposti in window.__t
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const ROOT=path.join(__dirname,'../..');
const EXP=`
window.__t={ev:function(s){return eval(s);}};
})();
</script>`;
exports.open=async function(q,opt){opt=opt||{};
  const srv=http.createServer((r,s)=>{let p=decodeURIComponent(r.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
    let b=fs.readFileSync(f);if(p==='/index.html'&&!opt.raw){let t=b.toString('utf8');const i=t.lastIndexOf('})();\n</script>');if(i<0)throw 'no';t=t.slice(0,i)+EXP+t.slice(i+'})();\n</script>'.length);b=Buffer.from(t);}
    s.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.mp4':'video/mp4'}[path.extname(f)]||'application/octet-stream'});s.end(b);});
  await new Promise(r=>srv.listen(0,r));
  const br=await chromium.launch(opt.launch);const cx=await br.newContext(Object.assign({viewport:{width:390,height:844},deviceScaleFactor:opt.dsf||1,serviceWorkers:'block'},opt.cx));const pg=await cx.newPage();
  pg.on('pageerror',e=>console.log('PAGEERR',e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))console.log('CON',m.text());});
  await pg.route(/^https:/,r=>r.abort());
  if(opt.init)await pg.addInitScript(opt.init);
  await pg.goto('http://localhost:'+srv.address().port+'/'+(q||''),{waitUntil:'load'});
  return{pg,br,cx,url:'http://localhost:'+srv.address().port+'/',close:async()=>{await br.close();srv.close();}};
};
