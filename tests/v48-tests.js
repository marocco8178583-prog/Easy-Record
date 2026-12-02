/* beta.48: payment details in the payment reminder and the monthly statement (S.pBit, S.pBank), the backup reminder banner
   (#bkb) and the December year-end checklist (#yeb, yeSheet). src/js/67zz-v48.js. Pages run with a fake clock. */
const {chromium}=require('playwright'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const at=async(D,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},D);
   await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();try{localStorage.removeItem('er4-lastexp');localStorage.removeItem('er-bk-later');localStorage.removeItem('er-ye-done')}catch(e){}});return p};
 const base=(p,o)=>p.evaluate(o=>{S.clients=[{id:1,name:'נוח',phone:'0501234567'}];S.entries=o.e.map((r,i)=>({id:i+1,cid:1,date:r[0],days:1,rate:r[1],amount:r[1]}));S.pays=[];S.expenses=(o.x||[]).map((d,i)=>({id:100+i,date:d,amount:50,cat:'אחר'}));
   S.pBit='';S.pBank='';S.pnOn=o.pn!==false;S.txOn=o.tx!==false;S.txPaid=[];S.pnDep=[];save();derive();render()},o);

 // ===== 1. payment details =====
 let p=await at('2026-12-02');await base(p,{e:[['2026-11-03',600],['2026-12-01',600]]});
 let r=await p.evaluate(()=>{remind(1);const t=CV;closeS();return t});
 ok('תזכורת בלי פרטי תשלום: נשארת כמו קודם (שורה אחת)',r==='שלום נוח, תזכורת ידידותית: נשאר לשלם 1,200 ₪ עבור ימי העבודה: 03/11/2026, 01/12/2026. תודה רבה!',r);
 r=await p.evaluate(()=>{tab='set';render();const a=$('spBit');a.value='12';a.onchange();const bad=S.pBit,msg=$('sheetBody').textContent;closeS();a.value=' 050-7654321 ';a.onchange();const k=$('spBank');k.value='  לאומי, סניף 800\nחשבון 12345  ';k.onchange();return [bad,/לא תקין/.test(msg),S.pBit,S.pBank,SETK.indexOf('pBit')>=0&&SETK.indexOf('pBank')>=0]});
 ok('הגדרות: מספר לא תקין נדחה עם הודעה, מספר תקין ופרטי בנק נשמרים, ומסתנכרנים עם ההגדרות',r[0]===''&&r[1]&&r[2]==='050-7654321'&&r[3]==='לאומי, סניף 800\nחשבון 12345'&&r[4],JSON.stringify(r));
 r=await p.evaluate(()=>{remind(1);const t=CV,h=document.querySelector('#sheetBody a[href^="https://wa.me/"]').href;closeS();stmtSheet(1,'2026-11');const s=CV;closeS();return [t,decodeURIComponent(h.split('text=')[1]),s]});
 ok('תזכורת תשלום: מופיעים ביט והעברה בנקאית (שורות הבנק מחוברות בפסיק), גם בקישור לוואטסאפ',/נשאר לשלם 1,200 ₪.*\n\nאפשר לשלם:\n• ביט \/ פייבוקס: 050-7654321\n• העברה בנקאית: לאומי, סניף 800, חשבון 12345\n\nתודה רבה!$/s.test(r[0])&&r[1]===r[0],JSON.stringify(r[0]));
 ok('פירוט חודשי: פרטי התשלום לפני "תודה רבה"',/נשאר לתשלום לחודש הזה: 600 ₪\n\nאפשר לשלם:\n• ביט \/ פייבוקס: 050-7654321\n• העברה בנקאית: לאומי, סניף 800, חשבון 12345\n\nתודה רבה!$/.test(r[2]),JSON.stringify(r[2]));
 r=await p.evaluate(()=>{S.pBit='';save();remind(1);const t=CV;closeS();return t});
 ok('רק העברה בנקאית: בלי שורת ביט',/אפשר לשלם:\n• העברה בנקאית:/.test(r)&&!/ביט/.test(r),r);
 r=await p.evaluate(()=>{setVals();return [$('spBit').value,$('spBank').value]});
 ok('שדות ההגדרות מציגים את הערכים השמורים',r[0]===''&&/לאומי/.test(r[1]),JSON.stringify(r));

 // ===== 2. backup reminder =====
 r=await p.evaluate(()=>{S.entries=[];S.pays=[];S.expenses=[];render();return $('bkb').hidden});
 ok('גיבוי: בלי נתונים אין תזכורת',r);
 r=await p.evaluate(()=>{S.entries=[{id:1,cid:1,date:'2026-11-25',days:1,rate:600,amount:600}];render();return $('bkb').hidden});
 ok('גיבוי: משתמש חדש (יום עבודה ראשון לפני 7 ימים) עוד לא מקבל תזכורת',r);
 r=await p.evaluate(()=>{S.entries.push({id:2,cid:1,date:'2026-11-10',days:1,rate:600,amount:600});render();return [$('bkb').hidden,$('bkb').textContent]});
 ok('גיבוי: אף פעם לא הורד גיבוי ויש נתונים מלפני 14 יום ומעלה → "עוד לא הורדת גיבוי"',!r[0]&&/עוד לא הורדת גיבוי/.test(r[1])&&/הורדת גיבוי/.test(r[1])&&/אחר כך/.test(r[1]),JSON.stringify(r));
 r=await p.evaluate(()=>{localStorage.setItem('er4-lastexp','2026-11-20');render();const a=$('bkb').hidden;localStorage.setItem('er4-lastexp','2026-10-01');render();return [a,$('bkb').hidden,$('bkb').textContent]});
 ok('גיבוי: לפני 12 יום – אין תזכורת; לפני 62 יום – תזכורת עם התאריך',r[0]&&!r[1]&&/01\/10\/2026/.test(r[2])&&/62 ימים/.test(r[2]),JSON.stringify(r));
 r=await p.evaluate(()=>{bkLater();render();const a=$('bkb').hidden;localStorage.setItem('er-bk-later','2026-11-24');render();return [a,$('bkb').hidden,localStorage.getItem('er-bk-later')]});
 ok('גיבוי: "אחר כך" מסתיר לשבוע, ואחרי שבוע התזכורת חוזרת',r[0]&&!r[1],JSON.stringify(r));
 r=await p.evaluate(async()=>{let got='';window.dl=async function(n){got=n};await bkGo();return [got,localStorage.getItem('er4-lastexp'),$('bkb').hidden]});
 ok('גיבוי: "הורדת גיבוי" מוריד ZIP מלא, שומר את התאריך ומסתיר את התזכורת',/easy-record-backup-2026-12-02\.zip/.test(r[0])&&r[1]==='2026-12-02'&&r[2],JSON.stringify(r));
 r=await p.evaluate(()=>{RO=true;localStorage.removeItem('er4-lastexp');render();const h=$('bkb').hidden;RO=false;return h});
 ok('גיבוי: במצב צפייה בלבד אין תזכורת',r);
 await p.close();

 // ===== 3. year-end checklist =====
 p=await at('2026-12-10');await base(p,{e:[['2026-03-05',9000],['2026-07-05',9000],['2026-11-05',9000]],x:['2026-03-10']});
 r=await p.evaluate(()=>{const l=yeItems();return [$('yeb').hidden,$('yeb').textContent,l.map(x=>x.k+':'+x.w)]});
 ok('דצמבר עם נתונים: פס "לפני סוף השנה" עם מספר הדברים לבדוק',!r[0]&&/לפני סוף השנה: \d+ דברים שכדאי לבדוק עד 31\.12/.test(r[1]),JSON.stringify(r));
 ok('הרשימה: פנסיה, קרן השתלמות, מס, חובות והוצאות',['pn:1','kh:1','tx:1','debt:1','exp:1'].every(k=>r[2].indexOf(k)>=0),JSON.stringify(r[2]));
 r=await p.evaluate(()=>{yeSheet();const t=$('sheetBody').innerText,n=document.querySelectorAll('#sheetBody .yeI').length;closeS();return [t,n]});
 ok('הרשימה נפתחת: חודשים בלי הוצאות לפי שם, לקוח אחד בלשון יחיד, הערת "לא ייעוץ מס"',/יולי, נובמבר/.test(r[0])&&/לקוח אחד חייב לך 27,000 ₪/.test(r[0])&&/לא ייעוץ מס/.test(r[0])&&r[1]===5,JSON.stringify(r));
 r=await p.evaluate(()=>{yeSheet();document.querySelector('#sheetBody .yeI[data-k="pn"] button').click();return [tab,$('sheet').hidden,!!$('pnCard')]});
 ok('"פתיחה" ליד הפנסיה מוביל לדשבורד, לכרטיס הפנסיה',r[0]==='dash'&&r[1]&&r[2],JSON.stringify(r));
 r=await p.evaluate(()=>{yeSheet();document.querySelector('#sheetBody .yeI[data-k="exp"] button').click();return [tab,PSUB]});
 ok('"פתיחה" ליד ההוצאות מוביל למסך ההוצאות',r[0]==='pay'&&r[1]==='exp',JSON.stringify(r));
 r=await p.evaluate(()=>{yeDone();render();return [$('yeb').hidden,localStorage.getItem('er-ye-done')]});
 ok('"כבר טיפלתי" מסתיר עד השנה הבאה',r[0]&&r[1]==='2026',JSON.stringify(r));
 r=await p.evaluate(()=>{localStorage.removeItem('er-ye-done');S.pnOn=false;S.txOn=false;S.pays=[];S.entries.forEach(e=>{S.pays.push({id:500+e.id,cid:1,date:e.date,amount:e.amount,method:'מזומן',alloc:[{eid:e.id,amt:e.amount}]});e.receipt=true});S.expenses=['2026-03-10','2026-07-10','2026-11-10'].map((d,i)=>({id:200+i,date:d,amount:50,cat:'אחר'}));derive();render();return [$('yeb').hidden,yeItems().filter(x=>x.w).length]});
 ok('כשהכל מסודר (אין חובות, יש הוצאות בכל חודש עם הכנסות, פנסיה ומס כבויים): אין פס',r[0]&&r[1]===0,JSON.stringify(r));
 await p.close();
 p=await at('2026-11-20');await base(p,{e:[['2026-11-05',9000]]});
 ok('בנובמבר אין פס סוף שנה',await p.evaluate(()=>$('yeb').hidden));await p.close();
 p=await at('2026-12-10');await base(p,{e:[['2025-11-05',9000]]});
 ok('בדצמבר בלי נתונים מהשנה: אין פס',await p.evaluate(()=>$('yeb').hidden));await p.close();

 // ===== layout =====
 p=await at('2026-12-10',360);await base(p,{e:[['2026-11-05',9000]]});
 r=await p.evaluate(()=>{const o=[];tab='set';render();o.push(document.documentElement.scrollWidth<=innerWidth);yeSheet();o.push(document.documentElement.scrollWidth<=innerWidth);closeS();return o});
 ok('אין גלילה הצידה ב-360px (הגדרות, רשימת סוף שנה)',r.every(Boolean),JSON.stringify(r));
 r=await p.evaluate(()=>{setLang('en');tab='set';render();applyLang('en');const t=document.getElementById('v-set').innerText;setLang('he');return t});
 ok('שדות פרטי התשלום מתורגמים לאנגלית',/Number for Bit \/ PayBox/.test(r)&&/Bank account details/.test(r));
 await p.close();

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
