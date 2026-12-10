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
    '<div id="'+pre+'Wb" hidden><label for="'+pre+'Wr">שיעור הניכוי (%) – לפי האישור של הלקוח</label><input id="'+pre+'Wr" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="'+r+'" oninput="whCalc(\''+pre+'\',\''+amtId+'\')">'+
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
