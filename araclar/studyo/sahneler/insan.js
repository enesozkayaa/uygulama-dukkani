'use strict';
// =============================================================
// NAMAZ KILAN KİŞİ (temsilî, yüz hatları yok) - Namaz Vakti'nin rekat sayacı için
// Eklemler burada (JS) hesaplanır, beden SDF ile kurulur. Birim: 1 = 10 cm. Kişi +x'e (kıbleye) bakar; sağ eli +z.
//   --durus K|R|D|M|Q|S|O|SA|SO   --durus "K>R:0.5" (iki duruşun arası)   --don derece (döner kaide, cep seçimi)
// Duruşlar (Hanefî, erkek): K kıyam (sağ el sol elin üstünde, göbek altında) · R rükû (sırt düz, eller dizde) · D kavme (eller yanda)
//   S secde (alın ve burun yerde, eller yüz hizasında, dirsekler kalkık, ayak parmakları kıbleye) · O oturuş (sol ayak yatık, sağ ayak dik, eller uylukta)
// =============================================================
const Insan = (() => {
  const RAD = Math.PI / 180, yn = a => [Math.sin(a * RAD), Math.cos(a * RAD)], top = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), cik = (a, b) => a.map((x, i) => x - b[i]), nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = a => Math.hypot(...a), nor = a => { const l = boy(a) || 1; return a.map(x => x / l); }, ucu = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const UY = 4.5, BA = 3.8, UK = 2.9, OK = 2.6, DIZ = [5.0, .72];
  // t1 bel, t2 sırt, nb boyun, hb baş eğimi (dikten öne derece); hy baş dönüşü; el: bilek yeri, yönü, avuç yönü; dir: dirsek yönü; ay: ayak tarağının yeri ve ayağın dikliği
  const el = (x, y, z, d, a, dir) => ({ b: [x, y, z], d, a, dir }), ay = (bx, bz, phi, by = .24) => ({ bx, bz, phi, by });
  const POZ = {
    K: { p: [.12, 9.55], t1: 1, t2: 4, nb: 12, hb: 24, hy: 0, R: el(1.62, 9.72, .62, [.16, -.12, -1], [-1, 0, -.1], [-.55, -.25, 1]), L: el(1.28, 9.66, -.42, [.14, -.10, 1], [-1, 0, .1], [-.55, -.25, -1]), rf: ay(1.45, .86, 0), lf: ay(1.45, -.86, 0) },
    D: { p: [.12, 9.55], t1: 1, t2: 3, nb: 10, hb: 14, hy: 0, R: el(.45, 9.15, 2.32, [.10, -1, -.06], [0, 0, -1], [-1, 0, .2]), L: el(.45, 9.15, -2.32, [.10, -1, .06], [0, 0, 1], [-1, 0, -.2]), rf: ay(1.45, .86, 0), lf: ay(1.45, -.86, 0) },
    T: { p: [.12, 9.55], t1: 0, t2: 2, nb: 5, hb: 5, hy: 0, R: el(.35, 9.55, 3.15, [.06, -1, .10], [0, 0, -1], [-1, 0, .35]), L: el(.35, 9.55, -3.15, [.06, -1, -.10], [0, 0, 1], [-1, 0, -.35]), rf: ay(1.45, 1.05, 0), lf: ay(1.45, -1.05, 0) },
    E: { p: [.12, 9.55], t1: 0, t2: 2, nb: 10, hb: 14, hy: 0, R: el(1.18, 14.75, 1.62, [.05, 1, -.10], [1, -.05, 0], [-.25, -1, .75]), L: el(1.18, 14.75, -1.62, [.05, 1, .10], [1, -.05, 0], [-.25, -1, -.75]), rf: ay(1.45, .86, 0), lf: ay(1.45, -.86, 0) },
    R: { p: [-1.45, 8.967], t1: 82, t2: 90, nb: 90, hb: 88, hy: 0, R: el(.12, 5.38, 1.05, [.16, -1, .04], [-1, -.16, 0], [-.2, .2, 1]), L: el(.12, 5.38, -1.05, [.16, -1, -.04], [-1, -.16, 0], [-.2, .2, -1]), rf: ay(1.45, .86, 0), lf: ay(1.45, -.86, 0) },
    M: { p: [1.15, 7.05], t1: 27, t2: 35, nb: 36, hb: 40, hy: 0, R: el(3.35, 6.35, 1.42, [.75, -.62, -.05], [-.3, -.95, 0], [-.7, .1, .8]), L: el(3.35, 6.35, -1.42, [.75, -.62, .05], [-.3, -.95, 0], [-.7, .1, -.8]), rf: ay(1.45, .88, 42), lf: ay(1.45, -.88, 42) },
    Q: { th: 0, t1: 9, t2: 16, nb: 20, hb: 26, hy: 0, R: el(6.35, 6.0, 1.45, [.45, -.88, -.05], [-.8, -.4, 0], [-1, 0, .5]), L: el(6.35, 6.0, -1.45, [.45, -.88, .05], [-.8, -.4, 0], [-1, 0, -.5]), rf: ay(1.45, .88, 65), lf: ay(1.45, -.88, 65) },
    N: { th: 1, t1: 58, t2: 78, nb: 80, hb: 66, hy: 0, R: el(8.95, 2.15, 1.72, [.86, -.50, 0], [.1, -1, 0], [-1, .2, .6]), L: el(8.95, 2.15, -1.72, [.86, -.50, 0], [.1, -1, 0], [-1, .2, -.6]), rf: ay(1.45, .88, 65), lf: ay(1.45, -.88, 65) },
    S: { th: 4, t1: 105, t2: 132, nb: 150, hb: 104, hy: 0, om: .45, R: el(9.38, .34, 1.86, [1, -.02, -.05], [0, -1, 0], [-1, .5, .42]), L: el(9.38, .34, -1.86, [1, -.02, .05], [0, -1, 0], [-1, .5, -.42]), rf: ay(1.45, .88, 65), lf: ay(1.45, -.88, 65) },
    Y: { th: 38, t1: 62, t2: 80, nb: 78, hb: 62, hy: 0, R: el(6.7, 2.0, 1.5, [.92, -.35, 0], [0, -1, 0], [-1, .2, .5]), L: el(6.7, 2.0, -1.5, [.92, -.35, 0], [0, -1, 0], [-1, .2, -.5]), rf: ay(1.35, 1.02, 70), lf: ay(.75, -.74, 112, .30) },
    O: { th: 72, t1: 0, t2: 6, nb: 16, hb: 30, hy: 0, R: el(3.0, 2.52, 1.18, [.97, -.22, -.06], [0, -1, 0], [-.8, .2, .7]), L: el(3.0, 2.52, -1.18, [.97, -.22, .06], [0, -1, 0], [-.8, .2, -.7]), rf: ay(1.15, 1.22, 80), lf: ay(-.32, -.42, 154, .36) }
  };
  for (const k in POZ) { POZ[k].rk = [1, .02, .05]; POZ[k].lk = [1, .02, -.05]; POZ[k].om = POZ[k].om || 0; } POZ.O.rk = [1, -.36, 0]; POZ.O.lk = [1, .12, -.05];   // rk/lk: dizin baktığı yön
  POZ.SA = { ...POZ.O, hy: 72, hb: 14, nb: 8 }; POZ.SO = { ...POZ.O, hy: -72, hb: 14, nb: 8 };
  const kar = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : Array.isArray(a) ? a.map((x, i) => kar(x, b[i], t)) : Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, kar(a[k] ?? 0, b[k] ?? 0, t)]));
  const leg = o => { if (o.p) return o; const k = yn(o.th), g = yn(o.t1); return { ...o, p: [DIZ[0] - k[0] * 4.46 + g[0] * .45, DIZ[1] + k[1] * 4.46 + g[1] * .45] }; };
  // duruş adı ya da "A>B:t"
  function poz(s) { const m = /^(\w+)>(\w+):([\d.]+)$/.exec(s); if (!m) return leg(POZ[s]); let a = POZ[m[1]], b = POZ[m[2]]; const t = +m[3]; if (a.th === undefined || b.th === undefined) { a = leg(a); b = leg(b); const { th: _1, ...x } = a, { th: _2, ...y } = b; return kar(x, y, t); } return leg(kar(a, b, t)); }
  function ik(a, c, l1, l2, dir) { let v = cik(c, a), d = boy(v); const e = v.map(x => x / d); if (d > (l1 + l2) * .998) { d = (l1 + l2) * .998; c = top(a, e, d); } const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = nor(top(dir, e, -nok(dir, e))); return [top(top(a, e, x), n, h), c]; }
  // 31 vektör: gölgeleyicideki B[] ile aynı sıra
  function kemik(o) {
    const g1 = yn(o.t1), g2 = yn(o.t2), P = [...o.p, 0], bel = [P[0] + g1[0] * 2.2, P[1] + g1[1] * 2.2, 0], om = [bel[0] + g2[0] * 3, bel[1] + g2[1] * 3, 0], gn = yn(o.nb), hu = yn(o.hb), boyun = [om[0] + gn[0] * .7, om[1] + gn[1] * .7, 0], bas = [om[0] + gn[0] * 1.55 + hu[0] * .42, om[1] + gn[1] * 1.55 + hu[1] * .42, 0];
    const pu = [g1[0], g1[1], 0], pf = [g1[1], -g1[0], 0], cu = [g2[0], g2[1], 0], cf = [g2[1], -g2[0], 0], hU = [hu[0], hu[1], 0], hf0 = [hu[1], -hu[0], 0], y = o.hy * RAD, hr = [0, 0, 1], hf = nor(top(hf0.map(v => v * Math.cos(y)), hr, Math.sin(y)));
    const kol = (e, s) => { const om1 = top(top(top(om, cu, -.28), cf, -(o.om || 0)), [0, 0, 1], 1.64 * s), [di, bi] = ik(om1, e.b, UK, OK, e.dir); return [om1, di, bi, nor(e.d), nor(e.a)]; };
    const bac = (f, s, dy) => { const kal = [P[0] - pu[0] * .45, P[1] - pu[1] * .45, .88 * s], c = Math.cos(f.phi * RAD), si = Math.sin(f.phi * RAD), vx = 1.45 * c - .60 * si, vy = -1.45 * si - .60 * c, ank = [f.bx - vx, f.by - vy, f.bz + (f.phi > 100 ? -.25 * s * (f.phi - 100) / 55 : 0)], tar = [f.bx, f.by, f.bz], [diz, an2] = ik(kal, ank, UY, BA, dy), k = Math.min(1, Math.max(0, (f.phi - 95) / 45)), v = nor([vx, vy, 0]), pr = nor([1 - k + v[0] * k, v[1] * k, 0]); return [kal, diz, an2, tar, top(tar, pr, .62)]; };
    return [P, bel, om, boyun, bas, ...kol(o.R, 1), ...kol(o.L, -1), ...bac(o.rf, 1, o.rk), ...bac(o.lf, -1, o.lk), pu, pf, cu, cf, hU, hf];
  }
  // cepler: kemiğe bağlı yer (dünya) ve dışa bakan yön
  function cepler(o) {
    const B = kemik(o), [P, , om] = B, pu = B[25], pf = B[26], cu = B[27], cf = B[28], z = [0, 0, 1], u = (c, f, up, x, y, w, nx, nz) => ({ y: top(top(top(c, f, x), up, y), z, w), n: nor(top(f.map(v => v * nx), z, nz)) });
    const uyluk = (i, s) => { const a = B[i], b = B[i + 1], e = nor(cik(b, a)), ile = nor(cik(pf, e.map(v => v * nok(pf, e)))); return { y: top(top(top(a, e, .55), ile, .80), z, .42 * s), n: nor(top(ile, z, .45 * s)) }; };
    const kaba = s => ({ y: top(top(top(P, pf, -1.18), pu, -.42), z, .82 * s), n: nor(top(pf.map(v => -v), z, .25 * s)) });
    return { 'on-sag': uyluk(15, 1), 'on-sol': uyluk(20, -1), gomlek: u(om, cf, cu, 1.20, -1.75, -.72, 1, -.15), 'ic-sag': u(om, cf, cu, 1.22, -2.2, .98, 1, .25), 'ic-sol': u(om, cf, cu, 1.22, -2.55, -1.02, 1, -.25), 'yan-sag': u(om, cf, cu, 1.05, -4.0, 1.18, .8, .6), 'yan-sol': u(om, cf, cu, 1.05, -4.0, -1.18, .8, -.6), 'arka-sag': kaba(1), 'arka-sol': kaba(-1) };
  }
  const KAMERA = { sahne: { yer: [-7.5, 12.8, 33], hedef: [5.0, 8.5, 0], aci: 33.5, w: 640, h: 640 }, kaide: { yer: [0, 11.0, 41], hedef: [0, 9.15, 0], aci: 27.5, w: 420, h: 640 } };
  function izdusum(k, p) { const I = nor(cik(k.hedef, k.yer)), sg = nor(ucu(I, [0, 1, 0])), yk = ucu(sg, I), v = cik(p, k.yer), z = nok(v, I), t = Math.tan(k.aci * Math.PI / 360); return [.5 + nok(v, sg) / z / t / 2 * k.h / k.w, .5 - nok(v, yk) / z / t / 2]; }
  // bir karedeki ceplerin resimdeki yeri ve kameraya ne kadar dönük olduğu: { id: [x, y, görünürlük] }
  function cepYeri(durus, don) { const k = KAMERA[don === undefined ? 'sahne' : 'kaide'], a = (don || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dg = q => [q[0] * c - q[2] * s, q[1], q[0] * s + q[2] * c], C = cepler(poz(durus)), o = {}; for (const id in C) { const y = dg(C[id].y), n = dg(C[id].n), g = nok(n, nor(cik(k.yer, y))), q = izdusum(k, y); o[id] = [+q[0].toFixed(4), +q[1].toFixed(4), +Math.max(0, Math.min(1, g * 2.2 + .25)).toFixed(2)]; } return o; }
  return { KAMERA, cepYeri, izdusum, POZ, poz, kemik, cepler, nor, cik, top, nok, ucu, boy };
})();

