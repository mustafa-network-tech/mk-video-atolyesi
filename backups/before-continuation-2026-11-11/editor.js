/* Mavi Kadraj — all media stays on this device. No runtime network requests. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v,a,b) => Math.max(a,Math.min(b,Number(v)));
const num = (v,d,a,b) => Number.isFinite(Number(v)) ? clamp(v,a,b) : d;
const uid = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2);
const fmt = t => `${String(Math.floor(Math.max(0,t)/60)).padStart(2,'0')}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`;
const fonts = {hand:'"Segoe Print", "Comic Sans MS", cursive',typewriter:'"Courier New", monospace',plain:'"Segoe UI", Arial, sans-serif'};
const defaults = () => ({id:uid(),kind:'image',name:'Fotoğraf',dur:5,text:'',font:'plain',fontSize:64,color:'#ffffff',textX:50,textY:82,textPosition:'bottom',fit:'cover',x:0,y:0,zoom:1,opacity:100,brightness:100,contrast:100,filter:'none',entry:'none',entryDur:0.8,entrySide:'left',motion:'none',sound:true,volume:100,background:'#182c46'});
const blank = () => ({version:2,id:uid(),name:'İsimsiz proje',scenes:[],vol:{nar:1,amb:0.35},ambLoop:true,narName:'',ambName:''});
// Çıktı hedefi: 9:16, 30 kare/sn. Toplam süre 10–240 saniye; tek sahne daha kısa olabilir.
const FPS=30,WIDTH=1080,HEIGHT=1920,MIN_TOTAL=10,MAX_TOTAL=240,VIDEO_BITRATE=6000000,AUDIO_BITRATE=160000;
let state=blank(), selected=null, tab='visual', dirty=false, revision=0, time=0, total=0, TL=[], playing=false, playEnd=0, playStart=0, playEpoch=0, exporting=false, exportCancelled=false, exportAbort=null, downloadURL='', toastTimer;
const media = new Map(), audioFiles = new Map();
const canvas=$('#preview'), ctx=canvas.getContext('2d');
let captionBounds=null, audioContext, audioDestination, monitorGain, scheduled=[];
const videoNodes=new WeakMap();
const dbReady = new Promise((resolve,reject)=>{
  try { const r=indexedDB.open('mavi-kadraj-film',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Proje deposu başka bir sekmede açık.')); } catch(e){reject(e);}
});
dbReady.catch(()=>toast('Tarayıcı deposu kullanılamıyor. Proje Aç → Yedeğini indir ile dosyaya kaydedebilirsin.'));
async function dbRequest(mode,fn){const db=await dbReady;return new Promise((resolve,reject)=>{const tx=db.transaction('kv',mode);let rq;try{rq=fn(tx.objectStore('kv'));}catch(e){reject(e);return;}tx.oncomplete=()=>resolve(rq?.result);tx.onerror=tx.onabort=()=>reject(tx.error||new Error('Kayıt tamamlanamadı.'));});}
const dbGet=key=>dbRequest('readonly',s=>s.get(key));
function toast(msg){$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,6000);}
function changed(){dirty=true;revision++;$('#saveStatus').textContent='Kaydedilmemiş değişiklikler';}
const selectedScene=()=>state.scenes.find(s=>s.id===selected);
function timeline(){let t=0;TL=state.scenes.map(sc=>{const e={sc,start:t,dur:sc.dur};t+=sc.dur;return e;});total=t;time=Math.min(time,total);}
function current(t=time){return TL.find(e=>t<e.start+e.dur)||TL.at(-1);}
function normalize(raw){
  const s={...defaults(),...raw,id:String(raw.id||uid())};
  s.kind=['image','video','title','sample'].includes(s.kind)?s.kind:'image';
  s.dur=num(s.dur,5,.1,MAX_TOTAL);s.text=String(s.text||'');s.name=String(s.name||'Sahne');
  for(const [k,d,a,b] of [['x',0,-100,100],['y',0,-100,100],['zoom',1,.25,4],['opacity',100,0,100],['brightness',100,0,200],['contrast',100,0,200],['fontSize',64,16,180],['textX',50,0,100],['textY',82,0,100],['entryDur',.8,0,10],['volume',100,0,100]])s[k]=num(s[k],d,a,b);
  if(!fonts[s.font])s.font='plain';
  for(const k of ['color','background'])if(!/^#[\da-f]{6}$/i.test(s[k]))s[k]=k==='color'?'#ffffff':'#182c46';
  return s;
}
function disposeMedia(m){if(!m)return;if(m.el instanceof HTMLVideoElement){m.el.pause();m.el.removeAttribute('src');m.el.load();}URL.revokeObjectURL(m.url);}
async function loadMedia(file,kind){
  const url=URL.createObjectURL(file), el=document.createElement(kind==='video'?'video':'img');
  try{
    if(kind==='video'){
      el.preload='auto';el.playsInline=true;el.muted=true;el.addEventListener('seeked',()=>{if(!playing&&!exporting)render();});
      await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Video açılamadı; MP4 veya WebM deneyin.')),15000);el.onloadeddata=()=>{clearTimeout(timer);resolve();};el.onerror=()=>{clearTimeout(timer);reject(new Error('Video biçimi bu tarayıcıda açılamıyor.'));};el.src=url;});
    }else{el.src=url;await el.decode();}
    return {file,url,el};
  }catch(e){disposeMedia({url,el});throw new Error(file.name+': '+(e.message||'Dosya açılamadı.'));}
}
const kindOf=f=>f.type.startsWith('video/')||/\.(mp4|webm|mov|m4v|ogv)$/i.test(f.name)?'video':f.type.startsWith('image/')||/\.(jpe?g|png|webp|gif|avif|bmp|svg)$/i.test(f.name)?'image':null;
async function setMedia(sc,file){
  const kind=kindOf(file);if(!kind)throw new Error('Desteklenen bir fotoğraf veya video seçin.');
  const m=await loadMedia(file,kind);disposeMedia(media.get(sc.id));media.set(sc.id,m);sc.kind=kind;sc.name=file.name;
  // Replacing media deliberately preserves duration, text, framing and every effect.
}
async function addFile(file){const sc=defaults();await setMedia(sc,file);if(sc.kind==='video')sc.dur=Math.min(MAX_TOTAL,Math.round(media.get(sc.id).el.duration*10)/10||5);state.scenes.push(sc);changed();refresh();selectScene(sc.id);}
function refresh(){timeline();renderTimeline();renderInspector();renderAudio();render();}
function selectScene(id){pause();selected=id;time=TL.find(e=>e.sc.id===id)?.start||0;renderTimeline();renderInspector();syncVideos(time,false);render();}
function renderTimeline(){
  $('#sceneTrack').innerHTML=state.scenes.length?state.scenes.map((s,i)=>{
    const m=media.get(s.id), thumb=m?(s.kind==='video'?`<video src="${esc(m.url)}" muted preload="metadata"></video>`:`<img src="${esc(m.url)}" alt="">`):`<span class="title-thumb" style="background:${s.background}">${s.kind==='title'?'T':'?'}</span>`;
    return `<button class="scene-card${s.id===selected?' selected':''}" draggable="true" data-id="${esc(s.id)}" aria-label="Sahne ${i+1}: ${esc(s.name)}, ${s.dur} saniye" aria-pressed="${s.id===selected}" style="width:${Math.max(96,Math.min(480,s.dur*12))}px">${thumb}<span class="card-meta"><span>${i+1} · ${s.kind==='video'?'Video':s.kind==='title'?'Başlık':'Fotoğraf'}</span><b>${s.dur} sn</b></span></button>`;
  }).join(''):'<p class="timeline-empty">Henüz sahne yok. Fotoğraflarını ekle, sırala, hikâyeni oluştur.</p>';
  $('#sceneCount').textContent=state.scenes.length+' sahne';$('#totalTime').textContent='Toplam '+fmt(total);$('#scrubEnd').textContent=fmt(total);$('#scrubber').max=total;
  $('#exportVideo').disabled=!total;$('#playAll').disabled=!total;$('#playScene').disabled=!selectedScene();$('#emptyPreview').hidden=!!total;
}
function range(s,k,label,min,max,step=1,suffix='%'){return `<label class="field"><span class="field-head">${label}<output data-output="${k}">${s[k]}${suffix}</output></span><input data-field="${k}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${s[k]}"></label>`;}
function select(s,k,label,opts){return `<label class="field">${label}<select data-field="${k}">${opts.map(([v,l])=>`<option value="${v}" ${s[k]===v?'selected':''}>${l}</option>`).join('')}</select></label>`;}
function renderInspector(){
  const s=selectedScene();$('#noSelection').hidden=!!s;$('#selectedPanel').hidden=!s;$('#inspectorTitle').textContent=s?'Sahne '+(state.scenes.indexOf(s)+1):'Sahne ayarları';$('#sceneType').textContent=s?({image:'Fotoğraf',video:'Video',title:'Başlık kartı',sample:'Eski örnek'})[s.kind]:'';
  if(!s)return;
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  let html='';
  if(tab==='visual'){
    html=`<div class="media-summary"><span title="${esc(s.name)}">${esc(s.name)}</span><button id="replaceMedia">${s.kind==='title'?'Görsel Ekle':s.kind==='video'?'Videoyu Değiştir':'Fotoğrafı Değiştir'}</button></div><div class="field-row"><label class="field">Süre (saniye)<input data-field="dur" type="number" min="0.1" max="${MAX_TOTAL}" step="0.1" value="${s.dur}" required></label><label class="field">Arka plan<input data-field="background" aria-label="Arka plan" type="color" value="${s.background}"></label></div>`;
    if(s.kind!=='title')html+=select(s,'fit','Kadraj',[['cover','Kadrajı doldur'],['contain','Tamamını göster']])+`<div class="field-row">${range(s,'x','Yatay konum',-100,100)}${range(s,'y','Dikey konum',-100,100)}</div>`+range(s,'zoom','Yakınlaştırma',.25,4,.01,'×')+`<div class="field-row">${range(s,'opacity','Opaklık',0,100)}${range(s,'brightness','Parlaklık',0,200)}</div>`+range(s,'contrast','Kontrast',0,200)+select(s,'filter','Filtre',[['none','Orijinal'],['bw','Siyah-beyaz'],['old','Eski film']]);
    if(s.kind==='video')html+=`<label class="check-field"><input type="checkbox" data-field="sound" ${s.sound?'checked':''}>Video sesi açık</label>`+range(s,'volume','Video ses düzeyi',0,100)+`<p class="small">Video bitince son kare tutulur; kaynak ses biter.</p>`;
  }else if(tab==='motion'){
    html=select(s,'entry','Giriş animasyonu',[['none','Anında göster'],['fade','Yavaş belirme'],['slide','Kenardan kayarak gelme']]);
    if(s.entry==='slide')html+=select(s,'entrySide','Giriş yönü',[['left','Soldan'],['right','Sağdan'],['up','Yukarıdan'],['down','Aşağıdan']]);
    html+=range(s,'entryDur','Giriş süresi',0,Math.min(10,s.dur),.1,' sn')+select(s,'motion','Sahne boyunca hareket',[['none','Sabit'],['in','Büyüt'],['out','Küçült'],['left','Sola kaydır'],['right','Sağa kaydır'],['up','Yukarı kaydır'],['down','Aşağı kaydır']])+`<p class="small">Giriş ve sahne hareketi birbirinden bağımsızdır. Sonucu görmek için Sahneyi Oynat’a bas.</p>`;
  }else{
    html=`<label class="field">Sahne yazısı<textarea data-field="text" placeholder="Yazısız sahne için boş bırak">${esc(s.text)}</textarea></label>`+select(s,'font','Yazı tipi',[['hand','El yazısı'],['typewriter','Daktilo'],['plain','Sade']])+`<div class="field-row">${range(s,'fontSize','Yazı boyutu',16,180,1,' px')}<label class="field">Yazı rengi<input data-field="color" aria-label="Yazı rengi" type="color" value="${s.color}"></label></div>`+select(s,'textPosition','Yazı konumu',[['top','Üst'],['middle','Orta'],['bottom','Alt'],['custom','Serbest konum']])+`<p class="small">Yazıyı önizlemede sürükleyerek istediğin yere yerleştir. Türkçe karakterler desteklenir.</p>`;
  }
  $('#tabContent').innerHTML=html;$('#moveLeft').disabled=state.scenes.indexOf(s)===0;$('#moveRight').disabled=state.scenes.indexOf(s)===state.scenes.length-1;
}
function renderAudio(){
  $('#audioControls').innerHTML=['nar','amb'].map(w=>`<div class="audio-row"><strong>${w==='nar'?'Anlatım':'Müzik / ortam'}</strong><button data-audio="${w}">Dosya Seç</button><span class="filename" title="${esc(state[w+'Name'])}">${esc(state[w+'Name']||'Ses eklenmedi')}</span><input data-volume="${w}" aria-label="${w==='nar'?'Anlatım':'Müzik'} ses düzeyi" type="range" min="0" max="100" value="${Math.round(state.vol[w]*100)}"><label class="loop-label">${w==='amb'?`<input id="ambLoop" type="checkbox" ${state.ambLoop?'checked':''}>Tekrarla`:'Baştan başlar'}</label><button class="remove-audio" data-remove-audio="${w}" aria-label="${w==='nar'?'Anlatımı':'Müziği'} kaldır" ${audioFiles.has(w)?'':'disabled'}>×</button></div>`).join('');
}
function textLayout(c,s){
  c.font=`${s.fontSize}px ${fonts[s.font]}`;c.textAlign='center';c.textBaseline='middle';
  const maxWidth=940, lines=[];
  for(const paragraph of s.text.split('\n')){
    let line='';
    for(const word of paragraph.split(' ')){
      if(c.measureText((line?line+' ':'')+word).width<=maxWidth){line+=(line?' ':'')+word;continue;}
      if(line)lines.push(line);line='';
      for(const char of word){if(c.measureText(line+char).width>maxWidth){lines.push(line);line='';}line+=char;}
    }lines.push(line);
  }
  const lineHeight=s.fontSize*1.3,height=lines.length*lineHeight,width=Math.min(maxWidth,Math.max(...lines.map(l=>c.measureText(l).width),1));
  const x=clamp(s.textX*10.8,width/2+35,1080-width/2-35),y=clamp(s.textY*19.2,Math.min(960,height/2+35),Math.max(960,1920-height/2-35));
  return {lines,lineHeight,height,width,x,y};
}
function draw(c,t,editing=false){
  c.save();c.clearRect(0,0,1080,1920);c.fillStyle='#000';c.fillRect(0,0,1080,1920);
  const e=current(t);if(!e){c.restore();return null;}const s=e.sc,local=clamp(t-e.start,0,e.dur),p=local/e.dur;
  c.fillStyle=s.background;c.fillRect(0,0,1080,1920);
  const m=media.get(s.id);
  if(m){
    const el=m.el,iw=el.videoWidth||el.naturalWidth,ih=el.videoHeight||el.naturalHeight;
    if(iw&&ih){
      let z=s.zoom,dx=s.x*10.8,dy=s.y*19.2;
      if(s.motion==='in')z*=1+.18*p;if(s.motion==='out')z*=1+.18*(1-p);
      if(['left','right','up','down'].includes(s.motion)){z*=1.18;const travel=(p-.5)*.16;if(s.motion==='left')dx-=travel*1080;if(s.motion==='right')dx+=travel*1080;if(s.motion==='up')dy-=travel*1920;if(s.motion==='down')dy+=travel*1920;}
      const entry=editing||s.entryDur===0?1:clamp(local/Math.min(e.dur,s.entryDur),0,1),ease=entry*entry*(3-2*entry);
      if(s.entry==='slide'){const q=1-ease;if(s.entrySide==='left')dx-=1080*q;if(s.entrySide==='right')dx+=1080*q;if(s.entrySide==='up')dy-=1920*q;if(s.entrySide==='down')dy+=1920*q;}
      const scale=(s.fit==='contain'?Math.min(1080/iw,1920/ih):Math.max(1080/iw,1920/ih))*z,w=iw*scale,h=ih*scale;
      c.save();c.globalAlpha=s.opacity/100*(s.entry==='fade'?ease:1);c.filter=`brightness(${s.brightness}%) contrast(${s.contrast}%) ${s.filter==='bw'?'grayscale(1)':s.filter==='old'?'sepia(.85) saturate(.65) contrast(.9)':''}`;
      c.drawImage(el,(1080-w)/2+dx,(1920-h)/2+dy,w,h);c.restore();
    }
  }
  let bounds=null;
  if(s.text.trim()){
    c.save();const l=textLayout(c,s);c.fillStyle=s.color;c.shadowColor='#000c';c.shadowBlur=12;c.shadowOffsetY=3;
    // Caption is a separate layer: image opacity/filter never touches it.
    const a=s.kind==='title'&&!editing&&s.entry==='fade'&&s.entryDur>0?clamp(local/s.entryDur,0,1):1;c.globalAlpha=a;
    let dx=0,dy=0;if(s.kind==='title'&&!editing&&s.entry==='slide'){const q=1-clamp(local/Math.max(.001,s.entryDur),0,1);if(s.entrySide==='left')dx=-1080*q;if(s.entrySide==='right')dx=1080*q;if(s.entrySide==='up')dy=-1920*q;if(s.entrySide==='down')dy=1920*q;}
    let textZoom=1;
    if(s.kind==='title'){
      if(s.motion==='in')textZoom=1+.18*p;if(s.motion==='out')textZoom=1+.18*(1-p);
      if(s.motion==='left')dx-=(p-.5)*1080*.16;if(s.motion==='right')dx+=(p-.5)*1080*.16;if(s.motion==='up')dy-=(p-.5)*1920*.16;if(s.motion==='down')dy+=(p-.5)*1920*.16;
    }
    c.translate(l.x+dx,l.y+dy);c.scale(textZoom,textZoom);
    l.lines.forEach((line,i)=>c.fillText(line,0,(i-(l.lines.length-1)/2)*l.lineHeight));c.restore();bounds={x:l.x+dx-l.width*textZoom/2,y:l.y+dy-l.height*textZoom/2,w:l.width*textZoom,h:l.height*textZoom};
  }
  c.restore();return bounds;
}
function render(){captionBounds=draw(ctx,time,!playing&&!exporting);$('#clock').textContent=fmt(time)+' / '+fmt(total);$('#scrubTime').textContent=fmt(time);$('#scrubber').value=time;const e=current();document.querySelectorAll('.scene-card').forEach(b=>{b.classList.toggle('current',b.dataset.id===e?.sc.id);if(b.dataset.id===e?.sc.id)b.style.setProperty('--progress',clamp((time-e.start)/e.dur*100,0,100)+'%');});}
async function ensureAudio(){
  if(!audioContext){audioContext=new (window.AudioContext||window.webkitAudioContext)();audioDestination=audioContext.createMediaStreamDestination();monitorGain=audioContext.createGain();monitorGain.connect(audioContext.destination);}
  await audioContext.resume();
}
async function decodeAudio(file){await ensureAudio();return audioContext.decodeAudioData(await file.arrayBuffer());}
function stopSounds(){for(const {source,gain} of scheduled){try{source.stop();}catch{}source.disconnect();gain.disconnect();}scheduled=[];for(const m of media.values())if(m.el instanceof HTMLVideoElement){m.el.pause();const node=videoNodes.get(m.el);if(node)node.gain.gain.value=0;}}
function scheduleSounds(offset,end,epoch){
  for(const [w,a] of audioFiles){const loop=w==='amb'&&state.ambLoop,b=a.buffer;if(!b||(!loop&&offset>=b.duration))continue;const src=audioContext.createBufferSource(),gain=audioContext.createGain();src.buffer=b;src.loop=loop;gain.gain.value=state.vol[w];src.connect(gain);gain.connect(audioDestination);gain.connect(monitorGain);const duration=loop?end-offset:Math.min(end-offset,b.duration-offset);if(duration>0){src.start(epoch,loop?offset%b.duration:offset,duration);scheduled.push({source:src,gain});}}
}
function videoNode(el){let n=videoNodes.get(el);if(!n){const source=audioContext.createMediaElementSource(el),gain=audioContext.createGain();source.connect(gain);gain.connect(audioDestination);gain.connect(monitorGain);n={source,gain};videoNodes.set(el,n);el.muted=false;}return n;}
function syncVideos(t,run){const e=current(t);for(const [id,m]of media){const el=m.el;if(!(el instanceof HTMLVideoElement))continue;const active=e?.sc.id===id,target=active?Math.min(Math.max(0,t-e.start),Math.max(0,el.duration-.035)):0;
  if(active){if(el.readyState>=2&&!el.seeking&&Math.abs(el.currentTime-target)>(run?.25:.02))el.currentTime=target;if(audioContext){const n=videoNode(el);n.gain.gain.value=run&&e.sc.sound?e.sc.volume/100:0;}if(run&&t-e.start<el.duration){if(el.paused)el.play().catch(()=>{});}else el.pause();}
  else {el.pause();const n=videoNodes.get(el);if(n)n.gain.gain.value=0;}
}}
function pause(){playing=false;stopSounds();$('#pause').hidden=true;render();}
async function play(mode){
  if(exporting||!total)return;pause();await ensureAudio();monitorGain.gain.value=1;
  const e=TL.find(e=>e.sc.id===selected);if(mode==='scene'&&!e)return;
  playStart=mode==='scene'?e.start:0;playEnd=mode==='scene'?e.start+e.dur:total;time=playStart;syncVideos(time,false);playEpoch=audioContext.currentTime+.08;scheduleSounds(playStart,playEnd,playEpoch);playing=true;$('#pause').hidden=false;
}
function tick(){if(playing){const elapsed=playStart+Math.max(0,audioContext.currentTime-playEpoch);time=Math.min(playEnd-.001,elapsed);syncVideos(time,true);render();if(elapsed>=playEnd){playing=false;stopSounds();$('#pause').hidden=true;}}requestAnimationFrame(tick);}
function moveSelected(dir){const i=state.scenes.findIndex(s=>s.id===selected),j=i+dir;if(i<0||j<0||j>=state.scenes.length)return;pause();[state.scenes[i],state.scenes[j]]=[state.scenes[j],state.scenes[i]];changed();refresh();selectScene(selected);}
function dropScene(from,to){if(from===to)return;const i=state.scenes.findIndex(s=>s.id===from),j=state.scenes.findIndex(s=>s.id===to);if(i<0||j<0)return;pause();const [s]=state.scenes.splice(i,1);state.scenes.splice(j,0,s);changed();refresh();selectScene(from);}
async function duplicate(){const s=selectedScene();if(!s)return;const copy={...s,id:uid()};const m=media.get(s.id);if(m)media.set(copy.id,await loadMedia(m.file,s.kind));state.scenes.splice(state.scenes.indexOf(s)+1,0,copy);changed();refresh();selectScene(copy.id);}
function removeSelected(){const s=selectedScene();if(!s)return;pause();const i=state.scenes.indexOf(s);disposeMedia(media.get(s.id));media.delete(s.id);state.scenes.splice(i,1);selected=state.scenes[i]?.id||state.scenes[i-1]?.id||null;changed();refresh();if(selected)selectScene(selected);}
function snapshot(){return {state:structuredClone(state),media:Object.fromEntries([...media].map(([id,m])=>[id,m.file])),audio:Object.fromEntries([...audioFiles].map(([w,a])=>[w,a.file])),savedAt:new Date().toISOString()};}
async function saveProject(){
  const rev=revision,record=snapshot();$('#saveProject').disabled=true;
  try{await dbRequest('readwrite',s=>s.put(record,'p:'+record.state.id));if(rev===revision){dirty=false;$('#saveStatus').textContent='Bu cihazda kaydedildi';}toast('Proje, medya ve seslerle birlikte kaydedildi.');}
  catch(e){toast('Kayıt başarısız: '+e.message+' Proje Aç → Yedeğini indir seçeneğini kullan.');}
  finally{$('#saveProject').disabled=false;}
}
function allowLeave(){return !dirty||confirm('Kaydedilmemiş değişiklikler var. Kaydetmeden devam edilsin mi?');}
async function openRecord(record){
  if(!record?.state||!Array.isArray(record.state.scenes))throw new Error('Geçerli bir Mavi Kadraj projesi değil.');
  const next={...blank(),...record.state,version:2},loaded=new Map(),sounds=new Map();next.scenes=next.scenes.map(normalize);next.vol={nar:num(next.vol?.nar,1,0,1),amb:num(next.vol?.amb,.35,0,1)};
  const ids=new Set();for(const s of next.scenes){if(ids.has(s.id))throw new Error('Projede yinelenen sahne kimliği var.');ids.add(s.id);}
  try{for(const s of next.scenes){if(s.kind==='title')continue;let f=record.media?.[s.id];if(s.kind==='sample'&&!f){const response=await fetch(sampleURL(s));f=new File([await response.blob()],s.name+'.svg',{type:'image/svg+xml'});}if(!(f instanceof Blob))throw new Error(s.name+' medyası eksik.');loaded.set(s.id,await loadMedia(f,s.kind==='video'?'video':'image'));}for(const w of ['nar','amb'])if(record.audio?.[w]){const file=record.audio[w];sounds.set(w,{file,buffer:await decodeAudio(file)});}}
  catch(e){for(const m of loaded.values())disposeMedia(m);throw e;}
  pause();for(const m of media.values())disposeMedia(m);media.clear();audioFiles.clear();for(const [id,m]of loaded)media.set(id,m);for(const [w,a]of sounds)audioFiles.set(w,a);state=next;selected=null;time=0;dirty=false;revision++;$('#projectName').value=state.name;$('#saveStatus').textContent='Kayıt açıldı';refresh();$('#projectsDialog').close();
}
async function legacyRecord(){const old=await dbGet('state');if(!old?.scenes)throw new Error('Eski proje bulunamadı.');const order=old.sections?.length?old.sections.flatMap(sec=>old.scenes.filter(s=>s.sec===sec.id)):old.scenes;const scenes=order.map(s=>normalize({...s,font:s.style==='baslik'?'plain':'hand',textY:s.style==='baslik'?50:82,textPosition:s.style==='baslik'?'middle':'bottom'}));const record={state:{...old,id:uid(),name:'Önceki Mavi Kadraj projesi',scenes},media:{},audio:{}};for(const s of scenes){const f=await dbGet('m:'+s.id);if(f)record.media[s.id]=f;}for(const w of ['nar','amb']){const f=await dbGet('a:'+w);if(f)record.audio[w]=f;}return record;}
async function showProjects(){
  $('#projectsDialog').showModal();$('#projectList').textContent='Kayıtlar yükleniyor…';
  try{const all=await dbRequest('readonly',s=>s.getAll()),records=all.filter(r=>r?.state?.version===2);$('#projectList').innerHTML=records.map(r=>`<button class="project-item" data-project="${esc(r.state.id)}"><span>${esc(r.state.name)}<small>${r.state.scenes.length} sahne · ${new Date(r.savedAt).toLocaleString('tr-TR')}</small></span><span>→</span></button>`).join('')||'<p class="muted">Henüz kaydedilmiş proje yok.</p>';if((await dbGet('state'))?.scenes)$('#projectList').insertAdjacentHTML('beforeend','<button class="project-item" data-legacy="true">Önceki editördeki kayıtlı projeyi aç →</button>');}
  catch(e){$('#projectList').textContent='Tarayıcı deposu kullanılamıyor. Bir proje dosyası açabilirsin.';}
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
const fileData=f=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({name:f.name||'medya',data:r.result});r.onerror=()=>reject(r.error);r.readAsDataURL(f);});
async function backup(){const r=snapshot();for(const group of ['media','audio'])for(const [id,f]of Object.entries(r[group]))r[group][id]=await fileData(f);download(new Blob([JSON.stringify(r)],{type:'application/json'}),(state.name||'proje')+'.mavikadraj');toast('Düzenlenebilir proje yedeği indirildi.');}
async function importFile(file){const r=JSON.parse(await file.text());for(const group of ['media','audio']){r[group]??={};for(const [id,f]of Object.entries(r[group])){if(typeof f.data!=='string'||!/^data:[^,]*;base64,/.test(f.data))throw new Error('Geçersiz medya verisi.');const [meta,b64]=f.data.split(','),bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));r[group][id]=new File([bytes],String(f.name),{type:meta.slice(5).split(';')[0]});}}await openRecord(r);changed();}

// ---- Dışa aktarma ----
// MP4, exporter.js ile kare kare üretilir (H.264 + AAC-LC, klasik MP4). WebM yalnızca yedek olarak, gerçek zamanlı kaydedilir.
const NOTE_MP4='Video bu cihazda işlenir; hiçbir dosya internete gönderilmez. İşlem bitene kadar bu pencereyi kapatma.';
const NOTE_WEBM='WebM gerçek zamanlı kaydedilir: işlem video süresi kadar sürer ve bu sekme görünür kalmalıdır. Telefonda ve WhatsApp’ta açılmayabilir.';
const NO_MP4='Bu tarayıcı telefon uyumlu MP4 üretemiyor. Güncel Chrome veya Edge kullanın.';
const tenths=v=>(Math.round(v*10)/10).toLocaleString('tr-TR')+' saniye';
// Toplam süre 10–240 saniye dışındaysa dışa aktarmayı durduran açıklamayı, uygunsa boş metni döndürür.
function durationIssue(){
  const ms=Math.round(total*1000);
  if(ms<MIN_TOTAL*1000)return `Video en az ${MIN_TOTAL} saniye olmalı. Şu an ${tenths(ms/1000)}; ${tenths(MIN_TOTAL-ms/1000)} daha ekleyin.`;
  if(ms>MAX_TOTAL*1000){const tenth=Math.round(ms/100)%10;return `Video en fazla 4 dakika olabilir. Şu an ${fmt(ms/1000)}${tenth?','+tenth:''}; ${tenths(ms/1000-MAX_TOTAL)} kısaltın.`;}
  return '';
}
const hasSound=()=>audioFiles.size>0||state.scenes.some(s=>s.kind==='video'&&s.sound&&s.volume>0&&media.has(s.id));
const exportSettings=()=>({width:WIDTH,height:HEIGHT,fps:FPS,videoBitrate:VIDEO_BITRATE,audioBitrate:AUDIO_BITRATE});
function exportFormats(){
  const list=[];
  if(window.MaviExport&&window.Mp4Check&&MaviExport.available())list.push(['mp4','MP4 · H.264 (telefon uyumlu)']);
  if(window.MediaRecorder&&canvas.captureStream){const webm=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(webm)list.push([webm,'WebM · yalnızca bilgisayarda oynatmak için']);}
  return list;
}
function setFormats(formats){$('#exportFormat').innerHTML=formats.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');showExportNote();}
function showExportNote(){const v=$('#exportFormat').value;$('#exportNote').textContent=v==='mp4'?NOTE_MP4:v?NOTE_WEBM:'';}
let probeToken=0;
function showExport(){
  pause();const formats=exportFormats(),issue=durationIssue(),mp4=formats.some(f=>f[0]==='mp4');setFormats(formats);
  $('#exportProgress').value=0;$('#downloadAgain').hidden=true;$('#exportDevice').textContent='';delete $('#exportDialog').dataset.info;
  $('#exportDescription').textContent=`${state.scenes.length} sahne · ${fmt(total)} · Görüntü, yazı, efektler ve sesler tek dosyada.`;
  $('#exportStatus').textContent=issue||(!formats.length?'Bu tarayıcı video oluşturmayı desteklemiyor. Güncel Chrome veya Edge kullanın.':!mp4?NO_MP4:'İndirmeye hazır.');
  $('#startExport').disabled=!formats.length||!!issue;
  $('#exportDialog').showModal();
  if(mp4&&!issue)checkDevice(formats);
}
// Bu cihazın H.264 (ve ses varsa AAC-LC) üretebildiğini pencere açılırken doğrular.
async function checkDevice(formats){
  const token=++probeToken;$('#exportDevice').textContent='Bu cihazın kodlayıcıları denetleniyor…';
  const plan=await MaviExport.probe({...exportSettings(),audio:hasSound()}).catch(e=>({ok:false,reason:e.message||NO_MP4}));
  if(token!==probeToken||exporting||!$('#exportDialog').open)return;
  if(plan.ok){$('#exportDevice').textContent=`Bu cihazda üretilecek biçim: MP4 · ${plan.label}`;return;}
  const rest=formats.filter(f=>f[0]!=='mp4');setFormats(rest);$('#exportDevice').textContent='';$('#exportStatus').textContent=plan.reason;$('#startExport').disabled=!rest.length;
}
// MediaRecorder's streaming WebM may omit duration. Add it to Segment/Info so
// standalone players show the real duration instead of an unbounded stream.
async function fixWebmDuration(blob,milliseconds){
  const bytes=new Uint8Array(await blob.arrayBuffer());
  function element(at){let n=1;while(n<=8&&!(bytes[at]&(1<<(8-n))))n++;if(n>8)throw new Error('WebM başlığı okunamadı.');let id=0;for(let j=0;j<n;j++)id=id*256+bytes[at+j];const sizeAt=at+n;let sizeLen=1;while(sizeLen<=8&&!(bytes[sizeAt]&(1<<(8-sizeLen))))sizeLen++;if(sizeLen>8)throw new Error('WebM boyutu okunamadı.');let size=BigInt(bytes[sizeAt]&((1<<(8-sizeLen))-1));for(let j=1;j<sizeLen;j++)size=(size<<8n)|BigInt(bytes[sizeAt+j]);const unknown=size===(1n<<BigInt(7*sizeLen))-1n;const data=sizeAt+sizeLen;return {id,at,sizeAt,sizeLen,data,size:unknown?bytes.length-data:Number(size),unknown,end:unknown?bytes.length:data+Number(size)};}
  function encodeSize(value,len){let n=BigInt(value);if(n>=(1n<<BigInt(len*7))-1n)throw new Error('WebM süre alanı eklenemedi.');const out=new Uint8Array(len);for(let j=len-1;j>=0;j--){out[j]=Number(n&255n);n>>=8n;}out[0]|=1<<(8-len);return out;}
  let seg;for(let p=0;p<bytes.length;){const e=element(p);if(e.id===0x18538067){seg=e;break;}if(e.end<=p)break;p=e.end;}if(!seg)throw new Error('WebM bölümü bulunamadı.');
  let info;for(let p=seg.data;p<seg.end;){const e=element(p);if(e.id===0x1549a966){info=e;break;}if(e.end<=p)break;p=e.end;}if(!info)throw new Error('WebM bilgisi bulunamadı.');
  let scale=1000000,duration;for(let p=info.data;p<info.end;){const e=element(p);if(e.id===0x2ad7b1){scale=0;for(let j=e.data;j<e.end;j++)scale=scale*256+bytes[j];}if(e.id===0x4489)duration=e;p=e.end;}
  const value=milliseconds*1000000/scale;
  if(duration&&(duration.size===4||duration.size===8)){const view=new DataView(bytes.buffer);if(duration.size===4)view.setFloat32(duration.data,value);else view.setFloat64(duration.data,value);return new Blob([bytes],{type:blob.type});}
  const extra=new Uint8Array(11);extra.set([0x44,0x89,0x88]);new DataView(extra.buffer).setFloat64(3,value);
  const result=new Uint8Array(bytes.length+extra.length);result.set(bytes.subarray(0,info.end));result.set(extra,info.end);result.set(bytes.subarray(info.end),info.end+extra.length);result.set(encodeSize(info.size+extra.length,info.sizeLen),info.sizeAt);if(!seg.unknown)result.set(encodeSize(seg.size+extra.length,seg.sizeLen),seg.sizeAt);
  return new Blob([result],{type:blob.type});
}
async function prepareVideos(){
  for(const m of media.values())if(m.el instanceof HTMLVideoElement){const el=m.el;videoNode(el);el.pause();if(el.currentTime!==0)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{el.removeEventListener('seeked',done);reject(new Error('Video başlangıcı okunamadı.'));},8000);function done(){clearTimeout(timer);el.removeEventListener('seeked',done);resolve();}el.addEventListener('seeked',done);el.currentTime=0;});}
}
// O anda görünen klip sahnesini istenen kareye getirir; kare kare üretimde her çizimden önce beklenir.
async function seekVideos(t){
  const e=current(t);if(!e||e.sc.kind!=='video')return;
  const m=media.get(e.sc.id);if(!m||!(m.el instanceof HTMLVideoElement))return;
  const el=m.el,target=Math.min(Math.max(0,t-e.start),Math.max(0,el.duration-.035));
  if(!el.seeking&&Math.abs(el.currentTime-target)<.0005)return;
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{el.removeEventListener('seeked',done);reject(new Error(e.sc.name+': video karesi okunamadı.'));},8000);function done(){clearTimeout(timer);el.removeEventListener('seeked',done);resolve();}el.addEventListener('seeked',done);el.currentTime=target;});
}
// Klibin sesini çözer. Dosyada ses izi olmadığı kesinse boş döner ve bunu not eder.
async function clipAudio(m){
  if(m.audio!==undefined)return m.audio;
  try{
    const data=await m.file.arrayBuffer();
    try{const r=Mp4Check.inspect(data);if(r.tracks.length&&!r.audio.length){m.noAudioTrack=true;m.audio=null;return null;}}catch{}
    await ensureAudio();m.audio=await audioContext.decodeAudioData(data);
  }catch{m.audio=null;}
  return m.audio;
}
// Ses karışımına girecek parçalar. Başlangıç zamanı ile açılış/kapanış süreleri parametredir; arayüzü sonra eklenecek (P2-02).
async function audioTracks(){
  const tracks=[];
  for(const [w,a] of audioFiles)if(a.buffer)tracks.push({buffer:a.buffer,gain:state.vol[w],start:0,offset:0,loop:w==='amb'&&state.ambLoop,fadeIn:0,fadeOut:0});
  for(const e of TL){
    const s=e.sc,m=media.get(s.id);if(s.kind!=='video'||!s.sound||!s.volume||!m)continue;
    const buffer=await clipAudio(m);
    if(buffer)tracks.push({buffer,gain:s.volume/100,start:e.start,offset:0,duration:e.dur,loop:false,fadeIn:0,fadeOut:0});
    else if(!m.noAudioTrack&&!confirm(`${s.name}: klibin sesi okunamadı. Klip sessiz işlensin mi?`))throw new Error('İşlem iptal edildi.');
  }
  return tracks;
}
// Sesleri cihazda, gerçek zamandan bağımsız karıştırır (48 kHz stereo). Ses yoksa null döner.
async function mixAudio(seconds){
  const tracks=await audioTracks();if(!tracks.length)return null;
  const rate=48000,off=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate);
  for(const t of tracks){
    const end=Math.min(seconds,t.loop?Infinity:t.start+t.buffer.duration-t.offset,t.duration==null?Infinity:t.start+t.duration),length=end-t.start;
    if(length<=0)continue;
    const source=off.createBufferSource(),gain=off.createGain();source.buffer=t.buffer;source.loop=t.loop;gain.gain.value=t.gain;
    if(t.fadeIn>0){gain.gain.setValueAtTime(0,t.start);gain.gain.linearRampToValueAtTime(t.gain,t.start+Math.min(t.fadeIn,length));}
    if(t.fadeOut>0){gain.gain.setValueAtTime(t.gain,end-Math.min(t.fadeOut,length));gain.gain.linearRampToValueAtTime(0,end);}
    source.connect(gain);gain.connect(off.destination);source.start(t.start,t.loop?t.offset%t.buffer.duration:t.offset,length);
  }
  const buffer=await off.startRendering();let peak=0,reduced=0;
  for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c);for(let i=0;i<d.length;i++){const v=d[i]<0?-d[i]:d[i];if(v>peak)peak=v;}}
  // Toplam düzey sınırı aşarsa karışımın tamamı kısılır; kırpılma olmaz.
  if(peak>.98){const k=.98/peak;for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=k;}reduced=Math.max(1,Math.round((1-k)*100));}
  return {buffer,peak,reduced};
}
async function produceMp4(){
  const say=t=>{$('#exportStatus').textContent=t;},stopIfCancelled=()=>{if(exportAbort.signal.aborted)throw new Error('İşlem iptal edildi.');};
  for(const m of media.values())if(m.el instanceof HTMLVideoElement)m.el.pause();
  const frames=Math.round(total*FPS),seconds=frames/FPS,settings=exportSettings();
  const mix=await mixAudio(seconds);stopIfCancelled();
  say('Kodlayıcı hazırlanıyor…');
  const plan=await MaviExport.probe({...settings,audio:!!mix});if(!plan.ok)throw new Error(plan.reason);stopIfCancelled();
  const out=document.createElement('canvas');out.width=WIDTH;out.height=HEIGHT;const context=out.getContext('2d');
  try{
    const result=await MaviExport.render({...settings,canvas:out,frames,audio:mix?mix.buffer:null,signal:exportAbort.signal,
      prepare:seekVideos,draw:t=>{draw(context,Math.min(t,total-.001));},
      onProgress:(p,done)=>{time=Math.min(total,done/FPS);ctx.drawImage(out,0,0);$('#exportProgress').value=p*100;say(`%${Math.floor(p*100)} · ${fmt(time)} / ${fmt(total)} işleniyor`);}});
    say('Dosya denetleniyor…');
    // İndirmeden önce dosyanın gerçek yapısı okunur; hedefe uymayan dosya indirilmez.
    const report=Mp4Check.inspect(result.buffer),problems=Mp4Check.validate(report,{width:WIDTH,height:HEIGHT,fps:FPS,frames,seconds,audio:!!mix,level:Math.max(40,plan.video.level)});
    if(problems.length)throw new Error('Üretilen dosya denetimden geçmedi ve indirilmedi: '+problems.join(' '));
    return {blob:new Blob([result.buffer],{type:'video/mp4'}),extension:'.mp4',
      status:`Video hazır · ${Mp4Check.describe(report)}${mix&&mix.reduced?` · ses kırpılmasın diye %${mix.reduced} kısıldı`:''}`,
      info:{format:'mp4',label:plan.label,software:plan.video.software,frames,seconds,ms:result.ms,maxQueue:result.maxQueue,bytes:result.buffer.byteLength,audio:!!mix,peak:mix?mix.peak:null,reduced:mix?mix.reduced:0}};
  }finally{out.width=out.height=0;}
}
// Yedek yol: yalnızca WebM, gerçek zamanlı kayıt. Sekme görünür kalmalıdır.
async function produceWebm(mime){
  let recorder,stream,timer,finished;
  try{
    await ensureAudio();monitorGain.gain.value=0;await prepareVideos();
    if(exportCancelled)throw new Error('İşlem iptal edildi.');
    const out=document.createElement('canvas');out.width=WIDTH;out.height=HEIGHT;const context=out.getContext('2d');draw(context,0);
    stream=out.captureStream(FPS);if(hasSound())for(const track of audioDestination.stream.getAudioTracks())stream.addTrack(track.clone());
    const chunks=[];
    recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8000000,audioBitsPerSecond:192000});
    finished=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onerror=e=>reject(e.error||new Error('Video kodlayıcı durdu.'));recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}));});
    // Install the error handler before rendering so a codec failure also ends the loop.
    let recordingError;finished.catch(e=>{recordingError=e;});
    recorder.start(1000);const epoch=audioContext.currentTime+.05;scheduleSounds(0,total,epoch);
    await new Promise((resolve,reject)=>{
      timer=setInterval(()=>{
        try{
          if(recordingError)throw recordingError;
          if(exportCancelled)throw new Error('İşlem iptal edildi.');
          if(document.hidden)throw new Error('Sekme arka plana geçtiği için işlem durduruldu. Sekmeyi görünür tutarak yeniden deneyin.');
          if(audioContext.state!=='running')throw new Error('Ses işlemi durakladı. Yeniden deneyin.');
          time=Math.max(0,Math.min(total,audioContext.currentTime-epoch));syncVideos(time,true);draw(context,Math.min(time,total-.001));ctx.drawImage(out,0,0);$('#exportProgress').value=time/total*100;$('#exportStatus').textContent=`%${Math.floor(time/total*100)} · ${fmt(time)} / ${fmt(total)} işleniyor`;
          if(time>=total){clearInterval(timer);resolve();}
        }catch(e){clearInterval(timer);reject(e);}
      },1000/FPS);
    });
    stopSounds();recorder.stop();let blob=await finished;$('#exportStatus').textContent='Video dosyası tamamlanıyor…';blob=await fixWebmDuration(blob,total*1000);
    return {blob,extension:'.webm',status:`Video hazır · WebM · ${(blob.size/1048576).toFixed(1).replace('.',',')} MB · yalnızca bilgisayarda oynatmak için`,info:{format:'webm',bytes:blob.size}};
  }finally{clearInterval(timer);stopSounds();if(recorder&&recorder.state!=='inactive'){recorder.stop();if(finished)await finished.catch(()=>{});}stream?.getTracks().forEach(t=>t.stop());if(monitorGain)monitorGain.gain.value=1;}
}
async function exportVideo(){
  if(exporting||!total)return;
  const issue=durationIssue();if(issue){$('#exportStatus').textContent=issue;return;}
  const format=$('#exportFormat').value;if(!format)return;
  pause();exporting=true;exportCancelled=false;exportAbort=new AbortController();probeToken++;document.body.classList.add('exporting');
  $('#startExport').disabled=true;$('#exportFormat').disabled=true;$('#cancelExport').hidden=false;$('#closeExport').disabled=true;$('#downloadAgain').hidden=true;$('#exportProgress').value=0;$('#exportStatus').textContent='Medya hazırlanıyor…';delete $('#exportDialog').dataset.info;
  let wakeLock;const oldTime=time;
  try{
    try{wakeLock=await navigator.wakeLock?.request('screen');}catch{}
    await document.fonts.ready;
    const result=format==='mp4'?await produceMp4():await produceWebm(format);
    if(!result.blob.size)throw new Error('Boş video üretildi. Yeniden deneyin.');
    if(downloadURL)URL.revokeObjectURL(downloadURL);downloadURL=URL.createObjectURL(result.blob);
    const a=$('#downloadAgain');a.href=downloadURL;a.download=(state.name||'mavi-kadraj').replace(/[\\/:*?"<>|]/g,'-')+result.extension;a.hidden=false;a.click();
    $('#exportProgress').value=100;$('#exportStatus').textContent=result.status;$('#exportDialog').dataset.info=JSON.stringify(result.info);
  }catch(e){$('#exportStatus').textContent=e.message||'Dışa aktarım başarısız. Yeniden deneyin.';}
  finally{await wakeLock?.release().catch(()=>{});exportAbort=null;exporting=false;document.body.classList.remove('exporting');time=oldTime;syncVideos(time,false);render();$('#startExport').disabled=false;$('#exportFormat').disabled=false;$('#cancelExport').hidden=true;$('#closeExport').disabled=false;}
}
const safely=fn=>async(...args)=>{try{await fn(...args);}catch(e){toast(e.message||String(e));}};
$('#addScene').onclick=()=>{const open=$('#addMenu').hidden;$('#addMenu').hidden=!open;$('#addScene').setAttribute('aria-expanded',String(open));};
document.addEventListener('click',e=>{if(!e.target.closest('.add-wrap')){$('#addMenu').hidden=true;$('#addScene').setAttribute('aria-expanded','false');}});
$('#addMenu').onclick=e=>{const kind=e.target.closest('[data-add]')?.dataset.add;if(!kind)return;$('#addMenu').hidden=true;$('#addScene').setAttribute('aria-expanded','false');if(kind==='title'){const s={...defaults(),kind:'title',name:'Başlık kartı',text:'Başlığını yaz',textY:50,textPosition:'middle'};state.scenes.push(s);changed();refresh();selectScene(s.id);}else{$('#mediaPicker').accept=kind==='video'?'video/*':'image/*';$('#mediaPicker').click();}};
$('#mediaPicker').onchange=safely(async e=>{const f=e.target.files[0];e.target.value='';if(f)await addFile(f);});
$('#tabContent').onclick=e=>{if(e.target.closest('#replaceMedia')){$('#replacePicker').dataset.scene=selected;$('#replacePicker').click();}};
$('#replacePicker').onchange=safely(async e=>{const f=e.target.files[0],s=state.scenes.find(s=>s.id===e.target.dataset.scene);e.target.value='';if(f&&s){pause();await setMedia(s,f);changed();refresh();}});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderInspector();});
$('.tabs').onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=[...document.querySelectorAll('[data-tab]')],i=tabs.indexOf(e.target),next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;tabs[next].click();tabs[next].focus();};
$('#tabContent').oninput=e=>{
  const el=e.target,key=el.dataset.field,s=selectedScene();if(!key||!s)return;
  if(el.type==='number'&&(!el.value||!el.validity.valid||!Number.isFinite(+el.value)))return;
  pause();if(current()?.sc.id!==s.id)time=TL.find(e=>e.sc===s).start;
  s[key]=el.type==='checkbox'?el.checked:['range','number'].includes(el.type)?Number(el.value):el.value;
  if(key==='textPosition'&&s.textPosition!=='custom'){s.textX=50;s.textY={top:18,middle:50,bottom:82}[s.textPosition];}
  const out=$(`[data-output="${key}"]`);if(out)out.textContent=s[key]+(key==='zoom'?'×':key==='fontSize'?' px':key==='entryDur'?' sn':'%');
  if(key==='dur'){timeline();renderTimeline();}
  changed();syncVideos(time,false);render();if(key==='entry')renderInspector();
};
$('#tabContent').onchange=e=>{if(e.target.dataset.field==='dur'&&!e.target.validity.valid)e.target.value=selectedScene().dur;};
let suppressTouchClick=false;
$('#sceneTrack').onclick=e=>{if(suppressTouchClick){suppressTouchClick=false;return;}const b=e.target.closest('[data-id]');if(b)selectScene(b.dataset.id);};
let dragId;
$('#sceneTrack').ondragstart=e=>{const b=e.target.closest('[data-id]');if(b){dragId=b.dataset.id;e.dataTransfer.setData('text/plain',dragId);e.dataTransfer.effectAllowed='move';}};
$('#sceneTrack').ondragover=e=>{const b=e.target.closest('[data-id]');if(b){e.preventDefault();e.dataTransfer.dropEffect='move';b.classList.add('drag-over');}};
$('#sceneTrack').ondragleave=e=>e.target.closest('[data-id]')?.classList.remove('drag-over');
$('#sceneTrack').ondrop=e=>{e.preventDefault();const b=e.target.closest('[data-id]');if(b)dropScene(dragId||e.dataTransfer.getData('text/plain'),b.dataset.id);dragId=null;};
$('#sceneTrack').ondragend=()=>{dragId=null;document.querySelectorAll('.drag-over').forEach(b=>b.classList.remove('drag-over'));};
// Touch devices: hold briefly, then drag horizontally. Scrolling remains available.
let touchDrag;
$('#sceneTrack').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-id]');if(e.pointerType!=='touch'||!b)return;suppressTouchClick=false;b.setPointerCapture(e.pointerId);touchDrag={id:b.dataset.id,x:e.clientX,y:e.clientY,scroll:$('#timelineScroll').scrollLeft,active:false,scrolling:false,timer:setTimeout(()=>{if(touchDrag&&!touchDrag.scrolling){touchDrag.active=true;b.style.opacity='.5';}},350)};});
$('#sceneTrack').addEventListener('pointermove',e=>{if(!touchDrag)return;if(touchDrag.active){e.preventDefault();const box=$('#timelineScroll').getBoundingClientRect();if(e.clientX<box.left+30)$('#timelineScroll').scrollLeft-=10;if(e.clientX>box.right-30)$('#timelineScroll').scrollLeft+=10;}else if(touchDrag.scrolling||Math.abs(e.clientX-touchDrag.x)+Math.abs(e.clientY-touchDrag.y)>10){clearTimeout(touchDrag.timer);touchDrag.scrolling=true;$('#timelineScroll').scrollLeft=touchDrag.scroll+touchDrag.x-e.clientX;}},{passive:false});
function finishTouch(e){if(!touchDrag)return;clearTimeout(touchDrag.timer);suppressTouchClick=touchDrag.active||touchDrag.scrolling;if(touchDrag.active&&e.type==='pointerup'){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-id]');if(b)dropScene(touchDrag.id,b.dataset.id);}touchDrag=null;document.querySelectorAll('.scene-card').forEach(b=>b.style.opacity='');}
$('#sceneTrack').addEventListener('pointerup',finishTouch);$('#sceneTrack').addEventListener('pointercancel',finishTouch);
$('#moveLeft').onclick=()=>moveSelected(-1);$('#moveRight').onclick=()=>moveSelected(1);$('#duplicateScene').onclick=safely(duplicate);$('#deleteScene').onclick=removeSelected;
let textDrag;
canvas.onpointerdown=e=>{if(exporting)return;const s=selectedScene();if(!s||current()?.sc.id!==s.id||!captionBounds)return;const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*1080,y=(e.clientY-rect.top)/rect.height*1920,b=captionBounds;if(x<b.x-30||x>b.x+b.w+30||y<b.y-30||y>b.y+b.h+30)return;pause();textDrag={x,y,sx:s.textX,sy:s.textY};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';};
canvas.onpointermove=e=>{if(!textDrag)return;const s=selectedScene(),rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*1080,y=(e.clientY-rect.top)/rect.height*1920;s.textX=clamp(textDrag.sx+(x-textDrag.x)/10.8,0,100);s.textY=clamp(textDrag.sy+(y-textDrag.y)/19.2,0,100);s.textPosition='custom';changed();render();};
canvas.onpointerup=canvas.onpointercancel=()=>{if(textDrag){textDrag=null;canvas.style.cursor='';renderInspector();}};
// Değer pause()'dan önce okunur: pause() önizlemeyi yeniden çizerken çubuğu eski konuma geri yazar.
$('#scrubber').oninput=e=>{const wanted=+e.target.value;pause();time=wanted;selected=current()?.sc.id||null;renderTimeline();renderInspector();syncVideos(time,false);render();};
$('#playScene').onclick=safely(()=>play('scene'));$('#playAll').onclick=safely(()=>play('all'));$('#pause').onclick=pause;
document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;e.preventDefault();if(playing)pause();else safely(()=>play('all'))();});
$('#audioControls').onclick=safely(async e=>{const pick=e.target.closest('[data-audio]'),remove=e.target.closest('[data-remove-audio]');if(pick){$('#audioPicker').dataset.which=pick.dataset.audio;$('#audioPicker').click();}if(remove){pause();const w=remove.dataset.removeAudio;audioFiles.delete(w);state[w+'Name']='';changed();renderAudio();}});
$('#audioPicker').onchange=safely(async e=>{const f=e.target.files[0],w=e.target.dataset.which;e.target.value='';if(!f)return;const buffer=await decodeAudio(f);pause();audioFiles.set(w,{file:f,buffer});state[w+'Name']=f.name;changed();renderAudio();});
$('#audioControls').oninput=e=>{const w=e.target.dataset.volume;if(w){pause();state.vol[w]=+e.target.value/100;changed();}if(e.target.id==='ambLoop'){pause();state.ambLoop=e.target.checked;changed();}};
$('#projectName').oninput=e=>{state.name=e.target.value||'İsimsiz proje';changed();};
$('#saveProject').onclick=saveProject;$('#openProject').onclick=safely(showProjects);
$('#projectList').onclick=safely(async e=>{const b=e.target.closest('[data-project],[data-legacy]');if(!b||!allowLeave())return;await openRecord(b.dataset.legacy?await legacyRecord():await dbGet('p:'+b.dataset.project));});
$('#newProject').onclick=()=>{if(!allowLeave())return;pause();for(const m of media.values())disposeMedia(m);media.clear();audioFiles.clear();state=blank();selected=null;time=0;dirty=false;revision++;$('#projectName').value=state.name;$('#saveStatus').textContent='Yeni proje';refresh();};
$('#backupProject').onclick=safely(backup);$('#importProject').onclick=()=>{if(allowLeave())$('#projectPicker').click();};$('#projectPicker').onchange=safely(async e=>{const f=e.target.files[0];e.target.value='';if(f)await importFile(f);});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());
$('#exportVideo').onclick=showExport;$('#startExport').onclick=exportVideo;$('#closeExport').onclick=()=>$('#exportDialog').close();$('#exportFormat').onchange=showExportNote;$('#cancelExport').onclick=()=>{exportCancelled=true;exportAbort?.abort();$('#exportStatus').textContent='İptal ediliyor…';};$('#exportDialog').oncancel=e=>{if(exporting){e.preventDefault();exportCancelled=true;exportAbort?.abort();}};
window.addEventListener('beforeunload',e=>{if(dirty||exporting){e.preventDefault();e.returnValue='';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});
refresh();requestAnimationFrame(tick);
})();
