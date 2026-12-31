/* ---- beta.49: credit-points calculator (S.ptsQ -> S.txPts), quotes for clients (S.qts), Israeli holidays in the calendar.
   Hooks: settings button #ptsBtn (index.template.html), client card (rDet in 70-ui.js), rCal in 70-ui.js and #holList. ---- */

/* ---------- 1. credit points (נקודות זיכוי) ----------
   2026 rules as published (Meitav / Indigo tables, Nov 2026): man 2.25, woman 2.75; per child by age in the tax year:
   birth year 2.5, ages 1-2 4.5, age 3 3.5, ages 4-5 2.5 (both parents), ages 6-17 mother 2 / father 1, age 18 mother 0.5.
   Single parent +1. Degree (in an eligible year): bachelor 1, master 0.5, professional certificate 1. Discharged soldier
   (3 years after discharge): full service 2, shorter (a year or more) 1. Combat reservist, days in the previous year:
   30-39 0.5, 40-49 0.75, 50+ 1 and +0.25 per 5 days, up to 4. An estimate: not a tax ruling. */
function ptsChild(age,mom){if(age<0||age>18)return 0;if(age===0)return 2.5;if(age<=2)return 4.5;if(age===3)return 3.5;if(age<=5)return 2.5;if(age<=17)return mom?2:1;return mom?0.5:0}
function ptsRes(d){d=+d||0;if(d<30)return 0;if(d<40)return 0.5;if(d<50)return 0.75;return Math.min(4,1+Math.floor((d-50)/5)*0.25)}
function ptsQ(){var q=S.ptsQ&&typeof S.ptsQ==='object'?S.ptsQ:{};return {sex:q.sex==='f'?'f':'m',kids:(Array.isArray(q.kids)?q.kids:[]).map(function(x){return +x}).filter(function(x){return x>=1900&&x<=2100}),single:!!q.single,deg:['ba','ma','cert'].indexOf(q.deg)>=0?q.deg:'',sol:q.sol==='2'||q.sol==='1'?q.sol:'',res:Math.max(0,Math.min(366,Math.round(+q.res||0)))}}
function ptsCalc(q,y){y=y||new Date().getFullYear();var mom=q.sex==='f',l=[['תושב/ת ישראל'+(mom?' (אישה)':''),mom?2.75:2.25]];
  q.kids.forEach(function(b){var a=y-b,p=ptsChild(a,mom);if(p)l.push(['ילד/ה '+(a===0?'שנולד/ה השנה':'בגיל '+a),p])});
  if(q.single&&q.kids.some(function(b){return y-b>=0&&y-b<=18}))l.push(['הורה יחיד',1]);
  if(q.deg)l.push([{ba:'תואר ראשון',ma:'תואר שני',cert:'תעודת מקצוע'}[q.deg],{ba:1,ma:0.5,cert:1}[q.deg]]);
  if(q.sol)l.push(['חייל/ת משוחרר/ת',+q.sol]);
  var r=ptsRes(q.res);if(r)l.push(['מילואים כלוחם ('+q.res+' ימים)',r]);
  return {l:l,t:Math.round(l.reduce(function(a,x){return a+x[1]},0)*100)/100}}
var PTSQ=null,PTSOLD=0;
/* S.ptsY = the year the calculator computed S.txPts for (set by ptsUse). Opened in a later year: reserve days, degree and
   discharged-soldier answers belong to that year, so they are cleared in the form only (saved on "use") and the user marks them again. */
/* the year the points were computed for. Saved before S.ptsY existed (beta.49-62, December 2026): the answers are there and
   the points still match them for 2026 -> 2026. Points typed by hand (no answers, or a different number) -> 0. */
function ptsYr(){var y=+S.ptsY||0;if(y)return y;var q=S.ptsQ;if(!q||typeof q!=='object'||!Object.keys(q).length)return 0;
  return taxPts()===Math.min(20,ptsCalc(ptsQ(),2026).t)?2026:0}
function ptsSheet(){PTSQ=ptsQ();var py=ptsYr();PTSOLD=py&&py<new Date().getFullYear()?py:0;if(PTSOLD){PTSQ.res=0;PTSQ.deg='';PTSQ.sol=''}ptsDraw()}
function ptsRead(){var q=PTSQ;try{q.sex=$('ptSex').value==='f'?'f':'m';q.single=$('ptSingle').checked;q.deg=$('ptDeg').value;q.sol=$('ptSol').value;q.res=Math.max(0,Math.min(366,Math.round(+$('ptRes').value||0)));
  q.kids=[].map.call(document.querySelectorAll('#ptKids input'),function(i){return +i.value}).filter(function(x){return x>=1900&&x<=2100})}catch(e){}}
