'use strict';
// SEFERİ MİYİM? KAPAĞI: gün doğarken boş Anadolu yolu; yol kenarında eski deri bavul, üstünde kayışla bağlı seccade, yanında "90 km" taşı
// Birim 1 = 10 cm. Yakın sahne gerçek ölçüde; yol ve arazi 150 m kadar gider, ardındaki mavi dağ katmanları ortam() içinde çizilir.
Studyo.sahne('seferi', async A => {
  const O = Ortak, TAU = O.TAU, G = (...a) => a.map(x => x.toFixed(4)).join(',');
  // Kayışın geçtiği yol: bavul kesiti ile rulonun ortak dış kabuğu (z, y düzlemi), köşe yuvarlaklığı kadar içeri çekilmiş
  const RO = .22, OZ = -.28, OY = 5.14, KR = .72 - RO, teget = (cz, cy, s) => { const a = cz - OZ, b = cy - OY, f = Math.atan2(b, a) + s * Math.acos(KR / Math.hypot(a, b)); return [OZ + KR * Math.cos(f), OY + KR * Math.sin(f)]; };
  const PV = [[.78, .22], [.78, 4.18], teget(.78, 4.18, 1), teget(-.78, 4.18, -1), [-.78, 4.18], [-.78, .22]];
  // Seccadenin dıştan görünen ucu: ilmek ilmek (kaba ızgarada çizilip büyütülür). 7 x 4.9 birim; üst kenar saçaklı uç
  const hali = (c, w, h) => {
    const k = 64, W = 448, H = 314, t = Studyo.tuval(W, H, g => {
      const lac = '#12203c', bor = '#6e0f18', alt = '#c8963a', krem = '#dcc9a0', kir = '#8f1c20', yes = '#24483c';
      const kut = (x, y, a, b, r) => { g.fillStyle = r; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
      const bak = (x, y, n, r, u = 1) => { for (let j = -n; j <= n; j++) kut(x - (n - Math.abs(j)) * u, y + j * u, (2 * (n - Math.abs(j)) + 1) * u, u, r); };
      const yil = (x, y, n, r) => { const m = Math.round(n * .72); kut(x - m, y - m, 2 * m + 1, 2 * m + 1, r); bak(x, y, n, r); };
      kut(0, 0, W, H, bor);
      const serit = (y, b) => { kut(0, y, W, b, lac); kut(0, y - 3, W, 3, alt); kut(0, y + b, W, 3, alt); kut(0, y - 5, W, 1, krem); kut(0, y + b + 4, W, 1, krem); for (let x = 11; x < W; x += 22) { bak(x, y + b / 2, 8, alt); bak(x, y + b / 2, 5, kir); bak(x, y + b / 2, 2, krem); bak(x + 11, y + b / 2, 2, krem); } };
      kut(0, 0, W, 8, krem); for (let x = 0; x < W; x += 8) kut(x, 3, 4, 2, kir);
      serit(13, 21);
      for (let q = 0; q < 3; q++) { const y = 71 + q * 98; for (let x = 28, i = 0; x < W; x += 56, i++) { yil(x, y, 25, alt); yil(x, y, 22, i % 2 ? lac : yes); yil(x, y, 14, krem); yil(x, y, 11, kir); yil(x, y, 5, alt); bak(x + 28, y, 7, krem); bak(x + 28, y, 4, lac); for (const s of [-1, 1]) { bak(x + 28, y + s * 21, 5, alt); bak(x + 28, y + s * 21, 2, bor); } } serit(y + 39, 20); }
      for (const x of [0, W - 26]) { kut(x, 8, 26, H, lac); kut(x ? x - 3 : 26, 8, 3, H, alt); for (let y = 22; y < H; y += 20) { bak(x + 13, y, 8, alt); bak(x + 13, y, 5, bor); bak(x + 13, y, 2, krem); } }
      const v = g.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) { const s = .9 + .2 * Math.abs(Math.sin(y * 12.9898) * 43758.5453 % 1); for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, n = s * (.90 + .2 * (Math.abs(Math.sin(x * 78.233 + y * 37.719) * 43758.5453) % 1)); for (let q = 0; q < 3; q++) v.data[i + q] *= n; } } g.putImageData(v, 0, 0);
    }); c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, w, h);
  };
  const yazi = (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 690px Bahnschrift, "Arial Narrow", Arial'; c.fillText('90', w / 2, 548, w * .86); c.font = '700 440px Bahnschrift, "Arial Narrow", Arial'; c.fillText('km', w / 2, 948, w * .60); };
  const GY = [-.2572, .1132, -.9597];
  return {
    kamera: { yer: [0, 6.4, 17], hedef: [0, 4.46, 0], aci: 34, diyafram: .055, odak: [.4, 3.2, .95] },
    isiklar: [
      { tur: 'gunes', yon: GY, aci: .45, renk: [44, 23, 9], pay: 8, gor: false },
      { tur: 'levha', m: [-13.5, 11.5, 8.8], u: [2.18, 0, 3.35], v: [1.25, 2.85, -.81], renk: [40, 27, 16.5], tek: false, gor: false, pay: 6 },
      { tur: 'levha', m: [-11.5, 5.6, 20], u: [2.4, 0, 1.5], v: [0, 5, 0], renk: [5.6, 4.7, 4.0], tek: false, gor: false, pay: 3 }
    ],
    uzak: 2600, kes: 8, sek: 5, adim: 240, adimG: 140, adimK: .84, bitis: .0009,
    film: { poz: .12, kontrast: 1.44, doygun: 1.18, parlama: .09, vinyet: .42, isik: [1.02, 1, .965], golge: [.965, 1, 1.045] },
    dokular: ({ tuval }) => ({ dHali: { resim: tuval(1792, 1256, hali) }, dYaz: { sdf: tuval(1024, 1024, yazi) } }),
    glsl: `
uniform sampler2D dHali,dYaz;
const vec3 GY=vec3(${G(...GY)}); const float BA=.279,TA=.15,YG=20.; const vec3 BY=vec3(-.05,.02,0.),TY=vec3(5.38,-.05,-1.2),VB=vec3(3.2,2.2,1.);
const vec2 PV[6]=vec2[6](${PV.map(v => `vec2(${G(...v)})`).join(',')}),RM=vec2(${G(OZ, OY)}); const float T0=-.262;
vec3 bavulY(vec3 p){ p-=BY; p.xz=don(BA)*p.xz; return p; }
vec3 tasY(vec3 p){ p-=TY; p.xz=don(TA)*p.xz; return p; }
// ---- ucuz gürültü (her ışında yüzlerce kez çağrılır; SIF döngülerin açılmasını, uzun derlemeyi önler) ----
#define SIF min(uKare,0)
uint hz(ivec3 p){ uint n=uint(p.x)*1597334677u+uint(p.y)*3812015801u+uint(p.z)*2798796415u; n=(n^(n>>15u))*2246822519u; return n^(n>>13u); }
float hf(ivec3 p){ return float(hz(p)>>8u)*(1./16777216.); }
vec3 hv(ivec3 p){ uint n=hz(p)*3266489917u; n^=n>>16u; return vec3(n&1023u,(n>>10u)&1023u,n>>22u)*(1./1023.); }
float n2(vec2 p,int k){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec3 q=ivec3(ivec2(i),k); return mix(mix(hf(q),hf(q+ivec3(1,0,0)),f.x),mix(hf(q+ivec3(0,1,0)),hf(q+ivec3(1,1,0)),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec3 q=ivec3(i); float a[2]; for(int k=SIF;k<2;k++){ ivec3 r=q+ivec3(0,0,k); a[k]=mix(mix(hf(r),hf(r+ivec3(1,0,0)),f.x),mix(hf(r+ivec3(0,1,0)),hf(r+ivec3(1,1,0)),f.x),f.y); } return mix(a[0],a[1],f.z); }
float f2(vec2 p,int k,int n){ float s=0.,a=.5; for(int i=SIF;i<n;i++){ s+=a*n2(p,k+i); p=vec2(1.6*p.x-1.2*p.y,1.2*p.x+1.6*p.y)+17.1; a*=.5; } return s; }
float f3(vec3 p,int n){ float s=0.,a=.5; for(int i=SIF;i<n;i++){ s+=a*n3(p); p=vec3(1.6*p.x-1.2*p.y,1.2*p.x+1.6*p.y,2.03*p.z)+17.1; a*=.5; } return s; }
vec2 hc(vec2 p,int k){ vec2 i=floor(p),f=p-i; float a=9.,b=9.; for(int j=SIF;j<9;j++){ ivec2 g=ivec2(j%3,j/3)-1; vec3 o=hv(ivec3(ivec2(i)+g,k)); vec2 d=vec2(g)+o.xy-f; float l=dot(d,d); if(l<a){ b=a; a=l; } else if(l<b) b=l; } return sqrt(vec2(a,b)); }
// ---- gökyüzü ve mavi dağ katmanları ----
vec3 gok(vec3 d,float hal){ float g=max(dot(d,GY),0.),e=max(d.y,0.),yak=.5+.5*dot(normalize(d.xz+1e-5),normalize(GY.xz)); vec3 uf=mix(vec3(.40,.38,.47),vec3(1.34,.72,.33),pow(yak,6.)),te=mix(mix(vec3(.15,.24,.44),vec3(.15,.28,.54),yak),vec3(.26,.29,.38),smoothstep(.22,.6,e));
  vec3 c=mix(uf,te,1.-exp(-e*10.5)); return c+vec3(1.7,.72,.19)*pow(g,20.)*.60+(vec3(2.6,1.5,.6)*pow(g,190.)*.75+vec3(5.,3.1,1.35)*pow(g,1700.))*hal; }
vec3 pusR(vec3 d){ return gok(normalize(vec3(d.x,.014,d.z)),.25); }
vec3 ortam(vec3 d){ vec3 c=gok(d,1.); float e=d.y;
  if(e>.05){ vec2 u=d.xz/(e+.10); float b=smoothstep(.46,.72,f2(vec2(u.x*.42+u.y*.12,u.y*1.25),3,5))*smoothstep(.08,.15,e)*smoothstep(.75,.3,e); c=mix(c,c*.5+vec3(1.15,.66,.46)*(.30+1.2*pow(max(dot(d,GY),0.),9.)),b*.6); }
  c+=vec3(52.,31.,12.)*smoothstep(.99990,.99995,dot(d,GY));
  if(e<.17&&e>-.3){ float a=atan(d.x,-d.z)+3.; vec3 h0=mix(pusR(d),vec3(.42,.54,.78),.42); for(int i=SIF;i<5;i++){ float k=float(i),t=.086-.0125*k+(.056-.005*k)*(f2(vec2(a*(3.4+k*1.9),k*5.3+.7),40+i*8,6)-.49); float m=smoothstep(-.0009,.0009,t-e); if(m>0.){ vec3 dag=mix(vec3(.135,.235,.44),vec3(.020,.052,.115),k*.25); float al=smoothstep(.034,.0,t-e); c=mix(c,mix(h0*.88,dag+h0*.05,(.44+.12*k)*(.30+.70*al)),m); } } }
  return c; }
// ---- yol ve arazi: s = bizden uzaklaşma ----
float yolM(float s){ float u=max(s-10.,0.),g=(s-735.)/245.; return -24.6-.268*u*u/(u+130.)+200.*exp(-g*g); }
float tepe(float x,float s){ float l=(x+130.)/360.; return -4.*smoothstep(30.,160.,s)+88.*smoothstep(430.,1250.,s)*(.20+.80*exp(-l*l))-.16*max(s-1230.,0.); }
float yolG(float s){ return YG+9.*smoothstep(300.,700.,s); }
vec2 zemin(vec2 p){ float s=-p.y,c=yolM(s),k=s<20.?0.:(yolM(s+3.)-c)/3.,e=abs(p.x-c)/sqrt(1.+k*k)-yolG(s),h=tepe(c,s); if(s>40.&&e>0.){ h=mix(h,tepe(p.x,s),smoothstep(0.,90.,e)); h+=smoothstep(4.,100.,e)*smoothstep(60.,420.,s)*((n2(p*.0095,2)-.5)*9.+(n2(p*.034,5)-.5)*4.); } return vec2(h,e); }
float kenar(vec2 p){ return (n2(p*1.3,2)-.5)*.6+(n2(p*5.,4)-.5)*.25; }
// kırma taş: köşeli kubbeler (yükseklik, kimlik)
vec3 cakil(vec2 p,int s,float bos){ vec2 i=floor(p),f=p-i,b=step(.5,f)-1.; vec3 r=vec3(0.); for(int k=SIF;k<4;k++){ vec2 g=b+vec2(k&1,k>>1); vec3 o=hv(ivec3(ivec2(i+g),s)); if(o.z<bos) continue; vec2 d=g+.26+.48*o.xy-f,w=normalize(o.yx-.497); float R=.20+.25*fract(o.z*7.3); d=vec2(w.x*d.x+w.y*d.y,(w.x*d.y-w.y*d.x)*1.22); vec2 u=d*d; float q=1.-length(u)*1.05/(R*R); if(q>0.){ float h=R*(.60*q*(1.7-.7*q)+dot(d,o.xy-.5)*.9*q); if(h>r.x) r=vec3(h,o.x,fract(o.y*5.7)); } } return r; }
vec3 taslar(vec2 u){ vec2 w=vec2(.8*u.x-.6*u.y,.6*u.x+.8*u.y); vec3 a=cakil(u*1.7,31,.62),b=cakil(w*2.9+5.,32,.12),c=cakil(u*6.7+2.,33,.0); a.x/=1.7; b.x/=2.9; c.x/=6.7; if(b.x>a.x) a=b; return c.x>a.x?c:a; }
// ---- kuru ot öbeği: merkezden açılan kıvrık saplar, bazısı başaklı ----
float otlar(vec3 p,float y){ const float K=2.1; vec2 c=floor(p.xz/K); vec3 o=hv(ivec3(ivec2(c),77)); vec2 m=(c+.35+.30*o.xy)*K; float d0=max((.5-max(abs(fract(p.x/K)-.5),abs(fract(p.z/K)-.5)))*K+.12,y-2.5),ec=m.x+4.6; if(o.z>mix(.13,.95,smoothstep(8.,12.5,ec+2.*o.x))||ec<1.) return d0;
  float boy=mix(.80,2.15,smoothstep(7.,14.,ec))*(.68+.55*fract(o.z*91.)); vec3 q=vec3(p.x-m.x,y,p.z-m.y); float bd=max(length(q.xz)-.62*boy,y-boy); if(bd>.2) return min(bd,d0);
  vec3 b=bavulY(vec3(m.x,0.,m.y)); if(abs(b.x)<4.&&abs(b.z)<2.3||abs(m.x)<4.4&&m.y>0.) return d0; vec3 t=tasY(vec3(m.x,0.,m.y)); if(abs(t.x)<2.3&&abs(t.z)<1.6) return d0;
  q.x-=y*y*.05*(o.x-.3); float an=atan(q.z,q.x); for(int j=SIF;j<3;j++){ float J=float(j),n=11.+3.*J,a=TAU/n,k=mod(floor(an/a+.5),n),bo=boy*(1.-.20*J),ac=.28+.17*J; vec3 h=hv(ivec3(int(k),int(o.x*999.)+j*57,int(o.y*999.))); float f=k*a+(h.x-.5)*a*.55,H=bo*(.50+.50*h.y),t=clamp(y/H,0.,1.); vec2 u=vec2(cos(f)*q.x+sin(f)*q.z,cos(f)*q.z-sin(f)*q.x); float U=.03+ac*H*(.22*t+.78*t*t)*(.35+.85*h.z),w=.021*(1.-.75*t)+.022*smoothstep(.70,.82,t)*smoothstep(1.,.90,t)*step(.45,h.x); d0=min(d0,length(vec3(u.x-U,u.y-(h.z-.5)*.16*t*t*H,max(abs(y-H*.5)-H*.5,0.)))*.80-w); } return d0; }
// ---- bavul ----
float kayisD(vec2 p){ float d=1e9,s=1.; for(int i=SIF;i<6;i++){ int j=i==0?5:i-1; vec2 a=PV[i],e=PV[j]-a,w=p-a,b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=a.y,p.y<PV[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; } return min(s*sqrt(d),length(p-RM)-${KR.toFixed(3)})-${RO.toFixed(3)}; }
vec2 rulo(vec3 q,out vec3 b){ vec2 g=q.zy-RM; float l=length(g),an=fract((atan(g.y,g.x)-T0)/TAU),bs=.060*exp(-pow((abs(q.x)-1.95)/.27,2.)); float rs=.79-.075*an-bs+.022*(n2(vec2(q.x*1.7,an*5.),2)-.5),kt=(l-rs)/.075,ki=floor(kt); float u=abs(q.x)-3.47-.09*(hf(ivec3(int(ki),9,2))-.5)+.05*smoothstep(.28,.5,abs(fract(kt)-.5)); b=vec3(an*TAU*.76,kt,u); return vec2(max(l-rs,u)*.86,7.); }
vec2 bavul(vec3 q){ vec3 c=q-vec3(0.,2.2,0.); float sis=.034*max(0.,1.-c.x*c.x/10.24)*max(0.,1.-c.y*c.y/4.84); float gv=kutu(c,VB+vec3(0.,0.,sis),.22),g0=gv; gv=max(gv,-max(abs(q.z-.30)-.017,-gv-.05)); vec2 r=vec2(gv,3.);
  float rr=kutu2(c.xy,VB.xy,.22); r=bi(r,vec2(length(vec2(rr+.055,abs(q.z)-.948))-.060,4.));
  vec3 k=abs(c)-VB; float ks=length(k+.12)-.93; if(ks<.4){ r=bi(r,vec2(max(g0-.030-.020*smoothstep(.09,0.,abs(ks+.055))-.040*smoothstep(-.10,-.55,ks),ks),5.)); r=bi(r,vec2(min(min(length(k-vec3(-.42,-.42,.0)),length(k-vec3(0.,-.42,-.42))),length(k-vec3(-.42,0.,-.42)))-.078,5.)); }
  float ax=abs(q.x)-1.95; if(abs(ax)<.5){ float h=(q.y<3.9?kutu2(vec2(q.z,c.y),VB.zy,.22):kayisD(q.zy))-sis*step(0.,q.z); r=bi(r,vec2(kutu2(vec2(h-.036,ax),vec2(.038,.215),.022),6.)); vec3 b=vec3(ax,q.y-3.12,q.z-1.095-sis); if(abs(b.z)<.4&&abs(b.y+.5)<1.1){ r=bi(r,vec2(length(vec2(kutu2(b.xy,vec2(.315,.25),.08),b.z-.045))-.046,5.)); r=bi(r,vec2(kaps(b,vec3(0.,.25,.055),vec3(0.,-.27,.085),.030),5.)); r=bi(r,vec2(max(kutu(b-vec3(0.,-.50,0.),vec3(.198,.72,.034),.02),(-b.y-1.22+abs(b.x)*.9)*.74),6.)); b.y=abs(b.y+.665)-.195; r=bi(r,vec2(kutu(b-vec3(0.,0.,.005),vec3(.26,.075,.062),.03),6.)); } }
  if(q.y>4.0){ vec3 b; r=bi(r,rulo(q,b)); // sap ve halkaları
    float zz=q.z-.68+.10*(q.y-4.4); if(abs(q.x)<1.5){ float h=kutu2(vec2(q.x,q.y-4.30),vec2(1.03,.94),.52); r=bi(r,vec2(max(length(vec2(h,zz*.86))-.098-.058*smoothstep(1.,.25,abs(q.x)),4.40-q.y),6.)); vec3 t=vec3(abs(q.x)-1.03,q.y-4.43,q.z-.66); r=bi(r,vec2(min(min(kutu(t,vec3(.24,.055,.16),.04),max(abs(t.y-.20)-.045,length(t.xz)-.155)),length(vec3(abs(t.x)-.16,t.y-.055,t.z))-.045),5.)); }
    if(q.z>.2&&q.y<5.2){ float i=clamp(floor(q.x/.158+.5),-21.,21.); vec3 h=hv(ivec3(int(i),2,8)),t=vec3(q.x-i*.158,q.yz); float d=kapsK(t,vec3(0.,4.95,.475),vec3(0.,4.66,.575),.036,.026); d=min(d,length((t-vec3(0.,4.635,.585))*vec3(1.,.8,.9))-.046);
      float k=clamp((t.z-.58)/.5,0.,1.)+clamp((4.45-t.y)*1.6,0.,1.); vec3 u=t; u.x-=((h.x-.5)*.10+(h.y-.5)*.05*k)*k; float L=.20+.20*h.z; for(int j=SIF;j<2;j++){ float J=float(j); d=min(d,min(kapsK(u,vec3(.012*J,4.62,.59),vec3(.042*J,4.462-.01*J,1.0-.015*J),.024,.020),kapsK(u,vec3(.042*J,4.462-.01*J,1.0-.015*J),vec3(.062*J,4.40-L+.05*J,1.095-.01*J),.020,.015))); u.x=abs(u.x); } r=bi(r,vec2(d*.88,8.)); } }
  return r; }
float milTasi(vec3 t){ float k=length(vec2(t.x,max(t.y-5.9,0.)))-1.65; float d=uz(k+.13,t.z,.62)-.13; d=min(d,kutu(t-vec3(0.,.15,0.),vec3(2.12,.72,1.18),.10)); if(d<.25){ d-=.060*(n3(t*1.5)-.5)+.022*(n3(t*5.5)-.5); d+=.10*smoothstep(.56,.78,n3(t*2.6+4.))*smoothstep(-.30,-.02,k)*smoothstep(.42,.72,abs(t.z)); if(t.z>.55&&t.y>2.8){ vec2 u=vec2(t.x/3.2+.5,(t.y-2.8)/3.2); if(u.y<1.&&abs(u.x-.5)<.5) d+=.050*smoothstep(.008,-.032,textureLod(dYaz,u,0.).r/320.); } } return d*.86; }
vec2 harita(vec3 p){
  float s=-p.z; vec2 z=zemin(p.xz); float y=p.y-z.x,e=z.y; vec2 r=vec2(y,1.);
  if(s<75.){ if(y<.8){ float ke=abs(e)<.5?e+kenar(p.xz):e; if(ke>0.){ float ot=smoothstep(8.,13.,e); if(y<.36+.4*ot){ float yk=taslar(p.xz).x*(1.-.7*ot); if(ot>0.) yk+=ot*(.42*n2(p.xz*1.1,1)+.12*n2(p.xz*4.3,1)); r.x=(y+.075*smoothstep(0.,.35,ke)-yk)*.60; } else r.x=y-.24-.36*ot; } } else r.x=y-.42*smoothstep(-1.,2.,e); if(y<3.2&&e>-1.) r=bi(r,vec2(otlar(p,y),2.)); }
  else { float q=smoothstep(1.,14.,e); if(q>0.&&y<4.) r.x=(y-q*(1.5*n2(p.xz*.75,3)*(.4+n2(p.xz*.17,9))+.35*n2(p.xz*3.1,7)))*.62; else r.x=y>4.?y-2.4*q:y*.8;
    if(s>480.&&s<900.){ float i=clamp(floor((s-560.)/50.+.5),0.,5.); vec3 h=hv(ivec3(int(i),4,7)); float si=560.+i*50.+(h.x-.5)*14.,H=33.+20.*h.y,ds=abs(s-560.-i*50.); vec3 b=vec3(p.x-yolM(si)-yolG(si)-9.-46.*h.z,p.y-tepe(yolM(si),si)+3.,s-si); float R=3.2+1.6*h.x,t=clamp(b.y/H,0.,1.),dd=max(length(b.xz)-R*smoothstep(-.02,.20,t)*pow(1.-t,.55)-.35*smoothstep(.06,.03,t),b.y-H); if(dd<6.) dd=(dd+(n3(p*.5)-.45)*3.0+(n3(p*1.4)-.5)*2.4+(n3(p*3.4)-.5)*1.2*step(.05,t))*.55; r=bi(r,vec2(min(dd,i<.5||i>4.5?max(44.-ds,14.):44.-ds),10.)); } }
  if(s<30.){ vec3 q=bavulY(p); float b=kutu(q-vec3(0.,3.05,0.),vec3(3.62,3.1,1.25),.1); if(b<.35) r=bi(r,bavul(q)); else r=bi(r,vec2(b+.05,3.)); vec3 t=tasY(p); float c=kutu(t-vec3(0.,3.7,0.),vec3(2.2,3.95,1.25),.1); if(c<.3) r=bi(r,vec2(milTasi(t),9.)); else r=bi(r,vec2(c+.05,9.)); }
  return r; }
// ---- malzemeler ----
// uzak pus: ışının bir bölümü havada parlar, kalanı yüzeye varır (yumuşak geçiş)
void pusla(inout Mal m,vec3 p){ vec3 d=p-uKG; float L=length(d),f=1.-exp(-max(L-55.,0.)*.00036); vec3 h=pusR(d/L)*.84; if(r1()<smoothstep(60.,240.,L)){ m.r*=1.-f; m.e=m.e*(1.-f)+h*f; } else if(r1()<f){ m.e=h; m.r=vec3(-1.); } }
float kutuI(vec3 o,vec3 d,vec3 b){ vec3 m=1./d,n=m*o,k=abs(m)*b,a=-n-k,c=-n+k; return max(max(a.x,a.y),a.z)<min(min(c.x,c.y),c.z)&&min(min(c.x,c.y),c.z)>0.?1.:0.; }
bool golgeli(vec3 p){ vec3 d=GY,e=GY; d.xz=don(BA)*d.xz; e.xz=don(TA)*e.xz; return kutuI(bavulY(p)-vec3(0.,2.9,0.),d,vec3(3.2,2.9,.9))+kutuI(tasY(p)-vec3(0.,3.7,0.),e,vec3(1.6,3.7,.75))>.5; }
vec3 egN(vec3 p,float e){ float h=n3(p); return vec3(n3(p+vec3(e,0.,0.))-h,n3(p+vec3(0.,e,0.))-h,n3(p+vec3(0.,0.,e))-h)/e; }
float asfH(vec2 p){ vec2 c=hc(p*21.,3); return smoothstep(.62,.15,c.x)*.016+n2(p*6.,5)*.012; }
float dikis(float a,float d){ return smoothstep(.030,.012,abs(d))*smoothstep(.45,.33,abs(fract(a/.125)-.5)); }
void pirinc(inout Mal m,vec3 p){ float l=f3(p*2.6,4),z=f3(p*15.,3); mPirinc(m,.15+.20*l+.10*z); m.r=mix(vec3(.92,.64,.28),vec3(.50,.31,.13),smoothstep(.45,.75,l)*.7); m.N=normalize(m.N+(vec3(n3(p*70.),n3(p*70.+9.),n3(p*70.+19.))-.5)*.04); }
// deri: ince gözenek, eskimiş renk dalgası, tek tük çizik
float damarH(vec2 u){ vec2 a=hc(u*17.,1); return smoothstep(0.,.36,a.y-a.x)*.7+n2(u*46.,2)*.3; }
void deri(inout Mal m,vec3 q,vec3 n,vec3 a,vec3 b,float kb){ float es=f3(q*.95+4.,4),in_=f3(q*7.,3); m.r=mix(a,b,smoothstep(.34,.80,es)); m.r*=.80+.40*in_; float ciz=max(smoothstep(.90,.97,n2(vec2(dot(q.xy,vec2(.92,.39))*.9,dot(q.xy,vec2(-.39,.92))*46.),21)),smoothstep(.91,.97,n2(vec2(dot(q.xy,vec2(.5,-.87))*1.1,dot(q.xy,vec2(.87,.5))*46.),22)))*smoothstep(.45,.65,n2(q.xy*1.3,23)); m.r=mix(m.r,a*1.7+.02,ciz*.30); m.p=.34+.16*in_; m.cila=.85; m.cilaP=.17+.14*es;
  vec3 l=n; l.xz=don(BA)*l.xz; l=abs(l); vec2 u; vec3 X=vec3(1.,0.,0.),Y=vec3(0.,1.,0.); if(l.z>max(l.x,l.y)) u=q.xy; else if(l.x>l.y){ u=q.zy; X=vec3(0.,0.,1.); } else { u=q.xz; Y=vec3(0.,0.,1.); } float e=.006,h=damarH(u),yk=smoothstep(.04,.010,gPx); m.r*=mix(1.,.84+.20*h,yk); vec3 g=(X*(damarH(u+vec2(e,0.))-h)+Y*(damarH(u+vec2(0.,e))-h))*(kb/e)*yk+egN(q*1.5,.1)*.045+egN(q*5.,.1)*.022; g.xz=g.xz*don(BA); m.N=kabar(m.N,g); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){
  if(id==1){ vec2 z=zemin(p.xz); float e=z.y,ke=e+(p.z>-75.?kenar(p.xz):0.),yk=smoothstep(.075,.014,gPx),uzk=smoothstep(120.,420.,-p.z); vec2 u=p.xz;
    if(ke<0.){ float b=f2(u*.085,2,4),in_=n2(u*21.,1); vec2 c=hc(u*21.,3); float ts=smoothstep(.62,.30,c.x)*yk+.45*(1.-yk),x=e+yolG(-p.z); m.r=mix(vec3(.020,.0195,.020),mix(vec3(.045,.043,.041),vec3(.19,.18,.165),in_*in_),ts*.85); m.r*=.72+.75*b; float iz=smoothstep(3.2,.6,abs(abs(x-10.)-3.6)); m.p=mix(.50-.10*b+.05*in_-.08*iz,.70,smoothstep(20.,75.,-p.z+17.)); m.p=mix(m.p,.9,uzk); m.r=mix(m.r,vec3(.150,.146,.140),uzk*.85);
      float as=max(smoothstep(.07,-.05,abs(e+2.35)-.60-.4*uzk),smoothstep(.08,-.06,abs(x)-.62-.4*uzk)*smoothstep(.1,-.1,abs(fract(-p.z/75.+.32)-.5)*75.-15.)); as*=smoothstep(.30,.46,f2(u*vec2(1.6,.9),6,5)+.10-.16*ts*yk+.2*uzk); m.r=mix(m.r,vec3(.60,.585,.55)*(.75+.35*b),as*.92); m.p=mix(m.p,.55,as*(1.-uzk));
      if(yk>0.){ float d=.007,h=asfH(u); m.N=kabar(n,vec3(asfH(u+vec2(d,0.))-h,0.,asfH(u+vec2(0.,d))-h)/d*yk*(1.-.45*as)*.42); }
      if(r1()<.70-.22*iz){ m.N=normalize(n+v*.9); m.p=1.; }   // pütürlü asfaltın bize bakan, güneş görmeyen yüzleri
      if(r1()<smoothstep(-8.,18.,-p.z)){   // yol uzaklaştıkça güneşin asfalttaki altın ışıltısı doğrudan hesaplanır (gürültüsüz)
        vec3 H=normalize(v+GY),R=reflect(-v,normalize(n+v*.12)); float L=length(p-uKG),nh=dot(normalize(mix(m.N,n,.35)),H),a=mix(.17,.42,smoothstep(20.,95.,L)),q=nh*nh*(a*a-1.)+1.,nv=max(dot(n,v),.05); vec3 g=vec3(21.,11.2,4.4)*(a*a/(PI*q*q)*(.04+.96*pow(1.-dot(v,H),5.))*.0235/nv); g/=1.+g.r/2.7; if(golgeli(p)) g*=0.;
        vec2 w=normalize(p.xz-uKG.xz); float gl=pow(max(0.,dot(w,normalize(GY.xz))),36.); g=g*(1.-.55*as)+gok(R,.0)*(.02+.42*pow(1.-nv,5.)); g=mix(g,mix(vec3(.50,.46,.47),vec3(1.75,1.06,.48),gl)*(.8+.4*b)+as*.30,uzk); m.e=g; m.r*=1.-uzk; m.N=normalize(n+v*.9); m.p=1.; } }
    else { float ot=smoothstep(8.,13.,e); vec3 k=taslar(u); float in_=n3(p*24.),ay=p.z>-75.?1.:.3; vec3 tr=mix(vec3(.22,.165,.115),vec3(.31,.24,.165),n3(p*3.)); vec3 st=k.y<.30?vec3(.33,.315,.30):k.y<.55?vec3(.42,.35,.265):k.y<.80?vec3(.20,.185,.175):vec3(.50,.465,.41); st*=.55+.7*k.z; m.r=mix(tr,st,smoothstep(.012,.035,k.x)*ay*(1.-ot*.8))*(.70+.55*in_); m.p=.78;
      vec3 cy=mix(vec3(.43,.295,.115),vec3(.25,.19,.075),smoothstep(.35,.65,f2(u*.022,3,3))); vec2 tw=vec2(.86*u.x-.51*u.y,.51*u.x+.86*u.y)*vec2(.0072,.0165)+.25*n2(u*.012,12); float tl=hf(ivec3(ivec2(floor(tw)),11)); vec2 tk=abs(fract(tw)-.5); vec3 uz_=tl<.30?vec3(.045,.062,.020):tl<.50?vec3(.095,.056,.030):tl<.74?vec3(.27,.18,.058):vec3(.115,.100,.034); uz_*=1.-.45*smoothstep(.44,.49,max(tk.x,tk.y)); cy=mix(cy,uz_,smoothstep(60.,260.,-p.z)); cy*=.50+.95*n2(u*1.3,5)*(.5+n2(u*.11,8)); m.r=mix(m.r,cy,ot*(ay>.9?.7:1.)); m.e=cy*vec3(1.75,1.25,.85)*ot*smoothstep(75.,330.,-p.z);   // sarı anız arkadan ışıkla parlar
      if(yk>0.) m.N=kabar(n,egN(p*21.,.12)*.20*yk); }
    pusla(m,p); }
  else if(id==2){ float k=n3(p*vec3(5.,1.2,5.)); m.r=mix(vec3(.50,.36,.155),vec3(.30,.215,.10),k); m.p=.55; if(!golgeli(p)) m.e=vec3(15.5,8.6,3.7)*.3183*vec3(.44,.34,.17)*(.20+.80*max(0.,dot(-n,GY)))*smoothstep(.0,.8,p.y+.2)*.70; }   // güneş ince sapı içinden aydınlatır
  else if(id==3){ vec3 q=bavulY(p),c=q-vec3(0.,2.2,0.); m.N=n; deri(m,q,n,vec3(.285,.088,.025),vec3(.140,.040,.013),.0045); float rr=kutu2(c.xy,VB.xy,.22),ke=smoothstep(-.60,-.05,rr)*step(.55,abs(n.z)); m.r*=1.-.42*ke*f3(q*2.,3); m.r=mix(m.r,vec3(.36,.165,.072),smoothstep(.60,.72,f3(q*3.6+2.,4))*(.30+.65*ke)*.5); if(abs(q.z)>.9){ float d=rr+.235,a=abs(c.x)/3.2>abs(c.y)/2.2+.12?q.y:q.x,dk=dikis(a,d); m.r=mix(m.r,vec3(.58,.41,.22),dk*.9); m.r*=1.-.5*smoothstep(.055,.03,abs(d))*(1.-dk); m.cila*=1.-dk; } if(abs(q.z-.30)<.03) m.r*=.25; }
  else if(id==4||id==6){ vec3 q=bavulY(p); m.N=n; deri(m,q,n,vec3(.115,.041,.016),vec3(.062,.022,.010),.0035); float ax=abs(abs(q.x)-1.95); if(id==6&&q.z>.9&&q.y<4.3&&ax<.24){ m.r=mix(m.r,vec3(.46,.31,.16),dikis(q.y,ax-.165)*.85); if(q.y<2.6) m.r*=smoothstep(.030,.045,length(vec2(ax,fract(q.y/.26)*.26-.13))); } }
  else if(id==5) pirinc(m,p);
  else if(id==7){ vec3 q=bavulY(p),b; rulo(q,b); if(b.z>-.10&&b.y<-.12){ float f=abs(fract(b.y)-.5); m.r=mix(vec3(.30,.060,.050),vec3(.42,.30,.18),step(.3,f))*(.35+.65*smoothstep(.5,.36,f)); m.p=.9; } else { vec2 u=vec2(q.x/7.+.5,1.-b.x/4.9); m.r=textureLod(dHali,u,lodu(256.)).rgb*1.15; m.r*=.70+.6*n2(vec2(q.x,b.x)*52.,2); m.p=.85; m.N=normalize(n+(vec3(n3(q*48.),n3(q*48.+7.),n3(q*48.+15.))-.5)*.55); } m.kad=.35; m.kadR=m.r*1.7+.012; }
  else if(id==8){ vec3 q=bavulY(p); m.r=mix(vec3(.78,.64,.43),vec3(.52,.38,.22),n3(q*vec3(70.,4.,4.))); m.p=.8; m.kad=.3; m.kadR=vec3(.8,.68,.48); m.N=normalize(n+vec3(n3(q*vec3(80.,6.,6.))-.5,0.,0.)*.8); }
  else if(id==9){ vec3 t=tasY(p); float kr=f3(t*1.4,5),in_=f3(t*8.,4),y=t.y,k=length(vec2(t.x,max(y-5.9,0.)))-1.65,cl=0.; if(t.z>.45&&y>2.8&&y<6.) cl=smoothstep(.010,-.010,textureLod(dYaz,vec2(t.x/3.2+.5,(y-2.8)/3.2),0.).r/320.+.020*(in_-.5));
    float dk=smoothstep(.605,.625,f3(t*3.1+11.,6)+smoothstep(-.20,.0,k)*.11+.13*smoothstep(1.8,.2,y)-.05*step(2.7,y)*step(k,-.25)); vec3 ts=mix(vec3(.40,.355,.30),vec3(.255,.22,.18),in_),by=vec3(.73,.71,.66)*(.80+.34*kr);
    by=mix(by,vec3(.018,.050,.125)*(.75+.6*kr),smoothstep(-.02,.02,y-6.33+.04*(n3(t*3.)-.5))); by=mix(by,vec3(.62,.40,.11),smoothstep(.055,.035,abs(y-6.23+.02*(n3(t*4.)-.5)))); by=mix(by,vec3(.014,.038,.095),cl); dk*=1.-.75*cl;
    m.r=mix(by,ts,dk); m.p=mix(.58,.85,dk); m.r*=mix(1.,.62,smoothstep(.52,.75,f3(vec3(t.x*2.4,t.y*.35,t.z*2.4)+5.,4))*.7*(1.-cl));   // yağmur izi
    float li=smoothstep(.50,.62,f3(t*5.+3.,4)+.16*smoothstep(3.,.6,y)-.10*smoothstep(3.,5.5,y))*step(.50,n3(t*1.1+6.)); m.r=mix(m.r,vec3(.40,.27,.075)*(.6+.8*in_),li*.55*(1.-cl)); m.r=mix(m.r,vec3(.24,.18,.12),smoothstep(1.3,.0,y)*.55); m.N=kabar(n,egN(t*13.,.2)*.08+egN(t*37.,.2)*.035); }
  else { m.r=vec3(.036,.050,.018); m.p=.8; pusla(m,p); } }
` };
});
