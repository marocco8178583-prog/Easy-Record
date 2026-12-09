/* beta.52 (design check by תמר): 44px touch targets on the sign-in screen and header icon buttons,
   and a single "local only" status instead of "saved locally" + "local only" (src/js/30-sync.js, src/styles/app.css). */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const p=await (await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 const h=(sel)=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]}),sel);
 let r=await h('#gLinks a,#gToOtp,#gLocal,#gLegal a');
 ok('מסך הכניסה: כל הקישורים בגובה 44 לפחות',r.length>=5&&r.every(x=>x[1]>=44),JSON.stringify(r));
 r=await h('#gBotW');ok('"אני לא רובוט": השורה בגובה 44 לפחות',!r.length||r.every(x=>x[1]>=44),JSON.stringify(r));
 await p.evaluate(()=>gLocal());await p.waitForTimeout(600);
 r=await h('#vcBtn');ok('כפתור פקודה קולית 44x44 לפחות',r.length===1&&r[0][0]>=44&&r[0][1]>=44,JSON.stringify(r));
 r=await p.evaluate(()=>{LOC='ok';renderStatus();return $('syn').innerHTML});
 ok('בלי ענן: מוצגת שורה אחת "מקומי בלבד (ללא ענן)" בלי "נשמר מקומית"',r==='מקומי בלבד (ללא ענן)',r);
 r=await p.evaluate(()=>{LOC='err';renderStatus();const x=$('syn').innerHTML;LOC='ok';renderStatus();return x});
 ok('שגיאת שמירה מקומית עדיין מוצגת גם בלי ענן',/שגיאת שמירה מקומית/.test(r),r);
 r=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok('אין גלילה לרוחב במסך 390',!r,'');
 await p.close();
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
