// Mikrofonla kayıt + ses iyileştirme: sahte mikrofon (Chrome, dosyadan beslenir), otomatik durma, gürültü azalması,
// ön ayar değişimi, dışa aktarılan videodaki ses, yeniden açınca kalıcılık.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const Mp4Check=require('../mp4check.js');
const dir=path.resolve(__dirname,'../test-results'),base='http://127.0.0.1:4173';
// 8 sn, 48 kHz, 16 bit mono: baştan sona oda gürültüsü + 50 Hz uğultu; 1,5–6,5 sn arası "konuşma" (harmonikli, genlik dalgalı)
function writeWav(file){
  const fs0=48000,n=fs0*8,buf=Buffer.alloc(44+n*2);let a=12345;const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
  buf.write('RIFF',0);buf.writeUInt32LE(36+n*2,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(fs0,24);buf.writeUInt32LE(fs0*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++){const t=i/fs0;let v=(rnd()+rnd()+rnd()-1.5)*.03+.006*Math.sin(2*Math.PI*50*t);
    if(t>=1.5&&t<6.5){const env=.55+.45*Math.sin(2*Math.PI*3.5*t);let h=0;for(let k=1;k<=8;k++)h+=Math.sin(2*Math.PI*170*k*t)/k;v+=.16*env*h;}
    buf.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(v*32767))),44+i*2);}
  fs.writeFileSync(file,buf);
}
(async()=>{
 const wav=path.join(dir,'fake-mic.wav');writeWav(wav);
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+wav,'--autoplay-policy=no-user-gesture-required']});
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:1000},acceptDownloads:true,permissions:['microphone']}),errors=[];await ctx.addInitScript(()=>{window.showSaveFilePicker=undefined;});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(base);await p.waitForFunction(()=>document.body.dataset.ready==='true');
  await p.locator('#addScene').click();await p.locator('#addMenu [data-add="title"]').click();await p.locator('[data-tab="visual"]').click();await p.locator('[data-field="dur"]').fill('10');
  await p.locator('[data-tool="audio"]').click();
  assert(await p.locator('#recStart').isVisible(),'Kayda başla düğmesi görünmeli');
  // ---- kayıt: video sessiz oynar, bitince kendiliğinden durur ----
  await p.locator('#recStart').click();
  await p.waitForFunction(()=>/Başlıyor/.test(document.querySelector('#recTime').textContent),null,{timeout:8000});
  await p.waitForFunction(()=>!document.querySelector('#recStop').hidden&&/^\d\d:\d\d$/.test(document.querySelector('#recTime').textContent),null,{timeout:10000});
  const level=await p.locator('#recLevel').evaluate(e=>parseFloat(e.style.width));
  await p.waitForFunction(()=>[...document.querySelectorAll('.filename')].some(e=>/Mikrofon kaydı/.test(e.textContent)),null,{timeout:40000});
  assert(await p.locator('#recStart').isVisible(),'kayıt bitince düğme geri gelmeli');
  const preset=await p.locator('[data-voice="preset"]').inputValue();assert.equal(preset,'dogal','mikrofon kaydında varsayılan Doğal iyileştirme');
  await p.waitForFunction(()=>/İyileştirme uygulandı/.test((document.querySelector('#voiceStatus')||{}).textContent||''),null,{timeout:20000});
  const windows=Array.from({length:40},(_,i)=>[i*.2,(i+1)*.2]);
  const stats=()=>p.evaluate(w=>MaviDebug.voiceStats(w),windows);
  const snr=(arr)=>{const n=windows.length,sorted=[...arr].sort((x,y)=>x-y),q=Math.floor(n*.2);const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];return med(sorted.slice(n-q))-med(sorted.slice(0,q));};
  let st=await stats();assert(st.duration>=8&&st.duration<=11.5,'kayıt süresi '+st.duration);
  const rawSnr=snr(st.raw.slice(0,Math.floor(st.duration/.2))),procSnr=snr(st.processed.slice(0,Math.floor(st.duration/.2)));
  console.log(`SNR ${rawSnr.toFixed(1)} → ${procSnr.toFixed(1)} dB (+${(procSnr-rawSnr).toFixed(1)}); mikrofon seviye göstergesi ${level.toFixed(0)}%`);
  assert(procSnr-rawSnr>=12,`gürültü azalması yetersiz: +${(procSnr-rawSnr).toFixed(1)} dB`);
  console.log('PASS Mikrofon kaydı: kendiliğinden durdu, anlatım olarak eklendi, Doğal iyileştirme SNR +'+(procSnr-rawSnr).toFixed(1)+' dB');
  // ---- ön ayar: Kapalı = ham ses; Net Anlatım = hedef seviye ----
  await p.locator('[data-voice="preset"]').selectOption('off');await p.waitForTimeout(900);
  st=await stats();const same=st.raw.every((v,i)=>Math.abs(v-st.processed[i])<.05);assert(same,'Kapalıyken ses ham ses olmalı');
  await p.locator('[data-voice="preset"]').selectOption('net');await p.waitForFunction(()=>MaviDebug.voiceStats([[2,5.5]]).preset==='net',null,{timeout:5000});await p.waitForTimeout(2000);
  st=await stats();const n=Math.min(windows.length,Math.floor(st.duration/.2)),loud=arr=>{const s=arr.slice(0,n).sort((x,y)=>x-y).slice(Math.floor(n*.8));return s[Math.floor(s.length/2)];};
  const netLevel=loud(st.processed);assert(Math.abs(netLevel-(-17))<=5,'Net Anlatım konuşma seviyesi '+netLevel);
  console.log('PASS Ön ayarlar: Kapalı = ham ses; Net Anlatım konuşmayı '+netLevel.toFixed(1)+' dBFS civarına getirir (ham '+loud(st.raw).toFixed(1)+')');
  // ---- geri al: ön ayar değişimi geri alınır ----
  await p.locator('#undo').click();await p.waitForFunction(()=>!document.querySelector('#workspace').inert);await p.locator('[data-tool="audio"]').click();
  assert.equal(await p.locator('[data-voice="preset"]').inputValue(),'off','geri al ön ayarı geri getirmeli');
  await p.locator('[data-voice="preset"]').selectOption('sicak');await p.waitForTimeout(1500);
  // ---- dışa aktarma: videodaki ses iyileştirilmiş anlatımdır ----
  const procAll=await p.evaluate(()=>MaviDebug.voiceStats([[1,7]]));
  await p.locator('#exportVideo').click();await p.waitForFunction(()=>document.querySelector('#exportDialog').open);
  await p.waitForFunction(()=>/AAC-LC/.test(document.querySelector('#exportDevice').textContent),null,{timeout:30000});
  const wait=p.waitForEvent('download',{timeout:300000});await p.locator('#startExport').click();const dl=await wait,file=path.join(dir,'ses-kayit.mp4');await dl.saveAs(file);
  await p.waitForFunction(()=>!document.body.classList.contains('exporting'));await p.locator('#closeExport').click();
  const r=Mp4Check.inspect(fs.readFileSync(file));assert.deepEqual(Mp4Check.validate(r,{width:1080,height:1920,fps:30,frames:300,seconds:10,audio:true}),[]);assert.equal(r.audio.length,1);
  const pl=await ctx.newPage();await pl.goto(base+'/tests/player.html?file=/test-results/ses-kayit.mp4');await pl.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration));
  const exported=await pl.evaluate(async()=>{const ac=new AudioContext(),buf=await ac.decodeAudioData(await (await fetch(document.querySelector('video').src)).arrayBuffer()),d=buf.getChannelData(0),R=buf.sampleRate;let s=0;const i0=R,i1=7*R;for(let i=i0;i<i1;i++)s+=d[i]*d[i];await ac.close();return 20*Math.log10(Math.sqrt(s/(i1-i0))+1e-9);});
  console.log('Dışa aktarılan ses seviyesi',exported.toFixed(1),'dBFS; iyileştirilmiş anlatım',procAll.processed[0].toFixed(1),'dBFS; ham',procAll.raw[0].toFixed(1));
  assert(Math.abs(exported-procAll.processed[0])<=4,'dışa aktarılan ses iyileştirilmiş anlatım olmalı');
  console.log('PASS Dışa aktarılan videoda iyileştirilmiş anlatım var (AAC, '+exported.toFixed(1)+' dBFS)');
  await pl.close();
  // ---- kalıcılık: yeniden açınca anlatım ve ayarlar geri gelir ----
  await p.waitForFunction(()=>document.querySelector('#saveStatus').textContent==='Otomatik kaydedildi',null,{timeout:6000});
  const q=await ctx.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(base);await q.waitForFunction(()=>document.body.dataset.ready==='true');
  await q.waitForFunction(()=>MaviDebug.voiceStats([[2,5]])&&MaviDebug.voiceStats([[2,5]]).preset==='sicak',null,{timeout:20000});
  const rs=await q.evaluate(()=>MaviDebug.voiceStats([[2,5.5]]));assert(rs.processed[0]!==rs.raw[0],'yeniden açınca iyileştirme uygulanmış olmalı');
  console.log('PASS Yeniden açınca anlatım ve ses ayarları geri geldi (Sıcak Şiir)');
  assert.deepEqual(errors,[]);console.log('SES TESTLERİ GEÇTİ');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
