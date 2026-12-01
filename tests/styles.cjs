// Yazı stilleri ve animasyonları: alt sekmeler (kaydırmadan görünür), kategoriler, her stil önizlemede farklı çiziliyor,
// geri alma, animasyon seçimi, ve dışa aktarılan karelerde animasyon.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test-results'),base='http://127.0.0.1:4173';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:1080},acceptDownloads:true}),p=(await ctx.addInitScript(()=>{window.showSaveFilePicker=undefined;}),await ctx.newPage()),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');
  await p.locator('#mediaPicker').setInputFiles(path.join(dir,'photo1.jpg'));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);
  await p.locator('[data-field="dur"]').fill('10');await p.locator('[data-tab="text"]').click();await p.locator('[data-addtext="video"]').click();await p.locator('[data-field="text"]').fill('Işık, şiir ve çığ');await p.locator('[data-field="textPosition"]').selectOption('bottom');await p.locator('.subtab[data-sub="time"]').click();await p.locator('[data-textspan="all"]').click();await p.locator('.subtab[data-sub="text"]').click();
  // Gömülü yazı tipleri yüklendi (ağ olmadan) ve doğrudan dosyadan açılışta da yüklenir.
  await p.waitForFunction(()=>{const f=[...document.fonts];return f.length>=34&&f.every(x=>x.status==='loaded');},null,{timeout:15000});
  const fp=await ctx.newPage();await fp.goto('file:///'+path.join(root,'index.html').split(path.sep).join('/'));await fp.waitForFunction(()=>document.body.dataset.ready==='true');
  await fp.waitForFunction(()=>[...document.fonts].filter(x=>x.status==='loaded').length>=34,null,{timeout:10000});await fp.close();
  // Alt sekmeler
  const subs=await p.locator('[data-sub]').evaluateAll(e=>e.map(x=>x.dataset.sub)),libs=await p.locator('[data-libsub]').evaluateAll(e=>e.map(x=>x.dataset.libsub));for(const k of ['text','time'])assert(subs.includes(k),'ayrıntı sekmesi yok: '+k);for(const k of ['style','anim'])assert(libs.includes(k),'kütüphane sekmesi yok: '+k);
  const fits=async name=>{const over=await p.locator('#tabContent').evaluate(e=>e.scrollHeight-e.clientHeight);assert(over<=2,name+' sekmesi kaydırma gerektiriyor: '+over+' px');};
  await fits('Metin');
  await p.locator('[data-libsub="style"]').click();
  const cats=await p.locator('[data-cat]').evaluateAll(e=>e.map(x=>x.dataset.cat));
  for(const c of ['Parlayan','3B ve Baskı','Etiket ve Bant','El Yazısı','Animasyonlu'])assert(cats.includes(c),'kategori yok: '+c);
  const ids=await p.locator('[data-style]').evaluateAll(e=>e.map(x=>x.dataset.style));assert(ids.length>=60,'stil sayısı '+ids.length);
  const grab=()=>p.locator('#preview').evaluate(c=>{const x=document.createElement('canvas');x.width=270;x.height=480;const k=x.getContext('2d');k.drawImage(c,0,0,270,480);return x.toDataURL();});
  const seen=new Set();
  for(const id of ids){await p.locator(`[data-style="${id}"]`).scrollIntoViewIfNeeded();await p.locator(`[data-style="${id}"]`).click();assert.equal(await p.locator(`[data-style="${id}"]`).getAttribute('aria-pressed'),'true');seen.add(await grab());}
  const plain=ids.filter(i=>!i.startsWith('anim-')).length;assert(seen.size>=plain,'her görünüm farklı olmalı: '+seen.size+' < '+plain);
  // Kategori süzgeci
  for(const [c,min] of [['Parlayan',4],['3B ve Baskı',8],['Etiket ve Bant',15],['El Yazısı',8]]){await p.locator(`[data-cat="${c}"]`).click();const n=await p.locator('[data-style]').count();assert(n>=min&&n<ids.length,c+' '+n);}
  await p.locator('[data-cat="Animasyonlu"]').click();assert((await p.locator('[data-style]').count())>=10);
  await p.locator('[data-cat="Etiket ve Bant"]').click();await p.waitForTimeout(300);await p.screenshot({path:path.join(dir,'styles-etiket.png')});
  await p.locator('[data-cat="Tümü"]').click();await p.locator('[data-style="neon-pembe"]').click();
  await p.locator('#undo').click();await p.waitForFunction(()=>!document.querySelector('#workspace').inert);
  await p.locator('[data-libsub="style"]').click();
  assert.notEqual(await p.locator('[data-style="neon-pembe"]').getAttribute('aria-pressed'),'true');
  // Animasyon alt sekmesi: giriş/çıkış/döngü düğmeleri ve süre ayarı kaydırmadan görünür.
  await p.locator('[data-style="anim-daktilo"]').click();
  await p.locator('[data-libsub="anim"]').click();await p.waitForTimeout(200);
  assert.equal(await p.locator('.anim-tile.selected').getAttribute('data-anim'),'typewriter');
  const box=await p.locator('[data-field="textInDur"]').boundingBox(),panel=await p.locator('#tabContent').boundingBox();assert(box&&box.y+box.height<=panel.y+panel.height+1,'süre ayarı görünmüyor');
  await p.locator('[data-slot="out"]').click();assert.equal(await p.locator('.anim-tile.selected').getAttribute('data-anim'),'fade');
  await p.locator('[data-slot="loop"]').click();assert.equal(await p.locator('.anim-tile.selected').getAttribute('data-anim'),'none');
  assert((await p.locator('.anim-tile').count())>=6);
  await p.locator('[data-slot="in"]').click();await p.locator('.anim-tile[data-anim="rise"]').click();
  await p.waitForFunction(()=>!document.querySelector('#pause').hidden,null,{timeout:5000});await p.locator('#pause').click();
  assert.equal(await p.locator('.anim-tile.selected').getAttribute('data-anim'),'rise');
  await p.locator('.anim-tile[data-anim="typewriter"]').click();await p.locator('#pause').click().catch(()=>{});
  // Oynatırken yazı harf harf belirir: başta kısmi, sonra tam.
  const bright=()=>p.locator('#preview').evaluate(c=>{const x=c.getContext('2d'),d=x.getImageData(0,1450,1080,300).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>235&&d[i+1]>235&&d[i+2]>235)n++;return n;});
  await p.locator('#playScene').click();await p.waitForTimeout(450);const early=await bright();await p.waitForTimeout(2200);const late=await bright();
  assert(late>early*1.5,`daktilo: erken ${early}, geç ${late}`);await p.locator('#pause').click();
  // Dışa aktarılan videoda aynı animasyon: 0,5 sn'de kısmi, 5 sn'de tam yazı.
  await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
  const wait=p.waitForEvent('download',{timeout:300000});await p.locator('#startExport').click();const dl=await wait,file=path.join(dir,'stil-animasyon.mp4');await dl.saveAs(file);
  const player=await ctx.newPage();await player.goto(base+'/tests/player.html?file=/test-results/stil-animasyon.mp4');
  await player.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration)&&document.querySelector('video').readyState>=2);
  const count=t=>player.evaluate(async t=>{const v=document.querySelector('video');await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t;});await new Promise(r=>setTimeout(r,250));const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(v,0,0,540,960);const d=x.getImageData(0,725,540,150).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>235&&d[i+1]>235&&d[i+2]>235)n++;return n;},t);
  const e1=await count(.5),e2=await count(5);assert(e2>e1*1.5,`videoda daktilo: 0,5 sn ${e1}, 5 sn ${e2}`);
  assert.deepEqual(errors,[]);console.log('STYLES PASSED',ids.length,'stil; video',e1,e2);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
