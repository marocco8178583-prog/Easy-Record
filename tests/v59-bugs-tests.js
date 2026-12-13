/* v59 bug fix: the accountant export (accData in src/js/63-accountant.js) showed withholding tax (p.wh, beta.57) only as a column
   on the payments sheet, which had 5 column widths for 6 columns, and the summary sheet had no yearly withholding total although
   the tax card counts it as an income-tax advance (whY, by payment-date year). Now: summary row "ניכוי מס במקור מלקוחות" when the
   year's total > 0, 6 widths on the payments sheet, and a line on the advances sheet. Checked on accData and on the real xlsx. */
const {chromium}=require('./pw'),path=require('path'),URL=process.argv[2]&&/\.html$/.test(process.argv[2])?'file://'+path.resolve(process.argv[2]):'file://'+path.join(__dirname,'..','dist','index.html');
const LBL='ניכוי מס במקור מלקוחות';
(async()=>{const b=await chromium.launch();const R0=[];const ok=(n,c,d)=>R0.push([n,!!c,d]);const errs=[];
 const ctx=await b.newContext({viewport:{width:390,height:800}});await ctx.route(/supabase\.co|googleapis|gstatic|cloudflare/,r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(700);
 const setup=(o)=>p.evaluate(o=>{gLocal();window.info=function(){};S.vatOn=!!o.vat;S.vatInc='inc';S.txPaid=o.tp||[];S.pnDep=[];
   S.clients=[{id:1,name:'א'},{id:2,name:'ב'}];
   S.entries=[{id:11,cid:1,date:'2025-03-01',days:1,rate:1180,amount:1180},{id:12,cid:2,date:'2025-07-01',days:2,rate:1000,amount:2000}];
   S.pays=o.wh?[{id:21,cid:1,date:'2025-03-02',amount:1180,method:'העברה',wh:50},{id:22,cid:2,date:'2025-07-02',amount:2000,wh:100.25},
     {id:23,cid:1,date:'2024-12-31',amount:500,wh:30},{id:24,cid:2,date:'2026-01-01',amount:400,wh:40},{id:25,cid:2,date:'2025-08-01',amount:300}]
     :[{id:21,cid:1,date:'2025-03-02',amount:1180},{id:22,cid:2,date:'2025-07-02',amount:2000},{id:25,cid:2,date:'2025-08-01',amount:300}];
   save();derive();
   const A=accData(2025),sum=A.sheets[0].rows,row=k=>{const r=sum.find(x=>x[0]===k);return r?r[1]:undefined};
   const adv=A.sheets.find(s=>s.name==='מקדמות');
   return {whRow:row('ניכוי מס במקור מלקוחות'),nRows:sum.filter(x=>x[0]==='ניכוי מס במקור מלקוחות').length,whY:whY(2025),
     inc:row('הכנסות לפי תאריך העבודה'),paid:row('תקבולים (כסף שהתקבל בפועל לפי תאריך התשלום)'),it:row('מקדמות מס הכנסה ששולמו'),
     idx:sum.findIndex(x=>x[0]==='ניכוי מס במקור מלקוחות'),itIdx:sum.findIndex(x=>x[0]==='מקדמות מס הכנסה ששולמו'),
     advWh:adv?(adv.rows.find(x=>/ניכוי מס במקור/.test(x[0]||''))||null):undefined,
     widths:A.sheets.map(s=>({n:s.name,w:(s.widths||[]).length,c:Math.max.apply(null,s.rows.map(r=>r.length))})),
     payTotal:A.sheets.find(s=>s.name==='תקבולים').rows.slice(-1)[0]}},o);
 let r;
 // 1. withholding in two 2025 payments, one in 2024 and one in 2026: only 2025 counted, same as the tax card
 r=await setup({wh:true});
 ok('סיכום: שורת "'+LBL+'" = 150.25 (רק תשלומי 2025)',r.whRow===150.25&&r.nRows===1,JSON.stringify(r));
 ok('סיכום: אותו סכום כמו בכרטיס המס (whY)',r.whRow===r.whY,JSON.stringify(r));
 ok('גיליון תקבולים: שורת סה״כ ניכוי = 150.25',r.payTotal[5]===150.25,JSON.stringify(r.payTotal));
 const pay=r.widths.find(x=>x.n==='תקבולים');
 ok('גיליון תקבולים: 6 רוחבי עמודות ל-6 עמודות',pay.w===6&&pay.c===6,JSON.stringify(pay));
 const bad=r.widths.filter(x=>x.w<x.c);ok('בכל הגיליונות יש רוחב לכל עמודה',!bad.length,JSON.stringify(bad));
 ok('ההכנסות והתקבולים בסיכום לא השתנו (בלי מע״מ)',r.inc===3180&&r.paid===3480,JSON.stringify(r));
 // 2. no withholding: no row at all (like the advances rows, shown only when there is data)
 r=await setup({wh:false});
 ok('בלי ניכוי במקור: אין שורת "'+LBL+'"',r.whRow===undefined&&r.nRows===0,JSON.stringify(r));
 ok('בלי ניכוי במקור: ההכנסות והתקבולים זהים',r.inc===3180&&r.paid===3480,JSON.stringify(r));
 // 3. VAT on: the withholding total is the stored amount, base rows unchanged
 r=await setup({wh:true,vat:true});
 ok('עם מע״מ: הניכוי 150.25, ההכנסות והתקבולים לא השתנו',r.whRow===150.25&&r.inc===3180&&r.paid===3480,JSON.stringify(r));
 // 4. with income-tax advances: the withholding row sits right before the advance rows; the advances sheet notes it
 r=await setup({wh:true,tp:[{d:'2025-04-15',a:1000,k:'it'},{d:'2024-04-15',a:999,k:'it'}]});
 ok('עם מקדמות: מקדמות מס הכנסה = 1000 (לא כולל את הניכוי)',r.it===1000,JSON.stringify(r));
 ok('עם מקדמות: השורה מופיעה ממש לפני שורות המקדמות',r.idx>0&&r.idx+1===r.itIdx,JSON.stringify(r));
 ok('גיליון מקדמות: שורה של ניכוי במקור 150.25',r.advWh&&r.advWh[2]===150.25,JSON.stringify(r.advWh));
 r=await setup({wh:false,tp:[{d:'2025-04-15',a:1000,k:'it'}]});
 ok('גיליון מקדמות בלי ניכוי: אין שורת ניכוי',r.advWh===null,JSON.stringify(r.advWh));
 // 5. the real xlsx: summary sheet XML has the row, payments sheet has 6 <col>
 await setup({wh:true});
 r=await p.evaluate(async()=>{const A=accData(2025),z=await JSZip.loadAsync(await xlsxBook(A.sheets));
   const s1=await z.file('xl/worksheets/sheet1.xml').async('string'),s3=await z.file('xl/worksheets/sheet3.xml').async('string');
   return {row:/<row r="\d+"><c r="A\d+" t="inlineStr"><is><t xml:space="preserve">ניכוי מס במקור מלקוחות<\/t><\/is><\/c><c r="B\d+"><v>150\.25<\/v><\/c><\/row>/.test(s1),cols:(s3.match(/<col /g)||[]).length}});
 ok('קובץ xlsx: גיליון הסיכום מכיל את השורה עם 150.25',r.row,JSON.stringify(r));
 ok('קובץ xlsx: בגיליון התקבולים 6 עמודות מוגדרות',r.cols===6,JSON.stringify(r));
 ok('אין שגיאות בדף',!errs.length,errs.join(' | '));
 await b.close();
 let f=0;R0.forEach(([n,c,d])=>{if(!c)f++;console.log((c?'PASS':'FAIL')+' '+n+(c?'':' :: '+String(d).slice(0,400)))});
 console.log(`\n${R0.length-f}/${R0.length} passed`);process.exit(f?1:0)})();
