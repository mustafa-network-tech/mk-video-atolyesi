// Video biçimi (Mobil 9:16 / Masaüstü 16:9), 10 dakikalık süre sınırı, dosyaya doğrudan yazılan MP4 ve 8K (AV1).
// Kullanım: node tests/formats.cjs [--no8k]   (önce python tests/fixtures.py; sunucu: npm start)
// Kaydet penceresi taklit edilir: yazımlar konumlu ({type:'write', position, data}) bir bellek dosyasına yapılır,
// böylece gerçek FileSystemWritableFileStream ile aynı yol (StreamTarget + 'reserve') sınanır.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test-results'),base='http://127.0.0.1:4173';
const skip8k=process.argv.includes('--no8k'),report=[];
const pass=m=>{report.push(m);console.log('✓',m);};
const PICKER=()=>{
  window.__saved={};
  window.showSaveFilePicker=async opts=>{
    const name=opts.suggestedName;let committed=null;
    return {name,kind:'file',
      async getFile(){return new File([committed||new Uint8Array(0)],name,{type:'video/mp4'});},
      async remove(){committed=null;delete window.__saved[name];},
      async createWritable(){
        let data=new Uint8Array(1<<20),len=0;
        const ensure=n=>{if(n<=data.length)return;let c=data.length;while(c<n)c*=2;const d=new Uint8Array(c);d.set(data.subarray(0,len));data=d;};
        const put=(bytes,pos)=>{ensure(pos+bytes.length);data.set(bytes,pos);len=Math.max(len,pos+bytes.length);};
        const ws=new WritableStream({
          async write(chunk){
            if(chunk instanceof Blob){put(new Uint8Array(await chunk.arrayBuffer()),len);return;}
            if(chunk&&chunk.type==='write'){const d=chunk.data instanceof Uint8Array?chunk.data:new Uint8Array(chunk.data);put(d,chunk.position??len);window.__writes=(window.__writes||0)+1;}
          },
          close(){committed=data.slice(0,len);window.__saved[name]=committed;}
        });
        ws.write=async b=>{const w=ws.getWriter();try{await w.write(b);}finally{w.releaseLock();}};
        return ws;
      }};
  };
};
(async()=>{
  for(const f of ['photo1.jpg','photo2.jpg'])if(!fs.existsSync(path.join(dir,f)))throw new Error('Önce python tests/fixtures.py çalıştırın.');
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    const ctx=await b.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
    await ctx.addInitScript(PICKER);
    const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
    await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');
    await p.locator('#newProject').click();
    const canvasSize=()=>p.locator('#preview').evaluate(c=>[c.width,c.height]);
    const wrapRatio=()=>p.locator('#canvasWrap').evaluate(e=>{const r=e.getBoundingClientRect();return r.width/r.height;});

    // ---- 1) Varsayılan dikey; Masaüstü'ne geçiş; geri al / yinele ----
    await p.locator('#mediaPicker').setInputFiles(path.join(dir,'photo1.jpg'));
    await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);
    await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('10');
    assert.deepEqual(await canvasSize(),[1080,1920]);
    assert.equal(await p.locator('[data-format="9:16"]').getAttribute('aria-pressed'),'true');
    {const r=await wrapRatio();assert(Math.abs(r-9/16)<.02,'dikey önizleme 9:16, ölçülen '+r.toFixed(3));}
    await p.locator('[data-format="16:9"]').click();
    assert.deepEqual(await canvasSize(),[1920,1080]);
    assert.equal(await p.locator('#formatPill').textContent(),'1920 × 1080');
    assert.equal(await p.locator('[data-format="16:9"]').getAttribute('aria-pressed'),'true');
    assert(await p.evaluate(()=>document.body.classList.contains('landscape')));
    const ratio=await wrapRatio();assert(Math.abs(ratio-16/9)<.02,'yatay önizleme 16:9, ölçülen '+ratio.toFixed(3));
    const wrapW=await p.locator('#canvasWrap').evaluate(e=>e.getBoundingClientRect().width);
    assert(wrapW>=400,'yatay önizleme yeterince geniş olmalı: '+wrapW);
    await p.keyboard.press('Control+z');await p.waitForFunction(()=>document.querySelector('#preview').width===1080);
    await p.keyboard.press('Control+y');await p.waitForFunction(()=>document.querySelector('#preview').width===1920);
    pass(`Biçim seçimi: 9:16 ↔ 16:9 (tuval 1920 × 1080, önizleme ${Math.round(wrapW)} px genişlik, oran ${ratio.toFixed(3)}); geri al/yinele biçimi geri getirir`);

    // ---- 2) Yatayda fotoğraf kareyi doldurur, yazı alt bölgede ve kare içinde ----
    const fill=await p.locator('#preview').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,n=0;for(let i=0;i<d.length;i+=4*97){n++;if(d[i]+d[i+1]+d[i+2]<15)dark++;}return dark/n;});
    assert(fill<.2,'fotoğraf yatay kareyi doldurmalı; siyah oran '+fill.toFixed(2));
    await p.locator('[data-tab="text"]').click();await p.locator('[data-addtext="video"]').click();
    await p.locator('[data-field="text"]').fill('Mavi Kadraj yatay deneme');
    await p.locator('[data-field="color"]').evaluate(e=>{e.value='#ff0000';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));});
    await p.locator('[data-field="textPosition"]').selectOption('bottom');
    const red=await p.locator('#preview').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let minX=1e9,maxX=-1,minY=1e9,maxY=-1,n=0;for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){const i=(y*c.width+x)*4;if(d[i]>200&&d[i+1]<60&&d[i+2]<60){n++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}return {n,minX,maxX,minY,maxY};});
    assert(red.n>200,'kırmızı yazı çizilmeli: '+JSON.stringify(red));
    assert(red.minY>700&&red.maxY<1080,'yazı alt bölgede (y '+red.minY+'–'+red.maxY+')');
    assert(red.minX>30&&red.maxX<1890&&Math.abs((red.minX+red.maxX)/2-960)<80,'yazı ortada ve kare içinde (x '+red.minX+'–'+red.maxX+')');
    pass(`Yatayda fotoğraf kareyi doldurur; alttaki yazı y ${red.minY}–${red.maxY}, x ${red.minX}–${red.maxX} (ortada)`);

    // ---- 3) Sinema bantları yatay oranlarla ----
    await p.locator('[data-tool="look"]').click();
    await p.locator('[data-cin="bars"]').check();
    const opts=await p.locator('[data-cin="ratio"] option').evaluateAll(o=>o.map(x=>x.value));
    assert.deepEqual(opts,['2.39:1','2:1','1.85:1']);
    const bars=await p.locator('#preview').evaluate(c=>{const x=c.getContext('2d');const row=y=>{const d=x.getImageData(0,y,c.width,1).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(c.width*3);};return {top:row(60),mid:row(540)};});
    assert(bars.top<2&&bars.mid>10,'2.39:1 bantları: üst siyah, orta görüntü '+JSON.stringify(bars));
    await p.locator('[data-cin="bars"]').uncheck();
    pass('Yatayda sinema bantları 2.39:1 / 2:1 / 1.85:1 seçenekleriyle; üst bant siyah, orta görüntü');

    // ---- 4) Kayıt: yeniden açılınca biçim korunur ----
    await p.waitForFunction(()=>/Otomatik kaydedildi/.test(document.querySelector('#saveStatus').textContent),null,{timeout:15000});
    await p.reload();await p.waitForFunction(()=>document.body.dataset.ready==='true');
    await p.waitForFunction(()=>document.querySelector('#preview').width===1920,null,{timeout:15000});
    assert.equal(await p.locator('[data-format="16:9"]').getAttribute('aria-pressed'),'true');
    pass('Yeniden açılan proje Masaüstü (16:9) biçimiyle gelir');

    // ---- 5) Süre sınırı: 600 sn kabul, 600,1 sn engellenir ----
    await p.locator('.scene-card').first().click();await p.locator('[data-tab="visual"]').click();
    for(const [v,bad] of [['600',false],['600.1',true]]){
      await p.locator('[data-field="dur"]').fill(v);
      assert.equal(await p.locator('#durationWarning').isVisible(),bad);
      await p.locator('#exportVideo').click();assert.equal(await p.locator('#startExport').isDisabled(),bad);
      if(bad)assert.match(await p.locator('#exportStatus').textContent(),/en fazla 10 dakika/);
      await p.locator('#closeExport').click();
    }
    assert.match(await p.locator('#totalTime').textContent(),/\/ 10:00$/);
    await p.locator('[data-field="dur"]').fill('10');
    pass('Toplam süre 10 dakikaya kadar: 600 sn dışa aktarılabilir, 600,1 sn açıklayıcı mesajla engellenir');

    // ---- 6) Yatay Full HD, Kaydet penceresinin dosyasına doğrudan yazılır ----
    await p.locator('#exportVideo').click();await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
    const labels=await p.locator('#exportRes option').evaluateAll(o=>o.map(x=>x.textContent));
    assert.deepEqual(labels.map(l=>l.split(' — ')[1]),['1920 × 1080','3840 × 2160','7680 × 4320 (AV1, çok yavaş)']);
    assert.match(await p.locator('.export-spec').textContent(),/1920 × 1080.*Masaüstü · 16:9 yatay/);
    await p.locator('#exportName').fill('yatay-fhd');
    await p.locator('#startExport').click();
    await p.waitForFunction(()=>document.querySelector('#exportDialog').dataset.info,null,{timeout:180000});
    const info=JSON.parse(await p.locator('#exportDialog').getAttribute('data-info'));
    assert.equal(info.streamed,true);assert.match(await p.locator('#exportStatus').textContent(),/Kaydedildi: yatay-fhd\.mp4/);
    const fhd=await p.evaluate(async()=>{const bytes=window.__saved['yatay-fhd.mp4'];const r=Mp4Check.inspect(bytes),v=r.video[0];
      const probs=Mp4Check.validate(r,{width:1920,height:1080,fps:30,frames:300,seconds:10,audio:false});
      const url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'})),el=document.createElement('video');el.muted=true;el.src=url;
      await new Promise((ok,no)=>{el.onloadeddata=ok;el.onerror=()=>no(new Error('video açılamadı'));});
      el.currentTime=1.5;await new Promise(ok=>el.onseeked=ok);
      const c=document.createElement('canvas');c.width=480;c.height=270;const x=c.getContext('2d');x.drawImage(el,0,0,480,270);const d=x.getImageData(0,0,480,270).data;let red=0,lit=0;for(let i=0;i<d.length;i+=4){if(d[i]>180&&d[i+1]<80&&d[i+2]<80)red++;if(d[i]+d[i+1]+d[i+2]>60)lit++;}
      return {probs,moovFirst:r.moovBeforeMdat,codec:v.codec,w:v.codedWidth,h:v.codedHeight,frames:v.samples,size:bytes.length,writes:window.__writes,vw:el.videoWidth,vh:el.videoHeight,red,lit:lit/(d.length/4)};});
    assert.deepEqual(fhd.probs,[]);assert.equal(fhd.moovFirst,true);assert.equal(fhd.vw,1920);assert.equal(fhd.vh,1080);
    assert(fhd.red>100,'dışa aktarılan karede kırmızı yazı görünmeli');assert(fhd.lit>.8,'fotoğraf kareyi doldurmalı');
    pass(`Yatay Full HD MP4 dosyaya doğrudan yazıldı (${fhd.writes} konumlu yazım, ${(fhd.size/1048576).toFixed(1)} MB): ${fhd.w} × ${fhd.h}, ${fhd.frames} kare, dizin başta, denetim temiz; 1,5. sn karesinde yazı ve fotoğraf var`);
    await p.locator('#closeExport').click();

    // ---- 7) 8K (AV1), dosyaya doğrudan ----
    if(!skip8k){
      await p.locator('#exportVideo').click();await p.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
      await p.locator('#exportRes').selectOption('8k');
      await p.waitForFunction(()=>/AV1/.test(document.querySelector('#exportDevice').textContent)||/kodlayamıyor/.test(document.querySelector('#exportStatus').textContent),null,{timeout:60000});
      if(/kodlayamıyor/.test(await p.locator('#exportStatus').textContent())){console.log('! Bu cihaz 8K AV1 kodlayamıyor; 8K adımı atlandı:',await p.locator('#exportStatus').textContent());}
      else{
        assert.match(await p.locator('#exportEstimate').textContent(),/AV1 biçiminde/);
        await p.locator('#exportName').fill('yatay-8k');const t0=Date.now();
        await p.locator('#startExport').click();
        await p.waitForFunction(()=>document.querySelector('#exportDialog').dataset.info||/denetim|başarısız|okunamadı|Hata/i.test(document.querySelector('#exportStatus').textContent),null,{timeout:900000});
        const st=await p.locator('#exportStatus').textContent();
        const i8=JSON.parse(await p.locator('#exportDialog').getAttribute('data-info')||'null');assert(i8,'8K dışa aktarma bitmedi: '+st);
        const k8=await p.evaluate(async()=>{const bytes=window.__saved['yatay-8k.mp4'];const r=Mp4Check.inspect(bytes),v=r.video[0];
          const probs=Mp4Check.validate(r,{width:7680,height:4320,fps:30,frames:300,seconds:10,audio:false,codec:'av01'});
          const el=document.createElement('video');el.muted=true;el.src=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
          const meta=await new Promise(ok=>{el.onloadedmetadata=()=>ok({vw:el.videoWidth,vh:el.videoHeight,dur:el.duration});el.onerror=()=>ok({error:el.error&&el.error.message});});
          return {probs,codec:v.codec,w:v.codedWidth,h:v.codedHeight,frames:v.samples,size:bytes.length,...meta};});
        assert.deepEqual(k8.probs,[]);assert.equal(k8.codec,'av01');
        pass(`8K AV1 MP4 (${k8.w} × ${k8.h}, ${k8.frames} kare, ${(k8.size/1048576).toFixed(1)} MB) ${((Date.now()-t0)/1000).toFixed(0)} sn'de üretildi; tarayıcı açtı: ${k8.error?'HAYIR ('+k8.error+')':k8.vw+' × '+k8.vh+', '+k8.dur.toFixed(2)+' sn'}`);
      }
      await p.locator('#closeExport').click();
    }

    // ---- 8) Kaydet penceresi olmayan tarayıcı: bellek yolu, yatay 4K ----
    const q=await b.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}});await q.addInitScript(()=>{window.showSaveFilePicker=undefined;});
    const m=await q.newPage();m.on('dialog',d=>d.accept());await m.goto(base);await m.waitForFunction(()=>document.body.dataset.ready==='true');
    await m.locator('#newProject').click();await m.locator('[data-format="16:9"]').click();
    await m.locator('#mediaPicker').setInputFiles(path.join(dir,'photo2.jpg'));await m.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);
    await m.locator('[data-tab="visual"]').click();await m.locator('[data-field="dur"]').fill('10');
    await m.locator('#exportVideo').click();await m.waitForFunction(()=>/üretilecek biçim/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
    await m.locator('#exportRes').selectOption('4k');await m.waitForFunction(()=>/Main 5\.1/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
    const dl=m.waitForEvent('download',{timeout:240000});await m.locator('#startExport').click();const file=await dl;
    const saved=path.join(dir,'yatay-4k.mp4');await file.saveAs(saved);
    const chk=require('../mp4check.js'),r4=chk.inspect(fs.readFileSync(saved)),pr=chk.validate(r4,{width:3840,height:2160,fps:30,frames:300,seconds:10,audio:false,level:51});
    assert.deepEqual(pr,[]);
    const rf=await chk.inspectFile(new Blob([fs.readFileSync(saved)]),1048576);assert.deepEqual(chk.validate(rf,{width:3840,height:2160,fps:30,frames:300,seconds:10,audio:false,level:51}),[]);assert.equal(rf.partial,true);
    pass(`Kaydet penceresi yokken yatay 4K bellekte üretilip indirildi: ${r4.video[0].codedWidth} × ${r4.video[0].codedHeight}, ${chk.describe(r4)}; inspectFile 1 MB örnekle aynı sonucu verir`);
    await q.close();

    assert.deepEqual(errors,[],'sayfa hatası olmamalı');
    fs.writeFileSync(path.join(dir,'formats-report.json'),JSON.stringify({date:new Date().toISOString(),passed:report},null,2));
    console.log(`\n${report.length} adım geçti.`);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
