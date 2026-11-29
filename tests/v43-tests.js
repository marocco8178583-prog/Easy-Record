/* beta.43: payments of income tax / National Insurance / VAT in a bank file are not expenses (no category, marked, not picked by
   "select all"); "מגה ספורט" is not food — the category part came in beta.42 (src/js/53x-cats.js xcTax/XCTAX, src/js/67-plus.js impRows/impAll). */
const {chromium}=require('playwright'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);
 const ctx=await b.newContext({viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();S.expenses=[];S.vatOn=false;save();tab='pay';PSUB='exp';render()});

 // ===== 1. tax payments are recognised, and get no category =====
 let r=await p.evaluate(()=>['ביטוח לאומי','המוסד לביטוח לאומי 123','בטוח לאומי-מקדמות','ב.לאומי','מס הכנסה ניכויים','מ.הכנסה מקדמות','מע"מ','מע״מ דו חודשי','מס ערך מוסף','רשות המסים']
   .map(n=>[n,xcTax(n),catGuess(n)]).filter(x=>!x[1]||x[2]!==''));
 ok('תשלומים לביטוח לאומי, מס הכנסה ומע״מ מזוהים כתשלום מס, בלי קטגוריה (10 כתיבים)',!r.length,JSON.stringify(r));
 r=await p.evaluate(()=>['הראל חברה לביטוח','ביטוח ישיר','מגדל','שופרסל','פז יקנעם','מעמד','מסעדה','לאומי קארד','בנק לאומי'].map(n=>[n,xcTax(n)]).filter(x=>x[1]));
 ok('ביטוח רגיל, בנק לאומי וחנויות לא נחשבים תשלום מס',!r.length,JSON.stringify(r));
 r=await p.evaluate(()=>[['הראל חברה לביטוח','ביטוח'],['מגה ספורט',''],['מגה בעיר','אוכל'],['מגה','אוכל'],['שופרסל דיל','אוכל']].map(x=>[x[0],x[1],catGuess(x[0])]).filter(x=>x[1]!==x[2]));
 ok('"מגה ספורט" לא מזוהה כאוכל; "מגה" ו"מגה בעיר" כן; ביטוח רגיל עדיין "ביטוח"',!r.length,JSON.stringify(r));

 // ===== 2. import =====
 await p.evaluate(async()=>{S.expenses=[{id:1,date:'2026-01-05',amount:500,cat:'ביטוח',note:'ביטוח לאומי',cid:0}];save();
   const c='תאריך,שם בית העסק,סכום חיוב\n01/10/2026,סונול 5,200\n02/10/2026,ביטוח לאומי,1250\n03/10/2026,מס הכנסה מקדמות,900\n04/10/2026,"מע""מ",1700\n05/10/2026,הראל חברה לביטוח,150\n';
   await impFile(new File([c],'bank.csv'))});
 r=await p.evaluate(()=>IMP.l.map(x=>[x.n,x.tx,x.c]));
 ok('ייבוא: שורות ביטוח לאומי, מס הכנסה ומע״מ מסומנות כתשלום מס ובלי קטגוריה (גם כשבעבר נרשמו כ"ביטוח")',
   JSON.stringify(r.map(x=>[x[1],x[2]]))==='[[false,"דלק ונסיעות"],[true,""],[true,""],[true,""],[false,"ביטוח"]]',JSON.stringify(r));
 r=await p.evaluate(()=>[...document.querySelectorAll('#imL .imRow')].map(l=>/לא הוצאה/.test(l.textContent)));
 ok('ברשימה כתוב ליד תשלומי המס "לא הוצאה"',JSON.stringify(r)==='[false,true,true,true,false]',JSON.stringify(r));
 await p.evaluate(()=>impAll(1));
 r=await p.evaluate(()=>impSel().map(x=>x.n));
 ok('"בחירת הכל" לא בוחר את תשלומי המס',JSON.stringify(r)==='["סונול 5","הראל חברה לביטוח"]',JSON.stringify(r));
 await p.evaluate(()=>impSave());
 r=await p.evaluate(()=>S.expenses.filter(x=>x.date>='2026-10-01').map(x=>x.cat+'|'+x.amount));
 ok('אחרי השמירה נוספו רק שתי ההוצאות האמיתיות',JSON.stringify(r)==='["דלק ונסיעות|200","ביטוח|150"]',JSON.stringify(r));
 // the user can still pick a tax line by hand
 await p.evaluate(async()=>{await impFile(new File(['תאריך,תיאור,סכום\n10/10/2026,ביטוח לאומי,1250\n11/10/2026,קפה,20\n'],'b.csv'))});
 await p.evaluate(()=>{document.querySelector('#imL input[data-i="0"]').checked=true;impCnt()});
 ok('אפשר עדיין לסמן שורה כזאת ידנית',await p.evaluate(()=>impSel().length===1&&impSel()[0].tx===true));
 await p.evaluate(()=>closeS());

 const sw=await p.evaluate(()=>{tab='pay';PSUB='exp';render();return document.documentElement.scrollWidth<=innerWidth});
 ok('אין גלילה הצידה ב-360px',sw);
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
