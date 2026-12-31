// =============================================================
// Uygulama Dükkanı - UYGULAMA LİSTESİ
// Yeni uygulama eklemek için SADECE bu listeye bir blok ekle.
//   repo     : GitHub'daki depo adı (adres: enesozkayaa.github.io/<repo>/)
//   tarih    : Yayına çıktığı gün 'YYYY-AA-GG' (sıralama için)
//   ad       : Kartta görünen isim
//   aciklama : Kısa Türkçe açıklama
//   etiketler: Küçük rozetler (ör. '🛰️ Uydu haritası', '📴 İnternetsiz çalışır')
//   tur      : Filtre için tür ('ibadet', 'arac', 'saglik', 'eglence')
//   renk     : İkon yüklenemezse kapakta kullanılacak renk
//   emoji    : İkon yüklenemezse kapakta görünecek emoji
//   apk      : (isteğe bağlı) Android uygulamasıysa APK dosya adı; 'Aç' yerine 'APK indir' düğmesi çıkar
//   iphone   : (isteğe bağlı) APK'lı uygulamanın iPhone kurulum sayfası (ör. 'iphone.html'); iPhone'da bu düğme çıkar
//   ikonSurum: (isteğe bağlı) uygulamanın simgesi ya da kapağı değişince 1 artır, dükkan yenisini göstersin
//   kapak    : (isteğe bağlı) kartın üstünü dolduran geniş resim (16:10), ör. 'ikonlar/kapak.jpg'
//   derinlik : (isteğe bağlı) true ise kapak hafifçe 3 boyutlu oynar; haritası burada durur: derinlik/<repo>.webp
//              Kapak resmi değişirse haritayı da yeniden çıkar (araclar/studyo/OKU.md) ya da bu satırı sil.
// İkon otomatik olarak <repo>/ikonlar/ikon-512.png adresinden alınır.
// Sonra sw.js'teki ONBELLEK numarasını 1 artır, commit + push yap.
// Oyunlar burada değil, Oyun Dükkanı'nda (enesozkayaa.github.io/oyun-dukkani).
// =============================================================

