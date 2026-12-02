/* ---- beta.48: payment details in reminders (S.pBit, S.pBank), a reminder to download a backup to the device, and a
   December "before the end of the year" checklist. Banners #bkb and #yeb in index.template.html; checks run from render(). ---- */

/* ---------- payment details: added to the WhatsApp payment reminder (remind) and the monthly statement (stmtText) ---------- */
function pBitOk(v){var d=String(v||'').replace(/\D/g,'');return d.length>=9&&d.length<=15&&/^[\d\s+\-().]+$/.test(String(v||'').trim())}
function payInfoTxt(){var b=String(S.pBit||'').trim(),k=String(S.pBank||'').trim(),l=[];
  if(b&&pBitOk(b))l.push('• ביט / פייבוקס: '+b);
  if(k)l.push('• העברה בנקאית: '+k.split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean).join(', '));
  return l.length?'אפשר לשלם:\n'+l.join('\n'):''}
function v48SetVals(){try{var a=$('spBit'),k=$('spBank');if(a&&document.activeElement!==a)a.value=S.pBit||'';if(k&&document.activeElement!==k)k.value=S.pBank||''}catch(e){}}
try{$('spBit').onchange=function(){var v=this.value.trim();if(v&&!pBitOk(v)){info('מספר הטלפון לביט / פייבוקס לא תקין (9 עד 15 ספרות)');this.value=S.pBit||'';return}S.pBit=v;save();okSave(v?'נשמר: יופיע בתזכורות לתשלום':'נמחק')}}catch(e){}
try{$('spBank').onchange=function(){var v=this.value.trim().slice(0,200);this.value=v;S.pBank=v;save();okSave(v?'נשמר: יופיע בתזכורות לתשלום':'נמחק')}}catch(e){}

/* ---------- backup reminder: a file downloaded to the device (er4-lastexp, set by expZip / expFile / expEnc) ----------
   Shown when there is data and no file was downloaded for 30 days (or never, once the first work day is 14 days old).
   "Later" hides it for 7 days on this device. */
function bkDays(a,b){var p=function(s){var x=String(s).split('-');return new Date(+x[0],x[1]-1,+x[2])};return Math.round((p(b)-p(a))/864e5)}
function bkState(){var t=today(),le='',sn='';try{le=localStorage.getItem('er4-lastexp')||'';sn=localStorage.getItem('er-bk-later')||''}catch(e){}
  if(!S.entries.length&&!S.pays.length&&!(S.expenses||[]).length)return null;
  if(sn&&bkDays(sn,t)<7)return null;
  if(le){var d=bkDays(le,t);return d>=30?{last:le,days:d}:null}
  var first=S.entries.map(function(e){return e.date}).filter(Boolean).sort()[0];
  return first&&bkDays(first,t)>=14?{last:'',days:0}:null}
function bkCheck(){var b=$('bkb');if(!b)return;var s=typeof RO!=='undefined'&&RO?null:bkState();if(!s){b.hidden=true;return}
  b.hidden=false;b.innerHTML='💾 '+(s.last?'הגיבוי האחרון שהורדת למכשיר: '+fmt(s.last)+' (לפני '+s.days+' ימים)':'עוד לא הורדת גיבוי למכשיר')+'. הנתונים בענן, אבל עותק אצלך הוא הגנה נוספת · <u onclick="event.stopPropagation();bkGo()">הורדת גיבוי</u> · <u onclick="event.stopPropagation();bkLater()">אחר כך</u>';
  b.onclick=function(){bkGo()}}
async function bkGo(){await expZip();bkCheck()}
function bkLater(){try{localStorage.setItem('er-bk-later',today())}catch(e){}var b=$('bkb');if(b)b.hidden=true}

