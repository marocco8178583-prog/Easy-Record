/* beta.54: restoring a backup in "merge" mode on a device that already has settings (S.sv) brings back the lists kept
   inside the settings - tax advances (txPaid), pension deposits (pnDep), quotes (qts) and days off (offD) - without
   overwriting anything already on this device (mergeSetLists / mergeInto in src/js/40-backup.js). */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const p=await (await b.newContext({viewport:{width:390,height:800}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()}});

 const bak=()=>({clients:[],entries:[],pays:[],sessions:[],settings:{rate:999,accent:'#ff0000',
   txPaid:[{id:'t1',d:'2026-03-15',a:1200,k:'it'},{id:'t2',d:'2026-05-15',a:800,k:'ni'},{id:'tX',d:'2026-07-15',a:500,k:'it'}],
   pnDep:[{id:'p1',d:'2026-02-01',a:1000,k:'pn'}],
   qts:[{id:41,n:1,cid:1,d:'2026-10-01',t:'מטבח',it:[{d:'',q:2,u:'day',p:600}],v:'',note:'',st:'open'},{id:42,n:2,cid:1,d:'2026-10-05',t:'',it:[{d:'',q:1,u:'job',p:3000}],v:'',note:'',st:'ok'}],
   offD:{'2026-04-01':'res','2026-04-02':'res','2026-06-10':'sick'}}});

 // device with settings already synced (S.sv), some items already here
 let r=await p.evaluate(b=>{S.rate=600;S.accent='';S.clients=[{id:1,name:'נוח'}];S.entries=[];S.pays=[];
   S.txPaid=[{id:'t1',d:'2026-03-15',a:1200,k:'it'},{id:'own',d:'2026-07-15',a:500,k:'it'}];S.pnDep=[];
   S.qts=[{id:50,n:2,cid:1,d:'2026-11-01',t:'חדש',it:[{d:'',q:1,u:'day',p:600}],v:'',note:'',st:'open'}];
   S.offD={'2026-04-01':'vac'};save();
   const sv0=JSON.parse(JSON.stringify(S.sv));const st=mergeInto(b,{});save();
   return {sv0:sv0,sv:S.sv,st:st,rate:S.rate,accent:S.accent,tx:S.txPaid.map(x=>x.id),pn:S.pnDep.map(x=>x.id),
     q:S.qts.map(x=>[x.id,x.n]),od:S.offD,taxSum:taxPaidL().reduce((a,x)=>a+x.a,0)}},bak());
 ok('ההגדרות הפשוטות לא נדרסות (תעריף, צבע)',r.rate===600&&r.accent==='',JSON.stringify([r.rate,r.accent]));
 ok('מקדמות מס: מה שחסר חזר, בלי כפילות לפי מזהה ובלי כפילות של אותו תאריך+סכום+סוג שהוזן ידנית',JSON.stringify(r.tx)==='["t1","own","t2"]',JSON.stringify(r.tx));
 ok('סכום המקדמות נכון (1,200 + 500 + 800)',r.taxSum===2500,r.taxSum);
 ok('הפקדות פנסיה חזרו',JSON.stringify(r.pn)==='["p1"]',JSON.stringify(r.pn));
 ok('הצעות מחיר: חזרו; הצעה שהמספר שלה תפוס מקבלת את המספר הבא',JSON.stringify(r.q)==='[[50,2],[41,1],[42,3]]',JSON.stringify(r.q));
 ok('ימי חופש/מחלה/מילואים: תאריכים חסרים חזרו, תאריך שכבר מסומן נשאר כמו שהוא',r.od['2026-04-01']==='vac'&&r.od['2026-04-02']==='res'&&r.od['2026-06-10']==='sick'&&Object.keys(r.od).length===3,JSON.stringify(r.od));
 ok('הסיכום מדווח כמה פריטים נוספו (6)',r.st.setAdd===6,JSON.stringify(r.st));
 ok('השינוי נשמר לסנכרון (גרסת ההגדרות עלתה)',r.sv.ver>r.sv0.ver,JSON.stringify([r.sv0,r.sv]));

 // a second merge of the same backup adds nothing
 r=await p.evaluate(b=>{const v=S.sv.ver;const st=mergeInto(b,{});save();return {st:st,same:S.sv.ver===v,n:[S.txPaid.length,S.pnDep.length,S.qts.length,Object.keys(S.offD).length]}},bak());
 ok('שחזור נוסף של אותו גיבוי לא מוסיף כלום',r.st.setAdd===0&&r.same&&JSON.stringify(r.n)==='[3,1,3,3]',JSON.stringify(r));

 // device without settings yet: everything from the backup, as before
 r=await p.evaluate(b=>{delete S.sv;S.rate=600;S.txPaid=[];S.qts=[];S.offD={};S.pnDep=[];mergeInto(b,{});return [S.rate,S.txPaid.length,S.qts.length,Object.keys(S.offD).length]},bak());
 ok('מכשיר בלי הגדרות: הכל נלקח מהגיבוי כמו קודם',JSON.stringify(r)==='[999,3,2,3]',JSON.stringify(r));

 // bad / old data in the backup is ignored
 r=await p.evaluate(()=>{S.txPaid=[];S.qts=[];S.offD={};save();const st=mergeInto({clients:[],entries:[],pays:[],sessions:[],settings:{txPaid:'x',qts:null,offD:['a'],pnDep:[null,5]}},{});return [st.setAdd,S.txPaid.length,S.qts.length,Object.keys(S.offD).length]});
 ok('נתונים לא תקינים בגיבוי לא שוברים כלום',JSON.stringify(r)==='[0,0,0,0]',JSON.stringify(r));

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
