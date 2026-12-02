/* beta.47: the turnover-ceiling forecast is not shown in the first 30 days of the tax year (one work day on 1 January was
   projected to the whole year and raised a false "you will pass the ceiling" banner), the "tax rates not updated yet" note is
   translated, and the security headers in netlify.toml allow Cloudflare Turnstile like site/_headers.
   The page runs with a fake clock (date given per case) so the checks do not depend on the day the tests run. */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const at=async(D)=>{const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));
   await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},D);
   await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>gLocal());return p};
 const setup=(p,rows)=>p.evaluate(rows=>{S.capOn=true;S.fy=0;S.cap=122833;S.cb='work';S.clients=[{id:1,name:'נוח',phone:''}];S.pays=[];S.expenses=[];
   S.entries=rows.map((r,i)=>({id:i+1,cid:1,date:r[0],days:1,rate:r[1],amount:r[1]}));save();derive();tab='dash';render();rCapB();
   const c=capInfo();return {proj:c.proj,ban:$('capb').hidden?'':$('capb').textContent,card:capCard()}},rows);

 // 1 January, one day of 600 -> no forecast, no banner
 let p=await at('2027-01-01');let r=await setup(p,[['2027-01-01',600]]);
 ok('1 בינואר, יום עבודה אחד: אין תחזית ואין התראה שווא על חציית התקרה',r.proj===null&&r.ban===''&&!/תחזית לסוף שנת המס/.test(r.card),JSON.stringify(r));
 // stale tax-rate note is translated (2027 rates are not in the app)
 r=await p.evaluate(()=>{const m=taxStaleMsg(2027,2026);setLang('en');const t=trT(m,'en');setLang('he');return [m,t]});
 ok('ההודעה "שיעורי המס של 2027 עוד לא עודכנו" מתורגמת לאנגלית',/^שיעורי המס של 2027/.test(r[0])&&/Tax rates for 2027.*2026 rates/.test(r[1]||''),JSON.stringify(r));
 r=await p.evaluate(()=>{setLang('en');const t=trT('לפי הקצב הנוכחי המחזור צפוי לעבור את התקרה לפני סוף שנת המס.','en');setLang('he');return t});
 ok('ההודעה "צפוי לעבור את התקרה" מתורגמת לאנגלית',/expected to pass the ceiling/.test(r||''),r);
 await p.close();

 // day 20 of the year: still no forecast
 p=await at('2027-01-20');r=await setup(p,[['2027-01-05',800],['2027-01-12',800]]);
 ok('20 בינואר: עדיין אין תחזית',r.proj===null&&r.ban==='',JSON.stringify(r));await p.close();

 // after a month there is a forecast again, and a real high pace still warns
 p=await at('2027-03-01');r=await setup(p,Array.from({length:40},(_,i)=>[ '2027-0'+(1+Math.floor(i/20))+'-'+String(1+i%20).padStart(2,'0'),600]));
 ok('1 במרץ, קצב גבוה: התחזית מוצגת וההתראה מופיעה',r.proj>122833&&/צפוי לעבור את התקרה/.test(r.ban)&&/תחזית לסוף שנת המס/.test(r.card),JSON.stringify({proj:r.proj,ban:r.ban}));
 await p.close();
 p=await at('2027-03-01');r=await setup(p,[['2027-01-10',600],['2027-02-10',600]]);
 ok('1 במרץ, קצב נמוך: תחזית בלי התראה',r.proj>0&&r.proj<122833&&r.ban===''&&/תחזית לסוף שנת המס/.test(r.card),JSON.stringify({proj:r.proj,ban:r.ban}));
 await p.close();

 // security headers: netlify.toml (read by Netlify) must allow the same as site/_headers
 const csp=f=>{const s=fs.readFileSync(path.join(__dirname,'..',f),'utf8');const m=s.match(/Content-Security-Policy(?: = "|: )([^"\n]*)/);return m&&m[1].trim()};
 const h=csp('src/pwa/_headers');
 ok('netlify.toml: אותה מדיניות אבטחה כמו _headers (כולל Cloudflare Turnstile)',h&&/challenges\.cloudflare\.com/.test(h)&&csp('netlify.toml')===h&&csp('src/pwa/netlify.toml')===h,JSON.stringify([h,csp('netlify.toml')]));
 if(fs.existsSync(path.join(__dirname,'..','site','_headers')))ok('site/_headers זהה למקור',csp('site/_headers')===h);

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
