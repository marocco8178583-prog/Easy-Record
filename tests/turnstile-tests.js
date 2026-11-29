// beta.46: Cloudflare Turnstile ("I'm not a robot" checked by the server). LOCAL MOCKS only: a fake Supabase Auth that enforces
// the captcha like Supabase does when CAPTCHA is on, and a fake Turnstile script. Usage: node tests/turnstile-tests.js dist/index.html
const fs=require('fs'),http=require('http'),path=require('path');
const puppeteer=require(process.env.PUPPETEER||'/opt/npm-tools/node_modules/puppeteer');
const APP=path.resolve(process.argv[2]||'dist/index.html');const res=[];
const ok=(n,c,d)=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(c?'':'  -> '+JSON.stringify(d)))};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const calls=[];const users={'dana@example.com':{id:'u0',pw:'password1'}};let enforce=true;
function body(q){return new Promise(r=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{try{r(JSON.parse(b||'{}'))}catch(e){r({})}})})}
const api=http.createServer(async(q,s)=>{s.setHeader('Access-Control-Allow-Origin','*');s.setHeader('Access-Control-Allow-Headers','*');s.setHeader('Access-Control-Allow-Methods','*');if(q.method==='OPTIONS'){s.statusCode=204;return s.end()}
  const b=await body(q),u=q.url.split('?')[0],j=(c,o)=>{s.statusCode=c;s.setHeader('content-type','application/json');s.end(JSON.stringify(o))};
  calls.push({m:q.method,u,q:q.url,b});
  if(u==='/auth/v1/settings')return j(200,{external:{email:true}});
  const tok=b.gotrue_meta_security&&b.gotrue_meta_security.captcha_token;
  if(enforce&&q.method==='POST'&&/^\/auth\/v1\/(token|signup|recover|otp|resend)$/.test(u)&&!(q.url.includes('refresh_token'))&&!/^TOK\d+$/.test(tok||''))return j(400,{error_code:'captcha_failed',msg:'captcha protection: request disallowed (no captcha response)'});
  if(u==='/auth/v1/token'){const x=users[b.email];if(!x||x.pw!==b.password)return j(400,{error_code:'invalid_credentials'});return j(400,{error_code:'invalid_credentials'})}
  if(u==='/auth/v1/recover')return j(200,{});
  if(u==='/auth/v1/signup')return j(200,{id:'u9',email:b.email});
  if(u.startsWith('/rest/v1/'))return j(200,[]);
  j(404,{})});
