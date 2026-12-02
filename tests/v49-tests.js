/* beta.49: credit-points calculator (ptsCalc / ptsSheet), quotes (S.qts, qtSheet, qtWork), holidays in the calendar (holOf,
   holList). src/js/67zzb-v49.js. Pages run with a fake clock. */
const {chromium}=require('playwright'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const at=async(D,w)=>{const ctx=await b.newContext({viewport:{width:w||390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},D);
   await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.cf=function(t,fn){fn()}});return p};
 let p=await at('2026-12-02');let r;

 // ===== 1. credit points =====
 r=await p.evaluate(()=>{const c=q=>ptsCalc(Object.assign({sex:'m',kids:[],single:false,deg:'',sol:'',res:0},q),2026).t;
   return [c({}),c({sex:'f'}),c({kids:[2026]}),c({kids:[2025]}),c({kids:[2023]}),c({kids:[2021]}),c({kids:[2016]}),c({sex:'f',kids:[2016]}),c({sex:'f',kids:[2008]}),c({kids:[2008]}),c({kids:[2007]}),
     c({deg:'ba'}),c({deg:'ma'}),c({sol:'2'}),c({sol:'1'}),c({res:29}),c({res:35}),c({res:45}),c({res:50}),c({res:57}),c({res:200}),c({kids:[2016],single:true}),c({single:true})]});
 ok('נקודות: גבר 2.25, אישה 2.75',r[0]===2.25&&r[1]===2.75,JSON.stringify(r));
 ok('נקודות: ילד לפי גיל (שנת לידה 2.5, גיל 1–2 4.5, גיל 3 3.5, גיל 4–5 2.5)',r[2]===4.75&&r[3]===6.75&&r[4]===5.75&&r[5]===4.75,JSON.stringify(r.slice(2,6)));
 ok('נקודות: גיל 6–17 אב 1 / אם 2; גיל 18 אם חצי, אב 0; מעל 18 כלום',r[6]===3.25&&r[7]===4.75&&r[8]===3.25&&r[9]===2.25&&r[10]===2.25,JSON.stringify(r.slice(6,11)));
 ok('נקודות: תואר ראשון 1, שני חצי; חייל משוחרר 2 או 1',r[11]===3.25&&r[12]===2.75&&r[13]===4.25&&r[14]===3.25,JSON.stringify(r.slice(11,15)));
 ok('נקודות: מילואים לפי ימים (פחות מ-30: 0; 35: חצי; 45: 0.75; 50: 1; 57: 1.25; מקסימום 4)',r[15]===2.25&&r[16]===2.75&&r[17]===3&&r[18]===3.25&&r[19]===3.5&&r[20]===6.25,JSON.stringify(r.slice(15,21)));
 ok('נקודות: הורה יחיד +1 רק כשיש ילד עד גיל 18',r[21]===4.25&&r[22]===2.25,JSON.stringify(r.slice(21)));
 r=await p.evaluate(()=>{tab='set';render();$('ptsBtn').click();const open=!$('sheet').hidden;$('ptSex').value='f';$('ptSex').onchange();$('ptAdd').click();const k=document.querySelector('#ptKids input');k.value='2024';k.onchange();$('ptRes').value='50';$('ptRes').onchange();
   const tot=$('ptTot').textContent,btn=$('ptUse').textContent;$('ptUse').click();return [open,tot,btn,S.txPts,JSON.stringify(S.ptsQ),$('stxp').value,$('sheet').hidden,SETK.indexOf('ptsQ')>=0]});
 ok('מחשבון בהגדרות: אישה + ילד מ-2024 + 50 ימי מילואים = 8.25, "שימוש" שומר בנקודות הזיכוי ובהגדרות',r[0]&&r[1]==='8.25'&&/8\.25/.test(r[2])&&r[3]===8.25&&/"kids":\[2024\]/.test(r[4])&&r[5]==='8.25'&&r[6]&&r[7],JSON.stringify(r));
 r=await p.evaluate(()=>{ptsSheet();const a=[$('ptSex').value,document.querySelectorAll('#ptKids input').length,$('ptRes').value];closeS();return a});
 ok('מחשבון: נפתח שוב עם התשובות שנשמרו',r[0]==='f'&&r[1]===1&&r[2]==='50',JSON.stringify(r));

 // ===== 2. quotes =====
 await p.evaluate(()=>{S.clients=[{id:1,name:'נוח',phone:'0501234567',rate:700}];S.entries=[];S.pays=[];S.qts=[];S.vatOn=false;S.fname='דניאל';S.lname='';save();derive();tab='cli';CID=1;render()});
 r=await p.evaluate(()=>[!!$('qtBox'),/עוד אין הצעות מחיר/.test($('qtBox').textContent)]);
 ok('כרטיס לקוח: אזור "הצעות מחיר" עם כפתור הצעה חדשה',r[0]&&r[1],JSON.stringify(r));
 r=await p.evaluate(()=>{$('qtNew').click();const a=[$('sheet').hidden,QT.n,QT.it[0].p,QT.v];$('qtT').value='צביעת דירה';$('qtT').onchange();
   let it=document.querySelector('#qtIt .qtI');it.querySelector('.qd').value='צביעה';it.querySelector('.qq').value='3';it.querySelector('.qp').value='700';it.querySelector('.qp').onchange();
   $('qtAddI').click();it=document.querySelectorAll('#qtIt .qtI')[1];it.querySelector('.qu').value='job';it.querySelector('.qu').onchange();it=document.querySelectorAll('#qtIt .qtI')[1];it.querySelector('.qd').value='חומרים';it.querySelector('.qp').value='900';it.querySelector('.qp').onchange();
   return [a,$('qtTot').textContent,CV,decodeURIComponent($('qtWa').href.split('text=')[1])]});
 ok('הצעה חדשה: מספר 1, מחיר ברירת מחדל לפי הלקוח, בתוקף 14 יום',r[0][0]===false&&r[0][1]===1&&r[0][2]===700&&r[0][3]==='2026-12-16',JSON.stringify(r[0]));
 ok('הצעה: סה״כ 3×700 + 900 פאושל = 3,000 ₪, והטקסט לוואטסאפ מעודכן',/3,000/.test(r[1])&&/הצעת מחיר מס׳ 1 – צביעת דירה/.test(r[2])&&/• צביעה – 3 ימים × 700 ₪ = 2,100 ₪/.test(r[2])&&/• חומרים = 900 ₪/.test(r[2])&&/סה״כ: 3,000 ₪/.test(r[2])&&/בתוקף עד 16\/12\/2026/.test(r[2])&&/דניאל\nתודה!$/.test(r[2])&&r[3]===r[2],JSON.stringify(r[2]));
 r=await p.evaluate(()=>{$('qtSaveB').click();return [S.qts.length,S.qts[0].st,$('sheet').hidden,$('qtBox').textContent]});
 ok('שמירה: ההצעה נשמרת ומופיעה בכרטיס הלקוח כ"ממתינה"',r[0]===1&&r[1]==='open'&&r[2]&&/מס׳ 1 · צביעת דירה/.test(r[3])&&/3,000/.test(r[3])&&/ממתינה/.test(r[3]),JSON.stringify(r));
 r=await p.evaluate(()=>{qtSheet(1);const e0=$('qtErr');document.querySelector('#qtIt .qp').value='0';document.querySelector('#qtIt .qp').onchange();$('qtSaveB').click();return [S.qts.length,$('qtErr').textContent,$('sheet').hidden]});
 ok('הצעה בלי מחיר לא נשמרת, עם הודעה',r[0]===1&&/לפחות פריט/.test(r[1])&&!r[2],JSON.stringify(r));
 r=await p.evaluate(()=>{closeS();qtSheet(1,S.qts[0].id);$('qtOk').click();const st=S.qts[0].st,has=!!$('qtWork');$('qtD').value='2026-12-20';$('qtWork').click();const e=S.entries[S.entries.length-1];derive();return [st,has,e&&e.cid,e&&e.date,e&&e.amount,e&&e.days,e&&e.rate,e&&e.note,S.qts[0].eid===e.id,cl(1)&&S.entries.filter(x=>x.cid===1).reduce((a,x)=>a+x.bl,0),$('qtBox').textContent]});
 ok('"אושרה" ← "רישום כעבודה": יום עבודה של 3,000 ₪ (3 ימים, 1,000 ליום) עם הערה, ונכנס לחובות',r[0]==='ok'&&r[1]&&r[2]===1&&r[3]==='2026-12-20'&&r[4]===3000&&r[5]===3&&r[6]===1000&&/הצעת מחיר מס׳ 1: צביעת דירה/.test(r[7])&&r[8]&&r[9]===3000&&/אושרה/.test(r[10])&&/נרשמה כעבודה/.test(r[10]),JSON.stringify(r));
 r=await p.evaluate(()=>{qtSheet(1,S.qts[0].id);const a=!$('qtWork');closeS();return a});
 ok('אחרי רישום כעבודה אין כפתור רישום נוסף (לא נוצרת כפילות)',r);
 r=await p.evaluate(()=>{S.vatOn=true;S.vatR=18;S.vatInc='exc';qtSheet(1);document.querySelector('#qtIt .qp').value='1000';document.querySelector('#qtIt .qq').value='1';document.querySelector('#qtIt .qp').onchange();const t=CV,tot=$('qtTot').textContent;$('qtSaveB').click();const q=S.qts[1];return [t,tot,q.n,qtSum(q)]});
 ok('עם מע״מ: לפני מע״מ 1,000, מע״מ 18% 180, סה״כ 1,180; מספר ההצעה הבא 2',/סה״כ לפני מע״מ: 1,000 ₪\nמע״מ 18%: 180 ₪\nסה״כ כולל מע״מ: 1,180 ₪/.test(r[0])&&/1,180/.test(r[1])&&r[2]===2&&r[3].tot===1180,JSON.stringify(r));
 r=await p.evaluate(()=>{const id=S.qts[1].id;qtSheet(1,id);$('qtOk').click();$('qtWork').click();const e=S.entries[S.entries.length-1];return [e.amount]});
 ok('עם מע״מ (הכנסות בלי מע״מ): נרשם הסכום לפני מע״מ',r[0]===1000,JSON.stringify(r));
 r=await p.evaluate(()=>{const n=S.qts.length;qtSheet(1,S.qts[0].id);$('qtDel').click();return [n,S.qts.length,SETK.indexOf('qts')>=0]});
 ok('מחיקת הצעה, וההצעות נשמרות עם ההגדרות (סנכרון)',r[0]===2&&r[1]===1&&r[2],JSON.stringify(r));
 r=await p.evaluate(()=>{const o=expV3();const n=normalizeImport(clean(JSON.parse(JSON.stringify(o))));return [JSON.stringify(n.settings&&n.settings.qts||o.settings&&o.settings.qts||null).length>10]});
 ok('ההצעות נכללות בגיבוי',r[0],JSON.stringify(r));
 await p.close();

 // ===== 3. holidays =====
 p=await at('2026-12-02');
 r=await p.evaluate(()=>{const k=s=>{const a=s.split('-'),h=holOf(new Date(+a[0],a[1]-1,+a[2]));return h?h.k+(h.r?'*':''):''};
   return [k('2026-09-12'),k('2026-09-13'),k('2026-09-21'),k('2026-10-03'),k('2026-12-05'),k('2026-12-12'),k('2026-12-13'),k('2027-03-23'),k('2027-04-22'),k('2027-04-28'),k('2027-05-11'),k('2027-05-12'),k('2027-06-11'),k('2026-04-22'),k('2026-12-02')]});
 ok('חגים: ראש השנה, יום כיפור, שמחת תורה (ימי חג)',r[0]==='ראש השנה*'&&r[1]==='ראש השנה*'&&r[2]==='יום כיפור*'&&r[3]==='שמחת תורה*',JSON.stringify(r));
 ok('חגים: חנוכה 5–12.12.2026, פורים 23.3.2027 (שנה מעוברת)',r[4]==='חנוכה'&&r[5]==='חנוכה'&&r[6]===''&&r[7]==='פורים',JSON.stringify(r));
 ok('חגים: פסח, שביעי של פסח, יום הזיכרון 11.5 ויום העצמאות 12.5.2027, שבועות',r[8]==='פסח*'&&r[9]==='שביעי של פסח*'&&r[10]==='יום הזיכרון'&&r[11]==='יום העצמאות*'&&r[12]==='שבועות*',JSON.stringify(r));
 ok('חגים: יום העצמאות 2026 (22.4) ויום רגיל בלי חג',r[13]==='יום העצמאות*'&&r[14]==='',JSON.stringify(r));
 r=await p.evaluate(()=>{tab='cal';cal=new Date(2026,11,1);render();const d5=[...document.querySelectorAll('#cgrid .d')].find(x=>x.textContent.trim().startsWith('5')&&/חנוכה/.test(x.title||''));return [!!d5,d5&&d5.className,$('holList').hidden,$('holList').textContent]});
 ok('לוח השנה: ימי חנוכה מסומנים, ושורת "חגים החודש: חנוכה 5–12"',r[0]&&/\bhol\b/.test(r[1])&&!r[2]&&/חגים החודש/.test(r[3])&&/חנוכה 5–12/.test(r[3]),JSON.stringify(r));
 r=await p.evaluate(()=>{cal=new Date(2026,8,1);render();const d=[...document.querySelectorAll('#cgrid .d')].filter(x=>/holr/.test(x.className)).map(x=>+x.textContent.trim().match(/^\d+/)[0]);return [d,$('holList').textContent]});
 ok('ספטמבר 2026: ימי חג מסומנים (12, 13, 21, 26) ובשורה ראש השנה 12–13',JSON.stringify(r[0])==='[12,13,21,26]'&&/ראש השנה 12–13/.test(r[1]),JSON.stringify(r));
 r=await p.evaluate(()=>{cal=new Date(2026,10,1);render();return $('holList').hidden});
 ok('חודש בלי חגים (נובמבר 2026): אין שורה',r);
 r=await p.evaluate(()=>{cal=new Date(2026,11,1);setLang('en');tab='cal';render();applyLang('en');const t=$('holList').textContent;setLang('he');return t});
 ok('שמות החגים מתורגמים (באנגלית: Hanukkah)',/Holidays this month/.test(r)&&/Hanukkah/.test(r),r);
 await p.close();

 // ===== layout =====
 p=await at('2026-12-02',360);
 r=await p.evaluate(()=>{S.clients=[{id:1,name:'נוח',phone:'0501234567'}];S.entries=[];S.qts=[];derive();const o=[];tab='cli';CID=1;render();o.push(document.documentElement.scrollWidth<=innerWidth);qtSheet(1);o.push(document.documentElement.scrollWidth<=innerWidth);closeS();ptsSheet();o.push(document.documentElement.scrollWidth<=innerWidth);closeS();tab='cal';cal=new Date(2026,8,1);render();o.push(document.documentElement.scrollWidth<=innerWidth);return o});
 ok('אין גלילה הצידה ב-360px (כרטיס לקוח, הצעת מחיר, מחשבון נקודות, לוח שנה)',r.every(Boolean),JSON.stringify(r));
 await p.close();

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
