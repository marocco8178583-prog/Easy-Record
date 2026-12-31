/* design 27.12: amounts were breaking into two lines ("6,586.10" on one line, "₪" alone under it) on 320/360px phones,
   and a 6-digit amount made the whole dashboard scroll sideways at 320px. nis() is unchanged (normal space);
   the fix is CSS at the end of src/styles/app.css (+ --n set in kp(), k() and heroFit() for the font size).
   Checks: at 320 and 360, light and dark, with large amounts (6–7 digits) and a long client name –
   no sideways scroll on the dashboard, pay ("לפי לקוחות" + work-day cards) and clients screens; every .amt/.owe
   (and the pay hero amounts) is on one line and stays inside its card; the long name wraps instead of the amount. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
const LONG='חברת הבנייה והשיפוצים המאוחדת של צפון הארץ בע״מ';
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const measure=p=>p.evaluate(()=>{
   const lines=el=>{const fs=parseFloat(getComputedStyle(el).fontSize)||16,tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ts=[];let n;
     while((n=tw.nextNode())){if(!n.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(n);[].forEach.call(r.getClientRects(),x=>{if(x.width>0.5)ts.push(x.top+x.height/2)})}
     ts.sort((a,c)=>a-c);let k=ts.length?1:0;for(let i=1;i<ts.length;i++)if(ts[i]-ts[i-1]>fs*0.6)k++;return k};
   const vis=el=>el.offsetParent!==null&&el.getClientRects().length;
   const els=[...document.querySelectorAll('.amt,.owe,.hero .big,.hero .row b,.kpis b')].filter(vis).filter(el=>/₪/.test(el.textContent));
   const two=els.filter(el=>lines(el)>1).map(el=>el.textContent.trim());
   const out=els.filter(el=>{const c=el.parentElement.closest('.card,.hero,.kpis>div');if(!c)return false;const a=el.getBoundingClientRect(),r=c.getBoundingClientRect();return a.left<r.left-1||a.right>r.right+1}).map(el=>el.textContent.trim());
   const nm=[...document.querySelectorAll('b')].filter(vis).find(el=>el.textContent.indexOf('חברת הבנייה')===0);
   return {sw:document.documentElement.scrollWidth,iw:innerWidth,n:els.length,two,out,nameLines:nm?lines(nm):0}});
 for(const w of [320,360])for(const theme of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:w,height:w===320?640:740},colorScheme:theme});await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForTimeout(700);
  await p.evaluate(([theme,LONG])=>{gLocal();window.info=function(){};S.theme=theme;S.vatOn=false;
   const n=new Date(),y=n.getFullYear(),m=String(n.getMonth()+1).padStart(2,'0');
   S.clients=[{id:1,name:'דני כהן'},{id:2,name:LONG},{id:3,name:'Supercalifragilisticexpialidocious_Industries_Ltd'}];
   S.entries=[{id:11,cid:1,date:y+'-'+m+'-01',days:1,rate:204000,amount:204000},{id:12,cid:2,date:y+'-'+m+'-02',days:1,rate:1234567.89,amount:1234567.89},
     {id:13,cid:3,date:y+'-'+m+'-03',days:1,rate:850,amount:850},{id:14,cid:1,date:y+'-'+m+'-04',days:1,rate:6586.1,amount:6586.1}];
   S.pays=[{id:21,date:y+'-'+m+'-04',amt:6586.1,cid:1,alloc:[{eid:14,amt:6586.1}]}];
   save();applyTheme();OP={1:true,2:true,3:true};render()},[theme,LONG]);
  const screens=[['דשבורד',()=>{tab='dash';render()}],['שכר – לפי לקוחות',()=>{tab='pay';PSUB='in';filt='unpaid';render()}],['שכר – הכל',()=>{tab='pay';PSUB='in';filt='all';render()}],
    ['לקוחות',()=>{tab='cli';CID=null;render()}],['כרטיס לקוח',()=>{tab='cli';openC(2)}],['היום',()=>{tab='clock';render()}]];
  for(const [name,fn] of screens){
   await p.evaluate(fn);await p.waitForTimeout(200);const m=await measure(p);const tag=`(${w}px, ${theme==='light'?'בהיר':'כהה'}) ${name}:`;
   ok(`${tag} אין גלילה הצידה`,m.sw<=m.iw,JSON.stringify(m));
   ok(`${tag} כל סכום (${m.n}) בשורה אחת – ה-₪ לא יורד לשורה נפרדת`,m.n>0&&!m.two.length,JSON.stringify(m.two));
   ok(`${tag} אף סכום לא יוצא מהכרטיס`,!m.out.length,JSON.stringify(m.out));
   if(name==='שכר – לפי לקוחות')ok(`${tag} השם הארוך עובר שורה (במקום הסכום)`,m.nameLines>1,String(m.nameLines));
  }
  // dashboard tiles: a 10-character amount keeps a readable size, 24px is still the maximum
  if(theme==='light'){const f=await p.evaluate(()=>{tab='dash';render();return [...document.querySelectorAll('#v-dash .kp>.amt')].map(e=>[e.textContent,parseFloat(getComputedStyle(e).fontSize)])});
   const short=f.find(x=>x[0]==='6,586.10 ₪');
   ok(`(${w}px) אריחי הדשבורד: "6,586.10 ₪" לפחות 16px, ואף אריח לא מעל 24px`,short&&short[1]>=16&&f.every(x=>x[1]<=24),JSON.stringify(f))}
  await ctx.close()}
 // wide screen: tiles and the pay hero keep their full size
 {const ctx=await b.newContext({viewport:{width:1280,height:800}});await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForTimeout(700);
  const f=await p.evaluate(()=>{gLocal();S.clients=[{id:1,name:'דני'}];S.entries=[{id:1,cid:1,date:today(),days:1,rate:6586.1,amount:6586.1}];S.pays=[];save();
    tab='dash';render();const t=[...document.querySelectorAll('#v-dash .kp>.amt')].map(e=>parseFloat(getComputedStyle(e).fontSize));
    tab='pay';PSUB='in';render();return {t,hero:parseFloat(getComputedStyle($('owed')).fontSize),row:parseFloat(getComputedStyle($('got')).fontSize)}});
  ok('(1280px) במחשב הגדלים לא השתנו: אריחים 24px, סכום ראשי 44px, שורת הסיכום 19px',f.t.length&&f.t.every(x=>x===24)&&f.hero===44&&f.row===19,JSON.stringify(f));
  await ctx.close()}
 ok('אין שגיאות בדף',!errs.length,errs.join(' | '));
 await b.close();
 let f=0;R0.forEach(([n,c,d])=>{if(!c)f++;console.log((c?'PASS':'FAIL')+' '+n+(c?'':' :: '+String(d).slice(0,700)))});
 console.log(`\n${R0.length-f}/${R0.length} passed`);process.exit(f?1:0)})();
