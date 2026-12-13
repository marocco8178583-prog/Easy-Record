/* beta.59 QA fixes (13.12.2026):
   1. payment from client: unticking a day recalculates the withholding (pcSum -> whCalc), so wh is never above the new amount's share.
   2. q.rm from sync/backup is shown only when it is a real date (qtDM), so it can never inject HTML.
   3. the reminder button inside an open quote saves unsaved edits first (qtFuDraw).
   4. an expired quote's reminder says the validity ended instead of silently dropping the line.
   5. a divider between quotes in the open-quotes card. Network to the outside is blocked. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const ctx=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'block'});
 await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare|wa\.me/,r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.info=function(){};window.cf=function(t,fn){fn()};S.vatOn=false});

 // 1. withholding follows the ticked days
 let r=await p.evaluate(()=>{const y=new Date().getFullYear();S.clients=[{id:1,name:'א'}];S.pays=[];S.qts=[];
   S.entries=[0,1,2].map(i=>({id:100+i,cid:1,date:y+'-01-0'+(i+1),days:1,rate:800,amount:800}));save();render();payClient(1);
   const o=$('pcWo');o.checked=true;o.dispatchEvent(new Event('change',{bubbles:true}));o.dispatchEvent(new Event('input',{bubbles:true}));
   $('pcWr').value='5';$('pcWr').dispatchEvent(new Event('input',{bubbles:true}));const w0=$('pcWa').value;
   const c=document.querySelectorAll('.pck')[2];c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));
   const w1=$('pcWa').value,a1=$('pca').value;doPayClient(1);const pp=S.pays[0]||{};return {w0,w1,a1,amt:pp.amount,wh:pp.wh}});
 ok('ניכוי במקור: 5% מ-2400 = 120, אחרי ביטול יום – 5% מ-1600 = 80, ונשמר 80',r.w0==='120'&&r.a1==='1600'&&r.w1==='80'&&r.amt===1600&&r.wh===80,JSON.stringify(r));

 // 2-5 quotes
 const it=[{d:'עבודה',u:'job',q:1,p:1000}];
 r=await p.evaluate(it=>{closeS();S.clients=[{id:1,name:'נוח',phone:'0501234567'}];S.entries=[];S.pays=[];
   S.qts=[{id:11,n:1,cid:1,d:'2026-01-01',t:'א',it:it,rm:'2026-<img src=x onerror=window.PWN=1>-01'},{id:12,n:2,cid:1,d:'2026-01-01',t:'ב',it:it,rm:'not a date'}];
   save();tab='pay';render();const h=$('qtPipe').innerHTML;qtSheet(1,11);const h2=$('sheetBody').innerHTML;
   return {img:document.querySelectorAll('#qtPipe img,#sheetBody img').length,pwn:!!window.PWN,bad:/onerror/.test(h+h2),dm:[qtDM('2026-12-05'),qtDM('x'),qtDM('2026-<b>-01')]}},it);
 await p.waitForTimeout(100);r.pwn=r.pwn||await p.evaluate(()=>!!window.PWN);
 ok('תאריך תזכורת לא תקין (מסנכרון/גיבוי) לא מוצג ולא מריץ קוד',!r.img&&!r.pwn&&!r.bad&&JSON.stringify(r.dm)==='["05/12","",""]',JSON.stringify(r));

 r=await p.evaluate(it=>{closeS();const t=new Date(),d=new Date(t.getTime()-20*864e5).toISOString().slice(0,10);
   S.qts=[{id:21,n:3,cid:1,d:d,t:'מקורי',it:it,v:'2020-01-01'}];save();render();qtSheet(1,21);
   $('qtT').value='ערוך';$('qtFu').click();const saved=S.qts.find(x=>x.id===21).t,isFollow=!!$('qfTxt'),txt=qtFollowTxt(S.qts[0]);
   return {saved,isFollow,txt}},it);
 ok('כפתור התזכורת בתוך ההצעה שומר קודם את השינוי (הכותרת "ערוך")',r.saved==='ערוך'&&r.isFollow,JSON.stringify(r));
 ok('הצעה שפג תוקפה: ההודעה אומרת שהתוקף הסתיים',/תוקף ההצעה הסתיים ב-01\/01\/2020/.test(r.txt)&&!/בתוקף עד/.test(r.txt),r.txt);

 r=await p.evaluate(it=>{closeS();S.qts=[{id:31,n:4,cid:1,d:'2026-01-01',t:'א',it:it},{id:32,n:5,cid:1,d:'2026-01-02',t:'ב',it:it}];save();render();
   const rows=document.querySelectorAll('#qtPipe .qtPRow');return [getComputedStyle(rows[0]).borderTopStyle,getComputedStyle(rows[1]).borderTopStyle]},it);
 ok('קו מפריד בין הצעות בכרטיס (לא לפני הראשונה)',r[0]==='none'&&r[1]==='solid',JSON.stringify(r));
 ok('אין שגיאות JavaScript',!errs.length,errs.join(' | '));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
