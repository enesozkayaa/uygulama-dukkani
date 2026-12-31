'use strict';
// Küçük Kâbe (saydam zemin): Hacerülesved köşesinden, hafif yukarıdan. maske=1 → saydamlık
Studyo.sahne('kabe', async A => { const O = Ortak, m = +A.maske ? 1 : 0, [kis, dok] = await Promise.all([Studyo.resim(O.KISVE), Studyo.resim(O.DOKUMA)]); return {
  w: 512, h: 512, kamera: { yer: [38, 21, 31], hedef: [0, 6.1, 0], aci: 22.5 }, uzak: 300, sek: 6, kes: 10, adimK: .8, bitis: .002, adim: 260, silme: m ? 0 : .3, ham: O.duz(m ? 1 : 1.5), uniform: { uM: m },
  isiklar: [{ tur: 'levha', m: [6, 40, 46], u: [14, 0, -6], v: [0, 8, 6], renk: [7, 6.6, 6], gor: false }, { tur: 'levha', m: [52, 26, -14], u: [2, 0, 12], v: [0, 10, 0], renk: [2.6, 2.7, 3], gor: false }],
  dokular: () => ({ dKis: { resim: kis, srgb: false }, dDok: { resim: dok, srgb: false, tekrar: true } }),
  glsl: `uniform int uM; ${O.KABE_GLSL}
vec3 ortam(vec3 d){ return uM==1?vec3(0.):mix(vec3(.16),vec3(.75,.76,.8),smoothstep(-.3,1.,d.y)); }
vec2 harita(vec3 p){ return vec2(max(kabeD(p)*.8,-p.y),1.); }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ if(uM==1){ m.r=vec3(-1.); m.e=vec3(1.); return; } vec3 ek; kabeM(p,n,1.,m,ek); m.r*=1.35; m.N=normalize(n+ek*.8); }` }; });
