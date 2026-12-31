'use strict';
// KIBLEGAH KAPAĞI: seccade üstünde antika pirinç kıblenüma; ortasında örtüsüyle Kâbe, altın ok ona dönük
Studyo.sahne('kiblegah', async A => {
  const O = Ortak, TAU = O.TAU;
  // Kadran: iki geçiş (renk ve altın/kazıma maskesi) aynı çizimle
  const kadran = (c, w, mas) => {
    const R = w / 2; c.translate(R, R); c.scale(R, R); c.rotate(-151 / 360 * TAU); const alt = mas ? '#fff' : '#c89a45', mur = mas ? '#000' : '#16221c', yes = mas ? '#000' : '#0a3a2a';
    c.fillStyle = mas ? '#000' : '#d9c598'; c.fillRect(-1, -1, 2, 2);
    if (!mas) { const g = c.createRadialGradient(0, 0, .2, 0, 0, 1); g.addColorStop(0, '#e6d6ac'); g.addColorStop(.75, '#d8c391'); g.addColorStop(1, '#b89a5e'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); }
    // derece halkası
    for (let i = 0; i < 360; i++) { const u = i % 10 === 0 ? .872 : i % 5 === 0 ? .892 : .912; c.save(); c.rotate(i / 360 * TAU); c.fillStyle = mur; const k = i % 10 === 0 ? .0042 : .0021; c.fillRect(-k / 2, -.965, k, .965 - u); c.restore(); }
    c.strokeStyle = mur; O.halka(c, .965, .004); O.halka(c, .912, .0018); c.fillStyle = mur; c.font = '600 .058px Georgia'; for (let i = 0; i < 36; i += 3) O.kavis(c, String(i * 10), .832, i / 36 * TAU, 0, .004);
    // yeşil mine kuşak
    c.strokeStyle = yes; O.halka(c, .70, .17); c.strokeStyle = alt; O.halka(c, .788, .010); O.halka(c, .612, .010); O.halka(c, .770, .003); O.halka(c, .630, .003);
    c.fillStyle = alt; c.font = '700 .098px Georgia'; ['KUZEY', 'DOĞU', 'GÜNEY', 'BATI'].forEach((s, i) => O.kavis(c, s, .698, i * TAU / 4, 0, .022, i === 0 || i === 3));
    for (let i = 0; i < 4; i++) for (const k of [-1, 0, 1]) { c.save(); c.rotate((i + .5) * TAU / 4 + k * .30); c.translate(0, -.70); if (k) { c.rotate(k * Math.PI / 2); O.palmet(c, .075); } else { for (let q = 0; q < 2; q++) { c.fillRect(-.030, -.030, .06, .06); c.rotate(TAU / 8); } c.fillStyle = yes; c.beginPath(); c.arc(0, 0, .016, 0, TAU); c.fill(); c.fillStyle = alt; } c.restore(); }
    // rüzgâr gülü
    if (!mas) { c.strokeStyle = 'rgba(120,86,30,.22)'; for (let i = 0; i < 72; i++) { c.lineWidth = .0014; c.beginPath(); c.ellipse(0, 0, .60, .24, i / 72 * TAU, 0, TAU); c.stroke(); } }
    const isin = (a, r, e, k1, k2) => { c.save(); c.rotate(a); for (const s of [-1, 1]) { c.fillStyle = s < 0 ? k1 : k2; c.beginPath(); c.moveTo(0, -r); c.lineTo(s * e, -e * 1.25); c.lineTo(0, 0); c.fill(); } c.lineWidth = .003; c.strokeStyle = mur; c.beginPath(); c.moveTo(0, -r); c.lineTo(e, -e * 1.25); c.lineTo(0, 0); c.lineTo(-e, -e * 1.25); c.closePath(); c.stroke(); c.restore(); };
    for (let i = 0; i < 8; i++) isin((i + .5) * TAU / 8, .40, .040, alt, mas ? '#000' : '#7a5a20'); for (let i = 0; i < 4; i++) isin((i + .5) * TAU / 4, .50, .070, mas ? '#000' : '#7a1f1a', mas ? '#000' : '#b9493a'); for (let i = 0; i < 4; i++) isin(i * TAU / 4, .595, .090, mas ? '#000' : '#0a3a2a', alt);
  };
  const gul = (c, w) => { const R = w / 2; c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.translate(R, R); c.scale(R, R); c.strokeStyle = c.fillStyle = '#fff'; O.yildiz(c, 16, 6, .74, .030); O.yildiz(c, 8, 3, .285, .022); O.halka(c, .30, .018); for (let i = 0; i < 16; i++) { c.save(); c.rotate((i + .5) * TAU / 16); c.translate(0, -.655); O.palmet(c, .075); c.restore(); } O.halka(c, .765, .016); O.halka(c, .905, .016); O.halka(c, .93, .006); for (let i = 0; i < 48; i++) { c.save(); c.rotate(i / 48 * TAU); c.translate(0, -.835); if (i % 2) c.rotate(Math.PI); O.palmet(c, .062); c.restore(); } c.beginPath(); c.arc(0, 0, .050, 0, TAU); c.fill(); };
  // seccade: zümrüt zemin, altın sırma kenar suyu
  const hali = (c, w) => { c.fillStyle = '#052c1f'; c.fillRect(0, 0, w, w); const s = w / 8; for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) { c.save(); c.translate((x + (y & 1 ? .5 : 0) + .5) * s, (y + .5) * s); c.fillStyle = '#0a4230'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); c.translate(0, -s * .22); O.palmet(c, s * .20); c.restore(); } c.fillStyle = '#b98a38'; for (let i = 0; i < 8; i++) { c.save(); c.rotate((i + .5) * TAU / 8); c.translate(0, -s * .09); c.beginPath(); c.ellipse(0, 0, s * .018, s * .045, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = '#7d1f22'; c.beginPath(); c.arc(0, 0, s * .035, 0, TAU); c.fill(); c.strokeStyle = 'rgba(199,154,68,.75)'; c.lineWidth = s * .012; c.beginPath(); for (let i = 0; i <= 16; i++) { const r = s * (i & 1 ? .40 : .47), p = O.kutup(r, i * TAU / 16); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.restore(); } };
  const [kis, dok] = await Promise.all([Studyo.resim(O.KISVE), Studyo.resim(O.DOKUMA)]);
  return {
    kamera: { yer: [1.18, 2.55, 5.15], hedef: [0.03, .93, -.20], aci: 30.5, diyafram: .062, odak: [0.2, .62, .42] },
    isiklar: [
      { tur: 'gunes', yon: [-.52, .57, .60], aci: .30, renk: [12.4, 7.9, 4.1], pay: 9 },
      { tur: 'levha', m: [4.8, 4.2, 3.2], u: [.9, 0, -1.2], v: [-.5, 1.0, -.4], renk: [1.15, 1.25, 1.5], tek: false, pay: 3 },
      { tur: 'levha', m: [1.2, 5.2, 7.5], u: [2.4, 0, 0], v: [0, 1.1, -1.0], renk: [.95, .72, .46], tek: false, pay: 2 },
      { tur: 'levha', m: [0, 7, -9], u: [5, 0, 0], v: [0, 0, 3], renk: [.55, .34, .17], tek: false, pay: 1.5 },
      { tur: 'levha', m: [-1.5, 6.4, -3.4], u: [2.2, 0, 0], v: [0, .5, 1.2], renk: [.9, .62, .36], tek: false, pay: 3 },
      ...[[-4.4, 2.0, -7.0, .075], [-3.2, 1.25, -8, .08], [-5.6, 1.35, -7.5, .07], [2.0, 2.05, -7.2, .08], [3.1, 1.35, -6.4, .07], [1.5, 1.45, -9, .09], [4.3, 2.0, -8.2, .09], [-6.9, 2.1, -8.4, .09], [-2.3, 2.15, -9.5, .08], [-4.4, .75, -9.0, .07], [2.9, .8, -9.4, .08], [5.2, 1.2, -9.4, .08]].map(([x, y, z, r]) => ({ tur: 'kure', m: [x, y, z], r, renk: [r * 210, r * 92, r * 24], pay: .16 }))
    ],
    uzak: 60, kes: 9, sek: 7, adim: 260, adimG: 150, adimK: .85, bitis: .0005,
    film: { poz: .34, kontrast: 1.26, doygun: 1.16, parlama: .10, vinyet: .42, isik: [1.02, 1, .965], golge: [.97, 1, 1.03] },
    dokular: ({ tuval }) => ({ dKis: { resim: kis, srgb: false }, dDok: { resim: dok, srgb: false, tekrar: true }, dKad: { resim: tuval(4096, 4096, (c, w) => kadran(c, w, false)) }, dKadM: { resim: tuval(4096, 4096, (c, w) => kadran(c, w, true)), srgb: false }, dGul: { sdf: tuval(2048, 2048, gul) }, dHal: { resim: tuval(2048, 2048, hali), tekrar: true } }),
    glsl: O.KABE_GLSL + `
uniform sampler2D dKad,dKadM,dGul,dHal;
const float KM=.0665; // Kâbe: 1 m = .0665 birim (yükseklik ~.87)
const vec3 KY=vec3(0.,.262,0.); const float KA=.95;
vec3 kabeY(vec3 p){ p-=KY; p.xz=don(KA)*p.xz; return p/KM; }
vec3 kapakY(vec3 p){ p-=vec3(0.,.27,-1.20); p.yz=don(-.27)*p.yz; return p-vec3(0.,1.17,0.); }
vec3 ortam(vec3 d){ float u=smoothstep(-.2,1.,d.y); vec3 c=mix(vec3(.030,.020,.014),vec3(.10,.075,.055),u); c+=vec3(.75,.47,.24)*smoothstep(.86,.99,dot(d,normalize(vec3(-.9,.35,.45))))*.9; c+=vec3(.16,.20,.30)*smoothstep(.6,1.,dot(d,normalize(vec3(.8,.5,.5)))); return c; }
float ok2(vec2 p){ p.x=abs(p.x); float g=max(p.x-.046-.016*smoothstep(-.1,.2,p.y),abs(p.y-.02)-.155); g=max(g,p.y-.175+p.x*.6); vec2 a=p-vec2(0.,-.275); float b=max(dot(a,normalize(vec2(1.,-.80))),p.y+.035+p.x*.22); return min(g,b); }
vec2 harita(vec3 p){
  float hal=p.y+.004*sin(p.x*3.1+1.)*sin(p.z*2.7); if(p.y<.02) hal-=.0025*gur(p*vec3(95.,1.,95.)); vec2 r=vec2(hal,1.);
  // kafes: güneşle sahne arasında (yalnız gölgesi görünür)
  if(gCamsiz){ vec3 S=normalize(vec3(-.52,.57,.60)); vec3 U=normalize(cross(vec3(0.,1.,0.),S)),V=cross(S,U); float h=dot(p,S)-6.; if(h>-1.5){ vec2 k=vec2(dot(p,U),dot(p,V))-vec2(.18,.35); float per=.66; vec2 q=abs(mod(k+per*.5,per)-per*.5); float yil=min(max(q.x,q.y),(q.x+q.y)*.7071)-per*.392; vec2 w=abs(mod(k,per)-per*.5); float ar=max(w.x+w.y*.0,w.y)-per*.10; float bos=max(min(yil,ar),length(k*vec2(1.,.86)-vec2(.1,.1))-2.35); r=bi(r,vec2(max(-bos,-h-.03),9.)); } else r.x=min(r.x,abs(h)-1.2); }
  // gövde
  float l=length(p.xz); vec2 g=vec2(l,p.y);
  if(l<1.6&&p.y<3.){
    float gv=kutu2(g-vec2(0.,.125),vec2(1.20,.115),.035); gv=max(gv,-kutu2(g-vec2(0.,.34),vec2(1.125,.115),.01)); float a=atan(p.z,p.x); gv=min(gv,length(g-vec2(1.185,.245))-.036-.0035*sin(a*170.)); gv=min(gv,length(g-vec2(1.235,.045))-.040); gv=max(gv,-(length(g-vec2(1.212,.145))-.020)); r=bi(r,vec2(gv,2.));
    r=bi(r,vec2(kutu2(g-vec2(0.,.205),vec2(1.13,.022),.004),3.));   // kadran
    // altın ok: bize bakan yandan Kâbe'ye
    vec3 q=p-vec3(0.,.285,0.); q.xz=don(-.235)*q.xz; float hq=length(vec2(length(q.xz)-.665,q.y+.012))-.014; q.z-=.955; float o=ok2(q.xz); r=bi(r,vec2(max(o,(abs(q.y)-min(.046,-o*.62+.004))*.82)-.003,4.)); r=bi(r,vec2(hq,4.));
    // Kâbe'nin oturduğu mermer kaide
    r=bi(r,vec2(sil(p-vec3(0.,.244,0.),.60,.018,.006),6.)); vec3 kp=kabeY(p); if(length(kp-vec3(0.,6.5,0.))<13.) r=bi(r,vec2(kabeD(kp)*KM*.9,5.)); else r=bi(r,vec2((length(kp-vec3(0.,6.5,0.))-11.)*KM,5.));
  } else r=bi(r,vec2(l-1.35,2.));
  // kapak ve menteşe
  vec3 q=kapakY(p); float lk=length(q.xy); if(abs(q.z)<.5&&lk<1.6){ float d=uz(lk-1.165,q.z+.012,.016)-.004; d=min(d,length(vec2(lk-1.165,q.z))-.040-.0035*sin(atan(q.y,q.x)*170.)); d=min(d,length(vec2(lk-1.03,q.z-.006))-.012); r=bi(r,vec2(d,7.)); } else r=bi(r,vec2(max(abs(q.z)-.1,lk-1.25)*.9+.02,7.));
  vec3 m=p-vec3(0.,.265,-1.235); r=bi(r,vec2(max(length(m.yz)-.050+.008*step(.5,fract(m.x*4.2+.25)),abs(m.x)-.30),8.));
  // kehribar tesbih
  vec3 t=p-vec3(1.98,.078,1.28); float tl=length(t.xz); vec2 ta=tekA(don(.09)*t.xz,33.); vec3 tb=vec3(ta.x-.84,t.y,ta.y); float te=elips(tb,vec3(.076,.078,.071)); r=bi(r,vec2(te,10.)); r=bi(r,vec2(length(vec2(tl-.84,t.y))-.012,11.));
  return r; }
float kadH(vec2 u){ return textureLod(dKadM,u,0.).r; }
float gulH(vec2 u){ float d=textureLod(dGul,u,0.).r; return smoothstep(2.6,-2.6,d); }
void pirinc(inout Mal m,vec3 p,float kir){ float l=fbm(p*3.1,4),z=fbm(p*17.,3); mPirinc(m,.17+.16*l+.05*z); m.r=mix(vec3(.90,.62,.28),vec3(.62,.40,.17),smoothstep(.45,.75,l)*.6); m.r=mix(m.r,vec3(.10,.065,.035),kir); m.p=mix(m.p,.6,kir); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){
  if(id==1){ vec2 u=p.xz*.235+vec2(.11,.37); float l=lodu(2048.*.235); m.r=textureLod(dHal,u,l).rgb; float f=gur(vec3(p.x*95.,3.,p.z*95.)); float il=gur(vec3(p.x*260.,1.,p.z*210.)); m.r*=.55+.75*f*il*1.6; float al=smoothstep(.10,.30,m.r.r-m.r.g*.55-.03); m.p=mix(.85,.42,al); m.m=al*.75; m.kad=.42; m.kadR=m.r*1.9+vec3(.004,.010,.007); vec3 g=EGIM(gur,p*95.,.35); m.N=normalize(n+vec3(-g.x,0.,-g.z)*.55); }
  else if(id==2||id==7||id==8||id==4||id==11){
    if(id==4){ mAltin(m,.30+.08*fbm(p*9.,3)); m.r=vec3(1.,.73,.31); return; } if(id==11){ m.r=vec3(.55,.40,.20); m.p=.8; return; }
    float kir=0.; if(id==7){ vec3 q=kapakY(p); if(q.z>-.004&&length(q.xy)<1.02){ vec2 u=q.xy/1.03*.5+.5; float e=1.2/2048.,h=gulH(u); vec2 g=vec2(gulH(u+vec2(e,0.))-gulH(u-vec2(e,0.)),gulH(u+vec2(0.,e))-gulH(u-vec2(0.,e))); kir=(1.-h)*.93; vec3 X=vec3(1.,0.,0.),Y=vec3(0.,1.,0.); Y.yz=Y.yz*don(-.27); pirinc(m,p*1.1,kir*(.72+.4*fbm(p*5.,3))); m.N=normalize(n-(X*g.x+Y*g.y)*.85); m.p+=.05; return; } }
    if(id==2){ float a=atan(p.z,p.x); kir=smoothstep(.012,-.004,abs(length(p.xz)-1.212)-.012)*step(abs(p.y-.145),.03)*.8; } pirinc(m,p,kir); vec3 g=vec3(gur(p*vec3(9.,160.,9.)),0.,gur(p*vec3(9.,160.,9.)+7.))-.5; m.N=normalize(n+g*.035); }
  else if(id==3){ vec2 u=vec2(p.x,-p.z)/1.125*.5+.5; float l=lodu(4096./2.25); m.r=textureLod(dKad,u,l).rgb; float g=textureLod(dKadM,u,l).r; float e=1./4096.; vec2 gr=vec2(textureLod(dKadM,u+vec2(e,0.),l).r-textureLod(dKadM,u-vec2(e,0.),l).r,textureLod(dKadM,u+vec2(0.,e),l).r-textureLod(dKadM,u-vec2(0.,e),l).r); float es=fbm(p*vec3(2.3,1.,2.3)+3.,4); m.r*=mix(1.05,.72,smoothstep(.5,.75,es)); m.r=mix(m.r,vec3(1.,.72,.30),g); m.m=g; m.p=mix(.36,.24,g); m.cila=.55*(1.-g); m.cilaP=.10; m.N=normalize(n-vec3(gr.x,0.,-gr.y)*.5); }
  else if(id==5){ vec3 kp=kabeY(p),kn=n; kn.xz=don(KA)*kn.xz; vec3 ek; kabeM(kp,kn,KM,m,ek); ek.xz=ek.xz*don(KA); m.N=normalize(n+ek*.8); }
  else if(id==6){ m.r=mermerR(p*3.,vec3(.80,.77,.71),vec3(.42,.38,.33)); m.p=.16; m.cila=.5; m.cilaP=.05; }
  else if(id==10){ m.r=vec3(1.); m.p=.02; m.sss=.026; m.cam=.90; m.n=1.54; m.sog=vec3(.9,7.5,30.)*(.6+.8*fbm(p*11.,3)); m.cila=1.; m.cilaP=.05; vec3 t=p-vec3(1.98,.078,1.28); float k=tekAi(don(.09)*t.xz,33.); float b=fbm(p*14.+k*3.,3); m.sssR=mix(vec3(.96,.55,.08),vec3(.93,.36,.04),clamp(h11(k)*.7+b*.6-.2,0.,1.)); }
  else { m.r=vec3(.1); m.p=.8; } }
` };
});
