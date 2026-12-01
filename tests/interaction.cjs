const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),Mp4Check=require('../mp4check.js');
const root=path.resolve(__dirname,'..');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await c.newPage();p.on('dialog',d=>d.accept());await p.goto('http://127.0.0.1:4173');await p.waitForFunction(()=>document.body.dataset.ready==='true');
  await p.locator('#mediaPicker').setInputFiles(path.join(root,'test-results/photo1.jpg'));await p.waitForFunction(()=>document.querySelectorAll('.scene-card').length===1);
  await p.locator('[data-tab="text"]').click();await p.locator('[data-addtext="video"]').click();await p.locator('[data-field="text"]').fill('Klavye denemesi');await p.keyboard.press('Control+z');await p.waitForFunction(()=>!document.querySelector('#workspace').inert);assert.equal(await p.locator('[data-field="text"]').inputValue(),'Yeni yazı');await p.keyboard.press('Control+y');await p.waitForFunction(()=>!document.querySelector('#workspace').inert);assert.equal(await p.locator('[data-field="text"]').inputValue(),'Klavye denemesi');
  await p.locator('[data-tab="visual"]').click();await p.locator('[data-resize]').scrollIntoViewIfNeeded();const r=await p.locator('[data-resize]').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,cdp=await c.newCDPSession(p),pps=+await p.locator('#sceneTrack').getAttribute('data-pps');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+3*pps,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await p.locator('[data-field="dur"]').inputValue(),'8');await p.locator('#undo').click();await p.waitForFunction(()=>!document.querySelector('#workspace').inert);assert.equal(await p.locator('[data-field="dur"]').inputValue(),'5');
  // Direct file loading must resolve every bundled script without HTTP.
  const fp=await c.newPage(),requests=[];fp.on('request',r=>requests.push(r.url()));await fp.goto('file:///'+path.join(root,'index.html').replaceAll('\\','/'));await fp.waitForFunction(()=>document.body.dataset.ready==='true');assert(await fp.evaluate(()=>!!MaviExport&&!!Mp4Check&&!!Mediabunny&&!!ProjectHistory&&!!ProjectStore));assert(requests.every(u=>u.startsWith('file:')||u.startsWith('blob:')||u.startsWith('data:')));
  await p.bringToFront();
  // MediaRecorder bazen hiç kare yakalamaz (zamanlama); ham kayıt en çok üç kez denenir.
  let rawFile,mp4Report;
  for(let attempt=0;attempt<3&&!mp4Report?.video?.[0];attempt++){
  const raw=await p.evaluate(async()=>{
    const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d');x.fillStyle='#204060';x.fillRect(0,0,320,180);const stream=c.captureStream(30),chunks=[],r=new MediaRecorder(stream,{mimeType:'video/mp4'});
    const done=new Promise(resolve=>{r.ondataavailable=e=>chunks.push(e.data);r.onstop=resolve;});r.start(100);let i=0;const timer=setInterval(()=>{x.fillStyle=`rgb(${i++*15%256},80,120)`;x.fillRect(0,0,320,180);},33);await new Promise(r=>setTimeout(r,1100));clearInterval(timer);r.stop();await done;stream.getTracks().forEach(t=>t.stop());return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
  });
  rawFile=Buffer.from(raw);mp4Report=Mp4Check.inspect(rawFile);}
  const reasons=Mp4Check.validate(mp4Report);assert.equal(mp4Report.video[0].codec,'vp09');assert(reasons.some(s=>s.includes('VP9')));assert(reasons.some(s=>s.includes('Parçalı')));if(mp4Report.movie?.duration===0)assert(reasons.some(s=>s.includes('süre 0')));await fs.writeFile(path.join(root,'test-results/rejected-generic-mp4.mp4'),rawFile);
  await fs.writeFile(path.join(root,'test-results/interaction-report.json'),JSON.stringify({checks:['Ctrl+Z / Ctrl+Y work while editing text','Touch duration handle changes 5 to 8 seconds; undo restores 5','All local scripts load from index.html without HTTP','Byte inspector rejects generic MP4 with VP9 and fragmented structure'],rejectionReasons:reasons,realPhoneTest:false},null,2));console.log('INTERACTION PASSED');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