function ptsDraw(){var q=PTSQ,y=new Date().getFullYear(),c=ptsCalc(q,y),o=function(v,t,s){return '<option value="'+v+'"'+(s===v?' selected':'')+'>'+t+'</option>'};
  $('sheetBody').innerHTML='<b>חישוב נקודות זיכוי ל-'+y+'</b><small class="m">כמה שאלות, והאפליקציה מחשבת. הערכה בלבד: כדאי לאשר עם רואה החשבון.</small>'+
    (PTSOLD?'<p id="ptOld" class="owe" style="margin:6px 0"><small>הנתונים נשמרו ב-'+PTSOLD+'. ימי המילואים, התואר והשחרור מהצבא אופסו: כדאי לסמן אותם מחדש אם הם נכונים ל-'+y+'.</small></p>':'')+
    '<label for="ptSex">מין</label><select id="ptSex" style="width:100%" onchange="ptsUpd()">'+o('m','גבר',q.sex)+o('f','אישה',q.sex)+'</select>'+
    '<label>ילדים עד גיל 18: שנת לידה של כל ילד</label><div id="ptKids">'+q.kids.map(function(b,i){return '<div class="top" style="gap:8px;margin:4px 0"><input type="number" inputmode="numeric" min="1990" max="'+y+'" value="'+b+'" aria-label="שנת לידה" onchange="ptsUpd()"><button class="ghost" style="width:auto;flex:none;padding:4px 12px" onclick="PTSQ.kids.splice('+i+',1);ptsDraw()">הסרה</button></div>'}).join('')+'</div>'+
    '<button class="ghost" id="ptAdd" onclick="ptsRead();PTSQ.kids.push('+y+');ptsDraw()">+ הוספת ילד</button>'+
    '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ptSingle" style="width:auto"'+(q.single?' checked':'')+' onchange="ptsUpd()"> הורה יחיד</label>'+
    '<label for="ptDeg">תואר או תעודה (רק אם השנה היא שנת זכאות אחרי סיום הלימודים)</label><select id="ptDeg" style="width:100%" onchange="ptsUpd()">'+o('','אין',q.deg)+o('ba','תואר ראשון (נקודה 1)',q.deg)+o('ma','תואר שני (חצי נקודה)',q.deg)+o('cert','תעודת מקצוע (נקודה 1)',q.deg)+'</select>'+
    '<label for="ptSol">חייל/ת משוחרר/ת או שירות לאומי (3 השנים שאחרי השחרור)</label><select id="ptSol" style="width:100%" onchange="ptsUpd()">'+o('','לא',q.sol)+o('2','שירות מלא (גבר 23 חודשים, אישה 22) – 2 נקודות',q.sol)+o('1','שירות קצר יותר (שנה לפחות) – נקודה 1',q.sol)+'</select>'+
    '<label for="ptRes">ימי מילואים כלוחם בשנה שעברה</label><input id="ptRes" type="number" min="0" max="366" inputmode="numeric" value="'+(q.res||'')+'" placeholder="0" onchange="ptsUpd()">'+
    '<div class="card" id="ptRes2" style="margin:10px 0">'+ptsResH(c)+'</div>'+
    '<small class="m">לא כולל: יישוב מזכה (הנחה באחוזים, לא בנקודות), ילד עם מוגבלות, עולה חדש, ומקרים של הורים פרודים. נקודה שנדחתה משנת הלידה לא נכללת.</small>'+
    '<button class="full" id="ptUse" onclick="ptsUse()">שימוש ב-'+c.t+' נקודות</button><button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}
function ptsResH(c){return c.l.map(function(x){return '<div class="top" style="margin:3px 0"><small class="m">'+esc(x[0])+'</small><b>'+x[1]+'</b></div>'}).join('')+'<div class="top" style="margin-top:6px"><b>סה״כ</b><b id="ptTot" style="font-size:20px">'+c.t+'</b></div>'}
function ptsUpd(){ptsRead();var c=ptsCalc(PTSQ),r=$('ptRes2'),b=$('ptUse');if(r)r.innerHTML=ptsResH(c);if(b)b.textContent='שימוש ב-'+c.t+' נקודות'}
function ptsUse(){ptsRead();var c=ptsCalc(PTSQ);S.ptsQ=PTSQ;S.txPts=Math.min(20,c.t);S.ptsY=new Date().getFullYear();PTSOLD=0;save();closeS();try{var i=$('stxp');if(i)i.value=S.txPts}catch(e){}render();okSave('נקודות זיכוי: '+S.txPts)}

/* ---------- 2. quotes (הצעות מחיר) ----------
   S.qts = [{id, n, cid, d, t (title), it:[{d,q,u,p}], v (valid until), note, st: open|ok|no, eid (work day made from it),
   rm (beta.59, optional: date of the last follow-up reminder, YYYY-MM-DD)}].
   Kept in the settings like txPaid (small list). With VAT on, the VAT is added on top of the items. */
var QU={day:'ימים',hour:'שעות',unit:'יחידות',job:'פאושל'};
function qtL(){return Array.isArray(S.qts)?S.qts:(S.qts=[])}
/* beta.53: a flat item (פאושל) always counts as quantity 1 - its quantity box is hidden, so an old value (3, or 0) must not multiply the price */
function qtQ(x){return x.u==='job'?1:(+x.q||0)}
function qtSum(q){var s=0;(q.it||[]).forEach(function(x){s+=c100(qtQ(x)*(+x.p||0))});s/=100;var v=S.vatOn?Math.round(s*vatR()*100)/100:0;return {sub:s,vat:v,tot:Math.round((s+v)*100)/100}}
function qtText(q){var c=cl(q.cid),m=qtSum(q),me=[S.fname,S.lname].filter(Boolean).join(' ');
  var lines=(q.it||[]).filter(function(x){return x.d||+x.p}).map(function(x){var n=qtQ(x);return '• '+(x.d||'עבודה')+(x.u==='job'?'':' – '+n+' '+QU[x.u||'day']+' × '+nis(+x.p||0))+' = '+nis(Math.round(n*(+x.p||0)*100)/100)});
  return 'שלום '+(c.name||'')+',\nהצעת מחיר מס׳ '+q.n+(q.t?' – '+q.t:'')+'\nתאריך: '+fmt(q.d)+'\n\n'+lines.join('\n')+'\n\n'+
    (S.vatOn?'סה״כ לפני מע״מ: '+nis(m.sub)+'\nמע״מ '+Math.round(vatR()*100)+'%: '+nis(m.vat)+'\nסה״כ כולל מע״מ: '+nis(m.tot):'סה״כ: '+nis(m.sub))+
    (q.v?'\nההצעה בתוקף עד '+fmt(q.v)+'.':'')+(q.note?'\n\n'+q.note:'')+(me?'\n\n'+me:'')+'\nתודה!'}
function qtBlock(c){var l=qtL().filter(function(q){return q.cid===c.id}).sort(function(a,b){return b.n-a.n}),st={open:'ממתינה',ok:'אושרה',no:'לא אושרה'};
  return '<h2>הצעות מחיר</h2><div class="card" id="qtBox">'+(l.length?l.map(function(q){var m=qtSum(q);return '<div class="top qtRow" style="margin:6px 0;gap:8px"><div style="min-width:0"><b><span>מס׳</span> '+q.n+(q.t?' · '+esc(q.t):'')+'</b><br><small class="m">'+fmt(q.d)+' · '+nis(S.vatOn?m.tot:m.sub)+' · <span class="'+(q.st==='ok'?'':q.st==='no'?'owe':'m')+'"'+(q.st==='ok'?' style="color:var(--ok)"':'')+'>'+st[q.st||'open']+'</span>'+(q.eid?' · נרשמה כעבודה':'')+'</small></div><button class="ghost" style="width:auto;flex:none;padding:4px 12px" onclick="qtSheet('+c.id+','+q.id+')">פתיחה</button></div>'}).join(''):'<small class="m">עוד אין הצעות מחיר ללקוח הזה.</small>')+
    '<button class="ghost full" id="qtNew" style="margin-top:8px" onclick="qtSheet('+c.id+')">📝 הצעת מחיר חדשה</button></div>'}
var QT=null;
function qtSheet(cid,qid){var q=qid&&qtL().find(function(x){return x.id===qid});
  if(q)QT=JSON.parse(JSON.stringify(q));else{var c=cl(cid),t=today(),v=new Date();v.setDate(v.getDate()+14);
    QT={id:0,n:qtL().reduce(function(a,x){return Math.max(a,+x.n||0)},0)+1,cid:cid,d:t,t:'',it:[{d:'',q:1,u:'day',p:c.rate||S.rate||0}],v:ds(v),note:'',st:'open'}}
  qtDraw()}
function qtRead(){var q=QT;try{q.t=$('qtT').value.trim().slice(0,80);q.v=$('qtV').value;q.note=$('qtN').value.trim().slice(0,300);
  q.it=[].map.call(document.querySelectorAll('#qtIt .qtI'),function(r){var u=r.querySelector('.qu').value;return {d:r.querySelector('.qd').value.trim().slice(0,80),q:u==='job'?1:Math.max(0,+r.querySelector('.qq').value||0),u:u,p:Math.max(0,+r.querySelector('.qp').value||0)}})}catch(e){}}
function qtDraw(){var q=QT,c=cl(q.cid),m=qtSum(q),w=waNum(c.phone),t=qtText(q),uo=function(s){return Object.keys(QU).map(function(k){return '<option value="'+k+'"'+(s===k?' selected':'')+'>'+QU[k]+'</option>'}).join('')};CV=t;
  $('sheetBody').innerHTML='<b>הצעת מחיר מס׳ '+q.n+' ל'+esc(c.name)+'</b>'+
    '<label for="qtT">על מה ההצעה</label><input id="qtT" maxlength="80" value="'+qa(q.t)+'" placeholder="למשל: צביעת דירה 4 חדרים" onchange="qtUpd()">'+
    '<label>פריטים</label><div id="qtIt">'+q.it.map(function(x,i){return '<div class="card qtI" style="margin:6px 0;padding:8px"><input class="qd" maxlength="80" value="'+qa(x.d)+'" placeholder="תיאור" aria-label="תיאור" onchange="qtUpd()">'+
      '<div class="two" style="margin-top:6px"><div><small class="m">יחידה</small><select class="qu" aria-label="יחידה" style="width:100%" onchange="qtRead();qtDraw()">'+uo(x.u)+'</select></div><div><small class="m"'+(x.u==='job'?' hidden':'')+'>כמות</small><input class="qq" type="number" min="0" step="0.5" inputmode="decimal" value="'+x.q+'" aria-label="כמות"'+(x.u==='job'?' hidden':'')+' onchange="qtUpd()"></div></div>'+
      '<small class="m" style="display:block;margin-top:6px">'+(x.u==='job'?'מחיר':'מחיר ל'+{day:'יום',hour:'שעה',unit:'יחידה'}[x.u||'day'])+'</small><div class="top" style="gap:8px"><input class="qp" type="number" min="0" step="10" inputmode="decimal" value="'+x.p+'" aria-label="מחיר" placeholder="מחיר ליחידה" onchange="qtUpd()">'+(q.it.length>1?'<button class="ghost" style="width:auto;flex:none;padding:4px 12px" onclick="qtRead();QT.it.splice('+i+',1);qtDraw()">הסרה</button>':'')+'</div></div>'}).join('')+'</div>'+
    '<button class="ghost" id="qtAddI" onclick="qtRead();QT.it.push({d:\'\',q:1,u:\'day\',p:0});qtDraw()">+ פריט</button>'+
    '<div class="card" style="margin:8px 0">'+(S.vatOn?'<div class="top"><small class="m">לפני מע״מ</small><b id="qtSub">'+nis(m.sub)+'</b></div><div class="top"><small class="m">מע״מ</small><b id="qtVat">'+nis(m.vat)+'</b></div>':'')+'<div class="top"><b>סה״כ</b><b id="qtTot" style="font-size:20px">'+nis(S.vatOn?m.tot:m.sub)+'</b></div></div>'+
    '<label for="qtV">בתוקף עד</label><input id="qtV" type="date" value="'+qa(q.v)+'" onchange="qtUpd()"><label for="qtN">הערה ללקוח (לא חובה)</label><textarea id="qtN" rows="2" maxlength="300" onchange="qtUpd()">'+esc(q.note)+'</textarea>'+
    '<small class="m" style="display:block;white-space:pre-wrap;line-height:1.5;margin:8px 0;max-height:30vh;overflow:auto" id="qtTxt">'+esc(t)+'</small>'+
    '<small class="owe" id="qtErr"></small>'+
    (w?'<a class="btn" id="qtWa" target="_blank" rel="noopener" href="https://wa.me/'+w+'?text='+encodeURIComponent(t)+'" onclick="return qtSave(true)">💬 שמירה ושליחה בוואטסאפ</a>':'<small class="owe">אין טלפון ללקוח. אפשר להעתיק את ההצעה.</small>')+
    '<button class="ghost" onclick="if(qtSave(true))cp(this)">שמירה והעתקה</button><button class="ghost" id="qtSaveB" onclick="if(qtSave())closeS()">שמירה</button>'+
    (q.id&&qtOpen(q)&&!qtRO()?'<button class="ghost" id="qtFu" onclick="qtFuDraw('+(+q.id)+')">💬 תזכורת ללקוח</button>'+(qtDM(q.rm)?'<small class="m" style="display:block"><span>תזכורת נשלחה ב-</span>'+qtDM(q.rm)+'</small>':''):'')+
    (q.id?'<div class="acts" style="margin-top:6px"><button class="ghost" id="qtOk" onclick="qtSt(\'ok\')">'+(q.st==='ok'?'✓ ':'')+'אושרה</button><button class="ghost" id="qtNo" onclick="qtSt(\'no\')">'+(q.st==='no'?'✓ ':'')+'לא אושרה</button></div>'+
      (q.st==='ok'&&!q.eid?'<label for="qtD">תאריך העבודה</label><input id="qtD" type="date" value="'+today()+'"><button class="full" id="qtWork" onclick="qtWork()">רישום כעבודה (נכנס לחובות של הלקוח)</button>':'')+
      '<button class="ghost" id="qtDel" onclick="qtDel()">מחיקת ההצעה</button>':'')+
    '<button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}
function qtUpd(){qtRead();var q=QT,m=qtSum(q),t=qtText(q),c=cl(q.cid),w=waNum(c.phone);CV=t;var x=$('qtTot'),y=$('qtTxt'),a=$('qtWa');if(x)x.textContent=nis(S.vatOn?m.tot:m.sub);var sb=$('qtSub'),vt=$('qtVat');if(sb)sb.textContent=nis(m.sub);if(vt)vt.textContent=nis(m.vat);if(y)y.textContent=t;if(a&&w)a.href='https://wa.me/'+w+'?text='+encodeURIComponent(t)}
function qtSave(keep){qtRead();var q=QT,m=qtSum(q);if(!(m.sub>0)){var e=$('qtErr');if(e)e.textContent='צריך לפחות פריט אחד עם מחיר';return false}
  var l=qtL();if(!q.id){q.id=Date.now();l.push(q)}else{var i=l.findIndex(function(x){return x.id===q.id});if(i>=0)l[i]=q;else l.push(q)}
  QT=JSON.parse(JSON.stringify(q));save();render();if(keep)setTimeout(function(){if(!$('sheet').hidden)qtDraw()},0);okSave('הצעת המחיר נשמרה');return true}
function qtSt(s){QT.st=QT.st===s?'open':s;if(qtSave())qtDraw()}
function qtDel(){cf('למחוק את הצעת המחיר מס׳ '+QT.n+'?',function(){S.qts=qtL().filter(function(x){return x.id!==QT.id});save();closeS();render()})}
/* approved quote -> one work day for the client: amount = quote total (with VAT only when income is entered including VAT),
   days = the "days" items (at least 1), note "הצעת מחיר מס׳ N". */
function qtWork(){qtRead();var q=QT,m=qtSum(q),d=($('qtD')||{}).value||today();if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return info('בחר תאריך');
  /* beta.50: no work day of 0 (the quote would not be saved, so it could be registered again); never twice */
  if(q.eid&&S.entries.some(function(x){return x.id===q.eid}))return info('ההצעה כבר נרשמה כעבודה');
  if(!(m.sub>0)){var er=$('qtErr');if(er)er.textContent='צריך לפחות פריט אחד עם מחיר';return}
  var amt=qtAmt(q),days=q.it.filter(function(x){return x.u==='day'}).reduce(function(a,x){return a+(+x.q||0)},0)||1;
  var e={id:Date.now(),cid:q.cid,date:d,days:r2(days),rate:Math.round(amt/days*100)/100,amount:amt,receipt:false,note:('הצעת מחיר מס׳ '+q.n+(q.t?': '+q.t:'')).slice(0,120)};
  S.entries.push(e);q.eid=e.id;q.st='ok';qtSave();closeS();render();okSave('נרשם כעבודה: '+nis(amt))}

/* the amount a quote is worth as work: what qtWork records (with VAT only when income is entered including VAT) */
function qtAmt(q){var m=qtSum(q);return S.vatOn&&S.vatInc==='inc'?m.tot:m.sub}
/* beta.55: open quotes on the pay screen. ok = approved and not yet recorded as work; open = waiting for an answer.
   Skips rejected, recorded (eid) and quotes whose client was deleted (archived clients still count). Newest first. */
function qtPipe(){var ok=[],open=[],okSum=0,openSum=0,ids={};(S.clients||[]).forEach(function(c){ids[c.id]=1});
  qtL().forEach(function(q){if(!q||!ids[q.cid]||q.eid)return;var st=q.st||'open';if(st==='ok'){ok.push(q);okSum+=c100(qtAmt(q))}else if(st==='open'){open.push(q);openSum+=c100(qtAmt(q))}});
  var by=function(a,b){return (+b.n||0)-(+a.n||0)||(+b.id||0)-(+a.id||0)};ok.sort(by);open.sort(by);
  return {ok:ok,open:open,okSum:okSum/100,openSum:openSum/100}}
var QTPX={};
function rQtPipe(){var b=$('qtPipe');if(!b)return;var p=qtPipe(),t=today();if(!p.ok.length&&!p.open.length){b.hidden=true;b.innerHTML='';return}
  var row=function(q,w){var c=cl(q.cid),x=w&&q.v&&q.v<t;return '<div class="top qtPRow" style="margin:6px 0;gap:8px"><small style="min-width:0;overflow-wrap:anywhere">'+esc(c.name)+' · <span>מס׳</span> '+(+q.n||0)+(q.t?' · '+esc(q.t):'')+' · <b style="white-space:nowrap">'+nis(qtAmt(q))+'</b>'+(x?' · <span class="owe" style="white-space:nowrap">פג תוקף</span>':'')+'</small>'+
    '<button class="ghost" style="width:auto;flex:none;padding:4px 12px;min-height:44px" onclick="qtSheet('+(+q.cid)+','+(+q.id)+')">פתיחה</button></div>'+(w?qtFuRow(q):'')};
  var grp=function(k,l,label,sum,hint){if(!l.length)return '';var all=QTPX[k]||l.length<=5,sh=all?l:l.slice(0,5);
    return '<div id="qtP_'+k+'" style="margin:4px 0 10px"><b><span>'+label+'</span>: '+l.length+' · <span style="white-space:nowrap"><span>סה״כ</span> '+nis(sum)+'</span></b>'+(hint?'<small class="m" style="display:block">'+hint+'</small>':'')+
      sh.map(function(q){return row(q,k==='open')}).join('')+(all?'':'<button class="ghost full" style="margin-top:4px" onclick="QTPX.'+k+'=1;rQtPipe()"><span>ועוד</span> '+(l.length-5)+'</button>')+'</div>'};
  b.hidden=false;b.innerHTML='<h2>הצעות מחיר פתוחות</h2><div class="card">'+grp('ok',p.ok,'אושרו – עוד לא נרשמו כעבודה',p.okSum,'אחרי שהעבודה בוצעה, פותחים את ההצעה ולוחצים "רישום כעבודה".')+grp('open',p.open,'ממתינות לתשובה',p.openSum,qtFuHint(p.open))+'</div>'}

/* beta.59: follow-up reminder for a quote waiting QT_FU+ days for an answer (backlog #29). No new list: the date of the last
   reminder is kept on the quote itself (q.rm), so it syncs and restores with S.qts. Waiting since = q.rm || q.d. */
var QT_FU=7;
function qtRO(){return typeof RO!=='undefined'&&!!RO}
function qtOpen(q){return !!q&&!q.eid&&(q.st||'open')==='open'}
function qtDays(a,b){var p=function(s){var x=String(s||'').split('-');return Date.UTC(+x[0],x[1]-1,+x[2])},n=Math.round((p(b)-p(a))/864e5);return isNaN(n)?0:n}
function qtDM(s){s=String(s||'');return /^\d{4}-\d{2}-\d{2}$/.test(s)?s.slice(8,10)+'/'+s.slice(5,7):''}
function qtWait(q){return q?qtDays(q.rm||q.d,today()):0}
function qtDue(q){return qtOpen(q)&&/^\d{4}-\d{2}-\d{2}$/.test((q.rm||q.d)||'')&&qtWait(q)>=QT_FU}
/* the message: Hebrew only, like qtText. Amount = what the client saw in the quote (with VAT on: the total incl. VAT) */
function qtFollowTxt(q){var c=cl(q.cid),m=qtSum(q),me=[S.fname,S.lname].filter(Boolean).join(' ');
  return 'שלום '+(c.name||'')+',\nרציתי לבדוק אם יצא לך לעבור על הצעת המחיר מס׳ '+q.n+(q.t?' – '+q.t:'')+' מ-'+fmt(q.d)+', על סך '+nis(S.vatOn?m.tot:m.sub)+'.\n'+
    (q.v?(q.v>=today()?'ההצעה בתוקף עד '+fmt(q.v)+'.\n':'תוקף ההצעה הסתיים ב-'+fmt(q.v)+', ואשמח לעדכן אותה אם צריך.\n'):'')+'אשמח לענות על כל שאלה.'+(me?'\n'+me:'')+'\nתודה!'}
function qtFuHint(l){if(qtRO())return '';var n=l.filter(qtDue).length;return !n?'':n===1?'הצעה אחת מחכה יותר משבוע – כדאי להזכיר ללקוח':n+' <span>הצעות מחכות יותר משבוע – כדאי להזכיר ללקוח</span>'}
/* under a row of the "waiting" group: due -> "sent N days ago" + reminder button; reminded lately -> the reminder date */
function qtFuRow(q){var due=qtDue(q),ro=qtRO();if(!due&&!qtDM(q.rm))return '';
  var s=due?'<span>נשלחה לפני</span> '+qtDays(q.d,today())+' ימים':'<span>תזכורת נשלחה ב-</span>'+qtDM(q.rm);
  return '<div class="top qtFu" style="margin:-2px 0 8px;gap:8px"><small class="m" style="min-width:0">'+s+'</small>'+
    (due&&!ro?'<button class="ghost qtFuB" style="width:auto;flex:none;padding:4px 12px;min-height:44px" onclick="qtFollow('+(+q.id)+')">💬 תזכורת</button>':'')+'</div>'}
/* the reminder sheet. Works on the S.qts item (not on QT), so unsaved edits in an open quote are never saved by it */
function qtFollow(qid){var q=qtL().find(function(x){return x&&x.id===qid});if(!q)return;if(qtRO())return info('במצב צפייה בלבד אי אפשר לשלוח תזכורת.');
  var c=cl(q.cid),t=qtFollowTxt(q),w=waNum(c.phone);CV=t;
  $('sheetBody').innerHTML='<b>תזכורת על הצעת מחיר</b><small class="m" id="qfTxt" style="display:block;white-space:pre-wrap;line-height:1.5;margin:8px 0">'+esc(t)+'</small>'+
    (w?'<a class="btn" id="qfWa" target="_blank" rel="noopener" href="https://wa.me/'+w+'?text='+encodeURIComponent(t)+'" onclick="qtFollowMark('+(+q.id)+')">💬 שליחה בוואטסאפ</a>':'<small class="owe" id="qfNoPh">אין טלפון ללקוח. אפשר להעתיק את ההודעה.</small>')+
    '<button class="ghost" id="qfCp" onclick="qtFuCp(this,'+(+q.id)+')">העתקת ההודעה</button><button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}
/* QA 13.12: from inside an open quote – save unsaved edits first, so opening the reminder never drops them */
function qtFuDraw(qid){try{qtRead()}catch(e){}var o=qtL().find(function(x){return x&&x.id===qid});if(o&&JSON.stringify(o)!==JSON.stringify(QT)&&!qtSave())return;qtFollow(qid)}
/* copy, and stamp the reminder only when the copy worked */
function qtFuCp(b,qid){try{navigator.clipboard.writeText(CV).then(function(){b.textContent='הועתק';qtFollowMark(qid)},function(){b.textContent='ההעתקה נכשלה'})}catch(e){b.textContent='ההעתקה נכשלה'}}
/* stamps the reminder date (today); the link still opens (no return false) */
function qtFollowMark(qid){if(qtRO())return false;var q=qtL().find(function(x){return x&&x.id===qid});if(!q)return false;
  q.rm=today();if(QT&&QT.id===q.id)QT.rm=q.rm;save();render();okSave('התזכורת נרשמה');return true}

/* ---------- 3. holidays in the calendar (Israel) ---------- */
function hebP(d){try{var p=new Intl.DateTimeFormat('en-u-ca-hebrew',{month:'long',day:'numeric'}).formatToParts(d),mo='',n=0;p.forEach(function(x){if(x.type==='month')mo=x.value;if(x.type==='day')n=parseInt(x.value,10)});return {m:mo,n:n}}catch(e){return null}}
/* {k: name, r: 1 for a rest day (no work), e: 1 for an eve} or null */
function holOf(d){var h=hebP(d);if(!h)return null;var m=h.m,n=h.n,w=d.getDay();
  var R=function(k){return {k:k,r:1}},N=function(k){return {k:k}},E=function(k){return {k:k,e:1}};
  if(m==='Tishri'){if(n===1||n===2)return R('ראש השנה');if(n===9)return E('ערב יום כיפור');if(n===10)return R('יום כיפור');if(n===14)return E('ערב סוכות');if(n===15)return R('סוכות');if(n>=16&&n<=20)return N('חול המועד סוכות');if(n===21)return E('הושענא רבה');if(n===22)return R('שמחת תורה')}
  if(m==='Elul'&&n===29)return E('ערב ראש השנה');
  for(var k=0;k<8;k++){var x=hebP(new Date(d.getFullYear(),d.getMonth(),d.getDate()-k));if(x&&x.m==='Kislev'&&x.n===25)return N('חנוכה')}
  if(m==='Shevat'&&n===15)return N('ט״ו בשבט');
  if((m==='Adar'||m==='Adar II')&&n===14)return N('פורים');if((m==='Adar'||m==='Adar II')&&n===15)return N('שושן פורים');
  if(m==='Nisan'){if(n===14)return E('ערב פסח');if(n===15)return R('פסח');if(n>=16&&n<=19)return N('חול המועד פסח');if(n===20)return E('ערב שביעי של פסח');if(n===21)return R('שביעי של פסח');
    if((n===27&&w!==5&&w!==0)||(n===26&&w===4)||(n===28&&w===1))return N('יום השואה')}
  if(m==='Iyar'){var ind=(n===5&&w!==1&&w!==5&&w!==6)||(n===4&&w===4)||(n===3&&w===4)||(n===6&&w===2);if(ind)return R('יום העצמאות');
    var nx=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1),hn=hebP(nx),wn=nx.getDay();if(hn&&hn.m==='Iyar'&&((hn.n===5&&wn!==1&&wn!==5&&wn!==6)||(hn.n===4&&wn===4)||(hn.n===3&&wn===4)||(hn.n===6&&wn===2)))return N('יום הזיכרון');
    if(n===18)return N('ל״ג בעומר');if(n===28)return N('יום ירושלים')}
  if(m==='Sivan'){if(n===5)return E('ערב שבועות');if(n===6)return R('שבועות')}
  if(m==='Av'&&((n===9&&w!==6)||(n===10&&w===0)))return N('תשעה באב');
  return null}
function holMark(s){var a=String(s).split('-'),h=holOf(new Date(+a[0],a[1]-1,+a[2]));return h?{cls:h.r?' holr':' hol',t:h.k}:null}
/* the month's holidays under the grid: one line per holiday with its dates */
function holList(y,m){var b=$('holList');if(!b)return;var n=new Date(y,m+1,0).getDate(),g=[],last=null;
  for(var d=1;d<=n;d++){var h=holOf(new Date(y,m,d));if(h&&last&&last.k===h.k&&last.to===d-1){last.to=d}else if(h){last={k:h.k,r:h.r,from:d,to:d};g.push(last)}else last=null}
  b.hidden=!g.length;b.innerHTML=g.length?'<small class="m"><span>חגים החודש</span>: '+g.map(function(x){return '<span class="'+(x.r?'holrT':'')+'"><span>'+x.k+'</span> '+(x.from===x.to?x.from:x.from+'–'+x.to)+'</span>'}).join(' · ')+'</small>':''}
