/* beta.61:
   #24     large text (S.fs 1.15/1.3) on a narrow phone: the bottom bar labels overlapped. fsFit() scales the bar back there.
   #27/#38 the header: the title could draw under the mic button (360px, fallback font) and the row was crowded at 320px.
   #25     "מס׳" in the quote lists stayed Hebrew in English/Arabic; now it is its own span and translated.
   #37     Arabic "12 أيام" -> "12 يومًا" (11-99 take the singular). */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];const log=[];
 const measure=p=>p.evaluate(()=>{const r=e=>{const x=e.getBoundingClientRect();return {l:+x.left.toFixed(1),r:+x.right.toFixed(1),t:+x.top.toFixed(1),b:+x.bottom.toFixed(1),h:+x.height.toFixed(1)}};
   const ov=(a,c)=>Math.min(a.r,c.r)-Math.max(a.l,c.l)>0.5&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>0.5;
   const br=document.querySelector('main .brand'),logo=br.querySelector('.logoI'),sp=br.querySelector(':scope>span'),t=sp.querySelector('b'),mic=$('vcBtn'),sy=$('syn');
   const H={logo:r(logo),sp:r(sp),t:r(t),mic:r(mic),sy:r(sy),br:r(br)};
   const nav=document.querySelector('nav'),bs=[...nav.querySelectorAll('button')].filter(x=>x.offsetParent);const NR=bs.map(r);let navOv=false;
   for(let i=0;i<NR.length;i++)for(let j=i+1;j<NR.length;j++)if(ov(NR[i],NR[j]))navOv=true;
   const clip=bs.filter(x=>!x.classList.contains('pwr')&&x.scrollWidth>x.clientWidth+1).map(x=>x.textContent.trim());
   const cs=getComputedStyle(sy);H.syn={mw:cs.minWidth,fs:cs.flexShrink,fb:cs.flexBasis,mx:cs.maxWidth,txt:sy.textContent,sw:sy.scrollWidth};H.cut=t.scrollWidth>t.clientWidth+1;H.main=r(document.querySelector('main'));
   return {hdr:{titleMic:ov(H.t,H.mic),logoTitle:ov(H.logo,H.sp),titleSyn:sy.textContent?ov(H.sp,H.sy):false,synMic:sy.textContent?ov(H.sy,H.mic):false,
     over:br.scrollWidth>br.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,tall:H.br.h>H.logo.h*1.6,H},
     nav:{ov:navOv,clip,over:nav.scrollWidth>nav.clientWidth+1,z:nav.style.zoom,bz:br.style.zoom,NR:NR.map(x=>[x.l,x.r])}}});
 for(const w of [320,360,390,500]){
  const ctx=await b.newContext({viewport:{width:w,height:760}});await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{gLocal();render()});await p.waitForTimeout(200);
  for(const fs of [1,1.15,1.3]){
   if(w===500&&fs!==1.3)continue;
   await p.evaluate(f=>{S.fs=f;save();applyFs();render()},fs);await p.waitForTimeout(250);
   const m=await measure(p);log.push(`${w}px fs=${fs}: `+JSON.stringify({z:m.nav.z,bz:m.nav.bz,clip:m.nav.clip,nav:m.nav.NR,H:m.hdr.H}));
   ok(`(${w}px, טקסט ×${fs}) #24 הכפתורים בסרגל התחתון לא חופפים ושום תווית לא נחתכת`,!m.nav.ov&&!m.nav.clip.length&&!m.nav.over,JSON.stringify(m.nav));
   ok(`(${w}px, טקסט ×${fs}) #27/#38 בכותרת: הלוגו, הכותרת, המיקרופון והסטטוס לא חופפים`,!m.hdr.titleMic&&!m.hdr.logoTitle&&!m.hdr.titleSyn&&!m.hdr.synMic,JSON.stringify(m.hdr));
   ok(`(${w}px, טקסט ×${fs}) #27 הכותרת בשורה אחת ולא חורגת מהרוחב`,!m.hdr.over&&!m.hdr.tall,JSON.stringify(m.hdr));
   ok(`(${w}px, טקסט ×${fs}) #27 השם Easy Record מוצג במלואו, בלי חיתוך`,!m.hdr.H.cut,JSON.stringify(m.hdr.H.t));
  }
  if(w===360){
   const z=await p.evaluate(()=>{S.fs=1.3;applyFs();return {n:document.querySelector('nav').style.zoom,h:document.querySelector('main .brand').style.zoom}});
   ok('(360px) #24 בטקסט ×1.3 הסרגל והכותרת חוזרים לגודל רגיל (zoom 0.769)',z.n==='0.769'&&z.h==='0.769',JSON.stringify(z));
   const s=await p.evaluate(()=>{S.navPos='right';applyNav();const a=document.querySelector('nav').style.zoom;S.navPos='bottom';applyNav();const c=document.querySelector('nav').style.zoom;S.fs=1;applyFs();
     return {side:a,back:c,normal:document.querySelector('nav').style.zoom+'|'+document.querySelector('main .brand').style.zoom}});
   ok('#24 סרגל בצד לא משתנה; חזרה לסרגל תחתון מחזירה את ההתאמה; בטקסט רגיל אין zoom',s.side===''&&s.back==='0.769'&&s.normal==='|',JSON.stringify(s));
  }
  await ctx.close();
 }
 // wide screen with large text: everything keeps the full size
 {const ctx=await b.newContext({viewport:{width:1100,height:800}});await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForTimeout(700);
  const z=await p.evaluate(()=>{gLocal();S.fs=1.3;applyFs();return document.querySelector('nav').style.zoom+'|'+document.querySelector('main .brand').style.zoom});
  ok('(1100px) #24 במסך רחב הטקסט הגדול נשאר גדול גם בסרגל ובכותרת',z==='|',z);
  // resize from wide to narrow recomputes
  await p.setViewportSize({width:360,height:760});await p.waitForTimeout(300);
  const z2=await p.evaluate(()=>document.querySelector('nav').style.zoom);
  ok('#24 שינוי רוחב החלון מחשב מחדש',z2==='0.769',z2);
  // #25 quote number translated
  const q=await p.evaluate(()=>{S.fs=1;applyFs();window.info=function(){};S.clients=[{id:1,name:'Dana'}];
    S.qts=[{id:5,n:3,cid:1,d:today(),t:'Kitchen',it:[{d:'x',q:1,u:'job',p:500}],st:'open'},{id:6,n:4,cid:1,d:today(),it:[{d:'y',q:1,u:'job',p:300}],st:'ok'}];save();
    const out={};for(const l of ['en','ar','he']){setLang(l);tab='pay';render();applyLang(l);const pipe=($('qtPipe')||{}).textContent||'';const card=document.createElement('div');card.innerHTML=qtBlock(cl(1));document.body.appendChild(card);applyLang(l);out[l]={pipe,card:card.textContent};card.remove()}
    setLang('he');return out});
  ok('#25 באנגלית: "No. 3" בכרטיס הצעות המחיר הפתוחות ובכרטיס הלקוח, בלי "מס׳"',/No\. 3/.test(q.en.pipe)&&/No\. 3/.test(q.en.card)&&!/מס׳/.test(q.en.pipe+q.en.card),JSON.stringify(q.en));
  ok('#25 בערבית: "رقم 3" בשני הכרטיסים',/رقم 3/.test(q.ar.pipe)&&/رقم 3/.test(q.ar.card)&&!/מס׳/.test(q.ar.pipe+q.ar.card),JSON.stringify(q.ar));
  ok('#25 בעברית לא השתנה: "מס׳ 3"',/מס׳ 3/.test(q.he.pipe)&&/מס׳ 3/.test(q.he.card),JSON.stringify(q.he));
  // #37 Arabic day counts
  const a=await p.evaluate(()=>({d12:trT(' 12 ימים','ar'),d7:trT(' 7 ימים','ar'),d0:trT('0 ימים','ar'),d11:arDays('11 أيام'),d99:arDays('99 أيام'),d100:arDays('100 أيام'),d102:arDays('102 أيام'),d103:arDays('103 أيام'),d111:arDays('111 أيام'),en:trT(' 12 ימים','en')}));
  ok('#37 בערבית: 12 يومًا, 11 يومًا, 99 يومًا',a.d12===' 12 يومًا'&&a.d11==='11 يومًا'&&a.d99==='99 يومًا',JSON.stringify(a));
  ok('#37 בערבית: 3-10 נשארים أيام, 0 לא השתנה',a.d7===' 7 أيام'&&a.d0==='0 أيام'&&a.d103==='103 أيام',JSON.stringify(a));
  ok('#37 בערבית: 100 ו-102 يوم, 111 يومًا; אנגלית לא השתנתה',a.d100==='100 يوم'&&a.d102==='102 يوم'&&a.d111==='111 يومًا'&&a.en===' 12 days',JSON.stringify(a));
  await ctx.close()}
 ok('אין שגיאות בדף',!errs.length,errs.join(' | '));
 await b.close();
 log.forEach(x=>console.log('  · '+x.slice(0,900)));
 let f=0;R0.forEach(([n,c,d])=>{if(!c)f++;console.log((c?'PASS':'FAIL')+' '+n+(c?'':' :: '+String(d).slice(0,700)))});
 console.log(`\n${R0.length-f}/${R0.length} passed`);process.exit(f?1:0)})();
