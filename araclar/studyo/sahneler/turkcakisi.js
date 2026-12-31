'use strict';
// TÜRK ÇAKISI KAPAĞI: koyu arduvaz üstünde açık duran kırmızı çok işlevli çakı; ay yıldız kakma, yelpaze gibi açılmış çelik aletler
// Birim 1 = 1 cm. Çakının kendi ekseni: x gövde boyu, y yukarı, z bize bakan sırt. Alet: u = boyu, w = ağız yönü.
Studyo.sahne('turkcakisi', async A => {
  // Türk bayrağı ölçüsü (G = bayrak eni): dış daire çapı G/2, iç daire .4G, merkezler arası G/16, iç dairenin solundan yıldız dairesine G/3, yıldız çapı G/4
  const G = 2.95, AY = [G / 4, G / 5, G / 16], YZ = [-(G / 5 - G / 16) + G / 3 + G / 8, G / 8];
  return {
    kamera: { yer: [-1.0, 18.6, 13.3], hedef: [-1.15, .9, -.75], aci: 28.5, diyafram: .27, odak: [-.6, 2.2, .2] },
    isiklar: [   // tavandaki uzun yumuşak ışıklar ortam() içinde boyanır (tavan işlevi)
      { tur: 'levha', m: [-13, 19, 9.5], u: [3.0, 0, 3.4], v: [2.2, 2.6, -1.9], renk: [36, 33.5, 30.5], tek: false, gor: false, pay: 6 },   // ana ışık: sol ön üst
      { tur: 'levha', m: [1, 23, 9.5], u: [9, 0, 0], v: [0, .35, .8], renk: [9, 9, 9.4], tek: false, gor: false, pay: 2 }                  // kenarlarda uzun parıltı çizgisi
    ],
    uzak: 90, kes: 10, sek: 6, adim: 200, adimG: 110, adimK: .86, bitis: .0008,
    film: { poz: .05, kontrast: 1.34, doygun: 1.18, parlama: .07, vinyet: .55, isik: [1.01, 1, .985], golge: [.97, 1, 1.03] },
    glsl: `
const float YAW=-.20,GX=.075; const vec3 AY=vec3(${AY.map(x => x.toFixed(4)).join(',')}); const vec2 YZ=vec2(${YZ.map(x => x.toFixed(4)).join(',')});
vec3 cakiY(vec3 p){ p.xz=don(YAW)*p.xz; return p; }
vec3 dunya(vec3 v){ v.xz=v.xz*don(YAW); return v; }
// ---- ucuz gürültü ----
#define SIF min(uKare,0)
uint hz(ivec3 p){ uint n=uint(p.x)*1597334677u+uint(p.y)*3812015801u+uint(p.z)*2798796415u; n=(n^(n>>15u))*2246822519u; return n^(n>>13u); }
float hf(ivec3 p){ return float(hz(p)>>8u)*(1./16777216.); }
vec3 hv(ivec3 p){ uint n=hz(p)*3266489917u; n^=n>>16u; return vec3(n&1023u,(n>>10u)&1023u,n>>22u)*(1./1023.); }
float n2(vec2 p,int k){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec3 q=ivec3(ivec2(i),k); return mix(mix(hf(q),hf(q+ivec3(1,0,0)),f.x),mix(hf(q+ivec3(0,1,0)),hf(q+ivec3(1,1,0)),f.x),f.y); }
float f2(vec2 p,int k,int n){ float s=0.,a=.5; for(int i=SIF;i<n;i++){ s+=a*n2(p,k+i); p=vec2(1.6*p.x-1.2*p.y,1.2*p.x+1.6*p.y)+17.1; a*=.5; } return s; }
// ---- stüdyo tavanı: yatay çelik yüz (x,z) noktasında tavanın (2x+1, 2z-13.3) noktasını yansıtır; ışıkların arası karanlık kalır ki metal metal görünsün ----
float gK=1.; vec3 gP=vec3(0.);   // ışının çıktığı son nokta (malzeme yazar)
float pen(float x,float a,float b,float k,float l){ return smoothstep(a-k,a+k,x)*smoothstep(b+l,b-l,x); }
vec3 tavan(vec2 c){ float X=c.x,Z=c.y,zp=pen(Z,-30.,-10.5,1.,1.2);
  vec3 r=vec3(.94,1.,1.07)*zp*(4.3*pen(X,-14.2,-8.8,.30,1.7)*mix(.30,1.,smoothstep(-8.6,-13.,X))+3.4*pen(X,-22.,-16.3,2.5,.28)*mix(.35,1.,smoothstep(-20.5,-16.6,X)));
  r+=vec3(1.07,1.,.92)*zp*(4.1*pen(X,7.6,12.8,.28,1.8)*mix(1.,.25,smoothstep(8.2,12.2,X))+3.0*pen(X,14.2,17.,.35,1.3)); r+=2.7*pen(X,-7.1,-4.6,.5,.5)*pen(Z,-31.,-20.,1.,2.2);
  vec2 k=c-vec2(.10,-17.74); k=vec2(.980*k.x-.1987*k.y,.1987*k.x+.980*k.y); return r+vec3(7.,7.1,7.3)*pen(k.x,-7.2,8.2,.9,.9)*pen(k.y,-6.5,-1.46,1.,.30); }
vec3 ortam(vec3 d){ vec3 c=mix(vec3(.026,.030,.038),vec3(.11,.125,.155),smoothstep(.15,1.,max(d.y,0.)))*gK; c+=vec3(.62,.37,.19)*smoothstep(.78,1.,dot(d,normalize(vec3(.92,.28,.12))))*.9; c+=vec3(.28,.38,.58)*smoothstep(.80,1.,dot(d,normalize(vec3(-.9,.22,.35))))*.7; if(d.y>.12) c+=tavan(gP.xz+d.xz*((18.6-gP.y)/d.y)); return c; }
// ---- arduvaz: katman katman kırılmış yüzey ----
float ardH(vec2 p){ float a=f2(p*.17+4.,1,3)+.03,b=f2(p*.43+9.,7,3)+.03; return .055*smoothstep(.41,.55,a)+.022*smoothstep(.50,.60,b)+.030*(a-.9)+.020*(b-.5); }
vec4 damla(vec3 p,float yer,float K,int s,float bos,float r0,float r1_){ vec2 c=floor(p.xz/K); vec3 o=hv(ivec3(ivec2(c),s)); float d0=(.5-max(abs(fract(p.x/K)-.5),abs(fract(p.z/K)-.5)))*K+.04; if(o.z<bos) return vec4(d0,0.,0.,0.); float t=fract(o.z*37.),r=mix(r0,r1_,t*t); vec2 m=(c+.3+.4*o.xy)*K,q=p.xz-m; float a=atan(q.y,q.x); float k=r*(1.+.10*sin(a*2.+o.x*9.)+.06*sin(a*3.+o.y*9.)); return vec4(min(d0,elips(vec3(q.x,p.y-yer+.20*r,q.y),vec3(k,.66*r,k))*.8),m,r); }
// ---- aletler: d = 2B kenar uzaklığı; SINIR: uzaktaysa kaba uzaklık yeter ----
#define SINIR(L,W) float kb=max(max(-.45-a.x,a.x-(L)),max(abs(a.z)-(W),abs(a.y)-.30)); if(kb>.30) return kb;
vec3 alet(vec3 q,vec2 m,float a,float y){ q.xz-=m; float c=cos(a),s=sin(a); return vec3(q.x*c-q.z*s,q.y-y,q.x*s+q.z*c); }
float bicak(vec3 a,out float ed,out float sd){ ed=sd=0.; SINIR(6.75,.75) vec2 p=a.xz; ed=p.x<4.1?.70-p.y:5.31-length(p-vec2(4.1,-4.61)); sd=p.x<3.9?p.y+.62:6.445-length(p-vec2(3.9,5.825)); float h=.008+.102*clamp(max(ed/.56,(1.98-p.x)*4.),0.,1.); h=min(h,.018+max(sd*.42,(4.5-p.x)*.12)); float d=max(max(-ed,-sd),(abs(a.y)-h)*.98); d=max(d,.10-length(p-vec2(1.74,.74))); d=max(d,.155-length(vec3(p.x-clamp(p.x,2.55,3.95),a.y-.215,p.y+.36))); return max(d,-p.x-.5); }
float testere(vec3 a){ SINIR(6.8,.5) vec2 p=a.xz; float t=abs(fract(p.x/.27)-.5)*2.,dis=step(1.55,p.x)*step(p.x,6.35); float e=p.y-.43+dis*.19*t; float d=max(max(e*.62,-.44-p.y),max(p.x-6.75+.55*max(p.y,0.)+.25*abs(p.y),-p.x-.4)); return max(d,abs(a.y)-.088+.045*dis*smoothstep(.10,.40,p.y)); }
float makas(vec3 a){ SINIR(6.35,1.9) vec2 p=a.xz-vec2(3.15,0.); float d=max(kutu2(a.xz-vec2(1.35,0.),vec2(1.75,.34),.1),abs(a.y)-.125); for(int i=SIF;i<2;i++){ float s=i==0?1.:-1.; vec2 k=don(s*.155)*p; k.y*=s; float b=max(max(-k.y-.03,length(k-vec2(-.1,-9.52))-10.),-k.x-.1); b=min(b,length(p)-.40); d=min(d,max(b,abs(a.y-s*.068)-.058+.05*smoothstep(.16,-.03,k.y)*step(.35,k.x))); }
  vec2 e=vec2(-.62,-.85),f=vec2(-1.65,-1.62); vec2 w=p-e*clamp(dot(p,e)/dot(e,e),0.,1.),v=p-e-(f-e)*clamp(dot(p-e,f-e)/dot(f-e,f-e),0.,1.); float l=min(length(w)-.20,length(v)-.17); d=min(d,max(l,abs(a.y+.068)-.058)); vec2 y=p-vec2(-.95,-.25),z=vec2(-.42,-1.02); d=min(d,length(vec2(length(y-z*clamp(dot(y,z)/dot(z,z),0.,1.)),a.y))-.034); d=min(d,length(vec3(p.x,(a.y-.12)*2.2,p.y))-.17); return d*.95; }
float acacak(vec3 a){ SINIR(5.15,.6) vec2 p=a.xz; float d=min(kutu2(p-vec2(1.35,0.),vec2(1.85,.50),.10),kutu2(p-vec2(3.55,-.10),vec2(1.55,.36),.04)); d=min(d,kutu2(p-vec2(3.98,.18),vec2(.34,.33),.05)); d=max(d,-(length(p-vec2(3.38,.50))-.30)); d=max(d,-kutu2(p-vec2(3.52,.42),vec2(.26,.115),.03)); float h=.120-.072*smoothstep(4.25,5.05,p.x); return max(d,abs(a.y)-h); }
float biz(vec3 a){ SINIR(4.35,.5) vec2 p=a.xz; float g=.44*(1.-clamp((p.x-.9)/3.4,0.,1.)); float d=max(max(p.y-g*.75,-p.y-g*.9),max(p.x-4.28,-p.x-.4)); d=max(d,.115-length(p-vec2(2.35,0.))); return max(d*.95,abs(a.y)-.105+.07*smoothstep(.02,.30,p.y+.08*(p.x-1.))*step(1.3,p.x)); }
float tirbuson(vec3 a){ float kb=max(max(-.3-a.x,a.x-5.55),length(a.yz)-.6); if(kb>.30) return kb; float d=max(length(a.yz)-.165,abs(a.x-.65)-.85); d=min(d,kutu(a-vec3(.15,0.,0.),vec3(.30,.17,.24),.08)); if(a.x>.7){ const float P=.86; float R=.40*smoothstep(1.05,1.75,a.x),f=atan(a.z,a.y)/TAU,v=a.x/P-f; v-=floor(v+.5); float w=.150*smoothstep(5.55,4.55,a.x)+.012; d=min(d,max(length(vec2(length(a.yz)-R,v*P*.945))-w,max(a.x-5.5,1.05-a.x))*.80); } return d; }
float cimbiz(vec3 q){ vec3 a=q-vec3(4.2,2.14,.60); float x=a.x,g=.050+.13*smoothstep(.2,1.5,x)-.150*smoothstep(1.55,2.35,x); return max(max(abs(abs(a.z)-g)-.026,abs(a.y)-.10+.045*smoothstep(1.4,2.3,x)),abs(x-1.15)-1.22)*.85; }
float anahtarlik(vec3 q){ vec3 a=q-vec3(-5.12,.52,1.42); a.xz=don(.74)*a.xz; a.xy=don(-.50)*a.xy; float l=length(a.xz)-.80; float an=atan(a.z,a.x)/TAU; return length(vec2(l,abs(a.y-.10*an)-.062))-.064; }
vec2 harita(vec3 p){
  float yer=p.y<.35?ardH(p.xz):.07; vec2 r=vec2((p.y-yer)*(p.y<.35?.82:1.),1.); if(p.y<.30){ r=bi(r,vec2(damla(p,yer,1.9,5,.50,.09,.40).x,20.)); r=bi(r,vec2(damla(p,yer,.62,6,.70,.025,.085).x,20.)); }
  vec3 q=cakiY(p); float b=kutu(q-vec3(-.9,1.25,-.35),vec3(8.95,1.35,5.75),.1); if(b>.45) return bi(r,vec2(b+.05,2.));
  // gövde: iki kırmızı yanak, arada pirinç ara levhalar ve çelik yaylar
  float d2=kutu2(q.xz,vec2(4.55,1.30),1.24); if(d2<1.2){ float u=uz(d2+.21,q.y-2.15+.055*smoothstep(-1.15,0.,d2),.03)-.21; u=max(u,-kutu(q-vec3(4.55,2.16,.60),vec3(.62,.125,.215),.02)); r=bi(r,vec2(u*.95,3.)); r=bi(r,vec2(uz(d2+.17,q.y-.26,.03)-.17,3.));
    float f=mod(q.y-.46,.35),g=smoothstep(.042,.056,f)*smoothstep(.358,.344,f),x=abs(q.x); r=bi(r,vec2(max(d2+.030+g*(.022+.012*smoothstep(3.0,3.7,x)+.6*smoothstep(-.45,-.9,q.z)),abs(q.y-1.185)-.735)*.72,2.)); if(r.y==2.){ vec3 y=alet(q,vec2(.75,.62),-.80,1.185); r.x=max(r.x,-kutu(y-vec3(.6,0.,0.),vec3(1.2,.27,.42),.05)); } vec3 v=vec3(x-3.45,(q.y-2.37)*3.2,q.z); r=bi(r,vec2((length(v)-.215)*.42,13.)); r=bi(r,vec2(max(abs(length(v.xz)-.245)-.030,abs(q.y-2.37)-.018),14.)); }
  else r=bi(r,vec2(d2-.3,3.));
  const vec2 SL=vec2(-3.45,0.),SG=vec2(3.45,0.); float e1,e2;
  r=bi(r,vec2(bicak(alet(q,SL,2.620,1.71),e1,e2),5.)); r=bi(r,vec2(testere(alet(q,SL,2.150,1.01)),6.)); r=bi(r,vec2(makas(alet(q,SG,1.300,1.36)),7.)); r=bi(r,vec2(acacak(alet(q,SG,.560,.66)),8.)); r=bi(r,vec2(biz(alet(q,SL,1.560,.66)/1.12)*1.12,9.)); r=bi(r,vec2(tirbuson(alet(q,vec2(.75,.62),-.80,1.185)),10.)); r=bi(r,vec2(cimbiz(q),11.)); r=bi(r,vec2(anahtarlik(q),12.)); r=bi(r,vec2(length(vec2(length(q-vec3(-4.52,.98,.86))-.155,(q.x+4.52)*.6+(q.z-.86)*.6))-.05,12.));
  return r; }
// ---- malzemeler ----
float ardN(vec2 p){ float b=f2(p*vec2(1.3,2.1)+3.,30,4); return ardH(p)+.018*f2(p*2.7,31,5)+.020*smoothstep(.055,.0,abs(b-.47))+.0060*n2(p*23.,36)+.0030*n2(p*57.,37); }
// fırçalı çelik: c = (iz boyunca, ize dik) konum, D = ize dik yön (dünya ekseni)
void celik(inout Mal m,vec2 c,vec3 D,float pr,float ak){ float iz=n2(vec2(c.x*1.1,c.y*95.),41),iz2=n2(vec2(c.x*2.6,c.y*230.),42),l=f2(c*1.1+5.,43,4); m.r=vec3(.70,.71,.725)*(.86+.16*iz+.05*iz2); m.m=1.; m.p=pr+.09*(l-.45)+.05*(iz2-.5); m.N=normalize(m.N+D*((iz-.5)*.085+(iz2-.5)*.05+(r1()+r1()-1.)*.055)*ak); }
float yildizD(vec2 p,float R){ p=vec2(-p.x,p.y); float a=atan(p.y,p.x),k=TAU/5.; a=abs(mod(a+k*.5,k)-k*.5); vec2 q=length(p)*vec2(cos(a),sin(a)),A_=vec2(R,0.),B=R*.381966*vec2(cos(k*.5),sin(k*.5)),e=B-A_,w=q-A_; float s=e.x*w.y-e.y*w.x; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); return length(b)*(s>0.?-1.:1.); }
float ayYildiz(vec2 p){ return min(max(length(p)-AY.x,AY.y-length(p-vec2(AY.z,0.))),yildizD(p-vec2(YZ.x,0.),YZ.y)); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ vec3 q=cakiY(p); gP=p; gK=id==3?.35:1.;
  if(id==1){ vec2 u=p.xz; float a=f2(u*.42+2.,51,5),b=f2(u*vec2(2.2,5.5),57,4),c=n2(u*24.,61); m.r=mix(vec3(.024,.028,.034),vec3(.058,.064,.073),smoothstep(.30,.72,a)); m.r*=.50+.70*b+.34*c; m.r+=vec3(.060,.064,.070)*smoothstep(.80,.97,n2(u*33.,64))*smoothstep(.40,.62,b); m.r=mix(m.r,vec3(.075,.062,.048),smoothstep(.60,.75,f2(u*.8+7.,63,4))*.35); m.p=.50-.16*smoothstep(.40,.65,a)+.10*c; float e=.018,h=ardN(u); m.N=kabar(n,vec3(ardN(u+vec2(e,0.))-h,0.,ardN(u+vec2(0.,e))-h)/e*.75); }
  else if(id==20){ float yer=ardH(p.xz); vec4 a=damla(p,yer,1.9,5,.50,.09,.40),b=damla(p,yer,.62,6,.70,.025,.085); vec4 k=a.x<b.x?a:b; vec2 w=(p.xz-k.yz)/max(k.w,.01); float s=dot(w,normalize(vec2(.80,-.58))); m.r=vec3(.014,.017,.021)*(1.+11.*smoothstep(.0,.95,s)*smoothstep(1.15,.70,length(w))); m.p=.6; m.cila=1.; m.cilaP=.022; }
  else if(id==3){ m.r=vec3(.48,.0030,.0072); m.p=.45; m.cila=min(2.2,.9/(.04+.96*pow(1.-clamp(dot(n,v),0.,1.),5.))); m.cilaP=.030; vec2 e=vec2(q.x-GX,-q.z); if(q.y>1.9){ float d=ayYildiz(e),l=smoothstep(.007,-.007,d); m.r=mix(m.r,vec3(.80,.79,.765),l); m.r=mix(m.r,vec3(.10,.002,.004),smoothstep(.014,.003,abs(d-.009))*.7*(1.-l)); float c=f2(q.xz*vec2(2.,30.)+3.,71,3); vec3 X=dunya(vec3(1.,0.,0.)),Z=dunya(vec3(0.,0.,1.)); m.N=normalize(n+X*(n2(q.xz*vec2(.7,1.),75)-.5)*.006+Z*(n2(q.xz*vec2(.6,.9),76)-.5)*.006); m.cilaP=.022+.05*smoothstep(.55,.8,f2(q.xz*1.4,77,4)); } }
  else if(id==2){ float f=mod(q.y-.46,.35); if(f<.05||q.y>1.905||q.y<.465){ mPirinc(m,.22+.16*f2(q.xz*4.,81,3)); m.r=vec3(.90,.63,.27); } else { m.N=n; celik(m,vec2(q.x,q.y),vec3(0.,1.,0.),.26,.8); m.r*=.72; } }
  else if(id==13){ mPirinc(m,.12); m.r=vec3(.93,.66,.29); } else if(id==14){ m.r=vec3(.05,.002,.003); m.p=.5; }
  else { vec2 c=q.xz; float th=0.,pr=.20,ak=1.; bool dik=false; vec3 a=vec3(0.); const vec2 SL=vec2(-3.45,0.),SG=vec2(3.45,0.); m.N=n;
    if(id==5){ th=2.620; a=alet(q,SL,th,1.71); float e,s; bicak(a,e,s); float yuz=step(.5,abs(n.y)); if(e<.56&&a.x>1.98){ pr=.085; ak=.20; } else { pr=.17; ak=.55; } if(length(vec2(a.x-clamp(a.x,2.55,3.95),a.z+.36))<.12) pr=.12; }
    else if(id==6){ th=2.150; a=alet(q,SL,th,1.01); pr=.18; ak=.6; if(a.z>.20&&a.x>1.55&&a.x<6.35){ float s=sign(fract(a.x/.27)-.5); vec3 U=dunya(vec3(cos(th),0.,-sin(th))); m.N=normalize(n+U*s*.30); pr=.14; ak=.3; } }
    else if(id==7){ th=1.300; a=alet(q,SG,th,1.36); pr=.14; ak=.45; } else if(id==8){ th=.560; a=alet(q,SG,th,.66); pr=.17; ak=.6; } else if(id==9){ th=1.560; a=alet(q,SL,th,.66); pr=.17; ak=.6; }
    else { mCelik(m,id==10?.085:.13); m.r=vec3(.74,.75,.76); m.p+=.06*f2(q.xz*6.+q.y*4.,91,3); return; }
    vec3 D=dunya(vec3(sin(th),0.,cos(th))); celik(m,a.xz,D,pr,ak); } }
` };
});
