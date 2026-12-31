'use strict';
// NAMAZ VAKTİ KAPAĞI: akşam vakti, taş pencere içinden selâtin camii; denizlikte mihrap biçimli pirinç saat (18.10) ve kehribar tesbih
// İki geçiş tek komutta: önce dışarısı (cami, ağaçlar, deniz, gök) çizilir, sonra bu resim pencerenin arkasındaki gerçek ışık olur.
//   --yalniz dis : yalnız dışarısı      --disSure sn, --disSpp : dışarının süresi ve örnek sayısı
(() => {
const KAM = { yer: [0, 1.62, 6.6], hedef: [0, 1.62 + Math.tan(1.6 / 57.2958) * 8, -1.4], aci: 33 };
const CP = [-25, -27.5, -172], CA = -.45, f3 = x => x.toFixed(4);   // cami: dünya = CP + dönüş(yerel); dışarıda 1 birim = 1 m
const D = (x, y, z) => [CP[0] + Math.cos(CA) * x - Math.sin(CA) * z, CP[1] + y, CP[2] + Math.sin(CA) * x + Math.cos(CA) * z];
const FILM = { poz: .34, kontrast: 1.34, doygun: 1.14, parlama: .07, vinyet: .58, isik: [1.02, 1, .97], golge: [.97, .99, 1.05] };
// gökyüzü: lacivertten kehribara, ince bulut (iki geçişte de kullanılır)
const GOK = `
vec3 gok(vec3 d){ float y=max(d.y,0.); vec2 a=normalize(d.xz); float g=max(dot(a,normalize(vec2(.36,-1.))),0.),g2=pow(g,5.);
  vec3 c=mix(vec3(.058,.148,.390),vec3(.008,.025,.110),smoothstep(.02,.42,y)); c=mix(c,vec3(.56,.235,.105),exp(-y*10.5)*(.20+.74*g2)); c+=vec3(1.20,.45,.085)*exp(-y*17.)*(.10+.90*g2)*1.05; c+=vec3(1.,.62,.22)*exp(-y*40.)*g2*.75;
  float b=fbm(vec3(atan(d.x,-d.z)*3.2+1.7,d.y*30.+.8*fbm(d*7.,3),2.),5); b=smoothstep(.50,.78,b)*smoothstep(.02,.07,y)*smoothstep(.36,.12,y); return mix(c,vec3(1.,.38,.15)*(.20+.80*g2)+vec3(.05,.045,.09),b*.55); }
`;
// ================= 1. GEÇİŞ: DIŞARISI =================
const proje = (x, y, z, r, g, pay = 1) => ({ tur: 'kure', m: D(x, y, z), r, renk: [g, g * .515, g * .15], gor: false, pay });
const fener = (x, z) => ({ tur: 'kure', m: [CP[0] + x, CP[1] + 4.4, CP[2] + z], r: .30, renk: [46, 29, 13], pay: .22 });
const DIS = () => ({
  kamera: { ...KAM, diyafram: 0 },
  isiklar: [
    proje(-12, 1.2, 50, 1., 150), proje(16, 1.2, 50, 1., 330), proje(-39, 1.2, 46, 1., 90), proje(38, 1.2, 45, 1., 250), proje(-49, 1.2, 14, 1., 70), proje(-49, 1.2, -16, 1., 70),
    proje(-21, 24, 34, .7, 170), proje(21, 24, 34, .7, 390), proje(-36, 24, 8, .7, 100, .7), proje(-10.5, 29.2, 19.5, .4, 260, .8), proje(10.5, 29.2, 19.5, .4, 460, .8),
    ...[[-72, 58], [-46, 70], [-20, 66], [14, 72], [40, 64], [66, 58], [-80, 18], [74, 20], [52, -40]].map(a => fener(...a))
  ],
  uzak: 620, kes: 10, sek: 5, adim: 220, adimG: 130, adimK: .92, bitis: .002, film: FILM,
  glsl: Cami.GLSL + GOK + `
const vec3 CP=vec3(${CP.map(f3)}); const float CA=${f3(CA)};
int gS=0;   // bu yolda kaç yüzeye çarpıldı (kamera ışınında 0)
vec3 kiyi(vec3 d){ float az=atan(d.x,-d.z)*57.2958,el=asin(clamp(d.y,-1.,1.))*57.2958; vec3 c=gok(vec3(d.x,max(d.y,.002),d.z));
  // karşı kıyı: puslu tepeler, su kenarında sokak ışıkları
  float th=.42+.62*gur(vec3(az*.16,3.,1.))+.30*gur(vec3(az*.55,7.,1.))+.10*gur(vec3(az*2.6,5.,1.))+.05*h11(floor(az*9.));
  if(el<th&&d.z<0.){ vec3 s=mix(vec3(.052,.050,.092),vec3(.030,.032,.062),smoothstep(.9,-.8,el)); s+=vec3(.16,.066,.03)*pow(max(dot(normalize(d.xz),normalize(vec2(.36,-1.))),0.),6.)*.5; c=s;
    for(int j=0;j<2;j++){ float k=j==0?9.:17.; vec2 u=vec2(az*k,el*k*1.25),i=floor(u),f=fract(u)-.5; float h=h31(vec3(i,3.+float(j))),yo=smoothstep(th,-.35,el); if(h>.90-.16*yo){ float l=length(f-.5*(h33(vec3(i,8.)).xy-.5)); c+=mix(vec3(1.,.50,.17),vec3(1.,.83,.60),h31(vec3(i,5.)))*smoothstep(.26,.12,l)*(.5+9.*pow(h31(vec3(i,9.)),7.)); } }
    float kx=az*2.7,ki=floor(kx),kh=h11(ki+40.); c+=mix(vec3(1.,.55,.20),vec3(1.,.80,.55),h11(ki+9.))*smoothstep(.20,.07,length(vec2(fract(kx)-.5-(kh-.5)*.62,(el+.50-.16*h11(ki+77.))*2.7)))*(.35+5.*kh*kh*kh); }
  if(d.z<0.&&d.y>.05){ // hilâl: ışıklı yanı batıya (sağ alta) bakar; yanında akşam yıldızı
    vec3 M=normalize(vec3(.176,.232,-1.)),X=normalize(cross(vec3(0.,1.,0.),-M)),Y=cross(-M,X); vec2 q=vec2(dot(d,X),dot(d,Y))/.0150; float r=length(q);
    if(r<1.02){ vec2 L=normalize(vec2(.80,-.60)); float u=dot(q,L),w=dot(q,vec2(-L.y,L.x)),t=u-sqrt(max(0.,1.-w*w))*.60,li=smoothstep(-.03,.10,t)*step(r,1.); c+=vec3(.010,.013,.022)*step(r,1.)+vec3(1.,.93,.78)*li*(3.6+.9*fbm(vec3(q*3.,1.),3)); } c+=vec3(.9,.75,.55)*.055*exp(-max(r-1.,0.)*.8);
    vec3 z=d*95.,i=floor(z); float h=h31(i); if(h>.955){ vec3 o=(h33(i+31.)-.5)*.5; float l=length(z-i-.5-o); c+=mix(vec3(.75,.85,1.),vec3(1.,.9,.75),h31(i+7.))*exp(-l*l/.0052)*(.35+4.*pow(h31(i+3.),6.))*smoothstep(.09,.30,d.y); }
    vec3 zv=normalize(vec3(.128,.262,-1.)); float lz=length(d-zv); c+=vec3(1.,.95,.85)*exp(-lz*lz/.0000016)*7.; }
  return c; }
// deniz: göz sudan 46,6 m yukarıda; dalgacıklar göğü ve kıyı ışıklarını yansıtır
vec3 ortam(vec3 d){ if(d.y>-.0112) return kiyi(d); float t=46.6/-d.y; vec3 q=vec3(d.x*t*.045,d.z*t*.11,1.); vec2 g=vec2(gur(q)-.5,gur(q+9.)-.5)*.085+vec2(gur(q*4.7)-.5,gur(q*4.7+5.)-.5)*.090+(r2()-.5)*.030; vec3 N=normalize(vec3(g.x*.6,1.,g.y)),r=reflect(d,N); r.y=abs(r.y)-.004; return kiyi(normalize(r))*(.02+.98*pow(1.-max(dot(-d,N),0.),5.))*.92+vec3(.004,.010,.020); }
// ağaçlar: p caminin merkezine göre, y yerden. Yalnız kamera ışınında çizilir (karanlık siluet)
const vec3 SV[9]=vec3[9](vec3(-63.,47.,19.),vec3(-56.,55.,15.),vec3(-44.,60.,20.),vec3(-6.,62.,13.),vec3(30.,57.,18.),vec3(37.,62.,14.5),vec3(56.,44.,21.),vec3(70.,50.,17.),vec3(-84.,30.,21.));
float agacD(vec3 p){ float b=p.y-22.; if(b>2.5) return b; float d=1e4;
  for(int j=0;j<6;j++){ float zj=j==0?60.:j==1?74.:j==2?34.:j==3?4.:j==4?-30.:-66.; if(abs(p.z-zj)-9.>d) continue; float s=9.,x=p.x+float(j)*3.7,i0=floor(x/s),f=x/s-i0; for(int k=0;k<2;k++){ float i=i0+(k==0?0.:f<.5?-1.:1.); vec3 h=h33(vec3(i,j,3.)); float R=mix(3.4,5.4,h.y); vec3 c=vec3((i+.5)*s+(h.x-.5)*3.-float(j)*3.7,mix(3.,6.,h.y)-(j<2?1.6:0.),zj+(h.z-.5)*6.); if(j<2||j==5||abs(c.x)>54.) d=min(d,length((p-c)*vec3(1.,.86,1.))-R); } }
  if(d<2.4) d-=(fbm(p*.52,3)-.42)*3.2+(gur(p*2.1)-.5)*1.1+(gur(p*5.3)-.5)*.4; else d-=1.;
  for(int i=0;i<9;i++){ vec3 s=SV[i]; float q=length(p.xz-s.xy); if(q-3.>d) continue; float t=clamp(p.y/s.z,0.,1.),e=max(q-2.05*pow(max(t,.001),.35)*pow(1.-t,.62),p.y-s.z)*.8; if(e<1.2) e-=(gur(p*vec3(1.9,.7,1.9))-.4)*.55+(gur(p*vec3(5.,2.5,5.))-.5)*.3; d=min(d,e); }
  return d*.6; }
vec2 harita(vec3 p){ vec3 g=p-uKG; if(dot(g,g)<1e-3) gS=0; vec3 c=p-CP; vec2 r=vec2(max(c.y,-c.z-82.),2.); if(gS==0){ float b=agacD(c); if(b<r.x) r=vec2(b,3.); } c.xz=don(CA)*c.xz; vec2 k=camiH(c); return k.x<r.x?vec2(k.x,k.y+40.):r; }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ gS++;
  if(gS>2){ m.e=(id>40?(id-40==CAMI_CAM?vec3(1.6,.9,.35):id-40==CAMI_KURSUN?vec3(.30,.33,.37)*.18:vec3(.6,.54,.45)*vec3(.24,.17,.13)):vec3(.006)); m.r=vec3(-1.); return; }
  if(id>40){ vec3 q=p-CP,k=n; q.xz=don(CA)*q.xz; k.xz=don(CA)*k.xz; camiM(id-40,q,k,1.,m); vec3 N=m.N; N.xz=N.xz*don(CA); m.N=N; }
  else if(id==2){ m.r=vec3(.13,.12,.10)*(.6+.8*fbm(p*.4,3)); m.p=.9; }
  else if(id==3){ float f=gur(p*3.1),g=gur(p*.7); m.r=mix(vec3(.016,.030,.012),vec3(.070,.090,.028),f*g*1.8); m.p=.7; } }
`
});
Studyo.sahne('namazvakti-dis', () => ({ ...DIS(), ham: o => o }));

// ================= 2. GEÇİŞ: PENCERE İÇİ =================
Studyo.sahne('namazvakti', async A => {
  if (A.yalniz === 'dis') return DIS();
  const O = Ortak, TAU = O.TAU, P = await Studyo.is({ sahne: 'namazvakti-dis', w: +(A.w || 1280), h: +(A.h || 800), spp: +(A.disSpp || A.spp || 600), sure: +(A.disSure || 40) });
  const kanal = k => { const v = new Float32Array(P.w * P.h); for (let i = 0; i < v.length; i++) v[i] = P.v[i * 4 + k]; return { w: P.w, h: P.h, veri: v }; };
  // ---- süsleme: rûmî yapraklı helezon ----
  const rumi = (c, s) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.46, -.16, .44, -.64, -.05, -1); c.bezierCurveTo(.04, -.68, -.02, -.48, -.17, -.36); c.bezierCurveTo(-.32, -.22, -.14, -.05, 0, 0); c.fill(); c.restore(); };
  const penc = (c, x, y, r, n = 6) => { c.save(); c.translate(x, y); for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.beginPath(); c.ellipse(0, -r * .62, r * .30, r * .40, 0, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, r * .20, 0, TAU); c.fill(); c.restore(); };
  const helezon = (c, x, y, R, yon, a0, tur, w, n = 9) => { const P = t => { const r = R * (1 - .80 * Math.pow(t, .85)), a = a0 + yon * t * tur * TAU; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 80; i++) { const p = P(i / 80); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke();
    for (let i = 0; i < n; i++) { const t = (i + .3) / n, p = P(t), q = P(t + .01), a = Math.atan2(q[1] - p[1], q[0] - p[0]), k = i % 2 ? 1 : -1; c.save(); c.translate(...p); c.rotate(a + Math.PI / 2 + k * .75); if (k > 0) c.scale(-1, 1); rumi(c, R * .48 * (1 - .45 * t)); c.restore(); } penc(c, x, y, R * .27); };
  const kem = (c, a, ys, y0, e) => { const r = a + e, t = Math.acos(e / r); c.beginPath(); c.moveTo(-a, y0); c.lineTo(-a, ys); c.arc(e, ys, r, Math.PI, Math.PI - t, true); c.arc(-e, ys, r, t, 0, true); c.lineTo(a, y0); c.closePath(); };
  const PX = 640, on = (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.translate(w / 2, h); c.scale(PX, -PX); c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = 'round';
    c.lineWidth = .013; kem(c, .572, 1.56, .60, .26); c.stroke(); c.lineWidth = .013; c.beginPath(); c.arc(0, 1.56, .596, 0, TAU); c.stroke();
    for (const k of [-1, 1]) { helezon(c, k * .350, .800, .150, k, k > 0 ? Math.PI : 0, 1.35, .015, 9); helezon(c, k * .482, 1.075, .074, -k, -Math.PI / 2, 1.1, .011, 6); helezon(c, k * .455, 2.050, .080, k, Math.PI / 2, 1.1, .011, 6); helezon(c, k * .170, 2.225, .068, -k, k > 0 ? Math.PI : 0, 1.1, .010, 6); }
    c.save(); c.translate(0, .80); c.scale(1, -1); O.palmet(c, .20); c.restore(); c.save(); c.translate(0, .655); O.palmet(c, .07); c.restore(); c.save(); c.translate(0, 2.32); c.scale(1, -1); O.palmet(c, .125); c.restore(); for (const k of [-1, 1]) { c.save(); c.translate(k * .115, .82); c.rotate(k * -.9); c.scale(1, -1); rumi(c, .13); c.restore(); }
    // kaide kuşağı: sekiz köşeli yıldızlar
    c.lineWidth = .011; c.strokeRect(-.70, .335, 1.40, .15); for (let i = -4; i <= 4; i++) { c.save(); c.translate(i * .15, .41); for (let q = 0; q < 2; q++) { c.strokeRect(-.037, -.037, .074, .074); c.rotate(TAU / 8); } c.beginPath(); c.arc(0, 0, .019, 0, TAU); c.fill(); c.restore(); if (i < 4) { c.save(); c.translate((i + .5) * .15, .41); c.rotate(TAU / 8); c.fillRect(-.015, -.015, .030, .030); c.restore(); } }
  };
  // ---- kadran: mine üstüne siyah Roma rakamları ----
  const kadran = (c, w) => { const R = w / 2; c.translate(R, R); c.scale(R, R); const g = c.createRadialGradient(-.1, -.15, .1, 0, 0, 1); g.addColorStop(0, '#fbf6ea'); g.addColorStop(.7, '#f5eddb'); g.addColorStop(1, '#e6d8ba'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); const S = '#110f0d', K = '#a8781f';
    c.strokeStyle = 'rgba(168,120,31,.38)'; for (let i = 0; i < 60; i++) { c.lineWidth = .0026; c.beginPath(); c.ellipse(0, 0, .40, .15, i / 60 * TAU, 0, TAU); c.stroke(); } c.strokeStyle = K; O.halka(c, .425, .012); O.halka(c, .452, .004);
    c.strokeStyle = S; O.halka(c, .955, .007); O.halka(c, .895, .007); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i / 60 * TAU); c.fillStyle = S; const k = i % 5 ? .009 : .026; c.fillRect(-k / 2, -.955, k, .06); c.restore(); }
    c.font = '700 .245px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { c.save(); c.rotate(i / 12 * TAU); c.translate(0, -.682); c.scale(.80, 1.20); c.fillStyle = S; c.fillText(s, 0, .012); c.restore(); }); };
  // ---- tesbih: serbest kapalı eğri üstünde eşit aralıklı 33 tane; ilk nokta imamenin dibi ----
  const N = 33, E = [[-1.42, -.10], [-.92, -.34], [-.58, -.92], [-.80, -1.62], [-1.42, -2.02], [-2.12, -1.94], [-2.62, -1.50], [-2.58, -.92], [-2.16, -.50], [-1.80, -.26]], cr = t => { const n = E.length, i = Math.floor(t), f = t - i, p = k => E[(i + k + n) % n], h = j => { const [a, b, c, d] = [p(-1)[j], p(0)[j], p(1)[j], p(2)[j]]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); }; return [h(0), h(1)]; };
  const yol = []; let top = 0, once = cr(0); for (let i = 0; i <= 4000; i++) { const p = cr(i / 4000 * E.length % E.length); top += Math.hypot(p[0] - once[0], p[1] - once[1]); yol.push([p, top]); once = p; }
  const ara = top / (N + .25), bul = s => (yol.find(q => q[1] >= s) || yol[yol.length - 1])[0], tane = []; for (let i = 0; i < N; i++) { const s = (i + .62) * ara, a = bul(s - .03), b = bul(s + .03), p = bul(s); tane.push([p[0], 0, p[1], Math.atan2(b[1] - a[1], b[0] - a[0])]); }
  const YR = ara * .497, bas = E[0];
  return {
    kamera: { ...KAM, diyafram: .0105, odak: [0, 1.5, -1.3] },
    isiklar: [
      { tur: 'kure', m: [-3.9, 2.95, 3.3], r: .46, renk: [300, 178, 80], pay: 6 },
      { tur: 'levha', m: [2.9, 6.1, 7.6], u: [1.6, 0, 0], v: [0, 1.0, -.6], renk: [2.6, 1.62, .88], tek: false, pay: 1.4 },
      { tur: 'levha', m: [-2.4, 6.6, 1.0], u: [1.2, 0, 0], v: [0, .2, .8], renk: [1.6, 1.05, .6], tek: false, pay: 1 }
    ],
    uzak: 60, kes: 12, sek: 8, adim: 220, adimG: 120, adimK: .88, bitis: .0005, film: FILM,
    dokular: ({ tuval }) => ({ dKad: { resim: tuval(2048, 2048, kadran) }, dOn: { sdf: tuval(1152, 1664, on) }, dR: kanal(0), dG: kanal(1), dB: kanal(2) }),
    glsl: GOK + `
uniform sampler2D dKad,dOn,dR,dG,dB;
const vec4 TS[${N}]=vec4[${N}](${tane.map(t => `vec4(${t.map(f3)})`).join(',')});
const float TR=${f3(YR)};
float kemD(vec2 p,float a,float h,float e){ p.x=abs(p.x); return max(p.y>0.?length(vec2(p.x+e,p.y))-a-e:p.x-a,-p.y-h); }
vec3 saatY(vec3 p){ p-=vec3(1.98,0.,-.95); p.xz=don(-.10)*p.xz; return p; }
const vec2 SM=vec2(0.,1.56);   // kadran ortası
// pencerenin arkasında dışarının resmi; dışında gök; arkamızda karanlık oda, birkaç yumuşak ışık (pirinç bunları yansıtır)
vec3 ortam(vec3 d){
  if(d.z<0.){ vec2 s=vec2(dot(d,uKS),dot(d,uKY))/max(dot(d,uKI),.01)/uMer.x; s.x*=uBoy.y/uBoy.x; if(dot(d,uKI)>0.&&max(abs(s.x),abs(s.y))<1.){ s=s*.5+.5; return vec3(textureLod(dR,s,0.).r,textureLod(dG,s,0.).r,textureLod(dB,s,0.).r); } return d.y>0.?gok(d):vec3(.010,.013,.024); }
  vec3 c=mix(vec3(.006,.005,.005),vec3(.030,.019,.012),smoothstep(-.3,.9,d.y)); c+=vec3(1.5,.90,.45)*smoothstep(.93,.985,dot(d,normalize(vec3(-.62,.30,.72))))*.9; c+=vec3(.9,.52,.26)*smoothstep(.10,.05,abs(d.x-.74))*smoothstep(.0,.2,d.y)*smoothstep(.75,.5,d.y); return c; }
float yaprakD(vec2 v,float L,float w){ float t=clamp(v.y/L,0.,1.),g=w*(.34+.66*smoothstep(0.,.30,t))*(1.-pow(t,1.55))+.0022; return max((abs(v.x)-g)*.93,max(-v.y-.115,v.y-L)); }
float ibre(vec2 k,float a,float L,float w,float z){ vec2 v=vec2(k.x*cos(a)-k.y*sin(a),k.x*sin(a)+k.y*cos(a)); float d=yaprakD(v,L,w); return max(d,abs(z)-clamp(-d*.55,0.,.010)-.0015)*.8; }   // sırtlı çelik ibre
float hilalD(vec3 p,float s){ p/=s; float l=length(p.xz),y=p.y,d=smin3(length(vec2(l,y-.40))-.40,(length(vec2(l,(y-.92)*1.9))-.25)*.55,length(vec2(l,y-1.30))-.26); d=smin3(d,(length(vec2(l,(y-1.65)*1.9))-.17)*.55,uz(l-.06,y-1.2,1.1)); vec2 c=vec2(p.x,y-2.70); return min(d,uz(max(length(c)-.62,.53-length(c-vec2(0.,.155))),p.z,.06)-.02)*s; }
vec2 saatH(vec3 p){ vec3 a=vec3(abs(p.x),p.y,abs(p.z)); vec2 r=vec2(elips(a-vec3(.68,.065,.30),vec3(.085,.068,.085)),11.);
  float d=smin3(kutu(p-vec3(0.,.165,0.),vec3(.86,.040,.45),.018),kutu(p-vec3(0.,.235,0.),vec3(.81,.050,.41),.035),kutu(p-vec3(0.,.41,0.),vec3(.755,.115,.36),.012)); d=min(d,kutu(p-vec3(0.,.535,0.),vec3(.80,.028,.40),.020)); d=min(d,kutu(p-vec3(0.,.565,0.),vec3(.765,.022,.37),.018)); r=bi(r,vec2(d,11.));
  float o=kemD(vec2(p.x,p.y-SM.y),.70,1.00,.26); d=uz(o+.02,p.z,.28)-.02; d=max(d,-max(o+.095,.235-p.z)); d=min(d,length(vec2(max(o+.048,-.06),p.z-.300))-.026); d=min(d,length(vec2(o+.10,p.z-.245))-.014); d=min(d,uz(o-.022,p.z,.055)-.012); r=bi(r,vec2(d,o<-.10&&p.z>.20?12.:11.));
  // burmalı sütunçeler
  vec2 s=vec2(a.x-.752,p.z-.285); float ls=length(s),as=atan(s.y,s.x)*sign(p.x); d=max(ls-.040-.007*sin(as*3.+p.y*38.),abs(p.y-1.05)-.47)*.8; d=min(d,min(kutu2(vec2(ls,p.y-.605),vec2(.062,.022),.012),kutu2(vec2(ls,p.y-1.515),vec2(.060,.020),.012))); d=min(d,max(ls-mix(.040,.066,clamp((p.y-1.52)/.07,0.,1.)),abs(p.y-1.555)-.035)); d=min(d,length(vec2(ls,p.y-1.66))-.058); d=min(d,length(vec2(ls,p.y-1.735))-.026); d=min(d,max(ls-.018*(1.86-p.y)/.12,abs(p.y-1.79)-.07)*.9); r=bi(r,vec2(d,11.));
  // kadran, bilezik, inciler, ibreler (18.10)
  vec2 k=p.xy-SM; float l=length(k); if(p.z>.05&&l<.75){ r=bi(r,vec2(uz(l-.505,p.z-.12,.125+.012*(1.-l*l*4.)),13.)); d=min(length(vec2(l-.530,p.z-.262))-.034,length(vec2(l-.492,p.z-.262))-.014); r=bi(r,vec2(d,11.)); vec2 t=tekA(k,84.); r=bi(r,vec2(length(vec3(t.x-.574,t.y,p.z-.250))-.0165,11.));
    d=min(ibre(k,3.2289,.292,.0300,p.z-.276),ibre(k,1.0472,.446,.0235,p.z-.297)); r=bi(r,vec2(d,14.)); r=bi(r,vec2(min(uz(l-.028,p.z-.275,.028)-.003,length(vec3(k,p.z-.303))-.019),11.)); }
  if(p.y>2.3) r=bi(r,vec2(hilalD(p-vec3(0.,2.455,0.),.135),15.)); return r; }
// ---------- tesbih ----------
const vec3 IM=vec3(${f3(bas[0] - .02)},.074,${f3(bas[1] + .035)}); const float IA=2.86;   // imame yeri ve yönü
vec2 tesbihH(vec3 p){ float m=1e4; int k=0; for(int i=0;i<${N};i++){ vec2 d=p.xz-TS[i].xz; float l=dot(d,d); if(l<m){ m=l; k=i; } } vec4 T=TS[k]; vec3 q=p-vec3(T.x,TR*.99+.002,T.z); q.xz=don(T.w)*q.xz; vec2 r=vec2(max(elips(q,vec3(TR*1.02,TR*.99,TR*.99)),abs(q.x)-TR*.90),20.);
  int a=(k+1)%${N},b=(k+${N - 1})%${N}; float h=TR*.99+.002; vec3 A=vec3(T.x,h,T.z),B=vec3(TS[a].x,h,TS[a].z),C=vec3(TS[b].x,h,TS[b].z); if(k==${N - 1}) B=IM; if(k==0) C=IM; r=bi(r,vec2(min(kaps(p,A,B,.011),kaps(p,A,C,.011)),21.));
  // imame ve püskül: q.x imame ekseni
  q=p-IM; q.xz=don(IA)*q.xz; float x=q.x,l=length(q.yz),R=.050+.020*cos(clamp((x-.05)*17.,-3.1,3.1))+.016*cos(clamp((x-.30)*13.,-3.1,3.1)); float d=max(l-R,abs(x-.19)-.235)*.8; r=bi(r,vec2(d,20.)); r=bi(r,vec2(min(uz(l-.030,x-.455,.035)-.006,length(vec2(l-.030,x-.455))-.014),22.));
  vec3 u=vec3(x,q.y+.012*smoothstep(.5,.8,x),q.z-.10*sin((x-.5)*2.6)*smoothstep(.5,1.3,x)); float t=clamp((x-.49)/.85,0.,1.); vec2 w=vec2(u.y+.010*t,u.z)/vec2(mix(.040,.052,t),mix(.040,.125,t)); float an=atan(w.y,w.x); d=(length(w)-1.-.09*sin(an*17.+x*2.)-.05*sin(an*41.+x*5.))*.040; d=max(d,abs(x-.92)-.43-.02*sin(an*23.)); r=bi(r,vec2(d*.8,23.)); r=bi(r,vec2(length(vec2(length(u.yz)-.044,x-.56))-.013,22.));
  return r; }
vec2 harita(vec3 p){
  // pencere: mermer denizlik, taş söveler, üst
  float d=kutu(p-vec3(0.,-3.,3.7),vec3(11.,3.,6.7),.07),s=min(kutu(p-vec3(7.16,4.5,3.7),vec3(3.,9.,6.7),.16),kutu(p-vec3(-7.75,4.5,3.7),vec3(3.,9.,6.7),.16)); if(s<.06) s+=.014*(gur(p*4.1)-.5); vec2 r=bi(vec2(d,1.),vec2(min(s,kutu(p-vec3(0.,11.5,3.7),vec3(11.,3.,6.7),.1)),2.));
  vec3 q=saatY(p); float b=kutu(q-vec3(0.,1.50,0.),vec3(.88,1.52,.47),0.); if(b<r.x) r=b>.2?vec2(b,11.):bi(r,saatH(q));
  b=kutu(p-vec3(-1.75,.09,-.90),vec3(1.32,.10,1.45),0.); if(b<r.x) r=b>.15?vec2(b,20.):bi(r,tesbihH(p));
  return r; }
float onH(vec2 u){ return smoothstep(4.,-4.,textureLod(dOn,u,0.).r); }
float tasH(vec3 p){ return fbm(p*2.3,3)*.55+fbm(p*9.+4.,3)*.30+gur(p*41.)*.07-smoothstep(.66,.80,fbm(p*11.+20.,4))*.22; }
void pirinc(inout Mal m,vec3 p,float kir){ float l=fbm(p*3.1,4),z=fbm(p*17.,3); mPirinc(m,.09+.16*l+.05*z); m.r=mix(vec3(.97,.68,.29),vec3(.68,.43,.17),smoothstep(.45,.75,l)*.6); m.r=mix(m.r,vec3(.075,.045,.022),kir); m.p=mix(m.p,.6,kir); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){
  if(id==1){ // Marmara mermeri: gri damarlı, cilâsı yer yer aşınmış
    vec3 q=p*vec3(.62,.62,1.05); q.xz=don(.5)*q.xz; m.r=mermerR(q+3.,vec3(.335,.315,.285),vec3(.085,.090,.105)); float a=fbm(p*1.3+2.,4),b=fbm(p*8.,3); m.r*=.86+.22*a; m.r=mix(m.r,vec3(.36,.29,.21),smoothstep(.55,.8,fbm(p*.8+9.,4))*.35); m.p=.34+.2*b; m.cila=1.; m.cilaP=.030+.10*smoothstep(.45,.72,a)+.03*b; vec3 g=vec3(gur(p*31.)-gur(p*31.+vec3(.3,0.,0.)),0.,gur(p*31.)-gur(p*31.+vec3(0.,0.,.3))); m.N=normalize(n+g*.05); return; }
  if(id==2){ float a=fbm(p*1.1+2.,4),b=fbm(p*7.,4),c=gur(p*47.),ck=smoothstep(.66,.80,fbm(p*11.+20.,4)); m.r=mix(vec3(.40,.34,.26),vec3(.60,.53,.43),a*.7+b*.4)*(.86+.20*c)*(1.-.22*ck); m.r=mix(m.r,vec3(.22,.17,.12),smoothstep(.56,.78,fbm(p*.7+9.,4))*.45); m.p=.82; float f=abs(fract(p.y/2.9+.12)-.5); m.r*=mix(1.,.35,smoothstep(.492,.499,f)); m.N=kabar(n,EGIM(tasH,p,.006)*.035); return; }
  if(id>=20&&id<=23){ if(id==20){ m.r=vec3(1.); m.p=.02; m.sss=.034; m.cam=.84; m.n=1.54; m.sog=vec3(.42,4.4,21.)*(.6+.8*fbm(p*11.,3)); m.cila=1.; m.cilaP=.04; float b=fbm(p*12.,3),k=h31(vec3(floor(p.xz*4.),3.)); m.sssR=mix(vec3(.985,.60,.12),vec3(.96,.39,.042),clamp(k*.6+b*.7-.2,0.,1.)); }
    else if(id==21){ m.r=vec3(.30,.16,.05); m.p=.8; } else if(id==22) mAltin(m,.22); else { float t=gur(vec3(p.x*30.,p.y*60.,p.z*30.)); m.r=mix(vec3(.012,.030,.105),vec3(.030,.070,.21),t); m.p=.5; m.kad=.5; m.kadR=vec3(.16,.26,.55); } return; }
  vec3 q=saatY(p); vec3 X=vec3(1.,0.,0.); X.xz=X.xz*don(-.10); vec3 Y=vec3(0.,1.,0.);
  if(id==13){ vec2 u=(q.xy-SM)/.505*.5+.5; m.r=textureLod(dKad,u,lodu(2048./1.01)).rgb; m.p=.35; m.cila=1.; m.cilaP=.05; vec2 w=(q.xy-SM)/.505; m.N=normalize(n+(X*w.x+Y*w.y)*.30); return; }
  if(id==14){ m.r=vec3(.055,.075,.17); m.m=.9; m.p=.22; m.cila=.5; return; }
  if(id==15){ mAltin(m,.16); return; }
  vec3 o1=q+n*.035; float ao=clamp(saatH(o1).x/.035,0.,1.),kir=(1.-ao)*.75;   // girintilerde kararma
  if(id==12||(q.z>.355&&q.y>.30&&q.y<.52&&abs(q.x)<.74)){ vec2 u=vec2(q.x/1.8+.5,q.y/2.6); float h=onH(u); vec2 e=vec2(2./1152.,2./1664.),g=vec2(onH(u+vec2(e.x,0.))-onH(u-vec2(e.x,0.)),onH(u+vec2(0.,e.y))-onH(u-vec2(0.,e.y)));
    if(h>.5) pirinc(m,q,0.); else { float c=fbm(q*6.,4); vec2 w=q.xy-SM; float an=atan(w.y,w.x); m.r=mix(vec3(.004,.032,.30),vec3(.012,.095,.62),c); m.m=.92; m.p=.36; m.cila=.7; m.cilaP=.04; if(id==12) n=normalize(n+(X*(-w.y)+Y*w.x)/length(w)*sin(an*96.+3.*sin(length(w)*42.))*.17); } m.N=normalize(n-(X*g.x+Y*g.y)*.7*(h>.5?1.:.3)); return; }
  pirinc(m,q,kir); vec3 g=vec3(gur(q*vec3(9.,150.,9.)),0.,gur(q*vec3(9.,150.,9.)+7.))-.5; m.N=normalize(n+g*.03); }
` };
});
})();
