/* beta.44: in a bank import, payments to National Insurance / income tax can be recorded in one tap as advance payments in the tax
   card (S.txPaid); already-recorded ones are marked; VAT and refunds are not recorded (src/js/53x-cats.js xcTaxK, src/js/67-plus.js). */
const {chromium}=require('playwright'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);
 const ctx=await b.newContext({viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();S.expenses=[];S.txPaid=[];S.vatOn=false;S.txOn=true;save();tab='pay';PSUB='exp';render()});

 // ===== 1. kind of payment =====
 let r=await p.evaluate(()=>[['ביטוח לאומי','ni'],['המוסד לביטוח לאומי 12','ni'],['ב.לאומי מקדמות','ni'],['מס הכנסה מקדמות','it'],['מ.הכנסה','it'],['פקיד שומה ת"א','it'],['מע"מ','vat'],['מס ערך מוסף','vat'],['רשות המסים','x'],['הראל ביטוח',''],['בנק לאומי','']]
   .map(x=>[x[0],x[1],xcTaxK(x[0])]).filter(x=>x[1]!==x[2]));
 ok('סוג התשלום: ביטוח לאומי / מס הכנסה / מע״מ / רשות המסים (11 דוגמאות)',!r.length,JSON.stringify(r));

 // ===== 2. import: the box and the button =====
 const csv='תאריך,שם בית העסק,סכום\n01/10/2026,סונול 5,-200\n02/10/2026,ביטוח לאומי,-1250\n03/10/2026,מס הכנסה מקדמות,-900\n04/10/2026,"מע""מ",-1700\n05/10/2026,רשות המסים,-300\n06/10/2026,החזר מס הכנסה,400\n07/10/2026,קפה,-20\n';
 await p.evaluate(async c=>{await impFile(new File([c],'bank.csv'))},csv);
 r=await p.evaluate(()=>({btn:$('imTxGo')&&$('imTxGo').textContent,box:$('imTx').textContent,lbl:[...document.querySelectorAll('#imL .imRow .imTxT')].map(s=>s.textContent)}));
 ok('בייבוא מופיע כפתור "רישום 2 תשלומים כמקדמות ששולמו" (ביטוח לאומי ומס הכנסה; לא מע״מ, לא רשות המסים, לא ההחזר)',r.btn==='רישום 2 תשלומים כמקדמות ששולמו'&&/2,150/.test(r.box),JSON.stringify(r));
 ok('ליד כל שורה כתוב למי התשלום',r.lbl.some(t=>/תשלום לביטוח לאומי – לא הוצאה/.test(t))&&r.lbl.some(t=>/תשלום למס הכנסה – לא הוצאה/.test(t))&&r.lbl.some(t=>/תשלום למע״מ/.test(t))&&r.lbl.some(t=>/החזר ממס הכנסה/.test(t)),JSON.stringify(r.lbl));
 await p.evaluate(()=>{document.querySelector('#imL input[data-i="0"]').checked=true;impCnt()});
 await p.click('#imTxGo');
 r=await p.evaluate(()=>({paid:S.txPaid.map(x=>x.k+'|'+x.d+'|'+x.a),open:!$('sheet').hidden,ok:$('imTxOk')&&$('imTxOk').textContent,btn:!!$('imTxGo'),kept:impSel().map(x=>x.n),exp:S.expenses.length,
   lbl:[...document.querySelectorAll('#imL .imRow .imTxT')].filter(s=>/כבר רשום כמקדמה/.test(s.textContent)).length}));
 ok('לחיצה רושמת שתי מקדמות בכרטיס המס, עם התאריך, הסכום ולמי',JSON.stringify(r.paid)==='["ni|2026-10-02|1250","it|2026-10-03|900"]',JSON.stringify(r));
 ok('החלון נשאר פתוח, עם הודעה; הכפתור נעלם והשורות מסומנות "כבר רשום כמקדמה"',r.open&&/נרשמו 2 מקדמות/.test(r.ok)&&!r.btn&&r.lbl===2,JSON.stringify(r));
 ok('הסימון של ההוצאות שכבר נבחרו נשמר, ולא נוספה שום הוצאה',JSON.stringify(r.kept)==='["סונול 5"]'&&r.exp===0,JSON.stringify(r));
 await p.evaluate(()=>impSave());
 ok('אחרי השמירה: רק ההוצאה שנבחרה נוספה, המקדמות נשארו',await p.evaluate(()=>S.expenses.length===1&&S.expenses[0].note==='סונול 5'&&S.txPaid.length===2));

 // ===== 3. importing the same file again: no double recording =====
 await p.evaluate(async c=>{await impFile(new File([c],'bank.csv'))},csv);
 r=await p.evaluate(()=>({btn:!!$('imTxGo'),n:[...document.querySelectorAll('#imL .imRow .imTxT')].filter(s=>/כבר רשום כמקדמה/.test(s.textContent)).length}));
 ok('ייבוא אותו קובץ שוב: אין כפתור, והשורות מסומנות "כבר רשום כמקדמה"',!r.btn&&r.n===2,JSON.stringify(r));
 await p.evaluate(()=>closeS());

 // ===== 4. the tax card shows them =====
 r=await p.evaluate(()=>{const y=new Date().getFullYear();S.txPaid.push({id:uid(),d:y+'-02-01',a:500,k:'it'});save();tab='home';render();return {paid:taxPaidY(y),box:!!$('taxPaidBox')}});
 ok('המקדמות נספרות בכרטיס המס לפי השנה שלהן',r.paid===500||r.paid===2650,JSON.stringify(r));
 const sw=await p.evaluate(()=>{tab='pay';PSUB='exp';render();return document.documentElement.scrollWidth<=innerWidth});
 ok('אין גלילה הצידה ב-360px',sw);
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
