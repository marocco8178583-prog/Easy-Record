/* v59 design: in the "payment from client" sheet (payClient, src/js/50-payments.js) the scrollable list of work days
   used to shrink to 0px when the sheet was taller than the screen (360x740 with 1–3 open days after the beta.57
   withholding block, 360x640 with 5 days), so the user could not see or untick the days. The list box now keeps
   min-height:44px;flex-shrink:0, rows are ≥44px and the checkboxes are 22px with the brand accent.
   Optional: SHOTS=<dir> [SHOTS_TAG=before|after] saves 360x740 screenshots (light + dark). */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
const tap=async(p,i)=>{try{await p.locator('#sheetBody .pck').nth(i).click({timeout:2500});return true}catch(e){return false}};
const SHOTS=process.env.SHOTS,TAG=process.env.SHOTS_TAG||'after';
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const open=async(vw,vh,days,theme)=>{
  const ctx=await b.newContext({viewport:{width:vw,height:vh},colorScheme:theme||'light'});const p=await ctx.newPage();
  await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForTimeout(700);
  await p.evaluate(([n,theme])=>{gLocal();window.info=function(){};window.cf=function(t,fn){fn()};S.vatOn=false;
   if(theme)document.documentElement.setAttribute('data-theme',theme);
   const y=new Date().getFullYear();S.clients=[{id:1,name:'משרד א'}];S.entries=[];S.pays=[];
   for(let i=0;i<n;i++)S.entries.push({id:100+i,cid:1,date:y+'-01-0'+(i+1),days:1,rate:100*(i+1),amount:100*(i+1)});
   save();render();payClient(1)},[days,theme||'light']);
  await p.waitForTimeout(150);return {p,ctx}};
 const measure=p=>p.evaluate(()=>{const box=document.querySelector('#sheetBody .pck').closest('label').parentElement,br=box.getBoundingClientRect();
   const rows=[].slice.call(box.querySelectorAll('label')),r0=rows[0].getBoundingClientRect(),cb=rows[0].querySelector('.pck').getBoundingClientRect();
   const hit=document.elementFromPoint(r0.left+r0.width/2,Math.min(r0.top+r0.height/2,br.bottom-1));
   return {boxH:Math.round(br.height),hit:!!hit&&rows[0].contains(hit),wh:!!$('pcWo'),
     minRow:Math.round(Math.min.apply(null,rows.map(r=>r.getBoundingClientRect().height))),cbW:Math.round(cb.width),cbH:Math.round(cb.height),
     accent:getComputedStyle(rows[0].querySelector('.pck')).accentColor,brand:getComputedStyle(document.documentElement).getPropertyValue('--brand').trim(),
     noHScroll:document.documentElement.scrollWidth<=innerWidth}});

 for(const [vw,vh] of [[360,740],[360,640],[320,640]])for(const n of [1,3,5]){
  const {p,ctx}=await open(vw,vh,n);
  // scroll the sheet to the list (if the sheet itself scrolls), then measure
  await p.evaluate(()=>document.querySelector('#sheetBody .pck').closest('label').parentElement.scrollIntoView({block:'nearest'}));
  const r=await measure(p);const L=`(${vw}x${vh}, ${n} ימים)`;
  ok(`${L} חסימת ניכוי במקור קיימת, ורשימת הימים לא מתכווצת לאפס (≥44)`,r.wh&&r.boxH>=44,JSON.stringify(r));
  ok(`${L} אפשר ללחוץ על השורה הראשונה`,r.hit,JSON.stringify(r));
  ok(`${L} כל שורה ≥44 פיקסלים, תיבת סימון 22`,r.minRow>=44&&r.cbW===22&&r.cbH===22,JSON.stringify(r));
  ok(`${L} אין גלילה הצידה`,r.noHScroll,JSON.stringify(r));
  await ctx.close()}

 // ticking/unticking really changes which days get paid (real clicks)
 {const {p,ctx}=await open(360,740,3);
  const r0=await measure(p);ok('צבע תיבת הסימון לפי צבע המותג (var(--brand))',r0.brand&&r0.accent!=='auto'&&r0.accent!=='',JSON.stringify(r0));
  const t0=await tap(p,0);
  let r=await p.evaluate(()=>({sum:$('pca').value,checked:[].map.call(document.querySelectorAll('.pck:checked'),x=>+x.value)}));
  ok('לחיצה על היום הראשון מבטלת אותו והסכום מתעדכן ל-500',t0&&r.sum==='500'&&r.checked.join()==='101,102',JSON.stringify(r));
  const t2=await tap(p,2);
  r=await p.evaluate(()=>{const a=$('pca').value;doPayClient(1);const pp=S.pays[0];
   return {a,n:S.pays.length,alloc:pp&&pp.alloc.map(x=>x.eid+':'+x.amt).join(),bl:S.entries.map(e=>e.id+':'+e.bl).join()}});
  ok('נשמר תשלום רק על היום שנשאר מסומן (101: 200)',t2&&r.a==='200'&&r.n===1&&r.alloc==='101:200'&&/100:100/.test(r.bl)&&/101:0/.test(r.bl)&&/102:300/.test(r.bl),JSON.stringify(r));
  await ctx.close()}
 {const {p,ctx}=await open(360,640,5);
  const t0=await tap(p,0);
  const r=await p.evaluate(()=>{doPayClient(1);const pp=S.pays[0];return {alloc:pp&&pp.alloc.map(x=>x.eid).join(),amt:pp&&pp.amount}});
  ok('(360x640, 5 ימים) ביטול היום הראשון בלחיצה – התשלום לא משויך אליו',t0&&r.alloc==='101,102,103,104'&&r.amt===1400,JSON.stringify(r));
  await ctx.close()}

 // dark theme: same layout, checkbox still brand-tinted
 {const {p,ctx}=await open(360,740,3,'dark');const r=await measure(p);
  ok('מצב כהה: הרשימה גלויה, שורות ≥44, בלי גלילה הצידה',r.boxH>=44&&r.hit&&r.minRow>=44&&r.noHScroll,JSON.stringify(r));
  await ctx.close()}

 if(SHOTS){require('fs').mkdirSync(SHOTS,{recursive:true});
  for(const th of ['light','dark']){const {p,ctx}=await open(360,740,3,th);
   await p.screenshot({path:path.join(SHOTS,`payClient-360x740-3days-${th}-${TAG}.png`)});await ctx.close()}}

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
