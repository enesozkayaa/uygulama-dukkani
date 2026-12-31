'use strict';
// CAMİ DENEMESİ: cami.js'i gündüz ışığında gösterir (yakın çekim ve güneş açısı denemek için en kısa örnek).
// --gunes "yön derecesi,yükseklik"  --bak "x,y,z,hx,hy,hz,aci"  --gece 0…1
Studyo.sahne('cami-deneme', A => {
  const [ga, gy] = String(A.gunes || '-48,34').split(',').map(x => +x * Math.PI / 180), b = String(A.bak || '-88,15,150,0,27,0,30').split(',').map(Number), gece = +(A.gece || 0);
  const yon = [Math.sin(ga) * Math.cos(gy), Math.sin(gy), Math.cos(ga) * Math.cos(gy)], al = Math.max(0, Math.min(1, gy / .6)), s = gece > .5 ? 0.0001 : 1;
  return {
    kamera: { yer: b.slice(0, 3), hedef: b.slice(3, 6), aci: b[6] || 30, diyafram: 0, odak: b.slice(3, 6) },
    isiklar: [{ tur: 'gunes', yon, aci: .27, renk: [8.4 * s, (5.0 + 2.9 * al) * s, (2.3 + 4.6 * al) * s], pay: 1 }],
    uzak: 700, kes: 12, sek: 5, adim: 260, adimG: 150, adimK: .92, bitis: .004,
    uniform: { uGun: yon, uGec: gece },
    film: { poz: gece > .5 ? .6 : -.55, kontrast: 1.12, doygun: 1.1, parlama: .05, vinyet: .2 },
    glsl: Cami.GLSL + `
uniform vec3 uGun; uniform float uGec;
vec3 ortam(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.50,.60,.72),vec3(.10,.24,.55),pow(smoothstep(0.,.9,y),.55)); c+=vec3(1.,.72,.42)*pow(max(dot(d,uGun),0.),12.)*.35; if(d.y<0.) c=vec3(.20,.19,.17); return c*mix(1.,.05,uGec)*.9; }
vec2 harita(vec3 p){ vec2 r=camiH(p); r.y+=40.; return bi(r,vec2(p.y,1.)); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ if(id>40) camiM(id-40,p,n,uGec,m); else { float t=min(abs(fract(p.x/1.4)-.5),abs(fract(p.z/1.4)-.5)); m.r=mix(vec3(.42,.39,.34),vec3(.55,.51,.45),h31(vec3(floor(p.xz/1.4+.0),2.)))*mix(1.,.6,smoothstep(.485,.5,max(abs(fract(p.x/1.4)-.5),abs(fract(p.z/1.4)-.5)))); m.p=.8; } }
` };
});