Insan.GLSL = `
uniform vec3 B[31];
vec3 yerel(vec3 p,vec3 c,vec3 f,vec3 u){ p-=c; return vec3(dot(p,f),dot(p,u),dot(p,cross(f,u))); }   // x ileri, y yukarı, z sağ
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
// kumaş kırışığı: eksene dik, eklem yakınında derin
float kir(vec3 p,vec3 a,vec3 b,float s,float g0,float g1){ vec3 e=b-a; float L=length(e); e/=L; vec3 q=p-a; float t=dot(q,e),u=clamp(t/L,0.,1.); vec3 r=q-e*t; float n=gur(r*.85+e*(t*1.75)+s)*.62+gur(r*1.9+e*(t*3.9)+s*2.3)*.30+gur(r*4.2+e*(t*8.)+s)*.10-.5; return n*mix(g0,g1,u*u); }
float bacak(vec3 p,int i,float s){ vec3 K=B[i],D=B[i+1],A=B[i+2],y=A+(D-A)*.10; float a=kapsK(p,K,D,.95,.70),b=kapsK(p,D,y,.70,.57); float d=sm(a,b,.42); if(d<.5){ d+=kir(p,K,D,s,.13,.20)*smoothstep(.6,.0,a-d+.1)+kir(p,D,y,s+5.,.20,.12)*smoothstep(.6,.0,b-d+.1); } return d; }
float kol(vec3 p,int i,float s){ vec3 O=B[i],D=B[i+1],W=B[i+2]; float a=kapsK(p,O,D,.70,.55),b=kapsK(p,D,W-(W-D)*.05,.55,.44),d=sm(a,b,.34); if(d<.5) d+=kir(p,O,D,s,.10,.20)*smoothstep(.5,.0,a-d+.1)+kir(p,D,W,s+3.,.20,.10)*smoothstep(.5,.0,b-d+.1); return d; }
float ayak(vec3 p,int i){ vec3 A=B[i+2],T=B[i+3],U=B[i+4],v=normalize(T-A),dz=normalize(B[i+1]-A),h=A-dz*.42-v*.42; float d=kapsK(p,A+dz*.2,h,.40,.36); d=sm(d,kapsK(p,h,T,.36,.34),.3); d=sm(d,kapsK(p,A+v*.2,T,.36,.30),.3); vec3 yn=normalize(cross(v,vec3(0.,0.,1.))+1e-4); d=sm(d,kapsK(p,T+vec3(0.,0.,.14),U+vec3(0.,0.,.10),.30,.19),.16); return sm(d,kapsK(p,T-vec3(0.,0.,.16),U-vec3(.10,0.,.14),.28,.17),.16); }
float elD(vec3 p,int i){ vec3 W=B[i+2],d=B[i+3],n=B[i+4]; n=normalize(n-d*dot(n,d)); vec3 y=cross(d,n),q=p-W; float sg=i==5?1.:-1.; q=vec3(dot(q,d),dot(q,n),dot(q,y)*sg); if(length(q-vec3(.9,0.,0.))>1.9) return length(q-vec3(.9,0.,0.))-1.6;
  float r=kapsK(q,vec3(-.35,0.,0.),vec3(.1,0.,0.),.30,.27); r=sm(r,kutu(q-vec3(.45,0.,0.),vec3(.45,.145,.41),.14),.22); for(int k=0;k<4;k++){ float z=-.30+.20*float(k),L=k==0?.62:k==1?.74:k==2?.80:.70; r=sm(r,kapsK(q,vec3(.85,0.,z),vec3(.92+L,.06,z*1.05),.115,.088),.05); }
  return sm(r,kapsK(q,vec3(.18,.05,.36),vec3(.78,.12,.66),.14,.10),.14); }
// malzemeler: 1 mont 2 gömlek 3 pantolon 4 ten 5 saç 6 takke 7 çorap 8 ayakkabısız taban 9 fermuar
vec2 insanH(vec3 p){
  vec3 qc=yerel(p,B[2],B[28],B[27]),qp=yerel(p,B[0],B[26],B[25]),qb=yerel(p,B[1],normalize(B[26]+B[28]),normalize(B[25]+B[27])),qh=yerel(p,B[4],B[30],B[29]); vec2 r;
  // gövde: göğüs, bel, kalça kuşağı
  float g=elips(qc-vec3(.02,-1.45,0.),vec3(1.16,1.95,1.68)); g=sm(g,kapsK(p,B[5]-vec3(0.,0.,.34),B[10]+vec3(0.,0.,.34),.70,.70),.75); float bl=elips(qb-vec3(.06,-.10,0.),vec3(1.18,1.75,1.46)); g=sm(g,bl,.85);
  vec3 h=qp-vec3(.02,1.02,0.); float ke=kutu2(vec2(length(h.xz*vec2(1.,.80))-1.08,h.y),vec2(.13,.46),.12); // bel lastiği
  float mo=sm(g,ke,.30); if(mo<.6) mo+=(gur(vec3(qb.x*1.3,qb.y*2.6,qb.z*1.1)+3.)*.6+gur(vec3(qb.x*2.8,qb.y*5.6,qb.z*2.4))*.3-.45)*.16; float kR=kol(p,5,11.),kL=kol(p,10,23.); mo=sm(mo,min(kR,kL),.30);
  float ac=.40+.30*smoothstep(-3.6,.2,qc.y)-.02*sin(qc.y*2.); bool on=qc.x>.2; float gm=elips(qc-vec3(-.03,-1.35,0.),vec3(1.06,1.95,1.46)); gm=sm(gm,elips(qb-vec3(-.02,-.10,0.),vec3(1.09,1.8,1.32)),.8);
  if(on){ float yar=abs(qc.z)-ac; float o=max(mo,-max(yar,.55-qc.x)); mo=mix(mo,o,1.); mo=min(mo,max(length(vec2(yar,g+.02))-.075,-(qc.x-.35))); }  // açık ön, fermuar kenarı
  r=vec2(mo,1.); if(qc.x>.3&&gm<r.x) r=vec2(gm,2.);
  // yakalar
  vec3 ny=p-B[3]; float yk=length(vec2(length(yerel(p,B[3]-B[27]*.42,B[28],B[27]).xz*vec2(.95,1.))-.66,yerel(p,B[3]-B[27]*.42,B[28],B[27]).y*.62))-.20; if(yk<r.x) r=vec2(yk,1.); float gy=length(vec2(length(yerel(p,B[3]-B[27]*.12,B[28],B[27]).xz*vec2(.95,1.))-.53,yerel(p,B[3]-B[27]*.12,B[28],B[27]).y*.75))-.13; if(gy<r.x) r=vec2(gy,2.);
  // pantolon
  float bR=bacak(p,15,2.),bL=bacak(p,20,31.),pa=elips(qp-vec3(-.02,.10,0.),vec3(1.10,1.42,1.50)); pa=sm(sm(pa,bR,.55),bL,.55); if(pa<r.x) r=vec2(pa,3.);
  // eller, ayaklar
  float e=min(elD(p,5),elD(p,10)); if(e<r.x) r=vec2(e,4.); float a=min(ayak(p,15),ayak(p,20)); if(a<r.x) r=vec2(a,7.);
  float ma=min(max(length(p-B[7])-.55,abs(dot(p-B[7],normalize(B[7]-B[6]))+.02)-.07),max(length(p-B[12])-.55,abs(dot(p-B[12],normalize(B[12]-B[11]))+.02)-.07)); if(ma<r.x) r=vec2(ma,2.);
  // baş ve boyun
  float b=elips(qh-vec3(-.06,.16,0.),vec3(1.00,1.06,.80)); b=sm(b,elips(qh-vec3(.22,-.42,0.),vec3(.70,.78,.60)),.45); b=sm(b,kapsK(p,B[3]-B[27]*.6,B[4]-B[29]*.45-B[30]*.12,.55,.50),.30); b=sm(b,length((qh-vec3(-.02,-.10,abs(qh.z)>0.?sign(qh.z)*.80:0.))*vec3(1.,.72,1.6))-.20,.07); if(b<r.x) r=vec2(b,4.);
  float sc=elips(qh-vec3(-.10,.20,0.),vec3(1.05,1.08,.86)); sc=max(sc,-(qh.y+.42+.9*max(qh.x+.15,0.)*1.4)+max(0.,qh.x-.35)*3.); sc=max(sc,qh.y-.62); if(sc<r.x) r=vec2(sc,5.);
  vec3 qt=qh-vec3(-.10,.40,0.); float tk=elips(qt,vec3(1.10,.86,.92)); tk=max(tk,-(qt.y-.10)-.02); tk=min(tk,max(abs(elips(qt*vec3(1.,.4,1.),vec3(1.11,.9,.93)))-.03,abs(qt.y-.18)-.16)); if(tk<r.x) r=vec2(tk,6.);
  return r; }
void insanM(int id,vec3 p,vec3 n,inout Mal m){
  vec3 qc=yerel(p,B[2],B[28],B[27]),qp=yerel(p,B[0],B[26],B[25]); float dk=gur(p*vec3(31.,37.,34.)),d2=gur(p*vec3(13.,17.,15.)+4.);
  if(id==1){ m.r=mix(vec3(.026,.040,.085),vec3(.052,.074,.140),dk*.6+d2*.4); m.p=.74; float yc=min(abs(length(vec2(qc.y+4.05+.55*(abs(qc.z)-1.2),0.))),9.); if(qc.x>.5&&abs(abs(qc.z)-1.22)<.42&&yc<.055) m.r=vec3(.010,.014,.030); if(qc.x>.2&&abs(abs(qc.z)-(.40+.30*smoothstep(-3.6,.2,qc.y)))<.085){ m.r=vec3(.55,.56,.58); m.m=.9; m.p=.32; } }
  else if(id==2){ m.r=vec3(.70,.74,.80)*(.90+.12*dk); m.p=.82; if(qc.x>.4){ vec2 k=vec2(qc.z+.72,qc.y+1.80); float e=kutu2(k,vec2(.40,.46),.06); if(abs(e)<.022||(e<0.&&abs(k.y-.30)<.018)) m.r*=.42; if(abs(qc.z)<.02&&true) m.r*=.6; if(length(vec2(qc.z,fract(qc.y*.95)-.5))<.065) m.r=vec3(.88); } }
  else if(id==3){ m.r=mix(vec3(.085,.085,.092),vec3(.135,.134,.140),dk*.55+d2*.45); m.p=.84; vec3 q=qp; float s=abs(q.z); if(q.x<-.2){ vec2 k=vec2(s-.82,q.y+.42); float e=kutu2(k,vec2(.42,.47),.05); if(abs(e)<.022||(e<0.&&abs(k.y-.33)<.02)) m.r*=.35; } }
  else if(id==4){ m.r=vec3(.56,.325,.215)*(.93+.12*d2); m.p=.50; m.cila=.16; m.cilaP=.42; }
  else if(id==5){ m.r=vec3(.022,.016,.013)*(.7+.7*dk); m.p=.55; }
  else if(id==6){ vec3 q=yerel(p,B[4],B[30],B[29])-vec3(-.10,.40,0.); float a=atan(q.z,q.x)*9.,y=acos(clamp(q.y/1.0,-1.,1.))*8.5; vec2 f=fract(vec2(a,y))-.5; float o=length(f); m.r=vec3(.80,.78,.72)*mix(.52,1.,smoothstep(.10,.26,o)); m.p=.85; m.N=normalize(n+(vec3(gur(p*21.),gur(p*21.+5.),gur(p*21.+9.))-.5)*.35); }
  else { m.r=vec3(.17,.175,.19)*(.85+.3*dk); m.p=.9; }
  if(id<4||id==7) m.N=normalize(n+(vec3(gur(p*26.),gur(p*26.+5.),gur(p*26.+9.))-.5)*.16); }
`;

