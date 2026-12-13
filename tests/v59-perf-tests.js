/* v59 perf: the Google Fonts stylesheet must not block the first paint (src/index.template.html <head>).
   It loads as media="print" + onload="this.media='all'" with a <noscript> fallback, plus preconnect hints.
   Browser part: dist/ is served from a local server WITH the production CSP from src/pwa/_headers (so the inline
   onload handler is checked against the real policy), the fonts CSS answers only after 4s (empty CSS stub),
   and everything else that goes to production (Supabase, gstatic, Cloudflare) is aborted.
   Usage: node tests/v59-perf-tests.js [dist/index.html] */
const {chromium}=require('./pw'),path=require('path'),fs=require('fs'),http=require('http');
const FILE=process.argv[2]&&/\.html$/.test(process.argv[2])?path.resolve(process.argv[2]):path.join(__dirname,'..','dist','index.html');
const ROOT=path.dirname(FILE),DELAY=4000;
const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);

// (a) static
const html=fs.readFileSync(FILE,'utf8');
const head=html.slice(0,html.indexOf('</head>'));
const links=head.replace(/<noscript>[\s\S]*?<\/noscript>/g,'').match(/<link[^>]*fonts\.googleapis\.com\/css[^>]*>/g)||[];
ok('יש קישור אחד לגופנים מחוץ ל-noscript',links.length===1,links.join('\n'));
const L=links[0]||'';
ok('קישור הגופנים לא חוסם ציור: media="print" + onload שמחליף ל-all',/\smedia="print"/.test(L)&&/\sonload="this\.media='all'"/.test(L)&&/rel="stylesheet"/.test(L),L);
const href=(L.match(/href="([^"]+)"/)||[])[1]||'';
ok('אותה כתובת גופנים (display=swap)',/^https:\/\/fonts\.googleapis\.com\/css2\?family=Assistant:wght@400;500;600;700;800&family=Rubik:wght@500;600;700&display=swap$/.test(href),href);
const ns=(head.match(/<noscript>([\s\S]*?)<\/noscript>/)||[])[1]||'';
ok('גיבוי noscript עם אותה כתובת, בלי media',ns.indexOf('href="'+href+'"')>=0&&/rel="stylesheet"/.test(ns)&&!/media=/.test(ns),ns);
ok('preconnect ל-fonts.googleapis.com ול-fonts.gstatic.com (crossorigin)',/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/.test(head)&&/<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/.test(head),'');
ok('אין עוד גיליון סגנונות חיצוני חוסם ב-head',!(head.replace(/<noscript>[\s\S]*?<\/noscript>/g,'').match(/<link rel="stylesheet"(?![^>]*media="print")[^>]*>/g)),'');

// production CSP, taken from the deploy headers
const CSP=(fs.readFileSync(path.join(__dirname,'..','src','pwa','_headers'),'utf8').match(/Content-Security-Policy:\s*(.+)/)||[])[1].trim();
ok('CSP של האתר מתיר inline handlers (script-src כולל unsafe-inline, בלי nonce/hash)',/script-src[^;]*'unsafe-inline'/.test(CSP)&&!/script-src[^;]*'(nonce|sha256)-/.test(CSP),CSP);
ok('CSP מתיר את גיליון הגופנים',/style-src[^;]*https:\/\/fonts\.googleapis\.com/.test(CSP)&&/font-src[^;]*https:\/\/fonts\.gstatic\.com/.test(CSP),CSP);

const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/'+path.basename(FILE);
  const f=path.join(ROOT,path.normalize(p).replace(/^(\.\.[\/\\])+/,''));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
  s.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Content-Security-Policy':CSP,'Cache-Control':'no-store'});fs.createReadStream(f).pipe(s)});

(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL='http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch();
 for(const W of [390]){const errs=[],csp=[];let fontAt=0,fontDone=0;
  const ctx=await b.newContext({viewport:{width:W,height:800},serviceWorkers:'block'});const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(/Content Security Policy/i.test(m.text()))csp.push(m.text())});
  await p.addInitScript(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  await p.route(/supabase\.co|gstatic|cloudflare/,r=>r.abort());
  await p.route(/fonts\.googleapis\.com/,async r=>{fontAt=Date.now();await new Promise(x=>setTimeout(x,DELAY));
   try{await r.fulfill({status:200,contentType:'text/css',body:'/* stub */'});fontDone=Date.now()}catch(e){}});
  const t0=Date.now();
  await p.goto(URL,{waitUntil:'commit'});
  const fcp=await p.waitForFunction(()=>{const e=performance.getEntriesByName('first-contentful-paint')[0];return e&&e.startTime},null,{timeout:DELAY+6000}).then(h=>h.jsonValue()).catch(()=>null);
  console.log('FCP with fonts CSS delayed '+DELAY+'ms: '+(fcp==null?'none':Math.round(fcp)+'ms'));
  ok('הגופנים התבקשו (המסלול המושהה הופעל)',fontAt>0,'');
  ok('ציור ראשון (FCP) מתחת ל-2000ms למרות השהיית הגופנים ב-'+DELAY+'ms',fcp!=null&&fcp<2000,String(fcp));
  const m0=await p.evaluate(()=>{const l=document.querySelector('link[href*="fonts.googleapis.com/css"]');return l&&l.media});
  ok('לפני שהגופנים הגיעו: media עדיין print',fcp!=null&&fcp<DELAY&&m0==='print',m0);
  const m1=await p.waitForFunction(()=>{const l=document.querySelector('link[href*="fonts.googleapis.com/css"]');return l&&l.media==='all'&&l.media},null,{timeout:DELAY+6000}).then(h=>h.jsonValue()).catch(()=>null);
  ok('אחרי שהגופנים הגיעו: media הופך ל-all',m1==='all'&&fontDone>0,String(m1)+' after '+(Date.now()-t0)+'ms');
  await p.waitForTimeout(300);
  const v=await p.evaluate(()=>window.__csp);
  ok('אין הפרות CSP (ה-onload רץ תחת המדיניות של האתר)',!v.length&&!csp.length,v.concat(csp).join('|'));
  ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
  await p.close();await ctx.close();}
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]))});R0.forEach(x=>{if(!x[1])f++});
 console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();srv.close();process.exit(f?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
