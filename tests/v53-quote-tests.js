/* beta.53: a flat quote item (פאושל) always counts as quantity 1 (qtQ / qtSum / qtText / qtRead in src/js/67zzb-v49.js).
   Before: choosing פאושל only hid the quantity box, its old value stayed and multiplied the price
   (quantity 3 + פאושל + 5,000 = 15,000 ₪ total, text and work day; quantity 0 + פאושל = 0 and an error). Pages run with a fake clock. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},'2026-12-09');
 await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()};window.info=function(t){window.LASTINFO=t}});
 const fresh=()=>p.evaluate(()=>{closeS&&closeS();S.clients=[{id:1,name:'נוח',phone:'0501234567',rate:700}];S.entries=[];S.pays=[];S.qts=[];S.vatOn=false;save();derive();tab='cli';CID=1;render();$('qtNew').click()});
 // set quantity, then unit, then price - in the order a user does it
 const fill=(q,u,pr)=>p.evaluate(([q,u,pr])=>{const g=s=>document.querySelector('#qtIt .'+s);
   g('qd').value='שיפוץ';g('qq').value=String(q);g('qq').onchange();g('qu').value=u;g('qu').onchange();
   g('qp').value=String(pr);g('qp').onchange();return [$('qtTot').textContent,$('qtTxt').textContent,QT.it[0].q]},[q,u,pr]);
 let r;
 await fresh();r=await fill(3,'job',5000);
 ok('כמות 3 ← פאושל ← מחיר 5,000: הסה״כ 5,000 ₪ (לא 15,000)',/5,000/.test(r[0])&&!/15,000/.test(r[0]),JSON.stringify(r));
 ok('טקסט הווטסאפ: "= 5,000 ₪" ובלי 15,000',/= ₪?\s?5,000|= 5,000/.test(r[1])&&!/15,000/.test(r[1]),JSON.stringify(r[1]));
 ok('פריט פאושל נשמר עם כמות 1',r[2]===1,JSON.stringify(r));
 r=await p.evaluate(()=>{$('qtSaveB').click();qtSheet(1,S.qts[0].id);$('qtOk').click();$('qtWork').click();const e=S.entries[0];return [S.entries.length,e&&e.amount,e&&e.days]});
 ok('רישום כעבודה: נוצר יום עבודה אחד של 5,000 ₪',r[0]===1&&r[1]===5000&&r[2]===1,JSON.stringify(r));
 await fresh();r=await fill(0,'job',800);
 const r2=await p.evaluate(()=>{const ok=$('qtSaveB');ok.click();return [S.qts.length,S.qts[0]&&S.qts[0].it[0].q,($('qtErr')||{}).textContent||'']});
 ok('כמות 0 ← פאושל ← מחיר 800: הסה״כ 800 ₪ וההצעה נשמרת בלי שגיאה',/800/.test(r[0])&&r2[0]===1&&r2[1]===1&&!/לפחות פריט/.test(r2[2]),JSON.stringify([r,r2]));
 await fresh();r=await fill(3,'day',1000);
 ok('ימים × 3 × 1,000 עדיין 3,000 ₪ (לא השתנה)',/3,000/.test(r[0])&&r[2]===3&&/3 ימים/.test(r[1]),JSON.stringify(r));
 r=await p.evaluate(()=>{$('qtSaveB').click();qtSheet(1,S.qts[0].id);$('qtOk').click();$('qtWork').click();const e=S.entries[0];return [e&&e.amount,e&&e.days,e&&e.rate]});
 ok('ימים × 3: יום העבודה נרשם כ-3 ימים, 3,000 ₪, תעריף 1,000',r[0]===3000&&r[1]===3&&r[2]===1000,JSON.stringify(r));
 r=await p.evaluate(()=>{const q={cid:1,n:7,d:'2026-12-01',it:[{d:'גינון',u:'job',q:3,p:100},{d:'ניקוי',u:'day',q:2,p:50}]};const m=qtSum(q),t=qtText(q);return [m.sub,t]});
 ok('הצעה ישנה שנשמרה {u:job,q:3,p:100} + 2 ימים × 50: סה״כ 200 (100 + 100), והטקסט מראה 100 לפאושל',r[0]===200&&/גינון = .*100/.test(r[1])&&!/300/.test(r[1]),JSON.stringify(r));
 await p.close();
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
