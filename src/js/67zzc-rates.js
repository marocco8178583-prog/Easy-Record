/* ---- Raise rates for all clients at once (העלאת תעריף לכל הלקוחות). Settings button #rtBtn (index.template.html).
   Changes only the client rates (c.rate daily, c.hrate hourly) and, if chosen, the defaults (S.rate, S.hrate).
   Not changed: project rates (p.rate / p.hrate), work days already recorded (e.rate / e.amount) and quotes (S.qts).
   Sync: like saveC, the fields are set and save() runs; stamp() notices the changed hash, bumps ver/up and the record syncs.
   Archived clients, professionals (kind 'pro') and clients without an own rate are not listed. Undo from the toast. ---- */

/* pure: new rate. mode 'pct' (val = percent) or 'fix' (val = amount added). Rounded UP to whole shekels or to 10,
   so a raise never rounds back down to the old rate. 0 / missing rate stays as it is. */
function rateBump(v,mode,val,round){v=+v||0;val=+val||0;if(v<=0)return v;
  var r=mode==='fix'?v+val:v*(1+val/100);r=Math.round(r*100)/100;var st=+round===10?10:1;return Math.round(Math.ceil(r/st-1e-9)*st*100)/100}
/* Fixed amount = per day: hourly rates stay as they are (+50 ₪ on an hourly 70 would be +71%). */
function rateBumpK(v,k,mode,val,round){return mode==='fix'&&k==='hrate'?v:rateBump(v,mode,val,round)}
function rateErr(mode,val){var s=String(val==null?'':val).trim(),n=+s;
  if(mode==='fix'){if(s===''||!isFinite(n)||n<1)return 'הזן סכום חיובי';if(n>100000)return 'הזן סכום עד 100,000';return ''}
  if(s===''||!isFinite(n)||n<1||n>100)return 'הזן אחוז בין 1 ל-100';return ''}
function rateClients(){return (S.clients||[]).filter(function(c){return c&&!c.arch&&c.kind!=='pro'&&((+c.rate||0)>0||(+c.hrate||0)>0)})}
/* apply to the chosen rows; returns what is needed to undo. sel: {def:true, '<client id>':true} */
function rateApply(mode,val,round,sel){var u={def:null,cl:[]};
  if(sel.def&&((+S.rate||0)>0||(+S.hrate||0)>0)){u.def={rate:S.rate,hrate:S.hrate};
    if((+S.rate||0)>0)S.rate=rateBumpK(S.rate,'rate',mode,val,round);if((+S.hrate||0)>0)S.hrate=rateBumpK(S.hrate,'hrate',mode,val,round);u.def.nr=S.rate;u.def.nh=S.hrate}
  rateClients().forEach(function(c){if(!sel[c.id])return;var x={id:c.id,rate:c.rate,hrate:c.hrate};u.cl.push(x);
    if((+c.rate||0)>0)c.rate=rateBumpK(c.rate,'rate',mode,val,round);if((+c.hrate||0)>0)c.hrate=rateBumpK(c.hrate,'hrate',mode,val,round);x.nr=c.rate;x.nh=c.hrate});
  return u}
/* Undo restores a rate only if it still holds the value this raise set, so an edit made since (here or synced from another device) is kept. */
function rateUndoApply(u){if(!u)return;if(u.def){if(S.rate===u.def.nr)S.rate=u.def.rate;if(S.hrate===u.def.nh)S.hrate=u.def.hrate}
  u.cl.forEach(function(x){var c=(S.clients||[]).find(function(y){return y.id===x.id});if(!c)return;
    if(c.rate===x.nr){if(x.rate===undefined)delete c.rate;else c.rate=x.rate}if(c.hrate===x.nh){if(x.hrate===undefined)delete c.hrate;else c.hrate=x.hrate}})}

/* ---------- UI ---------- */
var RT=null,RTU=null;
function rtCur(){return S.cur||'₪'}
function rtSheet(){if(typeof RO!=='undefined'&&RO)return info('במצב צפייה בלבד אי אפשר לשנות תעריפים.');
  var sel={def:true};rateClients().forEach(function(c){sel[c.id]=true});RT={mode:'pct',val:'5',round:1,sel:sel};rtDraw()}
