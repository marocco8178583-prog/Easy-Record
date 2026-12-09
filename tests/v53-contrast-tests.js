/* beta.53: light-theme contrast fixes in src/styles/app.css (WCAG AA).
   Before: secondary text --mute #5d716e on --bg was 4.49:1, red text --owe #d32f2f on its banner --owebg was 4.36:1,
   and the focus ring #db8c43 on --bg was 2.32:1 (non-text needs 3:1). Now --mute #586b68, --owe #c62828 and a --focus
   token: #c06a20 in light, #db8c43 (unchanged) in dark. Ratios are computed from the browser's computed styles. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const measure=async(scheme,theme)=>{
  const p=await (await b.newContext({colorScheme:scheme,viewport:{width:360,height:740}})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForTimeout(700);
  const r=await p.evaluate(theme=>{gLocal();window.info=function(){};
   if(theme)document.documentElement.setAttribute('data-theme',theme);else document.documentElement.removeAttribute('data-theme');
   const rgb=c=>{const d=document.createElement('i');d.style.color=c;document.body.appendChild(d);const v=getComputedStyle(d).color;d.remove();return v.match(/[\d.]+/g).slice(0,3).map(Number)};
   const lum=a=>{const f=a.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*f[0]+0.7152*f[1]+0.0722*f[2]};
   const cr=(x,y)=>{const a=lum(rgb(x)),b=lum(rgb(y));return +((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)).toFixed(2)};
   const V=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
   const inp=document.createElement('input');inp.id='v53probe';document.body.appendChild(inp);
   return {mute:cr(V('--mute'),V('--bg')),owe:cr(V('--owe'),V('--owebg')),oweCard:cr(V('--owe'),V('--card')),
     focusVar:V('--focus'),focusBg:cr(V('--focus'),V('--bg')),focusCard:cr(V('--focus'),V('--card'))}},theme);
  await p.focus('#v53probe');await p.keyboard.press('Shift');
  r.outline=await p.evaluate(()=>{const s=getComputedStyle(document.getElementById('v53probe'));return s.outlineColor+' '+s.outlineStyle+' '+s.outlineWidth});
  await p.close();return r};
 const L=await measure('light','light');
 ok('בהיר: טקסט משני (--mute) על הרקע ≥ 4.5:1',L.mute>=4.5,JSON.stringify(L));
 ok('בהיר: טקסט אדום (--owe) על רקע הבאנר (--owebg) ≥ 4.5:1',L.owe>=4.5&&L.oweCard>=4.5,JSON.stringify(L));
 ok('בהיר: מסגרת הפוקוס בולטת ≥ 3:1 מול הרקע ומול כרטיס לבן',L.focusBg>=3&&L.focusCard>=3,JSON.stringify(L));
 ok('בהיר: שדה בפוקוס מקבל בפועל את צבע הפוקוס החדש (#c06a20)',/rgb\(192, 106, 32\) solid 2px/.test(L.outline),L.outline);
 const S=await measure('light',null);
 ok('ברירת מחדל של המערכת (בהיר): אותם ערכים',S.focusVar==='#c06a20'&&S.mute>=4.5&&S.owe>=4.5,JSON.stringify(S));
 for(const [lbl,sc,th] of [['כהה (נבחר)','light','dark'],['כהה (לפי המערכת)','dark',null]]){const D=await measure(sc,th);
  ok(lbl+': מסגרת הפוקוס נשארת #db8c43 ובולטת ≥ 3:1',D.focusVar==='#db8c43'&&D.focusBg>=3&&/rgb\(219, 140, 67\)/.test(D.outline),JSON.stringify(D));
  ok(lbl+': טקסט משני ואדום עדיין ≥ 4.5:1',D.mute>=4.5&&D.owe>=4.5,JSON.stringify(D))}
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
