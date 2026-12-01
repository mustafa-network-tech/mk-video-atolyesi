// Q-10: veri hızını gerçek örneklerle belirler. Sıkıştırmanın zorlandığı beş içerik (yaprak/ağaç, su, saç, ince yazı,
// hareketli film greni) farklı veri hızlarında dışa aktarılır; çözülen kareler, dışa aktarmadaki sıkıştırılmamış çizimle
// tam çözünürlükte karşılaştırılır (PSNR). Ağır olduğu için npm test'e dahil değildir: node tests/quality.cjs [fhd|4k]
// Önce: python tests/fixtures2.py ve npm start (ya da test çalıştırıcısı).
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test-results'),base='http://127.0.0.1:4173';
const exe=process.env.MAVI_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const which=process.argv[2]||'fhd';
const RATES=which==='4k'?[12e6,16e6,24e6,32e6]:[4e6,6e6,8e6,10e6,14e6];
const field=(p,name,v)=>p.locator(`[data-field="${name}"]`).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},String(v));
const CONTENTS={
  'yaprak-agac':async p=>{await p.locator('#mediaPicker').setInputFiles(path.join(dir,'nature.jpg'));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);await p.locator('[data-tab="visual"]').click();await field(p,'zoom',1.6);await field(p,'motion','in').catch(()=>{});},
  'su':async p=>{await p.locator('#mediaPicker').setInputFiles(path.join(dir,'nature.jpg'));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);await p.locator('[data-tab="visual"]').click();await field(p,'zoom',2);await field(p,'y',-45);},
  'sac':async p=>{await p.locator('#mediaPicker').setInputFiles(path.join(dir,'portrait.jpg'));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);await p.locator('[data-tab="visual"]').click();await field(p,'zoom',2.2);await field(p,'y',22);},
  'ince-yazi':async p=>{await p.locator('#addScene').click();await p.locator('#addMenu [data-add="title"]').click();await p.locator('[data-tab="text"]').click();await p.locator('.text-chip').first().click();
    await p.locator('[data-field="text"]').fill(Array.from({length:22},(_,i)=>`Satır ${i+1}: ince yazı, şiir ve ışık — ğüşiöç`).join('\n'));await field(p,'fontSize',34);await p.locator('[data-field="textPosition"]').selectOption('middle');
    await p.locator('.subtab[data-sub="time"]').click();await p.locator('[data-textspan="all"]').click();},
  'film-gren':async p=>{await p.locator('#mediaPicker').setInputFiles(path.join(dir,'nature.jpg'));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);await p.locator('[data-tool="look"]').click();await p.locator('[data-look="renkli-eski"]').click();for(const [k,v] of [['fGrain',70],['fDust',60],['fWeave',40],['fFlick',30]])await field(p,k,v);}
};
(async()=>{
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});await ctx.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 const k=which==='4k'?2:1,rows=[];
 for(const [name,setup] of Object.entries(CONTENTS)){
  for(const vb of RATES){
   const p=await ctx.newPage();p.on('dialog',d=>d.accept());p.on('pageerror',e=>console.log('HATA',e.message));
   await p.goto(base+'/?vb='+vb);await p.waitForFunction(()=>document.body.dataset.ready==='true');await p.waitForFunction(()=>[...document.fonts].every(x=>x.status==='loaded'));
   await p.locator('#newProject').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===0);await setup(p);await p.locator('[data-tab="visual"]').click();await field(p,'dur',10).catch(()=>{});
   await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
   if(which==='4k')await p.locator('#exportRes').selectOption('4k');
   await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:60000});
   const wait=p.waitForEvent('download',{timeout:1800000});await p.locator('#startExport').click();const dl=await wait,file=`q-${which}-${name}-${vb/1e6}.mp4`;await dl.saveAs(path.join(dir,file));
   await p.waitForFunction(()=>!document.body.classList.contains('exporting'),null,{timeout:120000});
   const info=JSON.parse(await p.locator('#exportDialog').evaluate(d=>d.dataset.info));
   const psnr=await p.evaluate(async([file,times,k])=>{
     const v=document.createElement('video');v.muted=true;v.src='/test-results/'+file;await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j;});
     const out=[];
     for(const t of times){
       await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t+1/60;});await new Promise(r=>setTimeout(r,250));
       const W=1080*k,H=1920*k,a=document.createElement('canvas');a.width=W;a.height=H;const x=a.getContext('2d',{willReadFrequently:true});x.drawImage(v,0,0,W,H);const A=x.getImageData(0,0,W,H).data;
       const R=window.MaviDebug.renderFrame(t,k).getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
       let s=0,n=0;for(let i=0;i<A.length;i+=4)for(let c=0;c<3;c++){const d=A[i+c]-R[i+c];s+=d*d;n++;}
       out.push(+(10*Math.log10(255*255/Math.max(1e-9,s/n))).toFixed(2));
     }
     return out;},[file,[2,5,8],k]);
   const mean=+(psnr.reduce((a,b)=>a+b,0)/psnr.length).toFixed(2),worst=Math.min(...psnr);
   rows.push({content:name,mbit:vb/1e6,mb:+(info.bytes/1048576).toFixed(1),psnr,mean,worst,exportMs:info.ms});
   console.log(which,name.padEnd(12),(vb/1e6)+' Mbit/sn',(info.bytes/1048576).toFixed(1)+' MB','PSNR',psnr.join(' / '),'ort',mean,'en kötü',worst,info.ms+' ms');
   fs.unlinkSync(path.join(dir,file));await p.close();
  }
 }
 fs.writeFileSync(path.join(dir,`quality-report-${which}.json`),JSON.stringify(rows,null,2));await browser.close();
 // Karar: her içerik için hedefi (ort ≥ 38, en kötü ≥ 33) sağlayan en düşük veri hızı; genel karar en zor içeriğe göre.
 const need={};for(const r of rows)if(r.mean>=38&&r.worst>=33)need[r.content]=Math.min(need[r.content]??1e9,r.mbit);
 console.log('Hedefi sağlayan en düşük veri hızı (Mbit/sn):',JSON.stringify(need));
})().catch(e=>{console.error(e);process.exitCode=1;});
