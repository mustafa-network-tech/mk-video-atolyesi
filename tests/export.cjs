// P0 dışa aktarma testleri (YAPILACAKLAR.md): süre kuralı, 10 saniyelik sesli ve sessiz çıktı (P0-T1, P0-T2),
// iptal, kodlayıcı hatası ve desteklenmeyen tarayıcı.
// Önce: npm start (ayrı terminal) ve python tests/fixtures.py
// Başka tarayıcı için: MAVI_BROWSER="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" node tests/export.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Mp4Check = require('../mp4check.js');

const dir = path.resolve(__dirname, '../test-results');
const base = 'http://127.0.0.1:4173';
const exe = process.env.MAVI_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tag = /edge/i.test(exe) ? 'edge' : 'chrome';
const report = { browser: tag, checks: [], measurements: {}, errors: [] };
const pass = name => { report.checks.push(name); console.log('PASS', name); };

const THUMB = [135, 240];
const thumbOf = `(source, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(source, 0, 0, w, h); return Array.from(x.getImageData(0, 0, w, h).data); }`;
function psnr(a, b) {
  let sum = 0, n = 0;
  for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) { const d = a[i + k] - b[i + k]; sum += d * d; n++; }
  return sum === 0 ? 99 : 10 * Math.log10(255 * 255 / (sum / n));
}

