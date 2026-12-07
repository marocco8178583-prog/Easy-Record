// Playwright for the test suites, with a fallback when its own browser is missing.
// After `npm install`, the Playwright in node_modules may be a newer version than the Chromium
// installed on the machine (for example in the cloud test environment), and chromium.launch()
// then fails with "Executable doesn't exist". Instead of failing the whole suite:
//   1. try the normal launch (CI and a normal computer stop here);
//   2. try the Playwright installed globally (npm root -g), which matches the installed browser;
//   3. try the local Playwright with the newest Chromium found on disk.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const pw=require('playwright');
const missing=e=>/Executable doesn't exist|browserType\.launch: .*(not found|Failed to launch)/i.test(String(e&&e.message||e));

function globalPw(){
  const roots=[];if(process.env.NODE_PATH)roots.push(...process.env.NODE_PATH.split(path.delimiter));
  try{roots.push(cp.execSync('npm root -g',{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim())}catch(e){}
  for(const r of roots){const p=path.join(r,'playwright');
    if(r&&fs.existsSync(p)&&fs.realpathSync(p)!==fs.realpathSync(path.dirname(require.resolve('playwright/package.json'))))return require(p)}
  return null;
}
function browsersOnDisk(){
  const dirs=[process.env.PLAYWRIGHT_BROWSERS_PATH,'/opt/pw-browsers',path.join(os.homedir(),'.cache','ms-playwright'),path.join(os.homedir(),'Library','Caches','ms-playwright')].filter(Boolean);
  const rel=[['chromium_headless_shell-','chrome-headless-shell-linux64/chrome-headless-shell'],['chromium-','chrome-linux/chrome'],['chromium-','chrome-linux64/chrome']];
  const out=[];if(process.env.CHROME)out.push(process.env.CHROME);
  for(const d of dirs){let names=[];try{names=fs.readdirSync(d)}catch(e){continue}
    for(const [pre,file] of rel)names.filter(n=>n.startsWith(pre)&&/\d+$/.test(n)).sort((a,b)=>+b.split('-').pop()-+a.split('-').pop())
      .forEach(n=>{const f=path.join(d,n,file);if(fs.existsSync(f))out.push(f)})}
  return out;
}
const chromium=Object.create(pw.chromium);
chromium.launch=async function(opts){
  try{return await pw.chromium.launch(opts)}catch(e){
    if(!missing(e))throw e;
    const g=globalPw();
    if(g)try{return await g.chromium.launch(opts)}catch(e2){}
    for(const exe of browsersOnDisk())try{return await pw.chromium.launch(Object.assign({},opts,{executablePath:exe}))}catch(e3){}
    throw e;
  }
};
module.exports=Object.assign({},pw,{chromium});
