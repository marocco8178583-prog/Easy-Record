/* beta.51: frequent polls can no longer postpone a pending sync forever (syncSoon / afterRemote in src/js/30-sync.js).
   Before: every poll reset the refresh timer (afterRemote) and the sync timer (syncSoon), so with polls arriving closer together
   than the timers, nothing was sent until the polls happened to space out (seen on GitHub: two devices stuck for ~30 s after an
   outage, tests/sb-sync-tests.js). The cloud is replaced by a stub here: only the timers are tested. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const p=await (await b.newContext()).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.info=function(){};window.CALLS=[];window.T0=Date.now();
   window.syncNow=async function(){CALLS.push(Date.now()-T0)};CDB={};RO=false});
 const reset=()=>p.evaluate(()=>{clearTimeout(pt);pt=null;if(typeof ptAt!=="undefined")ptAt=0;clearTimeout(arT);arT=null;CALLS=[];T0=Date.now()});
 let r;
 await reset();
 r=await p.evaluate(async()=>{const iv=setInterval(()=>syncSoon(400),100);await new Promise(x=>setTimeout(x,2000));clearInterval(iv);return CALLS.slice()});
 ok('בקשת סנכרון כל 0.1 שנייה (מתוזמן ל-0.4): הסנכרון לא נדחה לנצח – רץ בזמן',r.length>=3&&r[0]<700,JSON.stringify(r));
 await reset();
 r=await p.evaluate(async()=>{const iv=setInterval(()=>afterRemote(),50);await new Promise(x=>setTimeout(x,2000));clearInterval(iv);return CALLS.slice()});
 ok('עדכונים מהענן כל 0.05 שנייה: המסך מתעדכן והסנכרון רץ, לא נדחה עד שהעדכונים נעצרים',r.length>=2&&r[0]<900,JSON.stringify(r));
 await reset();
 r=await p.evaluate(async()=>{syncSoon(300);syncSoon(5000);await new Promise(x=>setTimeout(x,700));return CALLS.slice()});
 ok('בקשה מאוחרת יותר לא דוחה סנכרון שכבר מתוזמן מוקדם יותר',r.length===1&&r[0]<600,JSON.stringify(r));
 await reset();
 r=await p.evaluate(async()=>{ptSet(16000);syncSoon(300);await new Promise(x=>setTimeout(x,700));const a=CALLS.slice();CALLS=[];T0=Date.now();
   syncSoon(200);await new Promise(x=>setTimeout(x,500));return [a,CALLS.slice(),pt]});
 ok('ניסיון חוזר אחרי תקלה (16 שניות) מוקדם כשמגיעה בקשה מהירה, ואחרי שהסנכרון רץ אפשר לתזמן שוב',r[0].length===1&&r[0][0]<600&&r[1].length===1&&r[2]===null,JSON.stringify(r));
 await reset();
 r=await p.evaluate(async()=>{RO=true;syncSoon(100);await new Promise(x=>setTimeout(x,400));const a=CALLS.length;RO=false;CDB=null;syncSoon(100);await new Promise(x=>setTimeout(x,400));return [a,CALLS.length]});
 ok('במצב צפייה בלבד או בלי ענן: אין סנכרון (כמו קודם)',r[0]===0&&r[1]===0,JSON.stringify(r));
 await p.close();
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
