# Mavi Kadraj Video Atölyesi — Yapılacaklar

**Son güncelleme:** 2026-11-11 · **Durum:** Plan yazıldı, uygulama başlamadı. Hiçbir uygulama işi tamamlanmış değildir; yalnızca isteğe bağlı bir tanı denemesi (P0-C0a) telefonda yapıldı.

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

Kod incelemesine dayanır (2026-11-11). Bu bölümdekiler yapılmıştır; yeniden iş olarak yazılmamıştır.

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

- [ ] **P0-01 · MP4 yapı denetleyicisi**
  - **Amaç:** Çıktının gerçek kapsayıcısını, codec'ini, kare zamanlarını ve sürelerini baytlardan okuyan, tarayıcının oynatıcısından bağımsız bir araç. P0'daki bütün kabul koşullarının ölçü aletidir; aynı kod indirme öncesi denetimde de kullanılır (P0-08).
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Şunları raporlar: kutu sırası, marka listesi, izler (codec, profil, seviye, boyut, örnekleme hızı, kanal), kare sayısı, kare süresi dağılımı, en uzun aralık, anahtar kare konumları, B-kare varlığı, başlık süreleri ile gerçek süre, renk bilgisi, dosyanın kutu sınırında bitip bitmediği.
    - Genel `video/mp4` ile üretilen sessiz bir kaydı reddeder ve nedenlerini sayar: VP9, parçalı yapı, başlıkta süre 0, düzensiz kare.
    - `test-results\two-minute.mp4` için 4.1'deki değerleri verir: H.264 Constrained Baseline 4.0, AAC-LC 48 kHz stereo, 37 parça, 3520 kare.
    - `npm test` içinde çalışır; ağ ve ek kurulum gerektirmez.

- [ ] **P0-02 · MP4 birleştirici kütüphanenin seçimi ve projeye yerel eklenmesi**
  - **Amaç:** Kodlanmış kareleri klasik MP4'e yazacak kodu, çalışma anında indirme olmadan sağlamak.
  - **Adaylar:** Mediabunny (MPL-2.0, bağımlılıksız, bakımı sürüyor, "Fast Start" MP4 yazabiliyor) önerilen adaydır. mp4-muxer (MIT) kullanımdan kaldırıldı ve bakımı yapılmıyor.
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Sürümü sabitlenmiş tek dosya proje içinde durur; lisans metni yanındadır.
    - README'de kaynak, sürüm, dosya özeti (SHA-256) ve varsa derleme komutu yazar.
    - `index.html` hem doğrudan açıldığında hem `npm start` ile açıldığında kütüphane yüklenir. Doğrudan açılışta modül betikleri yüklenmediği için klasik betik biçimi gerekir.
    - Test, sayfa yüklenirken ve dışa aktarma sırasında ağ isteği olmadığını doğrular.
    - Eklenen dosyanın boyutu bu belgeye yazılır.

- [ ] **P0-03 · Cihazda H.264 ve AAC-LC desteğinin doğrulanması**
  - **Amaç:** Dışa aktarma başlamadan önce bu cihazın hedef biçimi gerçekten üretebildiğini görmek.
  - **Bağımlılık:** Yok.
  - **Kabul:**
    - Adaylar sırayla denenir: Main 4.0, sonra Constrained Baseline 4.0. Her aday hem destek sorgusuyla hem birkaç karelik deneme kodlamasıyla sınanır.
    - Kodlayıcının gerçekten ürettiği profil ve seviye okunur ve dışa aktarma penceresinde gösterilir.
    - Projede ses varsa AAC-LC 48 kHz stereo desteği doğrulanır. Destek yoksa MP4 sunulmaz; ses sessizce atılmaz.
    - Seviye 3.1 (`avc1.42001f`) koddan kaldırılır.
    - Bu bilgisayarda Chrome ve Edge'de denetim 2 saniyeden kısa sürer.

- [ ] **P0-04 · Kare kare görüntü üretimi**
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
  - **Amaç:** 4 dakikalık üretimde belleğin denetimsiz büyümesini önlemek.
  - **Bağımlılık:** P0-04.
  - **Kabul:**
    - Kodlayıcı kuyruğu belirlenen sınırı (başlangıç değeri 8 kare) aşmaz; test en yüksek değeri kaydeder.
    - Her kare ve ses parçası kullanıldıktan hemen sonra kapatılır; tarayıcı konsolunda kapatılmamış kare uyarısı çıkmaz.
    - Bitişte, iptalde ve hatada kodlayıcılar kapatılır, geçici tuval ve bağlantılar bırakılır.
    - Art arda üç dışa aktarmadan sonra bellek, ilk dışa aktarma sonrasındaki düzeyi %10'dan fazla aşmaz.

- [ ] **P0-06 · Ses karışımı ve AAC-LC kodlama**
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
  - **Amaç:** Klip içeren projelerde de kare doğruluğunu ve sesi korumak.
  - **Bağımlılık:** P0-04, P0-06.
  - **Kabul:**
    - Her çıktı karesi kaynak klibin doğru anından alınır (± 1 kaynak kare). Test, kare numarası gömülü yapay bir kliple yapılır.
    - Klip sahneden kısaysa son kare tutulur ve klip sesi biter (bugünkü davranış).
    - Klip sesini açma/kapama ve düzey ayarı çıktıda geçerlidir.
    - Sesi çözülemeyen klipte dışa aktarma açık bir mesajla durur ya da kullanıcı onayıyla klip sessiz işlenir. Ses sessizce atılmaz.
    - 10 saniyelik bir klibin işlenme süresi 4.6'ya kaydedilir.

