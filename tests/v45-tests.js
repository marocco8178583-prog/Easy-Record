/* beta.45: monthly statement for a client, receipt details for a payment (copy to Sumit), spring reminder for last year's annual
   report (src/js/67z-docs.js; hooks in 70-ui.js rDet/render, 50-payments.js payBlock, index.template.html #arb). */
const {chromium}=require('playwright'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);
 const ctx=await b.newContext({viewport:{width:360,height:780},permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();S.clients=[{id:11,name:'יוסי כהן',phone:'+972501234567',email:'yossi@example.com'},{id:12,name:'בלי טלפון'}];
   S.entries=[{id:101,cid:11,date:'2026-09-28',days:1,rate:600,amount:600},{id:102,cid:11,date:'2026-10-05',days:1,rate:600,amount:600},{id:103,cid:11,date:'2026-10-12',days:2,rate:600,amount:1200},
     {id:104,cid:11,date:'2026-10-20',days:1,rate:0,amount:350,t1:'08:00',t2:'15:00'},{id:105,cid:12,date:'2026-10-01',days:1,rate:500,amount:500}];
   S.pays=[];S.expenses=[];save();derive();const pp=addPay(11,[{eid:102,amt:600},{eid:103,amt:400}],'2026-10-25','ביט','');save();render();window.PID=pp.id});

 // ===== 1. monthly statement =====
 await p.evaluate(()=>{tab='cli';CID=11;render()});
 ok('בכרטיס הלקוח יש כפתור "פירוט חודשי"',await p.evaluate(()=>[...document.querySelectorAll('#cliList button')].some(b=>/פירוט חודשי/.test(b.textContent))));
 await p.evaluate(()=>stmtSheet(11));
 let r=await p.evaluate(()=>({t:$('stT').textContent,opts:[...$('stM').options].map(o=>o.value),wa:$('stWa')&&$('stWa').href}));
 ok('ברירת המחדל: החודש האחרון, ורשימת החודשים שבהם עבד',JSON.stringify(r.opts)==='["2026-10","2026-09"]'&&/לחודש 10\/2026/.test(r.t),JSON.stringify(r.opts));
 ok('בפירוט: כל יום עם הסכום, מה שולם ומה נשאר, ויום שעתי עם שעות',/05\/10\/2026 · יום אחד · 600\D{0,3} · שולם/.test(r.t)&&/12\/10\/2026 · 2 ימים · 1,200\D{0,3} · שולם 400\D{0,3}, נשאר 800/.test(r.t)&&/20\/10\/2026 · 7:00 שעות · 350/.test(r.t),r.t);
 ok('סיכום: סה״כ 2,150, שולם 1,000, נשאר 1,150, ויתרה מספטמבר 600 (סה״כ פתוח 1,750)',/סה״כ לחודש: 2,150/.test(r.t)&&/שולם: 1,000/.test(r.t)&&/נשאר לתשלום לחודש הזה: 1,150/.test(r.t)&&/מחודשים קודמים: 600/.test(r.t)&&/סה״כ פתוח: 1,750/.test(r.t),r.t);
 ok('כפתור וואטסאפ למספר של הלקוח עם הפירוט',r.wa&&r.wa.startsWith('https://wa.me/972501234567?text=')&&decodeURIComponent(r.wa).includes('פירוט העבודה לחודש 10/2026'),r.wa);
 await p.selectOption('#stM','2026-09');
 r=await p.evaluate(()=>$('stT').textContent);
 ok('בחירת חודש אחר מחליפה את הפירוט (ספטמבר, בלי יתרה קודמת)',/לחודש 09\/2026/.test(r)&&/28\/09\/2026/.test(r)&&!/מחודשים קודמים/.test(r),r);
 await p.evaluate(()=>stmtSheet(12));
 ok('לקוח בלי טלפון: אין וואטסאפ, אפשר להעתיק',await p.evaluate(()=>!$('stWa')&&/אפשר להעתיק/.test($('sheetBody').textContent)&&CV.includes('בלי טלפון')));
 await p.evaluate(()=>closeS());

 // ===== 2. receipt details =====
 await p.evaluate(()=>{tab='cli';CID=11;render()});
 ok('ליד כל תשלום בכרטיס הלקוח יש כפתור "לקבלה"',await p.evaluate(()=>[...document.querySelectorAll('#cliList button')].some(b=>/לקבלה/.test(b.textContent))));
 await p.evaluate(()=>rcpSheet(PID));
 r=await p.evaluate(()=>({f:RCPF,rows:document.querySelectorAll('.rcpF').length,all:CV,done:$('rcpDone').textContent}));
 ok('פרטים לקבלה: שם, טלפון, אימייל, סכום, תאריך, אמצעי תשלום ותיאור עם תאריכי העבודה',JSON.stringify(r.f)===JSON.stringify([['שם הלקוח','יוסי כהן'],['טלפון','+972501234567'],['אימייל','yossi@example.com'],['סכום','1000'],['תאריך התשלום','25/10/2026'],['אמצעי תשלום','ביט'],['תיאור','עבודה בתאריכים 05/10/2026, 12/10/2026']])&&r.rows===7,JSON.stringify(r));
 const clip=await p.evaluate(async()=>{const b=[...document.querySelectorAll('.rcpF button')][3];rcpCp(3,b);await new Promise(r=>setTimeout(r,200));return [await navigator.clipboard.readText(),b.textContent]});
 ok('"העתקה" ליד הסכום מעתיקה רק את המספר (1000)',clip[0]==='1000'&&clip[1]==='הועתק',JSON.stringify(clip));
 ok('"העתקת הכל" כוללת את כל השדות',/שם הלקוח: יוסי כהן/.test(r.all)&&/סכום: 1000/.test(r.all)&&/תיאור: עבודה/.test(r.all),r.all);
 await p.evaluate(()=>rcpDone(PID));
 r=await p.evaluate(()=>({rc:S.entries.filter(e=>e.receipt).map(e=>e.id),btn:$('rcpDone').textContent}));
 ok('"סימון: הופקה קבלה" מסמן את ימי העבודה של התשלום',JSON.stringify(r.rc)==='[102,103]'&&/✓/.test(r.btn),JSON.stringify(r));
 await p.evaluate(()=>closeS());

 // ===== 3. annual report reminder =====
 r=await p.evaluate(()=>[arYear(new Date(2027,0,20)),arYear(new Date(2027,1,1)),arYear(new Date(2027,4,31)),arYear(new Date(2027,6,1)),arYear(new Date(2026,2,1))]);
 ok('התזכורת מופיעה מפברואר עד יוני, רק כשיש נתונים לשנה שעברה',JSON.stringify(r)==='[0,2026,2026,0,0]',JSON.stringify(r));
 await p.clock.install({time:new Date(2027,2,10,10,0)});
 await p.reload();await p.waitForTimeout(700);
 r=await p.evaluate(()=>{try{localStorage.removeItem('er-ar-done')}catch(e){}tab='pay';render();const b=$('arb');return {vis:!b.hidden,t:b.textContent}});
 ok('במרץ 2027: פס "הדוח השנתי לשנת 2026"',r.vis&&/הדוח השנתי לשנת 2026/.test(r.t),JSON.stringify(r));
 await p.evaluate(()=>arGo());
 r=await p.evaluate(()=>({tab,y:$('accY').value}));
 ok('"הורדת הקובץ" פותחת את הייצוא לרואה החשבון עם שנת 2026',r.tab==='dash'&&r.y==='2026',JSON.stringify(r));
 await p.evaluate(()=>{arDone();tab='pay';render()});
 ok('"כבר טיפלתי" מסתיר את הפס',await p.evaluate(()=>$('arb').hidden));

 const sw=await p.evaluate(()=>{tab='cli';CID=11;render();return document.documentElement.scrollWidth<=innerWidth});
 ok('אין גלילה הצידה ב-360px (כרטיס לקוח)',sw);
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
