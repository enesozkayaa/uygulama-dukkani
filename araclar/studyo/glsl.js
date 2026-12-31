'use strict';
// =============================================================
// FOTOĞRAF STÜDYOSU - ışık izleme çekirdeği (GLSL)
// Her piksel için ışınlar gerçek ışık gibi sahnede sekerek gider: yumuşak gölge, cam, metal, odak bulanıklığı kendiliğinden çıkar.
// Şekiller "işaretli uzaklık" işlevleriyle (SDF) kurulur; sahneler sahneler/ klasöründedir.
// Birim: 1 = 10 cm (masa üstü sahneler). Eksen: x sağ, y yukarı, z bize doğru.
// =============================================================
const GLSL = {
  bas: `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define PI 3.14159265359
#define TAU 6.28318530718
`,
  // ---------- yardımcılar: rastgele sayı, gürültü, şekiller ----------
  arac: `
uvec2 gT; 
uint krs(){ gT.x=gT.x*747796405u+gT.y; uint w=((gT.x>>((gT.x>>28u)+4u))^gT.x)*277803737u; return (w>>22u)^w; }
float r1(){ return float(krs()>>8u)*(1./16777216.); }
vec2 r2(){ return vec2(r1(),r1()); }
uint ik(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v.x^v.y^v.z; }
float h31(vec3 p){ return float(ik(uvec3(ivec3(floor(p)+4096.)))>>8u)*(1./16777216.); }
float h21(vec2 p){ return h31(vec3(p,7.)); }
float h11(float p){ return h31(vec3(p,3.,5.)); }
vec3 h33(vec3 p){ uvec3 v=uvec3(ivec3(floor(p)+4096.)); v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return vec3(v>>8u)*(1./16777216.); }
float gur(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p,int n){ float s=0.,a=.5; for(int i=0;i<n;i++){ s+=a*gur(p); p=p*2.03+17.1; a*=.5; } return s; }
float hucre(vec3 p){ vec3 i=floor(p),f=p-i; float d=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 g=vec3(x,y,z),o=h33(i+g); d=min(d,dot(g+o-f,g+o-f)); } return sqrt(d); }
vec2 hucre2(vec2 p){ vec2 i=floor(p),f=p-i; float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h33(vec3(i+g,1.)).xy; float d=length(g+o-f); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return vec2(a,b); }
mat2 don(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float karst(vec3 v){ return max(v.x,max(v.y,v.z)); }
float isikl(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
// şekiller
float kure(vec3 p,float r){ return length(p)-r; }
float kutu(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(karst(q),0.)-r; }
float kutu2(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float sil(vec3 p,float r,float h,float k){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+k; return min(max(d.x,d.y),0.)+length(max(d,0.))-k; }
float kaps(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r; }
float kapsK(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,e=b-a; float h=clamp(dot(q,e)/dot(e,e),0.,1.); return length(q-e*h)-mix(r0,r1,h); }
float simit(vec3 p,float R,float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
float elips(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/b; }
float uz(float d,float y,float h){ vec2 w=vec2(d,abs(y)-h); return min(max(w.x,w.y),0.)+length(max(w,0.)); }   // 2B şekli h kadar kalınlaştır
float yum(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float yumK(float a,float b,float k){ return -yum(-a,-b,k); }   // yumuşak kesişim
vec2 bi(vec2 a,vec2 b){ return a.x<b.x?a:b; }
vec2 tekA(vec2 p,float n){ float a=TAU/n,b=mod(atan(p.y,p.x)+a*.5,a)-a*.5; return length(p)*vec2(cos(b),sin(b)); }   // n parçaya dönel tekrar
float tekAi(vec2 p,float n){ return floor(mod(atan(p.y,p.x)/TAU*n+.5,n)); }
float smin3(float a,float b,float c){ return min(a,min(b,c)); }
`,
  // ---------- ışık izleme ----------
  iz: `
struct Mal{ vec3 r; float p,m; vec3 e; float cam,n; vec3 sog; float kad; vec3 kadR; float cila,cilaP,sss; vec3 sssR; vec3 N; float ani; vec3 aniY; };
uniform int uKare,uSpp,uSek; uniform vec2 uBoy; uniform vec3 uKG,uKI,uKS,uKY; uniform vec4 uMer; uniform vec2 uKay; uniform float uKes,uSis,uSisG; uniform vec3 uSisR; uniform float uUzak;
uniform int uIsN; uniform vec4 uIs[96];   // ışık başına 4 vec4: [tür, merkez] [u, görünür] [v, tek yüz] [renk, ağırlık]
bool gCamsiz=false; float gPx=0.;
vec2 harita(vec3 p); void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m); vec3 ortam(vec3 d);
float gBit;
// ışın yürüt: ilk yüzeye uzaklık (yoksa -1); isr=-1: nesnenin içinden dışarı
float yur(vec3 o,vec3 d,float en,float isr,out int id){ float t=0.; id=-1; for(int i=0;i<ADIM;i++){ vec2 h=harita(o+d*t); float s=h.x*isr; if(s<gBit+t*.00007){ id=int(h.y+.5); return t; } t+=s*ADIMK; if(t>en) return -1.; } id=int(harita(o+d*t).y+.5); return t; }
bool gor(vec3 o,vec3 d,float en){ float t=0.; for(int i=0;i<ADIMG;i++){ float s=harita(o+d*t).x; if(s<gBit*.6) return false; t+=max(s*ADIMK,gBit*.6); if(t>en) return true; } return true; }
vec3 nrm(vec3 p,float e){ vec3 n=vec3(0.); for(int i=min(uKare,0);i<4;i++){ vec3 k=.5773503*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=k*harita(p+k*e).x; } return normalize(n); }
void taban(vec3 n,out vec3 t,out vec3 b){ float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),c=n.x*n.y*a; t=vec3(1.+s*n.x*n.x*a,s*c,-s*n.x); b=vec3(c,s+n.y*n.y*a,-n.y); }
vec3 kosY(vec3 n,vec2 u){ float r=sqrt(u.x),f=TAU*u.y; vec3 t,b; taban(n,t,b); return normalize(t*(r*cos(f))+b*(r*sin(f))+n*sqrt(max(0.,1.-u.x))); }
vec3 kureY(vec2 u){ float z=1.-2.*u.x,r=sqrt(max(0.,1.-z*z)),f=TAU*u.y; return vec3(r*cos(f),r*sin(f),z); }
float D_(float nh,float a){ float k=nh*nh*(a*a-1.)+1.; return a*a/(PI*k*k); }
float G1(float nv,float a){ return 2.*nv/(nv+sqrt(a*a+(1.-a*a)*nv*nv)); }
vec3 vndf(vec3 V,vec3 n,float a,vec2 u){ vec3 t,b; taban(n,t,b); vec3 v=normalize(vec3(a*dot(V,t),a*dot(V,b),dot(V,n))); float l=v.x*v.x+v.y*v.y; vec3 T1=l>1e-7?vec3(-v.y,v.x,0.)/sqrt(l):vec3(1.,0.,0.),T2=cross(v,T1); float r=sqrt(u.x),f=TAU*u.y,x=r*cos(f),y=r*sin(f),s=.5*(1.+v.z); y=(1.-s)*sqrt(max(0.,1.-x*x))+s*y; vec3 h=x*T1+y*T2+sqrt(max(0.,1.-x*x-y*y))*v; return normalize(t*(a*h.x)+b*(a*h.y)+n*max(1e-6,h.z)); }
float hg(float c,float g){ float k=1.+g*g-2.*g*c; return (1.-g*g)/(4.*PI*k*sqrt(k)); }
float fresn(float c,float n){ float g=sqrt(max(0.,n*n-1.+c*c)),a=(g-c)/(g+c),b=((g+c)*c-1.)/((g-c)*c+1.); return .5*a*a*(1.+b*b); }

// ışıkları ışınla kesiştir (yansımalarda görünsünler)
float isKes(vec3 o,vec3 d,float en,out int kim){ kim=-1; float t=en; for(int i=0;i<uIsN;i++){ vec4 a=uIs[i*4],b=uIs[i*4+1],c=uIs[i*4+2]; if(a.x<.5){ vec3 n=normalize(cross(b.xyz,c.xyz)); float q=dot(d,n); if(abs(q)<1e-5||(c.w>.5&&q>0.)) continue; float s=dot(a.yzw-o,n)/q; if(s>1e-3&&s<t){ vec3 p=o+d*s-a.yzw; vec2 k=vec2(dot(p,b.xyz)/dot(b.xyz,b.xyz),dot(p,c.xyz)/dot(c.xyz,c.xyz)); if(max(abs(k.x),abs(k.y))<1.){ t=s; kim=i; } } } else if(a.x<1.5){ vec3 q=o-a.yzw; float B=dot(q,d),C=dot(q,q)-b.x*b.x,e=B*B-C; if(e>0.){ float s=-B-sqrt(e); if(s>1e-3&&s<t){ t=s; kim=i; } } } else if(en>=uUzak){ if(dot(d,a.yzw)>b.x&&t>=uUzak){ kim=i; } } } return t; }
vec3 isRenk(int i,vec3 p){ return uIs[i*4+3].rgb; }
// ışık örnekle: yön, uzaklık, ışıma/olasılık (katı açı)
void isOrn(int i,vec3 p,out vec3 d,out float t,out float pdf){ vec4 a=uIs[i*4],b=uIs[i*4+1],c=uIs[i*4+2]; vec2 u=r2(); pdf=0.; t=0.; d=vec3(0.,1.,0.);
  if(a.x<.5){ vec3 q=a.yzw+b.xyz*(u.x*2.-1.)+c.xyz*(u.y*2.-1.)-p; float l=length(q); d=q/l; t=l; vec3 n=cross(b.xyz,c.xyz); float al=length(n)*4.; n=normalize(n); float k=dot(d,n); if(c.w>.5&&k>0.) return; pdf=l*l/max(1e-6,abs(k)*al); }
  else if(a.x<1.5){ vec3 q=a.yzw-p; float l2=dot(q,q),r=b.x; if(l2<=r*r) return; float cm=sqrt(max(0.,1.-r*r/l2)),z=1.-u.x*(1.-cm),s=sqrt(max(0.,1.-z*z)); vec3 w=q/sqrt(l2),x,y; taban(w,x,y); d=normalize(x*(s*cos(TAU*u.y))+y*(s*sin(TAU*u.y))+w*z); float B=dot(-q,d),e=B*B-l2+r*r; t=-B-sqrt(max(0.,e)); pdf=1./(TAU*max(1e-7,1.-cm)); }
  else { float cm=b.x,z=1.-u.x*(1.-cm),s=sqrt(max(0.,1.-z*z)); vec3 x,y; taban(a.yzw,x,y); d=normalize(x*(s*cos(TAU*u.y))+y*(s*sin(TAU*u.y))+a.yzw*z); t=uUzak; pdf=1./(TAU*max(1e-7,1.-cm)); } }
float isPdf(int i,vec3 p,vec3 d,float t){ vec4 a=uIs[i*4],b=uIs[i*4+1],c=uIs[i*4+2]; if(a.x<.5){ vec3 n=cross(b.xyz,c.xyz); float al=length(n)*4.; n=normalize(n); return t*t/max(1e-6,abs(dot(d,n))*al); } if(a.x<1.5){ vec3 q=a.yzw-p; float l2=dot(q,q); return 1./(TAU*max(1e-7,1.-sqrt(max(0.,1.-b.x*b.x/l2)))); } return 1./(TAU*max(1e-7,1.-b.x)); }
int isSec(out float w){ float x=r1(),s=0.; for(int i=0;i<uIsN;i++){ s+=uIs[i*4+3].w; if(x<s||i==uIsN-1){ w=uIs[i*4+3].w; return i; } } w=1.; return 0; }

vec3 yolIzle(vec3 o,vec3 d,out vec3 aR,out vec3 aN,out float aD){
  vec3 L=vec3(0.),T=vec3(1.); aR=vec3(0.); aN=vec3(0.); aD=uUzak; float bp=-1.; vec3 oncP=o; bool ic=false; vec3 sog=vec3(0.); bool ilk=true; int cam=0;
  for(int s=0;s<uSek;s++){
    int id; float en=uUzak,t=yur(o,d,en,ic?-1.:1.,id); int kim; float th=t<0.?en:t,ti=ic?en:isKes(o,d,th,kim); if(ic) kim=-1;
    if(uSis>0.&&!ic&&s<3){ float q=-log(1.-r1())/uSis; if(q<min(th,ti)&&q<uUzak){ vec3 p=o+d*q; T*=uSisR; if(uIsN>0){ float w; int k=isSec(w); vec3 e; float et,pdf; isOrn(k,p,e,et,pdf); if(pdf>0.){ gCamsiz=true; if(gor(p,e,et-.002)){ float pf=hg(dot(d,e),uSisG),qq=pdf*w; L+=min(T*isRenk(k,p)*pf*qq/(qq*qq+pf*pf),vec3(uKes)); } gCamsiz=false; } } float g=uSisG,u=r1(),c=abs(g)<.01?1.-2.*u:(1.+g*g-pow((1.-g*g)/(1.-g+2.*g*u),2.))/(2.*g),sn=sqrt(max(0.,1.-c*c)),f=TAU*r1(); vec3 x,y; taban(d,x,y); d=normalize(x*(sn*cos(f))+y*(sn*sin(f))+d*c); o=p; bp=hg(c,g); oncP=p; if(ilk){ aD=q; aN=-d; aR=vec3(1.); ilk=false; } continue; } }
    if(kim>=0&&ti<=th){ // ışık kaynağına çarptı
      bool gz=s==0||(cam==s); if(gz&&uIs[kim*4+1].w<.5){ if(t<0.){ L+=T*ortam(d); break; } }
      else { float w=1.; if(bp>0.){ float q=isPdf(kim,oncP,d,ti)*uIs[kim*4+3].w; w=bp*bp/(bp*bp+q*q); } vec3 e=T*isRenk(kim,o+d*ti)*w; L+=s>0?min(e,vec3(uKes)):e; if(ilk){ aR=vec3(1.); aD=ti; aN=-d; ilk=false; } break; } }
    if(t<0.){ vec3 e=T*ortam(d); L+=s>0?min(e,vec3(uKes)):e; if(ilk){ aR=vec3(1.); aN=-d; } break; }
    vec3 p=o+d*t; gPx=(s==0?t:t+6.)*uMer.x*2./uBoy.y; vec3 ng=nrm(p,max(gBit*1.5,gPx*.35)); if(ic) ng=-ng; if(dot(ng,d)>0.) ng=normalize(ng-d*dot(ng,d)*1.01);
    Mal m; m.r=vec3(.5); m.p=.5; m.m=0.; m.e=vec3(0.); m.cam=0.; m.n=1.5; m.sog=vec3(0.); m.kad=0.; m.kadR=vec3(1.); m.cila=0.; m.cilaP=.05; m.sss=0.; m.sssR=vec3(.8); m.N=ng; m.ani=0.; m.aniY=vec3(1.,0.,0.);
    malzeme(id,p,ng,-d,m); vec3 N=normalize(m.N); if(dot(N,d)>-.02) N=normalize(N-d*(dot(N,d)+.03)); vec3 V=-d; if(ic) T*=exp(-sog*t);
    if(ilk){ aR=mix(m.r,vec3(1.),max(m.cam,step(.01,karst(m.e)))); aN=N; aD=t; ilk=false; }
    if(karst(m.e)>0.){ L+=s>0?min(T*m.e,vec3(uKes)):T*m.e; if(m.r.r<0.) break; }
    float nv=max(dot(N,V),1e-3);
    if(m.cam>0.&&r1()<m.cam){ // cam: kır ya da yansıt
      float a=max(m.p*m.p,.0004); vec3 H=m.p>.02?vndf(V,N,a,r2()):N; float c=dot(V,H),n=ic?m.n:1./m.n,F,k=1.-n*n*(1.-c*c); F=k<=0.?1.:fresn(c,1./n); bool yan=r1()<F; vec3 y=yan?reflect(d,H):normalize(n*d+(n*c-sqrt(max(0.,k)))*H); if(!yan){ if(!ic){ T*=m.r; sog=m.sog; } ic=!ic; } o=p+ng*(yan?1.:-1.)*gBit*3.; d=y; if(yan) bp=-1.; if(s==cam) cam++; continue; }
    vec3 F0=mix(vec3(.04),m.r,m.m),dif=m.r*(1.-m.m); if(m.kad>0.){ float f=m.kad*pow(1.-nv,2.5); dif=mix(dif,m.kadR,min(f,1.)); F0*=1.-min(1.,m.kad*2.); }
    float a=max(m.p*m.p,.0008),ac=max(m.cilaP*m.cilaP,.0004); vec3 Fv=F0+(1.-F0)*pow(1.-nv,5.); float Fc=m.cila*(.04+.96*pow(1.-nv,5.)),ls=isikl(Fv),ld=isikl(dif)*(1.-ls); float ps=m.m>.99?1.:clamp(ls/(ls+ld+1e-5),.08,.97); 
    vec3 np=p; vec3 nN=N; bool sssY=false;
    // yüzey altı saçılma (kehribar, mum, mermer): ışık içeride gezinip başka yerden çıkar
    if(m.sss>0.){ float pK=clamp(Fc+(1.-Fc)*ps,.06,.94); if(r1()<pK){ T/=pK; dif=vec3(0.); ps=1.; } else { sssY=true; T*=(1.-Fc)*(1.-Fv)/(1.-pK); vec3 P=p-ng*gBit*4.,D=kosY(-ng,r2()); vec3 al=m.sssR; bool cik=false; for(int k=0;k<48;k++){ float q=-log(1.-r1())*m.sss,u=0.; bool dis=false; for(int j=0;j<20;j++){ float e=-harita(P+D*u).x; if(e<gBit){ dis=true; break; } u+=e; if(u>q) break; } if(dis){ np=P+D*u; cik=true; break; } P+=D*q; T*=al; D=kureY(r2()); if(k>6){ float w=min(.95,karst(T)); if(r1()>w){ break; } T/=w; } } if(!cik) break; ng=nrm(np,gBit*2.); nN=ng; dif=vec3(1.); ps=0.; Fc=0.; F0=vec3(0.); } }
    vec3 oy=np+ng*gBit*4.;
    // doğrudan ışık
    if(uIsN>0){ float w; int k=isSec(w); vec3 e; float et,pdf; isOrn(k,oy,e,et,pdf); float nl=dot(nN,e); if(pdf>0.&&nl>0.&&dot(ng,e)>0.){ vec3 H=normalize(V+e); float nh=max(dot(nN,H),0.),vh=max(dot(V,H),0.); vec3 F=F0+(1.-F0)*pow(1.-vh,5.); float D=D_(nh,a),g1=G1(nv,a),g2=G1(nl,a); vec3 f=sssY?vec3(1./PI):F*(D*g1*g2/(4.*nv*nl))+(1.-F)*dif/PI; float pd=nl/PI,pp=D*g1/(4.*nv),pm=sssY?pd:mix(pd,pp,ps); if(m.cila>0.&&!sssY){ float Dc=D_(nh,ac),fc=m.cila*(.04+.96*pow(1.-vh,5.)); f=f*(1.-fc)+fc*Dc*G1(nv,ac)*G1(nl,ac)/(4.*nv*nl); pm=mix(pm,Dc*G1(nv,ac)/(4.*nv),Fc); }
        float q=pdf*w,mi=q*q/(q*q+pm*pm); vec3 c=T*f*isRenk(k,np)*(nl*mi/q); if(karst(c)>1e-6){ gCamsiz=true; bool g=gor(oy,e,et-.004); gCamsiz=false; if(g) L+=min(c,vec3(uKes)); } } }
    // yeni yön
    vec3 y; float z=r1(); if(sssY){ y=kosY(nN,r2()); bp=max(dot(nN,y),0.)/PI; }
    else { bool kat=z<Fc; float aa=kat?ac:a; bool spe=kat||r1()<ps; if(spe){ vec3 H=vndf(V,N,aa,r2()); y=reflect(-V,H); } else y=kosY(N,r2()); float nl=dot(N,y); if(nl<=0.||dot(ng,y)<=0.) break; vec3 H=normalize(V+y); float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.); vec3 F=F0+(1.-F0)*pow(1.-vh,5.); float pd=nl/PI,pp=D_(nh,a)*G1(nv,a)/(4.*nv),pc=D_(nh,ac)*G1(nv,ac)/(4.*nv);
      if(kat){ T*=G1(nl,ac); } else if(spe){ T*=F*G1(nl,a)/ps; } else { T*=dif*(1.-F)/(1.-ps); } bp=mix(mix(pd,pp,ps),pc,Fc); if(aa<.0012&&spe) bp=max(bp,1e6); }
    o=oy; oncP=oy; d=y;
    if(s>2){ float q=min(.95,karst(T)); if(r1()>q) break; T/=q; }
    if(karst(T)<1e-4) break;
  } return L; }

layout(location=0) out vec4 oR; layout(location=1) out vec4 oA; layout(location=2) out vec4 oN;
void main(){ uvec2 q=uvec2(gl_FragCoord.xy); gT=uvec2(ik(uvec3(q,uint(uKare)*7u+3u)),(ik(uvec3(q.yx,uint(uKare)+91u))<<1u)|1u); vec3 R=vec3(0.),A=vec3(0.),N=vec3(0.); float K=0.,D=0.; gBit=BITIS;
  for(int i=0;i<uSpp;i++){ vec2 u=r2(),j=vec2(u.x<.5?sqrt(2.*u.x)-1.:1.-sqrt(2.-2.*u.x),u.y<.5?sqrt(2.*u.y)-1.:1.-sqrt(2.-2.*u.y)); vec2 s=(gl_FragCoord.xy+j*.85)/uBoy*2.-1.; s.x*=uBoy.x/uBoy.y; s=(s+uKay)*uMer.x; vec3 d=normalize(uKI+uKS*s.x+uKY*s.y); vec3 o=uKG;
    if(uMer.y>0.){ vec3 h=uKG+d*(uMer.z/dot(d,uKI)); vec2 v=r2(); float r=sqrt(v.x),a=v.y*TAU; if(uMer.w>2.5){ float k=TAU/uMer.w,b=mod(a,k)-k*.5; r*=cos(k*.5)/cos(b); } o+=uKS*(r*cos(a)*uMer.y)+uKY*(r*sin(a)*uMer.y); d=normalize(h-o); }
    vec3 a,n; float dd; vec3 c=yolIzle(o,d,a,n,dd); if(any(isnan(c))||any(isinf(c))) c=vec3(0.); R+=c; float l=log2(1.+isikl(c)); K+=l*l; D+=l; A+=a; N+=n; }
  oR=vec4(R,float(uSpp)); oA=vec4(A,K); oN=vec4(N,D); }
`,
  // ---------- hazır malzemeler ----------
  malz: `
float lodu(float dokuPxBirim){ return max(0.,log2(gPx*dokuPxBirim)); }   // dokunun 1 birime düşen pikseli
vec3 kabar(vec3 n,vec3 g){ return normalize(n-(g-n*dot(g,n))); }
#define EGIM(F,p,e) (vec3(F((p)+vec3(e,0,0))-F((p)-vec3(e,0,0)),F((p)+vec3(0,e,0))-F((p)-vec3(0,e,0)),F((p)+vec3(0,0,e))-F((p)-vec3(0,0,e)))/(2.*(e)))
void mAltin(inout Mal m,float p){ m.r=vec3(1.,.72,.31); m.m=1.; m.p=p; }
void mPirinc(inout Mal m,float p){ m.r=vec3(.93,.66,.30); m.m=1.; m.p=p; }
void mCelik(inout Mal m,float p){ m.r=vec3(.66,.67,.68); m.m=1.; m.p=p; }
void mGumus(inout Mal m,float p){ m.r=vec3(.95,.93,.89); m.m=1.; m.p=p; }
void mBakir(inout Mal m,float p){ m.r=vec3(.94,.52,.36); m.m=1.; m.p=p; }
// ahşap: x boyunca damar. ton: açık/koyu renkler. Dönüş: yükseklik (kabartma için)
float damar(vec3 p){ vec3 q=p*vec3(.10,1.,1.); float e=fbm(q*1.1+3.,3)*1.6; float r=length(q.yz+vec2(e*.55,e*.35)-vec2(1.7,-6.2)); return r; }
float ahsapH(vec3 p){ float r=damar(p); float h=fract(r*3.2); h=smoothstep(0.,.75,h)*(1.-smoothstep(.80,1.,h)); float g=gur(p*vec3(2.2,60.,60.)); return h*.35+g*.5; }
void mAhsap(inout Mal m,vec3 p,vec3 a,vec3 b,float pur){ float r=damar(p),h=fract(r*3.2); h=smoothstep(0.,.8,h)*(1.-smoothstep(.84,1.,h)); float l=gur(p*vec3(1.6,42.,42.)),g=gur(p*vec3(3.5,130.,130.)),s=fbm(p*vec3(.12,.5,.5)+9.,3); float k=clamp(h*.62+l*.26+(s-.45)*.9,0.,1.); vec3 c=mix(a,b,k); c*=mix(1.,.62,smoothstep(.70,.93,g)*.8); m.r=c; m.p=pur+.12*l-.05*h; m.cila=.0; }
// deri: iki ölçekli hücre kabartması
float deriH(vec3 p){ vec2 a=vec2(hucre(p*9.),hucre(p*21.+5.)); return -(smoothstep(.0,.65,a.x)*.6+smoothstep(0.,.7,a.y)*.4); }
// kağıt lifi
float kagitH(vec3 p){ return fbm(p*vec3(40.,40.,40.),3); }
// mermer
vec3 mermerR(vec3 p,vec3 a,vec3 b){ float w=fbm(p*.9,4),v=abs(fbm(p*1.3+w*2.2,5)-.5); float d=smoothstep(.06,.0,v)*.8+smoothstep(.16,.0,v)*.25; return mix(a,b,clamp(d*(.35+w),0.,1.)); }
// dokuma kumaş yüksekliği (uv metre benzeri)
float dokumaH(vec2 u,float s){ vec2 q=u*s; float a=sin(q.x*PI),b=sin(q.y*PI),c=step(0.,sin(q.x*PI*.5+.1)*sin(q.y*PI*.5+.1)); return mix(a*a,b*b,c); }
`
};
