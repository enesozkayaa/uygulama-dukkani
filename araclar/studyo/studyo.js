'use strict';
// =============================================================
// FOTOĞRAF STÜDYOSU - sahneyi kurar, ışıkları toplar, gürültüyü siler, filmi yıkar ve resmi kaydeder
// Kullanım: node cek.mjs --sahne kiblegah --w 640 --h 400 --spp 100 --cikti C:/…/deneme.jpg
// =============================================================
const Studyo = (() => {
  const S = {}, sahne = (ad, o) => { S[ad] = o; };
  const betik = u => new Promise((r, h) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = () => h(new Error('yüklenemedi ' + u)); document.head.append(s); });
  const resim = u => new Promise((r, h) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => h(new Error('resim yok ' + u)); i.src = u; });
  const tuval = (w, h, f) => { const t = document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d', { willReadFrequently: true }); f(c, w, h); return t; };
  const cik = (a, b) => a.map((x, i) => x - b[i]), ucu = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // Tuvaldeki şeklin (beyaz) kenarına uzaklık: içeride eksi. Birim: piksel
  function uzaklik(t) {
    const w = t.width, h = t.height, v = t.getContext('2d').getImageData(0, 0, w, h).data, B = 1e20;
    const bir = (f, n, d, V, Z) => { let k = 0; V[0] = 0; Z[0] = -B; Z[1] = B; for (let q = 1; q < n; q++) { let s; do { const r = V[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= Z[k] && --k > -1); k++; V[k] = q; Z[k] = s; Z[k + 1] = B; } k = 0; for (let q = 0; q < n; q++) { while (Z[k + 1] < q) k++; d[q] = (q - V[k]) ** 2 + f[V[k]]; } };
    const edt = g => { const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), V = new Int32Array(n), Z = new Float64Array(n + 1); for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; bir(f, h, d, V, Z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; } for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; bir(f, w, d, V, Z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; } return g; };
    const a = new Float64Array(w * h), b = new Float64Array(w * h); for (let i = 0; i < w * h; i++) { const c = v[i * 4] / 255; a[i] = c <= 0 ? B : c >= 1 ? 0 : Math.max(0, 0.5 - c) ** 2; b[i] = c >= 1 ? B : c <= 0 ? 0 : Math.max(0, c - 0.5) ** 2; }
    edt(a); edt(b); const o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) o[i] = Math.sqrt(a[i]) - Math.sqrt(b[i]); return { w, h, veri: o };
  }

  const TAM = GLSL.bas + 'void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.); }';
  function program(gl, fs) {
    const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, TAM], [gl.FRAGMENT_SHADER, fs]].map(([t, k]) => { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const g = (gl.getShaderInfoLog(sh[0]) || '') + (gl.getShaderInfoLog(sh[1]) || '') + (gl.getProgramInfoLog(p) || ''), L = fs.split('\n'); if (!g) throw new Error('TEKRAR: derleme yarım kaldı'); const y = g.replace(/ERROR: 0:(\d+):([^\n]*)/g, (m, n, k) => `SATIR ${n}: ${k}\n    » ${(L[n - 1] || '').slice(0, 260)}`); throw new Error('GLSL: ' + y.slice(0, 2600)); }
    const u = {}; let b = 0; gl.useProgram(p); for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), ad = a.name.replace(/\[0\]$/, ''), y = gl.getUniformLocation(p, a.name); u[ad] = { y, t: a.type, n: a.size, b: a.type === gl.SAMPLER_2D ? b++ : -1 }; if (u[ad].b >= 0) gl.uniform1i(y, u[ad].b); }
    return { p, u };
  }
  function ver(gl, P, d) {
    gl.useProgram(P.p); for (const k in d) { const a = P.u[k], v = d[k]; if (!a) continue; if (a.b >= 0) { gl.activeTexture(gl.TEXTURE0 + a.b); gl.bindTexture(gl.TEXTURE_2D, v); continue; }
      switch (a.t) { case gl.FLOAT: a.n > 1 ? gl.uniform1fv(a.y, v) : gl.uniform1f(a.y, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(a.y, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(a.y, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(a.y, v); break; case gl.INT: case gl.BOOL: gl.uniform1i(a.y, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(a.y, false, v); break; default: throw new Error('uniform türü ' + k); } }
  }
  function dokuYap(gl, d) {
    if (d.sdf) d = { ...uzaklik(d.sdf), tek: true, ters: true };
    const t = gl.createTexture(), r = d.resim || d, veri = d.veri; gl.bindTexture(gl.TEXTURE_2D, t);
    if (veri) { let v = veri; if (d.ters) { v = new Float32Array(veri.length); for (let y = 0; y < d.h; y++) v.set(veri.subarray(y * d.w, (y + 1) * d.w), (d.h - 1 - y) * d.w); } gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, d.w, d.h, 0, gl.RED, gl.FLOAT, v); }
    else { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, d.srgb === false ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, r); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }
    const mip = !veri && d.mip !== false; if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const s = d.tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, s); return t;
  }
  function hedef(gl, w, h, n) {
    const f = gl.createFramebuffer(), t = []; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (let i = 0; i < n; i++) { const d = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, d); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, d, 0); t.push(d); }
    gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return { f, t, w, h };
  }

  // Gürültü silme: aynı yüzeydeki komşuları, yalnız gürültü kadar karıştırır (doku ve keskinlik korunur)
  const SIL_FS = GLSL.bas + `uniform sampler2D tR,tA,tN,tH; uniform int uAd,uIlk; uniform float uGuc; layout(location=0) out vec4 o;
    vec3 nm(ivec2 p,out float se){ vec4 r=texelFetch(tR,p,0),a=texelFetch(tA,p,0),n=texelFetch(tN,p,0); float k=1./r.w; float v=max(0.,a.w*k-(n.w*k)*(n.w*k)); se=sqrt(v*k); return r.rgb*k/(a.rgb*k+.03); }
    vec3 al(ivec2 p){ return texelFetch(tH,p,0).rgb; }
    void main(){ ivec2 p=ivec2(gl_FragCoord.xy),b=textureSize(tR,0); float se; vec3 c0=nm(p,se); if(uIlk==0) c0=al(p); float kn=1./texelFetch(tR,p,0).w; vec3 A=texelFetch(tA,p,0).rgb*kn,N=texelFetch(tN,p,0).rgb*kn; float s2=0.; // komşu hatasını da say
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float q; nm(clamp(p+ivec2(x,y),ivec2(0),b-1),q); s2+=q/9.; } float sg=uGuc*s2*3.2+1e-5; float l0=log2(1.+dot(c0*(A+.03),vec3(.2126,.7152,.0722)));
      vec3 t=vec3(0.); float W=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ ivec2 q=p+ivec2(x,y)*uAd; if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,b))) continue; float e; vec3 c=nm(q,e); if(uIlk==0) c=al(q); float k=1./texelFetch(tR,q,0).w; vec3 a=texelFetch(tA,q,0).rgb*k,n=texelFetch(tN,q,0).rgb*k; float l=log2(1.+dot(c*(a+.03),vec3(.2126,.7152,.0722))); vec2 d=vec2(x,y); float w=exp(-dot(d,d)*.35)*exp(-abs(l-l0)/sg)*exp(-dot(a-A,a-A)*60.)*exp(-dot(n-N,n-N)*14.); t+=c*w; W+=w; } o=vec4(t/W,1.); }`;
  const CARP_FS = GLSL.bas + `uniform sampler2D tR,tA,tH; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 a=texelFetch(tA,p,0); float k=1./texelFetch(tR,p,0).w; o=vec4(texelFetch(tH,p,0).rgb*(a.rgb*k+.03),1.); }`;
  const KUC_FS = GLSL.bas + `uniform sampler2D tH; uniform vec2 uB; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*2.*uB; vec3 c=texture(tH,u).rgb*4.; for(int i=0;i<4;i++){ vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.); c+=texture(tH,u+d*uB*1.5).rgb; } o=vec4(min(c/8.,vec3(80.)),1.); }`;
  const BUY_FS = GLSL.bas + `uniform sampler2D tH,tK; uniform vec2 uB,uC; uniform float uG; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*uC; vec3 c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7853982; c+=texture(tH,u+vec2(cos(a),sin(a))*uB*1.4).rgb*(i%2==0?1.:.7); } o=vec4(c/6.8*uG+texelFetch(tK,ivec2(gl_FragCoord.xy),0).rgb,1.); }`;
  // Film: pozlama, ışık halesi, renk, ton eğrisi, kenar karartma, ince gren
  const FILM_FS = GLSL.bas + GLSL.arac + `uniform sampler2D tH,tP; uniform vec2 uBoy; uniform float uPar,uKon,uDoy,uVin,uGren,uKay; uniform vec3 uPoz,uGolge,uIsikr; out vec4 o;
    vec3 egri(vec3 x){ vec3 x2=x*x,x4=x2*x2; return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; }
    vec3 ton(vec3 c){ const mat3 G=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
      c=G*c; c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.); c=egri(c); c=pow(max(c,0.),vec3(uKon)); float l=isikl(c); c=mix(vec3(l),c,uDoy);
      const mat3 T=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return clamp(T*c,0.,1.); }
    void main(){ vec2 v=gl_FragCoord.xy/uBoy,q=v-.5; vec3 c; for(int i=0;i<3;i++){ vec2 k=.5+q*(1.+uKay*float(i-1)); c[i]=texture(tH,k)[i]; } c=mix(c,texture(tP,v).rgb,uPar); c*=uPoz; vec2 e=q; e.x*=uBoy.x/uBoy.y*.8; c*=1.-uVin*smoothstep(.1,1.1,length(e)*1.25); c=ton(c); float l=isikl(c); c=mix(c*uGolge,c*uIsikr,smoothstep(0.,1.,l)); gT=uvec2(ik(uvec3(uvec2(gl_FragCoord.xy),11u)),7u); float g=(r1()+r1()-1.)*uGren*(1.-abs(l*1.6-.7)); o=vec4(clamp(c+g+(r1()-.5)/255.,0.,1.),1.); }`;

  async function is(A = {}) {
    const ad = A.sahne; if (!S[ad]) await betik('sahneler/' + ad + '.js'); const s = typeof S[ad] === 'function' ? await S[ad](A) : S[ad]; if (!s) throw new Error('sahne yok: ' + ad);
    const w = +(A.w || s.w || 1280), h = +(A.h || s.h || 800), spp = +(A.spp || s.spp || 1000), sure = +(A.sure || 240) * 1000;
    const t = document.getElementById('t'); t.width = w; t.height = h; const gl = t.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false }); for (const e of ['EXT_color_buffer_float', 'OES_texture_float_linear', 'EXT_float_blend']) if (!gl.getExtension(e)) throw new Error('eksik: ' + e);
    const D = {}; if (s.dokular) { const d = await s.dokular({ tuval, resim, uzaklik }); for (const k in d) D[k] = dokuYap(gl, d[k]); }
    const T0 = performance.now(), P = program(gl, GLSL.bas + `#define ADIM ${s.adim || 220}\n#define ADIMG ${s.adimG || 140}\n#define ADIMK ${(s.adimK || 0.9).toFixed(3)}\n#define BITIS ${(s.bitis || 0.0006).toFixed(6)}\n` + GLSL.arac + GLSL.iz.replace(A.derinlik ? 'D+=l;' : '\r', 'D+=1./max(dd,1e-3);').replace('layout(location=0)', '\n//SAHNE\n' + GLSL.malz + s.glsl + '\nlayout(location=0)'));
    // kamera
    const k = { ...s.kamera, ...(A.kamera || {}) }, I = nor(cik(k.hedef, k.yer)), sg = nor(ucu(I, k.ust || [0, 1, 0])), yk = ucu(sg, I), od = typeof k.odak === 'number' ? k.odak : Array.isArray(k.odak) ? nok(cik(k.odak, k.yer), I) : nok(cik(k.hedef, k.yer), I);
    const L = (typeof s.isiklar === 'function' ? s.isiklar(A) : s.isiklar) || [], uIs = new Float32Array(96 * 4); let top = 0; const guc = L.map(i => { const l = i.renk[0] * .3 + i.renk[1] * .6 + i.renk[2] * .1, a = i.tur === 'levha' ? 4 * Math.hypot(...ucu(i.u, i.v)) : i.tur === 'kure' ? Math.PI * i.r * i.r * 4 : 40; const g = i.pay ?? Math.sqrt(l * a); top += g; return g; });
    L.forEach((i, n) => { const o = n * 16, gz = i.gor === false ? 0 : 1; if (i.tur === 'levha') { uIs.set([0, ...i.m, ...i.u, gz, ...i.v, i.tek === false ? 0 : 1, ...i.renk], o); } else if (i.tur === 'kure') uIs.set([1, ...i.m, i.r, 0, 0, gz, 0, 0, 0, 0, ...i.renk], o); else { const c = Math.cos((i.aci || 0.5) * Math.PI / 180), kk = 2 * Math.PI * (1 - c); uIs.set([2, ...nor(i.yon), c, 0, 0, gz, 0, 0, 0, 0, ...i.renk.map(x => x / kk)], o); } uIs[o + 15] = guc[n] / top; });
    const U = { ...D, uBoy: [w, h], uKG: k.yer, uKI: I, uKS: sg, uKY: yk, uMer: [Math.tan(k.aci * Math.PI / 360), k.diyafram || 0, od, k.kanat || 0], uKay: k.kay || [0, 0], uKes: s.kes ?? 12, uSis: s.sis || 0, uSisG: s.sisG ?? 0.5, uSisR: s.sisR || [1, 1, 1], uUzak: s.uzak || 200, uIsN: L.length, uIs, uSek: A.derinlik ? 1 : +(A.sek || s.sek || 8), ...(s.uniform || {}) };
    const H = hedef(gl, w, h, 3), px = new Float32Array(4); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST);
    let n = 0, kare = +(A.tohum || 0) * 100000, adet = 1, bas = 0, der = 0; ver(gl, P, U);
    while (n < spp && (!bas || performance.now() - bas < sure)) { const a = performance.now(); ver(gl, P, { uKare: kare++, uSpp: adet, ...(s.kare ? s.kare(kare) : {}) }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); n += adet; const g = performance.now() - a; if (!der) { der = performance.now() - T0; bas = performance.now(); } else { if (g < 110 && adet < 64) adet *= 2; else if (g > 450 && adet > 1) adet = Math.max(1, adet >> 1); } adet = Math.min(adet, Math.max(1, spp - n)); if (kare % 8 === 0) await new Promise(r => setTimeout(r, 0)); }
    const iz = performance.now() - bas; gl.disable(gl.BLEND);
    // --derinlik 1: renk yerine derinlik haritası (yakın = açık renk). Dükkandaki "canlı kapak" bununla resmi 3 boyutlu oynatır.
    if (A.derinlik) {
      const v = new Float32Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, H.f); gl.readBuffer(gl.COLOR_ATTACHMENT2); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, v); gl.readBuffer(gl.COLOR_ATTACHMENT0);
      const y = new Float32Array(w * h); for (let i = 0; i < y.length; i++) y[i] = v[i * 4 + 3] / n; const sr = Float32Array.from(y).sort(), al = sr[sr.length * .01 | 0], us = sr[sr.length * .995 | 0];
      const c = tuval(w, h, c2 => { const d = c2.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = 255 * Math.min(1, Math.max(0, (y[(h - 1 - j) * w + i] - al) / (us - al || 1))), o = (j * w + i) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = q; d.data[o + 3] = 255; } c2.putImageData(d, 0, 0); });
      if (A.cikti) kaydet(A.cikti, c.toDataURL(/webp$/.test(A.cikti) ? 'image/webp' : 'image/png', +(A.nitelik || .9))); return `${ad} derinlik ${w}x${h} | en yakın ${(1 / us).toFixed(2)} | en uzak ${(1 / al).toFixed(2)}`;
    }
    // gürültü sil
    let a = hedef(gl, w, h, 1), b = hedef(gl, w, h, 1); const PS = program(gl, SIL_FS), PC = program(gl, CARP_FS), cz = f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : w, f ? f.h : h); gl.drawArrays(gl.TRIANGLES, 0, 3); }, gc = A.silme != null ? +A.silme : s.silme ?? 0.6; let ilk = 1;
    for (const ad of gc > 0 ? [1, 2, 4, 8] : [1]) { ver(gl, PS, { tR: H.t[0], tA: H.t[1], tN: H.t[2], tH: a.t[0], uAd: ad, uIlk: ilk, uGuc: gc || 1e-6 }); cz(b);[a, b] = [b, a]; ilk = 0; } ver(gl, PC, { tR: H.t[0], tA: H.t[1], tH: a.t[0] }); cz(b); const son = b;
    if (A.ham || s.ham) { const v = new Float32Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, son.f); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, v); if (s.ham) return s.ham({ v, w, h, n, tuval, A }); window.HAM = { v, w, h }; }
    // hale (mercek parlaması): çok ölçekli bulanıklık
    const K = [], PK = program(gl, KUC_FS), PB = program(gl, BUY_FS), PF = program(gl, FILM_FS); let q = son; for (let i = 0; i < 7 && Math.min(q.w, q.h) > 8; i++) { const y = hedef(gl, q.w >> 1, q.h >> 1, 1); ver(gl, PK, { tH: q.t[0], uB: [1 / q.w, 1 / q.h] }); cz(y); K.push(y); q = y; }
    let u = K[K.length - 1]; for (let i = K.length - 2; i >= 0; i--) { const y = hedef(gl, K[i].w, K[i].h, 1); ver(gl, PB, { tH: u.t[0], tK: K[i].t[0], uB: [1 / u.w, 1 / u.h], uC: [1 / y.w, 1 / y.h], uG: 1 }); cz(y); u = y; }
    const f = { ...(s.film || {}), ...(A.film || {}) }, p = Math.pow(2, +(A.poz ?? f.poz ?? 0)), sc = f.sicak || 0; ver(gl, PF, { tH: son.t[0], tP: u.t[0], uBoy: [w, h], uPar: (f.parlama ?? 0.06) / K.length * 1.0, uKon: f.kontrast ?? 1.2, uDoy: f.doygun ?? 1.22, uVin: f.vinyet ?? 0.35, uGren: f.gren ?? 0.018, uKay: f.renkKay ?? 0.0006, uPoz: [p * (1 + sc), p, p * (1 - sc)], uGolge: f.golge || [1, 1, 1], uIsikr: f.isik || [1, 1, 1] }); cz(null);
    const e = gl.getError(); if (e) console.warn('gl hatası', e);
    if (A.cikti) kaydet(A.cikti, t.toDataURL(/png$/.test(A.cikti) ? 'image/png' : 'image/jpeg', +(A.nitelik || 0.92)));
    return `${ad} ${w}x${h} ${n} örnek | derleme ${der | 0} ms | çizim ${(iz / 1000).toFixed(1)} sn (${(iz / n).toFixed(1)} ms/örnek)`;
  }
  return { sahne, is, tuval, resim, uzaklik };
})();
