/* beta.50: an approved quote whose prices were cleared is not registered as a 0 work day, and a quote is never registered twice
   (qtWork in src/js/67zzb-v49.js). Pages run with a fake clock. */
const {chromium}=require('playwright'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},'2026-12-03');
 await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()};window.info=function(t){window.LASTINFO=t}});
 let r;
 await p.evaluate(()=>{S.clients=[{id:1,name:'נוח',phone:'0501234567',rate:700}];S.entries=[];S.pays=[];S.qts=[];S.vatOn=false;save();derive();tab='cli';CID=1;render();
   $('qtNew').click();document.querySelector('#qtIt .qp').value='1000';document.querySelector('#qtIt .qp').onchange();$('qtSaveB').click()});
 r=await p.evaluate(()=>{qtSheet(1,S.qts[0].id);$('qtOk').click();const qp=document.querySelector('#qtIt .qp');qp.value='0';qp.onchange();$('qtWork').click();
   return [S.entries.length,$('qtErr').textContent,$('sheet').hidden,!!S.qts[0].eid]});
 ok('הצעה מאושרת שהמחיר בה נמחק (0): לא נוצר יום עבודה, מופיעה הודעה, החלון נשאר פתוח',r[0]===0&&/לפחות פריט/.test(r[1])&&!r[2]&&!r[3],JSON.stringify(r));
 r=await p.evaluate(()=>{const qp=document.querySelector('#qtIt .qp');qp.value='1200';qp.onchange();$('qtWork').click();const e=S.entries[0];
   return [S.entries.length,e&&e.amount,S.qts[0].eid===(e&&e.id),S.qts[0].it[0].p]});
 ok('אחרי תיקון המחיר: נרשם יום עבודה אחד של 1,200 ₪ וההצעה מסומנת',r[0]===1&&r[1]===1200&&r[2]&&r[3]===1200,JSON.stringify(r));
 r=await p.evaluate(()=>{qtSheet(1,S.qts[0].id);const noBtn=!$('qtWork');QT.st='ok';window.LASTINFO='';qtWork();closeS();return [noBtn,S.entries.length,window.LASTINFO]});
 ok('הצעה שכבר נרשמה לא נרשמת פעם שנייה',r[0]&&r[1]===1&&/כבר נרשמה/.test(r[2]),JSON.stringify(r));
 r=await p.evaluate(()=>{S.entries=[];save();derive();qtSheet(1,S.qts[0].id);const a=!$('qtWork');closeS();return a});
 ok('הצעה שנרשמה כעבודה ממשיכה להיות מסומנת גם אם יום העבודה נמחק (בלי כפתור רישום)',r,JSON.stringify(r));
 await p.close();
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