- [ ] **P0-08 · MP4 yazımı, indirme öncesi denetim ve adlandırma**
  - **Amaç:** Doğru başlıklı klasik MP4 üretmek; kapsayıcı, codec, tür ve uzantının birbiriyle eşleşmesini güvenceye almak (B2, B3, B4).
  - **Bağımlılık:** P0-01, P0-02, P0-04, P0-06.
  - **Kabul:**
    - Kutu sırası `ftyp`, `moov`, `mdat` biçimindedir; `moof` yoktur.
    - Başlıktaki toplam süre ve iz süreleri gerçek süreden en çok bir kare farklıdır.
    - Renk bilgisi, kodlayıcının bildirdiği değerlerle dosyaya yazılır.
    - İndirmeden önce P0-01 denetimi tarayıcıda çalışır. Denetim geçmezse indirme yapılmaz ve neden gösterilir.
    - Dosya türü `video/mp4`, adı `<proje adı>.mp4` olur.
    - Durum satırı dosyadan okunan gerçek değerleri yazar. Örnek: "MP4 · H.264 Main 4.0 + AAC-LC · 1080 × 1920 · 30 kare/sn · 7,7 MB". Sessiz projede "ses yok" yazar.

- [ ] **P0-09 · İptal, hata ve desteklenmeyen tarayıcı**
  - **Amaç:** Yarım ya da yanlış biçimli dosyanın hiçbir koşulda inmemesi; kullanıcının ne olduğunu anlaması (B1).
  - **Bağımlılık:** P0-03, P0-04.
  - **Kabul:**
    - İptal bir saniye içinde durur; indirme olmaz; editör önceki konumuna döner; hemen yeniden dışa aktarılabilir.
    - Kodlayıcı hatası açık bir mesajla biter; indirme olmaz. Test hatayı yapay olarak üretir.
    - Genel `video/mp4` seçeneği ve gerçek zamanlı kayıtla MP4 üretimi kaldırılır.
    - Gerekli kodlayıcılar yoksa şu anlama gelen bir mesaj çıkar: "Bu tarayıcı telefon uyumlu MP4 üretemiyor. Güncel Chrome veya Edge kullanın." WebM, "yalnızca bilgisayarda oynatmak için" etiketiyle ayrı bir seçenek olarak kalır ve `.webm` adıyla iner.
    - Test, kodlayıcıların gizlendiği bir sayfada mesajın göründüğünü doğrular.

- [ ] **P0-10 · Süre kuralı ve eski süre bilgilerinin güncellenmesi**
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

- [ ] **P0-T1 · 10 saniye, sesli** — Tam 300 kare; süre 10,00 ± 0,05 sn; önizleme eşliği 1, 5 ve 9,9. saniyede; dosya boyutu veri hızı × süre × 1,10'u geçmez (6 Mbit/sn'de 8,5 MB).
- [ ] **P0-T2 · 10 saniye, sessiz** — P0-T1 ile aynı; ses izi yok; durum satırı "ses yok" yazar.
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
| 10 saniyelik dışa aktarma süresi (P0-T1, P0-T2) | En çok 15 sn | Henüz ölçülmedi |
| 4 dakikalık dışa aktarma süresi (P0-T3, P0-T4) | En çok 240 sn; amaç 150 sn | Henüz ölçülmedi |
| 10 saniyelik klibin işlenme süresi (P0-07) | Kaydedilecek | Henüz ölçülmedi |
| 4 dakikalık üretimde en yüksek bellek | En çok 1,5 GB (başlangıç değeri) | Henüz ölçülmedi |

Karşılaştırma için: bugünkü gerçek zamanlı kayıtta 4 dakikalık video 4 dakika sürer ve sekmenin görünür kalması gerekir.

---

## 5. P1 — İlk geliştirme grubu

Sıra korunur. Her iş P0'ın tamamlanmasına bağlıdır; çünkü önizleme ve dışa aktarma aynı çizim kodunu kullanır.

- [ ] **P1-01 · Geri al/yinele ve otomatik kayıt**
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

- [ ] **P1-02 · Toplu fotoğraf ekleme, sürükle-bırak, kenardan süre ayarı ve toplam süre göstergesi**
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

**P0-01 · MP4 yapı denetleyicisi.**

Neden ilk: P0'daki bütün kabul koşulları dosyanın gerçek yapısına bakıyor ve mevcut testler bunu göremiyor (B9). Ölçü aleti olmadan sonraki işlerin doğru yapıldığı kanıtlanamaz. Bu iş editörün davranışını değiştirmez.

Yapılacaklar:

1. Kutu yapısını okuyan denetleyiciyi hem test ortamında hem tarayıcıda çalışacak biçimde projeye eklemek.
2. Bilinen kusurlu örneklerle sınamak: genel `video/mp4` ile üretilen sessiz kayıt reddedilmeli; `two-minute.mp4` için 4.1'deki değerler çıkmalı.
3. `npm test` içine bağlamak.

Ardından sırayla P0-02 (kütüphane seçimi) ve P0-03 (cihaz yetenek denetimi) gelir.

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
