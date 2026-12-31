// Kareleri tek dosyada toplar (rekat-3b.js okur):  node insan-kareleri/paketle.mjs hareket|donen C:/kare/klasoru [cikti.bin]
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const B = path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g, '/'), ST = path.dirname(B).replace(/\\/g, '/'), [tur, K] = process.argv.slice(2), k = createRequire(import.meta.url)(B + '/kareler.js');
const Insan = vm.runInNewContext(fs.readFileSync(ST + '/sahneler/insan.js', 'utf8').replace("'use strict';", '') + ';Insan', { Studyo: { sahne() {} }, window: {}, Math, console });
let PK; if (tur === 'hareket') PK = { KLASOR: K + '/h', ADLAR: k.l.map(x => x.d), CEP: k.l.map(x => Insan.cepYeri(x.d)), W: 640, H: 640, EK: { hiz: k.HIZ }, Q: .82, QA: .58 };   // geçiş kareleri bulanık, daha küçük dosya yeter
else { // dönen kişi: her cebin en iyi göründüğü açı da yazılır
  const c = [...Array(k.DON).keys()].map(i => Insan.cepYeri('T', i * 360 / k.DON)), yon = {}; for (const id in c[0]) { const C = Insan.cepler(Insan.poz('T'))[id]; let en = -9; for (let a = 0; a < 360; a += 5) { const r = a * Math.PI / 180, z = C.n[0] * Math.sin(r) + C.n[2] * Math.cos(r); if (z > en) { en = z; yon[id] = a; } } }
  PK = { KLASOR: K + '/t', ADLAR: c.map((_, i) => 'T' + i * 360 / k.DON), CEP: c, W: 420, H: 640, EK: { yon }, Q: .74 }; console.log(JSON.stringify(yon)); }
PK.CIKTI = process.argv[4] || path.resolve(ST, `../../../NamazVakti/gorsel/insan/${tur}.bin`).replace(/\\/g, '/'); fs.mkdirSync(path.dirname(PK.CIKTI), { recursive: true });
fs.writeFileSync(K + '/pk.js', 'window.PK=' + JSON.stringify(PK) + ';' + fs.readFileSync(B + '/paketle.js', 'utf8')); console.log(execFileSync('node', ['cek.mjs', '--betik', K + '/pk.js', '--bekle', '100000'], { cwd: ST, encoding: 'utf8' }).split('\n').slice(-3).join('\n'));
