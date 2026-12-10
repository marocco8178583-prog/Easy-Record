/* beta.55: "open quotes" card on the pay screen (qtAmt / qtPipe / rQtPipe in src/js/67zzb-v49.js, #qtPipe in index.template.html).
   Approved quotes not yet recorded as work + quotes waiting for an answer, with counts and sums. Pages run with a fake clock. */
const {chromium}=require('./pw'),path=require('path'),URL=process.argv[2]&&/\.html$/.test(process.argv[2])?'file://'+path.resolve(process.argv[2]):'file://'+path.join(__dirname,'..','dist','index.html');
const SHOT=process.env.SHOT||'';
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);
 for(const W of [390,360]){const errs=[];
 const ctx=await b.newContext({viewport:{width:W,height:800}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},'2026-12-09');
 await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()};window.info=function(t){window.LASTINFO=t}});
 const it=(p)=>[{d:'עבודה',u:'job',q:1,p:p}];
 const set=(qts,o)=>p.evaluate(([qts,o])=>{closeS&&closeS();QTPX={};S.clients=[{id:1,name:'נוח <b>בולד</b>',phone:'0501234567',rate:700},{id:2,name:'דנה',arch:true}];S.entries=[];S.pays=[];S.qts=qts;S.vatOn=!!o.vat;S.vatInc=o.inc||'exc';save();derive();tab='pay';render();
   const b=$('qtPipe');return {hid:b.hidden||b.offsetParent===null,html:b.innerHTML,txt:b.textContent,rows:b.querySelectorAll('.qtPRow').length}},[qts,o||{}]);
 const T=' ('+W+')';let r;
 r=await set([]);ok('אין הצעות: הכרטיס מוסתר'+T,r.hid&&!r.html,JSON.stringify(r));
 r=await set([{id:11,n:1,cid:1,d:'2026-12-01',t:'צביעה',it:it(1000),v:'2026-12-20',st:'ok'}]);
 ok('הצעה מאושרת אחת: מוצגת, 1 · סה״כ 1,000 ₪ (בלי מע״מ)'+T,!r.hid&&/אושרו – עוד לא נרשמו כעבודה: 1 · סה״כ 1,000/.test(r.txt)&&!/ממתינות/.test(r.txt)&&r.rows===1,r.txt);
 ok('יש שורת הסבר "רישום כעבודה"'+T,/פותחים את ההצעה ולוחצים "רישום כעבודה"/.test(r.txt),r.txt);
 r=await set([{id:11,n:1,cid:1,d:'2026-12-01',t:'צביעה',it:it(1000),st:'ok'}],{vat:true,inc:'inc'});
 const vt=await p.evaluate(()=>nis(Math.round(1000*(1+vatR())*100)/100));
 ok('מע״מ, הכנסה כוללת מע״מ: הסכום כולל מע״מ ('+vt+')'+T,r.txt.indexOf('סה״כ '+vt)>=0,r.txt);
 r=await set([{id:11,n:1,cid:1,d:'2026-12-01',t:'צביעה',it:it(1000),st:'ok'}],{vat:true,inc:'exc'});
 ok('מע״מ, הכנסה לפני מע״מ: הסכום 1,000 ₪'+T,/סה״כ 1,000/.test(r.txt),r.txt);
 r=await p.evaluate(()=>{const q={cid:1,it:[{u:'day',q:2,p:333.33}]};S.vatOn=true;S.vatInc='inc';const a=qtAmt(q),m=qtSum(q);S.vatInc='exc';const b2=qtAmt(q);S.vatOn=false;return [a===m.tot,b2===m.sub]});
 ok('qtAmt: כולל מע״מ = tot, לפני מע״מ = sub'+T,r[0]&&r[1],JSON.stringify(r));
 r=await set([{id:21,n:2,cid:1,d:'2026-11-01',t:'ישן',it:it(500),v:'2026-12-01'},{id:22,n:3,cid:2,d:'2026-12-05',t:'חדש',it:it(700),v:'2026-12-30',st:'open'}]);
 ok('ממתינות: 2 · סה״כ 1,200 ₪ (כולל לקוח בארכיון)'+T,/ממתינות לתשובה: 2 · סה״כ 1,200/.test(r.txt)&&!/אושרו/.test(r.txt),r.txt);
 ok('הצעה שעבר תוקפה מסומנת "פג תוקף", ורק היא'+T,(r.txt.match(/פג תוקף/g)||[]).length===1&&/ישן · 500 ₪ · פג תוקף/.test(r.txt.replace(/\s+/g,' ')),r.txt);
 const ord=r.txt.indexOf('חדש')<r.txt.indexOf('ישן');ok('החדשה קודם'+T,ord,r.txt);
 r=await set([{id:31,n:4,cid:1,d:'2026-12-01',t:'נדחתה',it:it(900),st:'no'},{id:32,n:5,cid:1,d:'2026-12-01',t:'נרשמה',it:it(800),st:'ok',eid:5}]);
 ok('נדחתה או נרשמה כעבודה: לא מוצגות, הכרטיס מוסתר'+T,r.hid&&!r.html,JSON.stringify(r));
 r=await set([{id:41,n:6,cid:99,d:'2026-12-01',t:'לקוח נמחק',it:it(900),st:'ok'},{id:42,n:7,cid:1,d:'2026-12-01',t:'קיים',it:it(100)}]);
 ok('הצעה של לקוח שנמחק לא נספרת'+T,!/לקוח נמחק/.test(r.txt)&&!/אושרו/.test(r.txt)&&/ממתינות לתשובה: 1 · סה״כ 100/.test(r.txt),r.txt);
 ok('שם לקוח עם <b> מוצג כטקסט (escape)'+T,/נוח <b>בולד<\/b>/.test(r.txt)&&r.html.indexOf('&lt;b&gt;')>=0&&!/<b>בולד<\/b>/.test(r.html),r.html);
 const many=[];for(let i=1;i<=7;i++)many.push({id:100+i,n:10+i,cid:1,d:'2026-12-01',t:'פריט '+i,it:it(100)});
 r=await set(many);ok('7 ממתינות: 5 שורות + "ועוד 2"'+T,r.rows===5&&/ועוד 2/.test(r.txt)&&/ממתינות לתשובה: 7 · סה״כ 700/.test(r.txt),r.txt);
 r=await p.evaluate(()=>{[].find.call(document.querySelectorAll('#qtPipe button'),x=>/ועוד/.test(x.textContent)).click();const b=$('qtPipe');return {rows:b.querySelectorAll('.qtPRow').length,more:/ועוד/.test(b.textContent)}});
 ok('"ועוד" פותח את כל השורות במקום'+T,r.rows===7&&!r.more,JSON.stringify(r));
 // open -> approve -> record as work: the row leaves the card
 r=await set([{id:51,n:8,cid:1,d:'2026-12-01',t:'גינה',it:it(1500),v:'2026-12-30'}]);
 const tap=await p.evaluate(()=>{const bt=document.querySelector('#qtPipe .qtPRow button');const rc=bt.getBoundingClientRect();bt.click();return {h:rc.height,w:rc.width,sheet:!$('sheet').hidden,t:$('sheetBody').textContent.slice(0,40)}});
 ok('"פתיחה" (גובה ≥44) פותח את ההצעה'+T,tap.h>=44&&tap.sheet&&/הצעת מחיר מס׳ 8/.test(tap.t),JSON.stringify(tap));
 r=await p.evaluate(()=>{$('qtOk').click();const a=$('qtPipe').textContent;$('qtWork').click();const b=$('qtPipe');return {a,hid:b.hidden,e:S.entries.length,amt:S.entries[0]&&S.entries[0].amount}});
 ok('אישור מעביר ל"אושרו", ורישום כעבודה מוריד את השורה'+T,/אושרו – עוד לא נרשמו כעבודה: 1/.test(r.a)&&r.hid&&r.e===1&&r.amt===1500,JSON.stringify(r));
 // layout: long title, no horizontal scroll
 const lng=[{id:61,n:9,cid:1,d:'2026-12-01',t:'שיפוץ מטבח כולל ארונות עליונים ותחתונים ושיש קיסר',it:it(123456.5),v:'2026-12-01'},{id:62,n:10,cid:1,d:'2026-12-01',t:'צביעה',it:it(2500),st:'ok'}];
 r=await set(lng);
 const sc=await p.evaluate(()=>{$('qtPipe').scrollIntoView();return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}});
 ok('אין גלילה אופקית'+T,sc.sw<=sc.cw,JSON.stringify(sc));
 if(W===360&&SHOT){await p.waitForTimeout(200);await p.screenshot({path:SHOT})}
 await p.close();await ctx.close();
 ok('אין שגיאות JavaScript'+T,!errs.length,errs.join('|'));}
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