// Oda: güneş alan sıvalı duvar, çini kuşak, halı; kişi seccadenin üstünde
Studyo.sahne('insan', async A => {
  if (!window.Seccade) await new Promise((r, h) => { const s = document.createElement('script'); s.src = 'sahneler/seccade.js'; s.onload = r; s.onerror = h; document.head.append(s); });
  const pz = Insan.poz(A.durus || 'K'), B = new Float32Array(Insan.kemik(pz).flat()), kaide = A.don !== undefined, d = (+(A.don || 0)) * Math.PI / 180;
  const kam = Insan.KAMERA[kaide ? 'kaide' : 'sahne'];
  return {
    w: kaide ? 420 : 640, h: 640, kamera: { ...kam, diyafram: 0, odak: kam.hedef },
    isiklar: kaide ? [{ tur: 'levha', tek: false, m: [-13, 25, 24], u: [3.6, 0, 3.0], v: [-1.6, 3.8, 1.8], renk: [30, 25, 18], gor: false }, { tur: 'levha', tek: false, m: [21, 14, 17], u: [4, 0, -5], v: [-2, 6, 0], renk: [2.6, 3.5, 5.2], gor: false }, { tur: 'levha', m: [15, 19, -11], u: [2.2, 0, 2.6], v: [0, 3.4, 0], renk: [34, 24, 13], gor: false }]
      : [{ tur: 'levha', tek: false, m: [22, 25, 23], u: [-3.4, 0, 3.2], v: [-1.6, 3.4, -1.6], renk: [50, 38, 24], gor: false }, { tur: 'levha', tek: false, m: [-20, 15, 24], u: [5, 0, 5], v: [0, 7, 0], renk: [1.7, 2.3, 3.4], gor: false }],
    uzak: 120, kes: 3.5, sek: 6, adim: 200, adimG: 110, adimK: .74, bitis: .0016, silme: .62, // --bulanik g: gerçek kamera gibi hareket bulanıklığı (duruşlar arası yolun g kadarı boyunca örtücü açık kalır)
    kare: A.bulanik ? i => { const m = /^(\w+>\w+):([\d.]+)$/.exec(A.durus); let h = 0, f = .5; for (let k = (i % 256) + 1; k; k >>= 1, f /= 2) if (k & 1) h += f; const t = Math.min(1, Math.max(0, +m[2] + (h - .5) * A.bulanik)); return { B: new Float32Array(Insan.kemik(Insan.poz(m[1] + ':' + t.toFixed(5))).flat()) }; } : null,
    uniform: { B, uDon: [Math.cos(d), Math.sin(d)], uKd: kaide ? 1 : 0, uBos: A.bos ? 1 : 0 },
    film: { poz: kaide ? .62 : .72, kontrast: 1.22, doygun: 1.14, parlama: .07, vinyet: .30, gren: 0, isik: [1.02, 1, .97], golge: [.97, 1, 1.03] }, dokular: ({ tuval }) => ({ dSec: { resim: tuval(912, 1536, (c, w, h) => { Seccade.ciz(c, w, h, 1200); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#24484a'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }) } }),
    glsl: `uniform vec2 uDon; uniform int uKd,uBos; uniform sampler2D dSec; ` + Insan.GLSL + `
vec3 dn(vec3 p){ return vec3(p.x*uDon.x+p.z*uDon.y,p.y,-p.x*uDon.y+p.z*uDon.x); } vec3 dg(vec3 p){ return vec3(p.x*uDon.x-p.z*uDon.y,p.y,p.x*uDon.y+p.z*uDon.x); }
vec3 ortam(vec3 d){ return mix(vec3(.085,.070,.056),vec3(.150,.165,.200),smoothstep(-.4,.9,d.y)); }
// pencere ışığı: duvara düşen, sivri kemerli iki pencerenin çarpık ışığı (kafes gölgesiyle)
float pencere(vec2 u){ u.x+=u.y*.34; float t=0.; for(int k=0;k<3;k++){ vec2 q=u-vec2(1.2+6.9*float(k),13.6); float y=q.y-1.9,a=q.y>1.9?max(length(vec2(abs(q.x)+1.5,y))-3.62,0.):max(abs(q.x)-2.12,0.); a=max(a,max(-q.y-4.2,0.)); float ic=1.-smoothstep(0.,.34,a); vec2 f=abs(fract(q*vec2(.70,.62)+.5)-.5); float kf=smoothstep(.02,.20,min(f.x,f.y)); vec2 h=fract(q*vec2(.70,.62))-.5; kf*=1.-.55*smoothstep(.20,.08,abs(length(h)-.30)); t+=ic*mix(.18,1.,kf); } return t; }
vec2 harita(vec3 p){ vec2 r=vec2(p.y+(uKd==1?.42:.06),20.); r=bi(r,vec2(p.z+13.5,21.));
  if(uKd==1){ r=bi(r,vec2(sil(p-vec3(0.,-.21,0.),4.3,.21,.06),23.)); } else r=bi(r,vec2(kutu(p-vec3(5.6,-.03,0.),vec3(6.4,.05+.012*gur(p*6.),3.8),.03),22.));
  r=bi(r,vec2(kutu(p-vec3(0.,0.,-13.4),vec3(60.,1.1,.35),.08),24.)); if(uBos==1) return r; vec3 q=uKd==1?dn(p):p; vec2 k=insanH(q); k.x*=.80; return bi(r,k); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){
  if(id<20){ vec3 q=uKd==1?dn(p):p,k=uKd==1?dn(n):n; m.N=k; insanM(id,q,k,m); if(uKd==1) m.N=dg(m.N); return; }
  if(id==20){ vec2 u=p.xz*.42; float s=fract(p.x/13.+.12); vec3 c=mix(vec3(.035,.105,.120),vec3(.050,.150,.165),gur(p*9.)); vec2 f=abs(fract(u)-.5); float e=abs(f.x+f.y-.42); c=mix(c,vec3(.42,.30,.12),smoothstep(.030,.018,e)*.75); c=mix(c,vec3(.38,.27,.11),smoothstep(.012,.006,abs(s-.5))); m.r=c*(.72+.5*gur(p*27.)); m.p=.95; m.N=normalize(n+(vec3(gur(p*17.),0.,gur(p*17.+7.))-.5)*.5); }
  else if(id==22){ vec2 u=vec2(.5+p.z/7.6,(p.x+.80)/12.8); vec3 c=texture(dSec,vec2(u.x,u.y)).rgb; if(n.y<.5) c*=.6; m.r=c*(.80+.35*gur(p*31.)); m.p=.95; m.N=normalize(n+(vec3(gur(p*19.),0.,gur(p*19.+7.))-.5)*.45); }
  else if(id==23){ m.r=mermerR(p*1.6,vec3(.74,.72,.68),vec3(.40,.39,.38)); m.p=.22; m.cila=.5; m.cilaP=.12; }
  else if(id==24){ m.r=vec3(.24,.115,.05)*(.7+.6*gur(vec3(p.x*.8,p.y*9.,p.z*9.))); m.p=.45; m.cila=.4; m.cilaP=.2; }
  else { m.r=(uKd==1?vec3(.30,.235,.165):mix(vec3(.24,.180,.120),vec3(.95,.76,.46),pencere(p.xy)))*(.88+.17*fbm(p*.7,4)+.05*gur(p*vec3(6.,6.,3.))); m.p=.92; if(p.y<6.4){ vec2 u=vec2(p.x,p.y-1.1)/1.76,i=floor(u),f=fract(u)-.5; float l=length(f),y=atan(f.y,f.x),r8=.30+.08*cos(y*8.); vec3 c=vec3(.80,.82,.82); c=mix(c,vec3(.03,.10,.36),smoothstep(r8+.02,r8,l)); c=mix(c,vec3(.03,.38,.42),smoothstep(.17,.155,l)); c=mix(c,vec3(.60,.06,.04),smoothstep(.07,.06,l)); float k=length(abs(f)-.5); c=mix(c,vec3(.03,.32,.38),smoothstep(.20,.185,k)); float e=max(abs(f.x),abs(f.y)); m.r=mix(c,vec3(.55,.52,.46),smoothstep(.488,.496,e)); m.p=.30; m.cila=.7; m.cilaP=.20; if(p.y>5.95){ m.r=mix(vec3(.03,.09,.30),vec3(.70,.50,.18),smoothstep(.10,.06,abs(fract(p.x*.9+.5*sin(p.y*6.))-.5))); } } } }
` };
});
