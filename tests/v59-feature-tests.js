/* beta.59: follow-up reminder for a quote waiting 7+ days (backlog #29): qtWait / qtDue / qtFollowTxt / qtFollow / qtFollowMark,
   the hint and row buttons in the "waiting for an answer" group of the open-quotes card (rQtPipe) and the button in qtDraw.
   Decorative emoji (💬) are stripped at build time, so button texts are matched without them. Pages run with a fake clock that the test can move (window.__setDay). Network to the outside is blocked. */
const {chromium}=require('./pw'),path=require('path'),fs=require('fs'),URL=process.argv[2]&&/\.html$/.test(process.argv[2])?'file://'+path.resolve(process.argv[2]):'file://'+path.join(__dirname,'..','dist','index.html');
const SHOT=process.env.SHOT||'';
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);
 for(const W of [390,360]){const errs=[];
 const ctx=await b.newContext({viewport:{width:W,height:740},serviceWorkers:'block'});
 await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare|wa\.me|^https?:/,r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(D=>{const _R=Date;let _T=new _R(D+'T10:00:00').getTime()-_R.now();window.__setDay=d=>{_T=new _R(d+'T10:00:00').getTime()-_R.now()};
   class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},'2026-12-13');
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()};window.info=function(t){window.LASTINFO=t};
   /* never follow the wa.me link in the test: the inline onclick (target phase) runs first, then this bubble listener cancels navigation */
   document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="https://wa.me"]');if(a)e.preventDefault()})});
 const it=(v)=>[{d:'עבודה',u:'job',q:1,p:v}];
 const set=(qts,o)=>p.evaluate(([qts,o])=>{window.__setDay(o.day||'2026-12-13');closeS&&closeS();QTPX={};RO=!!o.ro;
   S.clients=[{id:1,name:'נוח <b>בולד</b>',phone:'0501234567',rate:700},{id:2,name:'דנה',arch:true,phone:'0527654321'},{id:3,name:'בלי טלפון',phone:''}];
   S.fname='דני';S.lname='כהן';S.entries=[];S.pays=[];S.qts=qts;S.vatOn=!!o.vat;S.vatInc=o.inc||'exc';save();derive();tab='pay';render();
   const b=$('qtPipe');return {hid:b.hidden||b.offsetParent===null,html:b.innerHTML,txt:b.textContent.replace(/\s+/g,' '),rows:b.querySelectorAll('.qtPRow').length,btn:b.querySelectorAll('.qtFuB').length}},[qts,o||{}]);
 const T=' ('+W+')';let r;
 const HINT1='הצעה אחת מחכה יותר משבוע – כדאי להזכיר ללקוח';

 // not due / due boundaries
 r=await set([{id:11,n:1,cid:1,d:'2026-12-10',t:'צביעה',it:it(1000),v:'2026-12-30'}]);
 ok('3 ימים: אין רמז, אין כפתור תזכורת'+T,r.rows===1&&!r.btn&&r.txt.indexOf(HINT1)<0&&!/נשלחה לפני/.test(r.txt),r.txt);
 r=await set([{id:11,n:1,cid:1,d:'2026-12-07',t:'צביעה',it:it(1000),v:'2026-12-30'}]);
 ok('6 ימים: עוד לא'+T,!r.btn&&r.txt.indexOf(HINT1)<0,r.txt);
 r=await set([{id:11,n:1,cid:1,d:'2026-12-06',t:'צביעה',it:it(1000),v:'2026-12-30'}]);
 ok('בדיוק 7 ימים: רמז ביחיד + "נשלחה לפני 7 ימים" + כפתור'+T,r.btn===1&&r.txt.indexOf(HINT1)>=0&&/נשלחה לפני 7 ימים/.test(r.txt),r.txt);
 r=await p.evaluate(()=>{const q=S.qts[0];return [qtWait(q),qtDue(q),qtWait({d:'2026-12-10'}),qtDue({d:'2026-12-10'}),qtDue({d:'2026-12-01',rm:'2026-12-10'}),qtWait({d:'2026-12-01',rm:'2026-12-10'})]});
 ok('qtWait / qtDue (rm||d)'+T,JSON.stringify(r)==='[7,true,3,false,false,3]',JSON.stringify(r));

 // plural, archived client, deleted client
 r=await set([{id:21,n:2,cid:1,d:'2026-12-01',t:'א',it:it(500)},{id:22,n:3,cid:2,d:'2026-11-20',t:'ב',it:it(700),st:'open'},{id:23,n:4,cid:99,d:'2026-11-01',t:'נמחק',it:it(700)},{id:24,n:5,cid:1,d:'2026-12-12',t:'חדשה',it:it(100)}]);
 ok('2 מחכות (כולל לקוח בארכיון): "2 הצעות מחכות יותר משבוע…"'+T,r.btn===2&&r.txt.indexOf('2 הצעות מחכות יותר משבוע – כדאי להזכיר ללקוח')>=0&&r.txt.indexOf(HINT1)<0,r.txt);
 ok('לקוח שנמחק לא מופיע'+T,!/נמחק/.test(r.txt)&&r.rows===3,r.txt);

 // ok / rejected / recorded never get a button
 r=await set([{id:31,n:6,cid:1,d:'2026-11-01',t:'אושרה',it:it(900),st:'ok'},{id:32,n:7,cid:1,d:'2026-11-01',t:'נדחתה',it:it(900),st:'no'},{id:33,n:8,cid:1,d:'2026-11-01',t:'נרשמה',it:it(900),st:'ok',eid:5},{id:34,n:9,cid:1,d:'2026-11-01',t:'פתוחה-נרשמה',it:it(900),eid:6}]);
 ok('אושרה / לא אושרה / נרשמה כעבודה: אין כפתור ואין רמז'+T,!r.btn&&!/מחכ/.test(r.txt)&&!/נשלחה לפני/.test(r.txt),r.txt);
 r=await p.evaluate(()=>S.qts.map(qtDue));ok('qtDue=false לכולן'+T,r.every(x=>!x),JSON.stringify(r));

 // message text and amount
 const base={id:41,n:12,cid:1,d:'2026-12-01',t:'צביעת דירה',it:it(1000),v:'2026-12-20'};
 r=await set([base]);
 let tx=await p.evaluate(()=>qtFollowTxt(S.qts[0]));
 const exp='שלום נוח <b>בולד</b>,\nרציתי לבדוק אם יצא לך לעבור על הצעת המחיר מס׳ 12 – צביעת דירה מ-01/12/2026, על סך '+await p.evaluate(()=>nis(1000))+'.\nההצעה בתוקף עד 20/12/2026.\nאשמח לענות על כל שאלה.\nדני כהן\nתודה!';
 ok('qtFollowTxt: הנוסח המלא, בלי מע״מ'+T,tx===exp,JSON.stringify(tx));
 r=await set([base],{vat:true,inc:'exc'});
 const vt=await p.evaluate(()=>[nis(qtSum(S.qts[0]).tot),nis(qtAmt(S.qts[0]))]);tx=await p.evaluate(()=>qtFollowTxt(S.qts[0]));
 ok('מע״מ פעיל, הכנסה לפני מע״מ: הסכום כולל מע״מ ('+vt[0]+') ולא qtAmt'+T,tx.indexOf('על סך '+vt[0]+'.')>=0&&vt[0]!==vt[1],tx);
 r=await set([base],{vat:true,inc:'inc'});tx=await p.evaluate(()=>qtFollowTxt(S.qts[0]));
 ok('מע״מ פעיל, הכנסה כוללת מע״מ: הסכום כולל מע״מ'+T,tx.indexOf('על סך '+vt[0]+'.')>=0,tx);
 r=await p.evaluate(()=>{const q=S.qts[0],o=[];q.v='2026-12-13';o.push(/בתוקף עד 13\/12\/2026/.test(qtFollowTxt(q)));q.v='2026-12-12';o.push(/בתוקף עד/.test(qtFollowTxt(q)));delete q.v;o.push(/בתוקף/.test(qtFollowTxt(q)));
   delete q.t;o.push(/מס׳ 12 מ-01\/12\/2026/.test(qtFollowTxt(q)));S.payInfo='בנק 12';o.push(/בנק/.test(qtFollowTxt(q)));return o});
 ok('שורת תוקף רק אם v>=היום; בלי כותרת אין מקף; בלי פרטי תשלום'+T,JSON.stringify(r)==='[true,false,false,true,false]',JSON.stringify(r));

 // sheet: escaped name, encoded href, phone / no phone
 r=await set([base,{id:42,n:13,cid:3,d:'2026-12-01',t:'ג',it:it(300)},{id:43,n:14,cid:2,d:'2026-12-01',t:'ד',it:it(400)}]);
 ok('3 מחכות, 3 כפתורים'+T,r.btn===3&&/3 הצעות מחכות/.test(r.txt),r.txt);
 r=await p.evaluate(()=>{qtFollow(41);const sb=$('sheetBody'),a=$('qfWa'),t=qtFollowTxt(S.qts[0]);
   return {open:!$('sheet').hidden,title:sb.querySelector('b').textContent,html:sb.innerHTML,pre:$('qfTxt').textContent===t,href:a&&a.getAttribute('href'),exp:'https://wa.me/'+waNum('0501234567')+'?text='+encodeURIComponent(t),cp:!!$('qfCp'),close:[].some.call(sb.querySelectorAll('button'),x=>x.textContent==='סגירה'),cv:CV===t}});
 ok('גיליון: כותרת "תזכורת על הצעת מחיר"'+T,r.open&&r.title==='תזכורת על הצעת מחיר',r.title);
 ok('גיליון: השם מוצג כטקסט (escape)'+T,r.html.indexOf('נוח &lt;b&gt;בולד&lt;/b&gt;')>=0&&!/<b>בולד<\/b>/.test(r.html)&&r.pre,r.html.slice(0,200));
 ok('גיליון: קישור wa.me עם טקסט מקודד'+T,r.href===r.exp&&/^https:\/\/wa\.me\/972501234567\?text=/.test(r.href)&&r.href.indexOf('%3Cb%3E')>=0,r.href);
 ok('גיליון: העתקה + סגירה, CV מוכן'+T,r.cp&&r.close&&r.cv,JSON.stringify(r).slice(0,80));
 r=await p.evaluate(()=>{qtFollow(42);const sb=$('sheetBody');return {wa:!!$('qfWa'),txt:sb.textContent,cp:!!$('qfCp')}});
 ok('בלי טלפון: אין קישור, "אין טלפון ללקוח. אפשר להעתיק את ההודעה."'+T,!r.wa&&r.cp&&r.txt.indexOf('אין טלפון ללקוח. אפשר להעתיק את ההודעה.')>=0,r.txt);
 r=await p.evaluate(async()=>{window.__cp=0;const cb=navigator.clipboard,o=cb&&cb.writeText;
   /* QA 13.12: the reminder is stamped only after the copy worked. First a failed copy: nothing stamped */
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('x'))}});
   $('qfCp').click();await new Promise(r=>setTimeout(r,30));const rm0=S.qts.find(x=>x.id===42).rm||'',f0=$('qfCp').textContent;
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__cp++;return Promise.resolve()}}});
   $('qfCp').click();await new Promise(r=>setTimeout(r,30));const q=S.qts.find(x=>x.id===42);
   return {rm0,f0,cp:window.__cp,rm:q.rm,toast:($('toast')||{}).textContent}});
 ok('העתקה שנכשלה לא רושמת תזכורת'+T,r.rm0===''&&/נכשלה/.test(r.f0),JSON.stringify(r));
 ok('העתקה בלי טלפון: מעתיקה ורושמת תזכורת'+T,r.cp===1&&r.rm==='2026-12-13'&&/התזכורת נרשמה/.test(r.toast||''),JSON.stringify(r));

 // send via WhatsApp: stamps rm, the row changes, others don't
 r=await p.evaluate(()=>{closeS();const bt=[].find.call(document.querySelectorAll('#qtPipe .qtFuB'),x=>/qtFollow\(41\)/.test(x.getAttribute('onclick')));bt.click();const a=$('qfWa');a.click();
   const b=$('qtPipe');return {rm:S.qts.map(q=>q.id+':'+(q.rm||'')),txt:b.textContent.replace(/\s+/g,' '),btn:b.querySelectorAll('.qtFuB').length,sheet:!$('sheet').hidden,toast:($('toast')||{}).textContent}});
 ok('שליחה בוואטסאפ: rm=היום רק בהצעה ששלחו (והקודמת מההעתקה)'+T,JSON.stringify(r.rm)==='["41:2026-12-13","42:2026-12-13","43:"]',JSON.stringify(r.rm));
 ok('השורה מציגה "תזכורת נשלחה ב-13/12" במקום כפתור; השאר בלי שינוי'+T,(r.txt.match(/תזכורת נשלחה ב-13\/12/g)||[]).length===2&&r.btn===1&&/הצעה אחת מחכה יותר משבוע/.test(r.txt),r.txt);
 ok('הודעה "התזכורת נרשמה"'+T,/✓ התזכורת נרשמה/.test(r.toast||''),r.toast);
 // persisted through save
 r=await p.evaluate(()=>{const raw=JSON.stringify(localStorage);return raw.indexOf('"rm":"2026-12-13"')>=0||raw.indexOf('\\"rm\\":\\"2026-12-13\\"')>=0});
 ok('rm נשמר באחסון המקומי'+T,r,String(r));

 // clock moves: +6 days still reminded, +7 days due again
 const qs=await p.evaluate(()=>JSON.parse(JSON.stringify(S.qts)));
 r=await set(qs,{day:'2026-12-19'});
 ok('6 ימים אחרי התזכורת: עדיין "תזכורת נשלחה ב-", בלי כפתור בשורה הזו'+T,(r.txt.match(/תזכורת נשלחה ב-13\/12/g)||[]).length===2&&r.btn===1,r.txt);
 r=await set(qs,{day:'2026-12-20'});
 ok('7 ימים אחרי התזכורת: הכפתור חוזר'+T,r.btn===3&&/3 הצעות מחכות/.test(r.txt)&&/נשלחה לפני 19 ימים/.test(r.txt),r.txt);

 // edit + save keeps rm; marking while the quote sheet is open keeps rm after saving it
 r=await set([Object.assign({},base,{rm:'2026-12-10'})]);
 r=await p.evaluate(()=>{qtSheet(1,41);$('qtT').value='כותרת חדשה';qtSave();const q=S.qts[0];return {t:q.t,rm:q.rm}});
 ok('עריכה ושמירה שומרות את rm'+T,r.t==='כותרת חדשה'&&r.rm==='2026-12-10',JSON.stringify(r));
 r=await p.evaluate(()=>{S.qts[0].rm='2026-12-01';save();qtSheet(1,41);qtFollowMark(41);qtSheet(1,41);QT.note='x';$('qtN').value='x';qtSave();return S.qts[0].rm});
 ok('תזכורת מתוך הצעה פתוחה ואז שמירה: rm לא נמחק'+T,r==='2026-12-13',r);
 r=await p.evaluate(()=>{qtSheet(1,41);const QTc=QT;S.qts[0].rm='2026-12-02';qtFollowMark(41);return QTc.rm===S.qts[0].rm&&QT.rm==='2026-12-13'});
 ok('qtFollowMark מעדכן גם את QT הפתוח'+T,r,String(r));

 // qtDraw button: only saved open quotes
 r=await set([Object.assign({},base),{id:51,n:20,cid:1,d:'2026-12-01',it:it(5),st:'ok'},{id:52,n:21,cid:1,d:'2026-12-01',it:it(5),st:'no'},{id:53,n:22,cid:1,d:'2026-12-01',it:it(5),eid:9},{id:54,n:23,cid:1,d:'2026-12-12',it:it(5)}]);
 r=await p.evaluate(()=>{const has=(id)=>{qtSheet(1,id);return !!$('qtFu')};const o={open:has(41),fresh:has(54),ok:has(51),no:has(52),eid:has(53)};qtSheet(1);o.nw=!!$('qtFu');
   qtSheet(1,41);const f=$('qtFu'),ac=document.querySelector('#sheetBody .acts');o.above=!!(f&&ac&&(f.compareDocumentPosition(ac)&Node.DOCUMENT_POSITION_FOLLOWING));o.txt=f&&f.textContent;o.h=f&&f.getBoundingClientRect().height;f.click();o.sheet=$('sheetBody').querySelector('b').textContent;return o});
 ok('qtDraw: "💬 תזכורת ללקוח" בהצעה שמורה פתוחה (גם חדשה), מעל אושרה/לא אושרה'+T,r.open&&r.fresh&&r.above&&/^(💬 )?תזכורת ללקוח$/.test(r.txt)&&r.sheet==='תזכורת על הצעת מחיר',JSON.stringify(r));
 ok('qtDraw: אין כפתור בהצעה חדשה / מאושרת / נדחתה / נרשמה'+T,!r.nw&&!r.ok&&!r.no&&!r.eid,JSON.stringify(r));
 ok('qtDraw: גובה הכפתור ≥44'+T,r.h>=44,String(r.h));

 // read-only mode
 r=await set([Object.assign({},base)],{ro:true});
 const ro=await p.evaluate(()=>{qtSheet(1,41);const f=!!$('qtFu');closeS();const before=JSON.stringify(S.qts);qtFollow(41);const m=qtFollowMark(41);return {f,m,same:JSON.stringify(S.qts)===before,info:window.LASTINFO}});
 ok('צפייה בלבד: אין כפתורים ואין רמז, הטקסט "נשלחה לפני" נשאר'+T,!r.btn&&!/מחכה יותר משבוע/.test(r.txt)&&/נשלחה לפני 12 ימים/.test(r.txt)&&!ro.f,r.txt+JSON.stringify(ro));
 ok('צפייה בלבד: qtFollow / qtFollowMark לא משנים נתונים'+T,ro.m===false&&ro.same&&/צפייה בלבד/.test(ro.info||''),JSON.stringify(ro));
 await p.evaluate(()=>{RO=false});

 // merge restore keeps rm
 r=await p.evaluate(()=>{S.qts=[];const n=mergeSetLists({qts:[{id:61,n:30,cid:1,d:'2026-12-01',it:[{d:'a',u:'job',q:1,p:10}],rm:'2026-12-05',st:'open'}]});return {n,rm:S.qts[0]&&S.qts[0].rm}});
 ok('שחזור במיזוג שומר את rm'+T,r.n===1&&r.rm==='2026-12-05',JSON.stringify(r));

 // expired + due: both marks, message without validity
 r=await set([Object.assign({},base,{v:'2026-12-05'})]);
 tx=await p.evaluate(()=>qtFollowTxt(S.qts[0]));
 ok('הצעה שפג תוקפה ומחכה: "פג תוקף" + כפתור, בלי שורת תוקף בהודעה'+T,/פג תוקף/.test(r.txt)&&r.btn===1&&!/בתוקף/.test(tx),r.txt);

 // layout: tap targets, no horizontal scroll, long title
 r=await set([{id:71,n:40,cid:1,d:'2026-11-01',t:'שיפוץ מטבח כולל ארונות עליונים ותחתונים ושיש קיסר',it:it(123456.5),v:'2026-12-01'},{id:72,n:41,cid:2,d:'2026-12-01',t:'צביעה',it:it(2500)},{id:73,n:42,cid:1,d:'2026-12-01',t:'גינה',it:it(800),rm:'2026-12-11'},{id:74,n:43,cid:1,d:'2026-12-01',t:'אושרה',it:it(800),st:'ok'}]);
 const lay=await p.evaluate(()=>{$('qtPipe').scrollIntoView();const hs=[].map.call(document.querySelectorAll('#qtPipe button'),x=>x.getBoundingClientRect().height);return {hs,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}});
 ok('כל הכפתורים בכרטיס בגובה ≥44'+T,lay.hs.length>=3&&lay.hs.every(h=>h>=44),JSON.stringify(lay.hs));
 ok('אין גלילה אופקית'+T,lay.sw<=lay.cw,JSON.stringify(lay));
 if(W===360){const dir=SHOT||'/tmp/claude-0/-home-claude-easy-record/aecb2680-3d3e-5f71-89d1-d24225544367/scratchpad/exec-feature';try{fs.mkdirSync(dir,{recursive:true});await p.waitForTimeout(300);await p.locator('#qtPipe').screenshot({path:path.join(dir,'pay-card-due-360.png')});await p.screenshot({path:path.join(dir,'pay-screen-due-360x740.png')})}catch(e){console.log('screenshot skipped: '+e.message)}}

 // English: UI strings translated, numbers kept
 r=await p.evaluate(()=>{S.lang='en';applyLang('en');const t=$('qtPipe').textContent.replace(/\s+/g,' ');S.lang='he';applyLang('he');return t});
 ok('אנגלית: הרמז, "Waiting N days", "Remind", "Reminder sent on"'+T,/quotes have been waiting over a week/.test(r)&&/Waiting 12 days/.test(r)&&/Remind/.test(r)&&/Reminder sent on 11\/12/.test(r),r);
 await p.close();await ctx.close();
 ok('אין שגיאות JavaScript'+T,!errs.length,errs.join('|'));}
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