function rtSeg(id,on,t,fn){return '<button type="button" id="'+id+'" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'" style="min-height:44px" onclick="'+fn+'">'+t+'</button>'}
function rtDraw(){var r=RT,cu=rtCur();
  $('sheetBody').innerHTML='<b>העלאת תעריף ללקוחות</b><small class="m">התעריף החדש יחול על ימי עבודה שתרשום מעכשיו.</small>'+
    '<div class="tabs" role="group" aria-label="סוג ההעלאה" style="margin:0">'+rtSeg('rtPct',r.mode==='pct','באחוזים',"rtMode('pct')")+rtSeg('rtFix',r.mode==='fix','בסכום קבוע ('+esc(cu)+')',"rtMode('fix')")+'</div>'+
    '<div><label for="rtV" style="margin-top:0">'+(r.mode==='fix'?'כמה '+esc(cu)+' להוסיף לכל תעריף יומי (תעריף שעתי לא משתנה)':'כמה אחוזים להוסיף')+'</label>'+
    '<input id="rtV" type="number" inputmode="decimal" min="1" max="'+(r.mode==='fix'?100000:100)+'" step="any" value="'+esc(r.val)+'" aria-describedby="rtE" oninput="rtUpd()">'+
    '<small id="rtE" class="owe" role="alert" style="display:block;margin-top:4px" hidden></small></div>'+
    '<div><label id="rtRL" style="margin-top:0">עיגול כלפי מעלה</label><div class="tabs" role="group" aria-labelledby="rtRL" style="margin:0">'+rtSeg('rtR1',+r.round!==10,'לשקל',"rtRound(1)")+rtSeg('rtR10',+r.round===10,'ל-10 '+esc(cu),"rtRound(10)")+'</div></div>'+
    '<div class="card" id="rtL" style="margin:0;padding:4px 12px"></div>'+
    '<small class="m">ימי עבודה שכבר נרשמו והצעות מחיר לא משתנים. תעריפי פרויקטים לא משתנים.</small>'+
    '<button class="full" id="rtGo" style="margin-top:0;min-height:44px" onclick="rtGo()"></button><button class="ghost" style="min-height:44px" onclick="closeS()">ביטול</button>';
  /* #sheetBody is a flex column: with a long client list, children would shrink and clip the button text */
  [].forEach.call($('sheetBody').children,function(x){x.style.flexShrink='0'});
  $('sheet').hidden=false;rtUpd()}
function rtMode(m){if(!RT||RT.mode===m)return;RT.mode=m;RT.val=m==='fix'?'50':'5';rtDraw();try{$('rtV').focus()}catch(e){}}
function rtRound(n){if(!RT)return;RT.round=n;['rtR1','rtR10'].forEach(function(id){var b=$(id),on=(id==='rtR10')===(n===10);if(b){b.className=on?'on':'';b.setAttribute('aria-pressed',on?'true':'false')}});rtUpd()}
function rtTog(el){if(!RT)return;RT.sel[el.dataset.k]=el.checked;rtBtn()}
function rtLine(o,mode,val,round){var p=[],ok=!rateErr(mode,val);
  [['rate','יומי'],['hrate','שעתי']].forEach(function(x){var v=+o[x[0]]||0;if(v>0)p.push(x[1]+' '+nis(v)+(ok?(mode==='fix'&&x[0]==='hrate'?' (ללא שינוי)':' ← '+nis(rateBumpK(v,x[0],mode,val,round))):''))});return p.join(' · ')}
function rtRow(k,name,line,on,dis){return '<label style="display:flex;gap:10px;align-items:center;min-height:44px;margin:0;padding:6px 0;border-bottom:1px solid var(--line);color:var(--ink);cursor:pointer">'+
  '<input type="checkbox" data-k="'+k+'" style="width:22px;height:22px;flex:none;margin:0;accent-color:var(--brand)"'+(on?' checked':'')+(dis?' disabled':'')+' onchange="rtTog(this)">'+
  '<span style="min-width:0;flex:1;overflow-wrap:anywhere"><b>'+name+'</b><br><small class="m">'+line+'</small></span></label>'}
function rtUpd(){var r=RT;if(!r)return;var v=$('rtV');if(v)r.val=v.value;var e=rateErr(r.mode,r.val),eb=$('rtE');
  if(eb){eb.textContent=e;eb.hidden=!e}if(v)v.setAttribute('aria-invalid',e?'true':'false');
  var L=rateClients(),hasDef=(+S.rate||0)>0||(+S.hrate||0)>0,h=rtRow('def','תעריף ברירת מחדל',hasDef?rtLine(S,r.mode,r.val,r.round):'לא הוגדר תעריף ברירת מחדל',hasDef&&r.sel.def,!hasDef);
  if(!L.length)h+='<small class="m" id="rtNone" style="display:block;padding:8px 0">לאף לקוח אין תעריף משלו – הלקוחות משתמשים בתעריף ברירת המחדל</small>';
  else h+=L.map(function(c){return rtRow(c.id,esc(c.name||''),rtLine(c,r.mode,r.val,r.round),!!r.sel[c.id],false)}).join('');
  var l=$('rtL');if(l){l.innerHTML=h;var last=l.lastElementChild;if(last&&last.tagName==='LABEL')last.style.borderBottom='0'}rtBtn()}
function rtCount(){var r=RT,n=rateClients().filter(function(c){return r.sel[c.id]}).length,d=!!r.sel.def&&((+S.rate||0)>0||(+S.hrate||0)>0);return {n:n,d:d}}
function rtWho(k){var t=k.n===1?'ללקוח אחד':k.n?'ל-'+k.n+' לקוחות':'';return k.n&&k.d?t+' ולברירת המחדל':t}
function rtBtn(){var b=$('rtGo');if(!b||!RT)return;var k=rtCount(),e=rateErr(RT.mode,RT.val);
  b.textContent=!k.n&&!k.d?'סמן לפחות שורה אחת':k.n?'עדכון התעריף '+rtWho(k):'עדכון תעריף ברירת המחדל';b.disabled=!!e||(!k.n&&!k.d);b.style.opacity=b.disabled?'.5':''}
function rtGo(){if(typeof RO!=='undefined'&&RO)return info('במצב צפייה בלבד אי אפשר לשנות תעריפים.');var r=RT;if(!r)return;rtUpd();
  if(rateErr(r.mode,r.val))return;var k=rtCount();if(!k.n&&!k.d)return;
  RTU=rateApply(r.mode,+r.val,r.round,r.sel);RT=null;save();closeS();try{setVals()}catch(e){}render();
  rtToast(k.n?'התעריף עודכן '+rtWho(k):'תעריף ברירת המחדל עודכן')}
function rtUndo(){var u=RTU;RTU=null;rtToastHide();if(!u)return;rateUndoApply(u);save();try{setVals()}catch(e){}render();toast('✓ התעריפים הקודמים שוחזרו')}
/* own toast with an undo button: #toast is pointer-events:none and text only */
function rtToastHide(){var t=$('rtToast');if(t){clearTimeout(t._h);t.remove()}}
function rtToast(m){rtToastHide();try{sndPlay('save')}catch(e){}var t=document.createElement('div');t.id='rtToast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');
  t.style.cssText='position:fixed;inset-inline:16px;bottom:calc(96px + env(safe-area-inset-bottom,0px));margin:0 auto;max-width:480px;z-index:9998;display:flex;align-items:center;gap:10px;background:var(--brand);color:var(--onbrand);padding:6px 6px 6px 6px;padding-inline-start:16px;border-radius:12px;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,.18)';
  if(document.documentElement.hasAttribute('data-nav'))t.style.bottom='calc(20px + env(safe-area-inset-bottom,0px))';
  t.innerHTML='<span id="rtToastM" style="flex:1;min-width:0">✓ '+esc(m)+'</span><button type="button" id="rtUndoB" style="flex:none;min-height:44px;padding:8px 16px;background:var(--card);color:var(--ink)" onclick="rtUndo()">ביטול</button>';
  document.body.appendChild(t);t._h=setTimeout(function(){if(t.parentNode)t.remove();RTU=null},10000)}
/* hidden in view-only mode, like the backup reminder */
(function(){var r0=render;render=function(){var x=r0.apply(this,arguments);try{var b=$('rtBtn');if(b)b.hidden=typeof RO!=='undefined'&&!!RO}catch(e){}return x}})();
