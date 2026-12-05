// =============================================================
// Uygulama Dükkanı - kartları uygulamalar.js listesinden çizer.
// Burayı değiştirmene gerek yok; yeni uygulama için uygulamalar.js'i düzenle.
// =============================================================

(function () {
  const KOK = 'https://enesozkayaa.github.io/';
  // iPhone / iPad (yeni iPad'ler kendini Mac gibi tanıtır, dokunmatikten anlaşılır)
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const vitrin = document.getElementById('vitrin');
  const filtreler = document.getElementById('filtreler');

  const FILTRELER = [
    { id: 'hepsi', ad: '✨ Hepsi', uyar: () => true },
    { id: 'ibadet', ad: '🕌 İbadet', uyar: o => o.tur === 'ibadet' },
    { id: 'arac', ad: '🧰 Araçlar', uyar: o => o.tur === 'arac' },
    { id: 'saglik', ad: '💚 Sağlık', uyar: o => o.tur === 'saglik' },
    { id: 'eglence', ad: '🎈 Eğlence', uyar: o => o.tur === 'eglence' },
  ];

  const el = (etiket, sinif, yazi) => {
    const d = document.createElement(etiket);
    if (sinif) d.className = sinif;
    if (yazi != null) d.textContent = yazi;
    return d;
  };

  // Uygulama yeni sekmede açılsın, dükkan sekmesi açık kalsın
  const yeniSekme = a => { a.target = '_blank'; a.rel = 'noopener'; return a; };

  function kartYap(o) {
    const adres = KOK + o.repo + '/';
    const kart = el('article', 'kart');
    kart.style.setProperty('--renk', o.renk || '#333');

    // Kapak: uygulamanın kendi ikonu; yüklenemezse renkli zemin + emoji
    const kapak = el('a', 'kapak');
    kapak.href = adres;
    yeniSekme(kapak);
    kapak.setAttribute('aria-label', o.ad + ' uygulamasını aç');
    const yedek = el('span', 'yedek', o.emoji || '📱');
    const resim = new Image();
    resim.alt = '';
    resim.loading = 'lazy';
    // ikonSurum: uygulamanın simgesi değişince uygulamalar.js'te 1 artır, tarayıcı eskisini göstermesin
    resim.src = adres + 'ikonlar/ikon-512.png' + (o.ikonSurum ? '?v=' + o.ikonSurum : '');
    resim.onerror = () => resim.remove();
    kapak.append(yedek, resim);

    const govde = el('div', 'govde');
    govde.append(el('h2', null, o.ad), el('p', 'aciklama', o.aciklama));
    const rozetler = el('div', 'rozetler');
    o.etiketler.forEach(e => rozetler.append(el('span', 'rozet', e)));
    govde.append(rozetler);

    // Android uygulamaları: APK doğrudan iner; kapak kurulum anlatımlı sayfayı açar.
    // iPhone'da APK çalışmaz: iPhone kurulum sayfası varsa ona, yoksa uygulamanın sayfasına gider.
    let oyna;
    if (o.apk && IOS) {
      oyna = el('a', 'oyna', o.iphone ? '📱 iPhone\'da kur' : 'ℹ️ Sadece Android');
      oyna.href = adres + (o.iphone || '');
      yeniSekme(oyna);
    } else {
      oyna = el('a', 'oyna', o.apk ? '⬇️ APK indir' : '▶ Aç');
      oyna.href = o.apk ? adres + o.apk : adres;
      if (o.apk) oyna.setAttribute('download', o.apk); else yeniSekme(oyna);
    }
    govde.append(oyna);

    kart.append(kapak, govde);
    return kart;
  }

  function goster(filtreId) {
    const f = FILTRELER.find(x => x.id === filtreId) || FILTRELER[0];
    vitrin.replaceChildren(...UYGULAMALAR.filter(f.uyar).map(kartYap));
    filtreler.querySelectorAll('button').forEach(b => b.classList.toggle('secili', b.dataset.id === f.id));
    try { localStorage.setItem('uygulamaDukkaniFiltre', f.id); } catch (e) { /* önemli değil */ }
  }

  FILTRELER.forEach(f => {
    if (f.id !== 'hepsi' && !UYGULAMALAR.some(f.uyar)) return; // boş filtreyi gösterme
    const b = el('button', null, f.ad);
    b.dataset.id = f.id;
    b.onclick = () => goster(f.id);
    filtreler.append(b);
  });

  let ilk = 'hepsi';
  try { ilk = localStorage.getItem('uygulamaDukkaniFiltre') || 'hepsi'; } catch (e) { /* önemli değil */ }
  goster(ilk);
})();
