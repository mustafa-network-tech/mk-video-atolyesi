const {spawn}=require('node:child_process');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
let server;
async function running(){try{const r=await fetch('http://127.0.0.1:4173/index.html',{signal:AbortSignal.timeout(1500)});return r.ok&&(await r.text()).includes('Mavi Kadraj');}catch{return false;}}
function run(args){return new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{cwd:root,stdio:'inherit',windowsHide:true});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error(args.join(' ')+' failed: '+code)));});}
(async()=>{
 try{
   if(!await running()){server=spawn(process.execPath,['server.cjs'],{cwd:root,stdio:'inherit',windowsHide:true});for(let i=0;i<30&&!await running();i++)await new Promise(r=>setTimeout(r,100));if(!await running())throw new Error('Yerel test sunucusu başlatılamadı.');}
   await run(['--test','tests/history.test.cjs','tests/mp4.test.cjs','tests/grade.test.cjs','tests/voice.test.cjs']);
   await run(['tests/workflow.cjs']);
   await run(['tests/interaction.cjs']);
   await run(['tests/styles.cjs']);
   await run(['tests/save.cjs']);
   await run(['tests/texts.cjs']);
   await run(['tests/clipboard.cjs']);
   await run(['tests/looks.cjs']);
   await run(['tests/voice.cjs']);
   await run(['tests/export.cjs']);
 }finally{server?.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
