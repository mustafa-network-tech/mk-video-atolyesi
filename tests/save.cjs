// Dosya adı ve kayıt yeri: ad alanı, boşsa "Mavi Kadraj", güvenli ad, kayıt penceresi (taklit), iptal, indirme yedeği.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const base='http://127.0.0.1:4173';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:1080},acceptDownloads:true}),errors=[];
  // Gerçek kayıt penceresi yerine taklit: seçilen ad ve yazılan baytlar kaydedilir.
  await ctx.addInitScript(()=>{
    window.__picks=[];window.__saves=[];window.__removed=0;window.__abort=false;window.__rename=null;
    if(!window.__real)window.showSaveFilePicker=async opts=>{
      window.__picks.push(opts);
      if(window.__abort){const e=new Error('iptal');e.name='AbortError';throw e;}
      // Gerçek FileSystemWritableFileStream gibi: WritableStream; Blob ya da konumlu {type:'write', position, data} yazımı; close ile kaydedilir.
      let file=new Uint8Array(0);const h={name:window.__rename||opts.suggestedName,
        async getFile(){return new File([file],h.name,{type:'video/mp4'});},
        async createWritable(){
          let data=new Uint8Array(1<<16),len=0;const put=(d,pos)=>{if(pos+d.length>data.length){let c=data.length;while(c<pos+d.length)c*=2;const n=new Uint8Array(c);n.set(data.subarray(0,len));data=n;}data.set(d,pos);len=Math.max(len,pos+d.length);};
          const ws=new WritableStream({async write(c){if(c instanceof Blob)put(new Uint8Array(await c.arrayBuffer()),len);else put(c.data instanceof Uint8Array?c.data:new Uint8Array(c.data),c.position??len);},
            close(){file=data.slice(0,len);window.__saves.push({name:h.name,size:len,head:Array.from(file.slice(0,12))});}});
          ws.write=async x=>{const w=ws.getWriter();try{await w.write(x);}finally{w.releaseLock();}};
          return ws;},
        async remove(){window.__removed++;}};
      return h;
    };
  });
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');
  await p.locator('#addScene').click();await p.locator('#addMenu [data-add="title"]').click();
  await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('10');
  const open=async()=>{await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);};
  const run=async()=>{await p.locator('#startExport').click();await p.waitForFunction(()=>!document.body.classList.contains('exporting'));};
  // 1) Ad girilmezse "Mavi Kadraj"
  await open();assert.equal(await p.locator('#exportName').inputValue(),'');assert.equal(await p.locator('#exportName').getAttribute('placeholder'),'Mavi Kadraj');
  assert.match(await p.locator('#exportWhere').textContent(),/klasörü ve adı seçebilirsin/);
  await run();
  let picks=await p.evaluate(()=>window.__picks);assert.equal(picks.length,1);assert.equal(picks[0].suggestedName,'Mavi Kadraj.mp4');assert.equal(picks[0].types[0].accept['video/mp4'][0],'.mp4');
  let saves=await p.evaluate(()=>window.__saves);assert.equal(saves.length,1);assert.equal(saves[0].name,'Mavi Kadraj.mp4');assert(saves[0].size>10000,'boyut '+saves[0].size);
  assert.equal(String.fromCharCode(...saves[0].head.slice(4,8)),'ftyp');
  assert.match(await p.locator('#exportStatus').textContent(),/Kaydedildi: Mavi Kadraj\.mp4/);
  assert.equal(await p.locator('#downloadAgain').getAttribute('download'),'Mavi Kadraj.mp4');
  // 2) Kullanıcı adı: geçersiz karakterler temizlenir, uzantı çift olmaz
  await p.locator('#exportName').fill('Şiir: Sonbahar? <1>.mp4');await run();
  picks=await p.evaluate(()=>window.__picks);assert.equal(picks.at(-1).suggestedName,'Şiir- Sonbahar- -1-.mp4');
  // 3) Yalnızca boşluk/nokta -> marka adı; Windows'un ayrılmış adı değişir
  await p.locator('#exportName').fill('  ...  ');await run();assert.equal((await p.evaluate(()=>window.__picks)).at(-1).suggestedName,'Mavi Kadraj.mp4');
  await p.locator('#exportName').fill('CON');await run();assert.equal((await p.evaluate(()=>window.__picks)).at(-1).suggestedName,'CON video.mp4');
  // 4) Kullanıcı kayıt penceresinde başka ad seçerse o ad gösterilir
  await p.evaluate(()=>{window.__rename='Benim Videom.mp4';});await p.locator('#exportName').fill('x');await run();
  assert.match(await p.locator('#exportStatus').textContent(),/Kaydedildi: Benim Videom\.mp4/);await p.evaluate(()=>{window.__rename=null;});
  // 5) Kayıt penceresi iptal edilirse video oluşturulmaz
  const before=(await p.evaluate(()=>window.__saves)).length;
  await p.evaluate(()=>{window.__abort=true;});await p.locator('#startExport').click();await p.waitForTimeout(400);
  assert.match(await p.locator('#exportStatus').textContent(),/Kaydetme iptal edildi; video oluşturulmadı/);
  assert.equal(await p.evaluate(()=>document.body.classList.contains('exporting')),false);assert.equal((await p.evaluate(()=>window.__saves)).length,before);
  assert.equal(await p.locator('#startExport').isDisabled(),false);await p.evaluate(()=>{window.__abort=false;});
  // 6) Proje adı verilmişse ad alanına gelir
  await p.locator('#closeExport').click();await p.locator('#projectName').fill('Sonbahar Şiiri');await open();assert.equal(await p.locator('#exportName').inputValue(),'Sonbahar Şiiri');
  await p.locator('#closeExport').click();
  // 7) Kayıt penceresi olmayan tarayıcıda: indirme, seçilen adla; boşsa "Mavi Kadraj.mp4"
  const q=await b.newContext({acceptDownloads:true,viewport:{width:1440,height:1080}});await q.addInitScript(()=>{window.showSaveFilePicker=undefined;});
  const d=await q.newPage();d.on('pageerror',e=>errors.push(e.message));await d.goto(base);await d.waitForFunction(()=>document.body.dataset.ready==='true');
  await d.locator('#addScene').click();await d.locator('#addMenu [data-add="title"]').click();await d.locator('[data-tab="visual"]').click();await d.locator('[data-field="dur"]').fill('10');
  await d.locator('#exportVideo').click();await d.waitForFunction(()=>document.querySelector('#exportDialog').open);
  assert.match(await d.locator('#exportWhere').textContent(),/indirme klasörüne iner/);
  let w=d.waitForEvent('download',{timeout:120000});await d.locator('#startExport').click();assert.equal((await w).suggestedFilename(),'Mavi Kadraj.mp4');
  await d.waitForFunction(()=>!document.body.classList.contains('exporting'));
  await d.locator('#exportName').fill('Doğa / Işık');w=d.waitForEvent('download',{timeout:120000});await d.locator('#startExport').click();assert.equal((await w).suggestedFilename(),'Doğa - Işık.mp4');
  assert.deepEqual(errors,[]);console.log('SAVE PASSED');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
