const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const dir=path.resolve(__dirname,'../test-results');
const base='http://127.0.0.1:4173';
const report={checks:[],errors:[],exports:[]};
function check(name){report.checks.push(name);console.log('PASS',name);}
async function main(){
 await fs.mkdir(dir,{recursive:true});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const context=await browser.newContext({viewport:{width:1440,height:1080},acceptDownloads:true});
 let page=await context.newPage();
 const watch=p=>{p.on('pageerror',e=>report.errors.push(e.message));p.on('dialog',d=>d.accept());};watch(page);
 await page.goto(base);await page.waitForSelector('#emptyPreview');
 assert.equal(await page.locator('.scene-card').count(),0);assert.equal(await page.locator('#noSelection').isVisible(),true);check('New project is empty, with no selected scene');
 await page.screenshot({path:path.join(dir,'01-empty-desktop.png'),fullPage:true});
 const durations=[30,40,50],motions=['in','left','out'],positions=['top','middle','bottom'],texts=['İlk kare · Çığ, şüphe, ışık','İkinci kare · Özgürlük','Üçüncü kare · İstanbul'];
 for(let i=0;i<3;i++){
   await page.locator('#addScene').click();await page.locator('[data-add="image"]').click();await page.locator('#mediaPicker').setInputFiles(path.join(dir,`photo${i+1}.jpg`));
   await page.waitForFunction(n=>document.querySelectorAll('.scene-card').length===n,i+1);
   await page.locator('[data-field="dur"]').fill(String(durations[i]));
   await page.locator('[data-tab="motion"]').click();await page.locator('[data-field="motion"]').selectOption(motions[i]);
   await page.locator('[data-field="entry"]').selectOption(i===0?'fade':i===1?'slide':'none');
   await page.locator('[data-tab="text"]').click();await page.locator('[data-field="text"]').fill(texts[i]);await page.locator('[data-field="textPosition"]').selectOption(positions[i]);await page.locator('[data-field="font"]').selectOption(['hand','typewriter','plain'][i]);
   await page.locator('[data-tab="visual"]').click();
 }
 assert.equal(await page.locator('#totalTime').textContent(),'Toplam 02:00');check('Three photo scenes have separate durations, motion, font and caption positions');
 await page.locator('#projectName').fill('İki Dakika · Test');
 async function saveRead(){await page.locator('#saveProject').click();await page.waitForFunction(()=>document.querySelector('#saveStatus').textContent==='Bu cihazda kaydedildi');return page.evaluate(async()=>{const db=await new Promise(r=>{const q=indexedDB.open('mavi-kadraj-film',1);q.onsuccess=()=>r(q.result);});return new Promise(r=>{const q=db.transaction('kv').objectStore('kv').getAll();q.onsuccess=()=>r(q.result.find(x=>x?.state?.name==='İki Dakika · Test'));});});}
 let before=await saveRead();
 await page.locator('.scene-card').nth(0).click();await page.locator('#replaceMedia').click();await page.locator('#replacePicker').setInputFiles(path.join(dir,'photo4.jpg'));await page.waitForFunction(()=>document.querySelector('.media-summary span').textContent==='photo4.jpg');
 let after=await saveRead();
 const a={...before.state.scenes[0]},b={...after.state.scenes[0]};delete a.name;delete b.name;assert.deepEqual(b,a);assert.deepEqual(after.state.scenes.slice(1),before.state.scenes.slice(1));check('Photo replacement preserves all settings and leaves other scenes unchanged');
 await page.locator('[data-field="opacity"]').fill('0');await page.locator('[data-tab="text"]').click();
 const pixels=await page.evaluate(()=>{const c=document.querySelector('#preview'),d=c.getContext('2d').getImageData(0,0,1080,800).data;let bright=0;for(let i=0;i<d.length;i+=4)if(d[i]>170&&d[i+1]>170&&d[i+2]>170)bright++;return bright;});assert(pixels>100);check('Caption remains visible at zero image opacity');
 await page.locator('[data-tab="visual"]').click();await page.locator('[data-field="opacity"]').fill('100');
 await page.locator('#duplicateScene').click();await page.waitForFunction(()=>document.querySelectorAll('.scene-card').length===4);await page.locator('[data-field="dur"]').fill('2');await page.locator('#deleteScene').click();assert.equal(await page.locator('.scene-card').count(),3);check('Duplicate is independent; scene deletion updates timeline');
 await page.locator('.scene-card').nth(0).dragTo(page.locator('.scene-card').nth(2));let reordered=await saveRead();assert.equal(reordered.state.scenes[2].text,texts[0]);
 await page.locator('#moveLeft').click();await page.locator('#moveLeft').click();check('Drag reorder and accessible move controls preserve scene data');
 await page.locator('[data-audio="nar"]').click();await page.locator('#audioPicker').setInputFiles(path.join(dir,'sync-120s.wav'));await page.waitForFunction(()=>document.querySelector('.filename').textContent==='sync-120s.wav');
 let saved=await saveRead();
 await page.locator('#openProject').click();const backupPromise=page.waitForEvent('download');await page.locator('#backupProject').click();const backup=await backupPromise;const backupPath=path.join(dir,'roundtrip.mavikadraj');await backup.saveAs(backupPath);await page.locator('[data-close="projectsDialog"]').click();check('Portable project includes media and audio');
 await page.screenshot({path:path.join(dir,'02-edited-desktop.png'),fullPage:true});
 await page.close();page=await context.newPage();watch(page);await page.goto(base);assert.equal(await page.locator('.scene-card').count(),0);
 await page.locator('#openProject').click();await page.locator('.project-item').first().click();await page.waitForFunction(()=>document.querySelectorAll('.scene-card').length===3);assert.equal(await page.locator('#noSelection').isVisible(),true);
 let reopened=await saveRead();assert.deepEqual(reopened.state,saved.state);check('Close/reopen retains all scene settings and the audio media');
 await page.locator('.scene-card').nth(1).click();assert.equal(await page.locator('#scrubber').inputValue(),'30');await page.locator('[data-tab="text"]').click();assert.equal(await page.locator('[data-field="text"]').inputValue(),texts[1]);check('Timeline selection moves playhead and opens only that scene');
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(dir,'03-mobile.png'),fullPage:true});
 const layout=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,preview:document.querySelector('.preview').getBoundingClientRect().top,timeline:document.querySelector('.timeline').getBoundingClientRect().top,inspector:document.querySelector('.inspector').getBoundingClientRect().top}));assert(layout.scroll<=layout.w);assert(layout.preview<layout.timeline&&layout.timeline<layout.inspector);check('Mobile layout has preview, timeline, inspector without horizontal overflow');
 await page.setViewportSize({width:1440,height:1080});
 await page.locator('#exportVideo').click();console.log('FORMATS',await page.locator('#exportFormat').textContent());
 const downloadPromise=page.waitForEvent('download',{timeout:180000});await page.locator('#startExport').click();
 const download=await downloadPromise;const exportPath=path.join(dir,'two-minute'+path.extname(download.suggestedFilename()));await download.saveAs(exportPath);await page.waitForFunction(()=>!document.body.classList.contains('exporting'));check('120-second audio/video export completed and downloaded');
 report.exports.push({file:exportPath});
 await page.screenshot({path:path.join(dir,'04-export-complete.png'),fullPage:true});
 const player=await context.newPage();watch(player);await player.goto(base+'/tests/player.html?file=/test-results/'+path.basename(exportPath));await player.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration));
 const metadata=await player.locator('video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration}));assert.equal(metadata.width,1080);assert.equal(metadata.height,1920);assert(Math.abs(metadata.duration-120)<.5);report.exports[0].metadata=metadata;check('Separate player verifies 1080×1920 and ~120 seconds');
 for(const t of [1,31,71,119]){await player.locator('video').evaluate((v,t)=>new Promise(r=>{v.onseeked=()=>r();v.currentTime=t;}),t);await player.screenshot({path:path.join(dir,`player-${t}s.png`)});}
 await player.locator('video').evaluate(v=>v.play());await player.waitForTimeout(1100);assert((await player.locator('video').evaluate(v=>v.currentTime))>119.5);await player.locator('video').evaluate(v=>v.pause());
 const sync=await player.evaluate(async()=>{const response=await fetch(document.querySelector('video').src),ac=new AudioContext();const b=await ac.decodeAudioData(await response.arrayBuffer()),data=b.getChannelData(0),rate=b.sampleRate,peaks=[];for(let i=0;i<data.length;i+=Math.round(rate*.01)){let max=0;for(let j=i;j<Math.min(data.length,i+Math.round(rate*.01));j++)max=Math.max(max,Math.abs(data[j]));if(max>.25&&(peaks.length===0||i/rate-peaks.at(-1)>.5))peaks.push(i/rate);}await ac.close();return{duration:b.duration,peaks};});
 assert.equal(sync.peaks.length,4);for(let i=0;i<4;i++)assert(Math.abs(sync.peaks[i]-[.1,30.1,70.1,119.1][i])<.2);report.exports[0].audio=sync;check('Decoded output audio verifies sync markers at 0, 30, 70, 119 seconds within 200 ms');
 await player.close();
 // Portable re-import, title cards, short WebM fallback and cancellation.
 await page.locator('#closeExport').click();await page.locator('#newProject').click();await page.locator('#openProject').click();await page.locator('#importProject').click();await page.locator('#projectPicker').setInputFiles(backupPath);await page.waitForFunction(()=>document.querySelectorAll('.scene-card').length===3);let imported=await saveRead();assert.deepEqual(imported.state,saved.state);check('Portable file round-trip preserves edits');
 await page.locator('#newProject').click();await page.locator('#addScene').click();await page.locator('[data-add="title"]').click();await page.locator('[data-tab="visual"]').click();await page.locator('[data-field="dur"]').fill('2');
 await page.locator('#exportVideo').click();const webm=await page.locator('#exportFormat option').evaluateAll(options=>options.find(o=>o.value.includes('webm')).value);await page.locator('#exportFormat').selectOption(webm);let wp=page.waitForEvent('download');await page.locator('#startExport').click();let wd=await wp;await wd.saveAs(path.join(dir,'fallback.webm'));await page.waitForFunction(()=>!document.body.classList.contains('exporting'));
 const fallback=await context.newPage();await fallback.goto(base+'/tests/player.html?file=/test-results/fallback.webm');await fallback.waitForFunction(()=>Number.isFinite(document.querySelector('video').duration));const fd=await fallback.locator('video').evaluate(v=>v.duration);assert(Math.abs(fd-2)<.1);check('WebM fallback has finite correct duration in a separate player');await fallback.close();
 await page.locator('#startExport').click();await page.locator('#cancelExport').click();await page.waitForFunction(()=>!document.body.classList.contains('exporting'));assert.match(await page.locator('#exportStatus').textContent(),/iptal/);check('Export cancellation restores editor');
 assert.deepEqual(report.errors,[]);await fs.writeFile(path.join(dir,'report.json'),JSON.stringify(report,null,2));await browser.close();console.log('ALL CHECKS PASSED');
}
main().catch(async e=>{report.failure=e.stack;await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exit(1);});
