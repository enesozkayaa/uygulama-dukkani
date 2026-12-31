// Görünmez tarayıcıyla (Edge) stüdyo sayfasını açar, sahneyi çizdirir, çıkan resimleri diske yazar.
//   node cek.mjs --sahne kiblegah --spp 64 --w 640 --h 400 --cikti C:/…/kiblegah.jpg
//   node cek.mjs --url file:///…/deneme.html --js "return await is()" (genel kullanım; sayfadaki kaydet(ad, dataURL) dosya yazar)
//   node cek.mjs --sunucu 6   : tarayıcıyı 6 saat açık tutar; sonraki çağrılar ona bağlanır (çok daha hızlı başlar)
//   sayfanın kendi ekran fotoğrafı: --betik içinde `await foto('C:/…/ekran.jpg')` (--ew 390 --eh 844 --dpr 2 ile telefon boyu)
//   --angle vulkan|gl|d3d11 (varsayılan vulkan), --bekle ms, --klasor çıktı klasörü, --konsol
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const A = {}; for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i]; if (a.startsWith('--')) { const s = process.argv[i + 1]; if (s === undefined || s.startsWith('--')) A[a.slice(2)] = true; else { A[a.slice(2)] = s; i++; } } }
const BURASI = path.dirname(fileURLToPath(import.meta.url));
const W = +(A.ew || 1280), H = +(A.eh || 800), BEKLE = +(A.bekle || 1200000), klasor = path.resolve(A.klasor || '.');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'studyo-'));
const bayrak = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profil, `--window-size=${W},${H}`, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--allow-file-access-from-files', '--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=' + (A.angle || 'vulkan'), '--force_high_performance_gpu', '--disable-gpu-watchdog', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required'];
if (A.bayrak) bayrak.push(...String(A.bayrak).split(' '));
const SUNUCU = path.join(os.tmpdir(), 'studyo-sunucu.txt');   // açık stüdyo tarayıcısının kapısı
const getirDene = u => new Promise(r => { const q = http.get(u, c => { let d = ''; c.on('data', x => d += x); c.on('end', () => r(d)); }); q.on('error', () => r(null)); q.setTimeout(1500, () => { q.destroy(); r(null); }); });
let acikKapi = null; if (!A.sunucu && !A.ayri && !A.bayrak && !A.angle && fs.existsSync(SUNUCU)) { const k = fs.readFileSync(SUNUCU, 'utf8').trim(); if (await getirDene(`http://127.0.0.1:${k}/json/version`)) acikKapi = k; }
const p = acikKapi ? null : spawn(edge, [...bayrak, 'about:blank'], { stdio: 'ignore' });
let bitti = false;
let sekme = null;
const kapat = async kod => { if (bitti) return; bitti = true; if (acikKapi) { if (sekme) await getirDene(`http://127.0.0.1:${acikKapi}/json/close/${sekme}`); try { fs.rmSync(profil, { recursive: true, force: true }); } catch (e) { /* */ } process.exit(kod); } try { p.kill(); } catch (e) { /* */ } setTimeout(() => { try { fs.rmSync(profil, { recursive: true, force: true, maxRetries: 4, retryDelay: 150 }); } catch (e) { /* */ } process.exit(kod); }, 250); };
const uyku = ms => new Promise(r => setTimeout(r, ms));
if (!A.sunucu) setTimeout(() => { console.error('SÜRE DOLDU'); kapat(3); }, BEKLE + 20000).unref();

function wsBagla(adres) {   // küçük WebSocket istemcisi
  return new Promise((tamam, hata) => {
    const u = new URL(adres), s = net.connect(+u.port, u.hostname), anahtar = crypto.randomBytes(16).toString('base64'); let tampon = Buffer.alloc(0), acik = false, parca = []; const o = { mesaj: null };
    o.yolla = metin => { const v = Buffer.from(metin), n = v.length, m = crypto.randomBytes(4); let b; if (n < 126) b = Buffer.from([0x81, 0x80 | n]); else if (n < 65536) { b = Buffer.alloc(4); b[0] = 0x81; b[1] = 0xfe; b.writeUInt16BE(n, 2); } else { b = Buffer.alloc(10); b[0] = 0x81; b[1] = 0xff; b.writeBigUInt64BE(BigInt(n), 2); } const g = Buffer.alloc(n); for (let i = 0; i < n; i++) g[i] = v[i] ^ m[i & 3]; s.write(Buffer.concat([b, m, g])); };
    s.on('connect', () => s.write(`GET ${u.pathname} HTTP/1.1\r\nHost: ${u.host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${anahtar}\r\nSec-WebSocket-Version: 13\r\n\r\n`));
    const L = []; let boy = 0;
    s.on('error', hata); s.on('data', d => {
      if (!acik) { tampon = Buffer.concat([tampon, d]); const i = tampon.indexOf('\r\n\r\n'); if (i < 0) return; acik = true; tampon = tampon.subarray(i + 4); tamam(o); } else { L.push(d); boy += d.length; if (tampon.length + boy < (o.gerek || 2)) return; tampon = Buffer.concat([tampon, ...L]); L.length = 0; boy = 0; }
      for (;;) { o.gerek = 2; if (tampon.length < 2) return; let n = tampon[1] & 127, k = 2; if (n === 126) { if (tampon.length < 4) return; n = tampon.readUInt16BE(2); k = 4; } else if (n === 127) { if (tampon.length < 10) return; n = Number(tampon.readBigUInt64BE(2)); k = 10; } if (tampon.length < k + n) { o.gerek = k + n; return; } const son = tampon[0] & 128, op = tampon[0] & 15, g = tampon.subarray(k, k + n); tampon = tampon.subarray(k + n); if (op === 0 || op === 1) { parca.push(Buffer.from(g)); if (son) { const m = Buffer.concat(parca).toString(); parca = []; o.mesaj?.(m); } } }
    });
  });
}
const getir = u => new Promise((r, h) => http.get(u, c => { let d = ''; c.on('data', x => d += x); c.on('end', () => r(d)); }).on('error', h));

