/* beta.62:
   #22 sync: a row that another device saved at the same moment could be missed. The server stamps updated_at when the
       transaction starts, so a row can become visible a moment AFTER a poll that already moved `since` past its time.
       Now each poll asks 5 seconds back (sbBack) and drops rows already delivered (same id + updated_at).
       The same overlap is used for the receipts list (36-rcsync.js). The cloud is replaced by a fetch stub that
       implements the updated_at=gte. filter. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const p=await (await b.newContext()).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.info=function(){};CFG.supabaseUrl='https://stub.supabase.co';CFG.supabaseAnonKey='anon';CFG.pollMs=150;
   localStorage.setItem(AUTHK,JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1000+3600,user:{id:'u1'}}));
   window.ROWS=[];window.Q=[];
   window.fetch=async function(u){u=decodeURIComponent(String(u));Q.push(u);
     const g=/updated_at=gte\.([^&]+)/.exec(u),since=g?Date.parse(g[1]):-Infinity,ty=(/type=eq\.(\w+)/.exec(u)||[])[1];
     const off=+((/offset=(\d+)/.exec(u)||[])[1]||0);
     let a=ROWS.filter(x=>x.type===ty&&Date.parse(x.updated_at)>=since).sort((x,y)=>Date.parse(x.updated_at)-Date.parse(y.updated_at));
     if(/offset=/.test(u))a=a.slice(off,off+1000);
     return new Response(JSON.stringify(a),{status:200,headers:{'Content-Type':'application/json'}})};
   window.GOT=[];window.CALLS=0;
   window.TDB=makeSbDb();TDB.collection('ws_e').onSnapshot(function(s){CALLS++;s.docChanges().forEach(c=>GOT.push(c.doc.id))})});
 const t0=Date.parse('2026-12-20T10:00:00.000Z'),iso=ms=>new Date(ms).toISOString().replace('Z','123+00:00');
 /* 1. first device row at T+2s arrives */
 await p.evaluate(r=>{ROWS.push(r)},{id:'e1',type:'entry',data:{id:1},updated_at:iso(t0+2000)});await p.waitForTimeout(400);
 /* 2. a row from another device, stamped one second EARLIER, becomes visible only now (late commit) */
 await p.evaluate(r=>{ROWS.push(r)},{id:'e2',type:'entry',data:{id:2},updated_at:iso(t0+1000)});await p.waitForTimeout(400);
 let r=await p.evaluate(()=>({got:GOT.slice(),calls:CALLS}));
 ok('#22 שורה שנשמרה ממכשיר אחר באותו רגע (חותמת זמן מוקדמת בשנייה) מגיעה בסבב הבא',r.got.includes('e2'),JSON.stringify(r));
 ok('#22 כל שורה נמסרת פעם אחת בלבד, גם כשהסבבים חופפים',r.got.filter(x=>x==='e1').length===1&&r.got.filter(x=>x==='e2').length===1,JSON.stringify(r));
 /* 3. idle polls: nothing new -> no callbacks */
 const c0=r.calls;await p.waitForTimeout(700);r=await p.evaluate(()=>({got:GOT.slice(),calls:CALLS}));
 ok('#22 בלי שינויים: אין מסירות חוזרות (הסבבים החופפים לא מציפים את האפליקציה)',r.calls===c0,JSON.stringify({c0,...r}));
 /* 4. a row that changed again (new updated_at) is delivered again */
 await p.evaluate(()=>{const x=ROWS.find(x=>x.id==='e1');x.updated_at=new Date(Date.parse('2026-12-20T10:00:05.000Z')).toISOString();x.data={id:1,v:2}});await p.waitForTimeout(400);
 r=await p.evaluate(()=>GOT.slice());
 ok('#22 שורה שהשתנתה שוב נמסרת שוב',r.filter(x=>x==='e1').length===2,JSON.stringify(r));
 /* 5. the query asks 5 seconds before the last time seen */
 r=await p.evaluate(()=>Q.filter(u=>/type=eq\.entry/.test(u)&&/gte\./.test(u)).pop());
 ok('#22 הבקשה לשרת מתחילה 5 שניות לפני הזמן האחרון שנראה',/updated_at=gte\.2026-12-20T10:00:00\.000Z/.test(r),r);
 r=await p.evaluate(()=>[sbBack('2026-12-20T10:00:05.123456+00:00'),sbBack('not a time')]);
 ok('#22 sbBack: 5 שניות אחורה; ערך לא תקין חוזר כמו שהוא',r[0]==='2026-12-20T10:00:00.123Z'&&r[1]==='not a time',JSON.stringify(r));
 await p.evaluate(()=>TDB.stop());
 ok('אין שגיאות בדף',!errs.length,errs.join(' | '));
 await b.close();
 let f=0;R0.forEach(([n,c,d])=>{if(!c)f++;console.log((c?'PASS':'FAIL')+' '+n+(c?'':' :: '+String(d).slice(0,700)))});
 console.log(`\n${R0.length-f}/${R0.length} passed`);process.exit(f?1:0)})();
