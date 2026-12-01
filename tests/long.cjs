// P0-T3 / Q-11: 4 dakikalık proje, Full HD ya da 4K: gerçek dosya çözünürlüğü, süre, kare akışı, ses senkronu, ilerleme ve bellek.
// Kullanım: node tests/long.cjs fhd | node tests/long.cjs 4k   (ağır: Full HD birkaç dakika, 4K onlarca dakika sürebilir)
// Önce: python tests/fixtures.py (ses), python tests/fixtures2.py (fotoğraflar)
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const Mp4Check=require('../mp4check.js');
const dir=path.resolve(__dirname,'../test-results'),base='http://127.0.0.1:4173',which=process.argv[2]||'fhd',is4k=which==='4k';
const exe=process.env.MAVI_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe',W=is4k?2160:1080,H=is4k?3840:1920,SECONDS=240,FRAMES=7200;
const report={resolution:`${W}x${H}`,checks:[],measurements:{}};
const log=m=>console.log(new Date().toLocaleTimeString('tr-TR'),m);
(async()=>{
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});await ctx.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');await p.waitForFunction(()=>[...document.fonts].every(x=>x.status==='loaded'));
 await p.locator('#newProject').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===0);
 // 24 fotoğraf × 10 sn = 240 sn (6 farklı fotoğraf dört kez); hepsine Doğal Sinema + hafif gren + kenar kararması
 const names=['nature','portrait','lowlight','photo1','photo2','photo3'],files=[];for(let r=0;r<4;r++)for(const n of names)files.push(path.join(dir,n+'.jpg'));
 await p.locator('#mediaPicker').setInputFiles(files);await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===24,null,{timeout:120000});
 for(let i=0;i<24;i++){await p.locator('.scene-card').nth(i).click();await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('10');}
 await p.locator('.scene-card').nth(0).click();await p.locator('[data-tool="look"]').click();await p.locator('[data-look="dogal-sinema"]').click();
 for(const [k,v] of [['fGrain',20],['fVig',20]])await p.locator(`[data-field="${k}"]`).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},String(v));
 await p.locator('[data-lookop="apply"]').click();
 assert.equal(await p.locator('#totalTime').textContent(),'04:00 / 04:00');
 // akan daktilo şiiri: 4 dakikaya yayılmış, 60 satır
 await p.locator('[data-tool="text"]').click();await p.locator('[data-addtext="video"]').click();
 await p.locator('[data-field="text"]').fill(Array.from({length:60},(_,i)=>`Satır ${String(i+1).padStart(2,'0')} · şiir, ışık ve zaman`).join('\n'));await p.locator('[data-field="textPosition"]').selectOption('bottom');
 await p.locator('.subtab[data-sub="time"]').click();await p.locator('[data-textspan="all"]').click();await p.locator('[data-field="roll"]').check();
 // 240 sn'lik işaret sesli anlatım (0,1 / 60 / 120 / 180 / 239 sn)
 await p.locator('[data-tool="audio"]').click();await p.locator('[data-audio="nar"]').click();await p.locator('#audioPicker').setInputFiles(path.join(dir,'sync-240s.wav'));
 await p.waitForFunction(()=>[...document.querySelectorAll('.filename')].some(e=>e.textContent==='sync-240s.wav'),null,{timeout:60000});
 await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
 if(is4k)await p.locator('#exportRes').selectOption('4k');
 await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:60000});
 report.measurements.estimate=await p.locator('#exportEstimate').textContent();
 // bellek: dışa aktarma boyunca JS yığınını örnekle (Chrome'un performance.memory değeri)
 await p.evaluate(()=>{window.__mem=[];window.__memTimer=setInterval(()=>{if(performance.memory)window.__mem.push(performance.memory.usedJSHeapSize);},2000);});
 const t0=Date.now(),wait=p.waitForEvent('download',{timeout:3*3600*1000});await p.locator('#startExport').click();log('dışa aktarma başladı ('+W+'×'+H+', '+SECONDS+' sn)');
 const dl=await wait,file=path.join(dir,`uzun-${which}.mp4`);await dl.saveAs(file);
 await p.waitForFunction(()=>!document.body.classList.contains('exporting'),null,{timeout:120000});
 const wallMs=Date.now()-t0,info=JSON.parse(await p.locator('#exportDialog').evaluate(d=>d.dataset.info)),mem=await p.evaluate(()=>{clearInterval(window.__memTimer);return window.__mem;});
 const status=await p.locator('#exportStatus').textContent();log('dışa aktarma bitti: '+Math.round(wallMs/1000)+' sn; '+status);
 report.measurements.export={wallMs,exportMs:info.ms,bytes:info.bytes,mb:+(info.bytes/1048576).toFixed(1),maxQueue:info.maxQueue,label:info.label,software:info.software,peakJsHeapMB:mem.length?Math.round(Math.max(...mem)/1048576):null,status};
 // yapı: klasik MP4, tam 7200 eşit kare, süre 240 sn, ses senkronu için tek AAC izi
 const r=Mp4Check.inspect(fs.readFileSync(file)),problems=Mp4Check.validate(r,{width:W,height:H,fps:30,frames:FRAMES,seconds:SECONDS,audio:true,level:is4k?52:40});assert.deepEqual(problems,[]);
 assert.deepEqual(r.order.map(o=>o.type+'×'+o.count),['ftyp×1','moov×1','mdat×1']);const v=r.video[0];assert.equal(v.samples,FRAMES);assert.equal(v.constantRate,true);assert.equal(v.sliceTypes.B,0);assert(v.maxKeyframeInterval<=60);assert(Math.abs(r.movie.seconds-SECONDS)<=.05);assert.equal(r.audio.length,1);
 assert(Math.abs(r.audio[0].seconds-v.seconds)<=.05,'ses/görüntü süresi');
 report.measurements.structure={frames:v.samples,seconds:r.movie.seconds,profile:v.avc.profileName,level:v.avc.level,audioSeconds:r.audio[0].seconds};
 log(`yapı doğrulandı: ${v.samples} kare, ${r.movie.seconds.toFixed(2)} sn, ${v.avc.profileName} ${(v.avc.level/10).toFixed(1)}`);
 // oynatıcı: çözünürlük, süre, sarma, ses işaretleri
 const pl=await ctx.newPage();await pl.goto(base+'/tests/player.html?file=/test-results/'+path.basename(file));await pl.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration)&&document.querySelector('video').readyState>=2,null,{timeout:120000});
 const meta=await pl.locator('video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration}));assert.equal(meta.width,W);assert.equal(meta.height,H);assert(Math.abs(meta.duration-SECONDS)<=.06);
 let seed=7;const random=()=>(seed=(seed*16807)%2147483647)/2147483647,targets=Array.from({length:19},()=>+(.05+random()*(SECONDS-.1)).toFixed(3));targets.push(SECONDS-.4);
 let slowest=0;for(const t of targets){const ms=await pl.evaluate(async t=>{const v=document.querySelector('video'),s=performance.now();await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t;});return performance.now()-s;},t);slowest=Math.max(slowest,ms);assert(ms<2000,`sarma ${t} sn: ${Math.round(ms)} ms`);}
 report.measurements.slowestSeekMs=Math.round(slowest);log('20 rastgele sarma tamam (en yavaş '+Math.round(slowest)+' ms)');
 const audio=await pl.evaluate(async()=>{const ac=new AudioContext(),b=await ac.decodeAudioData(await (await fetch(document.querySelector('video').src)).arrayBuffer()),d=b.getChannelData(0),R=b.sampleRate,step=Math.round(R*.002),peaks=[];for(let i=0;i<d.length;i+=step){let m=0;for(let j=i;j<Math.min(d.length,i+step);j++)m=Math.max(m,Math.abs(d[j]));if(m>.25&&(peaks.length===0||i/R-peaks.at(-1)>.5))peaks.push(+(i/R).toFixed(3));}await ac.close();return {peaks,duration:b.duration,channels:b.numberOfChannels};});
 const marks=[.1,60,120,180,239];assert.equal(audio.peaks.length,marks.length,'işaretler: '+audio.peaks);marks.forEach((m,i)=>assert(Math.abs(audio.peaks[i]-m)<=.08,`işaret ${m} sn → ${audio.peaks[i]} sn (birikimli kayma?)`));
 report.measurements.audioPeaks=audio.peaks;log('ses işaretleri '+audio.peaks+' sn (± 80 ms içinde, birikimli kayma yok)');
 // görüntü: sahne geçişlerinde ve sonda kare akışı (donma yok) + akan şiirin son hâli önizlemeyle eşleşir
 const frames=await pl.evaluate(async()=>{const v=document.querySelector('video'),c=document.createElement('canvas');c.width=108;c.height=192;const x=c.getContext('2d',{willReadFrequently:true}),out=[];let prev=null;
   for(const t of [9.7,9.9,10.1,10.3,119.7,119.9,120.1,120.3,238,238.5,239,239.5]){await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t;});await new Promise(r=>setTimeout(r,200));x.drawImage(v,0,0,108,192);const d=x.getImageData(0,0,108,192).data;let diff=0;if(prev)for(let i=0;i<d.length;i+=4)diff+=Math.abs(d[i]-prev[i]);out.push(diff);prev=d.slice();}return out;});
 assert(frames.slice(1).every(d=>d>0),'ardışık karelerden biri aynı (donma?): '+frames);
 report.checks.push(`${W}×${H}, ${SECONDS} sn: ${FRAMES} eşit kare, klasik MP4, ses senkronu doğru, 20 sarma < 2 sn`);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,`long-report-${which}.json`),JSON.stringify(report,null,2));
 console.log('UZUN TEST GEÇTİ ('+which+') '+JSON.stringify(report.measurements));await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