/* ---------- December: what can still be done before 31.12 ---------- */
function yeItems(now){now=now||new Date();var y=now.getFullYear(),p=String(y),o=[];
  if(S.pnOn!==false&&typeof pnInfo==='function'){var i=pnInfo(),c=i.c,miss=Math.max(c.must-i.pn,0);
    if(i.mustApply&&i.P>0)o.push(miss>0.5?{k:'pn',w:1,t:'פנסיה: חסר בערך '+nis(Math.round(miss))+' להשלמת ההפקדה שחובה לשנה (לפי הרווח). הפקדה עד 31.12 נספרת לשנה הזו.',go:'yeGo("pnCard")'}:{k:'pn',w:0,t:'פנסיה: ההפקדות השנה מכסות את החובה (בערך).'});
    if(i.P>0&&c.khMaxDed>0){var kl=Math.max(c.khMaxDed-i.kh,0);o.push(kl>0.5?{k:'kh',w:1,t:'קרן השתלמות: אפשר להפקיד עוד עד '+nis(Math.round(kl))+' עם ניכוי ממס השנה.',go:'yeGo("pnCard")'}:{k:'kh',w:0,t:'קרן השתלמות: ניצלת את הניכוי לשנה.'})}}
  if(S.txOn!==false&&typeof taxInfo==='function'){var t=taxInfo();
    if(t.P>0)o.push(t.left>0.5?{k:'tx',w:1,t:'מס: לפי ההערכה, נשאר לשים בצד '+nis(Math.round(t.left))+'. אם שילמת מקדמות שלא רשמת, כדאי לרשום אותן.',go:'yeGo("taxCard")'}:{k:'tx',w:0,t:'מס: המקדמות שרשמת מכסות את ההערכה עד היום.'})}
  var debt=0,dn={};S.entries.forEach(function(e){if(String(e.date).slice(0,4)===p&&e.bl>0.004){debt+=c100(e.bl);dn[e.cid]=1}});
  o.push(debt>0?{k:'debt',w:1,t:'חובות: '+(Object.keys(dn).length===1?'לקוח אחד חייב':Object.keys(dn).length+' לקוחות חייבים')+' לך '+nis(debt/100)+' על עבודה מהשנה.',go:'yeGo("pay")'}:{k:'debt',w:0,t:'חובות: אין חובות פתוחים על עבודה מהשנה.'});
  var nr=S.entries.filter(function(e){return String(e.date).slice(0,4)===p&&e.paid&&!e.receipt}).length;
  if(nr)o.push({k:'rc',w:1,t:'קבלות: '+nr+' ימי עבודה ששולמו בלי סימון "הופקה קבלה".',go:'yeGo("pay")'});
  var mi={},mx={};S.entries.forEach(function(e){var d=String(e.date);if(d.slice(0,4)===p)mi[d.slice(5,7)]=1});(S.expenses||[]).forEach(function(x){var d=String(x.date);if(d.slice(0,4)===p)mx[d.slice(5,7)]=1});
  var gap=Object.keys(mi).filter(function(m){return !mx[m]}).sort();
  o.push({k:'exp',w:gap.length?1:0,t:'הוצאות: הוצאה עסקית ששולמה עד 31.12 נכנסת לשנה הזו.'+(gap.length?' חודשים עם הכנסות ובלי אף הוצאה רשומה: '+gap.map(function(m){return typeof MN!=='undefined'&&MN[+m-1]?MN[+m-1]:+m}).join(', ')+'.':' כדאי לוודא שכל ההוצאות והקבלות של השנה רשומות.'),go:'yeGo("exp")'});
  return o}
function yeYear(now){now=now||new Date();if(now.getMonth()!==11)return 0;var p=String(now.getFullYear());return S.entries.some(function(e){return String(e.date).slice(0,4)===p})?now.getFullYear():0}
function yeDoneKey(){try{return localStorage.getItem('er-ye-done')||''}catch(e){return ''}}
function yeCheck(){var b=$('yeb');if(!b)return;var y=yeYear();if(!y||yeDoneKey()===String(y)){b.hidden=true;return}
  var n=yeItems().filter(function(x){return x.w}).length;if(!n){b.hidden=true;return}
  b.hidden=false;b.innerHTML='📋 לפני סוף השנה: '+(n===1?'דבר אחד':n+' דברים')+' שכדאי לבדוק עד 31.12 · <u onclick="event.stopPropagation();yeSheet()">לרשימה</u> · <u onclick="event.stopPropagation();yeDone()">כבר טיפלתי</u>';b.onclick=function(){yeSheet()}}
function yeSheet(){var y=new Date().getFullYear(),l=yeItems();
  $('sheetBody').innerHTML='<b>לפני סוף שנת '+y+'</b><small class="m">מה עוד אפשר לעשות עד 31.12. מידע כללי בלבד ולא ייעוץ מס.</small>'+
    l.map(function(x){return '<div class="card yeI" data-k="'+x.k+'" style="margin:6px 0"><div class="top" style="gap:8px"><small style="line-height:1.5">'+(x.w?'⚠️ ':'✅ ')+esc(x.t)+'</small>'+(x.go?'<button class="ghost" style="width:auto;flex:none;padding:4px 12px" onclick=\''+x.go+'\'>פתיחה</button>':'')+'</div></div>'}).join('')+
    '<button class="ghost" onclick="yeDone();closeS()">כבר טיפלתי (להסתיר עד השנה הבאה)</button><button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}
function yeGo(w){closeS();if(w==='exp')return qaExp();if(w==='pay')return qaPay();tab='dash';render();setTimeout(function(){var c=$(w);if(c)c.scrollIntoView({block:'center'})},50)}
function yeDone(){try{localStorage.setItem('er-ye-done',String(new Date().getFullYear()))}catch(e){}var b=$('yeb');if(b)b.hidden=true}
