/* ---------- payment confirmation to the client ("קיבלתי, תודה") ----------
   payCfTxt(p): the WhatsApp message for one payment: amount, date, method, the work days it paid for (from rcpFields), withholding
   (when p.wh>0) and the client's open balance today (sum of e.bl, like remind). Hebrew only, like the quote reminder; numbers are
   formatted he-IL even when the UI language is another one, so the Hebrew message never mixes in Arabic-Indic digits.
   payCfSheet(pid): the sheet. Nothing is saved, so it works in view-only mode too. Button: payBlock in src/js/50-payments.js. */
function payCfTxt(p){var L0=LOCALE;LOCALE='he-IL';try{var c=cl(p.cid),r=rcpFields(p),g=function(k){var x=r.f.find(function(y){return y[0]===k});return x?x[1]:''},
    m=p.method&&p.method!=='כללי'?' ('+p.method+')':'',
    ds=r.ds.length?' עבור עבודה '+(r.ds.length===1?'בתאריך ':'בתאריכים ')+r.ds.map(function(e){return fmt(e.date)}).join(', '):' עבור עבודה',
    bl=S.entries.reduce(function(s,e){return e.cid===p.cid&&e.bl>0.004?s+c100(e.bl):s},0)/100;
  return 'שלום '+(c.name||'')+', קיבלתי ממך '+nis(p.amount)+' ב-'+fmt(p.date)+m+ds+'.'+
    (+p.wh>0?'\nנוכה מס במקור '+g('ניכוי מס במקור')+', התקבל בפועל '+g('התקבל בפועל')+'.':'')+
    '\n'+(bl>0.004?'יתרה פתוחה נכון להיום: '+nis(bl)+'.':'אין יתרה פתוחה נכון להיום.')+'\nתודה רבה!'}finally{LOCALE=L0}}
function payCfSheet(pid){var p=S.pays.find(function(x){return x.id===pid});if(!p)return info('התשלום לא נמצא. ייתכן שנמחק.');
  var c=cl(p.cid),t=payCfTxt(p),w=waNum(c.phone);CV=t;
  $('sheetBody').innerHTML='<b>אישור תשלום ללקוח</b><small class="m" id="pcfTxt" style="display:block;white-space:pre-wrap;line-height:1.5;margin:8px 0;user-select:text">'+esc(t)+'</small>'+
    (w?'<a class="btn" id="pcfWa" target="_blank" rel="noopener" href="https://wa.me/'+w+'?text='+encodeURIComponent(t)+'">💬 שליחה בוואטסאפ</a>':'<small class="owe" id="pcfNoPh">אין טלפון ללקוח. אפשר להעתיק את ההודעה.</small>')+
    '<button class="ghost" id="pcfCp" onclick="payCfCp(this)">העתקת ההודעה</button><small class="owe" id="pcfErr" role="status" hidden>ההעתקה נכשלה. אפשר לסמן את ההודעה ולהעתיק ידנית.</small>'+
    '<button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}
/* like cp(), but a rejected clipboard promise (no permission, insecure context) also shows the failure, with a manual fallback hint */
function payCfCp(b){var e=$('pcfErr'),bad=function(){b.textContent='ההעתקה נכשלה';if(e)e.hidden=false};
  try{navigator.clipboard.writeText(CV).then(function(){b.textContent='הועתק';if(e)e.hidden=true},bad)}catch(x){bad()}}
