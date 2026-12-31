/* beta.63 bug: credit points were not tied to a year. ptsUse saved one number (S.txPts) and taxPts used it for every year,
   so from 1.1.2027 the 2027 tax card used the 2026 points (children a year older, 2026 reserve days and degree year) without a word.
   Now ptsUse also saves S.ptsY (the year computed for); the tax card shows a note + button in a later year, and the calculator
   opened in a later year clears reserve days / degree / discharged soldier in the form only. src/js/67zzb-v49.js, 61-tax.js.
   Pages run with a fake clock. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const pg=async D=>{const p=await (await b.newContext()).newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.addInitScript(D=>{const _R=Date,_T=new _R(D+'T10:00:00').getTime()-_R.now();class FD extends _R{constructor(...a){super(...(a.length?a:[_R.now()+_T]))}static now(){return _R.now()+_T}};window.Date=FD},D);
   await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();window.info=function(){};window.okSave=function(){}});return p};
 /* mother, a child born 2026 and one born 2021, 35 reserve days, bachelor's degree year, discharged soldier */
 const Q={sex:'f',kids:[2026,2021],single:false,deg:'ba',sol:'2',res:35};
 const dash=p=>p.evaluate(()=>{tab='dash';render();const n=document.getElementById('taxPtsOld'),bt=document.getElementById('taxPtsBtn');
   return {note:n?n.textContent:'',h:bt?bt.getBoundingClientRect().height:0,ptsY:S.ptsY,txPts:S.txPts}});

 /* 1. 2026: calculator used -> ptsY=2026, no note, the form keeps every answer */
 let p=await pg('2026-12-20');
 let r=await p.evaluate(q=>{S.ptsQ=JSON.parse(JSON.stringify(q));ptsSheet();const f=[$('ptRes').value,$('ptDeg').value,$('ptSol').value,!!$('ptOld')];ptsUse();return {f,ptsY:S.ptsY,txPts:S.txPts,c26:ptsCalc(ptsQ(),2026).t}},Q);
 ok('2026: שימוש במחשבון שומר את השנה (ptsY=2026)',r.ptsY===2026&&r.txPts===r.c26,JSON.stringify(r));
 ok('2026: הטופס שומר ימי מילואים, תואר וחייל משוחרר כמו קודם, בלי הערה',r.f[0]==='35'&&r.f[1]==='ba'&&r.f[2]==='2'&&!r.f[3],JSON.stringify(r.f));
 const s26=await p.evaluate(()=>JSON.stringify({ptsQ:S.ptsQ,txPts:S.txPts,ptsY:S.ptsY}));
 r=await dash(p);ok('2026: אין הערה בכרטיס המס',!r.note,JSON.stringify(r));
 r=await p.evaluate(()=>[SETK.indexOf('ptsY')>=0,DEFSET.ptsY===0,setCont().ptsY]);
 ok('ptsY נשמר עם ההגדרות (SETK, DEFSET) ומסתנכרן',r[0]&&r[1]&&r[2]===2026,JSON.stringify(r));
 await p.close();

 /* 2. 15.1.2027 with the 2026 points: note + button that opens the calculator */
 p=await pg('2027-01-15');
 r=await p.evaluate(s=>{Object.assign(S,JSON.parse(s));return {use:taxPts(),c27:ptsCalc(ptsQ(),2027).t}},s26);
 ok('שחזור: ב-2027 החישוב עדיין לפי הנקודות של 2026 (בלי חישוב אוטומטי)',r.use!==r.c27,JSON.stringify(r));
 r=await dash(p);
 ok('15.1.2027 עם ptsY=2026: יש הערה "חושבו ל-2026"',/נקודות הזיכוי חושבו ל-2026/.test(r.note),JSON.stringify(r));
 ok('כפתור העדכון בגובה 44px לפחות',r.h>=44,r.h);
 r=await p.evaluate(()=>{const m=taxPtsMsg(2026);setLang('en');const t=trT(m,'en'),bt=trT('עדכון נקודות הזיכוי','en');setLang('he');return [t,bt]});
 ok('ההערה מתורגמת (אנגלית)',/calculated for 2026/.test(r[0])&&r[1]==='Update credit points',JSON.stringify(r));
 r=await p.evaluate(()=>{$('taxPtsBtn').click();return {open:!$('sheet').hidden,old:$('ptOld')?$('ptOld').textContent:'',res:$('ptRes').value,deg:$('ptDeg').value,sol:$('ptSol').value,sex:$('ptSex').value,kids:document.querySelectorAll('#ptKids input').length,saved:S.ptsQ.res+'/'+S.ptsQ.deg+'/'+S.ptsQ.sol}});
 ok('הכפתור פותח את המחשבון עם הערה על נתוני 2026',r.open&&/2026/.test(r.old)&&/מילואים/.test(r.old),JSON.stringify(r));
 ok('בטופס: ימי מילואים מאופסים, תואר וחייל משוחרר לא מסומנים; מין וילדים נשארים',r.res===''&&r.deg===''&&r.sol===''&&r.sex==='f'&&r.kids===2,JSON.stringify(r));
 ok('האיפוס רק בטופס: לא נשמר לפני "שימוש"',r.saved==='35/ba/2',r.saved);
 r=await p.evaluate(()=>{closeS();ptsSheet();ptsUse();return {ptsY:S.ptsY,txPts:S.txPts,c27:ptsCalc(ptsQ(),2027).t,res:S.ptsQ.res}});
 ok('אחרי שימוש מחדש ב-2027: ptsY=2027 והנקודות לפי 2027',r.ptsY===2027&&r.txPts===r.c27&&r.res===0,JSON.stringify(r));
 r=await dash(p);ok('אחרי שימוש מחדש: ההערה נעלמה',!r.note,JSON.stringify(r));
 r=await p.evaluate(()=>{ptsSheet();const a=[!!$('ptOld'),$('ptRes').value];closeS();return a});
 ok('פתיחה חוזרת ב-2027 (ptsY=2027): בלי הערה ובלי איפוס',!r[0],JSON.stringify(r));

 /* 3. points typed by hand (no ptsY, no calculator answers): no note, as before */
 r=await p.evaluate(()=>{S.ptsY=0;S.ptsQ={};S.txPts=5;return 1});r=await dash(p);
 ok('משתמש בלי ptsY (הזין נקודות ידנית): אין הערה',!r.note&&r.txPts===5,JSON.stringify(r));
 /* 4. saved by the calculator before this fix (answers, no ptsY, points match 2026) -> treated as 2026 */
 await p.evaluate(q=>{S.ptsY=undefined;delete S.ptsY;S.ptsQ=JSON.parse(JSON.stringify(q));S.txPts=Math.min(20,ptsCalc(ptsQ(),2026).t)},Q);r=await dash(p);
 ok('חושב במחשבון לפני התיקון (יש תשובות, אין ptsY): יש הערה ל-2026',/2026/.test(r.note),JSON.stringify(r));
 await p.evaluate(()=>{S.txPts=3});r=await dash(p);
 ok('תשובות ישנות אבל מספר שהוקלד ידנית: אין הערה',!r.note,JSON.stringify(r));
 /* 5. a manual edit after the calculator drops the year */
 await p.evaluate(()=>{S.ptsY=2026;S.txPts=Math.min(20,ptsCalc(ptsQ(),2026).t);tab='set';render();const i=$('stxp');i.value='6';i.dispatchEvent(new Event('change'))});r=await dash(p);
 ok('שינוי ידני בהגדרות אחרי המחשבון: ptsY נמחק ואין הערה',!r.note&&!r.ptsY&&r.txPts===6,JSON.stringify(r));
 await p.close();

 /* 6. QA 27.12: in 2027 the tax notes (rates not updated yet, points from 2026) wrap on a narrow phone, no sideways scroll */
 for(const W of [320,360]){p=await pg('2027-01-15');await p.setViewportSize({width:W,height:740});
  await p.evaluate(q=>{S.ptsY=2026;S.ptsQ=JSON.parse(JSON.stringify(q));S.txPts=Math.min(20,ptsCalc(ptsQ(),2026).t);S.txOn=true},Q);
  r=await dash(p);const sw=await p.evaluate(()=>{const ids=['taxStale','taxPtsOld'],o={sw:document.documentElement.scrollWidth,iw:innerWidth};
   ids.forEach(i=>{const e=document.getElementById(i);if(e){const c=e.closest('.card')||e.parentElement;o[i]=Math.round(e.getBoundingClientRect().width)<=Math.round(c.getBoundingClientRect().width)}});return o});
  ok('2027, רוחב '+W+': הערות המס עוברות שורה ואין גלילה הצידה',/2026/.test(r.note)&&sw.sw<=sw.iw&&sw.taxPtsOld!==false&&sw.taxStale!==false,JSON.stringify(sw));
  r=await p.evaluate(()=>{ptsSheet();const e=$('ptOld'),s=$('sheet');const o={old:!!e,ew:e?e.scrollWidth:0,cw:e?e.clientWidth:0};closeS();return o});
  ok('2027, רוחב '+W+': הודעת האיפוס במחשבון לא נחתכת',r.old&&r.ew<=r.cw+1,JSON.stringify(r));
  await p.close()}

 ok('אין שגיאות בדף',!errs.length,errs.join(' | '));
 await b.close();
 let f=0;R0.forEach(([n,c,d])=>{if(!c)f++;console.log((c?'PASS':'FAIL')+' '+n+(c?'':' :: '+String(d).slice(0,700)))});
 console.log(`\n${R0.length-f}/${R0.length} passed`);process.exit(f?1:0)})();
