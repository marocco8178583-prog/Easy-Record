/* ---- beta.45: monthly statement for a client (WhatsApp / copy), receipt details to paste into the receipts app (Sumit),
   and a spring reminder to send last year's file to the accountant. ---- */

/* ---------- monthly statement ---------- */
function stmtMonths(cid){var m={};S.entries.forEach(function(e){if(e.cid===cid&&e.date)m[e.date.slice(0,7)]=1});return Object.keys(m).sort().reverse()}
function stmtText(c,ym){var es=S.entries.filter(function(e){return e.cid===c.id&&e.date.slice(0,7)===ym}).sort(function(a,b){return a.date.localeCompare(b.date)}),
    tot=0,pd=0,dy=0,prev=0,mm=ym.slice(5,7)+'/'+ym.slice(0,4);
  S.entries.forEach(function(e){if(e.cid===c.id&&e.date.slice(0,7)<ym)prev+=c100(e.bl)});
  var lines=es.map(function(e){tot+=c100(e.amount);pd+=c100(Math.min(e.pa,e.amount));dy+=+e.days||0;
    var w=e.t1&&e.t2?hf(eh(e))+' שעות':(e.days===1?'יום אחד':e.days+' ימים');
    return '• '+fmt(e.date)+' · '+w+' · '+nis(e.amount)+(e.paid?' · שולם':e.pa>0?' · שולם '+nis(e.pa)+', נשאר '+nis(e.bl):'')});
  var left=tot-pd;
  return 'שלום '+c.name+',\nפירוט העבודה לחודש '+mm+':\n'+lines.join('\n')+'\n\nסה״כ לחודש: '+nis(tot/100)+(pd?'\nשולם: '+nis(pd/100):'')+'\nנשאר לתשלום לחודש הזה: '+nis(Math.max(left,0)/100)+
    (prev>0.4?'\nיתרה פתוחה מחודשים קודמים: '+nis(prev/100)+'\nסה״כ פתוח: '+nis((Math.max(left,0)+prev)/100):'')+(typeof payInfoTxt==='function'&&payInfoTxt()?'\n\n'+payInfoTxt():'')+'\n\nתודה רבה!'}
