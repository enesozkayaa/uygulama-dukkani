# Fotoğraf stüdyosu

Uygulama kapaklarını gerçek ışık gibi çizen araç. Kütüphanesiz; gizli Edge penceresinde ekran kartıyla çalışır.

- `cek.mjs`: çalıştırıcı. `node cek.mjs --sunucu 8` tarayıcıyı arka planda açık tutar (varsa her çağrı ona bağlanır, 4 sn'de başlar).
  Çizim: `node cek.mjs --sahne kiblegah --w 1120 --h 700 --spp 250 --sure 25 --cikti C:/tam/yol/k.jpg --bekle 60000`
  (`--sure` saniye sınırı; süre dolunca eldekini kaydeder. Taslak 100-250 spp, son hâl 1280x800'de 700+ spp.)
- `glsl.js`: ışık izleme çekirdeği, şekiller (kure, kutu, sil, kaps, simit, elips, uz, yum, yumK, bi, don, tekA…), gürültü (gur, fbm, hucre, hucre2), hazır malzemeler (mAltin, mPirinc, mCelik, mGumus, mBakir, mAhsap+ahsapH, deriH, mermerR, dokumaH, kabar, EGIM, lodu).
- `studyo.js`: sahneyi kurar, gürültüyü siler, film tonlaması yapar.
- `sahneler/ortak.js`: Kâbe, süsleme çizimleri (palmet, yildiz, halka, kavis = yay üstüne yazı, kivrim).
- `sahneler/AD.js`: her kapak bir dosya. Örnek: `sahneler/kiblegah.js` (iyi sonuç veren tam sahne), en kısa örnek: `sahneler/deneme.js`.

## Sahne nesnesi
`kamera {yer, hedef, aci (dikey derece), diyafram (odak bulanıklığı), odak: [nokta]}`; `isiklar`: `levha {m, u, v (yarı kenarlar), renk, tek:false = iki yüzlü, gor:false = kameraya görünmez, pay}`, `kure {m, r, renk}`, `gunes {yon, aci, renk}` (en çok 24); `pay` = ışığa ayrılan örnek payı; `uzak` = sahne boyu; `sis, sisG, sisR` = havada ışık huzmesi (gürültülü, az kullan); `kes` = parlak benek sınırı; `sek` = sekme sayısı; `adimK` = 1'den küçükse ince şekillerde delik oluşmaz (.6-.9); `film {poz, kontrast, doygun, parlama, vinyet, sicak, isik, golge}`;
`dokular({tuval})` → `{ad: {resim: tuval(w,h,(c,w,h)=>…), srgb:false?, tekrar:true?} | {sdf: tuval} }`; GLSL'de `uniform sampler2D ad;` diye tanıtılır. `sdf` = beyaz şeklin kenarına uzaklık (piksel, içeride eksi).

GLSL'de üç işlev yazılır: `vec2 harita(vec3 p)` (uzaklık, malzeme no), `void malzeme(int id, vec3 p, vec3 n, vec3 v, inout Mal m)`, `vec3 ortam(vec3 d)` (gökyüzü/oda; metaller bunu yansıtır).
`Mal`: r renk (doğrusal), p pürüz, m metal, e ışıma, cam/n/sog (saydam cam, kırılma, soğurma), kad/kadR (kadife parlaması), cila/cilaP (vernik), sss/sssR (yüzey altı saçılma: ortalama yol, renk), N (kabartılı normal: `kabar(n, EGIM(F,p,e)*k)`).

## Bilinmesi gerekenler
- Dokuyu hep `textureLod(ad, uv, lodu(1 birime düşen doku pikseli))` ile oku; `texture()` yanlış bulanıklık verir.
- `gCamsiz` doğruysa ışın bir gölge ışınıdır (cam nesneleri burada atla; yalnız gölgesi istenen kafes gibi şeyleri burada ekle).
- Pahalı şekilleri sınır kutusuyla atla: uzaktaysa kaba uzaklık döndür.
- Metal güzel görünsün diye yansıtacağı bir şey olmalı: yumuşak büyük levhalar, sıcak bir ortam, kenarlarda pah.
- Uzunluk hatası olan şekillerde (yer değiştirme, ölçekli) sonucu .6-.9 ile çarp.
- `HATA: GLSL … SATIR n` satırı derlenmiş metnin satırıdır; » ile asıl satır gösterilir.

## Diğer işler
- `--derinlik 1`: renk yerine derinlik haritası (yakın = açık). Dükkandaki canlı kapak bunu kullanır: önce `--sahne AD --derinlik 1 --w 640 --h 400 --spp 24 --cikti C:/…/x.png` (namazvakti için `--disSpp 2` ekle), sonra `derinlik-paket.js` ile `derinlik/<repo>.webp` yap.
- `--bos 1`, `--katman maske`: arka planı ya da nesnenin saydamlığını ayrı çizer; `paket.js` ikisini birleştirip webp yapar.
- `insan-kareleri/`: Namaz Vakti'ndeki rekat sayacının kişisi (sahneler/insan.js) için kare çizme ve paketleme. Duruşlar net, aralarındaki geçişler `--bulanik` ile (gerçek kameradaki gibi hareket bulanıklığı) çizilir; dönen kişi 72 kare. Kare sayısı ve hız `kareler.js`te. Yeni paketten sonra Namaz Vakti `sw.js`te RESIM_ONBELLEK numarasını artır.
- `sahneler/tesbih.js`: Namaz Vakti'ndeki kehribar tesbih (`--parca zemin`, `--parca boncuk`), `sahneler/pusula.js` ve `kabe.js`: pusula parçaları, `sahneler/mihrap.js`, `seccade.js`, `oda.js`: Kıblegah'ın kamera görüntüsü.
