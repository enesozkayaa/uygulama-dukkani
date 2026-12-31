'use strict';
// =============================================================
// CAMİ IŞIK KATMANLARI - Namaz Vakti'nin canlı ana ekranı için. Aynı görüntü, her seferinde tek ışıkla çizilir;
// uygulama bunları günün saatine göre toplar (ışık toplanabilir: sonuç gerçek ışık izlemeyle aynıdır).
//   --kat g0 … g5 : beyaz güneş, soldan sağa altı yön   gok : beyaz gök ışığı   lamba : gece ışıkları   maske : R kaplama, G pus
// Ölçü metre. Su (havuz) çizilmez: kıyı çizgisi resmin altından %6,33'te, uygulama yansımayı kendisi yapar.
// =============================================================
(() => {
  const KAM = { yer: [-12, 5.5, 172], aci: 31.8, kay: .72 }, f = (() => { const l = Math.hypot(12, 172); return [12 / l, 0, -172 / l]; })(), KIYI = 126;
  const GY = [[-104, 5], [-64, 23], [-27, 45], [27, 45], [64, 23], [104, 5]];
  // ağaçlar: x, z, boy, yarıçap (0: servi)
  const AG = [[-49, 20, 17, 6.6], [-60, 30, 15, 6.2], [-44, 38, 9, 4], [-57, 4, 19, 7.4], [-72, 18, 18, 7], [-46, -22, 18, 7], [-66, -14, 21, 8], [-84, 30, 17, 7],
    [48, 26, 16, 6.4], [60, 34, 14, 5.8], [45, 40, 8, 3.6], [58, 8, 20, 7.6], [73, 22, 18, 7], [47, -18, 19, 7.2], [68, -10, 21, 8], [86, 32, 17, 7], [-30, -62, 17, 7], [30, -60, 18, 7.5], [0, -70, 17, 7],
    [-39.5, 40, 13.5, 0], [-52.5, 40.5, 16, 0], [-66, 38, 14, 0], [39.8, 41, 14, 0], [53, 42, 17, 0], [67, 39, 14.5, 0], [-78, 41, 17, 0], [80, 41, 16, 0]];
  const FN = [-70, -46, -30, -14, 14, 30, 46, 70];   // bahçe fenerleri (x), z=41,5
  Studyo.sahne('camikat', A => {
    const O = Ortak, kat = String(A.kat || 'g1'), gi = /^g\d$/.test(kat) ? +kat[1] : -1, K = gi >= 0 ? 0 : kat === 'gok' ? 1 : kat === 'lamba' ? 2 : 3, D = Math.PI / 180, [ga, gy] = gi >= 0 ? GY[gi].map(x => x * D) : [0, 1];
    const yon = [Math.sin(ga) * Math.cos(gy), Math.sin(gy), Math.cos(ga) * Math.cos(gy)], proje = (x, y, z, r, g, pay = 1) => ({ tur: 'kure', m: [x, y, z], r, renk: [g * .92, g * .54, g * .215], gor: false, pay });
    const lamba = [proje(-15, 3.2, 53, 1, 105), proje(18, 3.2, 53, 1, 150), proje(-42, 3, 50, 1, 105), proje(42, 3, 50, 1, 130), proje(0, 27, 47, 1.2, 300, 1.6), proje(-49, 1.2, 14, 1, 70), proje(49, 1.2, 14, 1, 70), proje(-21, 24.6, 34, .7, 230), proje(21, 24.6, 34, .7, 330), proje(-36, 24.6, 8, .7, 100, .7), proje(36, 24.6, 8, .7, 100, .7), proje(-10.5, 29.8, 19.5, .4, 330, .8), proje(10.5, 29.8, 19.5, .4, 400, .8),
      ...FN.map(x => ({ tur: 'kure', m: [x, 4.3, 41.5], r: .27, renk: [46, 29, 13], pay: .4 }))];
    return {
      w: 1600, h: 1000, kamera: { yer: KAM.yer, hedef: [KAM.yer[0] + f[0] * 100, KAM.yer[1], KAM.yer[2] + f[2] * 100], aci: KAM.aci, diyafram: 0, odak: 150, kay: [0, KAM.kay] },
      isiklar: K === 0 ? [{ tur: 'gunes', yon, aci: .6, renk: [1, 1, 1], pay: 1 }] : K === 2 ? lamba : [],
      uzak: 420, kes: K === 2 ? 10 : 6, sek: K === 3 ? 1 : 6, adim: 260, adimG: 150, adimK: .92, bitis: .003, silme: K === 3 ? 0 : .55, ham: O.duz(+(A.poz || [3.14, 1, .62, 1][K])), uniform: { uK: K, uGun: yon, uF: f },
      glsl: Cami.GLSL + `
uniform int uK; uniform vec3 uGun,uF; const vec3 KY=vec3(${KAM.yer.map(x => x.toFixed(2))}); const vec4 AG[${AG.length}]=vec4[${AG.length}](${AG.map(a => `vec4(${a.map(x => x.toFixed(2))})`).join(',')}); const float FN[${FN.length}]=float[${FN.length}](${FN.map(x => x.toFixed(1))});
int gS=0;
float ew(vec3 p){ return dot(p-KY,uF); }   // göze derinlik
// uzak tepeler ve şehir: yalnız göze giden ışında
vec3 tepe(vec3 d,out float a,out float pus){ float az=atan(d.x,-d.z)*57.2958,el=asin(clamp(d.y,-1.,1.))*57.2958; a=0.; pus=0.; vec3 s=vec3(0.);
  for(int j=0;j<2;j++){ float jj=float(j),th=(j==0?1.55:.62)+(j==0?1.5:.75)*(gur(vec3(az*.085+3.*jj,3.+jj,1.))-.35)+.38*gur(vec3(az*.36,7.+jj,1.))+.10*gur(vec3(az*2.1,5.+jj,1.));
    float ev=floor(az*(j==0?6.:3.4)),eh=h11(ev+50.*jj); th+=(j==0?.05:.13)*eh*step(.35,h11(ev+9.+jj)); if(el>th) continue; float yo=smoothstep(th,-.6,el); a=1.; pus=j==0?.80:.58;
    float n=gur(vec3(az*2.6,el*5.,jj)),bi=step(.52,h31(vec3(floor(az*(j==0?7.:4.)),floor(el*(j==0?14.:8.)),jj))); vec3 r=mix(vec3(.075,.105,.050),vec3(.23,.215,.185),bi*(.25+.55*n)); vec3 N=normalize(vec3(.8*(gur(vec3(az*.5,2.,jj))-.5),.75,.65));
    s=uK==0?r*max(dot(N,uGun),0.)*.95:uK==1?r*.75:vec3(0.);
    if(uK==2) for(int q=0;q<2;q++){ float k=q==0?8.:15.; vec2 u=vec2(az*k,el*k*1.3),i=floor(u),f=fract(u)-.5; float h=h31(vec3(i,3.+float(q)+jj*7.)); if(h>.90-.14*yo){ float l=length(f-.5*(h33(vec3(i,8.)).xy-.5)); s+=mix(vec3(1.,.52,.18),vec3(1.,.84,.62),h31(vec3(i,5.)))*smoothstep(.28,.10,l)*(.25+3.*pow(h31(vec3(i,9.)),6.)); } } }
  return s; }
vec3 ortam(vec3 d){ if(gS==0){ float a,pu; vec3 c=tepe(d,a,pu); return uK==3?vec3(a,pu*a,0.):c; } if(uK!=1) return vec3(0.); return d.y>0.?vec3(mix(1.12,.86,sqrt(d.y))):vec3(.16); }
float agacD(vec3 p){ if(p.y>24.) return p.y-22.; float d=1e4;
  for(int i=0;i<${AG.length};i++){ vec4 g=AG[i]; vec2 q=p.xz-g.xy; float l=length(q),R=max(g.w,1.9); if(l-R-1.6>d) continue; float e;
    if(g.w<.1){ float t=clamp(p.y/g.z,0.,1.); e=max(l-1.75*pow(max(t,.001),.32)*pow(1.-t,.60),p.y-g.z)*.8; if(e<1.2) e-=(gur(p*vec3(2.3,.8,2.3))-.45)*.50+(gur(p*vec3(6.,3.,6.))-.5)*.30; }
    else { vec3 h=vec3(h11(g.x),h11(g.y+3.),h11(g.z+g.x)),c=vec3(q.x,p.y-g.z+g.w*.86,q.y); e=elips(c,vec3(g.w,g.w*.86,g.w)); vec3 s=vec3((h.xy-.5)*g.w*1.1,0.); e=min(e,min(elips(c-vec3(s.x+g.w*.42,-g.w*.34,s.y),vec3(g.w*.62,g.w*.46,g.w*.62)),elips(c-vec3(-g.w*.45,-g.w*.40,-s.y),vec3(g.w*.60,g.w*.44,g.w*.60))));
      if(e<2.2){ vec3 u=p+h*30.; e-=(fbm(u*.50,3)-.42)*g.w*.62+(gur(u*1.9)-.5)*1.05+(.5-hucre(u*2.6))*.42; } else e-=1.4; e=min(e,kapsK(p,vec3(g.x,0.,g.y),vec3(g.x+(h.x-.5),g.z-g.w*1.1,g.y),.42,.22)); }
    d=min(d,e); } return d*.62; }
vec2 harita(vec3 p){ vec3 g=p-uKG; if(dot(g,g)<1e-3) gS=0; float w=ew(p)-${KIYI}.; vec2 r=vec2(max(p.y,-w-.02),1.);
  r=bi(r,vec2(kutu2(vec2(w-.45,p.y-.22),vec2(.45,.22),.05),2.)); // havuz bordürü
  r=bi(r,vec2(min(kutu(p-vec3(0.,.15,3.),vec3(41.,.15,40.),.03),kutu(p-vec3(0.,.42,3.),vec3(39.6,.15,38.6),.03)),2.));
  // bahçe duvarı ve fenerler
  float bx=abs(p.x)-41.; if(bx>-3.) r=bi(r,vec2(max(kutu2(vec2(p.z-36.5,p.y-.9),vec2(.35,.9),.05),-bx),4.));
  if(p.y<6.&&abs(p.z-41.5)<4.) for(int i=0;i<${FN.length};i++){ vec3 q=p-vec3(FN[i],0.,41.5); float l=length(q.xz); if(l>3.){ r.x=min(r.x,l-2.); continue; } r=bi(r,vec2(min(uz(l-.055,q.y-2.,2.),sil(q-vec3(0.,.25,0.),.17,.25,.04)),5.)); r=bi(r,vec2(length(q-vec3(0.,4.3,0.))-.24,6.)); }
  float b=agacD(p); r=bi(r,vec2(b,3.)); vec2 k=camiH(p-vec3(0.,.55,0.)); return k.x<r.x?vec2(k.x,k.y+40.):r; }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ gS++; if(uK==3){ m.r=vec3(-1.); m.e=vec3(1.,1.-exp(-max(ew(p)-90.,0.)/620.),0.); return; }
  float gc=uK==2?1.:0.; if(gS>3){ m.r=vec3(-1.); m.e=uK==1?vec3(.18):vec3(0.); return; }
  if(id>40) camiM(id-40,p-vec3(0.,.55,0.),n,gc,m);
  else if(id==1){ vec2 u=p.xz/1.1; vec2 i=floor(u),f=min(fract(u),1.-fract(u)); m.r=mix(vec3(.40,.375,.33),vec3(.56,.525,.46),h31(vec3(i,2.)))*mix(.55,1.,smoothstep(.0,.035,min(f.x,f.y)))*(.85+.3*fbm(p*.6,3)); m.p=.42; if((abs(p.x)>43.&&p.z<36.2)||p.z<-42.){ m.r=mix(vec3(.050,.095,.022),vec3(.115,.170,.045),fbm(p*1.3,4)); m.p=.9; } }
  else if(id==2){ m.r=mermerR(p*.8,vec3(.72,.70,.65),vec3(.42,.41,.39)); m.p=.35; m.cila=.2; m.cilaP=.2; }
  else if(id==3){ float f=gur(p*3.1),g=gur(p*.7),h=hucre(p*5.2); m.r=mix(vec3(.030,.058,.016),vec3(.120,.165,.045),clamp(f*g*1.7+.25*(1.-h),0.,1.)); m.p=.62; m.N=normalize(n+(h33(floor(p*7.))-.5)*.9); if(p.y<3.2&&fbm(p,2)>.2){ m.r=mix(m.r,vec3(.16,.115,.075),step(length(fract(p.xz)),0.)); } }
  else if(id==4){ float ch=.42,sr=floor(p.y/ch),x=p.x/.95+h31(vec3(sr,3.,1.)); m.r=mix(vec3(.50,.45,.36),vec3(.66,.60,.50),h31(vec3(floor(x),sr,4.)))*(.8+.4*fbm(p*1.7,3)); m.p=.85; }
  else if(id==5){ m.r=vec3(.03,.035,.03); m.p=.45; }
  else { m.r=vec3(.75,.73,.68); m.p=.2; m.cila=1.; m.e=vec3(1.,.70,.38)*gc*15.; } }
` };
  });
})();
