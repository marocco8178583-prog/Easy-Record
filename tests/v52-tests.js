/* beta.52: sign-in screen (Tamar design review): a hint says why "כניסה" is disabled, "כניסה עם קוד" is a secondary
   button of at least 44px, and the gate's main buttons are orange (#c2410c) with white text (contrast >= 4.5:1). */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
const lum=c=>{const v=c.match(/\d+(\.\d+)?/g).slice(0,3).map(x=>{x=x/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 for(const scheme of ['light','dark']){
  const p=await (await b.newContext({colorScheme:scheme,viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForTimeout(700);
  let r=await p.evaluate(()=>{const h=document.getElementById('gHint');return [!!document.getElementById('gate')&&!document.getElementById('gate').hidden,h.hidden,h.textContent,document.getElementById('gIn').disabled]});
  ok(scheme+': לפני סימון "אני לא רובוט" – הכפתור כבוי ומופיע הסבר',r[0]&&r[3]&&!r[1]&&r[2].includes('אני לא רובוט'),JSON.stringify(r));
  await p.click('#gBot');await p.waitForTimeout(200);
  r=await p.evaluate(()=>{const i=document.getElementById('gIn'),cs=getComputedStyle(i);return [document.getElementById('gHint').hidden,i.disabled,cs.backgroundColor,cs.color]});
  ok(scheme+': אחרי הסימון – הכפתור פעיל וההסבר נעלם',r[0]&&!r[1],JSON.stringify(r));
  ok(scheme+': כפתור "כניסה" כתום עם טקסט לבן בניגודיות 4.5:1 לפחות',/194, 65, 12/.test(r[2])&&cr(r[2],r[3])>=4.5,r[2]+' / '+r[3]+' = '+cr(r[2],r[3]).toFixed(2));
  r=await p.evaluate(()=>{const a=document.getElementById('gToOtp'),q=a.getBoundingClientRect(),cs=getComputedStyle(a);return [q.height,q.width,cs.borderTopWidth,cs.borderTopStyle]});
  ok(scheme+': "כניסה עם קוד" הוא כפתור משני בגובה 44px לפחות, עם מסגרת',r[0]>=44&&r[1]>200&&parseFloat(r[2])>=1&&r[3]==='solid',JSON.stringify(r));
  r=await p.evaluate(()=>{gMode('otp');const a=document.getElementById('gToOtp'),h=document.getElementById('gHint');return [a.hidden,getComputedStyle(a).display,document.getElementById('gOt').disabled,h.hidden]});
  ok(scheme+': במצב "כניסה עם קוד" הכפתור המשני מוסתר, וההסבר מופיע עד הסימון',r[0]&&r[1]==='none'&&r[2]===!r[3],JSON.stringify(r));
  await p.close()}
 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
