'use strict';
// =============================================================
// NAMAZ VAKTİ - zikirmatik: kehribar tesbih, tam üstten. Birim cm. Halka merkezi (0,0), yarıçapı 6.05; imame aşağıda (+z).
//   --parca zemin    lacivert kadife, mineli altın madalyon, imame ve gümüş püskül (840x1124; x -6.8..6.8, z -6.8..11.4)
//   --parca boncuk   36 boncuk: sütun = 12 yön (15° arayla), satır = 3 çeşit (1200x300)      --katman maske → saydamlık
// Uygulama boncukları ipe canlı dizer; her dokunuşta bir boncuk kayar.
// =============================================================
Studyo.sahne('tesbih', async A => {
  const zemin = (A.parca || 'zemin') === 'zemin', O = Ortak, TAU = O.TAU, U = 90;
  const madalyon = c => { const K = { yaprak: '#e9e2cf', ic: '#d9a93e', gobek: '#a8201c', kenar: '#071a44' }; c.save(); c.translate(512, 512); c.fillStyle = '#08204f'; c.beginPath(); c.arc(0, 0, 4.62 * 104, 0, TAU); c.fill();
    c.strokeStyle = '#d9a93e'; c.fillStyle = '#d9a93e'; const B = 104, n = 16; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); c.translate(0, -3.92 * B); O.hatayi(c, B * (i % 2 ? .34 : .43), i % 2 ? { yaprak: '#1f8f9a', ic: '#e9e2cf', gobek: '#d9a93e', kenar: '#071a44' } : K); c.restore(); }
    c.lineWidth = 5; for (const k of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * TAU, r = (3.92 + k * .40 * Math.cos(a * n / 2)) * B; i ? c.lineTo(Math.sin(a) * r, -Math.cos(a) * r) : c.moveTo(0, -r); } c.stroke(); }
    for (let i = 0; i < n * 2; i++) { c.save(); c.rotate((i + .5) / n / 2 * TAU); c.translate(0, -(i % 2 ? 4.36 : 3.48) * B); O.palmet(c, B * .13); c.restore(); } c.restore(); };
  const kose = c => { // kadifeye sırma işlemesi: dört köşede dal ve lale
    c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; const w = 13.6 * U, h = 18.2 * U; for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) { c.save(); c.translate(x, y); c.scale(sx, sy); c.translate(.62 * U, .62 * U); c.lineWidth = 9; c.beginPath(); c.moveTo(0, 3.1 * U); c.bezierCurveTo(-.1 * U, 1.5 * U, .1 * U, .1 * U, 0, 0); c.bezierCurveTo(.1 * U, .1 * U, 1.5 * U, -.1 * U, 3.1 * U, 0); c.stroke(); for (const [px, py, a, s] of [[.95, .32, .5, .34], [.32, .95, 1.1, .34], [1.9, .26, .3, .26], [.26, 1.9, 1.27, .26], [2.75, .2, .1, .19], [.2, 2.75, 1.47, .19], [.62, .62, .785, .30]]) { c.save(); c.translate(px * U, py * U); c.rotate(a + 1.57); O.palmet(c, s * U); c.restore(); } c.restore(); } };
  return {
    w: zemin ? 840 : 1200, h: zemin ? 1124 : 300, adim: 220, adimG: 100, adimK: .75, bitis: .0006, sek: 7, kes: 6, uzak: 90, silme: A.katman === 'maske' ? 0 : .4, ham: A.katman === 'maske' ? Ortak.duz(1) : undefined,
    kamera: zemin ? { yer: [0, 60, 2.3], hedef: [0, 0, 2.3], ust: [0, 0, -1], aci: 2 * Math.atan(9.1 / 60) * 180 / Math.PI } : { yer: [0, 60, 0], hedef: [0, .5, 0], ust: [0, 0, -1], aci: 2 * Math.atan(1.95 / 59.5) * 180 / Math.PI },
    isiklar: [{ tur: 'levha', m: [-9, 17, -13], u: [3.4, 0, -2.4], v: [1.6, 2.4, 2.2], renk: [21, 19, 16], tek: false, gor: false }, { tur: 'levha', m: [15, 11, 9], u: [1.4, 0, -2.2], v: [-1, 2.2, -.6], renk: [16, 9.5, 4], tek: false, gor: false }, { tur: 'levha', m: [2, 20, 16], u: [5, 0, 0], v: [0, 1.4, 1.6], renk: [2.2, 2.8, 4.2], tek: false, gor: false }],
    film: { poz: .5, kontrast: 1.2, doygun: 1.12, parlama: zemin ? .05 : 0, vinyet: zemin ? .30 : 0, gren: 0, renkKay: 0 },
    dokular: ({ tuval }) => zemin ? { dM: { resim: tuval(1024, 1024, c => madalyon(c)) }, dK: { resim: tuval(1224, 1638, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 1224, 1638); kose(c); }), srgb: false } } : { dM: { resim: tuval(4, 4, () => {}) }, dK: { resim: tuval(4, 4, () => {}) } },
    uniform: { uZ: zemin ? 1 : 0, uMs: A.katman === 'maske' ? 1 : 0 },
    glsl: `uniform sampler2D dM,dK; uniform int uZ,uMs;
vec3 ortam(vec3 d){ return uMs==1?vec3(0.):mix(vec3(.05,.045,.05),vec3(.17,.18,.22),smoothstep(-.2,1.,d.y))+vec3(.35,.30,.22)*smoothstep(.93,.99,dot(d,normalize(vec3(.3,.7,.6)))); }
vec3 bYer(vec2 p,out vec2 no){ no=floor(vec2(p.x/1.3+6.,p.y/1.3+1.5)); no=clamp(no,vec2(0.),vec2(11.,2.)); vec2 c=(no-vec2(5.5,1.))*1.3; float a=no.x*.2617994; vec2 q=p-c; return vec3(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a),a); }   // x: ipin yönü
float boncuk(vec3 q){ float d=elips(q,vec3(.505,.5,.5)); float r=length(q.yz); d=max(d,-(r-.055)); return max(d,-(length(vec3(abs(q.x)-.545,q.yz))-.115)); }
float yuv(vec2 d,float k){ d+=k; return min(max(d.x,d.y),0.)+length(max(d,0.))-k; }
float kad(vec2 p){ return .10*(fbm(vec3(p*.22,3.),3)-.5)+.012*gur(vec3(p*3.,1.)); }
float ipli(float r,float t,float y,float R,float g,float n){ vec2 q=vec2(r-R,y); float f=atan(q.y,q.x); return length(q)-g*(1.+.20*cos(3.*f+n*t)); }
vec2 imame(vec3 p){ p-=vec3(0.,.46,0.); float r=length(p.xy),z=p.z; vec2 R=vec2(9.,0.); if(p.x*p.x>6.||z<4.6||z>12.) return vec2(max(max(abs(p.x)-2.2,4.7-z),z-11.8),6.);
  float g=.25+.17*sin(clamp((z-6.35)/1.95,0.,1.)*3.1416)*mix(1.,.72,smoothstep(6.35,8.3,z)); float b=max(r-g,abs(z-7.32)-.98); R=vec2(b,6.);
  R=bi(R,vec2(yuv(vec2(r-.27,abs(z-6.24)-.13),.05),7.)); R=bi(R,vec2(length(vec2(r-.30,z-6.24))-.065,7.)); R=bi(R,vec2(yuv(vec2(r-.24,abs(z-8.42)-.12),.05),7.)); R=bi(R,vec2(length(vec2(r-.27,z-8.42))-.06,7.)); R=bi(R,vec2(max(r-mix(.24,.36,smoothstep(8.5,8.95,z)),abs(z-8.75)-.22),7.)); R=bi(R,vec2(length(p-vec3(0.,0.,5.86))-.27,6.));
  float d=9.; for(int k=0;k<9;k++){ float a=float(k)-4.,t=clamp((z-8.9)/2.05,0.,1.); vec2 c=vec2(a*(.062+.115*t*(1.25-.25*t))+.05*sin(t*5.+a*2.),-.02+(mod(float(k),2.)<.5?.13:-.12)*(1.-t*.55)-.20*t); vec2 q=p.xy-c; float u=z-8.93-.03*a*a*.4; float i=clamp(floor(u/.155+.5),0.,12.); float h=length(vec3(q,u-i*.155))-.082; d=min(d,h); d=min(d,length(vec3(q,u-13.*.155-.03))-.135); d=min(d,max(length(q)-.028,abs(u-.95)-.98)); } return bi(R,vec2(d*.8,8.)); }
vec2 harita(vec3 p){
  if(uZ==0){ vec2 no; vec3 q=bYer(p.xz,no); vec2 r=vec2(p.y,1.); float d=boncuk(vec3(q.x,p.y-.5,q.y)); return bi(r,vec2(d,5.)); }
  float r=length(p.xz); vec2 R=vec2((p.y-kad(p.xz)+.05)*.85,1.); if(p.y>1.6) return vec2(p.y-1.2,1.);
  if(r<5.3){ float t=atan(p.z,p.x),y=p.y; float dm=max(r-4.72,y-(.30+.10*smoothstep(4.7,3.2,r)-.10*smoothstep(3.14,3.02,r))); R=bi(R,vec2(dm*.9,2.)); R=bi(R,vec2(ipli(r,t,y-.30,4.80,.150,60.)*.62,3.)); R=bi(R,vec2(ipli(r,t,y-.41,3.12,.075,54.)*.62,3.)); R=bi(R,vec2(simit(p-vec3(0.,.335,0.),4.60,.045),3.)); }
  return bi(R,imame(p)); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){
  if(uMs==1){ m.r=vec3(-1.); m.e=vec3(id==5?1.:0.); return; }
  if(id==1){ m.r=vec3(.0055,.0125,.048)*(.8+.5*gur(p*60.)); m.p=.9; m.kad=.85; m.kadR=vec3(.05,.10,.30); m.N=normalize(n+(vec3(gur(p*70.),0.,gur(p*70.+9.))-.5)*.28); if(uZ==1){ vec2 u=vec2((p.x+6.8)/13.6,1.-(p.z+6.8)/18.2); float k=textureLod(dK,u,1.2).r; if(k>.35){ vec2 e=vec2(.0016,0.); float gx=textureLod(dK,u+e.xy,1.6).r-textureLod(dK,u-e.xy,1.6).r,gz=textureLod(dK,u+e.yx,1.6).r-textureLod(dK,u-e.yx,1.6).r; m.r=vec3(.93,.66,.28); m.m=1.; m.p=.34; m.kad=0.; float ip=sin((p.x+p.z)*95.)*.5; m.N=normalize(vec3(-gx*.8+ip*.22,1.,gz*.8+ip*.22)); } } }
  else if(id==2){ float r=length(p.xz); if(r<3.05){ float a=atan(p.z,p.x); m.r=mix(vec3(.010,.030,.115),vec3(.004,.010,.045),smoothstep(0.,3.,r)); float g=sin(a*48.)*.5+.5; m.r*=.85+.3*g*smoothstep(.3,2.8,r); m.p=.20; m.cila=1.; m.cilaP=.10; } else { vec4 t=textureLod(dM,vec2(.5+p.x/9.846,.5-p.z/9.846),.6); m.r=t.rgb; float al=step(.45,t.r)*step(t.b,t.r*.55)*step(.25,t.g); if(al>.5){ m.r=vec3(.95,.68,.30); m.m=1.; m.p=.24; } else { m.p=.22; m.cila=1.; m.cilaP=.08; } } }
  else if(id==3){ m.r=vec3(.97,.70,.32); m.m=1.; m.p=.20; }
  else if(id==5||id==6){ vec2 no=vec2(0.); vec3 q=p; if(uZ==0){ vec3 b=bYer(p.xz,no); q=vec3(b.x,p.y,b.y)+no.y*7.3; } float w=fbm(q*2.1+fbm(q*1.7,3)*2.4,4); float ko=float(uZ)*.0+no.y*.12-.12; vec3 a=mix(vec3(.62,.105,.004),vec3(.90,.36,.030),smoothstep(.34,.66,w+ko)); a=mix(a,vec3(.97,.66,.22),smoothstep(.62,.82,w)*.8); float g=max(dot(n,normalize(vec3(.50,.22,.74))),0.),ust=max(dot(n,normalize(vec3(-.45,.75,-.6))),0.); m.r=a*mix(.62,.34,ust); m.e=(mix(vec3(1.,.36,.030),vec3(1.,.62,.16),smoothstep(.5,.8,w)))*(.75*pow(g,2.2)+.16*pow(1.-max(dot(n,v),0.),2.))+vec3(.013,.011,.0105); m.p=.35; m.cila=1.; m.cilaP=.06; }
  else { m.r=vec3(.93,.92,.90); m.m=1.; m.p=id==7?.16:.22; } }
` };
});
