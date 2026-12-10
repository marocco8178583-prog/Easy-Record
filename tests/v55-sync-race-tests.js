/* beta.55: an edit made while the same record is being sent to the cloud must not be marked as synced.
   pushAll() (src/js/30-sync.js) used to set bv=ver after the write, so a ver bumped during the write (saveC, rate raise...)
   was treated as sent although only the old content went out. Fake cloud: same get/set interface, 300 ms per write. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','dist','index.html'));
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const p=await (await b.newContext({viewport:{width:360,height:740}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(800);await p.evaluate(()=>{gLocal()});await p.waitForTimeout(300);
 await p.evaluate(()=>{const SRV={};window.SRV=SRV;window.wait=ms=>new Promise(r=>setTimeout(r,ms));
   CDB={doc:function(path){return {get:async function(){await wait(50);return {exists:!!SRV[path],data:()=>SRV[path]&&JSON.parse(JSON.stringify(SRV[path]))}},
     set:async function(d){const copy=JSON.parse(JSON.stringify(d));await wait(300);SRV[path]=copy}}},collection:()=>({})};RO=false});

 // client: rate 600 is being sent, the user changes it to 700 while the write is on the network
 let r=await p.evaluate(async()=>{
   S.clients=[{id:1,name:'לקוח',rate:600}];save();clearTimeout(pt);pt=null;
   const run=syncNow();await wait(150);
   const c=S.clients[0];c.rate=700;save();clearTimeout(pt);pt=null;
   await run;clearTimeout(pt);pt=null;
   const first={ver:c.ver,bv:c.bv,pend:pendCount()};
   await syncNow();clearTimeout(pt);pt=null;
   const k=Object.keys(SRV).find(k=>k.indexOf('ws_c/')===0);
   return {first,cloud:SRV[k].data.rate,cloudV:SRV[k].v,ver:c.ver,bv:c.bv,pend:pendCount()}});
 ok('עריכה בזמן שליחה נשארת "ממתינה" אחרי הסנכרון הראשון',r.first.pend>0&&r.first.ver>r.first.bv,JSON.stringify(r));
 ok('אחרי סנכרון נוסף הענן מחזיק את 700',r.cloud===700,JSON.stringify(r));
 ok('אחרי סנכרון נוסף אין ממתינים והגרסאות תואמות',r.pend===0&&r.bv===r.ver&&r.cloudV===r.ver,JSON.stringify(r));

 // a remote change arriving later must not silently overwrite the local edit (reconcile sees ver>bv)
 r=await p.evaluate(async()=>{
   S.clients=[{id:2,name:'ב',rate:500}];save();clearTimeout(pt);pt=null;
   const run=syncNow();await wait(150);
   const c=S.clients[0];c.rate=550;save();clearTimeout(pt);pt=null;
   await run;clearTimeout(pt);pt=null;
   reconcile('c',2,{t:'c',id:2,v:c.bv+5,u:Date.now(),cr:1,d:false,data:{name:'ב',rate:999}},false);
   const k=kf('c',2),cf=!!S.conf[k],rate=(recOf('c',2)||{}).rate;delete S.conf[k];return {cf,rate}});
 ok('שינוי מהענן לא דורס בשקט עריכה שעוד לא נשלחה',r.rate===550,JSON.stringify(r));

 // normal sync (no edit during the write) still ends fully synced
 r=await p.evaluate(async()=>{S.conf={};S.clients=[{id:3,name:'ג',rate:400}];save();clearTimeout(pt);pt=null;
   await syncNow();clearTimeout(pt);pt=null;const c=S.clients[0];return {ver:c.ver,bv:c.bv,pend:pendCount(),cloud:SRV['ws_c/'+kf('c',3)].data.rate}});
 ok('סנכרון רגיל: הכל מסונכרן כמו קודם',r.pend===0&&r.ver===r.bv&&r.cloud===400,JSON.stringify(r));

 // tombstone: bv follows the version that was sent
 r=await p.evaluate(async()=>{S.conf={};S.tomb={};const k=kf('c',9);S.tomb[k]={t:'c',id:9,ver:4,bv:2,up:Date.now()};
   const tb=S.tomb[k];const run=syncNow();await wait(150);tb.ver=5;await run;clearTimeout(pt);pt=null;
   const first={ver:tb.ver,bv:tb.bv};await syncNow();clearTimeout(pt);pt=null;return {first,bv:tb.bv,cloudV:SRV['ws_c/'+k].v,d:SRV['ws_c/'+k].d}});
 ok('מחיקה: גרסה שעלתה בזמן השליחה נשארת ממתינה ונשלחת בסנכרון הבא',r.first.bv===4&&r.bv===5&&r.cloudV===5&&r.d===true,JSON.stringify(r));

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
