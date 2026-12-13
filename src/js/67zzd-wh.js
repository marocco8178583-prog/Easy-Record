/* beta.57: withholding tax (ניכוי מס במקור) on a client payment.
   p.wh = the amount the client withheld and paid to the Tax Authority for you. p.amount stays the FULL amount, so the debt
   closes in full; what actually reached you is p.amount - p.wh. By the withholding regulations the withholding is computed on
   the amount BEFORE VAT (VAT is paid in full). The rate comes from the client's withholding certificate; it is remembered per
   client (c.whR) and never defaulted. Withheld amounts count as income-tax advances in the tax card (whY), in the calendar
   year of the payment date. */
function whBase(a){a=+a||0;return S.vatOn?vatSplitInc(a).net:a}
function whY(y){var t=0;(S.pays||[]).forEach(function(p){if(p&&+p.wh>0&&+(p.date||'').slice(0,4)===y)t+=c100(p.wh)});return t/100}
function whTxt(p){return +p.wh>0?' · ניכוי במקור '+nis(p.wh)+' · התקבל '+nis(r2(p.amount-p.wh)):''}
/* form block inside a payment sheet. pre = id prefix, cid = client, amtId = id of the payment-amount input */
function whField(pre,cid,amtId){var c=cl(cid)||{},r=+c.whR>0?c.whR:'';
  return '<label class="whChk" style="display:flex;gap:8px;align-items:center;min-height:44px;color:var(--ink)"><input type="checkbox" id="'+pre+'Wo" style="width:22px;height:22px;flex:0 0 22px;margin:0" onchange="whTog(\''+pre+'\',\''+amtId+'\')"> הלקוח ניכה מס במקור</label>'+
    '<div id="'+pre+'Wb" hidden>'+whExpNote(cid)+'<label for="'+pre+'Wr">שיעור הניכוי (%) – לפי האישור של הלקוח</label><input id="'+pre+'Wr" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="'+r+'" oninput="whCalc(\''+pre+'\',\''+amtId+'\')">'+
    '<label for="'+pre+'Wa">סכום שנוכה (₪)</label><input id="'+pre+'Wa" type="number" inputmode="decimal" min="0" step="0.01">'+
    '<small class="m" id="'+pre+'Wn" style="display:block">מחושב מהסכום לפני מע״מ. החוב נסגר בסכום המלא, והניכוי נספר כמקדמה למס הכנסה.</small></div>'}
function whTog(pre,amtId){var on=$(pre+'Wo').checked;$(pre+'Wb').hidden=!on;if(on){var a=$(amtId);if(a&&!a.dataset.wh){a.dataset.wh='1';a.addEventListener('input',function(){whCalc(pre,amtId)})}whCalc(pre,amtId)}}
function whCalc(pre,amtId){var r=parseFloat($(pre+'Wr').value),a=r2($(amtId)&&$(amtId).value),w=$(pre+'Wa');if(!w)return;
  w.value=r>0&&r<=100&&a>0?r2(whBase(a)*r/100):'';var b=whBase(a),n=$(pre+'Wn');
  if(n)n.textContent=(a>0&&S.vatOn?'לפני מע״מ: '+nis(r2(b))+'. ':'')+'החוב נסגר בסכום המלא, והניכוי נספר כמקדמה למס הכנסה.'}
/* read the block when saving: {wh, rate} or {err}. Off / empty = no withholding */
function whRead(pre,amount){var o=$(pre+'Wo');if(!o||!o.checked)return {wh:0};var w=r2($(pre+'Wa').value),r=parseFloat($(pre+'Wr').value);
  if(!(w>0))return {err:'הזן את סכום הניכוי, או בטל את הסימון "הלקוח ניכה מס במקור"'};
  if(w>r2(whBase(amount))+0.004)return {err:'הניכוי גבוה מהסכום לפני מע״מ ('+nis(r2(whBase(amount)))+')'};
  return {wh:w,rate:r>0&&r<=100?r:0}}
