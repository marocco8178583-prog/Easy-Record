/* beta.58: withholding certificate expiry (c.whTo) – client card fields, main-screen banner from 30 days before, "כבר טיפלתי"
   per client+date on this device, note in the payment sheet when the certificate has ended. Dates are built from today. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
const iso=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 for(const w of [390,360]){
 const p=await (await b.newContext({viewport:{width:w,height:800}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.info=function(){};window.cf=function(t,fn){fn()};try{localStorage.removeItem('er-wh-done')}catch(e){}
   S.clients=[{id:1,name:'משרד <b>א</b>'},{id:2,name:'ב'},{id:3,name:'רו״ח',kind:'pro'}];S.entries=[{id:11,cid:1,date:today(),days:1,rate:1000,amount:1000}];S.pays=[];save();render()});

 // 1. client card: fields exist, save rate + date, empty clears
 let r=await p.evaluate(d=>{tab='cli';openC(1);const has=!!$('dwr')&&!!$('dwt');$('dwr').value='20';$('dwt').value=d;saveC();const c=cl(1);
   const lab=document.querySelector('label[for=dwt]');return {has,whR:c.whR,whTo:c.whTo,lab:!!lab}},iso(100));
 ok(`(${w}) בכרטיס הלקוח: שיעור ותאריך תוקף נשמרים`,r.has&&r.lab&&r.whR===20&&r.whTo===iso(100),JSON.stringify(r));
 r=await p.evaluate(()=>{openC(3);return !$('dwr')});
 ok(`(${w}) לאיש מקצוע אין שדות ניכוי`,r,'');
 r=await p.evaluate(()=>{openC(1);const keep={name:cl(1).name,rate:cl(1).rate};saveC();return {whR:cl(1).whR,same:cl(1).name===keep.name}});
 ok(`(${w}) שמירה בלי שינוי לא מוחקת את השיעור`,r.whR===20&&r.same,JSON.stringify(r));

 // 2. banner: hidden when > 30 days, shown at 30 / expired, not for archived or pro
 r=await p.evaluate(()=>{closeC();tab='dash';render();return $('whb').hidden});
 ok(`(${w}) 100 ימים לפני התפוגה: אין תזכורת`,r,'');
 r=await p.evaluate(d=>{cl(1).whTo=d;render();const b=$('whb');return {hid:b.hidden,t:b.textContent,html:b.innerHTML}},iso(30));
 ok(`(${w}) 30 ימים לפני: תזכורת עם שם הלקוח ומספר הימים`,!r.hid&&/פג בעוד 30 ימים/.test(r.t)&&/משרד <b>א<\/b>/.test(r.t)&&r.html.indexOf('<b>א</b>')<0,JSON.stringify(r));
 r=await p.evaluate(d=>{cl(1).whTo=d;render();return $('whb').textContent},iso(-3));
 ok(`(${w}) אחרי שפג: "פג לפני 3 ימים"`,/פג לפני 3 ימים/.test(r),r);
 r=await p.evaluate(d=>{cl(3).whTo=d;cl(1).arch=true;render();const h=$('whb').hidden;cl(1).arch=false;delete cl(3).whTo;render();return h},iso(2));
 ok(`(${w}) לקוח בארכיון ואיש מקצוע – בלי תזכורת`,r,'');
 r=await p.evaluate(d=>{cl(2).whTo=d;render();return $('whb').textContent},iso(0));
 ok(`(${w}) שני לקוחות: "2 לקוחות", הקרוב ראשון`,/2 לקוחות/.test(r)&&/משרד/.test(r),r);

 // 3. "go to client" and "already handled"
 r=await p.evaluate(()=>{whGo();return {tab,CID}});
 ok(`(${w}) "ללקוח" פותח את כרטיס הלקוח הקרוב`,r.tab==='cli'&&r.CID===1,JSON.stringify(r));
 r=await p.evaluate(d=>{closeC();tab='dash';whOk();render();const h1=$('whb').hidden;cl(1).whTo=d;render();return {h1,h2:$('whb').hidden}},iso(10));
 ok(`(${w}) "כבר טיפלתי" מסתיר; תאריך חדש מציג שוב`,r.h1&&!r.h2,JSON.stringify(r));

 // 4. payment sheet note when ended; none when valid
 r=await p.evaluate(d=>{cl(1).whTo=d;render();payClient(1);const a=!!$('whExp');closeS();cl(1).whTo=null;delete cl(1).whTo;payClient(1);const b=!$('whExp');const rate=$('pcWr').value;closeS();return {a,b,rate}},iso(-1));
 ok(`(${w}) בטופס תשלום: אזהרה כשהאישור פג, והשיעור עדיין ממולא`,r.a&&r.b&&r.rate==='20',JSON.stringify(r));

 // 5. view-only mode: no banner; layout
 r=await p.evaluate(d=>{cl(1).whTo=d;RO=true;render();const h=$('whb').hidden;RO=false;render();return h},iso(1));
 ok(`(${w}) במצב צפייה בלבד – בלי תזכורת`,r,'');
 r=await p.evaluate(()=>{tab='cli';openC(1);return document.documentElement.scrollWidth<=innerWidth});
 ok(`(${w}) אין גלילה הצידה בכרטיס הלקוח`,r,'');
 }
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
