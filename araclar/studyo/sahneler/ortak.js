'use strict';
// Birden çok sahnede kullanılan parçalar: Kâbe (gerçek ölçü, işlemeli örtü), İslâm geometrisi, süsleme çizimleri
const Ortak = (() => {
  const TAU = Math.PI * 2;
  // ---- süsleme (2B tuval) ----
  const kutup = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];
  const yildiz = (c, n, k, r, w, a0 = 0) => { c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, b = a0 + (i + k) / n * TAU; c.moveTo(...kutup(r, a)); c.lineTo(...kutup(r, b)); } c.stroke(); };
  const halka = (c, r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const kavis = (c, s, r, a, boy, ara = 0, ters = false) => { c.save(); if (ters) s = [...s].reverse().join(''); c.textAlign = 'center'; c.textBaseline = 'middle'; const g = [...s].map(x => c.measureText(x).width + ara), t = g.reduce((x, y) => x + y, 0); let b = a - t / 2 / r; [...s].forEach((x, i) => { b += g[i] / 2 / r; c.save(); c.rotate(b); c.translate(0, -r); if (ters) c.rotate(Math.PI); c.fillText(x, 0, 0); c.restore(); b += g[i] / 2 / r; }); c.restore(); };
  // palmet (yaprak) motifi: tepesi yukarı
  const palmet = (c, s) => { c.save(); c.scale(s, s); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, .5); c.bezierCurveTo(k * .55, .35, k * .75, -.15, k * .28, -.28); c.bezierCurveTo(k * .5, -.02, k * .25, .15, 0, .2); c.fill(); } c.beginPath(); c.moveTo(0, -.75); c.bezierCurveTo(.26, -.35, .18, .0, 0, .12); c.bezierCurveTo(-.18, .0, -.26, -.35, 0, -.75); c.fill(); c.restore(); };
  // rûmî kıvrım dalı: düz çizgi boyunca
  const kivrim = (c, x0, x1, y, g, n) => { const d = (x1 - x0) / n; c.beginPath(); c.moveTo(x0, y); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = x0 + i * d; c.quadraticCurveTo(x + d / 2, y + s * g * 1.5, x + d, y); } c.stroke(); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; c.save(); c.translate(x0 + (i + .5) * d, y - s * g * .15); c.rotate(s > 0 ? 0 : Math.PI); palmet(c, g * .95); c.restore(); } };
  // ---- Kâbe: yerel eksen x' = kapı duvarının dışı, z' = Rükn-i Yemânî-Hacer duvarının dışı; Hacerülesved köşesi (+x,+z). ölçü: metre ----
  const KISVE = '../../../TavafSayaci/android/assets/3b/kisve.webp', DOKUMA = '../../../TavafSayaci/android/assets/3b/dokuma.webp';
  const KABE_GLSL = `
uniform sampler2D dKis,dDok;
const vec3 KB=vec3(5.085,6.55,5.825);   // yarı en (x: Yemânî-Hacer duvarı 10,17 m), yarı yükseklik, yarı boy (z: kapı duvarı 11,65 m)
float kabeD(vec3 p){ vec3 q=p-vec3(0.,KB.y,0.); float y=clamp(p.y/13.1,0.,1.); float s=abs(p.x)>abs(p.z)*KB.x/KB.z?p.z:p.x; float kat=(sin(s*5.3+.7*sin(p.y*.45+s*.8))*.5+sin(s*11.9+p.y*.22)*.24)*.05*(1.-y)*(1.-y); float d=kutu(q,KB+vec3(kat,0.,kat),.09); d=max(d,-kutu(q-vec3(0.,KB.y+.02,0.),vec3(KB.x-.5,.42,KB.z-.5),.02)); float t=max(max(abs(p.x)-KB.x-.55+p.y*.8,abs(p.z)-KB.z-.55+p.y*.8)*.78,p.y-.55); return min(d,t); }
vec3 isle(vec2 p,int d,float L){
  if(p.y>8.45&&p.y<9.40) return vec3(p.x/L*2048.,float(d)*162.+(9.40-p.y)*170.53,1.);
  if(d==0&&p.x>1.25&&p.x<4.65&&p.y>1.40&&p.y<8.24) return vec3((p.x-1.25)*185.,782.+(8.24-p.y)*185.09,1.);
  float y=p.y-7.62; if(abs(y)>.5) return vec3(-1.); vec2 k; float m=L*.5;
  #define PANO(cx,n) k=vec2(p.x-(cx),y); if(abs(k.x)<1.36&&abs(k.y)<.332) return vec3(float(n)*512.+254.+k.x*184.,721.-k.y*184.,1.);
  #define KANDIL(cx,n) k=vec2(p.x-(cx),y); if(abs(k.x)<.33&&abs(k.y)<.42) return vec3(1540.+float(n)*128.+62.+k.x*184.,867.-k.y*184.,1.);
  #define KARE(cx) k=vec2(p.x-(cx),y); if(max(abs(k.x),abs(k.y))<.345) return vec3(1094.+k.x*184.,854.-k.y*184.,1.);
  if(d==0){ KANDIL(.78,0) KANDIL(5.18,1) PANO(7.05,2) KANDIL(8.93,2) KARE(10.75) KANDIL(9.85,3) } else { KANDIL(m,d) PANO(m-1.95,d==1?0:d==2?1:3) PANO(m+1.95,d==1?1:d==2?3:0) KARE(.72) KARE(L-.72) if(L>10.5){ KANDIL(m-3.75,3) KANDIL(m+3.75,0) } }
  return vec3(-1.); }
// p: metre; n: yerel normal; mk: 1 m kaç sahne birimi
void kabeM(vec3 p,vec3 n,float mk,inout Mal m,out vec3 ek){ ek=vec3(0.);
  float ust=step(.7,n.y); if(p.y>12.5&&ust>.5||p.y>12.4&&max(abs(p.x)-KB.x,abs(p.z)-KB.z)<-.3){ m.r=vec3(.40,.385,.355); m.p=.4; if(max(abs(p.x)-KB.x,abs(p.z)-KB.z)>-.46){ m.r=vec3(.012); m.p=.55; } return; }
  if(p.y<.56&&max(abs(p.x)-KB.x,abs(p.z)-KB.z)>.06){ m.r=vec3(.74,.70,.63); m.p=.22; m.cila=.4; return; }
  int d; float s,L; if(abs(n.x)>abs(n.z)){ d=n.x>0.?0:2; L=11.65; s=n.x>0.?KB.z-p.z:p.z+KB.z; } else { d=n.z>0.?3:1; L=10.17; s=n.z>0.?p.x+KB.x:KB.x-p.x; }
  float lz=lodu(1./mk); vec2 u=vec2(s/1.2,-p.y/.9); float l1=max(0.,log2(gPx/mk*640.)); float j=textureLod(dDok,u,l1).r,jx=textureLod(dDok,u+vec2(.0026,0.),l1).r-j,jy=textureLod(dDok,u+vec2(0.,.0035),l1).r-j;
  m.r=mix(vec3(.0055,.0054,.0060),vec3(.015,.0145,.0155),j); m.p=mix(.62,.42,j); vec3 T=abs(n.x)>abs(n.z)?vec3(0.,0.,-sign(n.x)):vec3(sign(n.z),0.,0.); ek=T*jx*.5-vec3(0.,1.,0.)*jy*.5; m.kad=.10; m.kadR=vec3(.05);
  float bant=step(8.45,p.y)*step(p.y,9.40); vec3 k=isle(vec2(s,p.y),d,L); if(k.x>=0.){ float lk=max(0.,log2(gPx/mk*185.)); vec2 v=vec2(k.x,2048.-k.y)/2048.; vec4 a=textureLod(dKis,v,lk); float g=a.g; float e=1.5/2048.; float gx=textureLod(dKis,v+vec2(e,0.),lk).g-g,gy=textureLod(dKis,v+vec2(0.,e),lk).g-g; float gu=max(a.b*.9,0.); vec3 ren=mix(vec3(1.,.70,.28),vec3(.95,.93,.88),step(.5,a.b)*step(a.g,.5)); g=max(g,a.b); m.r=mix(m.r,ren,g); m.m=g; m.p=mix(m.p,.30,g); m.kad*=1.-g; float tel=sin((s+p.y)*340.*.5); ek-=(T*gx+vec3(0.,1.,0.)*gy)*.9+T*tel*.10*g*smoothstep(2.,0.,lk); }
}
`;
  // İslâm yıldızlı kafes: açıklığın kenarına uzaklık (+: çubuk içi boş). p: kafes düzlemi, per: karo boyu
  const KAFES_GLSL = `
float kafes2(vec2 p,float per){ vec2 q=mod(p+per*.5,per)-per*.5; q=abs(q); float a=max(q.x,q.y),b=(q.x+q.y)*.7071; float y=max(min(a,b)-.0,0.); float yil=min(max(a,b*.0+a),b)-per*.34; return yil; }   // 8 köşeli yıldız açıklık (<0 içi)
`;
  // uygulama içi görseller için: film tonlaması olmadan, verilen pozlamayla sRGB resim (katman pişirme)
  const duz = poz => ({ v, w, h, n, tuval, A }) => { const t = tuval(w, h, (c) => { const d = c.createImageData(w, h), p = +(A.poz ?? poz), s = x => x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4; for (let k = 0; k < 3; k++) { let q = v[i + k] * p; q = q > .8 ? 1 - .2 * Math.exp(-(q - .8) / .2) : q; d.data[o + k] = 255 * s(Math.max(0, q)) + .5; } d.data[o + 3] = 255; } c.putImageData(d, 0, 0); }); kaydet(A.cikti, t.toDataURL('image/png')); return `${A.sahne} ${w}x${h} ${n} örnek`; };
  // İznik motifleri: tepesi yukarı, boy ~1
  const lale = (c, s, k = {}) => { const K = { yaprak: '#b3201c', kenar: '#12306e', orta: '#f4efe2', ...k }; c.save(); c.scale(s, s); c.lineWidth = .035; c.strokeStyle = K.kenar; for (const y of [-1, 1]) { c.fillStyle = K.yaprak; c.beginPath(); c.moveTo(0, .45); c.bezierCurveTo(y * .42, .38, y * .36, -.05, y * .30, -.52); c.bezierCurveTo(y * .16, -.28, y * .05, -.12, 0, .05); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = K.yaprak; c.beginPath(); c.moveTo(0, .45); c.bezierCurveTo(.24, .2, .16, -.3, 0, -.62); c.bezierCurveTo(-.16, -.3, -.24, .2, 0, .45); c.fill(); c.stroke(); c.fillStyle = K.orta; c.beginPath(); c.ellipse(0, .12, .035, .16, 0, 0, TAU); c.fill(); c.restore(); };
  const karanfil = (c, s, k = {}) => { const K = { yaprak: '#1c3f8f', kenar: '#0c2356', orta: '#1f9aa0', ...k }; c.save(); c.scale(s, s); c.lineWidth = .03; c.strokeStyle = K.kenar; for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, .1); c.rotate(i * .36); c.fillStyle = K.yaprak; c.beginPath(); c.moveTo(0, 0); c.lineTo(-.13, -.48); for (let j = 0; j < 4; j++) c.lineTo(-.13 + (j + .5) * .065, -.60 + (j % 2) * .02), c.lineTo(-.13 + (j + 1) * .065, -.50); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.fillStyle = K.orta; c.beginPath(); c.moveTo(-.14, .12); c.quadraticCurveTo(0, -.12, .14, .12); c.lineTo(.07, .46); c.lineTo(-.07, .46); c.closePath(); c.fill(); c.stroke(); c.restore(); };
  const hatayi = (c, s, k = {}) => { const K = { yaprak: '#1c3f8f', ic: '#1f9aa0', gobek: '#b3201c', kenar: '#0c2356', ...k }; c.save(); c.scale(s, s); c.strokeStyle = K.kenar; c.lineWidth = .03; for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * TAU / 10); c.fillStyle = K.yaprak; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.26, -.18, .16, -.46, 0, -.62); c.bezierCurveTo(-.16, -.46, -.26, -.18, 0, 0); c.fill(); c.stroke(); c.restore(); } for (let i = 0; i < 6; i++) { c.save(); c.rotate((i + .5) * TAU / 6); c.fillStyle = K.ic; c.beginPath(); c.ellipse(0, -.19, .09, .15, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.fillStyle = K.gobek; c.beginPath(); c.arc(0, 0, .11, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const sazYaprak = (c, x0, y0, x1, y1, e, renk, kenar) => { const dx = x1 - x0, dy = y1 - y0, nx = -dy, ny = dx, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; c.fillStyle = renk; c.strokeStyle = kenar; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * e, my + ny * e, x1, y1); c.quadraticCurveTo(mx + nx * e * .25, my + ny * e * .25, x0, y0); c.fill(); c.stroke(); };
  return { duz, lale, karanfil, hatayi, sazYaprak, TAU, kutup, yildiz, halka, kavis, palmet, kivrim, KABE_GLSL, KAFES_GLSL, KISVE, DOKUMA };
})();
