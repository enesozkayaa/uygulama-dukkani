// =============================================================
// Uygulama Dükkanı - UYGULAMA LİSTESİ
// Yeni uygulama eklemek için SADECE bu listeye bir blok ekle.
//   repo     : GitHub'daki depo adı (adres: enesozkayaa.github.io/<repo>/)
//   ad       : Kartta görünen isim
//   aciklama : Kısa Türkçe açıklama
//   etiketler: Küçük rozetler (ör. '🛰️ Uydu haritası', '📴 İnternetsiz çalışır')
//   tur      : Filtre için tür ('ibadet', 'arac', 'saglik', 'eglence')
//   renk     : İkon yüklenemezse kapakta kullanılacak renk
//   emoji    : İkon yüklenemezse kapakta görünecek emoji
//   ikonSurum: (isteğe bağlı) uygulamanın simgesi değişince 1 artır, dükkan yenisini göstersin
// İkon otomatik olarak <repo>/ikonlar/ikon-512.png adresinden alınır.
// Sonra sw.js'teki ONBELLEK numarasını 1 artır, commit + push yap.
// Oyunlar burada değil, Oyun Dükkanı'nda (enesozkayaa.github.io/oyun-dukkani).
// =============================================================

const UYGULAMALAR = [
  {
    repo: 'kiblegah', ad: 'Kıblegah', tur: 'ibadet', renk: '#0f3d2e', emoji: '🕋',
    aciklama: 'Kıbleyi uydu haritasında bul. Kâbe’den evinin çatısına en kısa yolu Google Earth’teki gibi çizer; yönü çatına, sokağına bakarak okursun. Pusula kullanmaz, şaşmaz.',
    etiketler: ['🛰️ Uydu haritası', '🧭 Pusulasız', '🔒 Konum telefonda kalır'],
  },
];
