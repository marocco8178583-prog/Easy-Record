/* Payment confirmation to the client ("קיבלתי, תודה"): payCfTxt / payCfSheet / payCfCp in src/js/67zze-paycf.js and the "💬 אישור" button
   in the client card's payment list (payBlock, src/js/50-payments.js). Decorative emoji (💬) are stripped at build time, so the button
   text is matched without it. Network to the outside is blocked; wa.me links are never followed. */
const {chromium}=require('./pw'),path=require('path'),URL=process.argv[2]&&/\.html$/.test(process.argv[2])?'file://'+path.resolve(process.argv[2]):'file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);
 for(const W of [360,320]){const errs=[];
 const ctx=await b.newContext({viewport:{width:W,height:740},serviceWorkers:'block'});
 await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare|wa\.me|^https?:/,r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.info=function(t){window.LASTINFO=t};
   document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="https://wa.me"]');if(a)e.preventDefault()})});
 const T=' ('+W+')';let r;
 /* client 1: 3 days of 700; pay 21 = days 1+2 with 70 withheld, pay 22 = half of day 3 (balance 350 left).
    client 2 (no phone): one day fully paid, method "כללי". client 3: special characters in the name, payment whose days were deleted. */
 const setup=(o)=>p.evaluate(o=>{closeS();RO=!!o.ro;
   S.clients=[{id:1,name:'משה כהן',phone:'0501234567',rate:700},{id:2,name:'בלי טלפון',phone:''},{id:3,name:'<img src=x onerror="window.__x=1">&"\'',phone:'0527654321'}];
   S.entries=[{id:11,cid:1,date:'2026-12-01',days:1,rate:700,amount:700},{id:12,cid:1,date:'2026-12-02',days:1,rate:700,amount:700},{id:13,cid:1,date:'2026-12-03',days:1,rate:700,amount:700},
     {id:14,cid:2,date:'2026-12-05',days:1,rate:500,amount:500},{id:15,cid:3,date:'2026-12-06',days:1,rate:400,amount:400}];
   S.pays=[{id:21,cid:1,date:'2026-12-10',amount:1400,method:'העברה בנקאית',note:'',alloc:[{eid:11,amt:700},{eid:12,amt:700}],wh:70},
     {id:22,cid:1,date:'2026-12-12',amount:350,method:'ביט',note:'',alloc:[{eid:13,amt:350}]},
     {id:23,cid:2,date:'2026-12-07',amount:500,method:'כללי',note:'',alloc:[{eid:14,amt:500}]},
     {id:24,cid:3,date:'2026-12-08',amount:400,method:'מזומן',note:'',alloc:[{eid:15,amt:400}]},
     {id:25,cid:3,date:'2026-12-09',amount:200,method:'',note:'',alloc:[{eid:999,amt:200}]}];
   save();derive();tab='cli';render();openC(o.cid||1);return true},o||{});
 await setup();
 const N=await p.evaluate(()=>({a:nis(1400),w:nis(70),n:nis(1330),b:nis(350),c:nis(500),d:nis(200)}));

 // ---- message text ----
 let tx=await p.evaluate(()=>payCfTxt(S.pays.find(x=>x.id===21)));
 ok('עם ניכוי: נוסח מלא (סכום, תאריך, אמצעי, תאריכים, ניכוי, התקבל בפועל, יתרה פתוחה)'+T,tx==='שלום משה כהן, קיבלתי ממך '+N.a+' ב-10/12/2026 (העברה בנקאית) עבור עבודה בתאריכים 01/12/2026, 02/12/2026.\nנוכה מס במקור '+N.w+', התקבל בפועל '+N.n+'.\nיתרה פתוחה נכון להיום: '+N.b+'.\nתודה רבה!',JSON.stringify(tx));
 tx=await p.evaluate(()=>payCfTxt(S.pays.find(x=>x.id===22)));
 ok('בלי ניכוי, יום אחד: "בתאריך", בלי שורת ניכוי'+T,tx==='שלום משה כהן, קיבלתי ממך '+N.b+' ב-12/12/2026 (ביט) עבור עבודה בתאריך 03/12/2026.\nיתרה פתוחה נכון להיום: '+N.b+'.\nתודה רבה!',JSON.stringify(tx));
 tx=await p.evaluate(()=>payCfTxt(S.pays.find(x=>x.id===23)));
 ok('יתרה 0: "אין יתרה פתוחה נכון להיום."; אמצעי "כללי" לא מוצג'+T,tx==='שלום בלי טלפון, קיבלתי ממך '+N.c+' ב-07/12/2026 עבור עבודה בתאריך 05/12/2026.\nאין יתרה פתוחה נכון להיום.\nתודה רבה!',JSON.stringify(tx));
 tx=await p.evaluate(()=>payCfTxt(S.pays.find(x=>x.id===25)));
 ok('ימי העבודה נמחקו: "עבור עבודה." בלי תאריכים; בלי אמצעי ריק'+T,/^שלום .+, קיבלתי ממך /.test(tx)&&tx.indexOf(N.d+' ב-09/12/2026 עבור עבודה.\n')>0&&!/בתאריך/.test(tx)&&!/\(\)/.test(tx),JSON.stringify(tx));
 r=await p.evaluate(()=>{const e=S.entries.find(x=>x.id===13);const o=[];o.push(payCfTxt(S.pays.find(x=>x.id===21)));
   S.pays.push({id:26,cid:1,date:'2026-12-13',amount:350,method:'ביט',note:'',alloc:[{eid:13,amt:350}]});derive();o.push(payCfTxt(S.pays.find(x=>x.id===21)));S.pays.pop();derive();return o});
 ok('היתרה "נכון להיום": מתעדכנת אחרי תשלום נוסף'+T,r[0].indexOf('יתרה פתוחה נכון להיום: '+N.b)>0&&r[1].indexOf('אין יתרה פתוחה נכון להיום.')>0,JSON.stringify(r));
 r=await p.evaluate(()=>{const L=LOCALE;LOCALE='ar';const t=payCfTxt(S.pays.find(x=>x.id===21));const back=LOCALE;LOCALE=L;return {t,back}});
 ok('ממשק בערבית: ההודעה עם ספרות רגילות, LOCALE חוזר'+T,!/[\u0660-\u0669]/.test(r.t)&&r.t.indexOf(N.a)>0&&r.back==='ar',JSON.stringify(r));
 r=await p.evaluate(()=>{const t=payCfTxt(S.pays.find(x=>x.id===21));return /[A-Za-z]/.test(t.replace(/\d|[^\u0000-\u007f]/g,''))});
 ok('עברית בלבד: אין אותיות לטיניות בהודעה'+T,!r,String(r));

 // ---- button in the client card ----
 r=await p.evaluate(()=>{const bs=[].filter.call(document.querySelectorAll('#cliList button'),x=>/payCfSheet\(/.test(x.getAttribute('onclick')||''));
   const b=bs.find(x=>/payCfSheet\(21\)/.test(x.getAttribute('onclick')));const rc=b&&b.previousElementSibling;
   return {n:bs.length,txt:b&&b.textContent.trim(),aria:b&&b.getAttribute('aria-label'),h:b&&b.getBoundingClientRect().height,nextToRcp:!!(rc&&/rcpSheet\(21\)/.test(rc.getAttribute('onclick')))}});
 ok('כפתור "אישור" לכל תשלום, ליד "לקבלה"'+T,r.n===2&&/^(💬 )?אישור$/.test(r.txt)&&r.nextToRcp,JSON.stringify(r));
 ok('כפתור: aria-label ברור, גובה ≥44'+T,r.aria==='שליחת אישור תשלום ללקוח'&&r.h>=44,JSON.stringify(r));
 r=await p.evaluate(()=>{const rows=[].map.call(document.querySelectorAll('#cliList .card .top'),x=>x).filter(x=>x.querySelector('[onclick^="payCfSheet"]'));
   const hs=[].concat.apply([],rows.map(x=>[].map.call(x.querySelectorAll('button'),b=>{const q=b.getBoundingClientRect();return [q.height,q.left,q.right]})));
   const sm=rows.map(x=>x.querySelector('small').getBoundingClientRect().width);
   return {hs,sm,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}});
 ok('שורות התשלום: כל הכפתורים ≥44 ובתוך המסך'+T,r.hs.length===6&&r.hs.every(x=>x[0]>=44&&x[1]>=0&&x[2]<=W),JSON.stringify(r.hs));
 ok('שורות התשלום: הטקסט לא נדחס (רוחב ≥150)'+T,r.sm.every(w=>w>=150),JSON.stringify(r.sm));
 ok('אין גלילה אופקית בכרטיס הלקוח'+T,r.sw<=r.cw,JSON.stringify(r));

 // ---- sheet ----
 r=await p.evaluate(()=>{const b=document.querySelector('#cliList [onclick="payCfSheet(21)"]');b.click();const sb=$('sheetBody'),a=$('pcfWa'),t=payCfTxt(S.pays.find(x=>x.id===21));
   return {open:!$('sheet').hidden,title:sb.querySelector('b').textContent,pre:$('pcfTxt').textContent===t,href:a&&a.getAttribute('href'),exp:'https://wa.me/'+waNum('0501234567')+'?text='+encodeURIComponent(t),
     cp:!!$('pcfCp'),close:[].some.call(sb.querySelectorAll('button'),x=>x.textContent==='סגירה'),cv:CV===t,err:$('pcfErr').hidden,hs:[].map.call(sb.querySelectorAll('button,a.btn'),x=>x.getBoundingClientRect().height)}});
 ok('לחיצה על הכפתור פותחת חלונית "אישור תשלום ללקוח" עם ההודעה'+T,r.open&&r.title==='אישור תשלום ללקוח'&&r.pre,JSON.stringify(r));
 ok('קישור wa.me עם הטלפון והטקסט המקודד'+T,r.href===r.exp&&/^https:\/\/wa\.me\/972501234567\?text=/.test(r.href),r.href);
 ok('העתקה + סגירה, CV מוכן, אין הודעת שגיאה, כפתורים ≥44'+T,r.cp&&r.close&&r.cv&&r.err&&r.hs.length===3&&r.hs.every(h=>h>=44),JSON.stringify(r));
 r=await p.evaluate(async()=>{const out={};
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('x'))}});
   $('pcfCp').click();await new Promise(r=>setTimeout(r,30));out.f=$('pcfCp').textContent;out.fe=!$('pcfErr').hidden;out.ft=$('pcfErr').textContent;
   window.__got='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__got=t;return Promise.resolve()}}});
   $('pcfCp').click();await new Promise(r=>setTimeout(r,30));out.s=$('pcfCp').textContent;out.se=$('pcfErr').hidden;out.got=window.__got===CV;
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined});$('pcfCp').click();out.u=$('pcfCp').textContent;out.ue=!$('pcfErr').hidden;return out});
 ok('העתקה נכשלה: "ההעתקה נכשלה" + הסבר להעתקה ידנית'+T,r.f==='ההעתקה נכשלה'&&r.fe&&r.ft==='ההעתקה נכשלה. אפשר לסמן את ההודעה ולהעתיק ידנית.',JSON.stringify(r));
 ok('העתקה הצליחה: "הועתק", ההסבר נעלם, הועתק הטקסט המלא'+T,r.s==='הועתק'&&r.se&&r.got,JSON.stringify(r));
 ok('אין clipboard בכלל: גם "ההעתקה נכשלה"'+T,r.u==='ההעתקה נכשלה'&&r.ue,JSON.stringify(r));
 r=await p.evaluate(()=>{$('pcfWa').click();return !$('sheet').hidden});ok('לחיצה על "שליחה בוואטסאפ" לא שוברת את הדף'+T,r,String(r));

 // no phone
 await setup({cid:2});
 r=await p.evaluate(()=>{document.querySelector('#cliList [onclick="payCfSheet(23)"]').click();const sb=$('sheetBody');return {wa:!!$('pcfWa'),cp:!!$('pcfCp'),np:$('pcfNoPh')&&$('pcfNoPh').textContent}});
 ok('לקוח בלי טלפון: אין קישור וואטסאפ, "אין טלפון ללקוח. אפשר להעתיק את ההודעה.", יש העתקה'+T,!r.wa&&r.cp&&r.np==='אין טלפון ללקוח. אפשר להעתיק את ההודעה.',JSON.stringify(r));

 // special characters in the name
 await setup({cid:3});
 r=await p.evaluate(async()=>{window.__x=0;document.querySelector('#cliList [onclick="payCfSheet(24)"]').click();await new Promise(r=>setTimeout(r,50));const sb=$('sheetBody'),t=payCfTxt(S.pays.find(x=>x.id===24));
   return {img:!!sb.querySelector('img'),x:window.__x,shown:$('pcfTxt').textContent===t,raw:t.indexOf('<img src=x onerror="window.__x=1">&"\'')>0,html:$('pcfTxt').innerHTML.indexOf('&lt;img')>=0,href:$('pcfWa').getAttribute('href'),enc:encodeURIComponent(t)}});
 ok('שם עם תווים מיוחדים: מוצג כטקסט, אין HTML מוזרק'+T,!r.img&&!r.x&&r.shown&&r.raw&&r.html,JSON.stringify(r).slice(0,300));
 /* encodeURIComponent keeps ' as is; harmless inside the double-quoted href (same as remind / qtFollow) */
 ok('שם עם תווים מיוחדים: הקישור מקודד ונשאר בתוך href'+T,r.href.endsWith(r.enc)&&!/[<>" ]/.test(r.href),r.href);
 r=await p.evaluate(()=>{document.querySelector('#cliList [onclick="payCfSheet(25)"]').click();return $('pcfTxt').textContent});
 ok('חלונית לתשלום שימיו נמחקו נפתחת'+T,/עבור עבודה\.\n/.test(r),JSON.stringify(r));

 // missing payment
 r=await p.evaluate(()=>{window.LASTINFO='';payCfSheet(424242);return window.LASTINFO});
 ok('תשלום שלא קיים: "התשלום לא נמצא. ייתכן שנמחק."'+T,r==='התשלום לא נמצא. ייתכן שנמחק.',r);

 // view-only: allowed, nothing saved
 await setup({ro:true});
 r=await p.evaluate(()=>{const before=JSON.stringify([S.pays,S.entries,S.clients]),ls=JSON.stringify(localStorage);const b=document.querySelector('#cliList [onclick="payCfSheet(21)"]');if(b)b.click();
   return {btn:!!b,open:!$('sheet').hidden&&$('sheetBody').querySelector('b').textContent==='אישור תשלום ללקוח',same:JSON.stringify([S.pays,S.entries,S.clients])===before,ls:JSON.stringify(localStorage)===ls}});
 ok('צפייה בלבד: הכפתור קיים והחלונית נפתחת'+T,r.btn&&r.open,JSON.stringify(r));
 ok('פתיחת החלונית לא משנה נתונים ולא שומרת'+T,r.same&&r.ls,JSON.stringify(r));
 await p.evaluate(()=>{RO=false});

 // English UI: sheet title and aria-label translated, message stays Hebrew
 await setup();
 r=await p.evaluate(async()=>{S.lang='en';applyLang('en');payCfSheet(21);await new Promise(r=>setTimeout(r,80));
   const o={title:$('sheetBody').querySelector('b').textContent,msg:$('pcfTxt').textContent,aria:document.querySelector('#cliList [onclick="payCfSheet(21)"]').getAttribute('aria-label')};S.lang='he';applyLang('he');return o});
 ok('אנגלית: כותרת ו-aria-label מתורגמים, ההודעה בעברית'+T,r.title==='Payment confirmation to the client'&&r.aria==='Send a payment confirmation to the client'&&/^שלום משה כהן, קיבלתי ממך/.test(r.msg),JSON.stringify(r));

 await p.close();await ctx.close();
 ok('אין שגיאות JavaScript'+T,!errs.length,errs.join('|'));}
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
