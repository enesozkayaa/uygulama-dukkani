'use strict';
// ALTIN PARA (Miras ve Zekât kapakları): kabartma deseni, yığındaki paraları hızlı bulduran ızgara, GLSL parçası
// Para yeri: [x,y,z, qx,qy,qz,qw] (yüzü yerel +y'ye bakar). Yerler gerçek düşme benzetimiyle hesaplandı.
const Para = (() => {
  const TAU = Math.PI * 2;
  // beyaz = yüksek yer. Sol yarı ön yüz (sekiz köşeli yıldız içinde hilal), sağ yarı arka yüz (on altı kollu gül)
  const desen = (c, w, h) => {
    const O = Ortak, R = h / 2; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    const cerceve = () => { c.fillStyle = c.strokeStyle = '#fff'; for (let i = 0; i < 64; i++) { const p = O.kutup(.865, i / 64 * TAU); c.beginPath(); c.arc(p[0], p[1], .0205, 0, TAU); c.fill(); } O.halka(c, .815, .012); };
    const kure5 = (x, y, r, a0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const p = O.kutup(i & 1 ? r * .42 : r, a0 + i / 10 * TAU); i ? c.lineTo(x + p[0], y + p[1]) : c.moveTo(x + p[0], y + p[1]); } c.closePath(); c.fill(); };
    // ön yüz
    c.save(); c.translate(R, R); c.scale(R, R); cerceve();
    for (let i = 0; i < 24; i++) { c.save(); c.rotate((i + .5) / 24 * TAU); c.translate(0, -.700); if (i % 2) c.rotate(Math.PI); O.palmet(c, .092); c.restore(); }
    c.lineWidth = .014; c.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, p = O.kutup(.700 + .062 * Math.cos(a * 12), a); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke();
    O.halka(c, .590, .014);
    c.lineWidth = .040; c.lineJoin = 'miter'; for (const a of [0, TAU / 8]) { c.save(); c.rotate(a); c.strokeRect(-.385, -.385, .77, .77); c.restore(); }
    for (let i = 0; i < 8; i++) { const p = O.kutup(.480, (i + .5) / 8 * TAU); c.beginPath(); c.arc(p[0], p[1], .024, 0, TAU); c.fill(); }
    O.halka(c, .335, .012);
    c.beginPath(); c.arc(-.035, 0, .235, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(.040, 0, .190, 0, TAU); c.fill(); c.fillStyle = '#fff'; kure5(.112, 0, .098, -TAU / 4); c.restore();
    // arka yüz
    c.save(); c.translate(R * 3, R); c.scale(R, R); cerceve(); O.yildiz(c, 16, 6, .775, .022); O.yildiz(c, 8, 3, .295, .020); O.halka(c, .300, .016); for (let i = 0; i < 16; i++) { c.save(); c.rotate((i + .5) * TAU / 16); c.translate(0, -.665); O.palmet(c, .070); c.restore(); } c.beginPath(); c.arc(0, 0, .055, 0, TAU); c.fill(); c.restore();
  };
  const don = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
  // ızgara: her hücrede oraya en yakın olabilecek paraların listesi (gerisinin uzaklık alt sınırı ilk sayıda; boş hücrede yalnız o)
  const izgara = (L, R, H, g = .1, pay = .12) => {
    const eks = L.map(p => don(p.slice(3, 7), [0, 1, 0])), a = [9e9, 9e9, 9e9], b = [-9e9, -9e9, -9e9];
    L.forEach((p, i) => { for (let k = 0; k < 3; k++) { const e = R * Math.sqrt(Math.max(0, 1 - eks[i][k] ** 2)) + H * Math.abs(eks[i][k]); a[k] = Math.min(a[k], p[k] - e - pay); b[k] = Math.max(b[k], p[k] + e + pay); } });
    const n = a.map((x, k) => Math.ceil((b[k] - x) / g)), w = n[0] * n[2] * 4, v = new Float32Array(w * n[1]), hd = g * Math.sqrt(3) / 2; let tasma = 0, enc = 0;
    for (let y = 0; y < n[1]; y++) for (let z = 0; z < n[2]; z++) for (let x = 0; x < n[0]; x++) {
      const c = [a[0] + (x + .5) * g, a[1] + (y + .5) * g, a[2] + (z + .5) * g];
      const u = L.map((p, i) => { const q = [c[0] - p[0], c[1] - p[1], c[2] - p[2]], e = eks[i], yy = Math.abs(q[0] * e[0] + q[1] * e[1] + q[2] * e[2]), r = Math.sqrt(Math.max(0, q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - yy * yy)), dx = r - R, dy = yy - H; return [Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)), i]; }).sort((p, q) => p[0] - q[0]);
      let s = u[0][0] - hd > .05 ? [] : u.filter(k => k[0] - hd < u[0][0] + hd); let sinir = s.length < u.length ? u[s.length][0] - hd : 9; if (s.length > 9) { sinir = s[9][0] - hd; if (sinir < .003) tasma++; s = s.slice(0, 9); } enc = Math.max(enc, s.length);
      const o = (y * n[0] * n[2] + z * n[0] + x) * 4; v[o] = Math.max(sinir, .002); for (let k = 0; k < 3; k++) v[o + 1 + k] = [0, 1, 2].reduce((t, j) => t + (s[k * 3 + j] ? (s[k * 3 + j][1] + 1) * 256 ** j : 0), 0);
    }
    if (tasma) console.warn('para ızgarası taştı: ' + tasma + ' hücre; hücreyi küçült');
    return { doku: { w, h: n[1], veri: v }, n, a, g, pay, enc, adet: L.length };
  };
  const f = x => { const s = (+x).toFixed(5); return s; };
  // GLSL: paraD(p) = ızgaradaki paralar (uzaklık, para no); paraE(p) = ızgara dışındaki birkaç para; paraM = malzeme (kabartma + tırtıl). I: izgara() sonucu
  const glsl = (L, R, H, I, kab = .62, kir = .55) => `
uniform vec4 uPa[${L.length * 2}]; uniform sampler2D dIz,dYuz;
const float PR=${f(R)},PH=${f(H)}; const vec3 IA=vec3(${I.a.map(f)}),IH=vec3(${I.n.map(x => f(x * I.g / 2))}); const ivec3 IN=ivec3(${I.n});
vec3 qc(vec4 q,vec3 v){ vec3 t=2.*cross(v,q.xyz); return v+q.w*t+cross(t,q.xyz); }
vec3 qd(vec4 q,vec3 v){ vec3 t=2.*cross(q.xyz,v); return v+q.w*t+cross(q.xyz,t); }
float paraS(vec3 q){ float l=length(q.xz),y=abs(q.y); return min(kutu2(vec2(l,y),vec2(PR-.004,PH*.70),.002),kutu2(vec2(l-PR+PR*.055,y),vec2(PR*.055,PH),PH*.42)); }
vec2 paraD(vec3 p){ vec3 u=p-IA,b=abs(u-IH)-IH; if(karst(b)>0.) return vec2(length(max(b,0.))+${f(I.pay * .8)},0.);
  ivec3 c=clamp(ivec3(u*${f(1 / I.g)}),ivec3(0),IN-1); ivec2 a=ivec2((c.x+c.z*IN.x)*4,c.y); vec2 r=vec2(texelFetch(dIz,a,0).r,0.);
  for(int i=1;i<4;i++){ int w=int(texelFetch(dIz,a+ivec2(i,0),0).r); if(w==0) break; for(int j=0;j<3;j++){ int n=w&255; if(n==0) break; n--; vec3 q=p-uPa[n*2].xyz; float k=length(q)-PR-PH; if(k<r.x){ float d=paraS(qc(uPa[n*2+1],q)); if(d<r.x) r=vec2(d,float(n)); } w>>=8; } }
  return r; }
vec2 paraE(vec3 p){ vec2 r=vec2(9.,0.); for(int n=${I.adet};n<${L.length};n++){ vec3 q=p-uPa[n*2].xyz; float k=length(q)-PR-PH; if(k<r.x){ if(k>.06) r.x=k; else { float d=paraS(qc(uPa[n*2+1],q)); if(d<r.x) r=vec2(d,float(n)); } } } return r; }
float yuzH(vec2 u){ float d=textureLod(dYuz,u,0.).r; return smoothstep(3.5,-7.,d); }
void paraM(int k,vec3 p,vec3 n,inout Mal m){ vec4 Q=uPa[k*2+1]; float s=uPa[k*2].w; vec3 q=qc(Q,p-uPa[k*2].xyz),g=qc(Q,n); float l=length(q.xz)/PR;
  float t=fbm(q*14.+s*31.,3),kir=0.; m.r=mix(vec3(1.,.70,.27),vec3(1.,.625,.205),s); m.m=1.; m.p=.25+.14*t; vec3 e=vec3(0.);
  if(abs(g.y)>.6){ vec2 v=q.xz/PR; if(q.y<0.) v.x=-v.x; v=v*.5+.5; v.x=(v.x+(q.y<0.?1.:0.))*.5; if(l<.90){ vec2 h=vec2(1./2048.,1./1024.)*1.5; float a=yuzH(v),gx=yuzH(v+vec2(h.x,0.))-yuzH(v-vec2(h.x,0.)),gy=yuzH(v+vec2(0.,h.y))-yuzH(v-vec2(0.,h.y)); if(q.y<0.) gx=-gx; e-=vec3(gx,0.,gy)*${f(kab)}; kir=(1.-a)*${f(kir)}; m.p+=(1.-a)*.07; } else kir=.12; kir+=.5*smoothstep(.055,.0,abs(l-.885)); e+=(vec3(gur(q*vec3(60.,1.,60.)/PR*.21+s*9.),.5,gur(q*vec3(60.,1.,60.)/PR*.21+s*9.+40.))-.5)*.05; }
  else if(l>.95){ float a=atan(q.z,q.x),c=cos(a*72.); e+=normalize(vec3(-q.z,0.,q.x))*sin(a*72.)*.55; kir=.35*(1.-c)*.5; }
  m.r*=mix(vec3(1.),vec3(.52,.40,.26),kir*(.6+.8*t)); m.N=normalize(n+qd(Q,e)); }
`;
  const uniform = L => ({ uPa: new Float32Array(L.flatMap((p, i) => [p[0], p[1], p[2], (i * .618034) % 1, p[3], p[4], p[5], p[6]])) });
  return { desen, izgara, glsl, uniform, don };
})();
