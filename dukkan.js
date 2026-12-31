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
    const surum = o.ikonSurum ? '?v=' + o.ikonSurum : '', kare = () => { resim.className = ''; resim.onerror = () => resim.remove(); resim.src = adres + 'ikonlar/ikon-512.png' + surum; };
    // kapak: kartın üstünü boydan boya dolduran geniş resim; yüklenemezse kare simge gösterilir
    if (o.kapak) {
      resim.className = 'genis'; resim.crossOrigin = 'anonymous'; resim.onerror = kare;
      // derinlik: kapak, telefonu oynatınca ya da sayfayı kaydırınca hafifçe 3 boyutlu oynar (canli-kapak.js)
      if (o.derinlik) resim.onload = () => { if (resim.classList.contains('genis')) CanliKapak.ekle(kapak, resim, o.repo, 'derinlik/' + o.repo + '.webp'); };
      resim.src = adres + o.kapak + surum;
    } else kare();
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

  // ---- Arama + sıralama ----
  const arama = document.getElementById('arama');
  const siralama = document.getElementById('siralama');
  const sayac = document.getElementById('sayac');
  let filtre = 'hepsi';

  // Türkçe harfleri sadeleştir: "saplak" yazınca "Şaplak" da bulunsun
  const sade = y => (y || '').toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const metin = o => sade([o.ad, o.aciklama, o.etiketler.join(' ')].join(' '));
  const sira = new Map(UYGULAMALAR.map((o, i) => [o, i]));  // listedeki yer (eşit tarihte yeni eklenen önde)

  const SIRALAR = {
    yeni: (a, b) => (b.tarih || '').localeCompare(a.tarih || '') || sira.get(a) - sira.get(b),
    eski: (a, b) => (a.tarih || '').localeCompare(b.tarih || '') || sira.get(b) - sira.get(a),
    az: (a, b) => a.ad.localeCompare(b.ad, 'tr'),
    za: (a, b) => b.ad.localeCompare(a.ad, 'tr'),
  };

  function goster() {
    const f = FILTRELER.find(x => x.id === filtre) || FILTRELER[0];
    const kelimeler = sade(arama.value).split(/\s+/).filter(Boolean);
    // Önce isimde geçenler, sonra sadece açıklamada geçenler
    const bulunan = UYGULAMALAR.filter(f.uyar).filter(o => { const m = metin(o); return kelimeler.every(k => m.includes(k)); });
    const sirala = SIRALAR[siralama.value] || SIRALAR.yeni;
    bulunan.sort((a, b) => {
      if (kelimeler.length) {
        const ia = kelimeler.every(k => sade(a.ad).includes(k)), ib = kelimeler.every(k => sade(b.ad).includes(k));
        if (ia !== ib) return ia ? -1 : 1;
      }
      return sirala(a, b);
    });
    vitrin.replaceChildren(...bulunan.map(kartYap));
    if (!bulunan.length) {
      const bos = el('p', 'bos', '🔍 Aradığın uygulama bulunamadı. ');
      const temizle = el('button', null, 'Aramayı temizle');
      temizle.onclick = () => { arama.value = ''; filtre = 'hepsi'; goster(); arama.focus(); };
      bos.append(temizle);
      vitrin.append(bos);
    }
    sayac.textContent = kelimeler.length || f.id !== 'hepsi' ? bulunan.length + ' / ' + UYGULAMALAR.length + ' uygulama' : UYGULAMALAR.length + ' uygulama';
    arama.parentElement.classList.toggle('dolu', !!arama.value);
    filtreler.querySelectorAll('button').forEach(b => b.classList.toggle('secili', b.dataset.id === f.id));
    try { localStorage.setItem('uygulamaDukkaniFiltre', f.id); localStorage.setItem('uygulamaDukkaniSira', siralama.value); } catch (e) { /* önemli değil */ }
  }

  FILTRELER.forEach(f => {
    if (f.id !== 'hepsi' && !UYGULAMALAR.some(f.uyar)) return; // boş filtreyi gösterme
    const b = el('button', null, f.ad);
    b.dataset.id = f.id;
    b.onclick = () => { filtre = f.id; goster(); };
    filtreler.append(b);
  });

  arama.addEventListener('input', goster);
  arama.addEventListener('keydown', e => { if (e.key === 'Escape') { arama.value = ''; goster(); } if (e.key === 'Enter') arama.blur(); });
  document.getElementById('aramaSil').onclick = () => { arama.value = ''; goster(); arama.focus(); };
  siralama.addEventListener('change', goster);

  try {
    filtre = localStorage.getItem('uygulamaDukkaniFiltre') || 'hepsi';
    const s = localStorage.getItem('uygulamaDukkaniSira');
    if (s && SIRALAR[s]) siralama.value = s;
  } catch (e) { /* önemli değil */ }
  goster();
})();