function whKeep(cid,rate){var c=cl(cid);if(c&&c.id&&rate>0&&+c.whR!==rate)c.whR=rate}
/* beta.58: withholding certificate expiry. c.whTo = the last day the client's certificate is valid (YYYY-MM-DD, from the
   certificate). A banner on the main screen from 30 days before it ends (and after it ended), for active clients that are not
   professionals. "כבר טיפלתי" hides that client+date on this device only (er-wh-done); a new date shows again. */
var WH_DAYS=30;
function whLeft(d,now){var t=now||new Date(),a=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()),p=String(d||'').split('-');
  if(p.length!==3)return null;var b=Date.UTC(+p[0],+p[1]-1,+p[2]);return isNaN(b)?null:Math.round((b-a)/864e5)}
function whDone(){try{return JSON.parse(localStorage.getItem('er-wh-done')||'[]')||[]}catch(e){return []}}
function whDue(now){var dn=whDone();return (S.clients||[]).filter(function(c){return c&&c.whTo&&!c.arch&&c.kind!=='pro'&&dn.indexOf(c.id+':'+c.whTo)<0})
  .map(function(c){return {c:c,n:whLeft(c.whTo,now)}}).filter(function(x){return x.n!==null&&x.n<=WH_DAYS}).sort(function(a,b){return a.n-b.n})}
function whWhen(n){return n<0?'פג לפני '+(-n===1?'יום':-n+' ימים'):n===0?'פג היום':n===1?'פג מחר':'פג בעוד '+n+' ימים'}
function whCheck(){var b=$('whb');if(!b)return;var l=typeof RO!=='undefined'&&RO?[]:whDue();if(!l.length){b.hidden=true;return}var x=l[0];
  b.hidden=false;b.innerHTML='📄 אישור ניכוי במקור: '+(l.length===1?esc(x.c.name)+' – '+whWhen(x.n)+' ('+fmt(x.c.whTo)+')':l.length+' לקוחות, הקרוב: '+esc(x.c.name)+' – '+whWhen(x.n))+
    '. כדאי לבקש מהלקוח אישור חדש · <u onclick="event.stopPropagation();whGo()">ללקוח</u> · <u onclick="event.stopPropagation();whOk()">כבר טיפלתי</u>';b.onclick=function(){whGo()}}
function whGo(){var l=whDue();if(!l.length)return;tab='cli';openC(l[0].c.id)}
function whOk(){var l=whDue(),dn=whDone();l.forEach(function(x){dn.push(x.c.id+':'+x.c.whTo)});try{localStorage.setItem('er-wh-done',JSON.stringify(dn.slice(-200)))}catch(e){}var b=$('whb');if(b)b.hidden=true}
/* fields in the client card */
function whCliFields(c){if(c.kind==='pro')return '';return '<label for="dwr">שיעור ניכוי במקור (%) – ריק = אין</label><input id="dwr" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="'+(+c.whR>0?c.whR:'')+'">'+
  '<label for="dwt">האישור בתוקף עד</label><input id="dwt" type="date" value="'+qa(c.whTo||'')+'"><small class="m" style="display:block">תזכורת במסך הראשי 30 יום לפני שהאישור פג.</small>'}
function whCliSave(c){var r=$('dwr'),t=$('dwt');if(!r||!t)return;var v=parseFloat(r.value);if(v>0&&v<=100)c.whR=v;else delete c.whR;
  if(/^\d{4}-\d{2}-\d{2}$/.test(t.value))c.whTo=t.value;else delete c.whTo}
/* note inside the payment sheet when the certificate has ended */
function whExpNote(cid){var c=cl(cid)||{},n=c.whTo?whLeft(c.whTo):null;return n!==null&&n<0?'<small class="m" id="whExp" style="display:block;color:var(--owe)">⚠️ אישור הניכוי של הלקוח פג ב-'+fmt(c.whTo)+'. כדאי לוודא שיש אישור חדש ושהשיעור נכון.</small>':''}
