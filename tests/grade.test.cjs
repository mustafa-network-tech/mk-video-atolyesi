// Q-01: renk hattının ölçülebilir kabul koşulları (tarayıcı gerekmez).
const test = require('node:test'), assert = require('node:assert/strict');
const Grade = require('../grade.js');

function image(w, h, fn) { const data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = fn(x, y), o = (y * w + x) * 4; data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 255; } return { data, width: w, height: h }; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const luma = (d, i) => .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];
const stdev = (img, from = 0) => { const v = []; for (let i = from; i < img.data.length; i += 4) v.push(luma(img.data, i)); const m = v.reduce((a, b) => a + b, 0) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length); };
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return { h: Grade.hueOf(r, g, b), s: mx ? (mx - mn) / mx : 0 }; };
const dh = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

test('nötr ayarda ve yoğunluk 0\'da çıktı girdiyle aynıdır', () => {
  const src = image(32, 32, (x, y) => [x * 7, y * 7, (x + y) * 3]);
  const neutral = { data: new Uint8ClampedArray(src.data), width: 32, height: 32 };
  Grade.apply(neutral, Grade.params('none', 1, {})); assert.deepEqual(neutral.data, src.data);
  for (const look of Object.keys(Grade.LOOKS)) {
    const copy = { data: new Uint8ClampedArray(src.data), width: 32, height: 32 };
    Grade.apply(copy, Grade.params(look, 0, {})); assert.deepEqual(copy.data, src.data, look);
  }
});

test('ten tonu: sinematik görünümler ve doğal canlılık tonu en çok 4° (bilerek ısıtan Sıcak Sonbahar 6°) kaydırır, doygunluğu en çok %15 artırır', () => {
  const skins = [[224, 172, 140], [198, 134, 102], [141, 85, 60], [245, 205, 180], [175, 120, 90], [96, 60, 45]];
  for (const [look, adj] of [['canli-sinema', {}], ['none', { vib: 1 }], ['canli-sinema', { vib: .5 }], ['dogal-sinema', {}], ['sicak-sonbahar', {}]]) {
    const img = image(skins.length, 1, x => skins[x]), before = skins.map(s => hsv(...s));
    Grade.apply(img, Grade.params(look, 1, adj));
    skins.forEach((_, i) => {
      const a = hsv(img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]);
      assert(dh(a.h, before[i].h) <= (look === 'sicak-sonbahar' ? 6 : 4), `${look} ${JSON.stringify(adj)} ten ${i}: ton ${before[i].h.toFixed(1)}° → ${a.h.toFixed(1)}°`);
      assert(a.s - before[i].s <= before[i].s * .15 + 1e-6 || a.s <= before[i].s * 1.15, `${look} ${JSON.stringify(adj)} ten ${i}: doygunluk ${before[i].s.toFixed(3)} → ${a.s.toFixed(3)}`);
    });
  }
});

test('keskinlik: basamak kenarında beyaz hale oluşmaz (taşma kenar farkının %10\'unu geçmez)', () => {
  for (const [lo, hi] of [[60, 200], [30, 150], [90, 230]]) {
    const img = image(64, 16, x => (x < 32 ? [lo, lo, lo] : [hi, hi, hi]));
    Grade.sharpen(img, 1);
    let max = 0, min = 255; for (let i = 0; i < img.data.length; i += 4) { max = Math.max(max, img.data[i]); min = Math.min(min, img.data[i]); }
    assert(max - hi <= (hi - lo) * .1, `üst taşma ${max - hi} > ${(hi - lo) * .1} (${lo}→${hi})`);
    assert(lo - min <= (hi - lo) * .1, `alt taşma ${lo - min} (${lo}→${hi})`);
  }
});

test('yeşil yaprak dokusunda ayrıntı korunur (Canlı Sinema)', () => {
  const r = rng(7), img = image(96, 96, (x, y) => { const t = (Math.sin(x * .9) * Math.cos(y * .7) + r() * .8 - .4) * 28; return [60 + t * .4, 150 + t, 55 + t * .3]; });
  const before = stdev(img); Grade.apply(img, Grade.params('canli-sinema', 1, {}));
  const after = stdev(img); assert(after >= before * .85, `yaprak ayrıntısı ${before.toFixed(1)} → ${after.toFixed(1)}`);
  let clipped = 0; for (let i = 1; i < img.data.length; i += 4) if (img.data[i] >= 254) clipped++;
  assert(clipped / (96 * 96) < .02, 'yeşil kanal kırpıldı: ' + clipped);
});

test('parlak bölgede doku korunur ve beyaza kırpılmaz (sinematik görünümler)', () => {
  const r = rng(11);
  for (const look of ['dogal-sinema', 'canli-sinema', 'sicak-sonbahar', 'soguk-sisli']) {
    const img = image(96, 96, () => { const v = 205 + r() * 45; return [v, v - 6, v - 14]; }), before = stdev(img);
    Grade.apply(img, Grade.params(look, 1, {}));
    const after = stdev(img); assert(after >= before * .6, `${look}: parlak doku ${before.toFixed(1)} → ${after.toFixed(1)}`);
    let white = 0; for (let i = 0; i < img.data.length; i += 4) if (img.data[i] >= 253 && img.data[i + 1] >= 253) white++;
    assert(white / (96 * 96) < .02, `${look}: beyaza kırpılan piksel ${white}`);
  }
});

test('gölgeler kontrollü: siyah görünüm ezilmez, sisli görünümde kalkar', () => {
  const img = image(256, 1, x => [x, x, x]);
  const a = { data: new Uint8ClampedArray(img.data), width: 256, height: 1 }; Grade.apply(a, Grade.params('dogal-sinema', 1, {}));
  const b = { data: new Uint8ClampedArray(img.data), width: 256, height: 1 }; Grade.apply(b, Grade.params('soguk-sisli', 1, {}));
  for (let x = 1; x < 256; x++) assert(a.data[x * 4] >= a.data[(x - 1) * 4], 'ton eğrisi tek yönlü olmalı');
  assert(a.data[20 * 4] >= 8, 'Doğal Sinema gölgeleri ezmemeli: ' + a.data[80]);
  assert(b.data[0] > 12, 'Soğuk ve Sisli siyahı kaldırmalı: ' + b.data[0]);
});

test('4 megapiksellik görüntü makul sürede işlenir', () => {
  const r = rng(3), w = 2048, h = 2048, data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < data.length; i++) data[i] = i % 4 === 3 ? 255 : r() * 255;
  const t0 = Date.now(); Grade.apply({ data, width: w, height: h }, Grade.params('canli-sinema', 1, { sharp: .5 }));
  const ms = Date.now() - t0; console.log('4 MP işleme süresi (Canlı Sinema + keskinlik):', ms, 'ms'); assert(ms < 8000, ms + ' ms');
});
