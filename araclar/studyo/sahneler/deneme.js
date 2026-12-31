Studyo.sahne('deneme', {
  kamera: { yer: [0, 3.2, 9], hedef: [0, 0.9, 0], aci: 32, diyafram: 0.12, odak: [0, 0.9, 1] },
  isiklar: [{ tur: 'levha', m: [-5, 6, 3], u: [1.6, 0, 1.2], v: [0.6, 1.4, -0.8], renk: [14, 12.6, 10.5], tek: false }, { tur: 'levha', m: [6, 3, 2], u: [0, 0, 1.4], v: [0, 1.6, 0], renk: [2.2, 3, 4], tek: false }, { tur: 'kure', m: [2.4, 0.5, 2.2], r: 0.12, renk: [60, 34, 12] }],
  film: { poz: 0 },
  glsl: `
vec3 ortam(vec3 d){ return mix(vec3(.05,.055,.07),vec3(.16,.17,.2),d.y*.5+.5); }
vec2 harita(vec3 p){ vec2 r=vec2(p.y,1.); r=bi(r,vec2(kure(p-vec3(-2.3,1.,0.),1.),2.)); r=bi(r,vec2(kutu(p-vec3(2.5,.8,-.4),vec3(.8),.12),3.)); r=bi(r,vec2(kure(p-vec3(0.,.75,1.4),.75),5.)); if(!gCamsiz) r=bi(r,vec2(kure(p-vec3(-.2,1.1,-1.6),1.1),4.)); r=bi(r,vec2(simit(p-vec3(1.5,.16,2.4),.5,.16),6.)); return r; }
void malzeme(int id,vec3 p,vec3 n,vec3 v,inout Mal m){ if(id==1){ mAhsap(m,p.xyz,vec3(.42,.22,.10),vec3(.16,.07,.03),.32); m.N=kabar(n,EGIM(ahsapH,p,.002)*.004); } else if(id==2) mAltin(m,.16); else if(id==3){ m.r=vec3(.45,.03,.04); m.p=.45; m.cila=1.; m.cilaP=.04; } else if(id==4){ m.cam=1.; m.r=vec3(1.); m.n=1.5; m.p=0.; m.sog=vec3(.12,.03,.05); } else if(id==5){ m.r=vec3(.9,.5,.15); m.p=.12; m.sss=.12; m.sssR=vec3(.97,.75,.28); } else mCelik(m,.25); }
` });