const UYGULAMALAR = [
  {
    repo: 'turk-cakisi', tarih: '2026-12-04', ad: 'Türk Çakısı', tur: 'arac', renk: '#e30a17', emoji: '🇹🇷', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Dosyan için her şey tek yerde: PDF birleştir, böl, sıkıştır, imzala, sayfa numarası ve filigran ekle; resmi küçült, kırp, dönüştür (HEIC→JPG), konum bilgisini ve istemediğin yerleri sil. Dosyan cihazından çıkmaz.',
    etiketler: ['📄 PDF araçları', '🖼️ Resim araçları', '🔒 Dosyan cihazında kalır'],
  },
  {
    repo: 'tavaf-sayaci', tarih: '2026-12-04', ad: 'Tavaf Sayacı', tur: 'ibadet', renk: '#14110c', emoji: '🕋', apk: 'tavaf-sayaci.apk', iphone: 'iphone.html', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Tavaf ve sa’y şavtlarını konumla sayar. Yürüdükçe Kâbe’yi, matafı ve Safâ–Merve yolunu bulunduğun yerden, göz hizasından 3 boyutlu gösterir. Her şavtın ve her yerin duası gelince kendiliğinden açılır. Kodla grup kurarsınız; herkes görüntüde ve haritada kendi rengi, adı ve okuyla görünür. Mekke’nin sıradaki ezanına kaç dakika kaldığı ekranın üstünde yazar. İhram yasakları ve umre adımları da içinde. Android’de uygulama olarak kurulur, ekran kapalıyken de sayar; iPhone’da Safari ile ana ekrana eklenir, ekran açık kaldıkça sayar.',
    etiketler: ['📱 Android + iPhone', '🕋 3 boyutlu, canlı', '🤲 Şavt şavt dua rehberi', '🕌 Mekke ezanına kalan süre', '👥 Arkadaşını bul', '📴 İnternetsiz sayar'],
  },
  {
    repo: 'kuran-widget', tarih: '2026-12-05', ad: "Kur'an Widget", tur: 'ibadet', renk: '#0f3d2e', emoji: '📖', apk: 'kuran-widget.apk', iphone: 'iphone.html', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: "Telefonunun ana ekranına ayet ve hadis koyar. Ne sıklıkla değişeceğini sen seçersin (15 dakikadan her güne, ya da ekranı her açışında); istersen kilit ekranında da görünür. Ali Özek ve ark. meali, Arapçasıyla. Ücretsiz, reklamsız. Android'de APK, iPhone'da ücretsiz Scriptable uygulamasıyla.",
    etiketler: ['📱 Android + iPhone', '🔄 Değişme sıklığı sende', '📴 İnternetsiz çalışır'],
  },
  {
    repo: 'miras-defteri', tarih: '2026-12-04', ad: 'Miras Defteri', tur: 'ibadet', renk: '#136f73', emoji: '⚖️', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Hanefî mezhebine göre ferâiz (miras) hesabı: geride kalan yakınları seç, malı yaz; herkesin payını kesir, yüzde ve TL olarak gösterir. Her payın nedeni ve delili, pasta grafiği, örnekli ferâiz dersleri.',
    etiketler: ['📖 Neden bu pay?', '🥧 Pasta grafiği', '🔒 Bilgiler telefonda kalır'],
  },
  {
    repo: 'namaz-vakti', tarih: '2026-12-04', ad: 'Namaz Vakti', tur: 'ibadet', renk: '#0b1430', emoji: '🕌', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Konumunu bulup Diyanet’in ilçe vakitlerini getirir; bir sonraki namaza kalan süreyi sayar. Ana ekrandaki gökyüzü canlıdır: güneş ve ay o an senin göğünde neredeyse oradadır. Android’de, telefon cebindeyken rekatını sayar ve kıldığın namazı 3 boyutlu izletir. İmsakiye, kerahat vakitleri, kandiller, haftalık kıldım tablosu, kaza borcu, kıble pusulası ve kehribar tesbihli zikirmatik.',
    etiketler: ['⏳ Kalan süre', '🌅 Canlı gökyüzü', '🧎 3 boyutlu rekat sayacı', '📿 Kehribar tesbih', '✅ Kıldım + kaza', '📴 İnternetsiz çalışır'],
  },
  {
    repo: 'zekat-defteri', tarih: '2026-12-03', ad: 'Zekât Defteri', tur: 'ibadet', renk: '#4a1020', emoji: '💰', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Hanefî mezhebine göre zekâtını hesapla: nakit, döviz, altın, gümüş, ticaret malı, alacak ve borçlarını yaz; güncel fiyatlarla kırkta birini bulur. Nisaba ulaştığın günden bir hicrî yıl sayar, zekât gününe kaç gün kaldığını gösterir.',
    etiketler: ['📅 Hicrî yıl sayacı', '💱 Güncel altın / döviz', '🔒 Bilgiler telefonda kalır'],
  },
  {
    repo: 'seferi-miyim', tarih: '2026-12-03', ad: 'Seferi miyim?', tur: 'ibadet', renk: '#0d2540', emoji: '🛣️', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Yolculukta seferî misin? Hanefî mezhebine göre: nereden nereye gideceğini seç, şehrinin son evinden varacağın yerin ilk evine yol 90 km’yi geçiyor mu, haritada gör. Yol seçenekleri, yolu çekip değiştirme, 15 gün kuralı ve dönüş yolu.',
    etiketler: ['🗺️ Harita', '🛣️ Yol seçenekleri', '🕌 Hanefî'],
  },
  {
    repo: 'kiblegah', tarih: '2026-11-29', ad: 'Kıblegah', tur: 'ibadet', renk: '#0f3d2e', emoji: '🕋', kapak: 'ikonlar/kapak.jpg', ikonSurum: 2, derinlik: true,
    aciklama: 'Telefonunu kaldır, kıble odanda canlı görünsün: o yönde mermer bir kapı açılır, içinde Kâbe vardır; yerdeki altın okları izlersin. İstersen pusulayla bul, istersen uydu haritasında evinin çatısından Kâbe’ye çizilen en kısa yolla. Pusulaya güvenmiyorsan güneşle, pencereden gördüğün bir yerle ya da evinin duvarıyla da hizalarsın.',
    etiketler: ['📷 Kamerada 3 boyutlu kıble', '🧭 Pusulalı ve pusulasız', '🛰️ Uydu haritası', '🔒 Konum telefonda kalır'],
  },
];
