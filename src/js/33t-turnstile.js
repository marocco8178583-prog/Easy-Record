/* ---- beta.46: real "I'm not a robot" check with Cloudflare Turnstile, verified by the server (Supabase Auth CAPTCHA).
   Inert until config.js has turnstileSiteKey: then the in-app checkbox is replaced by the Turnstile widget, and the token is sent
   with sign-in / sign-up / password reset / one-time code requests (gotrue_meta_security.captcha_token). Each token is used once.
   Order matters: deploy the site key FIRST, then turn on CAPTCHA in Supabase (Authentication > Attack Protection, Turnstile + secret key);
   with CAPTCHA on in Supabase and no token, the server refuses every sign-in.
   If the Turnstile script cannot load (offline / blocked), the old checkbox comes back so the screen is never stuck. ---- */
var TS={key:'',tok:'',id:null,st:'',t0:0};
function tsKey(){var c=window.ER_CONFIG||{};return typeof c.turnstileSiteKey==='string'&&/^[0-9A-Za-z_-]{10,}$/.test(c.turnstileSiteKey)?c.turnstileSiteKey:''}
function tsOn(){return !!tsKey()&&TS.st!=='fail'}
/* requests that the server checks when CAPTCHA is on */
function tsNeeds(path,method){return method==='POST'&&/^\/auth\/v1\/(token\?grant_type=password|signup|recover|otp|resend)/.test(path)}
function tsLoad(){if(!tsKey()||TS.st)return;TS.st='loading';
  window.tsReady=function(){TS.st='ready';tsMount()};
  var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=tsReady';s.async=true;s.defer=true;
  s.onerror=function(){tsFail()};document.head.appendChild(s);
  setTimeout(function(){if(TS.st==='loading')tsFail()},15000)}
function tsFail(){TS.st='fail';TS.tok='';var w=$('gTsW');if(w)w.hidden=true;try{gBotUpd()}catch(e){}}
function tsMount(){var el=$('gTs');if(!el||TS.st!=='ready'||!window.turnstile)return;if(TS.id!==null)return;
  try{TS.id=turnstile.render(el,{sitekey:tsKey(),language:'he',theme:'auto',action:'login',
    callback:function(t){TS.tok=t;gBotUpd()},'expired-callback':function(){TS.tok='';gBotUpd()},
    'error-callback':function(){TS.tok='';gBotUpd();return false}})}catch(e){tsFail()}}
function tsReset(){TS.tok='';try{if(window.turnstile&&TS.id!==null)turnstile.reset(TS.id)}catch(e){}}
/* is the gate showing an action that needs the check? */
function tsWanted(){return ['gIn','gUp','gOt','gFg','gVf'].some(function(k){var x=$(k);return x&&!x.hidden})}
function tsSync(){var w=$('gTsW');if(!w)return;var on=tsOn()&&tsWanted();w.hidden=!on;if(on){tsLoad();tsMount()}}
function botOk(){return tsOn()?!!TS.tok:!!($('gBot')&&$('gBot').checked)}
function botMsg(){return tsOn()?'השלם את בדיקת האבטחה ("אני לא רובוט") ונסה שוב':'סמן את הריבוע "אני לא רובוט" כדי להיכנס'}
