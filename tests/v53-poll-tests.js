/* Polling pauses while the app is hidden (src/js/34-sbdb.js loop(), src/js/36-rcsync.js receipts interval).
   Before: every 15 s each subscription re-read the cloud (~9 GETs a round) even in a background tab or a minimised PWA,
   and receipts were polled every 60 s the same way. Now the periodic tick is skipped while document.hidden is true,
   and becoming visible (visibilitychange) or coming back online polls at once. The cloud is replaced by a fetch stub. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const setHidden=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});
   Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))},h);
 let r;
 /* 1. records polling (34-sbdb.js), real timers with a short poll interval */
 {const p=await (await b.newContext()).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForTimeout(700);
  await p.evaluate(()=>{gLocal();window.info=function(){};CFG.supabaseUrl='https://stub.supabase.co';CFG.supabaseAnonKey='anon';CFG.pollMs=200;
    localStorage.setItem(AUTHK,JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1000+3600,user:{id:'u1'}}));
    window.GETS=0;window.POSTS=0;window.fetch=async function(u,o){if((o&&o.method)==='GET')GETS++;else POSTS++;return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}})};
    window.TDB=makeSbDb();TDB.collection('ws_e').onSnapshot(function(){});TDB.doc('ws_s/settings').onSnapshot(function(){})});
  await p.waitForTimeout(300);
  r=await p.evaluate(async()=>{const a=GETS;await new Promise(x=>setTimeout(x,1000));return [a,GETS-a]});
  ok('כשהאפליקציה גלויה: הסקר הקבוע רץ כמו קודם (כל 0.2 שנייה בבדיקה)',r[0]>=2&&r[1]>=6,JSON.stringify(r));
  await setHidden(p,true);await p.waitForTimeout(100);
  r=await p.evaluate(async()=>{const a=GETS;await new Promise(x=>setTimeout(x,1200));return GETS-a});
  ok('כשהאפליקציה מוסתרת (לשונית ברקע): אין בקשות סקר בכלל לאורך כמה סבבים',r===0,String(r));
  r=await p.evaluate(async()=>{const a=GETS;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
    Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});document.dispatchEvent(new Event('visibilitychange'));
    await new Promise(x=>setTimeout(x,60));return GETS-a});
  ok('כשחוזרים לאפליקציה: סקר רץ מיד (לא מחכים לסבב הבא)',r>=2,String(r));
  r=await p.evaluate(async()=>{const a=GETS;await new Promise(x=>setTimeout(x,1000));return GETS-a});
  ok('אחרי החזרה: הסקר הקבוע ממשיך כרגיל',r>=6,String(r));
  await setHidden(p,true);await p.waitForTimeout(100);
  r=await p.evaluate(async()=>{const a=GETS;window.dispatchEvent(new Event('online'));await new Promise(x=>setTimeout(x,60));return GETS-a});
  ok('חזרה לרשת כשהאפליקציה ברקע: עדיין מושך עדכונים פעם אחת (כמו קודם)',r>=2,String(r));
  r=await p.evaluate(async()=>{const a=POSTS;await TDB.doc('ws_e/1').set({v:1,d:0});return POSTS-a});
  ok('שליחת שינוי מקומי לענן לא מושפעת מההסתרה',r===1,String(r));
  r=await p.evaluate(async()=>{const a=GETS;await TDB.collection('ws_e').get();return GETS-a});
  ok('משיכה מפורשת (get) לא מושפעת מההסתרה',r===1,String(r));
  r=await p.evaluate(async()=>{TDB.stop();Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});const a=GETS;
    document.dispatchEvent(new Event('visibilitychange'));await new Promise(x=>setTimeout(x,500));return GETS-a});
  ok('אחרי עצירת הסנכרון (יציאה מהחשבון): חזרה לאפליקציה לא מפעילה סקר',r===0,String(r));
  await p.close()}
 /* 2. receipts polling (36-rcsync.js), fake clock for the 60 s interval */
 {const ctx=await b.newContext();const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.clock.install();await p.goto(URL);await p.clock.runFor(1500);
  await p.evaluate(()=>{gLocal();window.info=function(){};window.RCN=[];window.rcSoon=function(ms){RCN.push(ms)}});
  await p.clock.runFor(61000);r=await p.evaluate(()=>RCN.length);
  ok('קבלות: כשהאפליקציה גלויה הסקר כל דקה רץ כמו קודם',r>=1,String(r));
  await setHidden(p,true);await p.evaluate(()=>{RCN=[]});await p.clock.runFor(181000);r=await p.evaluate(()=>RCN.slice());
  ok('קבלות: כשהאפליקציה מוסתרת אין סקר כל דקה',r.length===0,JSON.stringify(r));
  await setHidden(p,false);r=await p.evaluate(()=>RCN.slice());
  ok('קבלות: כשחוזרים לאפליקציה – סקר קבלות מתוזמן מיד',r.length===1&&r[0]===500,JSON.stringify(r));
  await p.close()}
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
