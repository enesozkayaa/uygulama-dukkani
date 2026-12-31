'use strict';
// KIBLEGAH UYGULAMA İÇİ: kameralı görüntüde odada beliren mihrap. Önden dik (paralel) çizim; birim 1 = 1 metre.
// katman: oda (odanın yumuşak ışığı) | isik (açıklıktan, Harem tarafından gelen ışık) | maske (saydamlık) | kapi (kündekâri kanatlar)
const Mihrap = {
  A: .54, H0: 1.42, C: .30, EN: 1.02, BOY: 3.02,
  KEMER: `const float KA_=.54,KH=1.42,KC=.30; float kemer(vec2 p){ p.x=abs(p.x); return p.y<KH?p.x-KA_:length(vec2(p.x+KC,p.y-KH))-(KA_+KC); }`,
  // süslü yüz: x -1.02..1.02, y 0..3.02 m; piksel/m = P
  yuz(c, w, h, P, m, yazi) {   // m: false renk, true kabartma (R: altın kabartma, G: çini)
    const O = Ortak, TAU = O.TAU, X = x => (x + 1.02) * P, Y = y => h - y * P, Z = m ? '#0f0' : '#f2f0ea', alt = m ? '#f00' : '#d9a441';
    c.fillStyle = m ? '#000' : '#cfcac0'; c.fillRect(0, 0, w, h);
    const boya = r => m ? '#0f0' : r;
    // ---- çini kuşak: 17 cm'lik karolar ----
    const karo = (x, y, d, tek) => { const s = .17 * P; c.save(); c.translate(X(x), Y(y)); c.rotate(d); c.beginPath(); c.rect(-s / 2, -s / 2, s, s); c.clip(); c.fillStyle = Z; c.fillRect(-s / 2, -s / 2, s, s); if (!m) { c.lineWidth = s * .022; c.strokeStyle = '#0c2356'; for (const k of [-1, 1]) { O.sazYaprak(c, 0, s * .48, k * s * .40, -s * .08, k * -.34, '#1f9aa0', '#0c2356'); O.sazYaprak(c, k * s * .48, -s * .5, k * s * .12, -s * .36, k * .4, '#1c3f8f', '#0c2356'); } c.beginPath(); c.moveTo(0, s * .5); c.lineTo(0, s * .1); c.stroke(); tek ? O.lale(c, s * .62) : O.karanfil(c, s * .58); for (const k of [-1, 1]) { c.save(); c.translate(k * s * .5, s * .5); O.hatayi(c, s * .20, { yaprak: '#b3201c' }); c.restore(); c.save(); c.translate(k * s * .33, s * .25); c.rotate(k * .5); O.lale(c, s * .20, { yaprak: '#1c3f8f' }); c.restore(); } } c.restore(); if (!m) { c.strokeStyle = 'rgba(70,72,74,.55)'; c.lineWidth = P * .0016; c.strokeRect(X(x) - s / 2, Y(y) - s / 2, s, s); } };
    for (let i = 0; i < 16; i++) { karo(-.835, .06 + .085 + i * .17, 0, i % 2); karo(.835, .06 + .085 + i * .17, 0, i % 2); } for (let i = 0; i < 9; i++) karo(-.68 + i * .17, 2.695, 0, (i + 1) % 2);
    c.fillStyle = boya('#12306e'); for (const k of [-1, 1]) { c.fillRect(X(k * .756) - P * .008, Y(2.62), P * .016, P * 2.56); c.fillRect(X(k * .914) - P * .008, Y(2.78), P * .016, P * 2.72); }
    // ---- köşelikler: çini zemin üstünde altın rûmî ve hatâyî ----
    c.save(); c.beginPath(); c.rect(X(-.735), Y(2.31), P * 1.47, P * (2.31 - 1.245)); c.clip(); c.fillStyle = boya('#0e2c6b'); c.fillRect(X(-.735), Y(2.31), P * 1.47, P * 1.065);
    for (const k of [-1, 1]) { c.save(); c.translate(X(k * .49), Y(2.10)); c.scale(k, 1); const dal = (x, y, r, a0, yon) => { c.save(); c.translate(x * P, y * P); c.scale(yon, 1); c.rotate(a0); const N = 1.55 * TAU, R = a => r * P * (1 - .80 * a / N); c.lineCap = 'round'; c.lineWidth = Math.max(P * .0035, r * P * .045); c.strokeStyle = alt; c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * N; i ? c.lineTo(Math.cos(a) * R(a), Math.sin(a) * R(a)) : c.moveTo(R(0), 0); } c.stroke(); c.fillStyle = alt; for (let i = 0; i < 13; i++) { const a = (i + .4) / 13 * N, q = R(a), dis = i % 2 ? 1 : -1; c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(a + (dis > 0 ? .95 : 2.6)); c.translate(0, -r * P * .10); O.palmet(c, r * P * (.21 - .006 * i)); c.restore(); } c.restore(); };
      dal(0, 0, .165, 0, 1); dal(.118, .255, .105, 2.2, -1); dal(.172, .455, .066, 1, 1); dal(-.265, -.115, .098, 3.6, -1); dal(-.415, -.180, .052, 2, 1); dal(.180, -.175, .058, 3, 1); dal(-.115, -.205, .040, 5, 1); dal(.205, .115, .038, 0, -1); dal(.205, .600, .034, 0, 1); dal(.225, .735, .030, 2, -1); dal(-.17, .125, .040, 0, 1);
      if (!m) { for (const [x, y, s] of [[.10, .27, .085], [.17, .47, .06], [-.27, -.13, .065], [.17, -.17, .05], [-.16, .10, .05]]) { c.save(); c.translate(x * P, y * P); O.hatayi(c, s * P * 1.15, { yaprak: '#e9e6da', ic: '#1f9aa0', gobek: '#b3201c' }); c.restore(); } } c.restore(); } c.restore();
    // ---- yazı levhası ----
    c.fillStyle = boya('#0b3b2c'); c.fillRect(X(-.735), Y(2.60), P * 1.47, P * .28); c.strokeStyle = alt; c.lineWidth = P * .005; c.strokeRect(X(-.717), Y(2.584), P * 1.434, P * .246); c.fillStyle = alt; c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let p = P * .16, q; do { p *= .985; c.font = `${p}px AyetYazi`; q = c.measureText(yazi); } while (q.width > P * 1.32 || q.actualBoundingBoxAscent + q.actualBoundingBoxDescent > P * .205); c.fillText(yazi, X(0), Y(2.461) + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); c.restore();
    for (const k of [-1, 1]) for (const y of [2.362, 2.56]) { c.save(); c.translate(X(k * .695), Y(y)); c.rotate(k * (y > 2.5 ? -.8 : -2.3)); O.palmet(c, P * .018); c.restore(); }
  },
  kapi(c, w, h, P, m) {   // kündekâri kanatlar: x -.54.., y 0..; m: true kabartma (R: çıta yüksekliği, G: sedef kakma, B: pirinç)
    const O = Ortak, TAU = O.TAU; c.fillStyle = m ? '#000' : '#4a2413'; c.fillRect(0, 0, w, h); const X = x => (x + .56) * P, Y = y => h - y * P;
    for (const k of [-1, 1]) { c.save(); const x0 = k < 0 ? -.54 : .012, en = .528; c.beginPath(); c.rect(X(x0), 0, en * P, h); c.clip(); const s = .176 * P; c.lineCap = 'square'; // sekiz kollu yıldız ağı
      for (let j = -1; j < 15; j++) for (let i = -1; i < 5; i++) { const cx = X(x0) + (i + .5) * s, cy = Y(.30) - (j - 1) * s; c.save(); c.translate(cx, cy); const yil = (r, d) => { c.beginPath(); for (let q = 0; q < 16; q++) { const a = q * TAU / 16 + d, z = q % 2 ? r * .74 : r; q ? c.lineTo(Math.cos(a) * z, Math.sin(a) * z) : c.moveTo(z, 0); } c.closePath(); }; yil(s * .335, 0); c.fillStyle = m ? '#0c0000' : '#5b2c15'; c.fill(); c.lineWidth = s * .062; c.strokeStyle = m ? '#f00' : '#7a431f'; c.stroke(); for (let q = 0; q < 4; q++) { c.save(); c.rotate(q * TAU / 4); c.beginPath(); c.moveTo(s * .335, 0); c.lineTo(s * .5, 0); c.moveTo(s * .237, -s * .237 * .42 - s * .0); c.stroke(); c.restore(); } for (let q = 0; q < 4; q++) { c.save(); c.rotate(q * TAU / 4 + TAU / 8); c.beginPath(); c.moveTo(s * .335, 0); c.lineTo(s * .707, 0); c.stroke(); c.restore(); } yil(s * .12, .39); c.fillStyle = m ? '#0f0' : '#e8dfcf'; c.fill(); for (let q = 0; q < 4; q++) { c.save(); c.rotate(q * TAU / 4); c.translate(s * .5, s * .0); c.beginPath(); c.moveTo(0, -s * .085); c.lineTo(s * .05, 0); c.lineTo(0, s * .085); c.lineTo(-s * .05, 0); c.fill(); c.restore(); } c.restore(); }
      c.lineWidth = .05 * P; c.strokeStyle = m ? '#a00000' : '#3d1c0e'; c.strokeRect(X(x0) + .014 * P, Y(2.4), (en - .028) * P, 2.38 * P); for (const y of [.30, .98, 1.10]) { c.fillStyle = m ? '#a00000' : '#3d1c0e'; c.fillRect(X(x0), Y(y + .05), en * P, .05 * P); } c.restore(); }
  }
};
Studyo.sahne('mihrap', async A => {
  const M = Mihrap, k = A.katman || 'oda', kapi = k === 'kapi', P = 1000, f = new FontFace('AyetYazi', 'url(file:///C:/Windows/Fonts/AmiriQuran.ttf)'); await f.load(); document.fonts.add(f);
  const kur = await (await fetch('../../../KuranWidget/android/assets/veri/kuran.json')).json(), kel = kur.find(x => x[0] === 2 && x[1] === 144)[2].split(' '), b = kel.findIndex(x => x.replace(/[^\u0621-\u064A\u0671]/g, '') === 'شطر'), yazi = kel.slice(b - 2, b + 3).join(' ').replace(/[\u06D6-\u06DC]$/, ''); console.log('yazı:', yazi);
  const en = kapi ? .56 : M.EN, boy = kapi ? 2.24 : M.BOY, D = 40, ist = { oda: [], kapi: [], maske: [], isik: [{ tur: 'levha', m: [0, 1.3, -2.2], u: [1.2, 0, 0], v: [0, 1.5, 0], renk: [1.5, 1.5, 1.5], tek: false, gor: false }] };
  return {
    // mihrap: 3.3 m ötede, 1.40 m göz yüksekliğinden; yüz düzlemi resme doğrusal düşer: x -1.08..1.08, y -.07..3.06 m
    w: kapi ? 560 : 1080, h: kapi ? 1120 : 1565, kamera: kapi ? { yer: [0, boy / 2, D], hedef: [0, boy / 2, 0], aci: 2 * Math.atan(boy / 2 / D) * 180 / Math.PI } : { yer: [0, 1.4, 3.3], hedef: [0, 1.4, 0], aci: 2 * Math.atan(1.565 / 3.3) * 180 / Math.PI, kay: [0, .095 / 1.565] }, uzak: 120, sek: 6, kes: 6, adimK: .8, bitis: .0004, adim: 420, adimG: 160,
    isiklar: k === 'isik' ? ist.isik : [{ tur: 'levha', m: [kapi ? -2.3 : -3.1, kapi ? 3.3 : 4.3, 2.6], u: [.8, 0, .7], v: [0, .45, .6], renk: kapi ? [12, 11.6, 11] : [15, 14.6, 13.9], tek: false, gor: false }], ham: Ortak.duz(k === 'maske' ? 1 : k === 'isik' ? .9 : kapi ? 1.15 : 1.0), silme: k === 'maske' ? 0 : .5,
    uniform: { uK: k === 'maske' ? 1 : k === 'isik' ? 2 : kapi ? 3 : 0 },
    dokular: ({ tuval }) => kapi ? { dR: { resim: tuval(1120, 2240, (c, w, h) => M.kapi(c, w, h, P, false)) }, dM: { resim: tuval(1120, 2240, (c, w, h) => M.kapi(c, w, h, P, true)), srgb: false } } : { dR: { resim: tuval(2040, 3020, (c, w, h) => M.yuz(c, w, h, P, false, yazi)) }, dM: { resim: tuval(2040, 3020, (c, w, h) => M.yuz(c, w, h, P, true, yazi)), srgb: false } },
    glsl: M.KEMER + (kapi ? `
uniform sampler2D dR,dM; uniform int uK; vec2 kuv(vec2 p){ return vec2((p.x+.56)/1.12,p.y/2.24); }
vec3 ortam(vec3 d){ return d.z>-.2?mix(vec3(.15,.145,.14),vec3(.44,.43,.42),d.y*.5+.5):vec3(0.); }
vec2 harita(vec3 p){ float k=kemer(p.xy); float a=max(max(k,-p.y),abs(p.z+.03)-.03); float ar=abs(abs(p.x)-.006)-.004; if(p.z>-.02&&p.z<.02) a-=.0075*textureLod(dM,kuv(p.xy),1.).r; a=max(a,-max(ar,-p.z-.02)); vec2 r=vec2(a,1.); vec3 q=p; q.x=abs(q.x)-.10; q-=vec3(0.,1.20,.0); r=bi(r,vec2(sil(q.xzy,.030,.006,.003),2.)); r=bi(r,vec2(length(q*vec3(1.,1.,.8)-vec3(0.,0.,.008))-.016,2.)); vec3 h=q-vec3(0.,-.045,.022); r=bi(r,vec2(length(vec2(length(h.xy)-.045,h.z))-.007,2.)); q=p; q.x=abs(q.x)-.50; for(int i=0;i<3;i++){ vec3 g=q-vec3(0.,.35+float(i)*.62,.004); r=bi(r,vec2(kutu(g,vec3(.045,.035,.006),.003),2.)); } return r; }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ if(id==2){ mPirinc(m,.24+.1*fbm(p*40.,3)); m.r*=.9; return; } vec2 u=kuv(p.xy); vec3 a=textureLod(dM,u,0.).rgb; float e=.0010; vec2 g=vec2(textureLod(dM,u+vec2(e,0.),1.).r-textureLod(dM,u-vec2(e,0.),1.).r,textureLod(dM,u+vec2(0.,e*.5),1.).r-textureLod(dM,u-vec2(0.,e*.5),1.).r); vec3 t=textureLod(dR,u,0.).rgb; vec3 w=vec3(p.y,p.x,p.z)*vec3(1.6,3.,3.)*4.; Mal o=m; mAhsap(o,w,vec3(.26,.115,.045),vec3(.085,.032,.014),.36); m.r=o.r*(.65+.75*a.r); m.p=.34; m.cila=.45; m.cilaP=.12; if(a.g>.5){ float s=gur(p*vec3(60.,40.,1.)); m.r=mix(vec3(.80,.76,.68),vec3(.62,.72,.74),s); m.p=.16; m.cila=.8; } m.N=normalize(n-vec3(g,0.)*.35); }
` : `
uniform sampler2D dR,dM; uniform int uK; vec2 yuv(vec2 p){ return vec2((p.x+1.02)/2.04,p.y/3.02); }
vec3 ortam(vec3 d){ if(uK==1||uK==2) return vec3(0.); return d.z>-.15?mix(vec3(.17,.165,.16),vec3(.52,.51,.50),d.y*.5+.5):vec3(0.); }
float sutun(vec3 p){ p.x=abs(p.x)-.605; p.z-=.050; float r=max(max(max(abs(p.x),abs(p.z))-.10,p.y-1.46),.06); if(p.y<1.56&&max(abs(p.x),abs(p.z))<.16){ r=1e3; float a=atan(p.z,p.x),l=length(p.xz); float g=uz(l-.040-.0045*abs(sin(a*4.+p.y*26.)),p.y-.76,.50); r=g*.7; float y=p.y-.17; r=min(r,uz(l-.030-.030*pow(clamp(abs(y)/.09,0.,1.),2.),y,.090)); float ya=p.y-1.33; float b=max(abs(p.x),abs(p.z)); r=min(r,uz(mix(l,b,smoothstep(-.05,.07,ya))-mix(.036,.074,smoothstep(-.07,.09,ya))+.006*sin(a*8.)*(1.-smoothstep(-.05,.08,ya)),ya,.085)*.8); r=min(r,kutu(p-vec3(0.,1.435,0.),vec3(.082,.018,.082),.006)); r=min(r,kutu(p-vec3(0.,.055,0.),vec3(.070,.035,.070),.006)); } return r; }
vec2 harita(vec3 p){ float ax=abs(p.x),k=kemer(p.xy);
  float dis=max(ax-.98,p.y-2.86); float ka=0.; if(p.z>-.03&&p.z<.02&&ax<.735&&p.y>1.24&&p.y<2.62) ka=.0055*smoothstep(.15,.85,textureLod(dM,yuv(p.xy),1.).r); float g=max(max(dis,-p.y),abs(p.z+.17)-.17-ka); g=max(g,-max(k,-(p.z+3.))); vec2 r=vec2(g,1.);
  // dış silme, çini kenarı ve kemer silmesi
  float c=length(vec2(max(ax-.955,p.y-2.835),p.z-.004))-.030; c=min(c,length(vec2(max(ax-.990,p.y-2.862)+.0,p.z+.012))-.022); r=bi(r,vec2(max(c,-p.y),2.));
  float al=length(vec2(max(ax-.740,p.y-2.603),p.z-.002))-.0125; al=min(al,length(vec2(max(ax-.740,abs(p.y-2.320)-.0),p.z-.002))-.010); r=bi(r,vec2(max(max(al,-p.y),ax-.76),3.));
  float yay=atan(p.y-KH,ax+KC); float bur=.0050*sin((p.y<KH?p.y*1.:KH+yay*.84)*95.+atan(p.z,k-.038)*2.); float s=length(vec2(k-.038,p.z-.006))-.030-bur; r=bi(r,vec2(max(s*.8,-(p.y-1.44)),2.)); r=bi(r,vec2(max(length(vec2(k-.082,p.z-.002))-.009,-(p.y-1.44)),3.));
  // kabaralar
  vec3 q=vec3(ax-.49,p.y-2.10,p.z); float l=length(q); if(l<.2){ float a=atan(q.y,q.x); r=bi(r,vec2((elips(q,vec3(.080,.080,.055))-.005*sin(a*12.)*smoothstep(.075,.03,length(q.xy)))*.7,3.)); r=bi(r,vec2(length(vec2(length(q.xy)-.092,q.z))-.010,3.)); }
  r=bi(r,vec2(sutun(p),4.));
  // tepelik
  if(p.y>2.8){ vec3 t=p-vec3(0.,2.945,-.02); float i=clamp(floor(t.x/.136+.5),-7.,7.); t.x-=i*.136; float pr=max(length(vec2(t.x,t.y+.045))-.052,-1.); vec2 z=vec2(abs(t.x)+.030,t.y+.035); pr=min(pr,max(length(z)-.066,-t.y-.03)); z=vec2(abs(t.x)-.052,t.y+.062); pr=min(pr,length(z)-.022); r=bi(r,vec2(max(uz(pr,t.z,.012)-.004,-(t.y+.082)),3.)); }
  // eşik
  r=bi(r,vec2(kutu(p-vec3(0.,.03,-.12),vec3(1.02,.03,.24),.008),5.)); return r; }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){
  if(uK==1){ m.r=vec3(-1.); m.e=vec3(1.); return; }
  vec3 mer=mermerR(p*2.1,vec3(.80,.785,.755),vec3(.40,.39,.38)); mer*=.93+.14*fbm(p*7.,3);
  if(id==3){ mAltin(m,.26+.12*fbm(p*30.,3)); m.r=mix(m.r,vec3(.35,.20,.08),.35*smoothstep(.45,.7,fbm(p*16.,3))); return; }
  if(id==4){ if(p.y>1.24||p.y<.27){ mAltin(m,.30); m.r*=.92; } else { m.r=mix(vec3(.035,.10,.075),vec3(.10,.22,.17),smoothstep(.4,.7,fbm(p*22.,4))); m.p=.14; m.cila=.7; m.cilaP=.06; } return; }
  m.r=mer; m.p=.20; m.cila=.45; m.cilaP=.08; if(id!=1||n.z<.7) return;
  vec2 u=yuv(p.xy); vec3 a=textureLod(dM,u,0.).rgb; vec3 t=textureLod(dR,u,0.).rgb; float e=.0008; float ku=smoothstep(.02,.4,textureLod(dM,u,1.).r);
  if(a.g+a.r>.4){ m.r=t*.94; m.p=.16; m.cila=1.; m.cilaP=.05; m.N=normalize(n+vec3(gur(p*9.)-.5,gur(p*9.+4.)-.5,0.)*.05); float g0=textureLod(dM,u,.6).r; vec2 g=vec2(textureLod(dM,u+vec2(e,0.),.6).r-textureLod(dM,u-vec2(e,0.),.6).r,textureLod(dM,u+vec2(0.,e*.675),.6).r-textureLod(dM,u-vec2(0.,e*.675),.6).r); if(g0>.35){ mAltin(m,.24); m.cila=0.; } m.N=normalize(m.N-vec3(g,0.)*.5); vec2 kr=abs(fract((p.xy-vec2(.75,.06))/.17)-.5); if(abs(p.x)>.75&&max(kr.x,kr.y)>.493) { m.r*=.45; m.cila=0.; m.p=.7; } } }
`)
  };
});
