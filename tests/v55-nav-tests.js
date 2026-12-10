/* beta.55: Hebrew bottom nav on narrow phones (src/styles/app.css, end of file).
   Before: at 360px "לוח שנה" wrapped to two lines and the bar grew from ~69px to ~88px; at 320px the buttons had
   unequal widths (flex min-width:auto) and the labels ran into each other. Now (Hebrew + bottom bar only): labels stay
   on one line, buttons are equal, and below 375px the bar is tighter. Other languages and the side bar keep the old rules.
   Web fonts are blocked here, so the fallback font is measured; thresholds leave room for that. */
const {chromium}=require('./pw'),path=require('path');
const URL='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','dist','index.html'));
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const measure=async(w,lang,navPos)=>{
  const p=await (await b.newContext({viewport:{width:w,height:740}})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)\.com|supabase\.co/,r=>r.abort());
  await p.goto(URL);await p.waitForTimeout(600);
  const r=await p.evaluate(([lang,navPos])=>{gLocal();window.info=function(){};
   if(lang!=='he')setLang(lang);
   if(navPos)document.documentElement.setAttribute('data-nav',navPos);
   const n=document.getElementById('nav');
   const bs=[...n.querySelectorAll('button')].filter(e=>e.textContent.trim());
   return {lang:document.documentElement.lang,navH:Math.round(n.getBoundingClientRect().height*10)/10,
    widths:bs.map(e=>Math.round(e.getBoundingClientRect().width*10)/10),
    minH:Math.min(...[...n.querySelectorAll('button')].map(e=>e.getBoundingClientRect().height)),
    ovf:bs.filter(e=>e.scrollWidth>e.clientWidth).map(e=>e.textContent.trim()),
    ws:getComputedStyle(bs[0]).whiteSpace,pwr:Math.round(document.getElementById('pwrB').getBoundingClientRect().width)}},[lang,navPos]);
  await p.close();return r};
 for(const w of [360,320]){const H=await measure(w,'he');const d=JSON.stringify(H);
  ok('עברית '+w+'px: השפה היא עברית והתוויות בשורה אחת',H.lang==='he'&&H.ws==='nowrap',d);
  ok('עברית '+w+'px: גובה סרגל הניווט ≤ 70px (לא גדל לשתי שורות)',H.navH<=70,d);
  ok('עברית '+w+'px: כל הכפתורים באותו רוחב (±1px)',Math.max(...H.widths)-Math.min(...H.widths)<=1,d);
  ok('עברית '+w+'px: אף תווית לא חורגת מהכפתור שלה',!H.ovf.length,d);
  ok('עברית '+w+'px: כפתורים בגובה נוח ללחיצה (≥ 44px)',H.minH>=44,d)}
 const S=await measure(320,'he');ok('עברית 320px: כפתור ההפעלה מוקטן ל-52px',S.pwr===52,JSON.stringify(S));
 const B=await measure(400,'he');ok('עברית 400px: כפתור ההפעלה נשאר 58px (רק מתחת ל-375px מצמצמים)',B.pwr===58,JSON.stringify(B));
 const E=await measure(360,'en');const de=JSON.stringify(E);
 ok('אנגלית 360px: התנהגות קודמת (גלישה לשתי שורות מותרת)',E.lang==='en'&&E.ws!=='nowrap',de);
 ok('אנגלית 360px: אף תווית לא חורגת מהכפתור שלה',!E.ovf.length,de);
 const V=await measure(320,'he','right');
 ok('סרגל צד (עברית 320px): הכללים החדשים לא חלים',V.ws!=='nowrap'&&V.pwr===54,JSON.stringify(V));
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
