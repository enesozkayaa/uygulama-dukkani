'use strict';
// KIBLEGAH / NAMAZ VAKTİ: cepte taşınan pirinç kıblenüma, tam üstten. Birim = cm; dış yarıçap 5. katman: govde | kadran | ibre ; maske=1 → saydamlık
const Pusula = {
  kadran(c, w, h, A) { const O = Ortak, TAU = O.TAU, P = w / 8.4, F = '"Georgia"'; c.save(); c.translate(w / 2, h / 2); c.scale(P, P); c.fillStyle = '#efe4c8'; c.beginPath(); c.arc(0, 0, 4.2, 0, TAU); c.fill(); // eskimiş fildişi kâğıt
    for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 4.1 * Math.sqrt((i + .5) / 260); c.fillStyle = `rgba(140,96,40,${.012 + .02 * ((i * 7919) % 13) / 13})`; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, .1 + .5 * ((i * 104729) % 17) / 17, 0, TAU); c.fill(); }
    const K = '#3a2412', AL = '#a9762a', YE = '#0f4b38', KI = '#a3261f'; c.strokeStyle = K; O.halka(c, 4.10, .035); O.halka(c, 3.98, .018); O.halka(c, 3.30, .02); O.halka(c, 2.62, .03); O.halka(c, 2.54, .014);
    for (let i = 0; i < 360; i++) { c.save(); c.rotate(i * TAU / 360); c.strokeStyle = K; c.lineWidth = i % 10 ? .013 : .032; c.beginPath(); c.moveTo(0, -3.98); c.lineTo(0, i % 10 ? i % 5 ? -3.86 : -3.79 : -3.70); c.stroke(); c.restore(); }
    c.fillStyle = K; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 36; i++) { if (i % 3 === 0) { c.save(); c.rotate(i * TAU / 36); c.translate(0, -3.50); c.font = `.27px ${F}`; c.fillText(String(i * 10), 0, 0); c.restore(); } else { c.save(); c.rotate(i * TAU / 36); c.translate(0, -3.50); c.beginPath(); c.arc(0, 0, .028, 0, TAU); c.fill(); c.restore(); } }
    // 16 kollu yıldız ve rüzgâr gülü
    c.fillStyle = 'rgba(15,75,56,.10)'; c.beginPath(); c.arc(0, 0, 2.54, 0, TAU); c.fill(); c.strokeStyle = 'rgba(169,118,42,.75)'; O.yildiz(c, 16, 5, 2.54, .018); O.yildiz(c, 16, 7, 2.54, .012);
    const kol = (a, u, g, r1, r2) => { c.save(); c.rotate(a); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, -u); c.lineTo(k * g, -g * 1.05); c.lineTo(0, 0); c.closePath(); c.fillStyle = k < 0 ? r1 : r2; c.fill(); c.strokeStyle = K; c.lineWidth = .014; c.stroke(); } c.restore(); }; for (let i = 0; i < 4; i++) kol((i + .5) * TAU / 4, 1.62, .27, '#c49a4a', '#e9d39b'); for (let i = 0; i < 4; i++) kol(i * TAU / 4, 2.30, .36, i ? YE : KI, i ? '#5d9a80' : '#d9776a');
    for (const [y, a, r] of [['K', 0, KI], ['D', 1, K], ['G', 2, K], ['B', 3, K]]) { c.save(); c.rotate(a * TAU / 4); c.translate(0, -2.96); c.font = `bold .54px ${F}`; c.fillStyle = r; c.fillText(y, 0, .02); c.restore(); } for (const [y, a] of [['KD', .5], ['GD', 1.5], ['GB', 2.5], ['KB', 3.5]]) { c.save(); c.rotate(a * TAU / 4); c.translate(0, -2.96); c.font = `.30px ${F}`; c.fillStyle = AL; c.fillText(y, 0, .02); c.restore(); }
    c.restore(); }
};
Studyo.sahne('pusula', async A => { const k = A.katman || 'govde', mas = +A.maske ? 1 : 0; return {
  w: 1000, h: 1000, kamera: { yer: [0, 60, 0], hedef: [0, 0, 0], ust: [0, 0, -1], aci: 2 * Math.atan(5.25 / 60) * 180 / Math.PI }, uzak: 120, sek: 7, kes: 8, adimK: .8, bitis: .0006, adim: 260, adimG: 140, silme: mas ? 0 : .35, ham: Ortak.duz(mas ? 1 : k === 'kadran' ? 1.02 : k === 'ibre' ? 1.75 : .98), uniform: { uK: { govde: 0, kadran: 1, ibre: 2 }[k], uM: mas },
  isiklar: k === 'kadran' ? [] : [{ tur: 'levha', m: [-7, 15, -9], u: [3.4, 0, -2], v: [1, 1.6, 2.4], renk: [7.5, 7.2, 6.8], gor: true }, { tur: 'levha', m: [9, 12, 8], u: [1.2, 0, -1.8], v: [0, 1.8, .8], renk: [2.2, 2.3, 2.6], gor: true }],
  dokular: ({ tuval }) => ({ dK: { resim: tuval(2048, 2048, (c, w, h) => Pusula.kadran(c, w, h, A)) } }),
  glsl: `uniform sampler2D dK; uniform int uK,uM;
vec3 ortam(vec3 d){ if(uM==1) return vec3(0.); if(uK==1) return vec3(1.); vec3 a=mix(vec3(.05,.045,.04),vec3(.50,.50,.52),smoothstep(-.1,1.,d.y)); a+=vec3(1.5,1.4,1.25)*smoothstep(.86,.97,dot(d,normalize(vec3(.1,.55,-.9))))*.8; a+=vec3(.9,.95,1.1)*smoothstep(.90,.97,dot(d,normalize(vec3(.8,.5,.45))))*.6; return a; }
float kab(vec3 p){ return 0.; }
vec2 harita(vec3 p){ float l=length(p.xz),a=atan(p.z,p.x); vec2 r=vec2(1e3,0.);
  if(uK==0){ // gövde: dış çember, tırtıl, iç basamak, koyu taban
    vec2 q=vec2(l,p.y); float d=length(vec2(max(abs(l-4.62)-.20,0.),max(abs(p.y-.05)-.22,0.)))-.13; d-=.018*smoothstep(4.78,4.86,l)*sin(a*180.); float oy=abs(l-4.62)-.012; d=max(d,-max(oy,-(p.y-.375))); float o2=min(abs(l-4.47),abs(l-4.77))-.010; d=max(d,-max(o2,-(p.y-.37))); float ba=a*48./6.2831853; float bf=(fract(ba)-.5)*6.2831853/48.*4.62; d=min(d,length(vec3(bf,p.y-.40,l-4.62))-.040);
    r=vec2(d*.8,1.); d=length(vec2(max(abs(l-4.32)-.05,0.),max(abs(p.y+.05)-.12,0.)))-.03; r=bi(r,vec2(d,1.)); r=bi(r,vec2(max(l-4.45,abs(p.y+.42)-.05),2.)); 
    vec3 g=p-vec3(0.,.12,-4.96); r=bi(r,vec2(kutu(g,vec3(.34,.13,.16),.05),1.)); r=bi(r,vec2(max(length(g.yz-vec2(.02,-.16))-.10,abs(g.x)-.42),1.)); return r; }
  if(uK==1) return vec2(max(p.y,l-4.2),3.);
  // ibre: Kâbe'yi taşıyan altın ok
  vec2 z=vec2(abs(p.x),p.z); vec2 nn=normalize(vec2(1.,-.50)); float u=max(dot(z-vec2(0.,-3.30),nn),p.z+1.95); u=max(u,-max(dot(z-vec2(0.,-2.72),nn),p.z+2.16)); float en=mix(.075,.30,smoothstep(1.4,-2.0,p.z)); float d=max(z.x-en,max(-p.z-2.1,p.z-1.75)); d=max(d,-max(z.x-en+.105,max(-p.z-1.95,p.z+.62))); float gv=min(d,u); gv=min(gv,length(vec2(z.x-.34,p.z+1.86))-.13); float h=.05+.09*smoothstep(.55,0.,z.x); r=vec2((uz(gv,p.y-.10,h)-.016)*.7,1.);
  float ku=length(vec2(p.x,p.z-2.02))-.40; ku=max(ku,-(length(vec2(p.x,p.z-1.86))-.31)); r=bi(r,vec2(uz(ku,p.y-.10,.06)-.015,1.)); r=bi(r,vec2(length(vec3(p.x,(p.y-.12)*1.5,p.z))-.42,5.)); r=bi(r,vec2(length(vec2(length(p.xz)-.42,p.y-.12))-.05,5.)); r=bi(r,vec2(length(vec3(p.x,(p.y-.36),p.z))-.17,4.)); return r; }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ if(uM==1){ m.r=vec3(-1.); m.e=vec3(1.); return; } float k=fbm(p*3.,4);
  if(id==1){ if(uK==2) mAltin(m,.17+.08*k); else mPirinc(m,.17+.16*k); float kir=smoothstep(.45,.75,fbm(p*1.7+3.,4)); m.r=mix(m.r,vec3(.42,.27,.11),kir*(uK==2?.18:.38)); m.N=normalize(n+(uK==2?vec3(sign(p.x)*.42,0.,0.):vec3(0.))+.03*(vec3(gur(p*60.),gur(p*60.+7.),gur(p*60.+13.))-.5)); return; }
  if(id==5){ mAltin(m,.14); return; }
  if(id==2){ m.r=vec3(.03,.10,.07); m.p=.5; return; }
  if(id==4){ m.r=vec3(.42,.03,.025); m.p=.06; m.cila=1.; m.cilaP=.03; return; }
  vec3 t=textureLod(dK,vec2(p.x,-p.z)/8.4+.5,0.).rgb; m.r=t*(.93+.12*fbm(p*9.,3)); m.p=.8; }`
}; });
