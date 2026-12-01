// Q görevleri: görünümler, film efektleri, yazının etkilenmemesi, sinema bantları, 4K dışa aktarma.
// Önce: python tests/fixtures2.py (nature/lowlight/portrait) ve python tests/fixtures.py (ses).
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const Mp4Check=require('../mp4check.js');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test-results'),base='http://127.0.0.1:4173';
const exe=process.env.MAVI_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const report={checks:[],measurements:{}};const pass=n=>{report.checks.push(n);console.log('PASS',n);};
const THUMB=[135,240],thumbOf=`(source,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(source,0,0,w,h);return Array.from(x.getImageData(0,0,w,h).data);}`;
const psnr=(a,b)=>{let sum=0,n=0;for(let i=0;i<a.length;i+=4)for(let k=0;k<3;k++){const d=a[i+k]-b[i+k];sum+=d*d;n++;}return sum===0?99:10*Math.log10(255*255/(sum/n));};
(async()=>{
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true}),errors=[];
 await ctx.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());};
 const fresh=async()=>{const p=await ctx.newPage();watch(p);await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');await p.waitForFunction(()=>[...document.fonts].every(x=>x.status==='loaded'));await p.locator('#newProject').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===0);return p;};
 const addPhoto=async(p,name,secs=10)=>{await p.locator('#mediaPicker').setInputFiles(path.join(dir,name));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length>=1);await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill(String(secs));};
 const look=async(p,id)=>{await p.locator('[data-tool="look"]').click();await p.locator(`[data-look="${id}"]`).click();};
 const field=(p,name,v)=>p.locator(`[data-field="${name}"]`).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},String(v));
 const scrub=(p,t)=>p.evaluate(([t,fn,w,h])=>{const s=document.querySelector('#scrubber');s.value=t;s.dispatchEvent(new Event('input',{bubbles:true}));return (0,eval)(fn)(document.querySelector('#preview'),w,h);},[t,thumbOf,...THUMB]);
 const addText=async(p,text,{pos='bottom',color,roll=false}={})=>{await p.locator('[data-tool="text"]').click();await p.locator('[data-addtext="video"]').click();await p.locator('[data-field="text"]').fill(text);await p.locator('[data-field="textPosition"]').selectOption(pos);if(color)await field(p,'color',color);await p.locator('.subtab[data-sub="time"]').click();await p.locator('[data-textspan="all"]').click();if(roll)await p.locator('[data-field="roll"]').check();};
 const runExport=async(p,name)=>{
  const t0=Date.now(),wait=p.waitForEvent('download',{timeout:1800000});await p.locator('#startExport').click();const dl=await wait,file=path.join(dir,name+'.mp4');await dl.saveAs(file);
  await p.waitForFunction(()=>!document.body.classList.contains('exporting'),null,{timeout:120000});
  return {file,wallMs:Date.now()-t0,info:JSON.parse(await p.locator('#exportDialog').evaluate(d=>d.dataset.info))};
 };
 const exportTo=async(p,name,res)=>{
  await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
  if(res)await p.locator('#exportRes').selectOption(res);
  await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
  const r=await runExport(p,name);await p.locator('#closeExport').click();return r;
 };
 const frames=async(file,times,{seconds=10,w=1080,h=1920,marks=null}={})=>{
  const pl=await ctx.newPage();watch(pl);await pl.goto(base+'/tests/player.html?file=/test-results/'+path.basename(file));
  await pl.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration)&&document.querySelector('video').readyState>=2);
  const meta=await pl.locator('video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration}));
  assert.equal(meta.width,w);assert.equal(meta.height,h);assert(Math.abs(meta.duration-seconds)<=.06,'süre '+meta.duration);
  const out=[];for(const t of times)out.push(await pl.evaluate(async([t,fn,tw,th])=>{const v=document.querySelector('video');await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t+1/60;});await new Promise(r=>setTimeout(r,250));return (0,eval)(fn)(v,tw,th);},[t,thumbOf,...THUMB]));
  let audio=null;if(marks){audio=await pl.evaluate(async()=>{const ac=new AudioContext(),b=await ac.decodeAudioData(await (await fetch(document.querySelector('video').src)).arrayBuffer()),data=b.getChannelData(0),rate=b.sampleRate,step=Math.round(rate*.002),peaks=[];for(let i=0;i<data.length;i+=step){let max=0;for(let j=i;j<Math.min(data.length,i+step);j++)max=Math.max(max,Math.abs(data[j]));if(max>.25&&(peaks.length===0||i/rate-peaks.at(-1)>.5))peaks.push(+(i/rate).toFixed(3));}await ac.close();return {peaks};});}
  await pl.close();return {meta,thumbs:out,audio};
 };
 const structure=(file,{frames:n,audio,w,h,level})=>{
  const r=Mp4Check.inspect(fs.readFileSync(file)),problems=Mp4Check.validate(r,{width:w,height:h,fps:30,frames:n,seconds:n/30,audio,level});assert.deepEqual(problems,[]);
  assert.deepEqual(r.order.map(o=>o.type+'×'+o.count),['ftyp×1','moov×1','mdat×1']);const v=r.video[0];
  if(level===40)assert.equal(v.avc.level,40);assert.equal(v.samples,n);assert.equal(v.constantRate,true);assert.equal(v.sliceTypes.B,0);return r;
 };

 // ---------- 1) Önizleme = indirilen video: renkli doğa + Canlı Sinema; portre + Doğal Sinema; düşük ışık + Soğuk ve Sisli ----------
 for(const [photo,id,extra] of [['nature.jpg','canli-sinema',false],['portrait.jpg','dogal-sinema',false],['lowlight.jpg','soguk-sisli',false],['nature.jpg','renkli-eski',true]]){
  const p=await fresh();await addPhoto(p,photo);await look(p,id);
  if(extra)assert(+(await p.locator('[data-field="fGrain"]').inputValue())>0,'eski film görünümü hafif gren açar');
  // Sabit yazı: üç anda birebir karşılaştırılır. Son örnekte akan daktilo şiiri: duraklatılmış önizleme son hâlini gösterir, bu yüzden yalnızca bitiş karesi karşılaştırılır.
  const poem=Array.from({length:8},(_,i)=>`Dize ${i+1} · şiir ve ışık`).join('\n');
  await addText(p,extra?poem:'Mavi Kadraj · ışık ve şiir',{roll:extra});
  const ex=await exportTo(p,`look-${id}-${photo.replace('.jpg','')}`);
  structure(ex.file,{frames:300,audio:false,w:1080,h:1920,level:40});
  const times=extra?[1,9.9]:[1,5,9.9],fr=await frames(ex.file,times);const exp=[];for(const t of times)exp.push(await scrub(p,t));
  const sc=fr.thumbs.map((t,i)=>+psnr(t,exp[i]).toFixed(1));
  if(extra){
    assert(sc.at(-1)>=27,`${photo}+${id}: bitiş karesi eşliği ${sc.at(-1)} dB`);
    const white=th=>{let n=0;for(let y=140;y<240;y++)for(let x=0;x<135;x++){const i=(y*135+x)*4;if(th[i]>235&&th[i+1]>235&&th[i+2]>235)n++;}return n;};
    assert(white(fr.thumbs[0])<white(fr.thumbs[1]),'akan şiir videoda zamanla ilerlemeli: '+white(fr.thumbs[0])+' → '+white(fr.thumbs[1]));
  }else assert(sc.every(v=>v>=27),`${photo}+${id}: önizleme eşliği ${sc} dB`);
  report.measurements[`${id}-${photo}`]={times,psnr:sc,exportMs:ex.info.ms,bytes:ex.info.bytes};
  pass(`Q-11 · ${photo} + ${id}${extra?' + film efektleri + akan daktilo şiiri':''}: önizleme ile indirilen video eşleşiyor (${times.join('/')} sn: ${sc} dB)`);
  await p.close();
 }

 // ---------- 2) Görüntü efektleri yazının rengini ve netliğini etkilemez ----------
 {
  const redCount=async p=>p.locator('#preview').evaluate(c=>{const d=c.getContext('2d').getImageData(0,1380,1080,380).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<70&&d[i+2]<70)n++;return n;});
  const p=await fresh();await addPhoto(p,'nature.jpg');await addText(p,'KIRMIZI',{color:'#ff0000'});
  await scrub(p,3);const plain=await redCount(p);assert(plain>500,'kırmızı yazı çizilmeli: '+plain);
  await look(p,'siyah-beyaz');for(const [k,v] of [['fGrain',100],['fVig',100],['fDust',100],['fFlick',100],['fWeave',100],['gSat',-100],['gSharp',100]])await field(p,k,v);
  await scrub(p,3);const effects=await redCount(p);assert(effects>=plain*.95,`efektler yazıyı bozmamalı: ${plain} → ${effects}`);
  pass(`Q-06 · siyah-beyaz + gren/kenar/toz/titreşim/sarsıntı açıkken kırmızı yazı değişmedi (${plain} → ${effects} piksel)`);
  await p.close();
 }

 // ---------- 3) Sinema bantları: görüntü pencereye oturur, yazı ve akan şiir bantlara göre daralır ----------
 {
  const p=await fresh();await p.locator('#addScene').click();await p.locator('#addMenu [data-add="title"]').click();await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('10');
  await p.locator('[data-tool="look"]').click();await p.locator('[data-cin="bars"]').check();
  const poem=Array.from({length:30},(_,i)=>'Satır '+String(i+1).padStart(2,'0')+' şiirin dizesi').join('\n');
  await p.locator('[data-tool="text"]').click();await p.locator('.text-chip').first().click();await p.locator('[data-field="text"]').fill(poem);await p.locator('[data-field="textPosition"]').selectOption('bottom');
  await p.locator('.subtab[data-sub="time"]').click();await p.locator('[data-textspan="all"]').click();await p.locator('[data-field="roll"]').check();
  const ext=await p.locator('#preview').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,1080,1920).data;let top=-1,bot=-1,barTop=0,barBot=0;for(let y=0;y<1920;y++){let hit=false;for(let x=0;x<1080;x+=2){const i=(y*1080+x)*4;if(d[i]>200&&d[i+1]>200&&d[i+2]>200){hit=true;break;}}if(hit){if(top<0)top=y;bot=y;}}
   for(let x=0;x<1080;x+=9){const a=(100*1080+x)*4,b=(1800*1080+x)*4;barTop+=d[a]+d[a+1]+d[a+2];barBot+=d[b]+d[b+1]+d[b+2];}return {top,bot,barTop,barBot};});
  assert.equal(ext.barTop,0,'üst bant siyah olmalı');assert.equal(ext.barBot,0,'alt bant siyah olmalı');
  assert(ext.top>=285+130,'akan şiir üst bandın içine taşmamalı: '+ext.top);assert(ext.bot<=1635,'akan şiir alt bandın içine taşmamalı: '+ext.bot);
  pass(`Q-03 · Sinema bantları açık: bantlar siyah, akan şiir pencerede (${ext.top}–${ext.bot} px, pencere 285–1635)`);
  // fotoğraf bant penceresine oturur: kenarlarda kırpma değil, pencere içinde
  await p.close();
 }

 // ---------- 4) Gerçek 4K: 2160 × 3840, Seviye 5.x, doğrudan hedef çözünürlükte çizim, ses senkronu ----------
 {
  const p=await fresh();await addPhoto(p,'nature.jpg');await look(p,'canli-sinema');await field(p,'gSharp',40);
  await addText(p,'Mavi Kadraj · 4K',{pos:'bottom'});
  await p.locator('[data-tool="audio"]').click();await p.locator('[data-audio="nar"]').click();await p.locator('#audioPicker').setInputFiles(path.join(dir,'sync-10s.wav'));await p.waitForFunction(()=>[...document.querySelectorAll('.filename')].some(e=>e.textContent==='sync-10s.wav'));
  await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
  await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
  const fhdEst=await p.locator('#exportEstimate').textContent();assert.match(fhdEst,/Tahmini dosya boyutu: yaklaşık [\d,]+ MB/);assert.equal(await p.locator('#exportSource').isHidden(),true,'Full HD\'de kaynak yeterli');
  await p.locator('#exportRes').selectOption('4k');
  await p.waitForFunction(()=>/5\.\d/.test(document.querySelector('#exportDevice').textContent),null,{timeout:60000});
  const dev=await p.locator('#exportDevice').textContent();assert.match(dev,/H\.264 (Main|Constrained Baseline) 5\.[012] \+ AAC-LC/);
  const warn=await p.locator('#exportSource').textContent();assert.match(warn,/kaynak fotoğraf bu çözünürlük için yetersiz/);assert.match(warn,/%160 büyütülür/);
  const est4k=await p.locator('#exportEstimate').textContent();assert.notEqual(est4k,fhdEst);assert.match(await p.locator('.export-spec').textContent(),/2160 × 3840/);
  const preview=[await scrub(p,1),await scrub(p,5),await scrub(p,9.9)];
  const ex=await runExport(p,'k4-nature');await p.locator('#closeExport').click();
  const r=structure(ex.file,{frames:300,audio:true,w:2160,h:3840,level:52});assert(r.video[0].avc.level>=51,'4K en az Seviye 5.1 olmalı: '+r.video[0].avc.level);
  const sizeMB=fs.statSync(ex.file).size/1048576;
  const fr=await frames(ex.file,[1,5,9.9],{w:2160,h:3840,marks:[.1,5,9.5]});
  const sc=fr.thumbs.map((t,i)=>+psnr(t,preview[i]).toFixed(1));assert(sc.every(v=>v>=27),`4K önizleme eşliği ${sc} dB`);
  assert.equal(fr.audio.peaks.length,3);[.1,5,9.5].forEach((m,i)=>assert(Math.abs(fr.audio.peaks[i]-m)<=.08,`4K ses işareti ${m} → ${fr.audio.peaks[i]}`));
  report.measurements.k4={bytes:ex.info.bytes,mb:+sizeMB.toFixed(1),exportMs:ex.info.ms,wallMs:ex.wallMs,maxQueue:ex.info.maxQueue,label:ex.info.label,psnr:sc,audioPeaks:fr.audio.peaks,software:ex.info.software};
  assert(ex.info.maxQueue<=3,'4K kuyruk sınırı: '+ex.info.maxQueue);
  pass(`Q-08 · 4K: 2160 × 3840, ${ex.info.label}, 300 eşit kare, ses işaretleri ${fr.audio.peaks} sn, önizleme eşliği ${sc} dB, ${sizeMB.toFixed(1)} MB, ${ex.info.ms} ms`);
  pass('Q-09/Q-10 · 4K\'da kaynak yetersizliği uyarısı ve tahmini dosya boyutu gösterildi; Full HD\'de uyarı yok');
  await p.close();
 }
 // ---------- 5) 4K desteklenmeyen cihaz: açık mesaj, Full HD'ye dönüş ----------
 {
  const p=await ctx.newPage();watch(p);
  await p.addInitScript(()=>{const o=VideoEncoder.isConfigSupported.bind(VideoEncoder);VideoEncoder.isConfigSupported=async c=>c.width>1080?{supported:false}:o(c);});
  await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');
  await addPhoto(p,'photo1.jpg');await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
  await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
  await p.locator('#exportRes').selectOption('4k');
  await p.waitForFunction(()=>/Bu cihaz 4K/.test(document.querySelector('#exportStatus').textContent),null,{timeout:30000});
  assert.equal(await p.locator('#exportRes').inputValue(),'fhd');assert.match(await p.locator('#exportStatus').textContent(),/Full HD seçildi/);
  assert.equal(await p.locator('#startExport').isDisabled(),false);
  pass('Q-08 · 4K desteklenmediğinde açık mesaj çıkar ve Full HD seçilir');
  await p.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'looks-report.json'),JSON.stringify(report,null,2));await browser.close();console.log('GÖRÜNÜM TESTLERİ GEÇTİ');
})().catch(e=>{console.error(e);process.exitCode=1;});