const FAKE_TS="window.TSN=0;window.turnstile={render:function(el,o){window.TSO=o;el.innerHTML='<button type=\"button\" id=\"fakeTs\">fake turnstile</button>';el.querySelector('button').onclick=function(){o.callback('TOK'+(++window.TSN))};return 7},reset:function(id){window.TSRESET=(window.TSRESET||0)+1}};setTimeout(function(){window.tsReady&&window.tsReady()},10);";
(async()=>{await new Promise(r=>api.listen(0,r));const API='http://localhost:'+api.address().port;let KEY="'0x4AAAAAAAtestSiteKey'";
  const web=http.createServer((q,s)=>{if(q.url.startsWith('/config.js')){s.setHeader('content-type','text/javascript');return s.end("window.ER_CONFIG={supabaseUrl:'"+API+"',supabaseAnonKey:'ANON-PUBLIC',turnstileSiteKey:"+KEY+"}")}s.setHeader('content-type','text/html; charset=utf-8');s.end(fs.readFileSync(APP))});
  await new Promise(r=>web.listen(0,r));const base='http://localhost:'+web.address().port+'/';
  const br=await puppeteer.launch({args:['--no-sandbox']});const errs=[];
  async function open(block){const ctx=await br.createBrowserContext(),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.setRequestInterception(true);
    p.on('request',r=>{if(r.url().startsWith('https://challenges.cloudflare.com/')){if(block)return r.abort();return r.respond({status:200,contentType:'text/javascript',body:FAKE_TS})}if(/fonts\.g/.test(r.url()))return r.abort();r.continue()});
    await p.goto(base);await sleep(900);await p.waitForFunction(()=>typeof gSignIn==='function'&&document.readyState==='complete',{timeout:15000});await p.evaluate(()=>{authCfg=function(){return true};gMode('in')});await sleep(300);return p}
  const E=(p,f,...a)=>p.evaluate(f,...a);const err=p=>E(p,()=>document.getElementById('gErr').textContent);const last=u=>calls.filter(c=>c.u===u).slice(-1)[0];
  const vis=(p,id)=>E(p,i=>{const x=document.getElementById(i);return !!x&&!x.hidden&&x.offsetParent!==null},id);

  // ---- with a site key: the widget replaces the checkbox
  let p=await open(false);
  ok('עם מפתח: מוצגת בדיקת Turnstile, והריבוע הפשוט מוסתר',await vis(p,'gTsW')&&await E(p,()=>!!document.getElementById('fakeTs'))&&!(await vis(p,'gBotW')));
  ok('Turnstile נטען עם המפתח הציבורי, בעברית',await E(p,()=>TSO&&TSO.sitekey==='0x4AAAAAAAtestSiteKey'&&TSO.language==='he'));
  ok('לפני הבדיקה: כפתור הכניסה כבוי',await E(p,()=>document.getElementById('gIn').disabled));
  await E(p,()=>{gId.value='dana@example.com';gPw.value='wrong-pass';gSignIn()});await sleep(300);
  ok('ניסיון כניסה בלי בדיקה: לא נשלח לשרת, ומוצגת הודעה',/בדיקת האבטחה/.test(await err(p))&&!last('/auth/v1/token'),await err(p));
  await p.click('#fakeTs');
  ok('אחרי הבדיקה: כפתור הכניסה פעיל',await E(p,()=>!document.getElementById('gIn').disabled));
  await E(p,()=>{gPw.value='wrong-pass';gSignIn()});await sleep(500);let c=last('/auth/v1/token');
  ok('הכניסה נשלחת עם קוד הבדיקה (captcha_token) והשרת מקבל אותה',c&&c.b.gotrue_meta_security&&c.b.gotrue_meta_security.captcha_token==='TOK1'&&/שגויים/.test(await err(p)),[c&&c.b,await err(p)]);
  ok('הקוד משמש פעם אחת: הבדיקה מתאפסת והכפתור שוב כבוי',await E(p,()=>TSRESET>=1&&TS.tok===''&&document.getElementById('gIn').disabled));
  // sign-up and password reset also carry the token
  await E(p,()=>gMode('up'));await sleep(200);
  ok('בהרשמה: הבדיקה מוצגת וכפתור "יצירת חשבון" כבוי עד שמשלימים',await vis(p,'gTsW')&&await E(p,()=>document.getElementById('gUp').disabled));
  await p.click('#fakeTs');
  await E(p,()=>{gFn.value='דנה';gLn.value='כהן';gDob.value='1990-01-01';gId.value='new@example.com';gPw.value='password1';gPw2.value='password1';gTerms.checked=true;gSignUp()});await sleep(500);c=last('/auth/v1/signup');
  ok('ההרשמה נשלחת עם קוד הבדיקה',c&&c.b.gotrue_meta_security&&c.b.gotrue_meta_security.captcha_token==='TOK2',c&&c.b);
  await E(p,()=>gMode('otp'));await sleep(200);
  ok('בכניסה עם קוד: הבדיקה מוצגת',await vis(p,'gTsW'));
  // server refuses (e.g. expired token): a clear message
  await E(p,()=>{gMode('in');TS.tok='expired';gBotUpd();gId.value='dana@example.com';gPw.value='x';gSignIn()});await sleep(500);
  ok('אם השרת דוחה את הבדיקה: הודעה ברורה בעברית',/נכשלה או שפג תוקפה/.test(await err(p)),await err(p));
  await p.close();

  // ---- Turnstile cannot load: fall back to the simple checkbox (never stuck)
  p=await open(true);await sleep(600);
  ok('אם Turnstile לא נטען: חוזר הריבוע הפשוט, והמסך לא נתקע',await vis(p,'gBotW')&&!(await vis(p,'gTsW'))&&await E(p,()=>TS.st==='fail'),await E(p,()=>TS.st));
  await p.close();

  // ---- no site key: exactly as before
  KEY="''";enforce=false;p=await open(false);
  ok('בלי מפתח: הריבוע הפשוט כמו קודם, בלי Turnstile ובלי captcha_token',await vis(p,'gBotW')&&!(await vis(p,'gTsW'))&&await E(p,()=>!window.turnstile));
  await E(p,()=>{gBot.checked=true;gBotUpd();gId.value='dana@example.com';gPw.value='wrong';gSignIn()});await sleep(500);c=last('/auth/v1/token');
  ok('בלי מפתח: הכניסה נשלחת בלי שדה בדיקה',c&&!c.b.gotrue_meta_security,c&&c.b);
  await p.close();

  ok('אין שגיאות JavaScript',!errs.length,errs);
  await br.close();api.close();web.close();const f=res.filter(x=>!x).length;console.log((res.length-f)+'/'+res.length+' passed');process.exit(f?1:0)})();
