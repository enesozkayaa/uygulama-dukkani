// Derinlik haritalarını dükkana hazırlar (canli-kapak.js kullanır): yakın eşyanın kenarını 2-3 piksel genişletir, hafifçe yumuşatır, webp yapar.
// Kullanım: önce window.DERIN = [{ g: 'girdi.png' | null (elle çizim), ad: 'depo-adı' }], window.CIKTI = 'C:/…/derinlik/' tanımla; sonra node cek.mjs --betik …
const W = 640, H = 400;
// Tavaf Sayacı'nın kapağı stüdyoda çizilmedi: haritası elle (zemin aşağı indikçe yakın; Kâbe; öndeki insanlar)
const ELLE = {
  'tavaf-sayaci': c => {
    c.scale(.5, .5); const gri = q => `rgb(${[0, 0, 0].map(() => Math.round(q * 255))})`;
    c.fillStyle = gri(0); c.fillRect(0, 0, 1280, 800); c.fillStyle = gri(.035); c.fillRect(0, 330, 1280, 210);
    let g = c.createLinearGradient(0, 530, 0, 800); g.addColorStop(0, gri(.16)); g.addColorStop(1, gri(.62)); c.fillStyle = g; c.fillRect(0, 530, 1280, 270);
    g = c.createLinearGradient(338, 0, 806, 0); g.addColorStop(0, gri(.13)); g.addColorStop(.2, gri(.19)); g.addColorStop(1, gri(.12)); c.fillStyle = g; c.beginPath(); c.moveTo(434, 70); c.lineTo(794, 174); c.lineTo(806, 560); c.lineTo(338, 560); c.lineTo(357, 208); c.closePath(); c.fill();
    
    [[1115, 1285, 415, 700, .46], [143, 242, 550, 752, .56], [862, 940, 543, 797, .62], [712, 797, 580, 820, .66], [988, 1052, 560, 820, .66], [535, 662, 560, 830, .68], [355, 470, 575, 840, .74], [-20, 115, 612, 840, .74]]
      .forEach(([x0, x1, y0, y1, q]) => { c.fillStyle = gri(q); const w = x1 - x0, m = (x0 + x1) / 2, b = Math.min(w * .34, 34); c.beginPath(); c.arc(m, y0 + b, b, 0, 7); c.fill(); c.beginPath(); c.roundRect(x0, y0 + b * 1.5, w, y1 - y0 - b * 1.5, [w * .42, w * .42, 6, 6]); c.fill(); });
  },
};
const cik = [];
for (const d of window.DERIN) {
  const t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d', { willReadFrequently: true });
  if (d.g) c.drawImage(await Studyo.resim(d.g), 0, 0, W, H); else ELLE[d.ad](c);
  c.setTransform(1, 0, 0, 1, 0, 0); const v = c.getImageData(0, 0, W, H); let a = new Float32Array(W * H), b = new Float32Array(W * H); for (let i = 0; i < a.length; i++) a[i] = v.data[i * 4];
  // yakını genişlet (en büyük komşu), sonra yumuşat
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { if (i * i + j * j > 5) continue; const q = a[Math.min(H - 1, Math.max(0, y + j)) * W + Math.min(W - 1, Math.max(0, x + i))]; if (q > m) m = q; } b[y * W + x] = m; }
  for (let k = 0; k < 2; k++) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const g = (i ? 1 : 2) * (j ? 1 : 2); s += b[Y * W + X] * g; n += g; } a[y * W + x] = s / n; } [a, b] = [b, a]; }
  for (let i = 0; i < a.length; i++) { v.data[i * 4] = v.data[i * 4 + 1] = v.data[i * 4 + 2] = b[i]; v.data[i * 4 + 3] = 255; } c.putImageData(v, 0, 0);
  const u = t.toDataURL('image/webp', .82); kaydet(window.CIKTI + d.ad + '.webp', u); cik.push(d.ad + ' ' + (u.length * .75 / 1024).toFixed(1) + ' KB');
}
return cik.join(' | ');
