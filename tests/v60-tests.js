/* beta.60:
   #32 deleting a work day that is part of a payment with withholding (p.wh) shrank the payment but not the withholding, so
       "received" (amount - wh) went too low or negative and the tax-card advance stayed too high. Now wh shrinks in the same proportion.
   #34 the one-tap "paid" ignored the client's saved withholding rate (c.whR) and recorded the full amount as received. Now, for such
       a client, it opens the payment form with the full balance and the withholding ticked.
   #9  accessibility: notification checkboxes 22px in a 44px row, the client search has a name, the amount field has its label.
   #10 CSP connect-src only Supabase and Cloudflare (same in the 3 header files). */
const {chromium}=require('./pw'),fs=require('fs'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 for(const w of [390,360]){
 const ctx=await b.newContext({viewport:{width:w,height:800}});await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 const y=new Date().getFullYear(),d=y+'-01-05';
 const setup=o=>p.evaluate(([d,o])=>{gLocal();window.info=function(){};window.cf=function(t,fn){fn()};S.vatOn=false;
   S.clients=[{id:1,name:'א',whR:o.whR},{id:2,name:'ב'}];
   S.entries=[{id:11,cid:1,date:d,days:1,rate:1000,amount:1000},{id:12,cid:1,date:d,days:2,rate:1000,amount:2000},{id:21,cid:2,date:d,days:1,rate:800,amount:800}];
   S.pays=o.pays||[];save();render()},[d,o]);

 // #32: payment of 3,000 with 600 withheld over days 11 (1,000) and 12 (2,000); delete day 11
 await setup({pays:[{id:91,cid:1,date:d,amount:3000,wh:600,method:'העברה',alloc:[{eid:11,amt:1000},{eid:12,amt:2000}]}]});
 let r=await p.evaluate(y=>{const before=whY(y);act(11,'del','');const pp=S.pays.find(x=>x.id===91);
   return {before,amt:pp&&pp.amount,wh:pp&&pp.wh,after:whY(y),txt:pp?whTxt(pp):''}},y);
 ok(`(${w}) #32 מחיקת יום: התשלום 2,000 והניכוי יורד באותו יחס ל-400`,r.amt===2000&&r.wh===400,JSON.stringify(r));
 ok(`(${w}) #32 המקדמה בכרטיס המס יורדת מ-600 ל-400`,r.before===600&&r.after===400,JSON.stringify(r));
 ok(`(${w}) #32 "התקבל" = 1,600`,/התקבל ₪?\s?1,600|התקבל 1,600|1,600/.test(r.txt),r.txt);
 // deleting the last day removes the payment (and its withholding) as before
 r=await p.evaluate(y=>{act(12,'del','');return {n:S.pays.filter(x=>x.id===91).length,wh:whY(y)}},y);
 ok(`(${w}) #32 מחיקת היום האחרון מוחקת את התשלום ואת הניכוי`,r.n===0&&r.wh===0,JSON.stringify(r));
 // payment without withholding: unchanged behaviour, no wh field appears
 await setup({pays:[{id:92,cid:1,date:d,amount:3000,alloc:[{eid:11,amt:1000},{eid:12,amt:2000}]}]});
 r=await p.evaluate(()=>{act(11,'del','');const pp=S.pays.find(x=>x.id===92);return {amt:pp.amount,has:'wh' in pp}});
 ok(`(${w}) #32 תשלום בלי ניכוי: רק הסכום יורד, אין שדה ניכוי`,r.amt===2000&&!r.has,JSON.stringify(r));
 // uneven split with cents stays within the payment
 await setup({pays:[{id:93,cid:1,date:d,amount:3000,wh:100.01,alloc:[{eid:11,amt:1000},{eid:12,amt:2000}]}]});
 r=await p.evaluate(()=>{act(12,'del','');const pp=S.pays.find(x=>x.id===93);return {amt:pp.amount,wh:pp.wh}});
 ok(`(${w}) #32 עיגול לאגורות: 100.01 × 1/3 = 33.34`,r.amt===1000&&r.wh===33.34,JSON.stringify(r));

 // #34: client 1 has a saved rate of 20% -> "paid" opens the form, does not save yet
 await setup({whR:20});
 r=await p.evaluate(()=>{act(11,'paid','');return {n:S.pays.length,open:!$('sheet').hidden,title:$('sheetBody').querySelector('b').textContent,
   amt:$('pa').value,on:$('ppWo').checked,box:!$('ppWb').hidden,rate:$('ppWr').value,wa:$('ppWa').value}});
 ok(`(${w}) #34 "שולם" ללקוח עם שיעור ניכוי פותח טופס ולא שומר מיד`,r.n===0&&r.open&&r.title==='תשלום מלא',JSON.stringify(r));
 ok(`(${w}) #34 בטופס: היתרה המלאה, הניכוי מסומן, 20% = 200`,r.amt==='1000'&&r.on&&r.box&&r.rate==='20'&&r.wa==='200',JSON.stringify(r));
 r=await p.evaluate(()=>{doPart(11);const pp=S.pays[0];return {n:S.pays.length,amt:pp&&pp.amount,wh:pp&&pp.wh,bl:ent(11).bl,closed:$('sheet').hidden}});
 ok(`(${w}) #34 שמירה: תשלום 1,000 עם ניכוי 200, היום נסגר`,r.n===1&&r.amt===1000&&r.wh===200&&r.bl<0.01&&r.closed,JSON.stringify(r));
 // unticking in the form = no withholding
 await setup({whR:20});
 r=await p.evaluate(()=>{act(12,'paid','');$('ppWo').click();doPart(12);const pp=S.pays[0];return {amt:pp&&pp.amount,has:pp&&('wh' in pp)}});
 ok(`(${w}) #34 ביטול הסימון בטופס: תשלום מלא בלי ניכוי`,r.amt===2000&&!r.has,JSON.stringify(r));
 // client without a rate: one tap still saves at once
 r=await p.evaluate(()=>{closeS();const n=S.pays.length;act(21,'paid','');return {added:S.pays.length-n,open:!$('sheet').hidden,wh:'wh' in S.pays[S.pays.length-1]}});
 ok(`(${w}) #34 לקוח בלי שיעור: "שולם" נשמר מיד כמו קודם`,r.added===1&&!r.open&&!r.wh,JSON.stringify(r));
 // the partial-payment button is unchanged
 r=await p.evaluate(()=>{payPart(11);return {title:$('sheetBody').querySelector('b').textContent,amt:$('pa').value,on:$('ppWo').checked}});
 ok(`(${w}) #34 "תשלום חלקי" לא השתנה`,r.title==='תשלום חלקי'&&r.amt===''&&!r.on,JSON.stringify(r));
 await p.evaluate(()=>closeS());

 // #9 accessibility
 r=await p.evaluate(()=>{const cs=$('cs'),am=$('amount'),lab=document.querySelector('label[for="amount"]');
   return {cs:cs&&cs.getAttribute('aria-label'),amt:!!(am&&lab)}});
 ok(`(${w}) #9 לחיפוש לקוח יש שם, ולשדה הסכום יש תווית`,!!r.cs&&r.amt,JSON.stringify(r));
 r=await p.evaluate(()=>{const h=document.createElement('div');h.className='chk';h.innerHTML='<label><input type="checkbox"> בדיקה</label>';document.querySelector('main').appendChild(h);
   const i=h.querySelector('input').getBoundingClientRect(),l=h.querySelector('label').getBoundingClientRect();h.remove();return {iw:i.width,ih:i.height,lh:l.height}});
 ok(`(${w}) #9 תיבת סימון בהגדרות ההתראות 22px בשורה של 44px`,r.iw>=22&&r.ih>=22&&r.lh>=44,JSON.stringify(r));
 await ctx.close();
 }
 // #10 CSP
 const csp=f=>{const s=fs.readFileSync(path.join(__dirname,'..',f),'utf8');const m=s.match(/Content-Security-Policy(?: = "|: )([^"\n]*)/);return m&&m[1].trim()};
 const C=['src/pwa/_headers','src/pwa/netlify.toml','netlify.toml'].map(csp),cs=(C[0].match(/connect-src ([^;]*)/)||[])[1];
 ok('#10 connect-src רק Supabase ו-Cloudflare',cs==="'self' https://bpxghjerbyqxtbszbpqj.supabase.co https://challenges.cloudflare.com",cs);
 ok('#10 המדיניות זהה בשלושת הקבצים',C.every(x=>x===C[0]),C.join(' | '));
 const cfg=fs.readFileSync(path.join(__dirname,'..','src','pwa','config.js'),'utf8'),su=(cfg.match(/supabaseUrl:'([^']*)'/)||[])[1];
 ok('#10 כתובת Supabase ב-config.js מותרת ב-connect-src',su&&cs.split(' ').indexOf(su.replace(/\/$/,''))>=0,su);
 ok('אין שגיאות בדף',!errs.length,errs.join(' | '));
 await b.close();
 let f=0;R0.forEach(([n,c,d])=>{if(!c)f++;console.log((c?'PASS':'FAIL')+' '+n+(c?'':' :: '+String(d).slice(0,400)))});
 console.log(`\n${R0.length-f}/${R0.length} passed`);process.exit(f?1:0)})();