function stmtSheet(cid,ym){var c=cl(cid),ms=stmtMonths(cid);if(!ms.length)return info('אין ימי עבודה ללקוח הזה');if(ms.indexOf(ym)<0)ym=ms[0];
  var t=stmtText(c,ym),w=waNum(c.phone);CV=t;
  $('sheetBody').innerHTML='<b>פירוט חודשי ל'+esc(c.name)+'</b><label for="stM">חודש</label><select id="stM" style="width:100%" onchange="stmtSheet('+cid+',this.value)">'+
    ms.map(function(m){return '<option value="'+m+'"'+(m===ym?' selected':'')+'>'+m.slice(5,7)+'/'+m.slice(0,4)+'</option>'}).join('')+'</select>'+
    '<small class="m" id="stT" style="display:block;white-space:pre-wrap;line-height:1.5;margin:8px 0;max-height:40vh;overflow:auto">'+esc(t)+'</small>'+
    (w?'<a class="btn" id="stWa" target="_blank" rel="noopener" href="https://wa.me/'+w+'?text='+encodeURIComponent(t)+'">💬 שליחה בוואטסאפ</a>':'<small class="owe">אין טלפון ללקוח. אפשר להעתיק את הפירוט.</small>')+
    '<button class="ghost" onclick="cp(this)">העתקת הפירוט</button><button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}

/* ---------- receipt details for one payment (copy field by field into Sumit or another receipts app) ---------- */
function rcpFields(p){var c=cl(p.cid),ds=(p.alloc||[]).map(function(a){return S.entries.find(function(e){return e.id===a.eid})}).filter(Boolean).sort(function(a,b){return a.date.localeCompare(b.date)});
  var f=[['שם הלקוח',c.name||'']];if(c.phone)f.push(['טלפון',c.phone]);if(c.email)f.push(['אימייל',c.email]);
  f.push(['סכום',String(Math.round(p.amount*100)/100)]);if(+p.wh>0)f.push(['ניכוי מס במקור',nis(p.wh)],['התקבל בפועל',nis(r2(p.amount-p.wh))]);f.push(['תאריך התשלום',fmt(p.date)],['אמצעי תשלום',p.method||'כללי'],
    ['תיאור',ds.length?'עבודה '+(ds.length===1?'בתאריך ':'בתאריכים ')+ds.map(function(e){return fmt(e.date)}).join(', '):'תשלום עבור עבודה']);return {f:f,ds:ds}}
var RCPF=[];
function rcpSheet(pid){var p=S.pays.find(function(x){return x.id===pid});if(!p)return;var r=rcpFields(p),u=/^https:\/\/[^\s"'<>]+$/.test(S.payUrl||'')?S.payUrl:'https://app.sumit.co.il',n=(S.payName||'סאמיט').slice(0,30),
    done=r.ds.length&&r.ds.every(function(e){return e.receipt});RCPF=r.f;CV=r.f.map(function(x){return x[0]+': '+x[1]}).join('\n');
  $('sheetBody').innerHTML='<b>פרטים לקבלה</b><small class="m">העתק כל שדה והדבק ב'+esc(n)+'.</small>'+
    r.f.map(function(x,i){return '<div class="top rcpF" style="margin:6px 0;gap:8px"><div style="min-width:0"><small class="m">'+esc(x[0])+'</small><br><b style="word-break:break-word">'+(x[0]==='טלפון'||x[0]==='אימייל'?'<bdi dir="ltr">'+esc(x[1])+'</bdi>':esc(x[0]==='סכום'?nis(+x[1]):x[1]))+'</b></div><button class="ghost" style="width:auto;flex:none;padding:4px 12px" onclick="rcpCp('+i+',this)">העתקה</button></div>'}).join('')+
    '<button class="ghost" onclick="cp(this)">העתקת הכל</button><a class="btn" target="_blank" rel="noopener" href="'+qa(u)+'">פתיחת '+esc(n)+'</a>'+
    (r.ds.length?'<button class="ghost" id="rcpDone" onclick="rcpDone('+pid+')">'+(done?'✓ סומן שהופקה קבלה':'סימון: הופקה קבלה')+'</button>':'')+
    '<button class="ghost" onclick="closeS()">סגירה</button>';$('sheet').hidden=false}
function rcpCp(i,b){var v=RCPF[i]&&RCPF[i][1];if(v==null)return;try{navigator.clipboard.writeText(String(v)).then(function(){b.textContent='הועתק'})}catch(e){b.textContent='ההעתקה נכשלה'}}
function rcpDone(pid){var p=S.pays.find(function(x){return x.id===pid});if(!p)return;rcpFields(p).ds.forEach(function(e){e.receipt=true});save();render();rcpSheet(pid);okSave('סומן שהופקה קבלה')}

/* ---------- spring reminder: last year's annual report (February to June, when last year has data) ---------- */
function arYear(now){now=now||new Date();var m=now.getMonth();if(m<1||m>5)return 0;var y=now.getFullYear()-1,p=String(y);
  var has=S.entries.some(function(e){return String(e.date).slice(0,4)===p})||(S.expenses||[]).some(function(x){return String(x.date).slice(0,4)===p})||S.pays.some(function(x){return String(x.date).slice(0,4)===p});return has?y:0}
function arDoneKey(){try{return localStorage.getItem('er-ar-done')||''}catch(e){return ''}}
function arCheck(){var b=$('arb');if(!b)return;var y=arYear();if(!y||arDoneKey()===String(y)){b.hidden=true;return}
  b.hidden=false;b.innerHTML='🧾 הדוח השנתי לשנת '+y+': כדאי להעביר לרואה החשבון את הקובץ של '+y+' · <u onclick="event.stopPropagation();arGo()">הורדת הקובץ</u> · <u onclick="event.stopPropagation();arDone()">כבר טיפלתי</u>';b.onclick=function(){arGo()}}
function arGo(){var y=arYear()||new Date().getFullYear()-1;tab='dash';render();try{accFill();var s=$('accY');if(s){if(![].some.call(s.options,function(o){return +o.value===y}))s.insertAdjacentHTML('afterbegin','<option value="'+y+'">'+y+'</option>');s.value=String(y)}var c=$('accCard');if(c)c.scrollIntoView({block:'center'})}catch(e){}}
function arDone(){try{localStorage.setItem('er-ar-done',String(arYear()||new Date().getFullYear()-1))}catch(e){}var b=$('arb');if(b)b.hidden=true}
