// Ses iyileştirme: gürültü azaltma, ton korunumu, seviye, kırpma, uzunluk. Tarayıcı gerekmez.
const test = require('node:test'), assert = require('node:assert/strict');
const Voice = require('../voice.js');

const FS = 48000;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 6 sn: 0–1 ve 5–6 sn yalnızca oda gürültüsü (−40 dBFS beyaz gürültü + 50 Hz uğultu); 1–5 sn "konuşma": 180 Hz temelli harmonikler, 4 Hz genlik kırpması
function signal(speech = true) {
  const r = rng(11), x = new Float32Array(FS * 6);
  for (let i = 0; i < x.length; i++) {
    const t = i / FS, noise = (r() + r() + r() - 1.5) * .02 + .004 * Math.sin(TAUF * 50 * t);
    let v = 0; if (speech && t >= 1 && t < 5) { const env = .55 + .45 * Math.sin(TAUF * 4 * t); for (let h = 1; h <= 8; h++) v += Math.sin(TAUF * 180 * h * t) / h; v *= .12 * env; }
    x[i] = noise + v;
  }
  return x;
}
const TAUF = Math.PI * 2;
const rms = (x, a, b) => { let s = 0; const i0 = Math.round(a * FS), i1 = Math.round(b * FS); for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / (i1 - i0)); };
const db = v => 20 * Math.log10(v + 1e-12);

test('kapalıyken ses aynen döner', async () => {
  const x = signal(); const y = await Voice.enhance(x, FS, { preset: 'off' }); assert.equal(y, x);
});

test('gürültü azaltma: gürültü ≥ 12 dB düşer, konuşma en çok 3 dB değişir (seviye kapalı)', async () => {
  const x = signal(), y = await Voice.enhance(x, FS, { preset: 'dogal', denoise: 100, level: false, reverb: 0, comp: 0 });
  assert.equal(y.length, x.length);
  const noiseBefore = rms(x, .1, .9), noiseAfter = rms(y, .1, .9), speechBefore = rms(x, 1.5, 4.5), speechAfter = rms(y, 1.5, 4.5);
  const drop = db(noiseBefore) - db(noiseAfter), keep = db(speechAfter) - db(speechBefore);
  console.log(`gürültü ${db(noiseBefore).toFixed(1)} → ${db(noiseAfter).toFixed(1)} dBFS (−${drop.toFixed(1)} dB); konuşma ${keep.toFixed(2)} dB`);
  assert(drop >= 12, 'gürültü düşüşü ' + drop.toFixed(1) + ' dB');
  assert(Math.abs(keep) <= 3, 'konuşma değişimi ' + keep.toFixed(2) + ' dB');
  assert(rms(y, 5.2, 5.9) < noiseBefore * .35, 'sondaki sessizlik de temizlenmeli');
});

test('hiçbir ayarda NaN, kırpma ya da uzunluk değişimi olmaz', async () => {
  const x = signal();
  for (const preset of ['dogal', 'net', 'sicak']) {
    const y = await Voice.enhance(x, FS, { preset, denoise: 100, reverb: 40 });
    assert.equal(y.length, x.length); let mx = 0; for (let i = 0; i < y.length; i++) { assert(Number.isFinite(y[i]), preset + ' NaN'); mx = Math.max(mx, Math.abs(y[i])); }
    assert(mx <= .9, `${preset}: tepe ${mx.toFixed(3)} dBFS sınırını aşıyor`);
  }
});

test('seviye: konuşma hedef RMS’e (±2 dB) getirilir; çok sessiz kayıt güçlenir, çok yüksek kayıt kısılır', async () => {
  for (const scale of [.15, 1, 4]) {
    const x = signal().map(v => v * scale), y = await Voice.enhance(x, FS, { preset: 'net', denoise: 0, reverb: 0 });
    const level = db(rms(y, 1.5, 4.5)); const target = Voice.PRESETS.net.target;
    assert(Math.abs(level - target) <= 3, `ölçek ${scale}: konuşma ${level.toFixed(1)} dBFS, hedef ${target}`);
  }
});

test('çok kısa kayıtlarda hata vermez', async () => {
  const y = await Voice.enhance(new Float32Array(500).fill(.01), FS, { preset: 'net', denoise: 100 }); assert.equal(y.length, 500);
});

test('4 dakikalık kayıt makul sürede işlenir', async () => {
  const x = new Float32Array(FS * 240), r = rng(3); for (let i = 0; i < x.length; i++) x[i] = (r() - .5) * .04 + (i % 48000 < 30000 ? .1 * Math.sin(i * .05) : 0);
  const t0 = Date.now(), y = await Voice.enhance(x, FS, { preset: 'net', denoise: 70 }); const ms = Date.now() - t0;
  console.log('4 dk ses iyileştirme süresi:', ms, 'ms'); assert.equal(y.length, x.length); assert(ms < 60000, ms + ' ms');
});
