/* beta.55: the service worker gives the network ~3s for the page (navigation) and config.js. On a stalled connection
   (weak signal, captive wifi, server not answering) the fetch never fails, so before this the installed app showed a
   blank screen for 40s+. Now: timeout + cached copy -> serve the cache; the late network answer still refreshes the cache;
   no cached copy -> keep waiting for the network; network error -> cache (as before). Serves the built deploy/ folder. */
const {chromium}=require('./pw'),http=require('http'),fs=require('fs'),path=require('path');
const DIR=path.resolve(process.argv[2]||path.join(__dirname,'..','deploy'));
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
let mode='ok',delay=0,mark='';const set=(m,dl,mk)=>{srv.closeAllConnections();mode=m;delay=dl||0;mark=mk||''};// drop hanging sockets between phases (browser allows 6 per host)
// ok | hang (never answer) | slow (answer after delay, html gets a marker) | down (drop the connection)
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';
 if(u!=='/sw.js'){if(mode==='hang')return;if(mode==='down')return q.socket.destroy()}
 const f=path.join(DIR,u);if(!f.startsWith(DIR)||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}
 let b=fs.readFileSync(f);if(mark&&u==='/index.html')b=Buffer.from(b.toString().replace('</body>','<!--'+mark+'--></body>'));
 const send=()=>{s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});s.end(b)};
 if(mode==='slow')setTimeout(send,delay);else send()});
const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shown=p=>p.evaluate(()=>!!document.getElementById('gate')&&document.body.innerText.length>50).catch(()=>false);
async function load(ctx,url,ms){const p=await ctx.newPage();const t0=Date.now();
 const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:ms}).then(x=>({ok:true,st:x&&x.status()}),e=>({ok:false,err:e.message.split('\n')[0]}));
 r.ms=Date.now()-t0;r.p=p;r.shown=r.ok&&await shown(p);return r}
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:800}});const errs=[];
 // 1. normal online load, the worker installs and takes control
 let r=await load(ctx,base,20000);r.p.on('pageerror',e=>errs.push(e.message));
 ok('טעינה רגילה עם אינטרנט: האפליקציה מוצגת',r.shown,JSON.stringify(r));
 await r.p.waitForFunction(()=>navigator.serviceWorker.ready.then(()=>true),null,{timeout:20000});await r.p.reload();await sleep(800);
 ok('ה-Service Worker שולט בדף',await r.p.evaluate(()=>!!navigator.serviceWorker.controller));
 const cached=()=>r.p.evaluate(async()=>{const c=await caches.open((await caches.keys()).find(k=>k.startsWith('er-shell-')));const h=await c.match('./index.html');return {html:h?await h.text():'',cfg:!!(await c.match('config.js'))}});
 let c=await cached();ok('הדף ו-config.js נשמרו במטמון',/Easy Record/.test(c.html)&&c.cfg,JSON.stringify({len:c.html.length,cfg:c.cfg}));

 // 2. stalled connection: server never answers -> the cached app must show within 5s
 set('hang');let h=await load(ctx,base,5000);
 ok('חיבור תקוע (השרת לא עונה): האפליקציה מוצגת תוך 5 שניות מהמטמון',h.ok&&h.shown,JSON.stringify({ok:h.ok,ms:h.ms,err:h.err,shown:h.shown}));
 ok('חיבור תקוע: לא חוזרים מהמטמון מוקדם מדי (מחכים לרשת כ-3 שניות)',h.ms>=2500,h.ms+'ms');
 ok('חיבור תקוע: הגדרות (config.js) נטענו מהמטמון',h.ok&&await h.p.evaluate(()=>typeof window.ER_CONFIG==='object').catch(()=>false));
 await h.p.close();

 // 3. slow but working: answer arrives after the timeout -> cached page now, the late answer refreshes the cache
 set('slow',4500,'late-'+Date.now());let s=await load(ctx,base,8000);
 ok('חיבור איטי: האפליקציה מוצגת מהמטמון בלי לחכות לשרת',s.shown&&s.ms<4300,JSON.stringify({ms:s.ms,shown:s.shown}));
 let upd=false;for(let i=0;i<30&&!upd;i++){await sleep(300);upd=(await cached()).html.includes(mark)}
 ok('חיבור איטי: התשובה המאוחרת מהשרת עדכנה את המטמון ברקע',upd);
 await s.p.close();

 // 4. nothing cached for the page -> keep waiting for the network (no error page)
 set('ok');await r.p.evaluate(async()=>{const c=await caches.open((await caches.keys()).find(k=>k.startsWith('er-shell-')));await c.delete('./index.html')});
 set('slow',4000,'net-'+Date.now());let n=await load(ctx,base,12000);
 ok('אין עותק במטמון: מחכים לרשת ומקבלים את הדף מהשרת',n.shown&&n.st===200&&await n.p.evaluate(m=>document.documentElement.innerHTML.includes(m),mark),JSON.stringify({ms:n.ms,st:n.st,shown:n.shown,err:n.err}));
 await n.p.close();

 // 5. no network at all (connection dropped) -> cache, as before
 set('down');let d=await load(ctx,base,5000);
 ok('בלי אינטרנט (החיבור נופל): האפליקציה מוצגת מהמטמון מיד',d.shown&&d.ms<2500,JSON.stringify({ms:d.ms,shown:d.shown,err:d.err}));
 ok('בלי אינטרנט: config.js מהמטמון',d.ok&&await d.p.evaluate(()=>typeof window.ER_CONFIG==='object').catch(()=>false));
 await d.p.close();
 await ctx.setOffline(true);let o=await load(ctx,base,5000);ok('מצב לא מקוון בדפדפן: האפליקציה מוצגת',o.shown,JSON.stringify({ms:o.ms,err:o.err}));await ctx.setOffline(false);

 // 6. back online: a normal load works again
 set('ok');let g=await load(ctx,base,10000);ok('חזרה לאינטרנט: טעינה רגילה',g.shown&&g.st===200,JSON.stringify({ms:g.ms,st:g.st}));
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');
 await b.close();srv.close();process.exit(f?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
