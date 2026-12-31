'use strict';
// =============================================================
// CAMİ - klasik Osmanlı selâtin camii (Sinan üslubu). Kapaktan bağımsız, her sahnede kullanılır.
// Ölçü METRE. Köken: ana kubbenin altı, zemin y=0. y yukarı, ön yüz (son cemaat yeri, avlu tarafı) +z.
// Ana kubbe çapı 28, tepesi 43, alem ucu 47,5; minareler 64 (alemle 66,4); beden 55x55, revakla z=+37'ye uzanır.
//
//   vec2  camiH(vec3 p)   uzaklık (m) + malzeme no        float camiD(vec3 p)  yalnız uzaklık
//   int   camiId(vec3 p)  malzeme no (CAMI_…)
//   void  camiM(int id, vec3 p, vec3 n, float gece, inout Mal m)   malzemeyi doldurur; m.N kabartılı normal
//         gece: 0 gündüz; 1 akşam (pencereler, şerefe kandilleri, minare ve revak ışığı yanar), arası olur
// Kullanım: glsl: Cami.GLSL + `… vec2 c=camiH(yerel(p)); c.x*=olcek; c.y+=40.; …  camiM(id-40, yerel(p), yerelN, gece, m)`
// Zemin çizmez. Kaba sınır: yatayda R=52, y 0…67 (dışında tek kutu hesabı).
// =============================================================
const Cami = {
  TAS: 1, KURSUN: 2, CAM: 3, KANDIL: 4, ALEM: 5, MERMER: 6, KAPI: 7, R: 52, BOY: 67,
  GLSL: `
const int CAMI_TAS=1,CAMI_KURSUN=2,CAMI_CAM=3,CAMI_KANDIL=4,CAMI_ALEM=5,CAMI_MERMER=6,CAMI_KAPI=7;
// sivri kemerli açıklık (<0 içi): p üzengi ortasına göre, a yarı en, h üzengi altında kalan boy, e sivrilik
float cmKem(vec2 p,float a,float h,float e){ p.x=abs(p.x); return max(p.y>0.?length(vec2(p.x+e,p.y))-a-e:p.x-a,-p.y-h); }
float cmSil(float l,float y,float r,float y0,float y1){ vec2 d=vec2(l-r,max(y0-y,y-y1)); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float cmDil(float b,float n){ float s=TAU/n; return abs(mod(b+s*.5,s)-s*.5); }
// alem: küp, bilezik, armut, hilâl. s=1: 3,9 m
float cmAlem(vec3 p,float s){ p/=s; float l=length(p.xz),y=p.y,d=max(l-mix(.34,.11,clamp(y/.55,0.,1.)),abs(y-.2)-.45)*.9;
  d=smin3(d,length(vec2(l,y-.80))-.40,(length(vec2(l,(y-1.31)*1.9))-.25)*.55); d=smin3(d,length(vec2(l,y-1.70))-.26,(length(vec2(l,(y-2.05)*1.9))-.17)*.55); d=min(d,min(length(vec2(l,y-2.31))-.15,uz(l-.055,y-1.4,1.3)));
  vec2 c=vec2(p.x,y-3.26); return min(d,uz(max(length(c)-.62,.53-length(c-vec2(0.,.155))),p.z,.05)-.018)*s; }
// pencereli yuvarlak kasnak. l: eksene uzaklık, b: açı, n: pencere sayısı, R: yarıçap, y0-y1: alt-üst, ys: üzengi, a: yarı en, h: boy, pay: payanda çıkması
vec2 cmKasnak(float l,float b,float y,float n,float R,float y0,float y1,float ys,float a,float h,float pay){
  float u=l*cmDil(b,n),w=l*PI/n-u,o=cmKem(vec2(u,y-ys),a,h,a*.34),k=cmSil(l,y,R,y0,y1); k=max(k,-max(o-.19,R-.17-l)); k=max(k,-max(o,R-.68-l)); vec2 r=vec2(k,o<-.012&&l<R-.63?3.:1.);
  if(pay>0.){ float t=max(w-.17-.32*pay,max(l-R-pay,(y-y1+1.15)*.78+(l-R)*.62)); r=bi(r,vec2(max(t,y0+.8-y),1.)); }
  return bi(r,vec2(min(kutu2(vec2(l-R,y-y1),vec2(.56,.19),.06),kutu2(vec2(l-R,y-y1+.40),vec2(.30,.17),.05)),1.)); }
// kubbe kabuğu: merkez yüksekliği c, yarıçap R, y0'dan yukarısı; dibinde R1 yarıçaplı kurşun saçak
float cmKabuk(float l,float y,float c,float R,float y0,float R1){ return min(max(length(vec2(l,y-c))-R,y0-y),max((l-R1)*.42+(y-y0-.12)*.907,y0-y)); }

vec2 cmMinare(vec2 m,float y){
  float l=length(m),an=atan(m.y,m.x),k=y<34.?0.:y<43.5?1.:2.,yk=k<.5?28.9:k<1.5?38.9:47.9,R0=1.70-.14*k,R=y<yk?R0:R0-.14,s=y-yk,bb=cmDil(an,16.),d;
  // on altı köşeli gövde, köşelerde ince çubuk; bilezikler
  float g=l*cos(bb)-R; vec2 kv=l*vec2(cos(.19635-bb),sin(.19635-bb)); g=min(g,length(kv-vec2(R*1.0196,0.))-.085); g=max(g,max(17.-y,y-54.));
  g=min(g,min(length(vec2(l-R-.02,y-18.15))-.17,min(length(vec2(l-R0-.02,s+2.78))-.13,length(vec2(l-R-.02,y-53.2))-.12))); vec2 r=vec2(g,1.);
  if(y<19.5){ // kürsü ve üçgenli pabuç
    vec2 c=abs(m); float q=max(c.x,c.y),o=(c.x+c.y)*.70711,t=clamp((y-12.7)/5.3,0.,1.),n=c.x>c.y?m.y:m.x; d=max(max(q-mix(2.3,1.72,t),o-mix(3.09,1.79,t))*.98,y-18.1);
    if(y<12.6){ float e=cmKem(vec2(n,y-9.3),1.15,6.9,.4); d=max(d,-max(e-.20,2.21-q)); d=max(d,-max(e,2.07-q)); }
    d=min(d,max(kutu2(vec2(q-2.3,y-12.75),vec2(.24,.17),.04),o-3.23)); d=min(d,max(q-2.54,y-1.3)); r=bi(r,vec2(d,1.)); }
  if(s>-3.4&&s<2.1){ // şerefe: dört sıra mukarnas, döşeme, şebekeli korkuluk, kandiller
    d=1e4; float z=(s+2.6)/.65; for(int j=0;j<2;j++){ float i=clamp(floor(z)+float(j),0.,3.),f=clamp(z-i,0.,1.),c=abs(fract(an/TAU*20.+.5*mod(i,2.))-.5)*2.,rr=R0+.03+.315*i+.315*mix(1.-sqrt(max(0.,1.-f*f)),1.,c*c*c); d=min(d,max(l-rr,max(i-z,z-i-1.)*.65)); }
    r=bi(r,vec2(d*.72,1.)); float rk=R0+1.28; r=bi(r,vec2(kutu2(vec2(l,s-.11),vec2(R0+1.41,.13),.04),1.));
    vec2 c=vec2((fract(an/TAU*32.)-.5)*rk*TAU/32.,s-.70); d=kutu2(vec2(l-rk,s-.72),vec2(.075,.52),.02); d=max(d,.175-(abs(c.x)+abs(c.y))*.70711); d=min(d,kutu2(vec2(l-rk,s-1.25),vec2(.125,.065),.025)); r=bi(r,vec2(d,1.));
    vec2 t=tekA(m,20.); r=bi(r,vec2(length(vec3(t.x-rk-.19,s-1.12,t.y))-.085,4.)); }
  if(y>50.){ r=bi(r,vec2(max(dot(vec2(l-1.62,y-53.95),vec2(.98750,.15761)),53.95-y),2.)); r=bi(r,vec2(kutu2(vec2(l-1.40,y-53.9),vec2(.28,.10),.03),1.)); if(y>60.) r=bi(r,vec2(cmAlem(vec3(m.x,y-63.45,m.y),.70),5.)); }
  return r; }

// ana kubbe: 32 pencereli kasnak
vec2 cmUst(vec3 p,float l){ float y=p.y; vec2 r=vec2(cmKabuk(l,y,28.9,14.1,32.74,14.9),2.); r=bi(r,cmKasnak(l,atan(p.z,p.x),y,32.,14.35,26.2,32.6,30.25,.66,2.15,.62));
  if(y>41.&&l-.9<r.x) r=bi(r,vec2(cmAlem(p-vec3(0.,42.85,0.),1.2),5.)); return r; }

// beden, orta kare, ağırlık kuleleri, yarım kubbeler, eksedralar, köşe kubbeleri. q: sekizde bire katlanmış nokta (q.z>=q.x>=0)
vec2 cmGovde(vec3 q,bool sw){ float y=q.y,k,o; vec2 f,r=vec2(1e4,1.); vec3 v;
  float b=length(max(vec2(q.z-29.4,y-16.5),0.));
  if(b>.8) r.x=b; else { // beden duvarı: 7,3 m'lik bölümler, üç sıra pencere, payandalar
    float u=q.x,c=abs(mod(u,7.3)-3.65)-1.75; k=max(q.z-27.5,y-14.15);
    float g=max(abs(c)-.74,abs(y-2.75)-1.3),g2=cmKem(vec2(c,y-4.62),1.02,.32,.32),g3=y<10.15?cmKem(vec2(c,y-8.3),.74,1.75,.25):cmKem(vec2(c,y-12.05),.60,1.3,.2);
    k=max(k,-max(min(g-.17,g2),27.32-q.z)); k=max(k,-max(g,26.85-q.z)); k=max(k,-max(g3-.19,27.33-q.z)); k=max(k,-max(g3,26.9-q.z)); r=vec2(k,min(g,g3)<-.012&&q.z<26.95?3.:1.);
    float i=clamp(floor(u/7.3+.5),1.,3.),w=abs(u-7.3*i),B=i==2.?1.:0.; k=max(w-mix(.70,1.3,B),max(q.z-mix(28.3,29.,B),(y-mix(12.4,15.7,B))*.8+(q.z-27.5)*.6)); k=min(k,max(w-mix(.87,1.5,B),max(q.z-mix(28.6,29.3,B),(y-mix(4.7,7.,B))*.8+(q.z-27.5)*.6)));
    k=min(k,min(kutu2(vec2(q.z-27.55,y-14.),vec2(.52,.2),.06),kutu2(vec2(q.z-27.5,y-13.57),vec2(.27,.17),.05))); k=min(k,kutu2(vec2(q.z-27.4,y-.45),vec2(.42,.5),.05)); r=bi(r,vec2(k,1.)); }
  b=length(max(vec2(q.z-17.7,y-34.9),0.));
  if(b<r.x){ if(b>.8) r=vec2(b,1.); else { // orta kare, büyük kemer, ağırlık kulesi
    k=max(q.z-14.6,y-27.1); k=min(k,kutu2(vec2(q.z-14.55,y-27.),vec2(.5,.22),.06)); k=min(k,max(abs(length(vec2(q.x,y-13.9))-13.72)-.5,q.z-15.1)); vec2 t=q.xz-14.25; f=tekA(t,8.);
    o=cmKem(vec2(f.y,y-28.),.44,3.1,.16); float d=max(max(f.x-2.45,y-30.3),-max(o,2.18-f.x)); d=min(d,min(kutu2(vec2(f.x-2.42,y-30.3),vec2(.40,.17),.05),kutu2(vec2(f.x-2.42,y-24.3),vec2(.27,.14),.04))); d=min(d,max(f.x-2.98,(y-21.9)*.8+(f.x-2.45)*.6)); r=bi(r,vec2(min(k,d),1.));
    float la=length(t); r=bi(r,vec2(max(length(vec2(la,(y-30.35)*.92))-2.38-.10*abs(cos(atan(t.y,t.x)*6.)),30.45-y)*.86,2.)); v=vec3(t.x,y-32.85,t.y); if(y>32.&&la-.4<r.x) r=bi(r,vec2(cmAlem(sw?v.zyx:v,.44),5.)); } }
  vec2 h=vec2(q.x,q.z-14.6); float l=length(h); b=cmSil(l,y,13.3,10.,27.4);
  if(b<r.x){ if(b>.8) r=vec2(b,1.); else { r=bi(r,vec2(cmKabuk(l,y,13.9,13.2,19.84,13.05),2.)); r=bi(r,cmKasnak(l,atan(h.x,h.y),y,26.,12.55,13.,19.7,17.9,.62,1.9,.4)); } }
  h=vec2(q.x-9.7,q.z-22.); l=length(h); b=cmSil(l,y,5.8,12.,21.2);
  if(b<r.x){ if(b>.8) r=vec2(b,1.); else { r=bi(r,vec2(cmKabuk(l,y,13.7,5.5,16.74,5.5),2.)); r=bi(r,cmKasnak(l,atan(h.x,h.y),y,14.,5.1,13.,16.6,15.75,.42,.95,0.)); v=vec3(h.x,y-19.1,h.y); if(y>18.5&&l-.4<r.x) r=bi(r,vec2(cmAlem(sw?v.zyx:v,.40),5.)); } }
  h=q.xz-20.6; l=length(h); b=cmSil(l,y,6.2,12.,23.7);
  if(b<r.x){ if(b>.8) r=vec2(b,1.); else { f=tekA(h,8.); o=cmKem(vec2(f.y,y-16.2),.55,1.25,.18); k=max(f.x-5.25,y-17.5); k=max(k,-max(o-.17,5.1-f.x)); k=max(k,-max(o,4.68-f.x)); r=bi(r,vec2(k,o<-.012&&f.x<4.73?3.:1.));
    r=bi(r,vec2(min(kutu2(vec2(f.x-5.25,y-17.5),vec2(.44,.17),.05),kutu2(vec2(f.x-5.25,y-17.14),vec2(.23,.14),.04)),1.)); r=bi(r,vec2(cmKabuk(l,y,16.7,4.95,17.62,5.35),2.)); v=vec3(h.x,y-21.55,h.y); if(y>20.5&&l-.45<r.x) r=bi(r,vec2(cmAlem(sw?v.zyx:v,.50),5.)); } }
  return r; }

// son cemaat yeri: yedi kubbeli revak, ortası yüksek; mermer sütunlar, taçkapı
vec2 cmRevak(vec3 p,float ax){ float y=p.y,z=p.z,i=clamp(floor(ax/7.3+.5),0.,3.),c=ax-7.3*i,v=abs(c),up=i<.5?1.2:0.,o=cmKem(vec2(v,y-5.1-up),3.06,9.,.95),d;
  float w=max(abs(z-35.55)-.42,max(y-10.2,max(5.-y,ax-26.))); w=min(w,max(ax-4.05,max(abs(z-35.55)-.55,max(y-11.45,5.-y)))); w=max(w,-max(o-.30,35.84-z)); w=max(w,-max(o,34.9-z));
  d=max(abs(ax-25.6)-.42,max(max(y-10.2,5.-y),max(27.3-z,z-36.))); w=min(w,max(d,-cmKem(vec2(z-31.4,y-5.1),3.15,9.,.95)));
  w=min(w,max(max(ax-26.,3.75-ax),max(abs(y-9.7)-.5,max(27.3-z,z-35.9)))); w=min(w,max(ax-4.05,max(abs(y-10.95)-.5,max(27.3-z,z-35.9)))); w=min(w,max(abs(ax-3.9)-.15,max(abs(y-10.2)-1.,max(27.3-z,z-35.9))));
  w=min(w,max(kutu2(vec2(max(ax-26.,z-35.97),y-10.22),vec2(.34,.19),.05),max(27.3-z,3.9-ax))); w=min(w,max(kutu2(vec2(max(ax-4.05,z-36.1),y-11.5),vec2(.32,.19),.05),27.3-z));
  vec2 r=vec2(w,1.); vec3 k=vec3(c,y-9.95-up*1.06,z-31.5); float lk=length(k.xz);
  r=bi(r,vec2(cmKabuk(lk,k.y,0.,3.32,1.05,3.45),2.)); r=bi(r,vec2(min(cmSil(lk,k.y,3.2,-.2,.95),kutu2(vec2(lk-3.2,k.y-.92),vec2(.24,.11),.03)),1.)); if(y>12.5&&lk-.3<r.x) r=bi(r,vec2(cmAlem(k-vec3(0.,3.28,0.),.30),5.));
  // sütun: kaide, gövde, baklavalı başlık
  vec2 s=vec2(3.65-v,z-35.55); float ls=length(s),t=clamp((y-4.05)/.95,0.,1.); d=max(ls-.41+.012*y,abs(y-2.4)-1.9); d=min(d,min(kutu2(vec2(ls,y-.80),vec2(.50,.10),.06),kutu(vec3(s.x,y-.58,s.y),vec3(.58,.14,.58),.03))); d=min(d,length(vec2(ls-.36,y-4.06))-.07);
  d=min(d,max(mix(ls,max(abs(s.x),abs(s.y))+.05*abs(fract(y*3.4)-.5)*(1.-t),t)-mix(.39,.66,t*t),abs(y-4.53)-.48)*.8); d=max(d,ax-26.4); r=bi(r,vec2(d,6.));
  // zemin seti ve basamaklar
  d=max(max(ax-26.9,z-37.),y-.46); d=min(d,max(max(ax-27.3,z-37.45),y-.23)); r=bi(r,vec2(d,6.));
  // taçkapı: derin niş, mukarnaslı kavsara, ahşap kanatlar
  if(ax<5.&&z<31.){ d=max(max(ax-2.95,z-29.),y-9.35); d=min(d,max(kutu2(vec2(max(ax-2.95,z-29.),y-9.3),vec2(.22,.18),.05),27.3-z)); float n=cmKem(vec2(ax,y-5.3),1.75,6.,.6); d=max(d,-max(max(ax-2.35,abs(y-4.6)-4.2),28.88-z)); d=max(d,-max(n,27.62-z));
    float q=clamp((y-5.0)/2.5,0.,.999)*5.,j=floor(q); d=min(d,max(n,z-27.62-.26*j-.10*abs(fract(ax*1.7+.5*mod(j,2.))-.5)-(y<5.?-9.:0.))*.8); r=bi(r,vec2(d,1.)); float kp=max(max(ax-1.12,y-4.05),abs(z-27.62)-.10+.03*step(ax,.03)); r=bi(r,vec2(kp,7.)); }
  return r; }

vec2 camiH(vec3 p){ float y=p.y,b=kutu(p-vec3(0.,33.,2.),vec3(34.6,34.2,36.2),0.); if(b>7.) return vec2(b,1.);
  vec3 a=vec3(abs(p.x),y,abs(p.z)); bool sw=a.x>a.z; vec3 q=sw?a.zyx:a; float l=length(p.xz); vec2 m=a.xz-30.7,r;
  b=cmSil(length(m),y,3.95,-2.,66.8); r=b>.8?vec2(b,1.):cmMinare(m,y);
  b=cmSil(l,y,15.6,26.,47.9); if(b<r.x) r=b>.8?vec2(b,1.):bi(r,cmUst(p,l));
  b=length(max(vec2(q.z-29.4,y-35.),0.)); if(b<r.x) r=b>.8?vec2(b,1.):bi(r,cmGovde(q,sw));
  b=kutu(p-vec3(0.,7.4,32.2),vec3(27.5,7.7,5.7),0.); if(b<r.x) r=b>.8?vec2(b,1.):bi(r,cmRevak(p,a.x));
  return r; }
float camiD(vec3 p){ return camiH(p).x; }
int camiId(vec3 p){ return int(camiH(p).y+.5); }

// kurşun levhaların ek yerleri: k kubbe merkezine göre nokta, n0 dipteki dilim sayısı. N'yi kabartır; dönüş: ek yerine yakınlık
float cmEk(vec3 k,float n0,float s,inout vec3 N,out float sut){ float ro=length(k.xz),an=atan(k.z,k.x),n=n0/exp2(ceil(max(0.,log2(.52*n0/(TAU*max(ro,.02)))))),x=an/TAU*n; sut=floor(x); float fx=fract(x)-.5,d=(.5-abs(fx))*TAU*ro/n;
  vec3 T=vec3(-sin(an),0.,cos(an)),S=normalize(cross(T,N)+1e-5); float g=exp(-d*d/.0016)*min(1.,d/.04)*1.5; N=normalize(N-T*(fx>0.?g:-g)); float fs=fract(s/2.3+.5*mod(sut,2.))-.5,e=(.5-abs(fs))*2.3; g=exp(-e*e/.0010)*min(1.,e/.03)*.9; N=normalize(N-S*(fs>0.?g:-g)); return max(exp(-d*d/.002),.7*exp(-e*e/.0012)); }

void camiM(int id,vec3 p,vec3 n,float gece,inout Mal m){
  vec3 a=vec3(abs(p.x),p.y,abs(p.z)),sg=vec3(p.x<0.?-1.:1.,1.,p.z<0.?-1.:1.),N=n*sg; bool sw=a.x>a.z; vec3 q=a; if(sw){ q=q.zyx; N=N.zyx; }
  float y=p.y,l=length(q.xz); vec2 mi=q.xz-30.7,h=vec2(q.x,q.z-14.6); float lh=length(h); bool mn=length(mi)<4.3,rv=p.z>27.31&&y<14.8&&a.x<27.6; vec3 sic=vec3(1.,.53,.16);
  // duvar boyunca yatay ölçü (yuvarlak yüzeylerde yay boyu)
  float u=mn?atan(mi.y,mi.x)*1.65:y>25.5&&y<33.2&&l>13.2&&l<16.?atan(q.z,q.x)*14.35:y>14.2&&y<20.2&&abs(lh-12.6)<1.1?atan(h.x,h.y)*12.55:abs(N.x)>abs(N.z)?q.z:q.x;
  if(id==CAMI_KURSUN||(id==CAMI_TAS&&N.y>.55&&y>4.)){ // kurşun kaplama; taş çıkıntıların üstü de kurşunla örtülür
    vec3 c=vec3(0.); float n0=0.; if(id==CAMI_KURSUN){ if(mn){ c=vec3(30.7,54.,30.7); n0=16.; } else if(y>32.6&&l<15.2){ c=vec3(0.,28.9,0.); n0=72.; } else if(y>30.&&length(q.xz-14.25)<3.3){ c=vec3(14.25,30.35,14.25); n0=12.; } else if(rv){ float i=clamp(floor(a.x/7.3+.5),0.,3.); c=vec3(7.3*i,i<.5?11.22:9.95,31.5); n0=20.; }
      else if(y>19.6&&lh<13.4){ c=vec3(0.,13.9,14.6); n0=64.; } else if(y>16.5&&length(q.xz-vec2(9.7,22.))<5.8){ c=vec3(9.7,13.7,22.); n0=28.; } else if(length(q.xz-20.6)<5.9){ c=vec3(20.6,16.7,20.6); n0=28.; } }
    float ek=0.,sut=0.; vec3 k=q-c; float R=length(k),s=mn?y:R*acos(clamp(k.y/max(R,.01),-1.,1.)); if(n0>0.) ek=cmEk(k,n0,s,N,sut); else { float x=(q.x+q.z)*1.15; sut=floor(x); float d=.5-abs(fract(x)-.5); ek=exp(-d*d/.0022); }
    float w=fbm(p*.55+3.,4),z=fbm(vec3(sut*3.7,s*.45,7.),3),g=gur(p*6.); m.r=mix(vec3(.205,.232,.268),vec3(.40,.435,.47),clamp(w*.75+z*.75-.30+.12*g,0.,1.)); m.r*=1.-.42*ek; m.r=mix(m.r,vec3(.30,.27,.22),smoothstep(.58,.80,fbm(p*.9+11.,3))*.35); m.m=.30; m.p=.44+.20*w; N=normalize(N+(vec3(gur(p*2.1),gur(p*2.1+5.),gur(p*2.1+9.))-.5)*.10); }
  else if(id==CAMI_TAS){ // küfeki taşı: sıra sıra kesme taş, derzler, yağmur izi, is
    float ch=mn?.40:.46,sr=floor(y/ch),bl=mn?.90:1.05,x=u/bl+h31(vec3(sr,3.,1.)),st=floor(x); vec2 fr=vec2(fract(x)*bl,fract(y/ch)*ch); float e=min(min(fr.x,bl-fr.x),min(fr.y,ch-fr.y)),tn=h31(vec3(st,sr,mn?5.:9.)),t2=h31(vec3(st,sr,21.));
    float fy=fbm(p*1.7,4),iz=fbm(vec3(u*1.3,y*.11,2.),4),is=fbm(vec3(p.x*.16,y*.10,p.z*.16)+5.,3); m.r=mix(vec3(.52,.465,.375),vec3(.70,.645,.545),clamp(tn*.62+fy*.42,0.,1.)); m.r=mix(m.r,vec3(.62,.50,.36),step(.80,t2)*.45); m.r*=mix(1.,.70,smoothstep(.50,.72,iz)*.8); m.r=mix(m.r,vec3(.17,.155,.135),smoothstep(.55,.85,is)*.45); m.r*=mix(.62,1.,smoothstep(.0,.016,e));
    if(rv&&N.z>.6&&p.z>35.6&&y<11.){ float i=clamp(floor(a.x/7.3+.5),0.,3.); vec2 k=vec2(a.x-7.3*i,y-5.1-(i<.5?1.2:0.)); float o=cmKem(k,3.06,9.,.95); if(o<.31&&k.y>-.1){ float w=atan(k.y,abs(k.x)+.95)*4.01/.52; m.r=mix(vec3(.74,.70,.62),vec3(.44,.215,.165),step(.5,fract(w)))*(.86+.24*fy)*mix(.6,1.,smoothstep(0.,.03,min(fract(w*2.),1.-fract(w*2.)))); } }
    float ga=gur(p*vec3(23.,23.,23.)),gb=gur(p*vec3(9.)+4.); m.r*=.88+.16*ga+.08*gb; m.p=.86; vec3 U=abs(N.x)>abs(N.z)?vec3(0.,0.,1.):vec3(1.,0.,0.); vec2 d=vec2(fr.x<.5*bl?-1.:1.,fr.y<.5*ch?-1.:1.),ey=vec2(min(fr.x,bl-fr.x),min(fr.y,ch-fr.y)); vec2 g=d*exp(-ey*ey/.0009)*.55; N=normalize(N+(U*g.x+vec3(0.,1.,0.)*g.y)+(vec3(gur(p*14.),gur(p*14.+3.),gur(p*14.+8.))-.5)*.28+(vec3(t2,tn,h31(vec3(st,sr,33.)))-.5)*.05);
    if(gece>0.){ float s=y<34.?y-28.9:y<43.5?y-38.9:y-47.9; float g1=mn?(s>.2?1.7*exp(-s*.46)+.04:s>-2.7?.24+.13*(s+2.7):.04)+.62*exp(-y*.060):0.; if(rv&&p.z<35.9&&y<10.) g1+=.80*smoothstep(11.,4.,y)*smoothstep(36.2,34.8,p.z)+.12; m.e+=m.r*sic*g1*gece*1.15; } }
  else if(id==CAMI_CAM){ // alçı şebekeli renkli cam; alt sırada demir parmaklık
    bool alt=y<4.4&&!mn; vec2 c=vec2(u,y); float ds,kk; if(alt){ vec2 g=abs(fract(c/.21)-.5)*.21; ds=.105-max(g.x,g.y); kk=smoothstep(.016,.012,ds); } else { c/=.23; const vec2 s1=vec2(1.,1.7320508); vec2 ga=mod(c,s1)-s1*.5,gb=mod(c+s1*.5,s1)-s1*.5; ds=min(length(ga),length(gb)); kk=smoothstep(.37,.40,ds); }
    float pc=h31(vec3(floor(u/2.2),floor(y/3.3),floor(l*.7))),cg=h31(vec3(floor(c*1.9),4.)); m.r=mix(vec3(.018,.024,.032),alt?vec3(.05,.045,.04):vec3(.55,.52,.46),kk); m.p=mix(.08,.75,kk); m.cila=1.-kk; m.cilaP=.05;
    vec3 rk=alt?vec3(1.,.66,.34):cg<.12?vec3(1.,.20,.10):cg<.22?vec3(.25,.55,1.):cg<.32?vec3(.35,.95,.35):vec3(1.,.60,.25); m.e+=gece*(rk*(1.-kk)*(3.4+3.4*pc)*(alt?.75:1.)+vec3(1.,.58,.24)*kk*(alt?.03:.42)); }
  else if(id==CAMI_KANDIL){ m.r=vec3(.80,.78,.72); m.p=.15; m.cila=1.; m.e=vec3(1.,.74,.42)*gece*26.; }
  else if(id==CAMI_ALEM){ mAltin(m,.24); m.r=vec3(1.,.74,.33); }
  else if(id==CAMI_KAPI){ float e=min(abs(fract(p.x*1.8+.5)-.5),abs(fract(y*1.25)-.5)); m.r=mix(vec3(.16,.075,.032),vec3(.07,.03,.013),gur(p*vec3(26.,3.,26.))); m.r*=mix(.45,1.,smoothstep(.01,.05,e)); m.p=.42; m.e+=m.r*sic*gece*.8; }
  else { m.r=mermerR(p*.8,vec3(.76,.73,.67),vec3(.42,.41,.39)); m.p=.34; m.cila=.25; m.cilaP=.16; if(rv) m.e+=m.r*sic*gece*.28*smoothstep(12.,3.,y); }
  if(sw) N=N.zyx; m.N=normalize(N*sg); }
`
};
