/* Raise rates for all clients at once (rateBump / rateApply / rtSheet in src/js/67zzc-rates.js, button #rtBtn in the settings).
   Only client rates (c.rate, c.hrate) and the defaults (S.rate, S.hrate) change; work days, quotes and projects do not. */
const {chromium}=require('./pw'),path=require('path'),fs=require('fs'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const at=async w=>{const p=await (await b.newContext({viewport:{width:w||390,height:800}})).newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()}});return p};
 let p=await at(390),r;

 // ===== 1. the math =====
 r=await p.evaluate(()=>[rateBump(600,'pct',5,1),rateBump(80,'pct',5,1),rateBump(80,'pct',5,10),rateBump(600,'fix',50,1),rateBump(333,'pct',10,1),rateBump(333,'pct',10,10),
   rateBump(0,'pct',5,1),rateBump(undefined,'fix',50,10),rateBump(630,'pct',5,10),rateBump(85,'fix',50,10),rateBump(100,'pct',100,1)]);
 ok('חישוב: 5% על 600 = 630, על 80 = 84; +50 ₪ על 600 = 650',r[0]===630&&r[1]===84&&r[3]===650,JSON.stringify(r));
 ok('עיגול כלפי מעלה: לשקל (333+10% = 367), ל-10 ₪ (80+5% = 90, 333+10% = 370, 630+5% = 670, 85+50 = 140)',r[4]===367&&r[2]===90&&r[5]===370&&r[8]===670&&r[9]===140,JSON.stringify(r));
 ok('תעריף 0 או חסר לא משתנה; 100% מכפיל',r[6]===0&&r[7]===0&&r[10]===200,JSON.stringify(r));
 r=await p.evaluate(()=>[rateErr('pct','5'),rateErr('pct','0'),rateErr('pct','101'),rateErr('pct',''),rateErr('pct','abc'),rateErr('fix','50'),rateErr('fix','0'),rateErr('fix','-5'),rateErr('fix','100001'),rateErr('fix','100000')]);
 ok('בדיקת קלט: אחוז 1–100, סכום 1–100,000',r[0]===''&&r[1]==='הזן אחוז בין 1 ל-100'&&r[2]&&r[3]&&r[4]&&r[5]===''&&r[6]==='הזן סכום חיובי'&&r[7]==='הזן סכום חיובי'&&r[8]&&r[9]==='',JSON.stringify(r));

 // ===== 2. the sheet and saving =====
 const setup=()=>p.evaluate(()=>{S.rate=550;S.hrate=70;S.clients=[{id:1,name:'נוח',rate:600,hrate:80},{id:2,name:'בארכיון',rate:500,arch:true},{id:3,name:'בלי תעריף'},
     {id:4,name:'שעתי',hrate:100},{id:5,name:'איש מקצוע',kind:'pro',rate:900},{id:6,name:'דנה',rate:700}];
   S.entries=[{id:11,cid:1,date:'2026-11-01',days:1,rate:600,amount:600,paid:0}];S.pays=[];S.projects=[{id:21,cid:1,name:'שיפוץ',rate:800,hrate:90}];
   S.qts=[{id:31,n:1,cid:1,d:'2026-11-01',t:'',it:[{d:'',q:1,u:'day',p:600}],v:'',note:'',st:'open'}];save();derive();tab='set';CID=null;render()});
 await setup();
 r=await p.evaluate(()=>{const b=$('rtBtn');$('rtBtn').click();const ks=[].map.call(document.querySelectorAll('#rtL input[type=checkbox]'),i=>i.dataset.k);
   return [!!b&&!b.hidden,b.textContent,$('sheet').hidden,ks,$('rtV').value,$('rtPct').className,$('rtL').textContent,$('rtGo').textContent,$('rtGo').disabled,$('sheetBody').textContent]});
 ok('כפתור "העלאת תעריף לכל הלקוחות" בהגדרות פותח את החלון',r[0]&&/העלאת תעריף לכל הלקוחות/.test(r[1])&&!r[2],JSON.stringify(r.slice(0,3)));
 ok('ברירת מחדל: באחוזים, 5%',r[4]==='5'&&r[5]==='on',JSON.stringify(r.slice(4,6)));
 ok('ברשימה: ברירת המחדל ואז רק לקוחות פעילים עם תעריף משלהם (בלי ארכיון, בלי תעריף, בלי אנשי מקצוע)',JSON.stringify(r[3])==='["def","1","4","6"]',JSON.stringify(r[3]));
 ok('תצוגה מקדימה: "יומי 600 ₪ ← 630 ₪ · שעתי 80 ₪ ← 84 ₪", ולקוח שעתי בלבד בלי שורת יומי',/יומי 600.{0,4}← 630.{0,4}· שעתי 80.{0,4}← 84/.test(r[6])&&/שעתי 100.{0,4}← 105/.test(r[6])&&!/יומי[^·]*100/.test(r[6].split('שעתי 100')[0].slice(-25)),r[6]);
 ok('הכפתור: "עדכון התעריף ל-3 לקוחות ולברירת המחדל"; ההערה על ימי עבודה, הצעות מחיר ופרויקטים מופיעה',r[7]==='עדכון התעריף ל-3 לקוחות ולברירת המחדל'&&!r[8]&&/ימי עבודה שכבר נרשמו והצעות מחיר לא משתנים\. תעריפי פרויקטים לא משתנים\./.test(r[9]),r[7]);
 r=await p.evaluate(()=>{const ck=k=>document.querySelector('#rtL input[data-k="'+k+'"]');ck(6).checked=false;ck(6).onchange();const t=$('rtGo').textContent;
   const before=JSON.parse(JSON.stringify({c:S.clients,sv:S.sv}));window.BEF=before;$('rtGo').click();
   const c=id=>S.clients.find(x=>x.id===id);
   return {t:t,closed:$('sheet').hidden,c1:[c(1).rate,c(1).hrate],c2:c(2).rate,c3:[c(3).rate,c(3).hrate],c4:[c(4).rate,c(4).hrate],c5:c(5).rate,c6:c(6).rate,def:[S.rate,S.hrate],
     e:[S.entries[0].rate,S.entries[0].amount],pr:[S.projects[0].rate,S.projects[0].hrate],q:S.qts[0].it[0].p,
     ver:[before.c[0].ver,c(1).ver,before.c[5].ver,c(6).ver,before.c[3].ver,c(4).ver],up:c(1).up>=before.c[0].up,sv:[before.sv&&before.sv.ver,S.sv&&S.sv.ver],
     inp:[$('srate').value,$('shr').value],toast:$('rtToast')&&$('rtToastM').textContent,undo:!!$('rtUndoB')}});
 ok('לפני שמירה, אחרי ביטול סימון לקוח: "עדכון התעריף ל-2 לקוחות ולברירת המחדל"',r.t==='עדכון התעריף ל-2 לקוחות ולברירת המחדל',r.t);
 ok('שמירה: הלקוחות המסומנים עודכנו (630/84, שעתי 105), ברירת המחדל 578/74 (גם בשדות ההגדרות)',r.closed&&r.c1[0]===630&&r.c1[1]===84&&r.c4[1]===105&&r.c4[0]===undefined&&r.def[0]===578&&r.def[1]===74&&r.inp[0]==='578'&&r.inp[1]==='74',JSON.stringify(r));
 ok('לא השתנו: לקוח שלא סומן, בארכיון, בלי תעריף, איש מקצוע',r.c6===700&&r.c2===500&&r.c3[0]===undefined&&r.c3[1]===undefined&&r.c5===900,JSON.stringify(r));
 ok('לא השתנו: ימי עבודה שנרשמו, פרויקטים והצעות מחיר',r.e[0]===600&&r.e[1]===600&&r.pr[0]===800&&r.pr[1]===90&&r.q===600,JSON.stringify(r));
 ok('סימון לסנכרון כמו בעריכת לקוח: הגרסה של הלקוחות שעודכנו עלתה, של מי שלא עודכן לא; ההגדרות קיבלו גרסה חדשה',r.ver[1]===r.ver[0]+1&&r.ver[3]===r.ver[2]&&r.ver[5]===r.ver[4]+1&&r.up&&r.sv[1]>(r.sv[0]||0),JSON.stringify([r.ver,r.sv]));
 ok('הודעה "התעריף עודכן ל-2 לקוחות ולברירת המחדל" עם כפתור ביטול',/התעריף עודכן ל-2 לקוחות ולברירת המחדל/.test(r.toast||'')&&r.undo,r.toast);
 r=await p.evaluate(()=>{const v1=S.clients.find(x=>x.id===1).ver;$('rtUndoB').click();const c=id=>S.clients.find(x=>x.id===id);
   return {c1:[c(1).rate,c(1).hrate],c4:[c(4).rate,c(4).hrate],c6:c(6).rate,def:[S.rate,S.hrate],inp:$('srate').value,gone:!$('rtToast'),ver:[v1,c(1).ver],e:S.entries[0].rate}});
 ok('ביטול: כל התעריפים חזרו (600/80, שעתי 100, 700, ברירת מחדל 550/70), ההודעה נעלמה, והשחזור נשמר לסנכרון',r.c1[0]===600&&r.c1[1]===80&&r.c4[1]===100&&r.c4[0]===undefined&&r.c6===700&&r.def[0]===550&&r.def[1]===70&&r.inp==='550'&&r.gone&&r.ver[1]===r.ver[0]+1&&r.e===600,JSON.stringify(r).slice(0,400));

 // ===== 3. validation and options =====
 r=await p.evaluate(()=>{rtSheet();const v=$('rtV'),g=$('rtGo'),e=$('rtE'),o=[];const set=x=>{v.value=x;v.oninput()};
   set('0');o.push([g.disabled,e.hidden,e.textContent,v.getAttribute('aria-invalid')]);set('150');o.push([g.disabled,e.textContent]);set('10');o.push([g.disabled,e.hidden,$('rtL').textContent.indexOf('660')>=0]);
   $('rtR10').click();o.push([$('rtR10').className,$('rtL').textContent.indexOf('660')>=0&&$('rtL').textContent.indexOf('90 ₪')>=0]);
   $('rtFix').click();o.push([$('rtV').value,$('rtFix').className,/כמה/.test(document.querySelector('label[for=rtV]').textContent)]);
   const v2=$('rtV');v2.value='-5';v2.oninput();o.push([$('rtGo').disabled,$('rtE').textContent]);v2.value='50';v2.oninput();o.push([$('rtGo').disabled,/600.{0,4}← 650/.test($('rtL').textContent)]);
   [].forEach.call(document.querySelectorAll('#rtL input[type=checkbox]'),i=>{i.checked=false;i.onchange()});o.push([$('rtGo').disabled,$('rtGo').textContent]);
   const b4=JSON.stringify(S.clients.map(c=>[c.rate,c.hrate]));$('rtGo').click();o.push(JSON.stringify(S.clients.map(c=>[c.rate,c.hrate]))===b4);closeS();return o});
 ok('קלט לא תקין (0, 150%): הודעה "הזן אחוז בין 1 ל-100" והכפתור כבוי',r[0][0]&&!r[0][1]&&r[0][2]==='הזן אחוז בין 1 ל-100'&&r[0][3]==='true'&&r[1][0],JSON.stringify(r.slice(0,2)));
 ok('תצוגה מתעדכנת מיד: 10% → 660, עיגול ל-10 ₪ → שעתי 90',!r[2][0]&&r[2][1]&&r[2][2]&&r[3][0]==='on'&&r[3][1],JSON.stringify(r.slice(2,4)));
 ok('סכום קבוע: ברירת מחדל 50, סכום שלילי → "הזן סכום חיובי", 50 → 600 ← 650',r[4][0]==='50'&&r[4][1]==='on'&&r[5][0]&&r[5][1]==='הזן סכום חיובי'&&!r[6][0]&&r[6][1],JSON.stringify(r.slice(4,7)));
 ok('בלי אף שורה מסומנת: הכפתור כבוי ולא משנה כלום',r[7][0]&&/לפחות/.test(r[7][1])&&r[8],JSON.stringify(r.slice(7)));
 r=await p.evaluate(()=>{S.clients=[{id:1,name:'א'},{id:2,name:'ב',rate:400,arch:true}];save();rtSheet();
   const a=[document.querySelectorAll('#rtL input[type=checkbox]').length,!!$('rtNone')&&$('rtNone').textContent,$('rtGo').textContent];$('rtGo').click();const res=[S.rate,S.clients[1].rate,$('rtToastM')&&$('rtToastM').textContent];$('rtUndoB').click();return a.concat(res,[S.rate])});
 ok('אין לקוחות עם תעריף משלהם: הודעה מתאימה, רק שורת ברירת המחדל, "עדכון תעריף ברירת המחדל"',r[0]===1&&r[1]==='לאף לקוח אין תעריף משלו – הלקוחות משתמשים בתעריף ברירת המחדל'&&r[2]==='עדכון תעריף ברירת המחדל'&&r[3]===578&&r[4]===400&&/ברירת המחדל עודכן/.test(r[5]||'')&&r[6]===550,JSON.stringify(r));
 r=await p.evaluate(()=>{RO=true;render();const h=$('rtBtn').hidden;rtSheet();const t=$('sheetBody').textContent,noForm=!$('rtV');closeS();RO=false;render();return [h,noForm,/צפייה בלבד/.test(t),$('rtBtn').hidden]});
 ok('במצב צפייה בלבד: הכפתור מוסתר והחלון לא נפתח',r[0]&&r[1]&&r[2]&&!r[3],JSON.stringify(r));
 // QA follow-up: fixed amount is per day (hourly untouched); undo keeps an edit made after the raise
 r=await p.evaluate(()=>{S.rate=550;S.hrate=70;S.clients=[{id:1,name:'א',rate:600,hrate:80},{id:2,name:'ב',rate:700},{id:3,name:'ג',hrate:100}];save();
   rtSheet();$('rtFix').click();const v=$('rtV');v.value='50';v.oninput();const txt=$('rtL').textContent;$('rtGo').click();const c=id=>S.clients.find(x=>x.id===id);
   const after=[c(1).rate,c(1).hrate,c(3).hrate,S.rate,S.hrate];c(2).rate=1000;S.rate=999;save();$('rtUndoB').click();
   return {txt:/שעתי 80 ₪ \(ללא שינוי\)/.test(txt),after:after,undo:[c(1).rate,c(1).hrate,c(2).rate,S.rate,S.hrate,c(3).hrate,'rate' in c(3)]}});
 ok('סכום קבוע: רק התעריף היומי עולה, השעתי לא משתנה (וכתוב "ללא שינוי")',r.txt&&JSON.stringify(r.after)==='[650,80,100,600,70]',JSON.stringify(r));
 ok('ביטול לא מוחק שינוי שנעשה אחרי ההעלאה (1000 ו-999 נשארים), ולא מוסיף תעריף יומי ללקוח שעתי',JSON.stringify(r.undo)==='[600,80,1000,999,70,100,false]',JSON.stringify(r.undo));
 await p.close();

 // ===== 4. 360px, RTL =====
 p=await at(360);await setup();
 r=await p.evaluate(()=>{const bt=$('rtBtn').getBoundingClientRect().height;rtSheet();const sb=$('sheetBody'),de=document.documentElement;
   const hs=['rtPct','rtFix','rtR1','rtR10','rtGo'].map(id=>$(id).getBoundingClientRect().height).concat([sb.querySelector('button.ghost:last-child').getBoundingClientRect().height],
     [].map.call(document.querySelectorAll('#rtL label'),l=>l.getBoundingClientRect().height));
   const g=$('rtGo');return {dir:getComputedStyle(sb).direction,sw:[sb.scrollWidth,sb.clientWidth,de.scrollWidth,de.clientWidth],hs:hs,bt:bt,clip:g.scrollHeight-g.clientHeight}});
 ok('360px: טקסט הכפתור הראשי לא נחתך גם כשהרשימה ארוכה',r.clip<=1,JSON.stringify(r.clip));
 ok('360px: החלון מימין לשמאל ובלי גלילה הצידה',r.dir==='rtl'&&r.sw[0]<=r.sw[1]&&r.sw[2]<=r.sw[3],JSON.stringify(r));
 ok('360px: כל הכפתורים והשורות בגובה 44px לפחות',r.hs.every(h=>h>=44)&&r.bt>=44,JSON.stringify(r.hs.concat(r.bt)));
 const shots=path.join(__dirname,'..','dist','shots');fs.mkdirSync(shots,{recursive:true});
 await p.screenshot({path:path.join(shots,'v53-rates-360.png')});
 r=await p.evaluate(()=>{$('rtGo').click();const t=$('rtToast'),de=document.documentElement;return [t.getBoundingClientRect().width<=de.clientWidth,$('rtUndoB').getBoundingClientRect().height,de.scrollWidth<=de.clientWidth]});
 await p.screenshot({path:path.join(shots,'v53-rates-toast-360.png')});
 ok('360px: הודעת העדכון וכפתור הביטול נכנסים במסך (ביטול 44px לפחות)',r[0]&&r[1]>=44&&r[2],JSON.stringify(r));
 await p.close();

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
