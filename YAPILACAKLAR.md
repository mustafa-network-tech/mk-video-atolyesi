# Mavi Kadraj Video Atölyesi — Yapılacaklar

**Son güncelleme:** 2026-12-09 · **Durum:** MP4 hattı (kare kare üretim, AAC karışımı, denetim, iptal/hata) kodda var ve `npm test` ile doğrulandı (2026-11-12'de yeniden çalıştırıldı, hepsi geçti). Ana editörde P1-01 ve P1-02 uygulandı. P0'da 4 dakikalık testler, video klip doğruluğu, kalite/bellek ölçümleri ve gerçek cihaz işleri açık. P1-03 ve P1-04'e henüz başlanmadı.

### Görev (2026-12-09): Masaüstü (16:9) biçimi, 10 dakika, 8K ve büyük dosyaların diske yazılması

**Kullanıcı isteği:** Editör yalnızca dikey (mobil) ve 4 dakikaydı. Kendi videosunu yükleyip üzerine seslendirme yapıp yüksek çözünürlükte (4K, mümkünse 8K) sesli indirmek istiyor; CapCut yerine bu program kullanılacak.

**Yapıldı:**
- **Biçim seçimi** (önizleme başlığı): Mobil 9:16 (1080 × 1920) / Masaüstü 16:9 (1920 × 1080). Proje alanı `state.format`; eski projeler 9:16 açılır. Geri alınabilir. Tüm çizim kodu sabit 1080/1920 yerine `W`/`H` kullanır (kısa kenar her zaman 1080). Yazı satırı en çok `min(W-140, 1500)`. Yatayda sinema bantları 2.39:1 / 2:1 / 1.85:1. Yatay önizlemede düğmeler alta iner, önizleme sütunu genişler.
- **Süre sınırı 10 dakika** (`MAX_TOTAL=600`); mikrofon kaydının üst sınırı da 10 dk.
- **Çözünürlük:** Full HD, 4K (H.264 Main 5.1) ve **8K (AV1)**. Ölçüm (bu bilgisayar, Chrome): 8K için H.264 ve HEVC kodlayıcısı yok (hiçbir seviye/donanım seçeneğiyle); yalnızca AV1 yazılım kodlayıcısı var, ≈ 3,3 kare/sn (10 dk ≈ 1,5 saat). 4K H.264 ≈ 15 kare/sn. Cihaz 8K'yı desteklemezse 4K'ya, 4K'yı desteklemezse Full HD'ye düşülür. Dışa aktarmada renk işlemi hedef uzun kenarda yapılır (8K'da 4096 sınırı kalktı; bellek için önbellek 2 görüntü).
- **Diske doğrudan yazım:** Kaydet penceresi olan tarayıcıda MP4, Mediabunny `StreamTarget` ile seçilen dosyaya parça parça yazılır; `fastStart: 'reserve'` ile moov yine baştadır. Mediabunny derlemesine `StreamTarget` eklendi (aynı 1.65.2 sürümü; yeni SHA-256 vendor/README.md'de). `Mp4Check.inspectFile` dosyanın yalnızca dizinini ve ilk 64 MB görüntü verisini okuyarak denetler. Denetimden geçmeyen dosya silinir; iptal/hatada seçilen dosyaya dokunulmaz. Kaydet penceresi yoksa bellek yolu sürer; tahmini boyut > 1,8 GB ise başlamadan engellenir.
- Dışa aktarma penceresi tahmini işlem süresi, üretim sırasında kalan süre gösterir.
- Test: `tests/formats.cjs` (`npm run test:formats`).

**Açık / sınırlar:**
- 10 dakikalık 4K ve 8K tam uzunlukta denenmedi (yalnızca 10 sn'lik örnekler); süre ve bellek tahminidir.
- Uzun ve büyük **video klip** sahnelerinde klibin kendi sesi tüm dosya belleğe okunarak çözülür; çok GB'lık bir klipte bu başarısız olabilir (uygulama "klip sessiz işlensin mi?" diye sorar). Seslendirme ve müzik etkilenmez.
- Video klipler kare kare `<video>` konumlandırmasıyla okunur; 10 dk'lık 4K kaynakta bu dışa aktarmayı yavaşlatabilir (ölçülmedi).
- AV1 (8K) dosyaları bazı telefonlarda ve WhatsApp'ta açılmayabilir; gerçek cihazda denenmedi.
- `tests/mp4.test.cjs` içindeki ilk test depoda olmayan `test-results/two-minute.mp4` dosyasını ister; bu yüzden `npm test` ilk adımda durur (önceden de böyleydi).

### Yön değişikliği (2026-11-12): görsel kalite ve zengin yazı/geçiş

**Kullanıcı gözlemi (gerçek cihaz, kullanıcı bildirimi):** Son yapılan video (yaklaşık 26 saniye, kısa) bilgisayardan WhatsApp ile gönderildi; telefonda sorunsuz açıldı. Aynı video TikTok'ta yayınlandı. E-postayla gönderim de daha önce sorunsuzdu. Kaydedilmeyenler: o videoyu hangi derlemenin ürettiği (yeni MP4 hattı mı, eski kayıt mı), telefon modeli, WhatsApp sürümü, sesli olup olmadığı. Bu yüzden P0-C3/C4 kutuları **işaretlenmedi**; bunlar 10 sn sesli/sessiz dosya ve kayıtlı cihaz bilgisiyle tamamlanacak. Pratik sonuç: WhatsApp engeli artık öncelik değil.

**Yeni öncelik sırası:** (1) görüntü kalitesi (P0-11 – P0-14), (2) sahneler arası geçişler (P1-03 genişler), (3) zengin yazı: daktilo, stiller, giriş/çıkış/döngü animasyonları (P1-04 genişler). 4 dakikalık test ve bellek ölçümü (P0-T3/T4, P0-16) bunlardan sonra, ama kapanmadan P0 bitmiş sayılmaz.

**Gerçek kullanım gözlemi (kullanıcı bildirimi, 2026-11-12):** Uygulamada 1 dk 56 sn'lik bir video hazırlandı; şiir uygulamadaki mikrofon kaydıyla okundu, video indirildi ve TikTok'ta paylaşıldı; "birçok şey çalışıyor, şu an için normal". Hangi cihaz/tarayıcı ve çözünürlük (Full HD/4K) kullanıldığı kaydedilmedi; WhatsApp'ta açılma bu gözlemle ayrıca doğrulanmış sayılmaz. Düzeltme listesi kullanıcı tarafından sonraya bırakıldı.

**Esin kaynağı: CapCut** (yalnızca özellik fikirleri; görsel, ad, şablon ve animasyon varlıkları alınmaz, her şey kendi çizim kodumuzla yazılır). Kamuya açık anlatımlardan çıkan yapı (menü adları sürüme göre değişir, uygulamadan doğrulanmadı):
- **Yazı animasyonu üç bağımsız yuva:** Giriş, Çıkış, Döngü; her birinin kendi hız ayarı var. Girişte daktilo, belirme, yukarı çevirme, büyüyerek gelme; çıkışta solma, kayma, dağılma; döngüde dalga, zıplama, titreme.
- **Hazır yazı şablonları:** yazı tipi, renk, gölge/kenar çizgisi ve animasyon tek tıkla.
- **Geçişler:** iki sahnenin birleşim yerine konur; kategoriler Temel (çözülme/solma), Kaydırma, Yakınlaştırma, Bulanıklık, Parazit (glitch) gibi. "Hepsine uygula" seçeneği var.

**Bizim uyarlamamız (mevcut kararlarla uyumlu: arayüz sade kalır):**
- Geçiş, yeni bir kavram olmaz; sahnenin "giriş" seçeneklerinin parçası olarak kalır (karar 1). Aday türler: çözülme, kaydırma, yakınlaştırma, bulanıklaşma. "Tüm sahnelere uygula" düğmesi eklenir.
- Yazıya Giriş / Çıkış / Döngü yuvaları gelir; daktilo girişi harf harf çizilir (ilk aday listesi: daktilo, belirme, yükselerek belirme, büyüyerek gelme; çıkış: solma, aşağı kayma; döngü: nefes alma, hafif dalga). Hepsi önizleme ile dışa aktarmada aynı çizim işleviyle yapılır.
- Yazı stili ön ayarları: yazı tipi + renk + gölge/bant + animasyonu tek seçimde toplar. P3-01 (stil şablonları) bu işin üstüne kurulur.
- Her yeni etki için kabul koşulu: önizleme karesi ile dışa aktarılan kare 3 örnek anda eşleşir; eski projeler aynı görünümle açılır; toplam süre değişmez.

**Yapıldı (2026-11-12): yazı stilleri ve yazı animasyonları (P1-04'ün ilk parçaları).**
- **76 stil, 7 kategori** (Yazı sekmesi → Stil; kategori düğmeleriyle süzülür; her stil farklı bir yazı tipi kullanır): Temel (6), Parlayan (9), 3B ve Baskı (11: retro, mavi kabartma, pembe tatlı, altın kabartma, çizgi film, eski baskı, gotik, balon, çizgi yazı, blok gölge, sinema kırmızı), **Etiket ve Bant (22):** mavi/sarı etiket, pembe hap, yeşil blok, çift hap (dış bantlı), çerçeve, turuncu degrade bant, fosforlu sarı/pembe (işaretleyici), altı çizgili, bant (eğik, yarı saydam), sert gölgeli etiket, siyah hap, eğik şerit, altın bilet, daktilo notu, kâğıt not, mektup, sinema şeridi; El Yazısı (13), Renkli (7), Animasyonlu (11). Etiket çizimi artık degrade, çerçeve, dış bant, sert gölge, ince bant (fosforlu/alt çizgi) ve eğim destekler.
- **Yazı paneli CapCut düzeninde alt sekmelere bölündü:** Metin · Stil · Animasyon. Üçü de kaydırmadan görünür (testle doğrulanır). Animasyon sekmesinde Giriş / Çıkış / Döngü düğmeleri ve her seçeneğin canlı örneği vardır (üzerine gelince oynar); seçilince sahne kendiliğinden oynar; giriş/çıkış süresi ayarı altta durur. Stil sekmesinde kategori düğmeleri ve örnek ızgarası paneli doldurur.
- **Arayüz teması:** daha açık, nötr gri tonlar ve turkuaz vurgu (önceki koyu mavi tonlar yerine); üst çubuk inceltildi; panel yükseklikleri ekrana göre büyütüldü (540–800 px). Tema CSS değişkenleriyle tek yerden değiştirilir (`editor.css`, `:root`).
- **Dosya adı ve kayıt yeri (dışa aktarma penceresi):** "Dosya adı" alanı eklendi. Boş bırakılırsa dosya "Mavi Kadraj.mp4" olur; proje adı verilmişse alana o gelir. Ad temizlenir: geçersiz karakterler (`\ / : * ? " < > |`) `-` olur, çift uzantı olmaz, sonda nokta/boşluk atılır, en çok 100 karakter, Windows'un ayrılmış adları (CON, NUL…) sonuna " video" alır. Chrome ve Edge'de "Videoyu Oluştur ve Kaydet" dediğinde Windows'un "Kaydet" penceresi açılır (klasörü ve adı kullanıcı seçer; işlem başlamadan önce); pencere iptal edilirse video oluşturulmaz. Başarısız ya da iptal edilen işlemde, kaydet penceresinin oluşturduğu boş dosya silinir; içinde veri olan mevcut bir dosyaya hiç dokunulmaz. Kayıt penceresi olmayan tarayıcıda dosya seçilen adla indirme klasörüne iner. Tarayıcı, seçilen klasörün tam yolunu sayfaya vermez; yalnızca dosya adı gösterilir. Test: `tests/save.cjs` (taklit kayıt penceresiyle).
- Stil örneklerindeki yazı "Mavi Kadraj" (marka adı) olarak değiştirildi.
- **Yazı sahneden bağımsızdır (2026-11-12, kullanıcı geri bildirimiyle değişti):** Yazı eklerken sahne ya da video seçilmez. Tek düğme "+ Yazı ekle" yazıyı **videoya** ekler; oynatma çizgisinin olduğu andan başlar (3 sn). Hangi sahne seçili olursa olsun yazı sahneye bağlanmaz. Her yazının kendi konumu, stili, animasyonu, başlangıcı ve süresi vardır; zaman çizelgesinde şeridi sürükleyip kenarından uzatarak istenen görsellerin üstüne ya da videonun sonuna kadar yayılır. Zaman sekmesinde "Tüm videoya yay" ve "Videonun sonuna kadar uzat" düğmeleri vardır. Yazı sekmesi yazı yokken yönlendirme gösterir; sahneye bağlı gizli yazı kutusu çıkmaz. Başlık kartının kendi yazısı ve eski projelerdeki sahne yazıları (sahneye bağlı) olduğu gibi çalışır. Veri: sahnenin kendi yazısı (eski alanlar), `sahne.texts[]` (eski/ek sahne yazıları; arayüzden artık eklenmez) ve `state.texts[]` (video yazıları). Önizlemede yazıya tıklayınca o yazı seçilir ve sürüklenir.
- **Yazı kuralları (uygulandı):** (1) Yazı varsayılan olarak videoya bağlıdır; sahne seçmek gerekmez. (2) Her yazının başlangıcı ve süresi vardır; süre 0 = videonun sonuna kadar. (3) Videoya bağlı yazı videonun mutlak zamanıdır; sahneler eklenip silinse ya da süreleri değişse de yerinde kalır, videonun sonunu aşamaz; birden fazla görselin üstünden geçebilir. (4) Sahneye bağlı yazı (başlık kartı ve eski projeler) sahneyle birlikte taşınır, kopyalanır, silinir ve sahne dışına taşamaz. (5) En çok 30 yazı; aynı anda 6'dan fazla yazı görününce uyarı (engellemez). (6) Çizim sırası: sahnenin kendi yazısı, sahne yazıları, sonra video yazıları (üstte). Eski projeler aynı görünümle açılır.
- **Zaman çizelgesi (CapCut düzeni):** Saniye cetveli (tıklayıp sürükleyerek gezinme), **orantılı sahne klipleri** (genişlik = süre × yakınlaştırma), oynatma çizgisi, yakınlaştırma kaydırıcısı (8–120 px/sn; varsayılan masaüstünde 60, dar ekranda 30) ve **her yazı için bir şerit**: sahneye bağlı yazılar turkuaz, videoya bağlı yazılar mor; üst üste binen yazılar ayrı şeritlere dizilir. Şeridi sürükleyerek başlangıç, kenarlarından uzatarak süre ayarlanır (0,1 sn adımlı; sahne sınırlarına ve oynatma çizgisine yapışır); tek sürükleme tek geri alma adımıdır. Şeride tıklayınca yazı ve sahne seçilir, panel Yazı sekmesini açar.
- **Akan şiir (P1-05, yapıldı):** Yazı → Zaman → "Akan yazı". Satırlar alt çizgiden yazılır (konum ayarı alt çizgi olur), yeni satır gelince öncekiler yumuşakça yukarı kayar, üst güvenli çizgiye (%10) gelen satırlar solarak kaybolur; hiçbir satır çerçeveden taşmaz. Hız: "Yazıyı süreye yay" (otomatik; 40 sn'lik sahnede şiir tüm süreye dağılır) ya da elle harf başına süre (0,02–1 sn); satır/kıta sonu bekleme ayarlanır (boş satır kıta = 1,5 kat bekleme). Süre yetmezse "Bu süreye sığmıyor: en az X sn" uyarısı (değer değişince yerinde yenilenir). Videoya bağlı bir yazıya akan şiir verilirse şiir 2–4 görselin üstünden akar. Durdurulmuş önizlemede satırlar son hâliyle görünür, oynatma ve dışa aktarma zamana göre ilerler.
- Test: `tests/texts.cjs` — iki sahnede yazı zamanları (0–3 sn, 3–6 sn, 8–14 sn iki sahneyi kapsayan), şeritleri sürükleme/kenardan uzatma, geri alma, cetvelden gezinme, 30 yazı sınırı ve çoklu yazı uyarısı; **sahneden bağımsız yazı:** 3 fotoğrafta (15 sn) tek yazı "Tüm videoya yay" ile hepsinin üstünde, ikinci yazı 3. sahnede ortada ve sona kadar, şerit genişliği tüm videoya eşit; 30 satırlık akan şiirin **dışa aktarılan MP4'te** alttan yazılıp yukarı kayması ve güvenli alandan taşmaması. `npm test` tamamı geçti. Süre tutamağı testleri `data-pps` ile yakınlaştırmaya bağlıdır.
- **Arayüz düzeni (CapCut'tan esinli, 2026-11-12):** Üç bölme + alt çizelge, **tek ekranda, sayfa kaydırması yok** (1920×1080 ve 1440×900'de ölçüldü; 1366×768'de sağ panel içinde küçük bir kaydırma kalır). Solda **kütüphane** (araç şeridi: Medya · Yazı · Görünüm · Ses): Medya'da fotoğraf/video/başlık kartı ekleme; Yazı'da yazı listesi (+ Yazı ekle, kopyala, sil) ile **Stiller** ve **Animasyonlar** galerisi (örnekler "Mavi Kadraj"); Görünüm'de parlaklık/kontrast/filtre; Ses'te anlatım ve müzik (alt ses paneli kalktı). Ortada dar ve yüksek önizleme; **Sahneyi Oynat** solunda, **Tüm Videoyu Oynat** ve süre sağında. Sağda **Ayrıntılar**: iki ana sekme **Sahne** ve **Yazı**. **Hareket sekmesi kalktı**: giriş animasyonu, giriş süresi ve sahne boyunca hareket Sahne içindeki "Düzen ve hareket" bölümüne taşındı (kadraj, yakınlaştırma, opaklık, konum ile birlikte, üç sütunda; kaydırmasız). Yazı sekmesi yalnızca Metin ve Zaman ayrıntılarını içerir; yazı sahneyle birlikte seçilmez ve sahneye tıklayınca Sahne bölümü açılır.
- Yazı silme: "Sil" ve "Kopyala" düğmeleri yazı listesinin yanındadır (kaydırma gerekmez); şerit anında güncellenir; Delete tuşu seçili yazıyı siler; Geri Al ile geri gelir.
- **Sahne kopyala / yapıştır (2026-11-12, kullanıcı isteği):** Sahne panelinde **Kopyala** sahneyi panoya alır (sahne eklemez), **Yapıştır** kopyayı seçili sahnenin arkasına ekler; istenen sahneyi seçip istenen kadar yapıştırılabilir. Kısayollar Ctrl+C / Ctrl+V (bir kutuya yazarken değil). **Çoğalt** eski davranıştır: hemen yanına kopya ekler. Pano, kopyalanan sahne silinse de çalışır; medya özgün dosyadan okunur ve kayıtta eksik kalmaz. Her yapıştırma tek geri alma adımıdır. Yazılar ayrı katman olduğu için sahneyle kopyalanmaz. Test: `tests/clipboard.cjs`.
- **Mikrofonla anlatım kaydı (2026-11-12, kullanıcı isteği):** Sol kütüphanede **Ses** aracı → "Kayda başla": 3 saniyelik geri sayımdan sonra mikrofonla kayıt; isteğe bağlı **kayıt sırasında video sessiz oynar** (şiir görüntüye göre okunur) ve video bitince kayıt kendiliğinden durur; seviye göstergesi, süre sayacı, tarayıcının gürültü bastırması seçeneği. Kayıt anlatım şeridine eklenir (mevcut anlatım varsa onay sorulur), projeyle kaydedilir. Hiçbir ses cihazdan çıkmaz. İzin verilmezse ya da mikrofon yoksa açık mesaj çıkar.
- **Ses iyileştirme (anlatım):** `voice.js`, tarayıcıdan bağımsız ve birim testli: yüksek geçiren (uğultu) → spektral gürültü azaltma (profil kaydın en sessiz kısımlarından çıkarılır) → EQ → hafif sıkıştırma → hafif yankı → seviye dengeleme ve kırpmayı önleyen sınırlayıcı. Ön ayarlar: Kapalı, Doğal, Net Anlatım, Sıcak Şiir; gürültü azaltma ve yankı kaydırıcıları, otomatik seviye. Mikrofon kaydında varsayılan **Doğal**; dosyayla eklenen anlatım değişmeden kalır (Kapalı). "İyileştirilmiş / Orijinal" düğmeleriyle ilk 12 saniye dinlenir. Önizleme, dışa aktarma ve yeniden açma aynı iyileştirilmiş sesi kullanır; ayarlar geri alınabilir. Ölçümler: yapay oda gürültüsünde gürültü −27,5 dB, konuşma −0,9 dB; 4 dakikalık kayıt 5,2 sn'de işlenir; sahte mikrofonla kayıtta SNR +12,5…12,9 dB; Net Anlatım konuşmayı −16 dBFS'e getirir; dışa aktarılan videodaki ses iyileştirilmiş anlatımla aynı seviyededir.
- Test: `tests/voice.test.cjs` (6 birim testi) ve `tests/voice.cjs` (Chrome'un sahte mikrofonuyla kayıt, otomatik durma, SNR, ön ayarlar, geri alma, dışa aktarma, yeniden açma). Sınır: gerçek bir mikrofon ve gerçek oda gürültüsü bu ortamda denenemedi; ses iyileştirme eşikleri yapay gürültüyle ve sahte mikrofonla ayarlandı. Kayıt ile video arasındaki mikrofon gecikmesi (yaklaşık 50–150 ms) telafi edilmez.
- **Animasyon yuvaları** (her sahnenin yazısı için, Yazı sekmesinde): Giriş (daktilo, harf harf belirme, soldan yazılır gibi, belirme, yükselerek, büyüyerek zıplama, soldan kayma, bulanıktan netleşme), Çıkış (solma, yukarı kayma, küçülme, bulanıklaşma), Döngü (nefes alma, harf dalgası, titreme, neon titremesi, parlama nabzı). Giriş/çıkış süreleri ayarlanır.
- **Animasyonlu stiller** görünümü ve animasyonu birlikte seçer (▶ işaretli; üzerine gelince oynar): Daktilo, Daktilo Mektup, Yazılır Gibi, Harf Harf, Neon Titreme, Parlama Nabzı, Dalga, Zıplayan, Sinema, Titrek Çizgi Film, Altın Giriş.
- Sahne alanları: `style`, `textIn`, `textInDur`, `textOut`, `textOutDur`, `textLoop` (varsayılan hepsi kapalı; eski projeler aynı görünümle açılır). Önizleme ve dışa aktarma aynı `paintText` ve `textFx` işlevlerini kullanır. Durdurulmuş önizlemede giriş/çıkış tamamlanmış gösterilir; animasyon Sahneyi Oynat ile görülür.
- Test: `tests/styles.cjs` — 60 stil, kategoriler, her görünüm farklı, 34 gömülü yazı tipinin yüklenmesi (hem sunucudan hem doğrudan dosyadan), geri alma, oynatmada daktilo harf harf ilerliyor, **dışa aktarılan MP4'te** 0,9 sn'de kısmi ("Işık, şi"), 5 sn'de tam yazı. `npm test` tamamı geçti.
- **Yerel yazı tipleri (P2-05'in büyük kısmı yapıldı):** `fonts/` klasöründe 34 yazı tipi (woff2, toplam ~1 MB; 11 el yazısı + 23 ekran/başlık/serif/tabela fontu). Hepsi OFL (Special Elite Apache 2.0); lisans metinleri ve kaynak `fonts/README.md` ve `OFL-*.txt` dosyalarında. Her fontta Türkçe harfler (Ğ ğ Ş ş İ ı Ö Ü Ç â î û) tek tek denetlendi; bunlardan birini içermeyen fontlar (Fredoka, Orbitron, Permanent Marker, Rye, Creepster) bilerek alınmadı. Canvas yazıyı çizmeden önce fontlar yüklenir (`loadFonts`), dışa aktarma öncesi de beklenir. Böylece stiller her cihazda aynı görünür.
- Bilinen sınırlar: Varsayılan stil hâlâ sistem fontu (Segoe UI) kullanır. Yazı rengi seçici degrade dolgulu stillerde etkisizdir. Yazının zamanı hâlâ tüm sahne boyunca (yazı başına başlangıç/bitiş zamanı P1-04'ün kalanı). Animasyonlu stillerin kare kare doğrulaması yalnızca daktiloda yapıldı; diğerleri önizleme ile aynı kodu kullanıyor ama ayrıca ölçülmedi. `tests/interaction.cjs` içindeki ham MediaRecorder denemesi zaman zaman kare yakalamıyordu (testin kararsızlığı); en çok üç kez tekrar edecek şekilde düzeltildi.

**Sıradaki:** sahneler arası geçişler (P1-03), ardından birden fazla yazı ve yazı başına zamanlama.

### Görev (2026-11-12): sinematik görünüm, eski film, canlı renk/netlik, gerçek 4K

Temel kullanım: üç-dört fotoğraf üzerine şiir (alttan daktilo ile belirip yukarı akan, üstte kaybolan). Yazı katmanı ve akan şiir hazır (bkz. aşağıdaki "Yapıldı"); bu görev görüntü tarafıdır.

**Kod incelemesi (tespit):**
- Görsel sekmesinde yalnızca parlaklık, kontrast ve üç CSS filtresi var (Orijinal / Siyah-beyaz / Eski film). **Sinematik görünüm yoktu**; sinema bandı, gren, kenar kararması, toz/çizik, titreşim, sarsıntı, doygunluk, canlılık, sıcaklık, keskinlik yok. "Eski film" tek ağır sepya filtresidir.
- Çizim koordinatları 1080 × 1920'ye sabit; çıktı çözünürlüğü seçilemiyor. Kodlayıcı adayları Seviye 4.0/4.2 ile sınırlı (4K için en az Seviye 5.1 gerekir: 2160 × 3840 = 32 400 makroblok).
- Çıktı kodlamadan önce tahmini boyut gösterilmiyor; kaynak çözünürlüğü yetersizliği (P0-15) uyarısı yok.
- Test fotoğrafları yataydır (3840 × 2160, 3839 × 2400, 1920 × 1200, 3840 × 2400); dikey 4K karede kaynak yüksekliği 2160/2400 piksel, hedef 3840 piksel: "doldur" kadrajında kaynak yetersizliği beklenir ve uyarı bu yüzden gereklidir.
- Cihaz ölçümü (2026-11-12): Chrome ve Edge 157'de 2160 × 3840 H.264 Main/Constrained Baseline/High **Seviye 5.1** destekleniyor (donanım ve yazılım); yalnızca kodlayıcı hızı 16–19 kare/sn. 4 dakikalık 4K üretim en az yaklaşık 7 dakika sürer.

**Mimari kararlar:**
1. Çizim hedef çözünürlükte yapılır: çizim bağlamı `ölçek` kadar büyütülür (4K = 2×), fotoğraf ve yazı doğrudan hedef çözünürlükte çizilir; 1080'de üretip büyütme yok.
2. Renk işlemleri (görünüm, doygunluk, canlılık, sıcaklık, kontrast/ton eğrisi, keskinlik) bir **piksel hattıdır** (`grade.js`, tarayıcıdan bağımsız test edilebilir). Sonuç sahne/ayar başına önbelleğe alınır; önizleme ve dışa aktarma aynı işlenmiş görüntüyü kullanır. Video klip sahnelerinde bu hat uygulanmaz; yalnızca parlaklık/kontrast + film efektleri geçerlidir (sınır belgelenir).
3. Zamana bağlı film efektleri (gren, toz/çizik, titreşim, sarsıntı) sahne süresine değil **kare numarasına** (saniye × 30) göre üretilir: aynı zaman noktasında önizleme ve dışa aktarma aynıdır. Efektler görüntü katmanına uygulanır, yazıya uygulanmaz.
4. Sinema bantları proje düzeyinde aç/kapat'tır; fotoğraf bantlar arasındaki pencereye yerleştirilir, yazı güvenli alanı ve akan yazı penceresi bantlara göre daralır.

**İşler** (kutular uygulandıkça ve ölçülünce işaretlenir):
- [x] **Q-01 · Piksel hattı (`grade.js`) ve birim testleri:** pozlama, kontrast (aydınlık/gölge kontrollü), doygunluk, doğal canlılık (ten korumalı), sıcaklık, halesiz keskinlik, ton eğrisi, bölünmüş ton. Kabul: nötr ayarda çıktı = girdi; ten tonu (turuncu bölge) canlılık en yükseğinde renk tonunu en çok 4° kaydırır; beyaz basamağında keskinlik 100'de kenar taşması kenar farkının %10'unu geçmez; yeşil dokuda varyans (ayrıntı) korunur; parlak bölgede doku korunur. — **YAPILDI (2026-11-12):** `grade.js` + `tests/grade.test.cjs` (7 birim testi geçer): nötr/yoğunluk 0 = girdi; ten tonu en çok 4° (bilerek ısıtan Sıcak Sonbahar 6°) ve ten doygunluğu girdiye göre en çok %15 (hatta kesin sınır); basamak kenarında taşma kenar farkının %10'unu geçmez; yeşil doku varyansı ≥ %85, parlak doku ≥ %60 korunur, beyaza kırpılma < %2; 4 MP görüntü ≈ 1,0–1,4 sn.
- [x] **Q-02 · Sinematik görünümler:** Doğal Sinema, Canlı Sinema, Sıcak Sonbahar, Soğuk ve Sisli; her birinin yoğunluğu (0–100) ayarlanır. — **YAPILDI (2026-11-12):** Doğal Sinema, Canlı Sinema, Sıcak Sonbahar, Soğuk ve Sisli; yoğunluk 0–100. Doğa, portre ve düşük ışık örneklerinde önizleme ile indirilen video 34–42 dB eşleşti.
- [x] **Q-03 · Sinema bantları:** proje düzeyinde aç/kapat; fotoğraf bant penceresine oturur; yazı konumları ve akan yazı penceresi bantlara göre ayarlanır. — **YAPILDI (2026-11-12):** Proje düzeyinde aç/kapat; 4:5, 1:1, 16:9 pencere; fotoğraf pencereye oturur; bantlar siyah; akan şiir ve yazı konumları pencereye göre (testle ölçüldü).
- [x] **Q-04 · Eski film görünümleri:** Renkli Eski Film, Soluk Hatıra, Sepya, Siyah Beyaz Film. — **YAPILDI (2026-11-12):** Renkli Eski Film, Soluk Hatıra, Sepya, Siyah Beyaz Film; hafif film efektleri varsayılan açılır.
- [x] **Q-05 · Film efektleri:** ince gren, kenar kararması, toz/çizik, ışık titreşimi, film sarsıntısı; her biri ayrı ayar/kapatma, varsayılanlar hafif; gren ve toz zamanla hareket eder; önizleme = dışa aktarma (aynı karede piksel eşleşmesi). — **YAPILDI (2026-11-12):** Gren, kenar kararması, toz/çizik, ışık titreşimi, film sarsıntısı ayrı ayrı; kare numarasına (24 kare/sn film ritmi) bağlı üretilir. Renkli Eski Film + tüm efektler + akan şiir örneğinde bitiş karesi eşleşmesi 34,6 dB.
- [x] **Q-06 · Renk ve netlik kontrolleri:** doygunluk, doğal canlılık, kontrast, parlaklık/pozlama, sıcaklık, keskinlik (mevcut parlaklık/kontrast korunur); görüntü efektleri yazıyı etkilemez (piksel testi). — **YAPILDI (2026-11-12):** Doygunluk, doğal canlılık, kontrast, pozlama, sıcaklık, keskinlik (+ mevcut parlaklık/kontrast). Siyah-beyaz + tüm film efektleri + doygunluk −100 + keskinlik 100 açıkken kırmızı yazı değişmedi (3079 → 3102 piksel).
- [x] **Q-07 · Sade arayüz:** Görsel sekmesinde küçük önizlemeli görünüm kartları + yoğunluk; ayrıntılar "İnce Ayarlar" altında; Orijinal/İşlenmiş karşılaştırma (basılı tut); Sıfırla; "Görünümü diğer sahnelere uygula" (yalnızca görünüm alanları); her sahne bağımsız. — **YAPILDI (2026-11-12):** Görünüm aracında önizlemeli kartlar, yoğunluk, İnce Ayarlar, Film efektleri, Orijinal (basılı tut), Sıfırla, Diğer sahnelere uygula. Not: "Orijinal (basılı tut)" düğmesi için otomatik test yok.
- [x] **Q-08 · Çözünürlük seçimi ve gerçek 4K:** Full HD 1080 × 1920 ve 4K 2160 × 3840; doğrudan hedef çözünürlükte çizim; kaynak özgün dosyadan; kodlayıcı seviyesi çözünürlüğe göre (4K = Seviye 5.1); 4K desteği çözünürlük/profil/seviye ile cihazda denetlenir; desteklenmezse açık mesaj ve Full HD önerisi; bellek için kuyruk sınırı çözünürlüğe göre. — **YAPILDI (2026-11-12):** Full HD ve 4K seçimi; 4K 2160 × 3840 Main Seviye 5.1 (donanım/yazılım) bu cihazda desteklenir; doğrudan hedef çözünürlükte çizim; desteklenmediğinde açık mesaj ve Full HD'ye dönüş (taklitle sınandı). 10 sn 4K: 300 eşit kare, ses işaretleri 0,1/5/9,5 sn, 11,4 MB, 13,3 sn.
- [x] **Q-09 · Kaynak ayrıntısı uyarısı:** her sahne için hedef çözünürlükte büyütme oranı; yetersizse anlaşılır uyarı (P0-15'in 4K karşılığı). — **YAPILDI (2026-11-12):** Dışa aktarma penceresi hedef çözünürlükte büyütme oranı 1,25'i aşan sahneleri sayar; 3840 × 2400 fotoğraf dikey 4K karede "%160 büyütülür" uyarısı verir, Full HD'de uyarı yok.
- [ ] **Q-10 · Kalite ayarı ve tahmini boyut** — **KISMEN (2026-11-12):** tahmini dosya boyutu dışa aktarma penceresinde gösterilir (4 dk Full HD için tahmin 182 MB, gerçek 172,6 MB; sapma %5). Veri hızı ölçümü (yaprak, su, saç, ince yazı, hareketli gren; Full HD 4–14, 4K 12–32 Mbit/sn) **yarım kaldı ve karar verilmedi**: yalnızca yaprak/ağaç örneği, 4 Mbit/sn (ort 36,3 dB, en kötü 34,5 dB) ve 6 Mbit/sn (ort 38,0 dB, en kötü 36,9 dB) için ölçüldü; ardından betik hatası (otomatik kayıt geri yüklendiği için sahne sayısı tutmadı) ölçümü durdurdu, hata düzeltildi (`tests/quality.cjs`). Varsayılan veri hızları değişmedi: Full HD 6, 4K 20 Mbit/sn (4K değeri ölçülmeden seçilmiş başlangıç değeridir). **Beklemede (kullanıcı sonraya bıraktı).**
- [ ] **Q-11 · Doğrulama** — **KISMEN (2026-11-12):** Yapıldı: doğa, portre (sentetik) ve düşük ışık örneklerinde sinematik görünümler ile Renkli Eski Film + film efektleri + akan daktilo şiiri; önizleme ile indirilen video eşleşmesi 34–42 dB (akan şiirde yalnızca bitiş karesi, 34,6 dB); 10 sn Full HD ve 10 sn 4K (2160 × 3840, Main 5.1, 300 kare, ses işaretleri doğru). **4 dakikalık Full HD (güncel sürüm) geçti:** 7200 eşit kare, 240,00 sn, Main 4.0, AAC ses 240 sn, ses işaretleri 0,1/60/120/180/239 sn (birikimli kayma yok), 20 rastgele sarma en çok 184 ms, dosya 172,6 MB, dışa aktarma 148 sn (gerçek zamanın yaklaşık 0,6 katı), kuyruk en çok 8 kare, JS yığını tepe 324 MB (yalnızca JS yığını; tarayıcının toplam bellek kullanımı ölçülmedi). **Çalıştırılmadı:** 4 dakikalık 4K (kullanıcı sonraya bıraktı; yalnızca kodlayıcı hızı 16–19 kare/sn ölçülmüştü, 10 sn 4K dışa aktarma 13 sn sürdü; 4 dakika için süre ve bellek bilinmiyor); Edge'de görünüm/4K/ses testleri; WhatsApp/telefon Galerisi testleri; gerçek mikrofon.
- [ ] **Q-12 · Rapor** — Yapılanlar ve cihaz sınırları bu belgede ve sohbette özetlendi; çalıştırılmayanlar Q-10 ve Q-11 satırlarında yazılıdır.

### Son oturum: ana editöre devam (2026-11-11)

Kullanıcı WhatsApp iyileştirmelerini sonraya bıraktı. Bu nedenle P1-01 ve P1-02, gerçek telefon/WhatsApp kabul kapısını beklemeden ana editör kapsamında yapıldı. P0-C maddeleri masaüstü testleriyle işaretlenmedi. Stil şablonları, başlangıç/bitiş kadrajları ve çoklu yazı bu oturumun kapsamına alınmadı.

- Devralınan kod: `mp4check.js`, `exporter.js`, yerel Mediabunny paketi, süre kuralı ve `tests/export.cjs`. Belgenin önceki “uygulama başlamadı” bilgisi kodun gerisinde kalmıştı.
- Takılan test düzeltildi: ilk belirmede karanlık 320 × 320 kırpım aynı kalırken tam görüntü değişiyordu (birinci kare çiftinde tüm görüntü farkı 20.747). Donma kontrolü bütün kompozisyonu karşılaştırıyor. Video öğesinin sararken en yakın kareyi gösterebilmesi nedeniyle zaman kontrolü istenen zamana göre bir kare toleransıyla yapılıyor; kodlayıcının sabit 30 kare/sn denetimi korunuyor.
- Chrome ve Edge: 10 saniyelik sesli/sessiz dosyalar 300 eşit kare, H.264 Main 4.0, klasik `ftyp → moov → mdat` yapısı üretti. Sesli dosya AAC-LC 48 kHz stereo. 0,1 / 5,0 / 9,5 saniye ses işaretleri tam bu konumlarda ölçüldü. İptal, hata ve WebM yedeği geçti.
- P1-01: 120 işlem geçmişi, Ctrl+Z/Ctrl+Y, tek adımlı sürükleme, dosyayı geri getiren silme/değiştirme geri alma; medyayı tekrar yazmayan otomatik kayıt ve son çalışma kurtarma. 50 düzenleme geri alınıp yinelendi, başlangıç/son durumlar birebir karşılaştırıldı. Metin değişikliklerinde sıfır medya yazımı ölçüldü. Son otomatik kayıt testinde 667 ms.
- P1-02: 30 dosya doğal ad sırasıyla tek işlemde ekleniyor; önizleme/zaman çizelgesine dosya bırakma; başarısız dosyaları tek özet; 0,1 saniyelik kenar tutamağı; görünür toplam süre ve 9,9 / 10 / 240 / 240,1 sınır durumları. Dokunmatik tutamak Chrome dokunmatik benzetimiyle test edildi; bu gerçek telefon testi değildir.
- Eski gömülü medyalı kayıtlar, 300 saniyelik eski sahne dahil, değiştirilmeden açılıyor. Düzenleme sınırlandırılmıyor; 10–240 saniye kuralı yalnızca dışa aktarmaya uygulanıyor. Özgün dosya SHA-256 değeri kayıt ve taşınabilir yedek dönüşünde korundu.
- Test giriş noktası: `npm test`. Kanıtlar: `test-results/workflow-report.json`, `interaction-report.json`, `export-report-chrome.json`, `export-report-edge.json`. Önceki kaynakların yedeği: `backups/before-continuation-2026-11-11/`.

| 10 saniyelik üretim | Chrome | Edge |
|---|---:|---:|
| Sessiz, kodlama süresi | 5.247 ms | 8.270 ms |
| Sesli, kodlama süresi | 5.153 ms | 6.003 ms |
| En yüksek görüntü kuyruğu | 8 kare | 8 kare |
| İptal süresi | 99 ms | 263 ms |
| Örnek anlarda önizleme eşliği | 41,6 / 49,0 / 48,9 dB | 41,6 / 49,0 / 48,9 dB |

Bu sayılar bu bilgisayardaki koşullara aittir; 4 dakikalık süre/bellek hedeflerini veya telefon uyumluluğunu kanıtlamaz.

Bu belge editörün kapsamını, alınan kararları, iş sırasını ve kabul koşullarını tek yerde tutar. Yeni bir karar alındığında ya da bir ölçüm yapıldığında önce burası güncellenir.

## Belge nasıl kullanılır

- Her işin bir onay kutusu, kısa amacı, bağımlılığı ve doğrulanabilir kabul koşulu vardır.
- Bir kutu ancak kabul koşullarının tamamı ölçülerek ya da test edilerek sağlandığında işaretlenir.
- "Gerçek cihaz" etiketli maddeler yalnızca telefonda yapılan denemeyle işaretlenir. Kod incelemesi veya masaüstü testi bu maddeleri tamamlamaz.
- "Başlangıç değeri" denen eşikler ölçümle kesinleşir; değişirse bu belgede güncellenir.
- Kod satır numaraları 2026-11-11 tarihli koda göredir.
- Teknik terimlerin kısa açıklaması belgenin sonundadır.

---

## 1. Ürün kapsamı

- **Çıktı:** 9:16 dikey video, 1080 × 1920.
- **Toplam süre:** en az 10, en fazla 240 saniye. Tek bir sahne 10 saniyeden kısa olabilir.
- **İçerik:** çoğunlukla fotoğraf, bazen kısa video klibi; yazı, anlatım ve müzik.
- **Kullanım alanları:** şiir, doğa, fotoğraf hikâyeleri, anlatımlı içerikler, kısa tanıtımlar.
- **Tutum:** editör sade, hızlı ve anlaşılır kalır. Yeni bir özellik arayüze yeni bir kavram ekliyorsa önce mevcut bir kavrama sığıp sığmadığına bakılır.
- **İşleme:** medya cihazda kalır, sunucuya gönderilmez. Uygulama çalışırken dışarıdan kod indirilmez.
- **Paylaşım hedefi:** indirilen dosya telefon Galerisi'nde ve WhatsApp'ta açılır.

## 2. Mevcut durum

Aşağıdaki tablo ilk plan hazırlanırken alınan durum kaydıdır. Güncel değişiklikler üstteki “Son oturum” bölümündedir; burada kalan sınırlamalar tarihsel bağlamdır.

| Alan | Bugün var olan |
|---|---|
| Altyapı | Düz HTML/CSS/JavaScript; kurulum gerektirmez. `index.html` doğrudan ya da `npm start` ile açılır. |
| Yerleşim | Dikey önizleme (1080 × 1920 tuval), küçük resimli zaman çizelgesi, yalnızca seçili sahnenin ayarları (Görsel / Hareket / Yazı). Telefonda tek sütun. |
| Sahneler | Fotoğraf, video ve başlık kartı. Sürükleyerek sıralama (masaüstü ve dokunmatik), ok düğmeleri, kopyalama, silme. Medya değiştirilince ayarlar korunur. |
| Görsel | Süre, arka plan rengi, kadraj (doldur / tamamını göster), yatay ve dikey konum, yakınlaştırma, opaklık, parlaklık, kontrast, filtre (Orijinal / Siyah-beyaz / Eski film). |
| Hareket | Giriş (anında / belirme / kenardan kayma, yön ve süre) ile sahne boyunca hareket (sabit, büyüt, küçült, dört yöne kaydır) birbirinden bağımsız. |
| Yazı | Sahne başına tek yazı; üç yazı tipi, boyut, renk, üst / orta / alt / serbest konum, önizlemede sürükleme. Yazı, görüntünün opaklık ve filtresinden etkilenmeyen ayrı bir katman. |
| Ses | Anlatım ve müzik/ortam şeritleri, ses düzeyi, müzikte döngü. Video sahnesinde ses açma/kapama ve düzey. |
| Oynatma | Sahneyi ya da tüm videoyu oynatma, konum çubuğu, boşluk tuşu. |
| Proje | Tarayıcıya elle kayıt (medya dahil), proje listesi, medyası gömülü `.mavikadraj` yedeği ve geri açma, eski editör kaydını açma, kaydedilmemiş değişiklik uyarısı. |
| Dışa aktarma | Gerçek zamanlı kayıt (MediaRecorder), ilerleme göstergesi, iptal. Önizleme ile aynı çizim işlevini kullanır. P0'da değiştirilecek. |
| Testler | Chrome ile 25 otomatik denetim. Çıktıyı yalnızca Chrome'da oynatarak doğrular. |

Bugünkü sınırlar ve karşılık gelen işler:

- Dışa aktarılan dosya telefonda güvenilir değil (P0).
- Geri alma ve otomatik kayıt yok (P1-01).
- Fotoğraflar tek tek ekleniyor; süre yalnızca sayı kutusundan değişiyor (P1-02).
- Hareket sabit oranlı hazır seçeneklerden ibaret; sahneler arası geçiş yok (P1-03).
- Tek yazı var; yazının zamanı, animasyonu ve gölge ayarı yok (P1-04).
- Yazı tipleri Windows sistem fontları; başka cihazda farklı görünür (P2-05).
- Süre sınırı yok; arayüz ve README hâlâ "30 sn – 2 dk" diyor (P0-10).

## 3. Karşılaştırma ve alınan kararlar

### ChatGPT önerileri

| ChatGPT önerisi | Claude'un değişikliği | Alınan karar |
|---|---|---|
| Büyük önizleme, küçük resimli çizelge, seçili sahne ayarları, sürükleyerek sıralama, kenardan süre | İskelet zaten var. Eksik olan kenardan süre ayarı ve önizlemenin boyutu. | Kenardan süre P1-02; önizlemeyi büyütme P2-01 |
| Başlangıç ve bitiş kadrajını önizlemede belirleme | Değişiklik yok. Hazır hareketler kısayol olarak kalır. | P1-03 |
| Giriş, hareket ve geçişi ayrı ayarlama | Giriş ve hareket zaten ayrı. Geçiş üçüncü bir kavram olmaz, bir giriş türü olur. | Çapraz geçiş "önceki sahneden çözülerek gel" girişi olarak; P1-03 |
| Çoklu bağımsız yazı; her özelliği ayrı düzenleme | Alt zaman çizelgesi yok. Yazı başına başlangıç/bitiş, birkaç animasyon, gölge/bant. | P1-04 |
| Ses şeritleri: kesme, kaydırma, seviye, yumuşak açılış/kapanış | Aşamalı. Önce başlangıç zamanı ve açılış/kapanış; dalga biçimli kesme sonra. | P2-02; ayrıntılı kesme P3-04 |
| Stil kaydetme; Şiir, Doğa, Tanıtım şablonları | Hareket ve yazı modeli oturduktan sonra. | Ertelendi; P3-01 |
| Geri al/yinele, otomatik kayıt, medyalı yedek, tutarlı çıktı | Geri alma ve otomatik kayıt öne alınır. Yedek çalışıyor; yeniden yapılandırma sonra. Tutarlı çıktı hata düzeltmesinin parçası. | P1-01; P3-02; P0 |

### Ek öneriler

| Öneri | Kaynak | Alınan karar |
|---|---|---|
| Toplu fotoğraf ekleme ve sürükle-bırak | Claude | Kabul; P1-02 |
| Süre kuralı ve toplam süre göstergesi | Claude | Kabul; mesaj P0-10, gösterge P1-02 |
| Yazı güvenli alanı ve okunabilirlik bandı | Claude | Kabul; P1-04 |
| Sahneleri müzik veya anlatım süresine sığdırma | Claude | P2-03 |
| Şiiri yapıştırıp dizelere bölme | Claude | P2-04 |
| Türkçe karakterleri kapsayan yerel fontlar | Claude | P2-05 |
| Dışa aktarma profilleri ve tahmini dosya boyutu | Claude | P2-06 |
| Büyük fotoğraflar için çalışma kopyaları | Claude | Ertelendi; P3-03 |
| Renk ve Netlik paneli | Yeni kullanıcı isteği | P2-07 |

### Kabul edilen tasarım kararları

1. Çapraz geçiş, "önceki sahneden çözülerek gel" adlı bir giriş seçeneğidir. Toplam süre değişmez.
2. Çoklu yazıda her yazı için başlangıç/bitiş zamanı, birkaç animasyon ve gölge/bant seçeneği yeterlidir.
3. Ses düzenleme aşamalı yapılır. Dalga biçimi üzerinde ayrıntılı kesme sonraya kalır.
4. Stil şablonları ve medya yedeğinin yeniden yapılandırılması ertelenir.
5. Toplu fotoğraf ekleme, süre göstergesi ve yazı güvenli alanı yapılır.
6. MP4 yalnızca yeni kare kare üretim hattıyla verilir. Gerçek zamanlı kayıt yalnızca desteklemeyen tarayıcıda, WebM için ve açık etiketle kalır.
7. H.264 profili için tercih sırası Main, sonra Constrained Baseline'dır. İlk raporda High önerilmişti; WhatsApp'ın belgesi Android istemcilerinin High profilini ve B-kareleri desteklemediğini söylediği için değiştirildi (bkz. 8.1).

---

## 4. P0 — Güvenilir ve kaliteli video çıktısı

### 4.1 Teşhis ve kanıtlar

Ölçümler 2026-11-11'de bu bilgisayarda yapıldı (Windows 11, Intel UHD Graphics, Chrome 157 ve Edge 157). Dosyaların kutu yapısı doğrudan baytlardan okundu. Kullanılan ölçüm betikleri geçici bir klasördeydi; kalıcı aracı P0-01 projeye ekler.

| Dosya | Görüntü | Ses | Yapı | Kare zamanlaması |
|---|---|---|---|---|
| `Downloads\İsimsiz proje.mp4` (11 804 840 bayt, 12,37 sn) | VP9, 1080 × 1920 | İz yok | Parçalı MP4, 5 parça; başlıkta toplam süre 0, iz süresi 3,4 sn | 348 kare, ortalama 28,1 kare/sn, 90 farklı kare süresi; 10. kareden sonra 793 ms donma |
| `test-results\two-minute.mp4` (67 230 527 bayt, 119,96 sn) | H.264 Constrained Baseline 4.0 | AAC-LC, 48 kHz, stereo | Parçalı MP4, 37 parça; başlıkta toplam süre 0 | 3520 kare, 578 farklı kare süresi; 66,7 ms'den uzun 27 aralık; 10. kareden sonra 2316 ms donma |
| Deneme: menüde "MP4", sessiz | VP9 | İz yok | Yukarıdaki ilk dosyayla aynı yapı | 10. kareden sonra 933 ms donma |
| Deneme: menüde "MP4", sesli | H.264 | Opus | Parçalı MP4 | Düzensiz |
| Deneme: menüde "MP4 (H.264 / AAC)" | H.264 Constrained Baseline 4.0 | AAC-LC | Parçalı MP4 | Düzensiz |

Bulgular:

- **B1 · Genel `video/mp4` seçeneği VP9 üretebiliyor.** [editor.js:193](editor.js#L193) menüye codec belirtmeyen `video/mp4` seçeneğini "MP4" adıyla koyuyor; [editor.js:227](editor.js#L227) bunu doğrudan kaydediciye veriyor. Chrome ve Edge bu durumda sessiz projede VP9, sesli projede H.264 + Opus seçiyor. İkisi de telefon ve WhatsApp için uygun değil.
- **B2 · Ad ve etiket içeriği denetlemiyor.** [editor.js:247](editor.js#L247) uzantıyı ve "MP4" etiketini yalnızca türde "mp4" geçmesine bakarak veriyor. Kapsayıcı gerçekten MP4 olduğu için uzantı kapsayıcıyla eşleşiyor; eşleşmeyen codec ve yapı.
- **B3 · Bütün MP4 çıktıları parçalı.** Doğru seçenekle üretilen dosyalar da parçalı MP4 yapısında.
- **B4 · Süre başlıkları yanlış.** Birkaç saniyeden uzun kayıtlarda başlıktaki toplam süre 0, iz süreleri yalnızca ilk parçanın süresi. Dosya tam olduğu hâlde başlığı bitmemiş bir kayda benziyor.
- **B5 · Her kayıtta başta donma var.** 10. kareden sonra 0,8–2,3 saniye görüntü donuyor; ilk sahnenin giriş animasyonu kayboluyor.
- **B6 · Kare aralıkları düzensiz.** Gerçek zamanlı kayıt sabit kare hızı veremiyor; iki dakikalık testte 27 geç kare var.
- **B7 · İstenen seviye çözünürlüğe uymuyor.** `avc1.42001f` Seviye 3.1'dir; 1080 × 1920 için Seviye 4.0 gerekir (68 × 120 = 8160 makroblok, sınır 8192). Chrome kayıt sırasında sessizce 4.0'a yükseltiyor.
- **B8 · Dosya yarım inmedi.** Dosya tam bir kutu sınırında bitiyor. Kod indirmeyi yalnızca kaydedici durduktan sonra başlatıyor; iptal ve hata yollarında indirme yok.
- **B9 · Testler sorunu yakalayamadı.** Çıktıyı yalnızca Chrome'da oynatıp süre, çözünürlük ve ses işaretlerine bakıyorlar. Chrome VP9'u da parçalı MP4'ü de oynatır.

### 4.2 Hedef çıktı

| Özellik | Değer |
|---|---|
| Kapsayıcı | Klasik (parçasız) MP4: önce `ftyp`, sonra `moov`, sonra `mdat`; `moof` yok |
| Görüntü | H.264, 1080 × 1920, sabit 30 kare/sn, B-kare yok |
| Profil | Main 4.0 (`avc1.4d0028`); desteklenmezse Constrained Baseline 4.0 (`avc1.42E028`) |
| Anahtar kare | İlk kare anahtar kare; aralık en çok 2 saniye (60 kare) |
| Veri hızı | Başlangıç değeri 6 Mbit/sn; P0-13 ölçümüyle kesinleşir |
| Ses | Projede ses varsa tek iz AAC-LC, 48 kHz, stereo, 160 kbit/sn (başlangıç değeri). Sessiz projede ses izi yok. |
| Süre | Başlıktaki süreler gerçek süreye eşit; kare sayısı = toplam süre × 30 (yuvarlanmış) |
| Ad ve tür | `.mp4` ve `video/mp4`; denetimden geçmeyen dosya indirilmez |
| İşleme | Tamamı cihazda; çalışma anında ağ isteği yok |

### 4.3 İşler

Önerilen sıra: P0-01, P0-02, P0-03, P0-10, P0-04, P0-05, P0-06, P0-08, P0-09, ardından 10 saniyelik testler (P0-T1, P0-T2) ve ilk gerçek cihaz denemesi (P0-C1, P0-C3, P0-C4). Sonra P0-07, P0-11 – P0-15, 4 dakikalık testler (P0-T3, P0-T4) ile P0-16 ve kalan cihaz testleri.

İlk gerçek cihaz denemesi 10 saniyelik testler geçer geçmez yapılır. WhatsApp yeni dosyayı da reddederse kalan işlere geçmeden plan yeniden değerlendirilir.

- [x] **P0-01 · MP4 yapı denetleyicisi**
  - **Amaç:** Çıktının gerçek kapsayıcısını, codec'ini, kare zamanlarını ve sürelerini baytlardan okuyan, tarayıcının oynatıcısından bağımsız bir araç. P0'daki bütün kabul koşullarının ölçü aletidir; aynı kod indirme öncesi denetimde de kullanılır (P0-08).
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Şunları raporlar: kutu sırası, marka listesi, izler (codec, profil, seviye, boyut, örnekleme hızı, kanal), kare sayısı, kare süresi dağılımı, en uzun aralık, anahtar kare konumları, B-kare varlığı, başlık süreleri ile gerçek süre, renk bilgisi, dosyanın kutu sınırında bitip bitmediği.
    - Genel `video/mp4` ile üretilen sessiz bir kaydı reddeder ve nedenlerini sayar: VP9, parçalı yapı, başlıkta süre 0, düzensiz kare.
    - `test-results\two-minute.mp4` için 4.1'deki değerleri verir: H.264 Constrained Baseline 4.0, AAC-LC 48 kHz stereo, 37 parça, 3520 kare.
    - `npm test` içinde çalışır; ağ ve ek kurulum gerektirmez.

- [x] **P0-02 · MP4 birleştirici kütüphanenin seçimi ve projeye yerel eklenmesi**
  - **Uygulama:** Mediabunny 1.65.2, klasik betik, 123.023 bayt. Lisans ve SHA-256 `vendor/README.md` içinde; doğrudan dosya açma ve yerel sunucu test edildi.
  - **Amaç:** Kodlanmış kareleri klasik MP4'e yazacak kodu, çalışma anında indirme olmadan sağlamak.
  - **Adaylar:** Mediabunny (MPL-2.0, bağımlılıksız, bakımı sürüyor, "Fast Start" MP4 yazabiliyor) önerilen adaydır. mp4-muxer (MIT) kullanımdan kaldırıldı ve bakımı yapılmıyor.
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Sürümü sabitlenmiş tek dosya proje içinde durur; lisans metni yanındadır.
    - README'de kaynak, sürüm, dosya özeti (SHA-256) ve varsa derleme komutu yazar.
    - `index.html` hem doğrudan açıldığında hem `npm start` ile açıldığında kütüphane yüklenir. Doğrudan açılışta modül betikleri yüklenmediği için klasik betik biçimi gerekir.
    - Test, sayfa yüklenirken ve dışa aktarma sırasında ağ isteği olmadığını doğrular.
    - Eklenen dosyanın boyutu bu belgeye yazılır.

- [x] **P0-03 · Cihazda H.264 ve AAC-LC desteğinin doğrulanması**
  - **Amaç:** Dışa aktarma başlamadan önce bu cihazın hedef biçimi gerçekten üretebildiğini görmek.
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Adaylar sırayla denenir: Main 4.0, sonra Constrained Baseline 4.0. Her aday hem destek sorgusuyla hem birkaç karelik deneme kodlamasıyla sınanır.
    - Kodlayıcının gerçekten ürettiği profil ve seviye okunur ve dışa aktarma penceresinde gösterilir.
    - Projede ses varsa AAC-LC 48 kHz stereo desteği doğrulanır. Destek yoksa MP4 sunulmaz; ses sessizce atılmaz.
    - Seviye 3.1 (`avc1.42001f`) koddan kaldırılır.
    - Bu bilgisayarda Chrome ve Edge'de denetim 2 saniyeden kısa sürer.

- [ ] **P0-04 · Kare kare görüntü üretimi**
  - **Durum (2026-11-12):** Uygulandı (`exporter.js`) ve 10 sn testlerinde doğrulandı: 300 eşit kare, ilk kare anahtar, B-kare yok, aynı çizim işlevi, iki dışa aktarmada aynı sonuç, ilk 2 saniyede donma yok. **Açık:** dışa aktarma sırasında başka sekmeye geçme testi yapılmadı; 4 dakikalık doğrulama yok.
  - **Amaç:** Gerçek zamanlı kayıt yerine her kareyi kendi anında (k/30 saniye) çizip kodlamak. Donma (B5) ve düzensiz kare (B6) böyle biter.
  - **Bağımlılık:** P0-02, P0-03.
  - **Kabul:**
    - Kare sayısı toplam süre × 30'a eşittir; bütün kare süreleri aynıdır.
    - İlk kare anahtar karedir; anahtar kare aralığı 60 kareyi geçmez; B-kare yoktur.
    - Çizim, önizlemenin kullandığı işlevle yapılır.
    - İlk sahnenin giriş animasyonu ilk kareden başlayarak çıktıda görünür.
    - Aynı proje iki kez dışa aktarıldığında kare sayısı ve süre aynıdır.
    - Dışa aktarma sırasında başka sekmeye geçmek bozuk dosya üretmez; işlem sürer ya da duraklayıp geri dönünce devam eder.

- [ ] **P0-05 · Kodlayıcı kuyruğu, bellek ve kaynak yönetimi**
  - **Durum (2026-11-12):** Kuyruk sınırı (en çok 8), kapatılmamış kare uyarısının olmaması ve bitiş/iptal/hata yollarında kapatma uygulandı ve test edildi. **Açık:** art arda üç dışa aktarmada bellek ölçümü (%10 kuralı) yapılmadı.
  - **Amaç:** 4 dakikalık üretimde belleğin denetimsiz büyümesini önlemek.
  - **Bağımlılık:** P0-04.
  - **Kabul:**
    - Kodlayıcı kuyruğu belirlenen sınırı (başlangıç değeri 8 kare) aşmaz; test en yüksek değeri kaydeder.
    - Her kare ve ses parçası kullanıldıktan hemen sonra kapatılır; tarayıcı konsolunda kapatılmamış kare uyarısı çıkmaz.
    - Bitişte, iptalde ve hatada kodlayıcılar kapatılır, geçici tuval ve bağlantılar bırakılır.
    - Art arda üç dışa aktarmadan sonra bellek, ilk dışa aktarma sonrasındaki düzeyi %10'dan fazla aşmaz.

- [ ] **P0-06 · Ses karışımı ve AAC-LC kodlama**
  - **Durum (2026-11-12):** Çevrimdışı karışım (`mixAudio`), AAC-LC 48 kHz stereo, kırpma yerine kısma, sessiz projede iz yok, iz başına başlangıç/açılış/kapanış parametreleri uygulandı. Tek iz, süre farkı ≤ 50 ms ve işaret konumları (± 80 ms) test edildi. **Açık:** ses düzeyinin önizlemeyle ± 1 dB eşleşmesi ve döngü ayarının çıktıda doğrulanması ölçülmedi.
  - **Amaç:** Anlatım, müzik ve klip seslerini çevrimdışı karıştırıp tek ses izine yazmak.
  - **Bağımlılık:** P0-02, P0-03.
  - **Kabul:**
    - Çıktıda tek iz vardır: AAC-LC, 48 kHz, stereo.
    - Ses süresi görüntü süresinden en çok 50 ms farklıdır.
    - Ses düzeyi ve döngü ayarları önizlemedekiyle aynı sonucu verir (işaret seslerinin tepe düzeyi ± 1 dB).
    - Karışım kırpılmaz. Tepe düzeyi sınırı aşarsa karışımın tamamı kısılır ve kullanıcıya bildirilir.
    - Sessiz projede ses izi yazılmaz.
    - Karıştırıcı, iz başına başlangıç zamanı ile açılış/kapanış sürelerini parametre olarak alır. Arayüzü P2-02 ekler; şimdilik varsayılan değerler kullanılır.

- [ ] **P0-07 · Video klip sahneleri**
  - **Durum (2026-11-12):** Kod var (`seekVideos`, `clipAudio`, ses çözülemezse onay sorusu) ama **hiç test edilmedi**: kare numarası gömülü yapay klip, klip sesi ve 10 sn klibin işlenme süresi ölçümü yok.
  - **Amaç:** Klip içeren projelerde de kare doğruluğunu ve sesi korumak.
  - **Bağımlılık:** P0-04, P0-06.
  - **Kabul:**
    - Her çıktı karesi kaynak klibin doğru anından alınır (± 1 kaynak kare). Test, kare numarası gömülü yapay bir kliple yapılır.
    - Klip sahneden kısaysa son kare tutulur ve klip sesi biter (bugünkü davranış).
    - Klip sesini açma/kapama ve düzey ayarı çıktıda geçerlidir.
    - Sesi çözülemeyen klipte dışa aktarma açık bir mesajla durur ya da kullanıcı onayıyla klip sessiz işlenir. Ses sessizce atılmaz.
    - 10 saniyelik bir klibin işlenme süresi 4.6'ya kaydedilir.

- [x] **P0-08 · MP4 yazımı, indirme öncesi denetim ve adlandırma** (2026-11-12: kutu sırası, başlık süreleri, renk bilgisi, indirme öncesi denetim, ad/tür ve durum satırı testlerle doğrulandı)
  - **Amaç:** Doğru başlıklı klasik MP4 üretmek; kapsayıcı, codec, tür ve uzantının birbiriyle eşleşmesini güvenceye almak (B2, B3, B4).
  - **Bağımlılık:** P0-01, P0-02, P0-04, P0-06.
  - **Kabul:**
    - Kutu sırası `ftyp`, `moov`, `mdat` biçimindedir; `moof` yoktur.
    - Başlıktaki toplam süre ve iz süreleri gerçek süreden en çok bir kare farklıdır.
    - Renk bilgisi, kodlayıcının bildirdiği değerlerle dosyaya yazılır.
    - İndirmeden önce P0-01 denetimi tarayıcıda çalışır. Denetim geçmezse indirme yapılmaz ve neden gösterilir.
    - Dosya türü `video/mp4`, adı `<proje adı>.mp4` olur.
    - Durum satırı dosyadan okunan gerçek değerleri yazar. Örnek: "MP4 · H.264 Main 4.0 + AAC-LC · 1080 × 1920 · 30 kare/sn · 7,7 MB". Sessiz projede "ses yok" yazar.

- [x] **P0-09 · İptal, hata ve desteklenmeyen tarayıcı** (2026-11-12: iptal 99–263 ms, yapay kodlayıcı hatası, kodlayıcısız sayfada mesaj + WebM yedeği testlerle doğrulandı)
  - **Amaç:** Yarım ya da yanlış biçimli dosyanın hiçbir koşulda inmemesi; kullanıcının ne olduğunu anlaması (B1).
  - **Bağımlılık:** P0-03, P0-04.
  - **Kabul:**
    - İptal bir saniye içinde durur; indirme olmaz; editör önceki konumuna döner; hemen yeniden dışa aktarılabilir.
    - Kodlayıcı hatası açık bir mesajla biter; indirme olmaz. Test hatayı yapay olarak üretir.
    - Genel `video/mp4` seçeneği ve gerçek zamanlı kayıtla MP4 üretimi kaldırılır.
    - Gerekli kodlayıcılar yoksa şu anlama gelen bir mesaj çıkar: "Bu tarayıcı telefon uyumlu MP4 üretemiyor. Güncel Chrome veya Edge kullanın." WebM, "yalnızca bilgisayarda oynatmak için" etiketiyle ayrı bir seçenek olarak kalır ve `.webm` adıyla iner.
    - Test, kodlayıcıların gizlendiği bir sayfada mesajın göründüğünü doğrular.

- [x] **P0-10 · Süre kuralı ve eski süre bilgilerinin güncellenmesi**
  - **Amaç:** Toplam süre 10–240 saniye dışındayken dışa aktarmayı açıklayıcı bir mesajla durdurmak.
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - 10 saniyeden kısa projede mesaj eksik süreyi söyler. Örnek: "Video en az 10 saniye olmalı. Şu an 7 saniye; 3 saniye daha ekleyin."
    - 240 saniyeden uzun projede mesaj fazlalığı söyler. Örnek: "Video en fazla 4 dakika olabilir. Şu an 04:12; 12 saniye kısaltın."
    - 10,0 ve 240,0 saniye kabul edilir; 9,9 ve 240,1 saniye engellenir. Karşılaştırma milisaniyeye yuvarlanarak yapılır.
    - Tek sahne 0,1 saniyeye kadar kısa olabilir. Düzenleme engellenmez; yalnızca dışa aktarma engellenir.
    - Şu eski bilgiler güncellenir: zaman çizelgesi alt bilgisi ("30 sn – 2 dk için hazır · Süre ve sahne sınırı yok", [index.html:38](index.html#L38)); dışa aktarma penceresindeki "işlem yaklaşık video süresi kadar sürer; bu sekmeyi açık ve görünür tut" notu ([index.html:47](index.html#L47)); README'deki dışa aktarma ve test anlatımı; sahne süresindeki 86 400 saniyelik üst sınır ([editor.js:32](editor.js#L32)); 120 saniyelik otomatik test.

**Görüntü kalitesi** (P0 kabulünün parçasıdır)

- [ ] **P0-11 · Kaynak fotoğrafın korunması**
  - **Durum (2026-11-12):** Kaydet/aç ve yedek dönüşünde SHA-256 korunuyor (workflow testi). **Açık:** dışa aktarmanın özgün çözünürlükten çizdiğini gösteren 4000 px ince desen testi yok.
  - **Amaç:** Tek kayıplı adımın son H.264 kodlaması olması; fotoğrafın arada yeniden sıkıştırılmaması.
  - **Mevcut:** Özgün dosya değiştirilmeden saklanıyor ve çizim özgün çözünürlükten yapılıyor. Bu iş davranışı testle güvenceye alır ve yeni hatta korur.
  - **Bağımlılık:** P0-04.
  - **Kabul:**
    - Kaydet/aç ve yedekle/geri yükle sonrasında medya dosyasının özeti (SHA-256) özgün dosyayla aynıdır.
    - Dışa aktarma her kareyi özgün çözünürlüklü kaynaktan çizer; arada JPEG ya da WebP'ye çevirme yoktur.
    - İleride önizleme için küçültülmüş kopya kullanılırsa (P3-03) dışa aktarma yine özgün dosyayı kullanır. Test: 4000 piksel genişliğindeki kaynakla üretilen karede ince çizgi deseni ayırt edilir.

- [ ] **P0-12 · Ölçekleme ve hareket netliği**
  - **Amaç:** Kadraj, ölçekleme ve animasyon sırasında gereksiz bulanıklığı ve titremeyi önlemek.
  - **Mevcut:** Çizimde ölçekleme kalitesi ayarlanmıyor; tarayıcının varsayılanı kullanılıyor.
  - **Bağımlılık:** P0-04.
  - **Kabul:**
    - Önizleme ve dışa aktarma aynı ölçekleme ayarını kullanır.
    - İnce çizgili test deseni 4000 × 6000'den 1080 × 1920'ye küçültüldüğünde belirgin hare oluşmaz.
    - Yavaş yakınlaştırmada art arda kareler arasında titreme, ölçülen eşiğin altında kalır (eşik ölçümle belirlenir).
    - 1080 × 1920 kaynak, yakınlaştırma 1 ve hareketsizken çıktıda bulanıklaşmaz: çözülen kare ile kaynak arasındaki benzerlik (PSNR) en az 38 dB'dir (başlangıç değeri).

- [ ] **P0-13 · Veri hızı kararı**
  - **Amaç:** 6 Mbit/sn'nin gerçek fotoğraf ve hareketlerle yeterli olup olmadığını ölçerek karar vermek.
  - **Bağımlılık:** P0-04, P0-08; kullanıcıdan temsili medya (bkz. 8.4).
  - **Yöntem:** Aynı 20–30 saniyelik gerçek proje 6, 8, 10 ve 12 Mbit/sn ile, donanım ve yazılım kodlayıcıyla üretilir. Çözülen kareler çizilen karelerle karşılaştırılır; anahtar kare çevresindeki kalite dalgalanması ölçülür; %100 büyütmede gözle bakılır; dosya boyutu ve süre kaydedilir.
  - **Kabul:**
    - Ölçüm tablosu bu belgeye eklenir.
    - Seçilen değerde ortalama PSNR en az 38 dB, en kötü kare en az 33 dB'dir (başlangıç değerleri).
    - Gökyüzü gibi yumuşak geçişlerde bantlanma ve durağan sahnede iki saniyede bir tekrarlayan "nabız" gözle fark edilmez.
    - Karar ve gerekçesi yazılır; 4.2 tablosu ve testlerdeki boyut sınırları seçilen değere göre güncellenir.

- [ ] **P0-14 · Renk tutarlılığı**
  - **Amaç:** Önizlemedeki renklerin çıktıda aynı görünmesi.
  - **Bağımlılık:** P0-08.
  - **Kabul:**
    - Altı düz renk alanı ve gri basamaklar içeren test kartı dışa aktarılır. Dosya Chrome'da çözüldüğünde her alan önizlemeden kanal başına en çok ± 6 sapar (0–255 ölçeğinde).
    - En koyu iki ve en açık iki gri basamak birbirinden ayırt edilir.
    - Dosyada renk bilgisi vardır ve kodlayıcının bildirdiğiyle aynıdır.
    - Telefon ekranındaki karşılaştırma ayrı bir gerçek cihaz testidir (P0-C6).

- [ ] **P0-15 · Düşük çözünürlük uyarısı**
  - **Amaç:** Kaynağın büyütüldüğü durumları kullanıcıya anlaşılır biçimde bildirmek.
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Her sahne için en yüksek büyütme oranı hesaplanır (kadraj, yakınlaştırma ve hareket birlikte).
    - Oran 1,25'i aşınca sahne kartında ve ayar panelinde uyarı görünür. Örnek: "Bu fotoğraf %160 büyütülüyor; videoda yumuşak görünebilir." Oran 2'yi aşınca uyarı belirginleşir. Eşikler başlangıç değeridir.
    - Yakınlaştırma değiştikçe uyarı anında güncellenir.
    - Dışa aktarma penceresi etkilenen sahne sayısını söyler; dışa aktarmayı engellemez.
    - Test: 540 × 960 fotoğrafta uyarı çıkar; 2160 × 3840 fotoğrafta çıkmaz.

- [ ] **P0-16 · Performans ve bellek ölçümü**
  - **Amaç:** Süre ve bellek hedeflerini bu bilgisayarda ölçüp kaydetmek.
  - **Bağımlılık:** P0-T1 – P0-T4.
  - **Kabul:**
    - 4.6'daki tablo ölçümlerle doldurulur.
    - 4 dakikalık üretim sırasında sekmenin en yüksek bellek kullanımı ölçülür.
    - Bellek P0 testlerini engelliyorsa P3'teki kural uygulanır ve nedeni bu belgeye yazılır.

### 4.4 Masaüstü kabul testleri

**Test projeleri**

- **Proje A (10 sn):** Dört fotoğraf (2 + 3 + 2,5 + 2,5 sn). Her sahnede yazı; ilk sahnede belirme girişi ve büyütme hareketi, diğerlerinde kaydırma. Sesli sürümde 0,1 / 5,0 / 9,5. saniyelerde işaret sesi olan anlatım ve döngülü müzik. Sessiz sürümde hiç ses yok.
- **Proje B (240 sn):** 40 fotoğraf (her biri 5,75 sn) ve 10 saniyelik bir klip. Sesli sürümde 0,1 / 60 / 120 / 180 / 239. saniyelerde işaret sesi olan anlatım, döngülü müzik ve klip sesi. Sessiz sürümde hiç ses yok; klip sesi kapalı.

**Ortak koşullar** (dört test için)

1. **Yapı:** Kutu sırası `ftyp`, `moov`, `mdat`; `moof` yok; dosya kutu sınırında bitiyor.
2. **Görüntü izi:** H.264 Main ya da Constrained Baseline 4.0, 1080 × 1920, B-kare yok.
3. **Ses izi:** Sesli testte tek iz AAC-LC 48 kHz stereo. Sessiz testte ses izi yok.
4. **Kare:** Bütün kare süreleri eşit; ilk kare anahtar kare; anahtar kare aralığı en çok 60 kare.
5. **Donma:** Hareketli sahnede art arda çözülen iki kare aynı değil. İlk iki saniye ayrıca denetlenir.
6. **Önizleme eşliği:** Seçilen anlarda çözülen kare, önizlemenin o andaki karesiyle eşleşir (yazı konumu ve hareket durumu aynı).
7. **İleri/geri sarma:** Bağımsız oynatıcıda son saniye dahil 20 rastgele konuma ileri ve geri atlanır. Her atlama bir saniye içinde biter ve o ana ait kare gösterilir.
8. **Ses senkronu (sesli testler):** İşaret sesleri beklenen andan en çok ± 80 ms sapar.
9. **Ağ:** Dışa aktarma sırasında ağ isteği yok.
10. **Tarayıcı:** Chrome ve Edge'de aynı sonuç.
11. **Windows oynatıcısı:** Dosya Windows'un kendi medya oynatıcısında açılır ve süresi doğru görünür.

**Testler**

- [ ] **P0-T1 · 10 saniye, sesli** *(Chrome ve Edge'de geçti; yalnızca 11. ortak koşul — Windows'un kendi oynatıcısında açma — denenmediği için kutu boş)* — Tam 300 kare; süre 10,00 ± 0,05 sn; önizleme eşliği 1, 5 ve 9,9. saniyede; dosya boyutu veri hızı × süre × 1,10'u geçmez (6 Mbit/sn'de 8,5 MB).
- [ ] **P0-T2 · 10 saniye, sessiz** *(Chrome ve Edge'de geçti; Windows oynatıcısı koşulu açık)* — P0-T1 ile aynı; ses izi yok; durum satırı "ses yok" yazar.
- [ ] **P0-T3 · 4 dakika, sesli** — Tam 7200 kare; süre 240,0 ± 0,1 sn; 239. saniyedeki işaret ± 80 ms içinde (birikimli kayma yok); önizleme eşliği 1, 120 ve 239. saniyede; sekme çökmez; ayrı bir denemede iptal çalışır ve indirme olmaz; dosya boyutu sınırı geçmez (6 Mbit/sn'de 203 MB).
- [ ] **P0-T4 · 4 dakika, sessiz** — P0-T3 ile aynı; ses izi yok.

### 4.5 Gerçek cihaz testleri

**Durum: P0-C1 – P0-C6 ve P0-C0b BEKLİYOR; yalnızca tanı denemesi P0-C0a yapıldı.** Bu maddeler yalnızca telefonda yapılan denemeyle işaretlenir. Her deneme için cihaz modeli, işletim sistemi sürümü, WhatsApp sürümü, tarih ve sonuç kaydedilir.

- [ ] **P0-C1 · Telefon Galerisi, 10 saniye (sesli ve sessiz)** — BEKLİYOR · gerçek cihaz. Dosya açılır; dik oynar; süre 0:10 görünür; sesli dosyada ses duyulur; ileri/geri sarma çalışır; ilk saniyede donma yoktur.
- [ ] **P0-C2 · Telefon Galerisi, 4 dakika (sesli ve sessiz)** — BEKLİYOR · gerçek cihaz. Dosya açılır; süre 4:00 görünür; sona sarıldığında görüntü ve ses eşlidir.
- [ ] **P0-C3 · WhatsApp, telefondan gönderim, 10 saniye (sesli ve sessiz)** — BEKLİYOR · gerçek cihaz. Dosya belge olarak değil video olarak gider; biçim uyarısı çıkmaz; alıcıda küçük resim görünür ve video oynar; sesli dosyada ses duyulur.
- [ ] **P0-C4 · WhatsApp, bilgisayardan gönderim, 10 saniye (sesli ve sessiz)** — BEKLİYOR · gerçek cihaz. Dosya WhatsApp Masaüstü uygulamasıyla gönderilir; telefonda indirilir ve P0-C3'teki koşullarla açılır. "Bu dosya olağan dışı bir formatta gönderilmiş" uyarısı çıkmaz. Hatanın görüldüğü yol budur (bkz. 8.1); bu yüzden asıl geçiş ölçütü bu maddedir.
- [ ] **P0-C5 · WhatsApp, 4 dakika, sesli** — BEKLİYOR · gerçek cihaz. Dosya gider ve alıcıda sonuna kadar sesli oynar. WhatsApp'ın videoyu yeniden sıkıştırması kabul edilir. Boyut ya da süre nedeniyle reddedilirse sınır kaydedilir ve küçük dosya profilinin (P2-06) öne alınıp alınmayacağına karar verilir.
- [ ] **P0-C6 · Renk ve netlik, gözle** — BEKLİYOR · gerçek cihaz. Telefon ekranında video, önizlemenin ekran görüntüsüyle yan yana karşılaştırılır; belirgin renk kayması ya da bulanıklık yoktur.

İsteğe bağlı tanı denemeleri (kod değişikliği gerektirmez; P0'ı engellemez):

- [x] **P0-C0a** — YAPILDI · gerçek cihaz (2026-11-11, Redmi 5G, kullanıcı bildirimi). Mevcut `İsimsiz proje.mp4` telefonda açılıyor mu? **Sonuç: açılıyor.** Dosya e-postayla gönderildi ve telefonda sorunsuz açıldı. Hangi uygulamada açıldığı ve ileri/geri sarmanın denenip denenmediği kaydedilmedi.
- [ ] **P0-C0b** — BEKLİYOR · gerçek cihaz. Bugünkü editörde menünün ilk seçeneğiyle ("MP4 (H.264 / AAC)") indirilen sesli dosya WhatsApp'ta açılıyor mu? Sonuç, parçalı yapının tek başına engel olup olmadığını gösterir.

### 4.6 Performans ve bellek (yalnızca bu bilgisayar)

Aşağıdaki değerler bu bilgisayara aittir: Windows 11, Intel UHD Graphics, Chrome 157 ve Edge 157. Başka cihazlarda, özellikle telefonlarda, aynı hız ve bellek davranışı garanti değildir.

**Ön ölçüm (2026-11-11):** yalnızca kodlayıcı hızı; 150 yapay kare, 1080 × 1920, 6 Mbit/sn. Gerçek fotoğraf çizimi ve ses bu ölçüme dahil değildir.

| Tarayıcı | Kodlayıcı | Kare/sn | Gerçek zamana oranı |
|---|---|---|---|
| Chrome 157 | Donanım, High 4.0 | 114,7 | 3,8 kat |
| Chrome 157 | Yazılım, High 4.0 | 91,9 | 3,1 kat |
| Chrome 157 | Yazılım, Constrained Baseline 4.0 | 90,0 | 3,0 kat |
| Edge 157 | Donanım, High 4.0 | 121,9 | 4,1 kat |
| Edge 157 | Yazılım, High 4.0 | 86,6 | 2,9 kat |
| Edge 157 | Yazılım, Constrained Baseline 4.0 | 91,7 | 3,1 kat |

Main 4.0 için destek doğrulandı; hızı henüz ölçülmedi.

**Hedefler ve ölçümler**

| Ölçü | Hedef | Ölçüm |
|---|---|---|
| 10 saniyelik dışa aktarma süresi (P0-T1, P0-T2) | En çok 15 sn | Chrome: 5,2 / 5,2 sn (sessiz / sesli), Edge: 8,3 / 6,0 sn; 2026-11-12 tekrar: Chrome 3,5 / 3,4 sn. Hedefin altında |
| 4 dakikalık dışa aktarma süresi (P0-T3, P0-T4) | En çok 240 sn; amaç 150 sn | Henüz ölçülmedi |
| 10 saniyelik klibin işlenme süresi (P0-07) | Kaydedilecek | Henüz ölçülmedi |
| 4 dakikalık üretimde en yüksek bellek | En çok 1,5 GB (başlangıç değeri) | Henüz ölçülmedi |

Karşılaştırma için: bugünkü gerçek zamanlı kayıtta 4 dakikalık video 4 dakika sürer ve sekmenin görünür kalması gerekir.

---

## 5. P1 — İlk geliştirme grubu

Özgün bağımlılık P0 idi. Kullanıcının 2026-11-11 tarihli “WhatsApp iyileştirmelerini sonra yapacağız; ana projeye devam” talimatıyla, masaüstü dışa aktarma doğrulamasından sonra P1-01 ve P1-02 öne alındı. Gerçek cihaz/WhatsApp işleri beklemeye devam eder.

- [x] **P1-01 · Geri al/yinele ve otomatik kayıt**
  - **Amaç:** Her düzenlemenin geri alınabilmesi; sekme kapansa da emeğin kaybolmaması.
  - **Bağımlılık:** P0.
  - **Kabul:**
    - Düğmelerle ve Ctrl+Z / Ctrl+Y ile çalışır. Art arda 50 düzenleme geri alındığında proje başlangıç durumuyla birebir aynıdır; yinele ile son duruma döner.
    - Geçmiş yalnızca proje ayarlarını tutar. Medya dosyaları geri alma adımlarında çoğaltılmaz; test, geçmiş kayıtlarında dosya verisi bulunmadığını doğrular.
    - Silinen sahne geri alındığında medyasıyla, yeniden dosya seçmeye gerek kalmadan geri gelir.
    - Bir kaydırıcıyı sürüklemek tek adım sayılır. Geçmiş en az 100 adım tutar.
    - Değişiklikten sonra en geç 3 saniye içinde otomatik kayıt yapılır ve durum yazısı bunu gösterir.
    - Yazı gibi küçük bir değişikliğin otomatik kaydı medya dosyalarını yeniden yazmaz; test, yazılan kayıtları sayar.
    - Sekme kaydetmeden kapatılıp yeniden açıldığında son durum geri yüklenir.
    - Bugünkü biçimle kaydedilmiş projeler açılmaya devam eder.

- [x] **P1-02 · Toplu fotoğraf ekleme, sürükle-bırak, kenardan süre ayarı ve toplam süre göstergesi**
  - **Amaç:** Çok fotoğraflı bir videonun kurgusunu dakikalar içinde kurmak.
  - **Mevcut:** Dosya seçici tek dosya alıyor ([index.html:42](index.html#L42)); süre yalnızca sayı kutusundan değişiyor.
  - **Bağımlılık:** P1-01 (toplu eklemenin tek adımda geri alınması için), P0-10.
  - **Kabul:**
    - Dosya seçicide 30 fotoğraf seçildiğinde 30 sahne, dosya adına göre sıralı ve tek işlemle eklenir. Tek geri alma hepsini kaldırır.
    - Dosyalar zaman çizelgesine ya da önizlemeye sürüklenip bırakılarak eklenir.
    - Desteklenmeyen dosyalar tek bir özet mesajla bildirilir; diğerleri yine eklenir.
    - Sahne kartının kenarı sürüklenerek süre 0,1 saniyelik adımlarla değişir; toplam süre sürükleme sırasında güncellenir. Tutamak dokunmatik ekranda da kullanılabilir. Sayı kutusu kalır.
    - Toplam süre göstergesi her zaman görünür ("01:42 / 04:00"). 10 saniyenin altında ve 240 saniyenin üstünde uyarı durumuna geçer ve farkı söyler.
    - Test: gösterge 9,9 / 10,0 / 240,0 / 240,1 saniyede doğru durumu gösterir.

- [ ] **P1-03 · Başlangıç/bitiş kadrajı ve çapraz geçiş**
  - **Amaç:** Fotoğrafın hangi kısmının, hangi hareketle görüneceğini kullanıcının belirlemesi; sahnelerin yumuşak bağlanması.
  - **Bağımlılık:** P1-01.
  - **Kabul:**
    - Önizlemede "Başlangıç" ve "Bitiş" kadrajı ayrı ayrı seçilir; görüntü sürüklenerek kaydırılır, tekerlek ya da iki parmakla yakınlaştırılır. Sahne boyunca kadraj başlangıçtan bitişe ilerler.
    - Hazır hareketler (büyüt, küçült, kaydır) iki kadrajı dolduran kısayollar olarak kalır. "Sabit" seçeneği iki kadrajı eşitler.
    - Yazıyı önizlemede sürükleme çalışmaya devam eder.
    - Eski projeler açıldığında başlangıç, orta ve bitiş kareleri eskisiyle aynı görünür.
    - "Önceki sahneden çözülerek gel" girişi seçildiğinde, giriş süresi boyunca önceki sahne son durumuyla altta kalır ve yeni sahne üstünde belirir. Geçişin ortasındaki kare iki sahnenin karışımıdır.
    - Çapraz geçiş açılıp kapatıldığında toplam süre ve dışa aktarılan kare sayısı değişmez.
    - İlk sahnede bu seçenek sunulmaz.
    - Önizleme ile dışa aktarılan kareler üç örnek anda eşleşir.

- [ ] **P1-04 · Birden fazla yazı, zamanlama, okunabilirlik ve güvenli alan**
  - **Amaç:** Şiir ve anlatımda dizelerin ayrı ayrı, kendi zamanında ve okunaklı görünmesi.
  - **Bağımlılık:** P1-01, P1-03 (önizlemedeki sürükleme davranışı ortak).
  - **Kabul:**
    - Bir sahneye birden fazla yazı eklenir (başlangıç değeri: en çok 6). Yazı önizlemede tıklanarak seçilir ve sürüklenir.
    - Her yazının kendi başlangıç ve bitiş zamanı vardır (sahneye göre, 0,1 saniyelik adımlarla). Sahne kısaltılırsa zamanlar sahneye sığdırılır.
    - Her yazı için animasyon seçilir: anında, belirme/kaybolma, yükselerek belirme.
    - Her yazı için gölge (kapalı / hafif / güçlü) ya da yazı arkasında yarı saydam okunabilirlik bandı seçilir.
    - Test: farklı zamanlı üç yazıda, verilen anda yalnızca zamanı gelen yazılar görünür; belirmenin ortasında yazı yaklaşık yarı saydamdır.
    - Güvenli alan kılavuzu önizlemede açılıp kapatılır ve dışa aktarılan videoda görünmez. Kılavuzun dışına taşan yazı için engellemeyen bir uyarı çıkar. Oranlar başlangıç değeridir (bkz. 8.2).
    - Görüntünün opaklık, filtre ve renk ayarları yazıyı etkilemez.
    - Eski projelerdeki tek yazı aynı görünümle açılır.

- [x] **P1-05 · Akan şiir (uzun yazının alttan yazılıp yukarı akması)** — YAPILDI (2026-11-12); ayrıntı yukarıdaki "Akan şiir" maddesinde. Aşağıdaki kabul listesi başlangıç önerisidir.
  - **Ölçüm (2026-11-12, 40 sn'lik sahne, alt konum, 1080 × 1920):** Yazı 20 satıra kadar çerçeveye sığıyor; blok alttan yukarı büyüyor. **24 satır ve üstünde blok çerçeveyi aşıyor ve hem üstten hem alttan kesiliyor** (üst satır 0'a, alt satır 1919'a dayanıyor); taşan dizeler görünmez. Yani bugün yazı yukarıdan kayıp kaybolmuyor, akmıyor. Daktilo girişi bütün bloğu **son konumunda** hazır tutup harfleri bloğun **üstünden aşağı** doğru açıyor; alttan yazılıp yukarı itilme yok. Daktilo/giriş süresi kaydırıcısı en çok **5 sn**; 40 sn'lik sahnede bütün şiir en çok 5 sn'de yazılıyor (hız sahne süresine bağlanamıyor).
  - **Amaç:** Uzun şiiri tek sahnede, kıta kıta alttan yazıp önceki satırları yukarı iterek ve üstte solduararak akıtmak.
  - **Bağımlılık:** P1-04'teki yazı zamanlama modeli ile ortak; tek yazı üzerinde de çalışabilir.
  - **Kabul (başlandığında ayrıntılandırılır):**
    - "Akan yazı" seçeneği: yazı alt güvenli çizgiden başlar; yeni satırlar altta yazılır, önceki satırlar yumuşakça yukarı kayar; üst güvenli çizgiye yaklaşan satırlar solarak kaybolur. Hiçbir satır çerçeve dışına kesilmez.
    - Yazma hızı harf/sn ya da "sahne süresine yay" olarak seçilir; 40 sn'lik sahnede şiir tüm süreye dağılabilir (5 sn sınırı kalkar).
    - Kıta sonunda (boş satır) kısa duraklama.
    - Kaç satırın aynı anda görüneceği otomatik (yazı boyutu ve güvenli alana göre) ve elle ayarlanabilir.
    - Önizleme ile dışa aktarılan kare 3 örnek anda eşleşir; 60 satırlık metinde hiçbir satır kesilmez; eski projeler aynı görünümle açılır.

---

## 6. P2 — Sonraki tur

- [ ] **P2-01 · Önizlemeyi büyütme ve yerleşim iyileştirmeleri**
  - **Amaç:** Dikey önizlemenin ekranın ana öğesi olması.
  - **Bağımlılık:** P1-03, P1-04 (önizlemede yapılan işlemler belli olduktan sonra).
  - **Kabul:** 1440 × 1080 pencerede önizleme tuvali en az 560 piksel yüksekliğindedir (bugün yaklaşık 436) ve zaman çizelgesi kaydırmadan görünür. Telefonda yatay taşma olmaz.

- [ ] **P2-02 · Ses başlangıcı, yumuşak açılış/kapanış ve video sonunda sesi kısma**
  - **Amaç:** Müziğin ve anlatımın istenen anda başlaması, sert kesilmemesi.
  - **Bağımlılık:** P0-06.
  - **Kabul:** Her ses şeridi için başlangıç zamanı, açılış ve kapanış süresi ayarlanır. Video sonunda müzik kendiliğinden kısılır (başlangıç değeri 2 sn; kapatılabilir). Dışa aktarılan seste başlangıç zamanı ± 20 ms doğrudur; son 0,1 saniyenin düzeyi tam düzeyin en az 40 dB altındadır; bitişte tıkırtı yoktur. Önizleme ve çıktı aynıdır.

- [ ] **P2-03 · Sahneleri müzik veya anlatım süresine sığdırma**
  - **Amaç:** Süre hesabını elle yapmamak.
  - **Bağımlılık:** P1-01, P1-02.
  - **Kabul:** Tek komutla fotoğraf ve başlık sahnelerinin süreleri, toplam süre seçilen sesin süresine ± 0,1 saniye eşit olacak biçimde dağıtılır. Klip sahnelerinin süresi değişmez. Sonuç 10–240 saniye dışına çıkacaksa uyarı verilir. İşlem tek adımda geri alınır.

- [ ] **P2-04 · Şiiri yapıştırıp dizelere bölme**
  - **Amaç:** Şiir videosunu metinden hızla kurmak.
  - **Bağımlılık:** P1-04.
  - **Kabul:** Yapıştırılan metin, seçime göre "her kıta bir sahne" ya da "her dize sırayla beliren bir yazı" olarak bölünür. Boş satır kıta sınırıdır. Dizelerin zamanı sahneye eşit dağıtılır ve sonradan değiştirilebilir. Türkçe karakterler korunur. Test: üç kıtalık, 12 dizelik şiir üç sahne ve dörder zamanlı yazı üretir. İşlem tek adımda geri alınır.

- [ ] **P2-05 · Türkçe karakterleri kapsayan yerel fontlar ve lisans kontrolü**
  - **Amaç:** Yazının her cihazda aynı görünmesi; şiire uygun yazı tipleri.
  - **Mevcut:** Üç yazı tipi Windows sistem fontlarına dayanıyor ([editor.js:10](editor.js#L10)).
  - **Bağımlılık:** P1-04.
  - **Kabul:** Dört ya da beş yazı tipi proje içinde durur; her biri ğ, ü, ş, ı, İ, ö, ç ve şapkalı harfleri içerir. Her fontun lisansı denetlenmiş ve lisans metni projeye eklenmiştir. Fontlar çizimden ve dışa aktarmadan önce yüklenmiş olur. `index.html` doğrudan açıldığında da yüklenirler. Ağ isteği yoktur. Chrome ve Edge'de aynı yazı aynı piksellerle çizilir. Eski projelerdeki yazı tipi seçimleri yeni fontlara eşlenir.

- [ ] **P2-06 · Dışa aktarma profilleri ve tahmini dosya boyutu**
  - **Amaç:** Paylaşmadan önce dosya boyutunu bilmek; gerektiğinde küçük dosya üretmek.
  - **Bağımlılık:** P0-13.
  - **Kabul:** İki profil vardır: "Telefon / WhatsApp (1080 × 1920)" ve "Küçük dosya (720 × 1280)". Dışa aktarmadan önce tahmini boyut gösterilir; gerçek boyut tahminden en çok %15 sapar. Küçük dosya profili P0-T1 – P0-T4'teki yapı koşullarını sağlar.

- [ ] **P2-07 · Renk ve Netlik paneli** (yeni kullanıcı isteği)
  - **Amaç:** Her sahnenin görüntüsünü bağımsız, ölçülü ve geri alınabilir biçimde iyileştirmek.
  - **Mevcut:** Parlaklık, kontrast ve filtre (Orijinal / Siyah-beyaz / Eski film) var. Bu ayarlar yeni panele taşınır ve genişletilir.
  - **Bağımlılık:** P0-11, P0-12, P0-14, P1-01.
  - **Kabul:**
    - Her sahnede bağımsız ayarlar: parlaklık/pozlama, kontrast, doygunluk, doğal canlılık, sıcaklık ve ölçülü keskinlik. Bir sahnedeki değişiklik diğer sahneleri etkilemez.
    - Hazır görünümler: Orijinal, Doğal Canlı, Sıcak Sonbahar, Siyah Beyaz. Görünüm kaydırıcıları doldurur; kullanıcı sonradan ince ayar yapabilir. Mevcut "Eski film" seçeneği korunur (kaldırılması ayrı bir karar gerektirir).
    - "Önce/sonra" karşılaştırması ve tek tıkla sıfırlama vardır.
    - Ayarlar yalnızca görüntüye uygulanır; yazının rengi değişmez (piksel testiyle doğrulanır).
    - Önizleme ve dışa aktarma aynı görüntü işleme işlevini kullanır. Aynı andaki önizleme karesi ile kodlanmadan önceki dışa aktarma karesi birebir aynıdır.
    - Eski projelerdeki parlaklık, kontrast ve filtre değerleri aynı görünümle açılır.
    - Ten rengi testi: portre test görüntüsünde doğal canlılık en yüksekteyken ten bölgesinde renk tonu en çok 4° kayar, doygunluk en çok %15 artar (başlangıç değerleri).
    - Beyaz testi: açık tonlu test görüntüsünde hazır görünümler, tam beyaza yeni düşen piksellerin oranını %0,5'ten fazla artırmaz (başlangıç değeri).
    - Keskinlik testi: basamak kenarlı test deseninde en yüksek keskinlikte kenar taşması (hale) kenar farkının %10'unu geçmez (başlangıç değeri).
    - Arayüz metinleri kayıp ayrıntının geri geleceği izlenimi vermez. Keskinlik açıklaması: "Kenarları belirginleştirir; bulanık ya da küçük fotoğraftaki kayıp ayrıntıyı geri getirmez."
    - Panel açıkken dışa aktarma süresi 4.6'daki hedefleri aşmaz.
  - **Not:** Doğal canlılık, sıcaklık ve keskinlik tarayıcının hazır tuval filtreleriyle yapılamaz; kendi görüntü işleme adımımız gerekir. Yöntem (ekran kartı ya da piksel işlemi) bu işin başında ölçülerek seçilir.

---

## 7. P3 — Ertelenenler

- [ ] **P3-01 · Stil kaydetme ve hazır şablonlar (Şiir, Doğa, Tanıtım)**
  - **Erteleme nedeni:** Şablonlar hareket ve yazı modeline dayanır; P1-03 ve P1-04 oturmadan yapılırsa yeniden yazılır.
  - **Bağımlılık:** P1-03, P1-04, P2-07.
  - **Kabul (başlandığında ayrıntılandırılır):** Bir sahnenin yazı ve hareket ayarları stil olarak kaydedilir ve başka sahnelere uygulanır. Üç şablon boş projeye uygulanabilir.

- [ ] **P3-02 · Medyasıyla proje yedeğinin büyük dosyalar için yeniden yapılandırılması**
  - **Erteleme nedeni:** Bugünkü yedek çalışıyor. Medyayı tek bir metin dosyasına gömdüğü için video klipli uzun projelerde zorlanabilir; henüz sorun gözlenmedi.
  - **Bağımlılık:** Yok.
  - **Kabul (başlandığında ayrıntılandırılır):** 1 GB medyalı proje yedeklenir ve geri açılır; eski `.mavikadraj` dosyaları açılmaya devam eder.

- [ ] **P3-03 · Büyük fotoğraflar için çalışma kopyaları**
  - **Erteleme nedeni:** Masaüstünde henüz bellek sorunu ölçülmedi.
  - **Bağımlılık:** P0-11 (dışa aktarma her zaman özgün dosyayı kullanır).
  - **Kabul (başlandığında ayrıntılandırılır):** 60 büyük fotoğraflı projede önizleme akıcı kalır; dışa aktarılan karelerin netliği çalışma kopyası olmayan durumla aynıdır.

- [ ] **P3-04 · Dalga biçimi üzerinde ayrıntılı ses kesme**
  - **Erteleme nedeni:** Arayüzü pahalıdır; P2-02 çoğu ihtiyacı karşılar.
  - **Bağımlılık:** P2-02.
  - **Kabul (başlandığında ayrıntılandırılır):** Ses şeridinde dalga biçimi görünür; baştan ve sondan kırpma 0,1 saniye doğrulukla yapılır.

**Öne çekme kuralı:** P0-16 ölçümleri belleğin P0 testlerini engellediğini gösterirse (sekme çöküyor, bellek hatası veriyor ya da 4 dakikalık test tamamlanamıyor), gerekli bellek iyileştirmesi P0 bağımlılığı olarak öne alınır. Hangi iyileştirmenin (çalışma kopyaları, çıktının diske yazılarak üretilmesi ya da başka bir önlem) neden seçildiği, ölçüm değerleriyle birlikte bu belgeye yazılır.

---

## 8. Kesin bulgular, varsayımlar ve bekleyenler

### 8.1 Kesin bulgular

Dosyadan, koddan, ölçümden, birincil kaynaktan ya da kullanıcının gerçek cihazdaki gözleminden gelenler:

- 4.1'deki tablo ve B1 – B9 bulguları.
- **Kullanıcı gözlemi (2026-11-11, gerçek cihaz):** Telefon Android, Redmi 5G (kullanıcının yazdığı biçimiyle; tam model adı ve WhatsApp sürümü kaydedilmedi). `İsimsiz proje.mp4` bilgisayardan WhatsApp Masaüstü uygulamasıyla gönderildi. Telefonda WhatsApp dosyayı açmıyor ve indirmiyor; aynı dosya bilgisayarda oynuyor. Dosya telefonun belleğine hiç inmediği için Galeri denemesi yapılamadı.
- **Telefondaki uyarının tam metni (ekran görüntüsünden):** "Bu dosya olağan dışı bir formatta gönderilmiş. Bu durum, dosyanın tehlikeli veya bozuk olduğunu ya da başka nedenlerle WhatsApp'ta desteklenmediğini gösteriyor olabilir. Güvenlik önlemleri nedeniyle bu dosya açılamaz." Uyarı, WhatsApp'ın dosyayı açmadan önce yaptığı biçim denetiminden geliyor; hangi özelliğin reddedildiğini söylemiyor.
- **Kullanıcı gözlemi (2026-11-11, gerçek cihaz):** Aynı video e-postayla gönderildiğinde telefonda sorunsuz açıldı. Demek ki telefon dosyayı oynatabiliyor; engel yalnızca WhatsApp'ın biçim denetimi.
- Bu bilgisayarda Chrome 157 ve Edge 157, 1080 × 1920'de H.264 Main ve Constrained Baseline 4.0 kodlamayı (donanım ve yazılım) ve AAC-LC kodlamayı (44,1 ve 48 kHz) destekliyor. Seviye 3.1 bu çözünürlükte desteklenmiyor.
- İki tarayıcıda da editörün beş biçim seçeneğinin hepsi destekleniyor; menüde ilk ve varsayılan seçenek "MP4 (H.264 / AAC)".
- Özgün medya dosyaları değiştirilmeden saklanıyor; çizim özgün çözünürlükten yapılıyor.
- Meta'nın WhatsApp Business Platform belgesi (2026-11-11'de okundu) video için şunları söylüyor: yalnızca H.264 görüntü ve AAC ses desteklenir; tek ses izi ya da sessiz olabilir; kodlamada B-karesiz Main ya da Baseline profili önerilir; High profili ve B-kareler Android WhatsApp istemcilerinde desteklenmez; en büyük boyut 16 MB. Bu belge işletme hesaplarının kullandığı arayüz içindir.
- Mediabunny MPL-2.0 lisanslıdır, bağımlılığı yoktur ve "Fast Start" MP4 yazabildiğini belirtir. mp4-muxer kullanımdan kaldırılmıştır.

### 8.2 Varsayımlar

Henüz doğrulanmadı; ilgili iş ya da test sırasında netleşecek:

- WhatsApp uyarısının ana nedeni VP9'dur; parçalı yapı ikinci bir engel olabilir. Tek örnekle ikisi birbirinden ayrılamadı (P0-C0b, P0-C3).
- `İsimsiz proje.mp4` menüden ikinci "MP4" seçeneğiyle ve sessiz bir projeyle üretildi. Dosyanın yapısı bununla birebir uyuşuyor; seçimin kendisi gözlenmedi.
- WhatsApp'ın telefon uygulaması, işletme belgesindeki kurallarla aynı denetimi yapıyor. Uygulamanın kendi denetimi yayımlanmış değil.
- 16 MB sınırı telefon uygulamasında aynı biçimde geçerli olmayabilir; uygulama büyük videoyu kendisi sıkıştırıyor olabilir (P0-C5).
- E-postayla gönderilen videonun `İsimsiz proje.mp4` ile aynı dosya olduğu varsayıldı (P0-C0a).
- Alıcılar arasında iPhone kullanan olursa mevcut VP9 dosyası orada büyük olasılıkla oynamaz.
- WhatsApp Masaüstü uygulaması videoyu yeniden kodlamadan iletiyor. Doğruysa dosyanın kendisi kurallara uymak zorundadır (P0-C4).
- Bilgisayardan "video" olarak gönderimde boyut sınırı 4 dakikalık dosyayı engelleyebilir; güncel sınır doğrulanmadı (P0-C5).
- Gerçek fotoğraflarla dışa aktarma hızı, yapay karelerle ölçülen kodlayıcı hızından düşük olacaktır; ne kadar düşük olacağı bilinmiyor (P0-16).
- Yaklaşık 185 MB'lık çıktı masaüstünde bellekte tutulabilir (P0-16).
- Telefon tarayıcısında H.264 ve AAC kodlayıcı desteği vardır. Editörün telefonda nasıl açılacağı da belirlenmedi; bu kodlayıcılar güvenli bağlantı gerektirir.
- Güvenli alan oranları için başlangıç değeri: üstten %10, alttan %20, yanlardan %6. WhatsApp Durum ve benzeri ekranların görüntüleriyle doğrulanacak (P1-04).
- PSNR, renk sapması, ten, beyaz ve keskinlik eşikleri başlangıç değeridir.
- Kütüphanenin doğrudan açılan `index.html` ile kullanılabilecek hazır bir dosyası olup olmadığı bilinmiyor; yoksa bir kez derlenip projeye eklenecek (P0-02).

### 8.3 Bekleyen gerçek cihaz testleri

4.5'teki P0-C0b ve P0-C1 – P0-C6 maddeleri bekliyor. Hiçbiri kod incelemesi ya da masaüstü testiyle tamamlanmış sayılmaz. P0-C0a kullanıcının telefonunda yapıldı.

### 8.4 Kullanıcıdan gerekenler

- Telefon: **yanıtlandı.** Android, Redmi 5G. Tam model adı ve WhatsApp sürümü gerçek cihaz testleri sırasında kaydedilecek.
- Gönderim yolu ve uyarı: **yanıtlandı.** WhatsApp Masaüstü uygulamasıyla gönderildi; telefonda açılırken "olağan dışı format" uyarısı çıkıyor (tam metin 8.1'de).
- P0-13 için temsili medya: 8–10 fotoğraf (ayrıntılı doğa, portre, yumuşak geçişli gökyüzü, gece), bir kısa klip, bir anlatım ve bir müzik dosyası.
- Gerçek cihaz testlerinin yapılması ve sonuçlarının bu belgeye yazılması.

---

## 9. Sonraki ilk iş

**P1-03 · Başlangıç/bitiş kadrajı ve çapraz geçiş**, ardından **P1-04 · Çoklu zamanlı yazı**. Bunlara başlanmadı (kodda karşılığı yok).

Açık P0 işleri, ana editör işleriyle paralel sırayla: P0-T3/T4 (4 dakika) + P0-16 (süre/bellek), P0-07 (klip testi), P0-04/05/06'daki "Açık" notları, P0-11, P0-12, P0-13, P0-14, P0-15. Gerçek cihaz maddeleri (P0-C*) kullanıcı telefonda deneyene kadar beklemede.

P1-01 ve P1-02 tamamlandı; stil şablonları hâlâ P3-01 kapsamında, hareket/yazı modelinden sonra ele alınacak. WhatsApp ve gerçek cihaz işleri kullanıcının kararıyla sonraya bırakıldı. Dört dakikalık uzun üretim, video klibi kare doğruluğu, bellek ve ayrıntılı kalite ölçümleri ayrıca açık P0 işleridir. P0-T1/T2 kutuları Windows'un yerel medya oynatıcısı koşulu henüz denenmediğinden boş bırakıldı; Chrome/Edge sonuçları üstte kayıtlıdır.

---

## Ek: Terimler

- **Kapsayıcı:** Görüntü ve ses verisini taşıyan dosya biçimi (MP4, WebM). İçindeki sıkıştırma biçimini (codec) belirlemez.
- **Codec:** Görüntünün ya da sesin sıkıştırma biçimi. Bu projede hedef görüntü için H.264, ses için AAC-LC'dir.
- **Klasik ve parçalı MP4:** Klasik MP4'te bütün dizin bilgisi tek bir kutudadır (`moov`). Parçalı MP4'te veri küçük parçalara (`moof`) bölünür; canlı yayına uygundur, bazı telefon uygulamaları kabul etmez.
- **`moov` başta:** Dizin kutusunun dosyanın başında olması. Oynatıcı dosyanın tamamını okumadan süreyi bilir ve sarabilir.
- **Anahtar kare:** Tek başına çözülebilen kare. İleri/geri sarma bu karelere atlar.
- **B-kare:** Hem önceki hem sonraki kareye bakarak sıkıştırılan kare. Bazı eski çözücüler desteklemez.
- **Sabit kare hızı:** Bütün karelerin eşit aralıkla (burada saniyenin 30'da biri) gösterilmesi.
- **Profil ve seviye:** H.264'ün hangi özelliklerinin kullanıldığını (profil) ve en yüksek çözünürlük ile hızı (seviye) belirtir.
- **Veri hızı:** Saniye başına kullanılan veri miktarı. Yükseldikçe kalite ve dosya boyutu artar.
- **PSNR:** İki görüntünün benzerliğini desibel olarak veren ölçü. Yüksek değer daha az bozulma demektir.
- **WebCodecs:** Tarayıcının yerleşik görüntü ve ses kodlayıcılarına doğrudan erişim sağlayan arayüz.
