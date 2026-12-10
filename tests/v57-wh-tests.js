/* beta.57: withholding tax (ניכוי מס במקור) on client payments (src/js/67zzd-wh.js). The payment keeps the full amount so the
   debt closes; p.wh is what the client withheld, computed on the amount BEFORE VAT; it counts as an income-tax advance in the
   tax card, shows on the payment, in the receipt details and in the accountant file; the rate is remembered per client. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 for(const w of [390,360]){
 const p=await (await b.newContext({viewport:{width:w,height:800}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 const y=new Date().getFullYear(),d=y+'-01-05';
 await p.evaluate(d=>{gLocal();window.info=function(){};window.cf=function(t,fn){fn()};S.vatOn=false;
   S.clients=[{id:1,name:'משרד <b>א</b>'},{id:2,name:'ב'}];S.entries=[{id:11,cid:1,date:d,days:1,rate:1000,amount:1000},{id:12,cid:1,date:d,days:1,rate:500,amount:500},{id:21,cid:2,date:d,days:1,rate:800,amount:800}];S.pays=[];save();render()},d);

 // 1. pay whole debt of client 1 with 20% withholding (no VAT)
 let r=await p.evaluate(()=>{payClient(1);const box=$('pcWb').hidden;$('pcWo').click();$('pcWr').value='20';$('pcWr').dispatchEvent(new Event('input'));
   return {hiddenBefore:box,shown:!$('pcWb').hidden,wa:$('pcWa').value,h:$('pcWo').closest('label').getBoundingClientRect().height}});
 ok(`(${w}) הסימון "הלקוח ניכה" מוסתר עד שמסמנים, וגובה השורה ≥44`,r.hiddenBefore&&r.shown&&r.h>=44,JSON.stringify(r));
 ok(`(${w}) 20% מ-1,500 = 300 מחושב אוטומטית`,r.wa==='300',JSON.stringify(r));
 r=await p.evaluate(()=>{$('pca').value='1000';$('pca').dispatchEvent(new Event('input'));return $('pcWa').value});
 ok(`(${w}) שינוי הסכום מעדכן את הניכוי`,r==='200',r);
 r=await p.evaluate(()=>{$('pca').value='1500';$('pca').dispatchEvent(new Event('input'));doPayClient(1);const pp=S.pays[0];
   return {n:S.pays.length,amt:pp&&pp.amount,wh:pp&&pp.wh,open:S.entries.filter(e=>e.cid===1).reduce((s,e)=>s+e.bl,0),whR:cl(1).whR,closed:$('sheet').hidden}});
 ok(`(${w}) התשלום נשמר בסכום המלא והחוב נסגר`,r.n===1&&r.amt===1500&&r.open<0.01&&r.closed,JSON.stringify(r));
 ok(`(${w}) הניכוי נשמר (300) והשיעור נזכר ללקוח (20)`,r.wh===300&&r.whR===20,JSON.stringify(r));

 // 2. tax card counts it as an advance
 r=await p.evaluate(y=>{const t=taxInfo();return {paid:t.paid,wh:t.wh,card:/מתוכן ניכוי מס במקור מלקוחות/.test(taxCard())}},y);
 ok(`(${w}) בהערכת המס הניכוי נספר כמקדמה`,r.paid===300&&r.wh===300&&r.card,JSON.stringify(r));

 // 3. shows on the client's payments, receipt fields and accountant file
 r=await p.evaluate(y=>{const pb=payBlock(cl(1)),f=rcpFields(S.pays[0]).f,acc=JSON.stringify(accData(y));
   return {pb:/ניכוי במקור/.test(pb)&&/התקבל/.test(pb)&&pb.indexOf('<b>א</b>')<0,rc:f.some(x=>x[0]==='ניכוי מס במקור')&&f.some(x=>x[0]==='התקבל בפועל'&&/1,?200/.test(x[1])),acc:/ניכוי מס במקור/.test(acc)&&/300/.test(acc)}},y);
 ok(`(${w}) מוצג ברשימת התשלומים של הלקוח ("התקבל" 1,200)`,r.pb,JSON.stringify(r));
 ok(`(${w}) מופיע בפרטים לקבלה`,r.rc,JSON.stringify(r));
 ok(`(${w}) עמודה בקובץ לרואה החשבון`,r.acc,JSON.stringify(r));

 // 4. remembered rate next time; with VAT the base is before VAT
 r=await p.evaluate(()=>{S.vatOn=true;S.vatInc='inc';S.entries.push({id:13,cid:1,date:today(),days:1,rate:1180,amount:1180});save();render();payClient(1);
   const rate=$('pcWr').value;$('pcWo').click();return {rate:rate,wa:$('pcWa').value,note:$('pcWn').textContent}});
 ok(`(${w}) השיעור של הלקוח מולא מראש`,r.rate==='20',JSON.stringify(r));
 ok(`(${w}) עם מע״מ: 20% מ-1,000 (לפני מע״מ) = 200, לא מ-1,180`,Math.abs(+r.wa-200)<0.02&&/לפני מע״מ/.test(r.note),JSON.stringify(r));

 // 5. validation
 r=await p.evaluate(()=>{$('pcWa').value='5000';const n=S.pays.length;doPayClient(1);const e1=$('pce').textContent,n1=S.pays.length;
   $('pcWa').value='';doPayClient(1);const e2=$('pce').textContent;return {e1,e2,same:n1===n}});
 ok(`(${w}) ניכוי גבוה מהסכום – הודעה ולא נשמר`,/גבוה/.test(r.e1)&&r.same,JSON.stringify(r));
 ok(`(${w}) סימון בלי סכום – הודעה`,/הזן את סכום הניכוי/.test(r.e2),JSON.stringify(r));
 r=await p.evaluate(()=>{$('pcWo').click();const n=S.pays.length;doPayClient(1);const pp=S.pays[S.pays.length-1];return {added:S.pays.length===n+1,wh:pp.wh}});
 ok(`(${w}) בלי סימון: תשלום רגיל בלי ניכוי (כמו קודם)`,r.added&&r.wh===undefined,JSON.stringify(r));

 // 6. partial payment sheet + client 2 has no rate prefilled
 r=await p.evaluate(()=>{S.vatOn=false;payPart(21);const pre=$('ppWr').value;$('ppWo').click();$('ppWr').value='10';$('pa').value='500';$('pa').dispatchEvent(new Event('input'));
   const wa=$('ppWa').value;doPart(21);const pp=S.pays[S.pays.length-1];return {pre,wa,wh:pp.wh,amt:pp.amount,bl:ent(21).bl,whR:cl(2).whR}});
 ok(`(${w}) תשלום חלקי: 10% מ-500 = 50, יתרה 300; ללקוח בלי אישור אין שיעור ממולא`,r.pre===''&&r.wa==='50'&&r.wh===50&&r.amt===500&&Math.abs(r.bl-300)<0.01&&r.whR===10,JSON.stringify(r));

 // 7. layout
 r=await p.evaluate(()=>{payClient(2);$('pcWo').click();return document.documentElement.scrollWidth<=innerWidth});
 ok(`(${w}) אין גלילה הצידה בטופס`,r,'');
 }
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