async function main() {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, acceptDownloads: true });
  // Gerçek tarayıcıda "Kaydet" penceresi açılır; testler indirme olayını bekler. Kaydet akışı tests/save.cjs'te sınanır.
  await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
  const requests = [], consoleLines = [];
  const watch = p => {
    p.on('pageerror', e => report.errors.push(e.message));
    p.on('dialog', d => d.accept());
    p.on('console', m => consoleLines.push(m.text()));
    p.on('request', r => requests.push(r.url()));
  };
  let page = await context.newPage(); watch(page);
  await page.goto(base); await page.waitForSelector('#emptyPreview');

  const addPhoto = async (n, seconds) => {
    const count = await page.locator('.scene-card').count();
    await page.locator('#addScene').click(); await page.locator('#addMenu [data-add="image"]').click();
    await page.locator('#mediaPicker').setInputFiles(path.join(dir, `photo${n}.jpg`));
    await page.waitForFunction(c => document.querySelectorAll('.scene-card').length === c + 1, count);
    await page.locator('[data-tab="visual"]').click(); await page.locator('[data-field="dur"]').fill(String(seconds));
  };
  const setDuration = async (card, seconds) => { await page.locator('.scene-card').nth(card).click(); await page.locator('[data-tab="visual"]').click(); await page.locator('[data-field="dur"]').fill(String(seconds)); };
  const openExport = async () => { await page.locator('#exportVideo').click(); await page.waitForFunction(() => document.querySelector('#exportDialog').open); };
  const closeExport = async () => { await page.locator('#closeExport').click(); };
  const exportTo = async name => {
    const started = Date.now(), wait = page.waitForEvent('download', { timeout: 600000 });
    await page.locator('#startExport').click();
    const download = await wait, file = path.join(dir, name + path.extname(download.suggestedFilename()));
    await download.saveAs(file);
    await page.waitForFunction(() => !document.body.classList.contains('exporting'));
    return { file, suggested: download.suggestedFilename(), wallMs: Date.now() - started,
      status: await page.locator('#exportStatus').textContent(),
      info: JSON.parse(await page.locator('#exportDialog').evaluate(d => d.dataset.info)) };
  };

  // ---------- P0-10: süre kuralı ----------
  await addPhoto(1, 2);
  await openExport();
  assert.match(await page.locator('#exportStatus').textContent(), /en az 10 saniye olmalı\. Şu an 2 saniye; 8 saniye daha ekleyin/);
  assert.equal(await page.locator('#startExport').isDisabled(), true); await closeExport();
  await setDuration(0, 9.9); await openExport();
  assert.match(await page.locator('#exportStatus').textContent(), /Şu an 9,9 saniye; 0,1 saniye daha ekleyin/);
  assert.equal(await page.locator('#startExport').isDisabled(), true); await closeExport();
  await setDuration(0, 10); await openExport();
  assert.equal(await page.locator('#startExport').isDisabled(), false); await closeExport();
  await setDuration(0, 600); await openExport();
  assert.equal(await page.locator('#startExport').isDisabled(), false); await closeExport();
  await addPhoto(2, 0.1);
  assert.equal(await page.locator('#totalTime').textContent(), '10:00,1 / 10:00');
  await openExport();
  assert.match(await page.locator('#exportStatus').textContent(), /en fazla 10 dakika olabilir\. Şu an 10:00,1; 0,1 saniye kısaltın/);
  assert.equal(await page.locator('#startExport').isDisabled(), true); await closeExport();
  await setDuration(1, 12); await openExport();
  assert.match(await page.locator('#exportStatus').textContent(), /Şu an 10:12; 12 saniye kısaltın/); await closeExport();
  assert.match(await page.locator('.timeline-footer').textContent(), /10 sn – 10 dk/);
  pass('P0-10 · 9,9 ve 600,1 saniye açıklayıcı mesajla engellenir; 10,0 ve 600,0 kabul edilir; tek sahne 0,1 saniye olabilir');

  // ---------- Proje A: 10 saniye, dört fotoğraf ----------
  await page.locator('#newProject').click();
  const plan = [[1, 2, 'in', 'fade', 'top'], [2, 3, 'left', 'none', 'middle'], [3, 2.5, 'right', 'none', 'bottom'], [4, 2.5, 'up', 'none', 'top']];
  for (const [n, seconds, motion, entry, position] of plan) {
    await addPhoto(n, seconds);
    await page.locator('[data-tab="visual"]').click(); await page.locator('[data-field="motion"]').selectOption(motion); await page.locator('[data-field="entry"]').selectOption(entry);
    await page.locator('[data-tab="text"]').click(); await page.locator('.subtab[data-sub="text"]').click(); await page.locator('[data-addtext="video"]').click(); await page.locator('[data-field="text"]').fill(`Sahne ${n} · Çığ, şüphe, ışık`); await page.locator('[data-field="textPosition"]').selectOption(position); await page.locator('.subtab[data-sub="time"]').click(); await page.locator('[data-field="textDur"]').fill(String(seconds));
  }
  assert.equal(await page.locator('#totalTime').textContent(), '00:10 / 10:00');
  await page.locator('#projectName').fill('On Saniye · Test');

  // ---------- P0-03: cihaz yetenek denetimi ----------
  await openExport();
  await page.waitForFunction(() => /üretilecek biçim/.test(document.querySelector('#exportDevice').textContent), null, { timeout: 15000 });
  const device = await page.locator('#exportDevice').textContent();
  assert.match(device, /MP4 · H\.264 (Main|Constrained Baseline) 4\.0$/);
  const probe = await page.evaluate(async () => { const p = await MaviExport.probe({ width: 1080, height: 1920, fps: 30, videoBitrate: 6000000, audioBitrate: 160000, audio: true }); return { ok: p.ok, label: p.label, ms: p.ms, software: p.video && p.video.software }; });
  assert.equal(probe.ok, true); assert.match(probe.label, /\+ AAC-LC$/); assert(probe.ms < 2000, 'denetim süresi ' + probe.ms + ' ms');
  assert.equal(/42001f/i.test(fs.readFileSync(path.resolve(__dirname, '../editor.js'), 'utf8') + fs.readFileSync(path.resolve(__dirname, '../exporter.js'), 'utf8')), false);
  report.measurements.probe = { device, ...probe };
  pass(`P0-03 · Cihaz denetimi: ${probe.label}, ${probe.ms} ms, ${probe.software ? 'yazılım' : 'donanım'} kodlayıcı`);
  const formats = await page.locator('#exportFormat option').evaluateAll(o => o.map(x => [x.value, x.textContent]));
  assert.equal(formats[0][0], 'mp4'); assert(formats.every(f => f[0] !== 'video/mp4' && !/^video\/mp4/.test(f[0])));
  assert(formats.slice(1).every(f => /^video\/webm/.test(f[0]) && /yalnızca bilgisayarda/.test(f[1])));
  pass('P0-09 · Genel video/mp4 ve gerçek zamanlı MP4 seçenekleri yok; WebM açık etiketle ayrı seçenek');

  // ---------- Ortak denetimler ----------
  async function structure(file, { frames, audio }) {
    const r = Mp4Check.inspect(fs.readFileSync(file));
    const problems = Mp4Check.validate(r, { width: 1080, height: 1920, fps: 30, frames, seconds: frames / 30, audio });
    assert.deepEqual(problems, []);
    assert.deepEqual(r.order.map(o => o.type + '×' + o.count), ['ftyp×1', 'moov×1', 'mdat×1']);
    assert.equal(r.endsOnBoxBoundary, true); assert.equal(r.fragmented, false);
    const v = r.video[0];
    assert.equal(v.codec, 'avc1'); assert(['Main', 'Constrained Baseline'].includes(v.avc.profileName)); assert.equal(v.avc.level, 40);
    assert.equal(v.samples, frames); assert.equal(v.constantRate, true); assert.equal(v.firstIsKey, true); assert(v.maxKeyframeInterval <= 60);
    assert.equal(v.sliceTypes.B, 0); assert.equal(v.idrMismatch, 0); assert.equal(v.compositionOffsets, false);
    assert(v.color, 'renk bilgisi (colr) yok');
    assert(Math.abs(r.movie.seconds - frames / 30) <= 0.05);
    if (audio) { const a = r.audio[0]; assert.equal(r.audio.length, 1); assert.equal(a.aac.audioObjectType, 2); assert.equal(a.aac.sampleRate, 48000); assert.equal(a.aac.channels, 2); assert(Math.abs(a.seconds - v.seconds) <= 0.05); }
    else assert.equal(r.audio.length, 0);
    return r;
  }
  const scrub = async t => page.evaluate(([t, fn, w, h]) => { const s = document.querySelector('#scrubber'); s.value = t; s.dispatchEvent(new Event('input', { bubbles: true })); return (0, eval)(fn)(document.querySelector('#preview'), w, h); }, [t, thumbOf, ...THUMB]);
  async function playback(file, { seconds, matchAt, marks }) {
    const player = await context.newPage(); watch(player);
    await player.goto(base + '/tests/player.html?file=/test-results/' + path.basename(file));
    await player.waitForFunction(() => Number.isFinite(document.querySelector('video').duration) && document.querySelector('video').readyState >= 2);
    const meta = await player.locator('video').evaluate(v => ({ width: v.videoWidth, height: v.videoHeight, duration: v.duration }));
    assert.equal(meta.width, 1080); assert.equal(meta.height, 1920); assert(Math.abs(meta.duration - seconds) <= 0.05, 'oynatıcı süresi ' + meta.duration);
    const seek = (t, grab) => player.evaluate(async ([t, fn, w, h, grab]) => {
      const v = document.querySelector('video'), started = performance.now();
      const frame = new Promise(resolve => { let done = false; const finish = time => { if (!done) { done = true; resolve(time); } }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback((now, m) => finish(m.mediaTime)); setTimeout(() => finish(null), 900); });
      await new Promise(resolve => { v.addEventListener('seeked', resolve, { once: true }); v.currentTime = t; });
      const seekMs = performance.now() - started, mediaTime = await frame;
      return { seekMs, mediaTime, currentTime: v.currentTime, thumb: grab ? (0, eval)(fn)(v, w, h) : null };
    }, [t, thumbOf, ...THUMB, grab]);
    // Önizleme eşliği: çözülen kare, editörün aynı andaki önizleme karesiyle eşleşir.
    const matches = [];
    for (const t of matchAt) { const shown = await seek(t + 1 / 60, true), expected = await scrub(t); matches.push(+psnr(shown.thumb, expected).toFixed(1)); }
    assert(matches.every(v => v >= 30), 'önizleme eşliği (dB): ' + matches);
    // Donma: ilk iki saniyede art arda çözülen kareler birbirinden farklı.
    const crops = await player.evaluate(async () => {
      // A dark 320×320 crop can legitimately stay identical during the first
      // fade step. Compare the entire composition, not an unchanged patch.
      const v = document.querySelector('video'), c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d', { willReadFrequently: true }), sums = [];
      let previous = null;
      for (let i = 0; i <= 60; i++) {
        await new Promise(resolve => { v.addEventListener('seeked', resolve, { once: true }); v.currentTime = (i + .5) / 30; });
        x.drawImage(v, 0, 0, 540, 960); const d = x.getImageData(0, 0, 540, 960).data;
        if (previous) { let diff = 0; for (let k = 0; k < d.length; k += 4) diff += Math.abs(d[k] - previous[k]) + Math.abs(d[k + 1] - previous[k + 1]) + Math.abs(d[k + 2] - previous[k + 2]); sums.push(diff); }
        previous = d;
      }
      return sums;
    });
    const frozen = crops.filter(v => v === 0).length;
    assert.equal(frozen, 0, `ilk iki saniyede ${frozen} kare bir öncekiyle aynı`);
    // İleri/geri sarma: 20 konum; her atlama 1 sn içinde biter ve o ana ait kare gösterilir.
    let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const targets = Array.from({ length: 19 }, () => +(0.05 + random() * (seconds - 0.1)).toFixed(3)); targets.push(seconds - 0.4);
    let slowest = 0, timed = 0;
    for (const t of targets) {
      const r = await seek(t, false); slowest = Math.max(slowest, r.seekMs);
      assert(r.seekMs < 1000, `sarma ${t} sn: ${Math.round(r.seekMs)} ms`);
      assert(Math.abs(r.currentTime - t) < 0.02);
      // HTML video may present the nearest frame rather than floor(t * fps).
      // Check the actual requested time with a one-frame bound.
      if (r.mediaTime != null) { timed++; assert(Math.abs(r.mediaTime - t) <= 1/30 + .002, `sarma ${t} sn: gösterilen kare ${r.mediaTime}`); }
    }
    // Ses işaretleri
    let audio = null;
    if (marks) {
      audio = await player.evaluate(async () => {
        const ac = new AudioContext(), b = await ac.decodeAudioData(await (await fetch(document.querySelector('video').src)).arrayBuffer());
        const data = b.getChannelData(0), rate = b.sampleRate, step = Math.round(rate * .002), peaks = []; let peak = 0;
        for (let i = 0; i < data.length; i += step) { let max = 0; for (let j = i; j < Math.min(data.length, i + step); j++) max = Math.max(max, Math.abs(data[j])); peak = Math.max(peak, max); if (max > .25 && (peaks.length === 0 || i / rate - peaks.at(-1) > .5)) peaks.push(+(i / rate).toFixed(3)); }
        await ac.close(); return { duration: b.duration, channels: b.numberOfChannels, peaks, peak };
      });
      assert.equal(audio.peaks.length, marks.length, 'işaretler: ' + audio.peaks);
      marks.forEach((m, i) => assert(Math.abs(audio.peaks[i] - m) <= 0.08, `işaret ${m} sn yerine ${audio.peaks[i]} sn`));
      assert(audio.peak < 0.999, 'ses kırpılmış');
    }
    await player.close();
    return { meta, matches, slowestSeekMs: Math.round(slowest), seeksWithFrameTime: timed, audio };
  }

  // ---------- P0-T2: 10 saniye, sessiz ----------
  const exportStart = requests.length;
  const silent = await exportTo(`t2-10s-sessiz-${tag}`);
  assert.equal(silent.suggested, 'On Saniye · Test.mp4');
  assert.match(silent.status, /^Video hazır · MP4 · H\.264 (Main|Constrained Baseline) 4\.0 · 1080 × 1920 · 30 kare\/sn · ses yok · [\d,]+ MB$/);
  const silentReport = await structure(silent.file, { frames: 300, audio: false });
  assert(fs.statSync(silent.file).size <= 6.0e6 * 10 / 8 * 1.10, 'dosya boyutu ' + fs.statSync(silent.file).size);
  assert(silent.info.maxQueue <= 8); assert.equal(silent.info.frames, 300);
  const silentPlay = await playback(silent.file, { seconds: 10, matchAt: [1, 5, 9.9] });
  report.measurements.t2 = { file: path.basename(silent.file), bytes: fs.statSync(silent.file).size, exportMs: silent.info.ms, wallMs: silent.wallMs, maxQueue: silent.info.maxQueue, status: silent.status, color: silentReport.video[0].color, ...silentPlay };
  pass(`P0-T2 · 10 sn sessiz: 300 eşit kare, klasik MP4, ses izi yok, önizleme eşliği ${silentPlay.matches} dB, ${silent.info.ms} ms`);

  // Aynı proje ikinci kez: kare sayısı ve süre aynı (P0-04).
  const again = await exportTo(`t2-10s-sessiz-tekrar-${tag}`), againReport = Mp4Check.inspect(fs.readFileSync(again.file));
  assert.equal(againReport.video[0].samples, silentReport.video[0].samples); assert.equal(againReport.video[0].seconds, silentReport.video[0].seconds);
  fs.unlinkSync(again.file);
  pass('P0-04 · Aynı proje iki kez dışa aktarıldığında kare sayısı ve süre aynı');

  // ---------- P0-T1: 10 saniye, sesli ----------
  await closeExport();
  await page.locator('[data-tool="audio"]').click(); await page.locator('[data-audio="nar"]').click(); await page.locator('#audioPicker').setInputFiles(path.join(dir, 'sync-10s.wav'));
  await page.waitForFunction(() => [...document.querySelectorAll('.filename')].some(e => e.textContent === 'sync-10s.wav'));
  await page.locator('[data-audio="amb"]').click(); await page.locator('#audioPicker').setInputFiles(path.join(dir, 'music-loop.wav'));
  await page.waitForFunction(() => [...document.querySelectorAll('.filename')].some(e => e.textContent === 'music-loop.wav'));
  await openExport();
  await page.waitForFunction(() => /AAC-LC/.test(document.querySelector('#exportDevice').textContent), null, { timeout: 15000 });
  const voiced = await exportTo(`t1-10s-sesli-${tag}`);
  assert.match(voiced.status, /^Video hazır · MP4 · H\.264 (Main|Constrained Baseline) 4\.0 \+ AAC-LC · 1080 × 1920 · 30 kare\/sn · [\d,]+ MB$/);
  await structure(voiced.file, { frames: 300, audio: true });
  assert(fs.statSync(voiced.file).size <= 6.16e6 * 10 / 8 * 1.10);
  const voicedPlay = await playback(voiced.file, { seconds: 10, matchAt: [1, 5, 9.9], marks: [.1, 5.0, 9.5] });
  report.measurements.t1 = { file: path.basename(voiced.file), bytes: fs.statSync(voiced.file).size, exportMs: voiced.info.ms, wallMs: voiced.wallMs, maxQueue: voiced.info.maxQueue, mixPeak: voiced.info.peak, status: voiced.status, ...voicedPlay };
  pass(`P0-T1 · 10 sn sesli: 300 eşit kare, AAC-LC 48 kHz stereo, işaretler ${voicedPlay.audio.peaks} sn, ${voiced.info.ms} ms`);

  // ---------- Ağ ve kaynaklar ----------
  const during = requests.slice(exportStart).filter(u => !u.startsWith('blob:') && !u.includes('/tests/player.html') && !u.includes('/test-results/'));
  assert.deepEqual(during, [], 'dışa aktarma sırasında ağ isteği: ' + during);
  assert(requests.every(u => u.startsWith(base) || u.startsWith('blob:') || u.startsWith('data:')), 'yabancı adres: ' + requests.filter(u => !u.startsWith(base) && !u.startsWith('blob:')));
  pass('P0-02 · Sayfa yüklenirken ve dışa aktarmada yerel sunucu dışında ağ isteği yok');
  assert.equal(consoleLines.filter(l => /garbage collected without being closed/i.test(l)).length, 0);
  pass('P0-05 · Kodlayıcı kuyruğu sınırı aşmadı (en çok ' + Math.max(silent.info.maxQueue, voiced.info.maxQueue) + ' kare); kapatılmamış kare uyarısı yok');

  // ---------- P0-09: iptal ----------
  let downloads = 0; const count = () => downloads++; page.on('download', count);
  await page.locator('#startExport').click(); await page.waitForFunction(() => /işleniyor/.test(document.querySelector('#exportStatus').textContent));
  const cancelAt = Date.now(); await page.locator('#cancelExport').click();
  await page.waitForFunction(() => !document.body.classList.contains('exporting')); const cancelMs = Date.now() - cancelAt;
  assert(cancelMs < 1000, 'iptal ' + cancelMs + ' ms'); assert.match(await page.locator('#exportStatus').textContent(), /iptal/);
  assert.equal(await page.locator('#downloadAgain').isVisible(), false); await page.waitForTimeout(300); assert.equal(downloads, 0);
  page.off('download', count);
  const afterCancel = await exportTo(`iptal-sonrasi-${tag}`); await structure(afterCancel.file, { frames: 300, audio: true }); fs.unlinkSync(afterCancel.file);
  report.measurements.cancelMs = cancelMs;
  pass(`P0-09 · İptal ${cancelMs} ms içinde durdu, indirme olmadı, hemen ardından yeniden dışa aktarıldı`);

  // ---------- P0-09: kodlayıcı hatası (yapay) ----------
  await page.evaluate(() => { const original = VideoEncoder.prototype.encode; let n = 0; VideoEncoder.prototype.encode = function (...args) { if (window.__failEncode && ++n > 40) throw new Error('Yapay kodlayıcı hatası'); return original.apply(this, args); }; window.__failEncode = true; });
  downloads = 0; page.on('download', count);
  await page.locator('#startExport').click(); await page.waitForFunction(() => /Yapay kodlayıcı hatası/.test(document.querySelector('#exportStatus').textContent));
  await page.waitForFunction(() => !document.body.classList.contains('exporting')); await page.waitForTimeout(300);
  assert.equal(downloads, 0); assert.equal(await page.locator('#downloadAgain').isVisible(), false); page.off('download', count);
  await page.evaluate(() => { window.__failEncode = false; });
  pass('P0-09 · Kodlayıcı hatası açık mesajla bitti; indirme olmadı');
  await closeExport();

  // ---------- P0-09: desteklenmeyen tarayıcı ----------
  const bare = await context.newPage(); watch(bare);
  await bare.addInitScript(() => { delete window.VideoEncoder; Object.defineProperty(window, 'VideoEncoder', { value: undefined, configurable: true }); });
  await bare.goto(base); await bare.waitForSelector('#emptyPreview');
  await bare.waitForFunction(()=>document.body.dataset.ready==='true');await bare.locator('#newProject').click();
  await bare.locator('#addScene').click(); await bare.locator('#addMenu [data-add="title"]').click();
  await bare.locator('[data-tab="visual"]').click(); await bare.locator('[data-field="dur"]').fill('10');
  await bare.locator('#exportVideo').click();
  assert.match(await bare.locator('#exportStatus').textContent(), /Bu tarayıcı telefon uyumlu MP4 üretemiyor\. Güncel Chrome veya Edge kullanın\./);
  const bareFormats = await bare.locator('#exportFormat option').evaluateAll(o => o.map(x => [x.value, x.textContent]));
  assert(bareFormats.length >= 1 && bareFormats.every(f => /^video\/webm/.test(f[0]) && /yalnızca bilgisayarda/.test(f[1])));
  assert.match(await bare.locator('#exportNote').textContent(), /gerçek zamanlı/);
  const webmWait = bare.waitForEvent('download', { timeout: 60000 }); await bare.locator('#startExport').click(); const webm = await webmWait;
  assert.match(webm.suggestedFilename(), /\.webm$/); const webmFile = path.join(dir, `yedek-${tag}.webm`); await webm.saveAs(webmFile);
  await bare.waitForFunction(() => !document.body.classList.contains('exporting'));
  assert.equal(Mp4Check.inspect(fs.readFileSync(webmFile)).isMp4, false); assert.match(await bare.locator('#exportStatus').textContent(), /WebM · .* yalnızca bilgisayarda/);
  await bare.close();
  pass('P0-09 · Kodlayıcı yokken açık mesaj çıkar; WebM etiketli yedek .webm adıyla iner');

  assert.deepEqual(report.errors, []);
  fs.writeFileSync(path.join(dir, `export-report-${tag}.json`), JSON.stringify(report, null, 2));
  await browser.close();
  console.log('TÜM DIŞA AKTARMA DENETİMLERİ GEÇTİ (' + tag + ')');
}
main().catch(e => { report.failure = e.stack; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `export-report-${tag}.json`), JSON.stringify(report, null, 2)); console.error(e); process.exit(1); });
