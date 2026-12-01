// Sahne kopyala / yapıştır: istenen yere, istenen kadar; Çoğalt hemen yanına; Ctrl+C / Ctrl+V; geri alma.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.resolve(__dirname,'../test-results');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await (await b.newContext({viewport:{width:1440,height:1000}})).newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:4173');await p.waitForFunction(()=>document.body.dataset.ready==='true');
  const files=['photo1','photo2','photo3','photo4','nature','portrait'].map(n=>path.join(dir,n+'.jpg'));
  await p.locator('#mediaPicker').setInputFiles(files);await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===6);
  const names=()=>p.locator('.scene-card').evaluateAll(e=>e.map(x=>x.getAttribute('aria-label').split(':')[1].split(',')[0].trim()));
  const first=await names();
  const undo=async()=>{await p.locator('#undo').click();await p.waitForFunction(()=>!document.querySelector('#workspace').inert);};
  assert.equal(await p.locator('#pasteScene').isDisabled(),true,'pano boşken Yapıştır kapalı');
  // 2. sahneyi kopyala, 5. sahnenin arkasına yapıştır (6 → 7 sahne, kopya 6. sırada)
  await p.locator('.scene-card').nth(1).click();await p.locator('#copyScene').click();
  assert.equal(await p.locator('#pasteScene').isDisabled(),false);assert.equal(await p.locator('.scene-card').count(),6,'kopyalamak sahne eklemez');
  await p.locator('.scene-card').nth(4).click();await p.locator('#pasteScene').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===7);
  let n=await names();assert.equal(n[5],first[1],'kopya 5. sahnenin arkasına gelmeli');assert.equal(n[1],first[1]);
  assert(await p.locator('.scene-card').nth(5).evaluate(e=>e.classList.contains('selected')),'yapıştırılan sahne seçili olmalı');
  assert(await p.locator('.scene-card img').nth(5).evaluate(e=>e.complete&&e.naturalWidth>0),'kopyanın görüntüsü yüklenmeli');
  // aynı kopyayı sona ve başa da yapıştır: ikinci kez
  await p.locator('.scene-card').nth(6).click();await p.locator('#pasteScene').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===8);
  n=await names();assert.equal(n[7],first[1]);
  // geri al: tek adım bir yapıştırmayı geri alır
  await undo();assert.equal(await p.locator('.scene-card').count(),7);
  // Çoğalt hemen yanına ekler (önceki davranış)
  await p.locator('.scene-card').nth(0).click();await p.locator('#duplicateScene').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===8);
  n=await names();assert.equal(n[1],first[0]);
  // Ctrl+C / Ctrl+V kısayolları (kutuya yazmıyorken)
  await p.locator('.scene-card').nth(3).click();await p.locator('body').click({position:{x:5,y:5}});await p.keyboard.press('Control+c');await p.keyboard.press('Control+v');
  await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===9);
  // kopyalanan sahne silinse de pano çalışır
  await p.locator('.scene-card').nth(4).click();await p.locator('#deleteScene').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===8);
  await p.locator('#pasteScene').click();await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===9);
  // kayıt: yeniden açınca kopyalar medyalarıyla gelir
  await p.waitForFunction(()=>document.querySelector('#saveStatus').textContent==='Otomatik kaydedildi',null,{timeout:5000});
  const reload=await p.context().newPage();reload.on('pageerror',e=>errors.push(e.message));await reload.goto('http://127.0.0.1:4173');await reload.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await reload.locator('.scene-card').count(),9);assert((await reload.locator('.scene-card img').evaluateAll(a=>a.every(e=>e.complete&&e.naturalWidth>0))),'kaydedilen kopyaların medyası eksik');
  assert.deepEqual(errors,[]);console.log('CLIPBOARD PASSED');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
