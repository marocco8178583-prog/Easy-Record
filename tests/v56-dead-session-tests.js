/* beta.56: when the server has ended the sign-in (refresh gets a definite 4xx, e.g. refresh_token_not_found after signing out
   on another device), the app stops syncing and shows the sign-in screen with a clear message - instead of polling with a dead
   token for hours. Local data, pending changes and the device owner are kept (aDead in src/js/32-auth.js). Network errors,
   5xx, 429 and a renewal done a moment ago by another tab do NOT sign out. */
const {chromium}=require('./pw'),path=require('path'),URL='file://'+path.join(__dirname,'..','dist','index.html');
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const p=await (await b.newContext({viewport:{width:360,height:740}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 await p.evaluate(()=>{gLocal();window.info=function(){};S.clients=[{id:1,name:'נוח',rate:600}];S.entries=[{id:5,date:'2026-12-01',cid:1,amt:600,ver:3,bv:1}];save();
   authCfg=function(){return true};CFG.supabaseUrl='https://x.supabase.co';CFG.supabaseAnonKey='anon';
   window.STOPS=0;stopSb=function(){STOPS++};
   window.SETS=function(){aSet({access_token:'old',refresh_token:'r1',expires_at:Date.now()-1000,user:{id:'u1',email:'a@b.co'}});gShow(false)};
   window.MOCK=null;const of=window.fetch;window.fetch=function(u,o){if(String(u).indexOf('/auth/v1/token')>=0&&MOCK)return MOCK();return of(u,o)};
   window.J=(st,o)=>Promise.resolve(new Response(JSON.stringify(o||{}),{status:st,headers:{'content-type':'application/json'}}))});

 const run=mock=>p.evaluate(async m=>{SETS();MOCK=new Function('return ('+m+')()');const r=await aRefresh('old');await new Promise(x=>setTimeout(x,20));
   return {ret:!!r,sess:!!aGet(),gate:!$('gate').hidden,msg:$('gErr').textContent,stops:STOPS,ent:S.entries.length,pend:S.entries[0].ver>S.entries[0].bv,local:localStorage.getItem(LOCALK)}},mock);

 let r=await run("()=>J(400,{error_code:'refresh_token_not_found'})");
 ok('החיבור פג בשרת (400): הכניסה נמחקת ומסך הכניסה מופיע',!r.ret&&!r.sess&&r.gate,JSON.stringify(r));
 ok('הסנכרון נעצר',r.stops===1,JSON.stringify(r));
 ok('הודעה ברורה שצריך להתחבר שוב',/להתחבר שוב/.test(r.msg),r.msg);
 ok('הנתונים במכשיר והשינויים הממתינים נשמרו',r.ent===1&&r.pend,JSON.stringify(r));
 r=await run("()=>J(401,{})");
 ok('401 בחידוש: גם מבקש להתחבר שוב',!r.sess&&r.gate,JSON.stringify(r));

 await p.evaluate(()=>{STOPS=0});
 r=await run("()=>Promise.reject(new TypeError('Failed to fetch'))");
 ok('בעיית רשת: לא מנתקים',r.sess&&!r.gate&&r.stops===0,JSON.stringify(r));
 r=await run("()=>J(503,{})");
 ok('שרת לא זמין (5xx): לא מנתקים',r.sess&&!r.gate&&r.stops===0,JSON.stringify(r));
 r=await run("()=>J(429,{})");
 ok('יותר מדי בקשות (429): לא מנתקים',r.sess&&!r.gate&&r.stops===0,JSON.stringify(r));
 r=await run("()=>{aSet({access_token:'new2',refresh_token:'r2',expires_at:Date.now()+3600e3,user:{id:'u1'}});return J(400,{error_code:'refresh_token_already_used'})}");
 ok('לשונית אחרת חידשה את הכניסה באותו רגע: לא מנתקים',r.ret&&r.sess&&!r.gate&&r.stops===0,JSON.stringify(r));
 r=await run("()=>J(200,{access_token:'fresh',refresh_token:'r3',expires_in:3600,user:{id:'u1',email:'a@b.co'}})");
 ok('חידוש רגיל: ממשיכים כרגיל',r.ret&&r.sess&&!r.gate,JSON.stringify(r));

 ok('אין שגיאות JavaScript',!errs.length,errs.join('|'));
 let f=0;R0.forEach(x=>{console.log((x[1]?'PASS ':'FAIL ')+x[0]+(x[1]?'':'  -> '+x[2]));if(!x[1])f++});console.log((R0.length-f)+'/'+R0.length+' passed');await b.close();process.exit(f?1:0)})();
