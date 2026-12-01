// Çoklu yazı, yazı zamanı, zaman çizelgesi şeritleri ve akan şiir.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test-results'),base='http://127.0.0.1:4173';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:1500},acceptDownloads:true}),errors=[];
  await ctx.addInitScript(()=>{window.showSaveFilePicker=undefined;});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');
  await p.waitForFunction(()=>[...document.fonts].every(x=>x.status==='loaded'));
  // --- İki başlık sahnesi, her biri 10 sn ---
  for(let i=0;i<2;i++){await p.locator('#addScene').click();await p.locator('#addMenu [data-add="title"]').click();await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('10');}
  assert.equal(await p.locator('#totalTime').textContent(),'00:20 / 04:00');
  const at=t=>p.evaluate(t=>{const s=document.querySelector('#scrubber');s.value=t;s.dispatchEvent(new Event('input',{bubbles:true}));},t);
  const band=async(y0,y1)=>p.locator('#preview').evaluate((c,[y0,y1])=>{const d=c.getContext('2d').getImageData(0,y0,1080,y1-y0).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>235&&d[i+1]>235&&d[i+2]>235)n++;return n;},[y0,y1]);
  const BOTTOM=[1500,1650],MIDDLE=[900,1020],TOP=[300,400];
  const sub=k=>p.locator(`.subtab[data-sub="${k}"]`).click();
  const setTime=async(start,dur)=>{await sub('time');await p.locator('[data-field="textStart"]').fill(String(start));await p.locator('[data-field="textDur"]').fill(String(dur));};
  // --- 1) Sahnenin kendi yazısı: 0–3 sn, altta ---
  await p.locator('.scene-card').nth(0).click();await p.locator('[data-tab="text"]').click();assert.equal(await p.locator('.text-chip').count(),2,'her başlık kartı kendi yazısını ekler');await p.locator('.text-chip').nth(0).click();
  await p.locator('[data-field="text"]').fill('Mavi Kadraj');await p.locator('[data-field="textPosition"]').selectOption('bottom');
  await setTime(0,3);
  await at(1);assert((await band(...BOTTOM))>20,'0–3 sn aralığında yazı görünmeli');
  await at(5);assert.equal(await band(...BOTTOM),0,'3 sn sonra yazı kaybolmalı');
  // --- 2) Aynı sahneye ikinci yazı: 3–6 sn, ortada ---
  await sub('text');await p.locator('[data-addtext="video"]').click();
  assert.equal(await p.locator('.text-chip').count(),3);
  await p.locator('[data-field="text"]').fill('İkinci yazı');await setTime(3,3);
  await at(4);assert((await band(...MIDDLE))>20,'ikinci yazı 3–6 sn');await at(1);assert.equal(await band(...MIDDLE),0,'ikinci yazı 3 sn öncesinde yok');
  await at(7);assert.equal(await band(...MIDDLE),0,'ikinci yazı 6 sn sonrasında yok');
  // --- 3) Tüm videoya bağlı yazı: 8–14 sn, iki sahneyi kapsar, üstte ---
  await at(8);await sub('text');await p.locator('[data-addtext="video"]').click();
  await p.locator('[data-field="text"]').fill('Video yazısı');await p.locator('[data-field="textPosition"]').selectOption('top');await setTime(8,6);
  for(const [t,expect] of [[5,false],[9,true],[13,true],[15,false]]){await at(t);const n=await band(...TOP);assert.equal(n>20,expect,`video yazısı ${t} sn: ${n}`);}
  // --- 4) Çizelgede şeritler: sahne yazısı x2 (ikinci sahnenin varsayılan başlığı dahil), ek yazı, video yazısı ---
  assert.equal(await p.locator('.tl-text').count(),4);assert.equal(await p.locator('.tl-text.video').count(),4,'bütün yazılar aynı katmandır');
  assert((await p.locator('#tlRuler .tick.major').count())>=3);assert(await p.locator('#playhead').isVisible());
  const pps=+await p.locator('#sceneTrack').getAttribute('data-pps');
  const box=async sel=>p.locator(sel).boundingBox(),VID='.tl-text.video:has-text("Video yazısı")';
  // Şeridi sürükle: 8 → 10 sn
  let vb=await box(VID);await p.mouse.move(vb.x+vb.width/2,vb.y+vb.height/2);await p.mouse.down();await p.mouse.move(vb.x+vb.width/2+2*pps,vb.y+vb.height/2,{steps:8});await p.mouse.up();
  await sub('time');assert.equal(+await p.locator('[data-field="textStart"]').inputValue(),10);assert.equal(+await p.locator('[data-field="textDur"]').inputValue(),6);
  // Sağ kenardan uzat: 6 → 7 sn
  const er=await box(VID+' .edge.r');await p.mouse.move(er.x+er.width/2,er.y+er.height/2);await p.mouse.down();await p.mouse.move(er.x+er.width/2+pps,er.y+er.height/2,{steps:8});await p.mouse.up();
  assert.equal(+await p.locator('[data-field="textDur"]').inputValue(),7);
  // Geri al: tek adımda uzatma geri gelir
  await p.locator('#undo').click();await p.waitForFunction(()=>!document.querySelector('#workspace').inert);await sub('time');assert.equal(+await p.locator('[data-field="textDur"]').inputValue(),6);
  // Cetvele tıklayınca konum değişir
  const cv=await box('#tlCanvas'),rl=await box('#tlRuler');await p.mouse.click(cv.x+5*pps,rl.y+rl.height/2);
  assert(Math.abs(+await p.locator('#scrubber').inputValue()-5)<=.2,'cetvel konumu');
  // Şeride tıklayınca sahne ve zaman o yazıya gider
  await p.locator(VID).click();assert(await p.locator(VID+'.sel').count()===1);
  // --- 5) Sınırlar: en çok 30 yazı; aynı anda çok yazı uyarısı ---
  await sub('text');
  for(let i=0;i<28;i++)await p.locator('[data-addtext="video"]').click();
  await p.locator('[data-addtext="video"]').click();assert.match(await p.locator('#toast').textContent(),/En çok 30 yazı/);
  await sub('time');assert.match(await p.locator('#timeWarn .warn-note').textContent(),/Aynı anda \d+ yazı görünüyor/);
  // --- 5b) Sahneden bağımsız yazı: 3 fotoğraf (15 sn). Tek yazı hepsinin üstünde; ikinci yazı 3. sahnede ortada ve sona kadar ---
  await p.locator('#newProject').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===0);
  await p.locator('#mediaPicker').setInputFiles([1,2,3].map(n=>path.join(dir,`photo${n}.jpg`)));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===3);
  const ref0={};for(const t of [1,7,14]){await at(t);ref0['t'+t]={top:await band(...TOP),mid:await band(...MIDDLE)};}
  await p.locator('.scene-card').nth(2).click();await p.locator('[data-tab="text"]').click();await sub('text');
  assert(await p.locator('.empty-note').isVisible(),'yazı yokken yönlendirme görünmeli');assert.equal(await p.locator('[data-field="text"]').count(),0,'sahneye bağlı gizli yazı kutusu olmamalı');
  await p.locator('[data-addtext="video"]').click();   // 3. sahne seçiliyken eklenir ama videoya bağlıdır
  assert.equal(await p.locator('#inspectorTitle').textContent(),'Yazı');
  await p.locator('[data-field="text"]').fill('Uzun yazı');await p.locator('[data-field="textPosition"]').selectOption('top');
  await sub('time');await p.locator('[data-textspan="all"]').click();
  assert.match(await p.locator('#winInfo').textContent(),/00:00,0 – 00:15,0/);
  for(const t of [1,7,14]){await at(t);assert((await band(...TOP))-ref0['t'+t].top>20,`tek yazı bütün sahnelerde görünmeli (${t} sn)`);}
  await p.locator('.scene-card').nth(2).click();await p.locator('[data-tab="text"]').click();await sub('text');await p.locator('[data-addtext="video"]').click();
  await p.locator('[data-field="text"]').fill('Orta yazı');await sub('time');await p.locator('[data-textspan="end"]').click();
  assert.match(await p.locator('#winInfo').textContent(),/00:10,0 – 00:15,0/);
  await at(14);assert((await band(...MIDDLE))-ref0.t14.mid>20,'3. sahnedeki orta yazı sona kadar görünmeli');await at(5);assert((await band(...MIDDLE))-ref0.t7.mid<=20,'orta yazı 3. sahneden önce görünmemeli');
  assert.equal(await p.locator('.tl-text.video').count(),2);
  const wide=await box('.tl-text.video:has-text("Uzun yazı")');assert(Math.abs(wide.width-15*pps)<=4,'tek yazı şeridi bütün videoyu kaplamalı: '+wide.width);
  // --- 5c) Yazıyı silme: düğme paneli kaydırmadan görünür, şerit de kaybolur, geri alınır, Delete tuşu çalışır ---
  await sub('text');const nBars=await p.locator('.tl-text').count(),nChips=await p.locator('.text-chip').count();
  const delBtn=p.locator('[data-textop="del"]'),db=await delBtn.boundingBox(),area=await p.locator('#tabContent').boundingBox();
  assert(db&&db.y+db.height<=area.y+area.height,'Sil düğmesi kaydırmadan görünmeli');
  await delBtn.click();assert.equal(await p.locator('.tl-text').count(),nBars-1,'silinen yazının şeridi kaybolmalı');assert.equal(await p.locator('.text-chip').count(),nChips-1);
  await p.locator('#undo').click();await p.waitForFunction(()=>!document.querySelector('#workspace').inert);assert.equal(await p.locator('.tl-text').count(),nBars,'geri al yazıyı ve şeridi geri getirmeli');
  await sub('text');await p.locator('.text-chip').first().click();await p.keyboard.press('Delete');assert.equal(await p.locator('.tl-text').count(),nBars-1,'Delete tuşu seçili yazıyı silmeli');
  // --- 6) Akan şiir: 20 sn, 30 satır; videoda hiçbir satır kesilmez, yazı alttan yazılıp yukarı kayar ---
  await p.locator('#newProject').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===0);
  await p.locator('#addScene').click();await p.locator('#addMenu [data-add="title"]').click();await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('20');
  await p.locator('[data-tab="text"]').click();await sub('text');
  const poem=Array.from({length:30},(_,i)=>'Satır '+String(i+1).padStart(2,'0')+' şiirin dizesi').join('\n');
  await p.locator('[data-field="text"]').fill(poem);await p.locator('[data-field="textPosition"]').selectOption('bottom');
  await sub('time');await p.locator('[data-textspan="all"]').click();await p.locator('[data-field="roll"]').check();assert(await p.locator('[data-field="rollFit"]').isChecked());
  await p.locator('[data-field="rollPause"]').evaluate(el=>{el.value='0.1';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await p.locator('#timeWarn .warn-note').count(),0,'20 sn yeterli, uyarı olmamalı: '+(await p.locator('#timeWarn .warn-note').allTextContents()));
  await p.locator('[data-field="textDur"]').fill('3');assert.match(await p.locator('#timeWarn .warn-note').textContent(),/sığmıyor/);await p.locator('[data-field="textDur"]').fill('0');
  await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
  const wait=p.waitForEvent('download',{timeout:300000});await p.locator('#startExport').click();const dl=await wait,file=path.join(dir,'akan-siir.mp4');await dl.saveAs(file);
  const player=await ctx.newPage();await player.goto(base+'/tests/player.html?file=/test-results/akan-siir.mp4');
  await player.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration)&&document.querySelector('video').readyState>=2);
  const extents=t=>player.evaluate(async t=>{const v=document.querySelector('video');await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t;});await new Promise(r=>setTimeout(r,250));const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(v,0,0,540,960);const d=x.getImageData(0,0,540,960).data;let top=-1,bot=-1;for(let y=0;y<960;y++){let hit=false;for(let xx=0;xx<540;xx+=2){const i=(y*540+xx)*4;if(d[i]>180&&d[i+1]>180&&d[i+2]>180){hit=true;break;}}if(hit){if(top<0)top=y;bot=y;}}return {top,bot};},t);
  const e1=await extents(1),e2=await extents(8),e3=await extents(15),e4=await extents(19.5);
  for(const [n,e] of [['1',e1],['8',e2],['15',e3],['19.5',e4]])assert(e.top>=0&&e.bot<=945&&(e.top>=85||e.top===-1),`${n} sn: yazı güvenli alanın dışına taşıyor ${JSON.stringify(e)}`);
  assert(e1.top>e2.top&&e2.top>=85,`yazı yukarı doğru büyümeli: ${JSON.stringify([e1,e2,e3,e4])}`);
  assert(e4.top>=85&&e4.top<400,`sonda pencere dolu ve üst çizgide: ${JSON.stringify(e4)}`);
  assert.deepEqual(errors,[]);console.log('TEXTS PASSED',JSON.stringify([e1,e2,e3,e4]));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
