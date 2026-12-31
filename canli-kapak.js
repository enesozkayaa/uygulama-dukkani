// =============================================================
// Canlı kapak: kapak fotoğrafını 3 boyutlu gibi, hafifçe oynatır.
// Her kapağın bir derinlik haritası var (derinlik/<repo>.webp: açık renk = yakın, koyu = uzak).
// Sayfayı kaydırınca, telefonu eğince (Android) ya da fareyi gezdirince kamera birkaç santim kaymış gibi olur:
// yakındaki eşyalar çok, arkadakiler az oynar. WebGL yoksa ya da harita inmezse resim olduğu gibi durur.
// Harita çıkarma: araclar/studyo → node cek.mjs --sahne AD --derinlik 1 --w 640 --h 400 --spp 16 --cikti …
// =============================================================
const CanliKapak = (() => {
  const BUYUT = 1.035;            // resim bu kadar büyük çizilir; kayınca kenarda boşluk kalmasın (style.css'teki ölçekle aynı)
  const GUC = 0.017;              // en yakın ile en uzak arasındaki en büyük kayma (genişliğin oranı)
  const DINLEN = 15000;           // bu kadar süre dokunulmazsa durur (pil gitmesin)
  const VS = '#version 300 es\nin vec2 a; out vec2 u; void main(){ u=vec2(a.x,1.-a.y); gl_Position=vec4(a*2.-1.,0.,1.); }';
  const FS = `#version 300 es
precision highp float; uniform sampler2D r,d; uniform vec2 k; uniform float b; in vec2 u; out vec4 o;
void main(){ vec2 m=(u-.5)/b+.5, p=m; float q=1., h=0., s=1./20.;
  // yakından uzağa doğru ara: ilk rastlanan yüzey görünür (öndeki arkadakini örter)
  for(int i=0;i<=20;i++){ p=m+k*(q-.45); h=texture(d,p).r; if(h>=q) break; q-=s; }
  for(int i=0;i<5;i++){ s*=.5; q+= h>=q ? s : -s; p=m+k*(q-.45); h=texture(d,p).r; }
  o=vec4(texture(r,p).rgb,1.); }`;
  const kartlar = new Set(), dokular = new Map();
  let gl = null, tuval, yer, dongu = 0, sonHareket = 0, sonKare = 0;
  const hedef = { x: 0, y: 0 }, simdi = { x: 0, y: 0 };
  let egim0 = null;

  function kur() {
    if (gl !== null) return gl;
    gl = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return gl;
    tuval = document.createElement('canvas');
    const g = tuval.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!g) return gl;
    const p = g.createProgram();
    [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(([t, y]) => { const s = g.createShader(t); g.shaderSource(s, y); g.compileShader(s); g.attachShader(p, s); });
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return gl;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    yer = {}; ['r', 'd', 'k', 'b'].forEach(a => { yer[a] = g.getUniformLocation(p, a); });
    g.uniform1i(yer.r, 0); g.uniform1i(yer.d, 1); g.uniform1f(yer.b, BUYUT);
    tuval.addEventListener('webglcontextlost', () => { gl = false; kartlar.forEach(k => k.cizim.remove()); kartlar.clear(); dokular.clear(); });
    gl = g;
    addEventListener('scroll', uyan, { passive: true });
    addEventListener('resize', uyan);
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; hedef.x = e.clientX / innerWidth * 2 - 1; hedef.y = e.clientY / innerHeight * 2 - 1; uyan(); });
    // iPhone izin sormadan eğim vermez; orada kaydırma ve kendi salınımı yeter
    addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      if (!egim0) egim0 = { x: e.gamma, y: e.beta };
      egim0.x += (e.gamma - egim0.x) * .01; egim0.y += (e.beta - egim0.y) * .01;      // tutuş değişince yavaşça alış
      const x = Math.max(-1, Math.min(1, (e.gamma - egim0.x) / 16)), y = Math.max(-1, Math.min(1, (e.beta - egim0.y) / 16));
      if (Math.abs(x - hedef.x) + Math.abs(y - hedef.y) > .04) uyan();
      hedef.x = x; hedef.y = y;
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) uyan(); });
    return gl;
  }

  function doku(resim) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, resim); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  const gorucu = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(x => { const k = x.target._canli; if (k) { k.gorunur = x.isIntersecting; if (k.gorunur) uyan(); } }), { rootMargin: '80px' }) : null;

  // kapak: resmi saran kutu, resim: yüklenmiş <img>, ad: depo adı
  async function ekle(kapak, resim, ad, harita) {
    if (!gorucu || !kur()) return;
    try {
      if (!dokular.has(ad)) {
        const d = new Image(); d.src = harita; await Promise.all([d.decode(), resim.decode()]);
        if (!gl) return;
        if (!dokular.has(ad)) dokular.set(ad, [doku(resim), doku(d)]);
      }
    } catch (x) { return; }                                                             // harita yoksa düz resim kalır
    if (!kapak.isConnected || !gl) return;
    const cizim = document.createElement('canvas'); cizim.className = 'canli';
    const k = { kapak, cizim, c: cizim.getContext('2d', { alpha: false }), ad, gorunur: false, faz: kartlar.size * 1.7 };
    kapak._canli = k; kartlar.add(k); gorucu.observe(kapak);
    ciz(k, performance.now()); resim.after(cizim); uyan();
  }

  function uyan() { sonHareket = performance.now(); if (!dongu && kartlar.size && !document.hidden) dongu = requestAnimationFrame(kare); }

  function ciz(k, t) {
    const kutu = k.kapak.getBoundingClientRect(), o = Math.min(devicePixelRatio || 1, 2), w = Math.round(kutu.width * o), h = Math.round(kutu.height * o);
    if (!w || !h) return;
    if (k.cizim.width !== w || k.cizim.height !== h) { k.cizim.width = w; k.cizim.height = h; }
    if (tuval.width < w || tuval.height < h) { tuval.width = Math.max(w, tuval.width); tuval.height = Math.max(h, tuval.height); }
    const s = Math.min(1, Math.max(0, 1 - (t - sonHareket - DINLEN + 3000) / 3000));   // dururken yavaşça sakinleş
    const kay = (kutu.top + kutu.height / 2) / innerHeight * 2 - 1;
    const sinir = q => Math.max(-1, Math.min(1, q));
    const x = sinir(simdi.x * .8 + Math.sin(t / 1900 + k.faz) * .45 * s), y = sinir(simdi.y * .5 + sinir(kay) * .7 + Math.sin(t / 2500 + k.faz * 2) * .2 * s);
    const [r, d] = dokular.get(k.ad);
    gl.viewport(0, tuval.height - h, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, d);
    gl.uniform2f(yer.k, x * GUC, y * GUC);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    k.c.drawImage(tuval, 0, 0, w, h, 0, 0, w, h);
  }

  function kare(t) {
    dongu = 0;
    if (!gl || document.hidden) return;
    if (t - sonKare > 24) {
      sonKare = t;
      simdi.x += (hedef.x - simdi.x) * .14; simdi.y += (hedef.y - simdi.y) * .14;
      kartlar.forEach(k => {
        if (!k.kapak.isConnected) { gorucu.unobserve(k.kapak); kartlar.delete(k); return; }   // arama/filtre kartı kaldırdı
        if (k.gorunur) ciz(k, t);
      });
    }
    if (kartlar.size && t - sonHareket < DINLEN) dongu = requestAnimationFrame(kare);
  }

  return { ekle };
})();