try {
  const f = path.join(profil, 'DevToolsActivePort'); if (!acikKapi) { for (let i = 0; i < 200 && !fs.existsSync(f); i++) await uyku(50); await uyku(60); }
  const port = acikKapi || fs.readFileSync(f, 'utf8').split('\n')[0].trim(); let hedef;
  if (A.sunucu) { fs.writeFileSync(SUNUCU, port); console.log('stüdyo açık, kapı ' + port); process.on('exit', () => { try { p.kill(); fs.rmSync(SUNUCU); } catch (e) { /* */ } }); await new Promise(r => { p.on('exit', r); setTimeout(r, (+A.sunucu || 5) * 3600e3); }); process.exit(0); }
  if (acikKapi) { hedef = await new Promise((r, h) => { const q = http.request({ host: '127.0.0.1', port, path: '/json/new?about:blank', method: 'PUT' }, c => { let d = ''; c.on('data', x => d += x); c.on('end', () => r(JSON.parse(d))); }); q.on('error', h); q.end(); }); sekme = hedef.id; }
  for (let i = 0; i < 40 && !hedef; i++) { hedef = JSON.parse(await getir(`http://127.0.0.1:${port}/json`)).find(t => t.type === 'page'); if (!hedef) await uyku(50); }
  const ws = await wsBagla(hedef.webSocketDebuggerUrl); let no = 0; const bek = new Map(), dinle = {};
  ws.mesaj = m => { const v = JSON.parse(m); if (v.id) { const b = bek.get(v.id); bek.delete(v.id); v.error ? b[1](new Error(v.error.message)) : b[0](v.result); } else dinle[v.method]?.(v.params); };
  const cdp = (method, params = {}) => new Promise((r, h) => { const id = ++no; bek.set(id, [r, h]); ws.yolla(JSON.stringify({ id, method, params })); });
  const deger = async (kod, bekleSoz = true) => { const r = await cdp('Runtime.evaluate', { expression: kod, awaitPromise: bekleSoz, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 3000)); return r.result.value; };
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: +(A.dpr || 1), mobile: !!A.mobil });
  dinle['Runtime.consoleAPICalled'] = q => { if (q.type === 'error' || q.type === 'warning' || A.konsol) console.log(q.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 2500)); };
  dinle['Runtime.exceptionThrown'] = q => console.log('[HATA]', (q.exceptionDetails.exception?.description || q.exceptionDetails.text).slice(0, 2500));
  dinle['Log.entryAdded'] = q => { if (q.entry.level === 'error') console.log('[ağ]', q.entry.text.slice(0, 200), q.entry.url || ''); };
  await cdp('Runtime.addBinding', { name: '__kaydet' });
  dinle['Runtime.bindingCalled'] = async q => { let { ad, veri, foto } = JSON.parse(q.payload); const y = path.isAbsolute(ad) ? ad : path.join(klasor, ad); fs.mkdirSync(path.dirname(y), { recursive: true }); if (foto) veri = (await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data; fs.writeFileSync(y, Buffer.from(veri.replace(/^data:[^,]*,/, ''), 'base64')); if (foto) await cdp('Runtime.evaluate', { expression: `window.__foto[${foto}]()` }); console.log('kaydedildi', y, (fs.statSync(y).size / 1024 | 0) + ' KB'); };
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.kaydet=(ad,veri)=>__kaydet(JSON.stringify({ad,veri}));window.__foto={};window.foto=ad=>new Promise(r=>{const n=Object.keys(__foto).length+1;__foto[n]=r;__kaydet(JSON.stringify({ad,foto:n}));});' });
  const yuklendi = new Promise(r => { dinle['Page.loadEventFired'] = r; });
  const url = A.url || 'file:///' + path.join(BURASI, 'studyo.html').replace(/\\/g, '/').replace(/ /g, '%20') + (A.sahne ? '?sahne=' + A.sahne : '');
  await cdp('Page.navigate', { url }); await Promise.race([yuklendi, uyku(BEKLE)]);
  if (A.hazir) { const t = Date.now(); while (!(await deger(`!!(${A.hazir})`)) && Date.now() - t < BEKLE) await uyku(100); }
  const kod = A.betik ? fs.readFileSync(A.betik, 'utf8') : A.js || (A.sahne ? `return await Studyo.is(${JSON.stringify(A)})` : '');
  if (kod) { const r = await deger(`(async()=>{${kod}\n})()`); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r)); }
  await uyku(200); kapat(0);
} catch (e) {
  // Yeni bir sahnenin ilk derlemesi uzun sürerse bağlantı yarım kalabiliyor; ikinci açılışta sürücünün önbelleğinden gelir
  const deneme = +(process.env.STUDYO_DENEME || 0);
  if (/TEKRAR:/.test(e.message) && deneme < 4) { if (acikKapi) await getirDene(`http://127.0.0.1:${acikKapi}/json/close/${sekme}`); else try { p.kill(); } catch (x) { /* */ } bitti = true; const c = spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, STUDYO_DENEME: deneme + 1 } }); c.on('exit', k => process.exit(k ?? 1)); } else { console.error('HATA:', e.message); kapat(1); }
}
