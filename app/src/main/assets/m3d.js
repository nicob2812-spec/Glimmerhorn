'use strict';
// ================= Eigene 3D-Modelle =================
// Alles hier ist selbst gebaut: Körper aus Kästen und Drehkörpern, zu Figuren mit Gelenken zusammengesetzt und im Code bewegt.
// Die alten Zeichenfunktionen (drawKnight, drawMonster ...) werden in der 3D-Ansicht abgefangen: statt Pixel zu malen,
// melden sie ein Modell an der Stelle an, an der sie gemalt hätten. Farben kommen aus dem Spiel (Rüstung, Paletten, Sprites).
const M3D = (() => {
  const gl = TP.gl, X = { n: 0 };
  if (!gl) { X.claims = () => false; X.shadows = X.draw = () => {}; return X; }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('m3d shader', gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute vec2 e;uniform mat4 m;uniform mat4 w;uniform vec3 pal[9];uniform float gs[9];uniform float t;uniform mediump vec4 fx;uniform vec3 eye;uniform float by;uniform vec3 shv;varying vec3 vK;varying vec3 vN;varying vec3 vV;varying vec3 vE;varying vec3 vT;void main(){vT=p;vec4 q=w*vec4(p,1.);q.x+=sin(t*1.3+q.x*.7+q.z*.3)*.07*e.y;if(shv.z>.5&&fx.y>.5){float dd=q.y-e.x;q.x+=shv.x*dd;q.z+=shv.y*dd;q.y=e.x+.05;}vN=normalize((w*vec4(n,0.)).xyz);vV=normalize(eye-q.xyz);float ao=mix(.66,1.,clamp((q.y-by)/.5,0.,1.));int si=shv.z>.5?8:int(e.x+.5);vK=pal[si]*c;gl_Position=m*q;vE=vec3(gl_Position.w,ao,gs[si]);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;\n#ifdef GL_FRAGMENT_PRECISION_HIGH\nvarying highp vec3 vT;\n#else\nvarying vec3 vT;\n#endif\nuniform sampler2D nz;uniform vec3 fog;uniform vec2 fr;uniform vec4 cut;uniform vec4 fx;uniform vec3 sun;varying vec3 vK;varying vec3 vN;varying vec3 vV;varying vec3 vE;void main(){float ck=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.);if(fx.y>.5){gl_FragColor=vec4(0.,0.,0.,.3);return;}float vD=vE.x;if(fx.z<.99&&ck<1.)discard;if(fx.w>.5&&vD>fr.y)discard;if(fx.w>.5&&vD<cut.w&&distance(gl_FragCoord.xy,cut.xy)<cut.z*(ck<1.?1.:.82))discard;vec3 N=normalize(vN);vec3 V=normalize(vV);float nv=max(dot(N,V),0.);float rim=pow(1.-nv,3.)*.24;float d=max(dot(N,sun),0.);vec3 li=mix(vec3(.47,.45,.46),vec3(.66,.72,.8),N.y*.5+.5)+vec3(.6,.55,.45)*d+rim;float sp=pow(max(dot(N,normalize(sun+V)),0.),26.)*vE.z;vec2 tu=vT.xy+vT.zz*vec2(.53,.71);float g=(texture2D(nz,tu*1.7).r-.5)*.2+(texture2D(nz,tu*7.).g-.5)*.16;vec3 col=vK*(1.+g)*li*vE.y+vec3(1.,.95,.85)*sp*(1.+g*2.);col=mix(col,vec3(1.),fx.x);float f=clamp((vD-fr.x)/(fr.y-fr.x),0.,1.);gl_FragColor=vec4(mix(col,fog,f),1.);}'));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error("m3d link", gl.getProgramInfoLog(prog)); X.claims = () => false; X.shadows = X.draw = () => {}; return X; }
  const U = {}, A = {}; for (const n of ['m', 'w', 'pal', 'sun', 't', 'fx', 'fog', 'fr', 'cut', 'eye', 'by', 'shv', 'gs', 'nz']) U[n] = gl.getUniformLocation(prog, n); for (const n of ['p', 'n', 'c', 'e']) A[n] = gl.getAttribLocation(prog, n);
  X.ok = true;

  // ---------- Geometrie ----------
  const WHITE = [1, 1, 1];
  function tri(v, a, b, c, o, col, slot, sw) {
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nx * ((a[0] + b[0] + c[0]) / 3 - o[0]) + ny * ((a[1] + b[1] + c[1]) / 3 - o[1]) + nz * ((a[2] + b[2] + c[2]) / 3 - o[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
    for (const q of [a, b, c]) v.push(q[0], q[1], q[2], nx, ny, nz, col[0], col[1], col[2], slot, sw ? sw * Math.max(0, q[1]) : 0);
  }
  // Kasten um (cx,cy,cz); oben um tx/tz schmaler oder breiter
  function box(v, cx, cy, cz, w, h, d, slot, col, tx, tz) {
    col = col || WHITE; tx = tx == null ? 1 : tx; tz = tz == null ? tx : tz; const o = [cx, cy, cz], x = w / 2, y = h / 2, z = d / 2;
    if (SM && !LOW && Math.min(w, h, d) >= .038) return bevel(v, cx, cy, cz, x, y, z, slot, col, tx, tz);
    const P = [[cx - x, cy - y, cz - z], [cx + x, cy - y, cz - z], [cx + x, cy - y, cz + z], [cx - x, cy - y, cz + z], [cx - x * tx, cy + y, cz - z * tz], [cx + x * tx, cy + y, cz - z * tz], [cx + x * tx, cy + y, cz + z * tz], [cx - x * tx, cy + y, cz + z * tz]];
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) { tri(v, P[f[0]], P[f[1]], P[f[2]], o, col, slot, 0); tri(v, P[f[0]], P[f[2]], P[f[3]], o, col, slot, 0); }
  }
  // Kasten mit abgerundeten Kanten: Flächen behalten ihre Richtung, an Kanten und Ecken läuft das Licht weich um
  function bevel(v, cx, cy, cz, x, y, z, slot, col, tx, tz) {
    const r = Math.min(.05, Math.min(x, y, z) * .5), H = [x, y, z], S = [-1, 1];
    const pv = (sg, ax) => { const q = [sg[0] * (H[0] - r), sg[1] * (H[1] - r), sg[2] * (H[2] - r)]; q[ax] += sg[ax] * r; const k = (q[1] + y) / (2 * y); const n = [0, 0, 0]; n[ax] = sg[ax]; return [cx + q[0] * (1 + (tx - 1) * k), cy + q[1], cz + q[2] * (1 + (tz - 1) * k), n[0], n[1], n[2]]; };
    const put = (...a) => { for (const q of a) v.push(q[0], q[1], q[2], q[3], q[4], q[5], col[0], col[1], col[2], slot, 0); };
    const quad = (a, b, c, d) => put(a, b, c, a, c, d);
    for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, w2 = (ax + 2) % 3;
      for (const s of S) { const g = (i, j) => { const sg = [0, 0, 0]; sg[ax] = s; sg[u] = i; sg[w2] = j; return pv(sg, ax); }; quad(g(-1, -1), g(1, -1), g(1, 1), g(-1, 1)); }
      // Kanten entlang ax: zwischen den Flächen u und w2
      for (const i of S) for (const j of S) { const g = (k, fa) => { const sg = [0, 0, 0]; sg[ax] = k; sg[u] = i; sg[w2] = j; return pv(sg, fa); }; quad(g(-1, u), g(1, u), g(1, w2), g(-1, w2)); }
    }
    for (const i of S) for (const j of S) for (const k of S) { const sg = [i, j, k]; put(pv(sg, 0), pv(sg, 1), pv(sg, 2)); }
  }
  // Drehkörper: Profil [[Radius, Höhe], ...] von unten nach oben
  let SM = false; // weiche Normalen für runde Körper
  let LOW = false; // einfache Fassung für weit entfernte Figuren
  // Profil eines runden Körpers weich nachzeichnen (Kurve durch die Punkte statt gerader Stücke)
  function refine(prof) {
    const n = prof.length; if (n < 3) return prof; const out = [];
    for (let i = 0; i < n - 1; i++) { const a = prof[Math.max(0, i - 1)], b = prof[i], c = prof[i + 1], d = prof[Math.min(n - 1, i + 2)]; out.push(b);
      if (Math.hypot(c[0] - b[0], c[1] - b[1]) < .012) continue;
      const cr = k => .5 * (-a[k] + 9 * b[k] + 9 * c[k] - d[k]) / 8; let r = Math.max(0, cr(0)); const lo = Math.min(b[1], c[1]), hi = Math.max(b[1], c[1]); out.push([r, Math.min(hi, Math.max(lo, cr(1)))]); }
    out.push(prof[n - 1]); return out;
  }
  function lathe(v, cx, cy, cz, prof, seg, slot, col, sx, sz, sw, rot, smooth) {
    col = col || WHITE; sx = sx || 1; sz = sz || 1; rot = rot || 0; if (smooth == null) smooth = SM;
    if (smooth && !LOW) { seg = Math.min(18, Math.round(seg * 1.5)); prof = refine(prof); }
    const pt = (r, y, j) => { const a = j / seg * Math.PI * 2 + rot; return [cx + Math.cos(a) * r * sx, cy + y, cz + Math.sin(a) * r * sz]; };
    const np = prof.length, nr = [], ny = [];
    for (let i = 0; i < np; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(np - 1, i + 1)]; let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1; nr.push(dy / l); ny.push(-dr / l); }
    const put = (q, i, j) => { const a = j / seg * Math.PI * 2 + rot; let x = Math.cos(a) * nr[i] / sx, y = ny[i], z = Math.sin(a) * nr[i] / sz; const l = Math.hypot(x, y, z) || 1; v.push(q[0], q[1], q[2], x / l, y / l, z / l, col[0], col[1], col[2], slot, sw ? sw * Math.max(0, q[1]) : 0); };
    for (let i = 0; i < np - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], o = [cx, cy + (y0 + y1) / 2, cz];
      for (let j = 0; j < seg; j++) {
        const a = pt(r0, y0, j), b = pt(r0, y0, j + 1), c = pt(r1, y1, j + 1), d = pt(r1, y1, j);
        if (smooth) { if (r0 > 1e-4) { put(a, i, j); put(b, i, j + 1); put(c, i + 1, j + 1); } if (r1 > 1e-4) { put(a, i, j); put(c, i + 1, j + 1); put(d, i + 1, j); } }
        else { if (r0 > 1e-4) tri(v, a, b, c, o, col, slot, sw); if (r1 > 1e-4) tri(v, a, c, d, o, col, slot, sw); }
      }
    }
    const cap = (r, y, up) => { if (r < 1e-4) return; const o = [cx, cy + y - up, cz], m = [cx, cy + y, cz]; for (let j = 0; j < seg; j++) tri(v, m, pt(r, y, j), pt(r, y, j + 1), o, col, slot, sw); };
    cap(prof[0][0], prof[0][1], -1); cap(prof[np - 1][0], prof[np - 1][1], 1);
  }
  // liegender Drehkörper: Achse zeigt nach vorn (+z), sh = Höhe im Verhältnis zur Breite
  function horiz(v, cx, cy, cz, prof, seg, slot, col, sh, belly) {
    const st = v.length; lathe(v, 0, 0, 0, prof, seg, slot, col, 1, sh || 1);
    for (let i = st; i < v.length; i += 11) { const y = v[i + 1], z = v[i + 2], ny = v[i + 4], nz = v[i + 5]; v[i] += cx; v[i + 1] = -z + cy; v[i + 2] = y + cz; v[i + 4] = -nz; v[i + 5] = ny; if (belly != null && v[i + 4] < -.45) v[i + 9] = belly; }
  }
  const ball = (v, cx, cy, cz, r, slot, col, sx, sy, sz, seg) => { sy = sy || 1; lathe(v, cx, cy, cz, SM ? [[0, -r * sy], [r * .5, -r * .87 * sy], [r * .87, -r * .5 * sy], [r, 0], [r * .87, r * .5 * sy], [r * .5, r * .87 * sy], [0, r * sy]] : [[0, -r * sy], [r * .75, -r * .62 * sy], [r, 0], [r * .75, r * .62 * sy], [0, r * sy]], seg || 7, slot, col, sx, sz); };
  X.geo = { tri, box, lathe, ball, horiz, smooth: v => { const o = SM; SM = v; return o; }, low: v => { const o = LOW; if (v != null) LOW = v; return o; } };

  // ---------- Matrizen ----------
  function mul(o, a, b) {
    for (let c = 0; c < 4; c++) { const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3]; o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3; o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3; o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3; o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3; }
    return o;
  }
  // Verschieben, dann Drehen (Y, X, Z), dann Größe
  function trs(o, tx, ty, tz, rx, ry, rz, s, sy, sz) {
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sY = Math.sin(ry), cz = Math.cos(rz), sZ = Math.sin(rz); sy = sy == null ? s : sy; sz = sz == null ? s : sz;
    // R = Ry * Rx * Rz
    const r00 = cy * cz + sY * sx * sZ, r01 = -cy * sZ + sY * sx * cz, r02 = sY * cx, r10 = cx * sZ, r11 = cx * cz, r12 = -sx, r20 = -sY * cz + cy * sx * sZ, r21 = sY * sZ + cy * sx * cz, r22 = cy * cx;
    o[0] = r00 * s; o[1] = r10 * s; o[2] = r20 * s; o[3] = 0; o[4] = r01 * sy; o[5] = r11 * sy; o[6] = r21 * sy; o[7] = 0; o[8] = r02 * sz; o[9] = r12 * sz; o[10] = r22 * sz; o[11] = 0; o[12] = tx; o[13] = ty; o[14] = tz; o[15] = 1;
    return o;
  }

  // ---------- Modelle: Teile mit Gelenk (pivot) und Elternteil ----------
  function model(parts, anim) {
    let n = 0; for (const p of parts) n += p.v.length; const f = new Float32Array(n); let o = 0;
    const M = { parts: [], anim, vbo: gl.createBuffer() };
    for (const p of parts) { f.set(p.v, o); M.parts.push({ parent: p.parent, piv: p.piv, off: o / 11, n: p.v.length / 11 }); o += p.v.length; }
    gl.bindBuffer(gl.ARRAY_BUFFER, M.vbo); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
    return M;
  }
  const builder = () => { const P = []; const part = (parent, px, py, pz) => { const v = []; P.push({ parent, piv: [px, py, pz], v }); return v; }; return { P, part }; };
  X.model = model; X.builder = builder;
  const hexc = new Map();
  function rgb(h) {
    if (Array.isArray(h)) return h; let c = hexc.get(h); if (c) return c;
    let s = String(h || '#888'); if (s[0] === '#') { if (s.length === 4) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]; c = [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255]; }
    else { const m = s.match(/[\d.]+/g) || [128, 128, 128]; c = [m[0] / 255, m[1] / 255, m[2] / 255]; }
    hexc.set(h, c); return c;
  }
  const dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  X.rgb = rgb; X.dim = dim;
  function pal(...cols) { const p = new Float32Array(27); for (let i = 0; i < 8; i++) { const c = rgb(cols[i] || cols[cols.length - 1]); p[i * 3] = c[0]; p[i * 3 + 1] = c[1]; p[i * 3 + 2] = c[2]; } p[24] = p[25] = p[26] = 1; return p; }
  X.pal = pal;

  // ---------- Mensch: 0 Wurzel, 1 Rumpf, 2 Kopf, 3 Arm links, 4 Arm rechts, 5 Bein links, 6 Bein rechts, 7 Waffe, 8 Schild, 9 Umhang ----------
  // Farbplätze: 0 Haut, 1 Rumpf, 2 Beine, 3 Helm/Haar, 4 Klinge, 5 Schild, 6 Umhang/Akzent, 7 dunkel, 8 fest
  const HC = {};
  // Teile: 0 Wurzel, 1 Rumpf, 2 Kopf, 3/4 Oberarm l/r, 5/6 Oberschenkel l/r, 7/8 Unterarm l/r, 9/10 Unterschenkel l/r, 11 Waffe, 12 Schild, 13 Umhang
  function human(o) {
    const key = JSON.stringify(o) + (LOW ? '~' : ''); if (HC[key]) return HC[key];
    const sm0 = SM; SM = true;
    const W = o.bulk || 1, { P, part } = builder(), GOLD = [.85, .7, .29], WOOD = [.42, .29, .17], AR = o.arms || 1;
    part(-1, 0, 0, 0);
    const to = part(0, 0, .5, 0), SL = o.sleeve === false ? 0 : 1;
    if (o.robe) { lathe(to, 0, -.47, 0, [[.27 * W, 0], [.255 * W, .07], [.19 * W, .27], [.14 * W, .47]], 12, 1, [.9, .9, .9], 1, .82); lathe(to, 0, -.47, 0, [[.278 * W, 0], [.272 * W, .04]], 12, 1, [.72, .72, .72], 1, .82); box(to, 0, -.14, .127 * W, .05, .62, .02, 8, GOLD); }
    lathe(to, 0, -.035, 0, [[.1 * W, 0], [.136 * W, .04], [.14 * W, .09], [.126 * W, .16], [.15 * W, .26], [.178 * W, .335], [.168 * W, .38], [.1 * W, .42], [.055, .445]], 12, 1, WHITE, 1, .64);
    lathe(to, 0, .028, 0, [[.147 * W, 0], [.152 * W, .024], [.147 * W, .048]], 12, 7, WHITE, 1, .66); box(to, 0, .052, .099 * W, .052, .046, .02, 8, GOLD);
    lathe(to, 0, .4, 0, [[.052, 0], [.046, .085]], 8, 0, [.92, .92, .92]);
    if (!o.armor && !o.ribs) lathe(to, 0, .392, 0, [[.082, 0], [.064, .04]], 10, 1, [1.14, 1.14, 1.14], 1, .85);
    for (const s of [1, -1]) ball(to, s * .172 * W, .345, 0, .066 * AR, SL, WHITE, 1, .95, 1, 8);
    if (o.armor) {
      lathe(to, 0, .13, .014, [[.128 * W, 0], [.162 * W, .07], [.186 * W, .18], [.16 * W, .245], [.1 * W, .275]], 12, 1, [1.25, 1.25, 1.25], 1, .66);
      lathe(to, 0, .075, .006, [[.134 * W, 0], [.14 * W, .03], [.132 * W, .06]], 12, 1, [1.1, 1.1, 1.1], 1, .66);
      for (let i = -2; i <= 2; i++) { const an = i * .55; box(to, Math.sin(an) * .14 * W, -.03, Math.cos(an) * .095 * W, .085, .13, .03, 1, i % 2 ? [.98, .98, .98] : [1.14, 1.14, 1.14], .8); }
      lathe(to, 0, .385, 0, [[.085, 0], [.07, .035], [.06, .06]], 10, 3, [.85, .85, .85], 1, .9);
      box(to, 0, .27, .118 * W, .05, .07, .02, 8, GOLD);
    }
    if (o.pauld) for (const s of [1, -1]) { ball(to, s * .21 * W, .365, 0, .088, 3, WHITE, 1.15, .78, 1.2, 9); ball(to, s * .238 * W, .322, 0, .07, 3, [.84, .84, .84], 1, .62, 1.12, 8); ball(to, s * .2 * W, .425, 0, .03, 8, GOLD, 1, 1, 1, 6); }
    if (o.fwings) for (const s of [1, -1]) { tri(to, [s * .04, .3, -.1], [s * .5, .62, -.22], [s * .42, .2, -.2], [0, .3, 5], [1.25, 1.25, 1.25], 6, 0); tri(to, [s * .04, .26, -.1], [s * .36, .02, -.2], [s * .42, .2, -.2], [0, .3, 5], [1.1, 1.1, 1.1], 6, 0); }
    if (o.apron) { box(to, 0, .1, .1 * W, .22, .34, .03, 8, WOOD); box(to, 0, .3, .1 * W, .12, .1, .025, 8, WOOD); }
    if (o.ribs) for (let i = 0; i < 3; i++) box(to, 0, .13 + i * .075, .105 * W, .2 * W, .028, .02, 7);
    const hd = part(1, 0, .46, 0), hs = (o.head || 1) * .84, R = .15 * hs, hy = .155 * hs;
    const face = (zf, big) => { for (const s of [1, -1]) {
      if (big || o.glow) { box(hd, s * .055 * hs, hy + .012, zf, (big ? .06 : .042) * hs, (big ? .06 : .046) * hs, .012, o.glow ? 6 : 7, o.glow ? [1.6, 1.6, 1.6] : WHITE); continue; }
      ball(hd, s * .056 * hs, hy + .012, zf - .012, .03 * hs, 8, WHITE, 1, 1.12, .5, 8); ball(hd, s * .054 * hs, hy + .008, zf, .017 * hs, 7, WHITE, 1, 1.15, .5, 7); box(hd, s * .054 * hs + .006, hy + .017, zf + .008, .008, .008, .006, 8, [1.3, 1.3, 1.3]);
      box(hd, s * .056 * hs, hy + .052, zf - .004, .052 * hs, .013, .014, 3, [.7, .7, .7]); } };
    const skull = () => lathe(hd, 0, hy, 0, [[0, -.165 * hs], [.07 * hs, -.15 * hs], [.118 * hs, -.09 * hs], [.146 * hs, -.01 * hs], [.15 * hs, .06 * hs], [.118 * hs, .125 * hs], [0, .158 * hs]], 12, 0, WHITE, 1, 1);
    if (o.helm === 2) {
      lathe(hd, 0, hy, 0, [[.12 * hs, -.17 * hs], [.165 * hs, -.12 * hs], [.176 * hs, -.02 * hs], [.173 * hs, .06 * hs], [.14 * hs, .135 * hs], [.07 * hs, .178 * hs], [0, .188 * hs]], 12, 3);
      box(hd, 0, hy - .035, .145 * hs, .2 * hs, .17, .08, 3, [.84, .84, .84], .9); box(hd, 0, hy + .02, .178 * hs + .012, .17 * hs, .03, .03, 7);
      for (let i = -1; i <= 1; i++) box(hd, i * .035, hy - .065, .187 * hs, .012, .05, .012, 7);
      lathe(hd, 0, hy - .168 * hs, 0, [[.125 * hs, 0], [.138 * hs, .022]], 12, 3, [.72, .72, .72]); lathe(hd, 0, hy + .03, 0, [[.178 * hs, 0], [.18 * hs, .012], [.176 * hs, .024]], 12, 8, GOLD);
      for (let k = 0; k < 5; k++) { const t = k / 4; ball(hd, 0, hy + .215 * hs + Math.sin(t * 3.1) * .05 - t * .1, .05 - t * .24, .052 - k * .005, 6, WHITE, .55, 1.25, 1.25, 7); }
    } else {
      skull();
      if (o.helm === 4) { face(R * .93, true); box(hd, 0, hy - .03, R * .95, .03, .035, .012, 7); for (let i = -2; i <= 2; i++) box(hd, i * .022, hy - .085, R * .86, .015, .03, .012, 7); }
      else if (o.helm === 3) { lathe(hd, 0, hy, -.012, [[.1 * hs, -.17 * hs], [.172 * hs, -.1 * hs], [.178 * hs, .05 * hs], [.14 * hs, .14 * hs], [0, .2 * hs]], 10, 1, [.82, .82, .82]); box(hd, 0, hy - .005, R * .86, .19 * hs, .2 * hs, .07, 0); face(R * .86 + .04); }
      else if (o.helm === 6) { face(R * .93, true); for (let i = 0; i < 4; i++) lathe(hd, 0, hy - .11 + i * .07, 0, [[R * (i === 1 || i === 2 ? 1.02 : .86), 0], [R * (i === 1 || i === 2 ? 1.02 : .86), .03]], 10, 1, [.82, .82, .82]); }
      else {
        face(R * .95);
        ball(hd, 0, hy - .028, R * .99, .022 * hs, 0, [.9, .9, .9], 1, 1.25, 1, 7); box(hd, 0, hy - .078, R * .9, .058 * hs, .012, .012, 8, [.6, .28, .25]);
        for (const s of [1, -1]) ball(hd, s * R * .98, hy - .005, -.012, .036 * hs, 0, [.93, .93, .93], .5, 1, .8, 7);
        if (o.helm === 1) { lathe(hd, 0, hy, 0, [[.166 * hs, .03], [.17 * hs, .07], [.135 * hs, .14], [.06 * hs, .172 * hs], [0, .178 * hs]], 12, 3); box(hd, 0, hy + .02, R * 1.0, .03, .11, .03, 3); lathe(hd, 0, hy + .028, 0, [[.176 * hs, 0], [.178 * hs, .014], [.174 * hs, .03]], 12, 3, [.78, .78, .78]); lathe(hd, 0, hy - .06, -.03, [[.15 * hs, 0], [.168 * hs, .09]], 12, 3, [.86, .86, .86], 1, .82); }
        else if (!o.bald) {
          lathe(hd, 0, hy, -.01, [[.157 * hs, .03], [.166 * hs, .075], [.14 * hs, .135], [.07 * hs, .172 * hs], [0, .182 * hs]], 12, 3); ball(hd, 0, hy - .015, -.07 * hs, .136 * hs, 3, [.92, .92, .92], 1.06, 1.12, .82, 9);
          for (let i = -1; i <= 1; i++) box(hd, i * .07 * hs, hy + .085, R * .82 - Math.abs(i) * .02, .085 * hs, .06, .06, 3, [1.08, 1.08, 1.08]);
          for (const s of [1, -1]) box(hd, s * .138 * hs, hy + .02, -.02, .045, .13, .15, 3);
          if (o.long) { box(hd, 0, hy - .15, -.1 * hs, .26 * hs, .26, .09, 3, WHITE, .85); for (const s of [1, -1]) box(hd, s * .12 * hs, hy - .12, -.04, .05, .2, .08, 3, [.92, .92, .92]); }
        }
      }
      if (o.beard) { box(hd, 0, hy - .1, R * .72, .17 * hs, .11, .09, 3); }
      if (o.snout) { box(hd, 0, hy - .04, R * 1.2, .14 * hs, .09, .16, 0); box(hd, 0, hy - .02, R * 1.2 + .085, .05, .025, .012, 7); }
      if (o.ears) for (const s of [1, -1]) box(hd, s * R * 1.1, hy + .03, 0, .09, .045, .04, 0);
    }
    if (o.hat) { lathe(hd, 0, hy + .1 * hs, 0, [[.26, 0], [.25, .025]], 10, 3); lathe(hd, 0, hy + .12 * hs, 0, [[.15, 0], [.13, .13], [0, .14]], 10, 3); lathe(hd, 0, hy + .125 * hs, 0, [[.155, 0], [.155, .03]], 10, 8, GOLD); }
    if (o.crown) { lathe(hd, 0, hy + .13 * hs, 0, [[.13, 0], [.14, .05]], 8, 8, GOLD); for (let i = 0; i < 6; i++) { const a = i * 1.047; box(hd, Math.cos(a) * .125, hy + .2 * hs, Math.sin(a) * .125, .045, .08, .045, 8, GOLD, .2); } }
    if (o.horns) for (const s of [1, -1]) { box(hd, s * R * .95, hy + .13 * hs, 0, .055, .06, .055, 4); box(hd, s * (R * .95 + .03), hy + .21 * hs, 0, .045, .14, .045, 4, WHITE, .15); }
    // Arme
    for (const s of [1, -1]) { const a = part(1, s * (.185 * W + .03 * AR), .355, 0); ball(a, 0, 0, 0, .06 * AR, SL, WHITE, 1, 1, 1, 8); lathe(a, 0, -.2, 0, [[.046 * AR, 0], [.055 * AR, .08], [.06 * AR, .16], [.05 * AR, .215]], 9, SL, [.93, .93, .93]); }
    for (const s of [1, -1]) { const l = part(0, s * .082 * W, .5, 0); if (!o.robe) lathe(l, 0, -.24, 0, [[.062, 0], [.076, .07], [.088, .17], [.082, .25], [.05, .275]], 9, 2); }
    for (const s of [1, -1]) { const a = part(s > 0 ? 3 : 4, 0, -.2, 0);
      ball(a, 0, 0, 0, .048 * AR, SL, [.88, .88, .88], 1, 1, 1, 7); lathe(a, 0, -.185, 0, [[.04 * AR, 0], [.05 * AR, .08], [.05 * AR, .185]], 9, SL, [.85, .85, .85]);
      if (o.armor) lathe(a, 0, -.185, 0, [[.05 * AR, 0], [.056 * AR, .05], [.064 * AR, .13]], 9, 3, [.88, .88, .88]); else lathe(a, 0, -.19, 0, [[.047 * AR, 0], [.052 * AR, .035]], 9, 7);
      ball(a, 0, -.228, .004, .046 * AR, 0, WHITE, .82, 1.12, 1, 8); box(a, -s * .012, -.215, .042 * AR, .026, .04, .03, 0, [.94, .94, .94]); }
    for (const s of [1, -1]) { const l = part(s > 0 ? 5 : 6, 0, -.24, 0); if (!o.robe) {
      ball(l, 0, 0, .006, .064, 2, [.9, .9, .9], 1, 1, 1, 7); lathe(l, 0, -.2, 0, [[.05, 0], [.064, .1], [.066, .2]], 9, 2, [.88, .88, .88]);
      lathe(l, 0, -.215, 0, [[.06, 0], [.06, .06], [.07, .135], [.078, .15]], 9, 7); box(l, 0, -.228, .04, .12, .075, .19, 7, WHITE, .8, .92); ball(l, 0, -.236, .118, .058, 7, WHITE, 1, .68, 1, 8);
      if (o.armor) { box(l, 0, -.1, .052, .075, .17, .03, 3, [.88, .88, .88], .8); ball(l, 0, 0, .052, .046, 3, WHITE, 1, 1, .7, 7); } } }
    const wp = part(8, 0, -.21, .02);
    if (o.wp === 1 || o.wp === 2) { const L = o.wp === 2 ? .8 : .52 + (o.wl || 0) * .035, bw = o.wp === 2 ? .12 : .078;
      SM = false; horiz(wp, 0, 0, .1 + L / 2, [[.016, -L / 2], [.016, L * .28], [.011, L * .42], [0, L / 2 + .06]], 4, 4, WHITE, bw / .032); box(wp, 0, 0, .1 + L * .42, .036, bw * .22, L * .8, 4, [1.3, 1.3, 1.3]); SM = true;
      box(wp, 0, 0, .085, .05, .27, .042, 8, GOLD); for (const s of [1, -1]) ball(wp, 0, s * .14, .085, .032, 8, GOLD, 1, 1, 1, 6);
      horiz(wp, 0, 0, -.02, [[.02, -.075], [.025, 0], [.02, .075]], 7, 8, WOOD, 1); ball(wp, 0, 0, -.115, .038, o.gem ? 6 : 8, o.gem ? [1.4, 1.4, 1.4] : GOLD, 1, 1, 1, 7); }
    else if (o.wp === 3) { lathe(wp, 0, -.35, 0, [[.02, 0], [.022, 1.05]], 6, 8, WOOD); ball(wp, 0, .78, 0, .075, 6, [1.4, 1.4, 1.4], 1, 1, 1, 7); for (let i = 0; i < 3; i++) box(wp, Math.cos(i * 2.1) * .07, .72, Math.sin(i * 2.1) * .07, .03, .12, .03, 8, GOLD, .3); }
    else if (o.wp === 4) { lathe(wp, 0, 0, 0, [[.02, -.1], [.022, .0]], 6, 8, WOOD); box(wp, 0, 0, .17, .035, .035, .42, 8, WOOD); box(wp, 0, 0, .36, .13, .13, .18, 4); }
    else if (o.wp === 5) { box(wp, 0, 0, .2, .028, .05, .34, 4); box(wp, 0, 0, .06, .04, .14, .03, 7); }
    else if (o.wp === 6) { lathe(wp, 0, -.4, 0, [[.02, 0], [.02, .9]], 6, 8, WOOD); box(wp, 0, .4, .1, .02, .26, .22, 4, WHITE, 1, .2); }
    const sd = part(7, 0, -.1, 0);
    if (o.shield) { lathe(sd, .08, -.04, .0, [[.0, -.25], [.1, -.17], [.175, -.02], [.185, .12], [.17, .19], [0, .2]], 9, 8, [.62, .5, .2], .12, 1); lathe(sd, .09, -.04, .0, [[.0, -.215], [.085, -.145], [.15, -.02], [.158, .11], [.145, .165], [0, .172]], 9, 5, WHITE, .14, 1); ball(sd, .108, -.02, 0, .05, 8, GOLD, .6, 1, 1, 7); box(sd, .108, -.02, 0, .012, .26, .035, 5, [1.3, 1.3, 1.3]); box(sd, .108, .02, 0, .012, .035, .22, 5, [1.3, 1.3, 1.3]); }
    const cp = part(1, 0, .385, -.105 * W);
    if (o.cape) { for (let i = -1; i <= 1; i++) box(cp, i * .1 * W, -.3, -.03 + Math.abs(i) * .022, .115 * W, .62, .03, 6, i ? [.9, .9, .9] : WHITE, .78, 1); box(cp, 0, -.0, -.01, .32 * W, .055, .07, 6, [.78, .78, .78]); for (const s of [1, -1]) ball(cp, s * .13 * W, .0, .05, .028, 8, GOLD, 1, 1, 1, 6); }
    SM = sm0;
    const M = HC[key] = model(P, animHuman); M.robe = !!o.robe; if (!LOW) M.lowF = () => { LOW = true; try { return human(o); } finally { LOW = false; } };
    return M;
  }
  function animHuman(P, st, now, I) {
    const t = now / 1000 + (st.seed || 0); P[0].s = .9;
    if (!(I && I.m.robe)) { P[5].sy = P[6].sy = 1.14; P[0].ty = st.dead ? 0 : .063; }
    if (st.dead) { P[0].rx = -1.45; P[0].ty = .13; P[3].rz = .6; P[4].rz = -.6; P[7].rx = -.4; P[8].rx = -.4; return; }
    const mv = st.moving ? 1 : 0, ph = t * 10, s = Math.sin(ph) * mv, c = Math.cos(ph) * mv;
    P[1].ty = mv ? Math.abs(c) * .03 - .015 : Math.sin(t * 2) * .005; P[1].rx = mv * .1; P[1].ry = s * .12;
    P[5].rx = -s * .8; P[6].rx = s * .8; P[9].rx = Math.max(0, c) * 1.0 + mv * .12; P[10].rx = Math.max(0, -c) * 1.0 + mv * .12;
    P[3].rx = s * .7; P[4].rx = -s * .7; P[3].rz = .1; P[4].rz = -.1; P[7].rx = -.25 - mv * .5; P[8].rx = -.25 - mv * .5;
    P[2].ry = mv ? -s * .1 : Math.sin(t * .7) * .2; P[2].rx = mv ? -.05 : Math.sin(t * 1.1) * .03;
    P[13].rx = -.1 - mv * .5 - Math.sin(t * (mv ? 9 : 1.5)) * .07;
    if (st.ride) { P[5].rx = -1.25; P[6].rx = -1.25; P[5].rz = .5; P[6].rz = -.5; P[9].rx = 1.1; P[10].rx = 1.1; P[1].ty = 0; P[0].ty = 0; }
    if (st.shield) { P[3].rx = -.3; P[7].rx = -1.1; P[7].ry = .6; }
    P[4].rx += -.15; P[11].rx = -.45;
    if (st.hammer) { const k = Math.max(0, Math.sin(now / 240)); P[4].rx = -1.5 + k * .9; P[8].rx = -.9 + k * .7; }
    if (st.cast) { P[4].rx = -2.4; P[3].rx = -2.2; }
    const sp = (now - (st.swingAt || -1e9)) / 260;
    if (sp >= 0 && sp < 1) { const e = 1 - Math.pow(1 - sp, 3); P[4].rx = -2.9 + e * 2.4; P[4].rz = -.5 + e * .8; P[8].rx = -.7 + e * .6; P[1].ry = .55 - e * 1.1; P[11].rx = -.15 - e * .55; P[1].rx = .05 + e * .18; P[6].rx = -.35 * e; P[5].rx = .25 * e; }
    const wh = (now - (st.whirlAt || -1e9)) / 400;
    if (wh >= 0 && wh < 1) { P[0].ry = wh * Math.PI * 4; P[4].rz = -1.5; P[4].rx = 0; P[8].rx = 0; P[3].rz = 1.5; P[7].rx = 0; P[11].rx = 0; }
    if (st.lunge) { P[1].rx = .3; P[4].rx = -1.5; P[3].rx = -1.2; P[8].rx = -.3; }
  }
  X.human = human;

  // ---------- Instanzen ----------
  let inst = [];
  const heads = new WeakMap();
  // Blickrichtung: aus Bewegung, sonst Vorgabe; dreht weich
  function heading(key, x, z, want) {
    if (!key || typeof key !== 'object') return want == null ? 0 : want;
    let h = heads.get(key); if (!h) { h = { x, z, a: want == null ? 0 : want, mv: 0 }; heads.set(key, h); }
    const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); let tg = want;
    if (want == null) { if (d > .012 && d < 2) { h.mv = Math.atan2(dx, dz); h.t = performance.now(); } tg = h.mv; }
    h.x = x; h.z = z; h.moved = d > .004;
    let df = tg - h.a; df = Math.atan2(Math.sin(df), Math.cos(df)); h.a += df * .22;
    return h.a;
  }
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  function add(mdl, sp, ang, scale, palette, st, o) {
    const c = TP.cell(); if (c) c.model = true;
    if (mdl.lowF && scale < 1.7) { const dx = sp.x - me.x, dz = sp.z - me.y; if (dx * dx + dz * dz > 30) mdl = mdl.lo || (mdl.lo = mdl.lowF()); }
    const I = { m: mdl, x: sp.x, z: sp.z, up: sp.up, a: ang, s: scale, pal: palette, st: st || {}, flash: 0, alpha: 1, W: null };
    if (o) Object.assign(I, o); inst.push(I); return I;
  }
  X.add = add; X.heading = heading; X.toward = toward;
  X.headOf = k => heads.get(k) || { a: null, moved: false };
  // ohne festes Objekt: über die Nähe zum letzten Bild wiederfinden
  let trP = [], trC = [];
  X.track = function (x, z, def) {
    let b = null, bd = .8; for (const t of trP) { const d = Math.hypot(t.x - x, t.z - z); if (d < bd && !t.used) { bd = d; b = t; } }
    const T = b ? { x, z, a: b.a, tg: b.tg } : { x, z, a: def, tg: def }; if (b) { b.used = true; if (bd > .012) T.tg = Math.atan2(x - b.x, z - b.z); let df = T.tg - T.a; df = Math.atan2(Math.sin(df), Math.cos(df)); T.a += df * .22; }
    trC.push(T); return T;
  };
  X.trackFlip = () => { trP = trC; trC = []; };
  const active = () => TP.on && TP.cell() && !TP.probing();
  X.active = active;

  // ---------- Zeichnen ----------
  const pose = []; for (let i = 0; i < 40; i++) pose.push({ rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, tz: 0, s: 1, sy: null, sz: null });
  const tmp = new Float32Array(16), SHM = new Float32Array(16), tmp2 = new Float32Array(16);
  function prep(I, now) {
    const m = I.m, n = m.parts.length; I.W = I.W || new Float32Array(16 * n);
    for (let i = 0; i < n; i++) { const p = pose[i]; p.rx = p.ry = p.rz = p.tx = p.ty = p.tz = 0; p.s = 1; p.sy = p.sz = null; }
    if (m.anim) m.anim(pose, I.st, now, I);
    const h = TP.hgt(I.x, I.z) + (I.up || 0);
    for (let i = 0; i < n; i++) {
      const pt = m.parts[i], p = pose[i], out = I.W.subarray(i * 16, i * 16 + 16);
      if (pt.parent < 0) trs(out, I.x + p.tx * I.s, h + p.ty * I.s, I.z + p.tz * I.s, p.rx, I.a + p.ry, p.rz, I.s * p.s, p.sy == null ? I.s * p.s : I.s * p.sy, p.sz == null ? I.s * p.s : I.s * p.sz);
      else { trs(tmp, pt.piv[0] + p.tx, pt.piv[1] + p.ty, pt.piv[2] + p.tz, p.rx, p.ry, p.rz, p.s, p.sy, p.sz); mul(out, I.W.subarray(pt.parent * 16, pt.parent * 16 + 16), tmp); }
    }
    I.h = h;
  }
  function use(env) {
    gl.useProgram(prog); for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); for (const n of ['p', 'n', 'c', 'e']) gl.enableVertexAttribArray(A[n]);
    gl.uniformMatrix4fv(U.m, false, env.M); gl.uniform3fv(U.sun, env.world ? env.SUN.slice(0, 3) : [.25, .85, .45]); gl.uniform1f(U.t, (env.now / 1000) % 1000); gl.uniform3fv(U.fog, env.fog); gl.uniform3fv(U.eye, env.eye); gl.uniform1f(U.by, -99); gl.uniform3f(U.shv, 0, 0, 0); gl.uniform1fv(U.gs, Z9); if (TP.noiseTex) TP.noiseTex(); gl.uniform1i(U.nz, 1); gl.uniform2fv(U.fr, env.fr); gl.uniform4fv(U.cut, env.cutv);
  }
  let curVbo = null; const Z9 = new Float32Array(9);
  function bind(vbo) { if (curVbo === vbo) return; curVbo = vbo; gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 44, 12); gl.vertexAttribPointer(A.c, 3, gl.FLOAT, false, 44, 24); gl.vertexAttribPointer(A.e, 2, gl.FLOAT, false, 44, 36); }
  X.bind = bind; X.U = U;
  const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  X.shadows = function (env) {
    use(env); curVbo = null; X.n = inst.length;
    for (const I of inst) prep(I, env.now);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.uniform4f(U.fx, 0, 1, 1, 0);
    gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    const k = env.world ? 1 : .4, s0 = env.SH[0] * k, s1 = env.SH[1] * k;
    for (const I of inst) {
      if (I.noShadow) continue; const y0 = I.h - (I.up || 0);
      SHM.set(ID); SHM[4] = s0; SHM[5] = 0; SHM[6] = s1; SHM[12] = -s0 * y0; SHM[13] = y0 + .04; SHM[14] = -s1 * y0;
      bind(I.m.vbo); gl.uniform3fv(U.pal, I.pal);
      for (let i = 0; i < I.m.parts.length; i++) { const pt = I.m.parts[i]; if (!pt.n) continue; mul(tmp2, SHM, I.W.subarray(i * 16, i * 16 + 16)); gl.uniformMatrix4fv(U.w, false, tmp2); gl.drawArrays(gl.TRIANGLES, pt.off, pt.n); }
    }
    if (X.sceneShadows) X.sceneShadows(env, s0, s1);
    gl.disable(gl.STENCIL_TEST); gl.depthFunc(gl.LEQUAL);
  };
  X.draw = function (env) {
    use(env); curVbo = null; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    if (X.sceneDraw) X.sceneDraw(env);
    for (const I of inst) {
      gl.uniform4f(U.fx, I.flash || 0, 0, I.alpha == null ? 1 : I.alpha, 0); gl.uniform1f(U.by, I.h - (I.up || 0)); bind(I.m.vbo); gl.uniform3fv(U.pal, I.pal); gl.uniform1fv(U.gs, I.gloss || Z9);
      for (let i = 0; i < I.m.parts.length; i++) { const pt = I.m.parts[i]; if (!pt.n) continue; gl.uniformMatrix4fv(U.w, false, I.W.subarray(i * 16, i * 16 + 16)); gl.drawArrays(gl.TRIANGLES, pt.off, pt.n); }
    }
    inst = []; X.trackFlip();
  };
  X.claims = () => false;

  // ---------- Ritter (Spieler, Mitspieler, Wachen) ----------
  const FACEA = [0, Math.PI / 2, Math.PI, -Math.PI / 2], KG0 = new Float32Array([0, 0, 0, .45, .8, .35, 0, 0, 0]), KG1 = new Float32Array([0, .3, .12, .5, .8, .4, 0, 0, 0]);
  const _knight = drawKnight;
  drawKnight = function (Xp, Yp, z, o, now) {
    if (!active()) return _knight.apply(this, arguments);
    const c = TP.cell(), sp = TP.spot(Xp, Yp), k = c.k, DY = o.dy || {}, DC = window.DYES || [];
    const Ar = DC[DY.a] || ARMOR[o.a] || ARMOR[0], Hm = DC[DY.h] || HELM[o.h != null ? o.h : o.a] || HELM[0], S = DC[DY.s] || SHIELD[o.s] || SHIELD[0], B = DC[DY.w] || BLADE[o.w] || BLADE[0];
    const legC = o.l != null ? dim(rgb(ARMOR[o.l] || ARMOR[0]), .65) : rgb('#4a3b2e'), Cp = o.c != null ? (DC[DY.c] || CAPE[o.c]) : o.color;
    const tier = o.h != null ? o.h : (o.a || 0);
    const mdl = human({ helm: tier >= 2 ? 2 : 1, armor: (o.a || 0) >= 1, pauld: (o.a || 0) >= 2, wp: o.noSword ? 0 : 1, wl: Math.min(3, o.w || 0), gem: (o.w || 0) >= 4, shield: true, cape: true });
    const dir = k === 'me' ? me.dir : (o.dir || 0), key = k === 'me' ? me : (c.it.p || c.it.n || c.it.v || null);
    const a = heading(key, sp.x, sp.z, FACEA[dir] || 0);
    const I = add(mdl, sp, a, 1.0 * z * sp.s, pal('#e8b98a', Ar, legC, Hm, B, S, Cp, '#2b2018'), { moving: o.moving, swingAt: o.swingAt, whirlAt: o.whirlAt, dead: o.dead, seed: o.seed || 0, shield: true, ride: k === 'me' ? me.riding : !!o.rd || (c.it.p && c.it.p.rd) });
    I.gloss = (o.a || 0) >= 1 ? KG1 : KG0;
    if (o.ghost) I.alpha = .5;
  };
  const _peasant = drawPeasant;
  drawPeasant = function (Xp, Yp, z, o, now) {
    if (!active()) return _peasant.apply(this, arguments);
    const c = TP.cell(), sp = TP.spot(Xp, Yp), key = c.it.v || c.it.n || null;
    const mdl = human({ hat: !!o.hat, beard: !!o.beard, robe: !!o.robe, apron: !!o.apron, wp: o.hammer ? 4 : 0, long: !o.beard && !o.hat && (o.hair || '').charCodeAt(2) % 2 === 0 });
    const near = Math.hypot(me.x - sp.x, me.y - sp.z) < 4.5;
    const a = heading(key, sp.x, sp.z, o.moving ? null : near ? toward(sp.x, sp.z, me.x, me.y) : (o.face < 0 ? -.5 : .5));
    add(mdl, sp, a, z * sp.s, pal('#e8b98a', o.col, '#4a3b2e', o.hair, '#8a8f96', '#777', o.col, '#2b2018'), { moving: o.moving, hammer: !!o.hammer, seed: (sp.x * 7 + sp.z * 3) % 6 });
  };
  return X;
})();

// ================= Tiere, Gegner, Kreaturen =================
(() => {
  if (!M3D.ok) return;
  const { box, lathe, ball, horiz } = M3D.geo, { builder, model, pal, rgb, dim, add, heading, toward, human } = M3D, WHITE = [1, 1, 1], GOLD = [.85, .7, .29];
  const C = {}, memo = (k, o, f) => { const lw = M3D.geo.low(), key = k + JSON.stringify(o) + (lw ? '~' : ''); if (C[key]) return C[key]; const sm = M3D.geo.smooth(true); try { const M = C[key] = f(); if (!lw) M.lowF = () => { M3D.geo.low(true); try { return memo(k, o, f); } finally { M3D.geo.low(false); } }; return M; } finally { M3D.geo.smooth(sm); } };
  // Farbplätze Tiere: 0 Fell, 1 Bauch, 2 Akzent, 3 dunkel, 6 Augen-Glühen
  // ---------- Vierbeiner: 0 Wurzel, 1 Rumpf, 2 Kopf, 3-6 Beine, 7 Schweif, 8/9 Flügel ----------
  function quad(o) {
    return memo('q', o, () => {
      const { P, part } = builder(), L = o.len || .62, H = o.leg || .26, W = o.bw || .3, B = o.bh || .3, nk = o.neck || 0;
      part(-1, 0, 0, 0);
      const b = part(0, 0, H, 0); horiz(b, 0, B / 2, 0, [[0, -L / 2], [W * .36, -L * .43], [W * .5, -L * .18], [W * .5, L * .2], [W * .4, L * .43], [0, L / 2]], 9, 0, WHITE, B / W, 1);
      if (o.mane) box(b, 0, B * .95, L * .28, W * .6, .16, L * .5, 2);
      if (o.spikes) for (let i = 0; i < 4; i++) box(b, 0, B + .05, L * (.32 - i * .2), .06, .14, .1, 2, WHITE, .1);
      if (o.stripes) for (let i = 0; i < 3; i++) box(b, 0, B * .55, L * (.25 - i * .25), W * .92, B * .95, .05, 3);
      if (o.rocks) for (let i = 0; i < 3; i++) box(b, (i - 1) * W * .3, B + .04, (i % 2 - .5) * L * .5, .14, .16, .14, 2, WHITE, .5);
      const h = part(1, 0, B * .72, L / 2 - .02), hy = nk + .06;
      if (nk) box(h, 0, nk / 2, .02, W * .5, nk + .14, .17, 0);
      ball(h, 0, hy, .12, W * .46, 0, WHITE, 1, .92, 1.08, 9); horiz(h, 0, hy - .045, .3, [[W * .27, -.12], [W * .2, .05], [0, .085]], 8, 1, WHITE, .72); box(h, 0, hy - .02, .385, W * .18, .045, .03, 3);
      for (const s of [1, -1]) {
        box(h, s * W * .33, hy + .05, .12 + W * .34, .05, .06, .02, o.glow ? 6 : 3, o.glow ? [1.5, 1.5, 1.5] : WHITE); if (!o.glow) box(h, s * W * .33 + .012, hy + .065, .12 + W * .34 + .008, .018, .02, .012, 8, WHITE);
        if (o.ears === 1) box(h, s * W * .3, hy + .19, .06, .09, .15, .05, 0, WHITE, .2); else if (o.ears === 2) box(h, s * W * .36, hy + .16, .08, .12, .1, .04, 0); else if (o.ears === 3) box(h, s * W * .26, hy + .27, .04, .07, .32, .05, 0, WHITE, .6);
        if (o.horns) box(h, s * W * .28, hy + .22, .0, .06, .22, .06, 2, WHITE, .2);
        if (o.antlers) { box(h, s * W * .3, hy + .26, 0, .04, .3, .04, 2); box(h, s * (W * .3 + .09), hy + .34, 0, .16, .04, .04, 2); box(h, s * (W * .3 + .15), hy + .42, 0, .04, .14, .04, 2); }
        if (o.tusks) box(h, s * W * .3, hy - .08, .3, .04, .04, .14, 8, [.95, .93, .85]);
      }
      if (o.crest) box(h, 0, hy + .2, .04, .05, .16, .22, 2);
      for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = part(0, sx * W * .33, H + .02, sz * L * .36); lathe(l, 0, -H, 0, [[.045, .04], [.04, H * .45], [.062, H + .04]], 7, 0, [.86, .86, .86]); lathe(l, 0, -H, .008, [[.056, 0], [.052, .055]], 7, 3); }
      const t = part(1, 0, B * .72, -L / 2);
      if (o.tail === 1) box(t, 0, 0, -.16, .05, .05, .34, 0); else if (o.tail === 2) { box(t, 0, .03, -.16, .15, .15, .3, 0, WHITE, .8); box(t, 0, .04, -.34, .12, .12, .1, 1); } else if (o.tail === 3) { box(t, 0, .02, -.14, .06, .06, .28, 0); box(t, 0, .08, -.3, .13, .2, .13, 2, [1.3, 1.3, 1.3], .2); } else if (o.tail === 4) { for (let i = 0; i < 4; i++) box(t, 0, -i * .02, -.1 - i * .16, .16 - i * .03, .14 - i * .025, .18, 0); box(t, 0, -.06, -.74, .16, .03, .14, 2); }
      for (const s of [1, -1]) { const w = part(1, s * W * .4, B, 0); if (o.wings) { const ws = o.wings; box(w, s * .3 * ws, .01, -.02, .6 * ws, .03, .36 * ws, 2, WHITE, 1, .7); box(w, s * .3 * ws, .03, .12 * ws, .6 * ws, .04, .05, 0); } }
      return model(P, animQuad);
    });
  }
  function animQuad(P, st, now) {
    const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), mv = st.moving ? 1 : 0, ph = t * 11, s = Math.sin(ph) * mv;
    P[3].rx = s * .7; P[6].rx = s * .7; P[4].rx = -s * .7; P[5].rx = -s * .7;
    P[1].ty = mv ? Math.abs(Math.cos(ph)) * .025 : Math.sin(t * 2) * .006; P[2].rx = mv ? Math.sin(ph * 2) * .05 : Math.sin(t * .9) * .08; P[2].ry = mv ? 0 : Math.sin(t * .6) * .25;
    P[7].ry = Math.sin(t * (mv ? 9 : 2.5)) * .4; P[7].rx = .25;
    P[8].rz = -.25 + Math.sin(t * 7) * .45; P[9].rz = .25 - Math.sin(t * 7) * .45;
    if (st.lunge) { P[0].rx = .22; P[0].tz = .12; P[2].rx = -.3; }
    if (st.ride) P[1].ty += 0;
  }
  // ---------- Schleim / Kugelwesen: 0 Wurzel, 1 Körper, 2/3 Flügel oder Ohren ----------
  function blob(o) {
    return memo('b', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, 0, 0), r = .3;
      ball(b, 0, r * .82, 0, r, 0, WHITE, 1, .82, 1, 8); ball(b, -.08, r * 1.1, .08, r * .42, 0, [1.25, 1.25, 1.25], 1, .7, 1, 6);
      for (const s of [1, -1]) { box(b, s * .1, r * .9, r * .86, .06, .1, .04, 3); box(b, s * .1 + .012, r * .93, r * .89, .025, .035, .02, 8, WHITE); }
      box(b, 0, r * .58, r * .9, .1, .025, .03, 3);
      if (o.crown) { lathe(b, 0, r * 1.52, 0, [[.14, 0], [.15, .06]], 8, 8, GOLD); for (let i = 0; i < 5; i++) { const a = i * 1.2566; box(b, Math.cos(a) * .12, r * 1.52 + .1, Math.sin(a) * .12, .05, .1, .05, 8, GOLD, .2); } }
      if (o.horns) for (const s of [1, -1]) box(b, s * .14, r * 1.6, 0, .06, .16, .06, 2, WHITE, .2);
      if (o.ears) for (const s of [1, -1]) box(b, s * .16, r * 1.62, 0, .09, .18, .05, 0, WHITE, .3);
      if (o.antenna) for (const s of [1, -1]) { box(b, s * .08, r * 1.75, .05, .02, .22, .02, 3); box(b, s * .08, r * 1.75 + .13, .05, .05, .05, .05, 2); }
      for (const s of [1, -1]) { const w = part(1, s * r * .8, r, 0); if (o.wings) box(w, s * .18, .02, 0, .36, .03, .24, 2, WHITE, 1, .6); }
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), k = Math.sin(t * (st.moving ? 9 : 3)); P[1].sy = 1 + k * .1; P[1].s = 1 - k * .05; P[1].sz = 1 - k * .05; P[1].ty = st.moving ? Math.max(0, k) * .16 : 0; P[2].rz = -.2 + Math.sin(t * 9) * .5; P[3].rz = .2 - Math.sin(t * 9) * .5; if (st.lunge) { P[0].tz = .14; P[1].sy = .8; } });
    });
  }
  // ---------- Krabbler (Spinne, Skorpion, Krebs, Käfer): 0 Wurzel, 1 Körper, 2-7 Beine, 8 Stachel, 9/10 Scheren ----------
  function bug(o) {
    return memo('g', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, .17, 0), w = o.crab ? 1.35 : 1;
      ball(b, 0, 0, o.spider ? -.14 : -.04, .2, 0, WHITE, w, .6, o.spider ? 1.1 : 1.25, 7); ball(b, 0, -.01, .16, .13, 0, [.85, .85, .85], w, .7, 1, 6);
      if (o.shell) ball(b, 0, .05, -.04, .19, 2, WHITE, w * .9, .5, 1.1, 6);
      for (const s of [1, -1]) box(b, s * .05, .03, .28, .035, .035, .02, o.glow ? 6 : 3, o.glow ? [1.5, 1.5, 1.5] : WHITE);
      for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1, z = (Math.floor(i / 2) - 1) * .13, l = part(1, s * .15 * w, 0, z); box(l, s * .12, .03, 0, .24, .04, .04, 3, WHITE); box(l, s * .25, -.07, 0, .045, .2, .045, 3); }
      const t = part(1, 0, .02, -.2);
      if (o.sting) { box(t, 0, .04, -.1, .1, .1, .16, 0); box(t, 0, .18, -.19, .09, .2, .09, 0); box(t, 0, .34, -.14, .08, .1, .18, 0); box(t, 0, .38, .0, .07, .07, .16, 0); box(t, 0, .34, .1, .05, .12, .05, 2, [1.2, 1.2, 1.2], .1); }
      for (const s of [1, -1]) { const c = part(1, s * .12 * w, 0, .2); if (o.claws) { box(c, s * .06, 0, .1, .06, .06, .22, 0); box(c, s * .09, 0, .26, .13, .08, .15, 0, [1.1, 1.1, 1.1], 1, .5); } }
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), mv = st.moving ? 1 : .08; for (let i = 0; i < 6; i++) { const k = Math.sin(t * 16 + i * 2.1) * mv; P[2 + i].ry = k * .5; P[2 + i].rz = (i % 2 ? 1 : -1) * Math.max(0, k) * .3; } P[8].rx = Math.sin(t * 2) * .1 - (st.lunge ? .6 : 0); P[9].ry = Math.sin(t * 3) * .2; P[10].ry = -Math.sin(t * 3) * .2; P[1].ty = Math.sin(t * 5) * .008; if (st.lunge) P[0].tz = .12; });
    });
  }
  // ---------- Kröte: 0 Wurzel, 1 Körper, 2-5 Beine ----------
  function frog(o) {
    return memo('f', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, .18, 0);
      ball(b, 0, .04, 0, .24, 0, WHITE, 1.1, .75, 1.15, 7); ball(b, 0, -.02, .06, .2, 1, WHITE, 1, .55, 1, 6);
      for (const s of [1, -1]) { ball(b, s * .13, .2, .14, .075, 0, WHITE, 1, 1, 1, 6); box(b, s * .13, .21, .2, .05, .06, .03, 3); }
      box(b, 0, .02, .27, .22, .02, .03, 3); if (o.crown) { lathe(b, 0, .25, 0, [[.1, 0], [.13, .09]], 6, 8, GOLD); for (let i = 0; i < 6; i++) box(b, Math.cos(i * 1.047) * .125, .37, Math.sin(i * 1.047) * .125, .04, .07, .04, 8, GOLD, .1); } if (o.spots) for (let i = 0; i < 4; i++) box(b, (i % 2 - .5) * .2, .2, -.05 - (i >> 1) * .12, .07, .04, .07, 2);
      for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = part(0, sx * .2, .16, sz * .14); box(l, sx * .03, -.08, sz > 0 ? .03 : 0, .09, .16, sz > 0 ? .09 : .2, 0, [.85, .85, .85]); box(l, sx * .03, -.15, .06, .12, .03, .16, 3); }
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), k = st.moving ? Math.max(0, Math.sin(t * 8)) : 0; P[1].ty = k * .2; P[1].rx = -k * .25; P[4].rx = k * .9; P[5].rx = k * .9; P[1].sy = 1 + Math.sin(t * 2.5) * .04; if (st.lunge) { P[0].tz = .15; P[1].rx = -.3; } });
    });
  }
  // ---------- Geist: 0 Wurzel, 1 Körper, 2/3 Arme ----------
  function ghost(o) {
    return memo('h', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, .2, 0);
      lathe(b, 0, 0, 0, [[.02, 0], [.14, .1], [.22, .4], [.24, .62], [.19, .82], [.0, .96]], 8, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566; box(b, Math.cos(a) * .12, .02, Math.sin(a) * .12, .08, .16, .08, 0, [.8, .8, .8], .2); }
      box(b, 0, .68, .19, .24, .2, .04, 3); for (const s of [1, -1]) box(b, s * .06, .7, .215, .05, .06, .02, 6, [1.6, 1.6, 1.6]);
      if (o.horns) for (const s of [1, -1]) box(b, s * .15, .95, 0, .06, .2, .06, 2, WHITE, .2);
      if (o.crown) lathe(b, 0, .93, 0, [[.13, 0], [.15, .08]], 6, 8, GOLD);
      for (const s of [1, -1]) { const a = part(1, s * .22, .52, 0); box(a, s * .04, -.02, .14, .08, .08, .34, 0, [.9, .9, .9]); if (o.scythe && s < 0) { box(a, s * .04, .1, .3, .03, .7, .03, 8, [.4, .3, .2]); box(a, s * .04 + .12, .42, .3, .3, .1, .03, 2, WHITE, .3); } }
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0); P[1].ty = Math.sin(t * 2.2) * .06; P[1].rx = st.moving ? .18 : .04; P[2].rx = Math.sin(t * 2) * .2 - .1; P[3].rx = -Math.sin(t * 2) * .2 - .1; P[1].rz = Math.sin(t * 1.3) * .05; if (st.lunge) { P[2].rx = -.8; P[3].rx = -.8; P[0].tz = .12; } });
    });
  }
  // ---------- Irrlicht: 0 Wurzel, 1 Kern, 2 Ring ----------
  function wisp(o) {
    return memo('w', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const c = part(0, 0, .5, 0); ball(c, 0, 0, 0, .15, 2, [1.35, 1.35, 1.35], 1, 1, 1, 7); ball(c, 0, 0, 0, .2, 0, WHITE, 1, .5, 1, 6); for (const s of [1, -1]) box(c, s * .05, .02, .14, .04, .05, .02, 3);
      box(c, 0, -.2, 0, .08, .2, .08, 2, WHITE, .2);
      const r = part(1, 0, 0, 0); for (let i = 0; i < 4; i++) { const a = i * 1.5708; box(r, Math.cos(a) * .3, Math.sin(a * 2) * .06, Math.sin(a) * .3, .07, .07, .07, o.rocks ? 0 : 2, [1.2, 1.2, 1.2], .5); }
      if (o.halo) lathe(c, 0, .26, 0, [[.14, 0], [.16, .025]], 8, 8, GOLD);
      if (o.wings) for (const s of [1, -1]) box(c, s * .24, .04, -.04, .26, .03, .2, 0, [1.2, 1.2, 1.2], 1, .5);
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0); P[1].ty = Math.sin(t * 2.4) * .07; P[2].ry = t * 2.2; if (st.lunge) P[0].tz = .15; });
    });
  }
  // ---------- Schlange / Wurm: 0 Wurzel, 1 Kopf, 2-7 Glieder ----------
  function serp(o) {
    return memo('s', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const h = part(0, 0, .36, .34);
      ball(h, 0, 0, 0, .15, 0, WHITE, 1, .85, 1.2, 7); box(h, 0, -.04, .16, .16, .07, .12, 1); for (const s of [1, -1]) { box(h, s * .1, .05, .1, .03, .05, .05, o.glow ? 6 : 3, o.glow ? [1.5, 1.5, 1.5] : WHITE); if (o.horns) box(h, s * .08, .16, -.04, .05, .16, .05, 2, WHITE, .2); if (o.fins) box(h, s * .17, .02, -.04, .1, .16, .03, 2); }
      if (o.crest) box(h, 0, .15, -.04, .04, .14, .2, 2);
      for (let i = 0; i < 6; i++) { const s = part(0, 0, .3 - i * .035, .2 - i * .17), r = .13 - i * .014; ball(s, 0, 0, 0, r, i % 2 && o.stripes ? 2 : 0, WHITE, 1, .85, 1.25, 6); box(s, 0, -r * .5, 0, r * 1.3, r * .5, r * 1.6, 1); if (o.spikes) box(s, 0, r, 0, .05, .1, .08, 2, WHITE, .2); if (i === 5 && o.rattle) box(s, 0, 0, -.12, .07, .07, .12, 2); }
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), a = st.moving ? .1 : .05, w = st.moving ? 9 : 2.5; P[1].tx = Math.sin(t * w) * a * .6; P[1].ty = Math.sin(t * 2) * .03; P[1].rx = st.lunge ? .4 : -.1; for (let i = 0; i < 6; i++) { P[2 + i].tx = Math.sin(t * w - (i + 1) * .9) * a; P[2 + i].ry = Math.cos(t * w - (i + 1) * .9) * .35; } if (st.lunge) P[1].tz = .2; });
    });
  }
  // ---------- Vogel: 0 Wurzel, 1 Körper, 2 Kopf, 3/4 Flügel, 5 Schwanz ----------
  function bird(o) {
    return memo('v', o, () => {
      const { P, part } = builder(), ws = o.bigwing ? 1.5 : 1; part(-1, 0, 0, 0); const b = part(0, 0, o.walk ? .26 : .5, 0);
      ball(b, 0, 0, 0, .19, 0, WHITE, 1, .95, 1.25, 7); ball(b, 0, -.05, .04, .15, 1, WHITE, 1, .8, 1, 6); for (const s of [1, -1]) box(b, s * .07, -.22, .02, .03, .14, .03, 2);
      const h = part(1, 0, .14, .16); ball(h, 0, .06, .02, o.owl ? .17 : .13, 0, WHITE, 1, 1, 1, 7); box(h, 0, .04, .16, .06, .05, .12, 2, WHITE, .3, .3);
      for (const s of [1, -1]) { box(h, s * .08, .09, .1, o.owl ? .07 : .035, o.owl ? .07 : .045, .03, o.glow ? 6 : 3, o.glow ? [1.5, 1.5, 1.5] : WHITE); if (o.ears) box(h, s * .08, .2, 0, .05, .12, .04, 0, WHITE, .2); if (o.horns) box(h, s * .07, .2, 0, .04, .14, .04, 2, WHITE, .2); }
      if (o.crest) box(h, 0, .2, -.02, .04, .14, .18, 2);
      for (const s of [1, -1]) { const w = part(1, s * .16, .06, 0); box(w, s * .22 * ws, 0, -.02, .44 * ws, .035, .26 * ws, 0, [.82, .82, .82], 1, .55); box(w, s * .34 * ws, -.005, -.06, .2 * ws, .03, .2 * ws, 2); }
      const t = part(1, 0, .0, -.2); box(t, 0, 0, -.12, o.tailfan ? .3 : .12, .03, .26, 2, WHITE, 1, 1);
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), f = Math.sin(t * 13); P[1].ty = Math.sin(t * 3) * .05; P[3].rz = f * .7; P[4].rz = -f * .7; P[5].rx = .2 + Math.sin(t * 3) * .1; P[2].ry = Math.sin(t * .8) * .3; if (st.lunge) { P[0].tz = .16; P[1].rx = .3; } });
    });
  }
  // ---------- Pilzwesen: 0 Wurzel, 1 Körper, 2/3 Füße ----------
  function mush(o) {
    return memo('m', o, () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, .1, 0);
      lathe(b, 0, 0, 0, [[.13, 0], [.11, .26]], 7, 1); lathe(b, 0, .2, 0, [[.31, 0], [.3, .08], [.2, .22], [0, .3]], 8, 0); lathe(b, 0, .2, 0, [[.0, -.01], [.29, 0]], 8, 1, [.8, .8, .8]);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .4; box(b, Math.cos(a) * .19, .36, Math.sin(a) * .19, .08, .04, .08, 2); }
      for (const s of [1, -1]) box(b, s * .05, .14, .115, .035, .05, .02, 3);
      if (o.lantern) ball(b, .0, .58, 0, .06, 2, [1.5, 1.5, 1.5], 1, 1, 1, 5);
      for (const s of [1, -1]) { const f = part(0, s * .07, .1, 0); box(f, 0, -.05, .02, .08, .1, .12, 3); }
      return model(P, (P, st, now) => { const t = st.frozen ? 0 : now / 1000 + (st.seed || 0), k = st.moving ? Math.sin(t * 10) : 0; P[1].rz = k * .1; P[2].rx = k * .6; P[3].rx = -k * .6; P[1].sy = 1 + Math.sin(t * 2.2) * .03; if (st.lunge) { P[0].tz = .12; P[1].rx = .3; } });
    });
  }
  M3D.body = { quad, blob, bug, frog, ghost, wisp, serp, bird, mush };

  // ---------- Farben aus einem alten Pixelbild lesen ----------
  const SC = document.createElement('canvas'); SC.width = 200; SC.height = 240; const sctx = SC.getContext('2d', { willReadFrequently: true });
  // Lebensbalken und Namen gehören nicht zum Körper: beim Farbenlesen weglassen
  { const fr = sctx.fillRect.bind(sctx), BAR = new Set(['#7bd35b', '#f0c040', '#e5533f', '#bfeaff']); sctx.fillRect = (x, y, w, h) => { const f = sctx.fillStyle; if (typeof f === 'string' && (BAR.has(f) && h <= 6 && w > h * 3 || /^rgba\(0, 0, 0, 0\.[56]/.test(f) && h <= 8 && w > 20)) return; fr(x, y, w, h); }; sctx.fillText = sctx.strokeText = () => {}; }
  let sampling = false; const _active = M3D.active; M3D.active = () => !sampling && _active();
  function sample(fn) {
    const keep = ctx; let d = null; sampling = true;
    try { sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.clearRect(0, 0, 200, 240); ctx = sctx; sctx.save(); fn(100, 200); sctx.restore(); ctx = keep; d = sctx.getImageData(0, 0, 200, 240).data; } catch (e) { } finally { ctx = keep; sampling = false; }
    const R = { main: [.6, .6, .6], sec: [.8, .8, .8], acc: [.9, .5, .3], dark: [.2, .2, .2], top: null, mid: null, bot: null, n: 0 }; if (!d) return R;
    let y0 = 240, y1 = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 200; x += 2) if (d[(y * 200 + x) * 4 + 3] > 110) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (y1 <= y0) return R;
    const bins = new Map(), zone = [new Map(), new Map(), new Map()], hh = y1 - y0 + 1;
    for (let y = y0; y <= y1; y++) { const zn = zone[Math.min(2, Math.floor((y - y0) / hh * 3))]; for (let x = 0; x < 200; x++) { const i = (y * 200 + x) * 4; if (d[i + 3] < 110) continue; const r = d[i], g = d[i + 1], b = d[i + 2], k = (r >> 4 << 8) | (g >> 4 << 4) | (b >> 4); let e = bins.get(k); if (!e) bins.set(k, e = [0, 0, 0, 0]); e[0]++; e[1] += r; e[2] += g; e[3] += b; if (Math.max(r, g, b) > 70) zn.set(k, (zn.get(k) || 0) + 1); R.n++; } }
    const L = [...bins.entries()].map(([k, e]) => ({ k, n: e[0], c: [e[1] / e[0] / 255, e[2] / e[0] / 255, e[3] / e[0] / 255] })).sort((a, b) => b.n - a.n), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mx = c => Math.max(c[0], c[1], c[2]), sat = c => mx(c) - Math.min(c[0], c[1], c[2]);
    const lit = L.filter(e => mx(e.c) > .28); let m = lit[0] || L[0]; if (L[0] && mx(L[0].c) <= .28 && mx(L[0].c) > .1 && L[0].n > R.n * .45) m = { k: L[0].k, n: L[0].n, c: dim(L[0].c, 1.5) }; R.main = m.c;
    const s2 = lit.find(e => dist(e.c, m.c) > .28 && e.n > R.n * .03); R.sec = s2 ? s2.c : dim(m.c, 1.25);
    let best = null, bs = 0; for (const e of lit) { if (e.n < R.n * .012) continue; const v = sat(e.c) * (.4 + dist(e.c, m.c)) * (s2 ? .5 + dist(e.c, s2.c) : 1); if (v > bs && dist(e.c, m.c) > .2) { bs = v; best = e; } } R.acc = best ? best.c : (s2 ? s2.c : dim(m.c, 1.4));
    const dk = L.find(e => mx(e.c) <= .28 && e.n > R.n * .02); R.dark = dk ? dim(dk.c, 1.3) : dim(m.c, .45);
    const zc = z => { let b = -1, bk = null; for (const [k, n] of z) if (n > b) { b = n; bk = k; } return bk == null ? m.c : bins.get(bk).slice(1).map((v, i) => v / bins.get(bk)[0] / 255); };
    R.top = zc(zone[0]); R.mid = zc(zone[1]); R.bot = zc(zone[2]);
    return R;
  }
  M3D.sample = sample;

  // ---------- Gegner ----------
  const MK = new Map();
  function kindOf(m) {
    let K = MK.get(m.t); if (K) return K;
    const T = MT[m.t] || {}, n = T.name || '', top = (T.top || 24) / 32, big = BOSS(m.t);
    const col = sample((x, y) => { const sc = Math.min(1, 150 / ((T.top || 24) * 1.3 + 20)); ctx.translate(x, y); ctx.scale(sc, sc); _monster({ ...m, hpPct: 100, elite: false, alertAt: 0, hitAt: 0, frozen: false, frozenUntil: 0, lunge: -1e9, face: 1, x: me.x, y: me.y }, 0, 0, 1, 1000); });
    const is = r => r.test(n), c = col; let mdl, H0, P, noFace = false;
    const crown = is(/könig|kaiser|fürst|Hrim|Anhur|Namenlose/i);
    const B2 = M3D.body2, gp = (acc, glow) => pal(c.main, c.sec, acc || c.sec, c.dark, '#c8ced6', c.sec, glow || c.acc, c.dark);
    if (is(/Schleim/i)) { mdl = blob({ crown }); H0 = .56; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Sandkaiserin|Skorpion/i)) { mdl = bug({ sting: 1, claws: 1 }); H0 = .56; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Grimmbauch/i)) { mdl = frog({ spots: 1, crown: 1 }); H0 = .48; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Hydra/i)) { mdl = B2.dragon({ heads: 3, nowings: 1 }); H0 = 1.3; P = pal(c.main, c.sec, c.acc, c.dark, 0, 0, '#ffd23a'); }
    else if (is(/Drache|Wyrm/i)) { mdl = B2.dragon({}); H0 = 1.3; P = pal(c.main, c.sec, c.acc, c.dark, 0, 0, '#ffd23a'); }
    else if (is(/Schlangenpriester/i)) { mdl = B2.cobra({ staff: 1 }); H0 = 1.15; P = pal(c.main, c.sec, c.acc, c.dark, 0, 0, c.acc); }
    else if (is(/Giftspucker/i)) { mdl = B2.plant(); H0 = .72; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Dünenwurm/i)) { mdl = B2.sandworm(); H0 = 1.25; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Frostwicht|Splittergeist/i)) { const dk = Math.max(...c.main) < .45; mdl = B2.shard(); H0 = .86; P = pal(dk ? c.acc : c.main, c.sec, dk ? c.sec : c.acc, c.dark, 0, 0, c.sec); }
    else if (is(/Magmakriecher/i)) { mdl = quad({ len: .8, bw: .3, bh: .2, leg: .12, tail: 4, spikes: 1, glow: 1 }); H0 = .45; P = pal(c.main, c.sec, c.acc, c.dark, 0, 0, c.acc); }
    else if (is(/Dornfee/i)) { mdl = human({ robe: 1, long: 1, fwings: 1, sleeve: true }); H0 = 1.12; P = pal('#f0d0b8', '#4aa052', '#3a8444', c.acc, '#c8ced6', c.sec, c.main, c.dark); }
    else if (is(/Wolf|Panther|Nachtmahr/i)) { mdl = quad({ ears: 1, tail: 2, glow: is(/Nacht/i) ? 1 : 0 }); H0 = .72; P = pal(c.main, c.sec, c.acc, c.dark, 0, 0, '#ff5040'); }
    else if (is(/Eber/i)) { mdl = quad({ ears: 2, tail: 1, tusks: 1, bw: .36, bh: .34, leg: .2, mane: 1 }); H0 = .7; P = pal(c.main, c.sec, c.dark, c.dark); }
    else if (is(/Hirsch/i)) { mdl = quad({ ears: 1, tail: 1, antlers: 1, leg: .4, neck: .2, len: .7 }); H0 = 1.1; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Spinne/i)) { mdl = bug({ spider: 1, glow: 1 }); H0 = .34; P = pal(c.main, c.sec, c.acc, c.dark, 0, 0, '#ff4030'); }
    else if (is(/Krabbler|Skarab|Kriecher/i)) { mdl = bug({ shell: 1, claws: is(/Krabbler/i) ? 1 : 0 }); H0 = .34; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Kröte/i)) { mdl = frog({ spots: 1 }); H0 = .48; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Wurm/i)) { mdl = serp({ spikes: 1 }); H0 = .5; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Irrlicht/i)) { mdl = wisp({}); H0 = .75; P = pal(c.main, c.sec, c.acc, c.dark); }
    else if (is(/Dämon|Ignar/i)) { mdl = B2.golemM({ wings: 1, horns: 1 }); H0 = 1.17; P = gp(c.sec, c.acc); }
    else if (is(/Golem|Koloss|Titan|Götze|Tzaka|Vulkar|Prismenfürst|Baumgeist|Tempelwächter|Schatzwächter|Hrim|Krag|Yeti/i)) {
      mdl = B2.golemM({ crystals: is(/Kristall|Prism|Eis|Hrim/i) ? 1 : 0, leaves: is(/Laub|Baumgeist/i) ? 1 : 0, rocks: is(/Magma|Lava|Tempel|Götze/i) ? 1 : 0, horns: is(/Krag/i) ? 1 : 0, crown: crown || is(/Tzaka|Vulkar/i) ? 1 : 0, mask: is(/Tzaka/i) ? 1 : 0, beard: is(/Hrim|Vulkar/i) ? 1 : 0, wp: is(/Krag|Hrim|Vulkar/i) ? 4 : is(/wächter/i) ? 2 : 0, fur: is(/Yeti/i) ? 1 : 0, nocore: is(/Yeti/i) ? 1 : 0 });
      H0 = 1.17; P = gp(is(/Laub|Baumgeist/i) ? c.acc : c.sec, is(/Yeti/i) ? '#5ac8ff' : c.acc); if (is(/Hrim/i)) P = pal(c.sec, c.main, c.acc, c.dark, '#c8ced6', c.sec, '#c8f4ff', c.dark);
    }
    else if (is(/Rüstung/i)) { mdl = human({ helm: 2, armor: 1, pauld: 1, wp: 1, sleeve: true }); H0 = 1.12; P = pal(c.main, c.main, c.bot || c.main, c.sec, c.acc, c.sec, c.acc, c.dark); }
    else if (is(/Geist|Schatten|Wichtel|Wicht|Namenlose|Nebelmutter|Wurzelmutter|Schnitter|Abt/i)) { mdl = ghost({ horns: is(/Wichtel/i) ? 1 : 0, crown: crown && !is(/Namenlose/i), scythe: is(/Schnitter/i) ? 1 : 0 }); H0 = 1.15; P = pal(is(/Nebelmutter/i) ? c.sec : c.main, c.sec, c.acc, dim(c.dark, .6), 0, 0, c.acc); }
    else if (is(/Skelett|Knochen|Leiche|Grabwächter|Sethos/i)) { mdl = human({ helm: 4, bald: 1, ribs: 1, sleeve: false, wp: crown ? 2 : 1, shield: is(/Skelett/i) ? 1 : 0, crown: crown ? 1 : 0, cape: crown ? 1 : 0 }); H0 = 1.12; P = pal(c.main, dim(c.main, .8), dim(c.main, .7), c.main, '#c8ced6', c.sec, c.acc, c.dark); }
    else if (is(/Mumie|Anhur/i)) { mdl = human({ helm: 6, bald: 1, glow: 1, crown: crown ? 1 : 0, sleeve: true, wp: crown ? 3 : 0 }); H0 = 1.12; P = pal(c.main, c.main, dim(c.main, .85), c.sec, c.acc, c.sec, c.acc, c.dark); }
    else if (is(/Magier|Priester|Hexe|Vandor|Königin|Kaiserin|Ixal/i)) { mdl = human({ robe: 1, helm: is(/Priester|Vandor|Magier/i) ? 3 : 0, long: 1, wp: 3, crown: crown || is(/Ixal/i) ? 1 : 0 }); H0 = 1.15; P = pal(is(/Frost|Eis/i) ? '#dcecff' : '#e8c9a8', c.mid || c.main, c.bot || c.main, c.sec, '#c8ced6', c.sec, c.acc, c.dark); }
    else if (is(/Echsen/i)) { mdl = human({ bald: 1, snout: 1, wp: 6, shield: 1, sleeve: false }); H0 = 1.12; P = pal(c.main, c.mid || c.sec, c.bot || c.main, c.main, '#c8ced6', c.acc, c.acc, c.dark); }
    else if (is(/Ork|Räuber|Arenameister/i)) { const ork = is(/Ork/i); mdl = human({ bulk: ork ? 1.25 : 1, helm: is(/schütze|Räuber$/i) ? 3 : 0, bald: ork ? 1 : 0, ears: ork ? 1 : 0, wp: ork ? 4 : is(/schütze/i) ? 5 : 1, cape: is(/hauptmann/i) ? 1 : 0, hat: is(/hauptmann/i) ? 1 : 0, sleeve: !ork }); H0 = 1.12; P = pal(ork ? c.main : '#e0b088', ork ? c.sec : c.mid || c.main, c.bot || c.dark, c.dark, '#c8ced6', c.acc, c.acc, c.dark); }
    else { mdl = quad({ ears: 2, tail: 1 }); H0 = .72; P = pal(c.main, c.sec, c.acc, c.dark); }
    K = { mdl, P, s: Math.max(.55, Math.min(4.2, top * (big ? 1.0 : 1.05) / H0)), h: top * 1.05, big };
    MK.set(m.t, K); return K;
  }
  const _monster = drawMonster;
  drawMonster = function (m, Xp, Yp, z, now) {
    if (!M3D.active()) return _monster.apply(this, arguments);
    const K = M3D.kindOf(m), sp = TP.spot(Xp, Yp), elite = !!m.elite, sc = elite ? 1.25 : 1, frozen = (m.frozenUntil && now < m.frozenUntil) || m.frozen;
    const dp = Math.hypot(me.x - sp.x, me.y - sp.z), lunge = now - m.lunge < 300;
    let a = heading(m, sp.x, sp.z, null); const hd = M3D.headOf(m);
    if (!hd.moved && dp < 7 || lunge || (m.wind && dp < 3)) a = heading(m, sp.x, sp.z, toward(sp.x, sp.z, me.x, me.y));
    const I = add(K.mdl, sp, a, K.s * sc * z * sp.s, K.P, { moving: hd.moved && !frozen, lunge, frozen, seed: (m.sp || 0) % 7 });
    if (now - (m.hitAt || 0) < 110) I.flash = .65; else if (frozen) I.flash = .35; else if (elite) I.flash = .1 + .06 * Math.sin(now / 200);
    const big = K.big, hh = K.h * sc + .18;
    if (m.hpPct < 100 || big || elite || (m.alertAt && now - m.alertAt < 900)) TP.later.push({ x: sp.x, z: sp.z, h: hh, draw: g => {
      const bw = big ? 80 : 26;
      if (m.alertAt && now - m.alertAt < 900) { g.font = '700 18px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.fillStyle = '#ff5a3a'; g.strokeText('!', 0, -12); g.fillText('!', 0, -12); }
      if (m.hpPct < 100 || big || elite) {
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-bw / 2 - 1, -1, bw + 2, 7); g.fillStyle = m.hpPct > 50 ? '#7bd35b' : m.hpPct > 25 ? '#f0c040' : '#e5533f'; g.fillRect(-bw / 2, 0, bw * clamp(m.hpPct, 0, 100) / 100, 5);
        if (big || elite) { const lbl = big ? MT[m.t].name : (window.eliteTag ? window.eliteTag(m) : 'Champion: ') + MT[m.t].name; g.font = `700 ${big ? 13 : 11}px "Pixelify Sans", monospace`; g.textAlign = 'center'; g.fillStyle = big ? '#ffb27a' : '#ffd23a'; g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 3; g.strokeText(lbl, 0, -4); g.fillText(lbl, 0, -4); }
      }
    } });
  };

  // ---------- Kreaturen ----------
  const SPM = new Map(), CK = new Map();
  function creature(sid, sh) {
    const key = sid + '|' + (sh ? 1 : 0); let K = CK.get(key); if (K) return K;
    if (!SPM.size) for (const s of SPECIES) SPM.set(s.id, s);
    const S = SPM.get(sid) || { a: 'quad', f: [], pal: ['#888', '#bbb', '#e84', '#333'], k: 1 }, f = new Set(S.f || []), has = k => f.has(k) ? 1 : 0;
    let p = S.pal || ['#888', '#bbb', '#e84', '#333']; if (sh) p = [p[2], p[1], p[0], p[3]];
    const P = pal(p[0], p[1], p[2], p[3] || '#333', p[2], p[1], p[2], p[3] || '#333');
    const ears = has('longears') ? 3 : has('roundears') ? 2 : has('ears') ? 1 : 0, tail = has('flametail') || has('glowtail') ? 3 : has('bushy') ? 2 : has('thintail') ? 1 : has('tailfan') ? 2 : 1, wings = has('bigwing') ? 1.3 : has('wings') ? .9 : 0, horns = has('horns'), big = has('big') ? 1.25 : has('small') ? .8 : 1;
    let mdl, H0 = .7, hov = 0;
    switch (S.a) {
      case 'blob': mdl = blob({ horns, ears: ears ? 1 : 0, antenna: has('antenna'), wings: wings ? 1 : 0 }); H0 = .56; break;
      case 'bug': mdl = bug({ shell: 1, glow: has('lantern'), sting: has('thintail') }); H0 = .36; break;
      case 'crab': mdl = bug({ crab: 1, claws: 1, shell: has('rocks') || has('crystals') }); H0 = .36; break;
      case 'golem': mdl = human({ bulk: 1.45, arms: 1.6, head: .8, bald: 1, glow: 1, pauld: has('rocks') || has('crystals'), horns }); H0 = 1.15; break;
      case 'mush': mdl = mush({ lantern: has('lantern') }); H0 = .6; break;
      case 'serp': mdl = serp({ horns, crest: has('crest'), spikes: has('spikes'), stripes: has('stripes') || has('segments'), fins: has('gills') || has('fins') }); H0 = .5; break;
      case 'bird': mdl = bird({ bigwing: has('bigwing'), owl: has('owl'), crest: has('crest'), ears: ears ? 1 : 0, tailfan: has('tailfan'), horns }); H0 = .78; break;
      case 'wisp': mdl = wisp({ halo: has('halo'), rocks: has('rocks') || has('crystals'), wings: wings ? 1 : 0 }); H0 = .75; break;
      default: mdl = quad({ ears, tail, wings, horns, antlers: has('antlers'), mane: has('mane') || has('flamemane') || has('icemane'), spikes: has('spikes') || has('icicles'), stripes: has('stripes'), rocks: has('rocks') || has('crystals'), crest: has('crest'), len: has('long') ? .8 : .58, glow: has('legend') });
    }
    K = { mdl, P, s: (S.k || 1) * big * .62 / H0 * (S.a === 'golem' ? 1.5 : 1), hov };
    CK.set(key, K); return K;
  }
  M3D.kindOf = kindOf; if (!M3D.creature) M3D.creature = creature;
  const _monSprite = drawMonSprite;
  drawMonSprite = function (sid, sh, Xp, Yp, z, face, now, opt = {}) {
    if (!M3D.active()) return _monSprite.apply(this, arguments);
    const K = M3D.creature(sid, sh), sp = TP.spot(Xp, Yp), s = MS.get(sid, sh), sc = z * (opt.scale || 1.35);
    const cl = TP.cell(), T = cl.k === 'me' && M3D.headOf(me).a != null ? M3D.headOf(me) : M3D.track(sp.x, sp.z, face < 0 ? -1.2 : 1.2);
    const I = add(K.mdl, sp, T.a, K.s * sc / 1.35 * sp.s, K.P, { moving: !!opt.moving, seed: opt.seed || 0, lunge: !!opt.ox && Math.abs(opt.ox) > 3 });
    if (opt.alpha != null && opt.alpha < .9) I.alpha = .5; if (opt.flash) I.flash = Math.min(.8, opt.flash); else if (sh || opt.glow) I.flash = .1 + .08 * Math.sin(now / 160);
    return Yp - s.ay * sc;
  };

  // ---------- Fuchs, Pferd, Kleintiere ----------
  const fox = () => quad({ ears: 1, tail: 2, len: .5, bw: .22, bh: .2, leg: .16 }), FOXP = pal('#e07a2e', '#f6ead8', '#f6ead8', '#3a2a22');
  const _fox = drawFox;
  drawFox = function (Xp, Yp, z, face, moving, now) {
    if (!M3D.active()) return _fox.apply(this, arguments);
    const sp = TP.spot(Xp, Yp), T = M3D.track(sp.x, sp.z, face < 0 ? -1.2 : 1.2); add(fox(), sp, T.a, .8 * z * sp.s, FOXP, { moving });
  };
  const horse = () => quad({ ears: 1, tail: 2, mane: 1, len: .86, bw: .3, bh: .32, leg: .36, neck: .26 });
  function horseAt(Xp, Yp, z, face, moving, colors) {
    const c = TP.cell(), sp = TP.spot(Xp, Yp); let a;
    if (c.k === 'me') a = M3D.headOf(me).a; else if (c.it && c.it.p) a = M3D.headOf(c.it.p).a; else a = M3D.track(sp.x, sp.z, face < 0 ? -1.2 : 1.2).a;
    add(horse(), sp, a == null ? 0 : a, .8 * z * sp.s, colors, { moving });
  }
  const HP0 = pal('#8a5a32', '#a87a4a', '#3a2416', '#2b1d12');
  const _horse = drawHorse;
  drawHorse = function (Xp, Yp, z, face, moving, now) { if (!M3D.active()) return _horse.apply(this, arguments); horseAt(Xp, Yp, z, face, moving, HP0); };
  if (window.drawMyHorse) {
    const _mh = window.drawMyHorse, HM = new Map();
    window.drawMyHorse = function (Xp, Yp, z, face, moving, now) {
      if (!M3D.active()) return _mh.apply(this, arguments);
      // reitet man eine Kreatur, meldet die alte Funktion sie selbst an; sonst Farben des Pferdes aus dem alten Bild
      if (typeof rideCre === 'function' && rideCre()) return _mh.apply(this, arguments);
      const key = String(me.mount || me.horse || 0); let P = HM.get(key);
      if (!P) { const c = sample((x, y) => { ctx.translate(x, y); _mh(0, 0, 1.5, 1, false, 1000); }); P = c.n > 40 ? pal(c.main, c.sec, c.acc, c.dark) : HP0; HM.set(key, P); }
      horseAt(Xp, Yp, z, face, moving, P);
    };
  }
  const _critter = drawCritter, CRP = new Map();
  drawCritter = function (c, Xp, Yp, z, now) {
    if (!M3D.active()) return _critter.apply(this, arguments);
    const sp = TP.spot(Xp, Yp), a = heading(c, sp.x, sp.z, null), k = c.k;
    let P = CRP.get(k); if (!P) { const s = sample((x, y) => { ctx.translate(x, y); _critter({ ...c, face: 1, moving: false }, 0, 0, 3, 1000); }); P = pal(s.main, s.sec, s.acc, s.dark); CRP.set(k, P); }
    const mdl = k === 'rabbit' ? quad({ ears: 3, tail: 2, len: .3, bw: .18, bh: .18, leg: .1 }) : k === 'deer' ? quad({ ears: 1, tail: 1, antlers: 1, leg: .36, neck: .18, len: .62 }) : /bird|crow|gull|owl|butter|bat|fly/.test(k) ? M3D.body.bird({}) : /frog|toad/.test(k) ? frog({}) : /crab|beetle|spider/.test(k) ? bug({ crab: 1, claws: 1 }) : quad({ ears: 2, tail: 1, len: .4, bw: .2, bh: .2, leg: .14 });
    add(mdl, sp, a, (k === 'deer' ? .85 : .75) * z * sp.s, P, { moving: c.moving });
  };
})();

// ================= Landschaft: Bäume, Felsen, Büsche, Häuser als Modelle =================
// Wird in Blöcken von 16x16 Feldern zu je einem Netz zusammengebaut und nur neu gebaut, wenn sich dort etwas ändert.
(() => {
  if (!M3D.ok) return;
  const gl = TP.gl, { box, lathe, ball, horiz } = M3D.geo, { dim } = M3D, WHITE = [1, 1, 1];
  // Farben eines Pixelbilds in fünf Höhenbändern (oben -> unten)
  const CI = new WeakMap(); let cid = 1;
  function cols(c) {
    let R = CI.get(c); if (R) return R;
    R = { id: cid++, b: [[.3, .6, .3], [.3, .6, .3], [.25, .5, .25], [.25, .5, .25], [.4, .3, .2]], main: [.4, .5, .4], trunk: [.4, .3, .2], w: c.width / TS, h: c.height / TS, acc: [.8, .3, .3] };
    try {
      const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) {
        const dom = (ya, yb, xa, xb) => { const m = new Map(); let n = 0; for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 200) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; if (Math.max(r, g, b) < 62) continue; const k = (r >> 4 << 8) | (g >> 4 << 4) | (b >> 4); let e = m.get(k); if (!e) m.set(k, e = [0, 0, 0, 0]); e[0]++; e[1] += r; e[2] += g; e[3] += b; n++; } let best = null; for (const e of m.values()) if (!best || e[0] > best[0]) best = e; return best ? [best[1] / best[0] / 255, best[2] / best[0] / 255, best[3] / best[0] / 255] : null; };
        const hh = y1 - y0 + 1, mid = Math.round((x0 + x1) / 2), tw = Math.max(2, Math.round((x1 - x0) * .12));
        R.main = dom(y0, y1, x0, x1) || R.main;
        for (let k = 0; k < 5; k++) R.b[k] = dom(y0 + Math.floor(hh * k / 5), y0 + Math.floor(hh * (k + 1) / 5) - 1, x0, x1) || R.main;
        R.trunk = dom(y1 - Math.max(2, Math.floor(hh * .12)), y1, mid - tw, mid + tw) || R.b[4];
        R.w = (x1 - x0 + 1) / TS; R.h = hh / TS;
        // auffälligste Nebenfarbe (Beeren, Blüten, Fenster)
        let bs = 0; const m = R.main; for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) { const i = (y * w + x) * 4; if (d[i + 3] < 200) continue; const c2 = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], s = (Math.max(...c2) - Math.min(...c2)) * Math.hypot(c2[0] - m[0], c2[1] - m[1], c2[2] - m[2]); if (s > bs) { bs = s; R.acc = c2; } }
      }
    } catch (e) { }
    CI.set(c, R); return R;
  }
  // ---------- Urformen (um den Fußpunkt gebaut, Farben fest eingebacken) ----------
  const S8 = 8;
  const hsh = (n, seed) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const mixc = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const RB = [[.6, -.62], [1, -.1], [.88, .42], [.5, .8]], RR = [[1, 0], [1.06, .32], [.8, .7], [.42, .94]];
  // Unregelmäßiger Klumpen (Laub, Fels): Ringe aus Punkten, jeder Punkt etwas verschoben, jede Fläche leicht anders getönt
  function clump(a, cx, cy, cz, rx, ry, cTop, cBot, seed, sw, rings, y0, y1, seg, jit) {
    const T = M3D.geo.tri; rings = rings || RB; seg = seg || 7; jit = jit == null ? .34 : jit; if (y0 == null) { y0 = -.86; y1 = .96; }
    const P = rings.map((rg, k) => { const row = []; for (let j = 0; j < seg; j++) { const an = (j + k * .5) / seg * Math.PI * 2 + seed, f = 1 + (hsh(k * 17 + j, seed) - .5) * jit; row.push([cx + Math.cos(an) * rg[0] * rx * f, cy + (rg[1] + (hsh(k * 31 + j + 5, seed) - .5) * .16 * (k ? 1 : 0)) * ry, cz + Math.sin(an) * rg[0] * rx * f]); } return row; });
    const o = [cx, cy + (y0 + y1) * ry * .5, cz], bot = [cx, cy + y0 * ry, cz], top = [cx, cy + y1 * ry, cz]; let fi = 0;
    const face = (p, q, r) => { const t = Math.min(1, Math.max(0, ((p[1] + q[1] + r[1]) / 3 - bot[1]) / (top[1] - bot[1]))), k = .93 + hsh(fi++, seed + 3) * .15, c = mixc(cBot, cTop, t * t * (3 - 2 * t)); T(a, p, q, r, o, [c[0] * k, c[1] * k, c[2] * k], S8, sw); };
    const n = P.length;
    for (let j = 0; j < seg; j++) { const j1 = (j + 1) % seg; if (y0 < rings[0][1] - .01) face(bot, P[0][j], P[0][j1]); face(top, P[n - 1][j], P[n - 1][j1]); for (let k = 0; k < n - 1; k++) { face(P[k][j], P[k][j1], P[k + 1][j]); face(P[k][j1], P[k + 1][j1], P[k + 1][j]); } }
  }
  function tree(C, v) {
    const a = [], H = Math.max(1.3, C.h), R = Math.min(.95, Math.max(.45, C.w * .46)), th = H * .42, tk = C.trunk;
    lathe(a, 0, 0, 0, [[.21, 0], [.13, .1], [.095, th * .5], [.08, th + .15]], 6, S8, tk, 1, 1, 0, v);
    for (let i = 0; i < 3; i++) { const an = i * 2.1 + v * 1.7; box(a, Math.cos(an) * .15, .035, Math.sin(an) * .15, .1 + Math.abs(Math.cos(an)) * .16, .07, .1 + Math.abs(Math.sin(an)) * .16, S8, dim(tk, .86)); }
    const n = 3 + (v % 2), sw = .05, top = dim(C.b[0], 1.1), bot = dim(C.b[3] || C.b[2], .78);
    for (let i = 0; i < n; i++) {
      const an = i * 2.4 + v, r = R * (i === 0 ? .8 : .56 + (i % 2) * .08), ox = i === 0 ? 0 : Math.cos(an) * R * .46, oz = i === 0 ? 0 : Math.sin(an) * R * .46, y = i === 0 ? H - r * .82 : th + r * .5 + (i % 2) * .14;
      if (i) box(a, ox * .5, th + (y - th) * .3, oz * .5, .05 + Math.abs(ox) * .9, .05, .05 + Math.abs(oz) * .9, S8, dim(tk, .9));
      clump(a, ox, y, oz, r, r * .86, i === 0 ? top : dim(top, .93), bot, v * 3 + i * 7, sw);
    }
    return a;
  }
  function pine(C, v) {
    const a = [], T = M3D.geo.tri, H = Math.max(1.4, C.h), R = Math.min(.8, Math.max(.4, C.w * .46)), th = H * .2;
    lathe(a, 0, 0, 0, [[.15, 0], [.09, .1], [.065, th + .2]], 6, S8, C.trunk);
    for (let i = 0; i < 5; i++) {
      const y = th + (H - th) * i / 5.6, r = R * (1 - i * .175), hh = (H - th) * (i === 4 ? .34 : .4), col = C.b[Math.max(0, 3 - Math.floor(i * .8))], ap = [0, y + hh, 0], ce = [0, y + .06, 0], ring = [];
      for (let j = 0; j < 8; j++) { const an = j / 8 * Math.PI * 2 + i * .45 + v, long = j % 2, rr = r * (long ? 1 : .68) * (.92 + hsh(i * 9 + j, v) * .16); ring.push([Math.cos(an) * rr, y - (long ? r * .1 : 0), Math.sin(an) * rr]); }
      for (let j = 0; j < 8; j++) { const p = ring[j], q = ring[(j + 1) % 8]; T(a, ap, p, q, [0, y + hh * .3, 0], dim(col, j % 2 ? 1.06 : .9), S8, .035); T(a, ce, p, q, [0, y + 2, 0], dim(col, .58), S8, .035); }
    }
    return a;
  }
  function palm(C, v) {
    const a = [], T = M3D.geo.tri, H = Math.max(1.6, C.h) * .9, N = 6, bend = k => k * k * .42, tk = C.trunk;
    for (let i = 0; i < N; i++) { const y0 = H * i / N, r = .1 - i * .008; lathe(a, bend(i / N), y0, 0, [[r + .014, 0], [r, H / N * .5], [r - .004, H / N + .01]], 6, S8, dim(tk, .86 + (i % 2) * .2), 1, 1, 0, i * .5); }
    lathe(a, 0, 0, 0, [[.17, 0], [.12, .08]], 6, S8, dim(tk, .8));
    const tx = bend(1), R = Math.max(.75, C.w * .52), g0 = dim(C.b[0], 1.08), g1 = dim(C.b[1] || C.b[0], .78);
    for (let i = 0; i < 9; i++) {
      const an = i * .698 + v, cx = Math.cos(an), cz = Math.sin(an), px = -cz, pz = cx, up = i % 2 ? .28 : .12, L = R * (i % 2 ? .82 : 1); let prev = null;
      for (let k = 0; k <= 5; k++) { const t = k / 5, d0 = L * t, y = H + .1 + up * Math.sin(t * 1.9) * 1.2 - t * t * L * .62, w = .16 * Math.sin(Math.min(1, t * 1.25 + .12) * 3.14) + .012, c = [tx + cx * d0, y, cz * d0], l = [c[0] + px * w, y - w * .35, c[2] + pz * w], r = [c[0] - px * w, y - w * .35, c[2] - pz * w];
        if (prev) { const col = mixc(g0, g1, t), o = [c[0], y - 5, c[2]]; T(a, prev[0], prev[1], c, o, col, S8, 0); T(a, prev[1], l, c, o, col, S8, 0); T(a, prev[0], prev[2], c, o, dim(col, .86), S8, 0); T(a, prev[2], r, c, o, dim(col, .86), S8, 0); }
        prev = [c, l, r]; }
    }
    for (let i = 0; i < 3; i++) ball(a, tx + Math.cos(i * 2.1 + v) * .09, H - .03, Math.sin(i * 2.1 + v) * .09, .065, S8, [.36, .24, .13], 1, 1, 1, 5);
    for (let i = 0; i < a.length; i += 11) a[i + 10] = a[i + 1] > H * .8 ? .05 * a[i + 1] : 0;
    return a;
  }
  function dead(C, v) {
    const a = [], H = Math.max(1.2, C.h) * .85; lathe(a, 0, 0, 0, [[.12, 0], [.07, H * .6], [.03, H]], 5, S8, C.trunk);
    for (let i = 0; i < 3; i++) { const an = i * 2.1 + v, y = H * (.45 + i * .15); box(a, Math.cos(an) * .2, y + .1, Math.sin(an) * .2, .06 + Math.abs(Math.cos(an)) * .36, .05, .06 + Math.abs(Math.sin(an)) * .36, S8, dim(C.trunk, .9)); box(a, Math.cos(an) * .38, y + .22, Math.sin(an) * .38, .04, .24, .04, S8, dim(C.trunk, .85)); }
    return a;
  }
  function cactus(C) {
    const a = [], H = Math.max(.9, C.h) * .9, m = C.main, rib = (x, y, z, r, h) => lathe(a, x, y, z, [[r * .8, 0], [r, h * .12], [r, h * .8], [r * .7, h * .95], [0, h]], 10, S8, m);
    rib(0, 0, 0, .15, H); rib(.3, H * .42, 0, .085, H * .4); rib(-.27, H * .3, 0, .08, H * .32);
    box(a, .17, H * .46, 0, .26, .12, .12, S8, dim(m, .9)); box(a, -.15, H * .34, 0, .24, .11, .11, S8, dim(m, .9));
    // Rippen: jede zweite Längsbahn dunkler
    for (let i = 0; i < a.length; i += 33) { const an = Math.atan2(a[i + 5] + a[i + 16] + a[i + 27], a[i + 3] + a[i + 14] + a[i + 25]); if (Math.floor((an + 3.1416) / .628) % 2) for (let q = 0; q < 3; q++) { a[i + q * 11 + 6] *= .84; a[i + q * 11 + 7] *= .84; a[i + q * 11 + 8] *= .84; } }
    ball(a, 0, H + .02, 0, .05, S8, [.95, .5, .6], 1, .7, 1, 5); ball(a, .3, H * .82 + .02, 0, .035, S8, [.98, .8, .35], 1, .7, 1, 5);
    return a;
  }
  function rock(C, v) {
    const a = [], R = Math.max(.24, C.w * .46), H = Math.max(.2, C.h * .8), m = C.b[3] || C.main, l = dim(C.b[2] || C.main, 1.1);
    clump(a, 0, 0, 0, R, H, l, dim(m, .8), v * 5 + 1, 0, RR, 0, 1, 6, .42);
    clump(a, R * .62, 0, R * .34, R * .46, H * .5, l, dim(m, .78), v * 5 + 2, 0, RR, 0, 1, 5, .4);
    clump(a, -R * .5, 0, R * .55, R * .26, H * .26, l, dim(m, .78), v * 5 + 3, 0, RR, 0, 1, 5, .4);
    // obere Flächen in der oberen Farbe (Schnee, Moos)
    for (let i = 0; i < a.length; i += 11) if (a[i + 4] > .62) { const t = C.b[0], k = .94 + hsh(i, v) * .1; a[i + 6] = t[0] * k; a[i + 7] = t[1] * k; a[i + 8] = t[2] * k; }
    return a;
  }
  function bush(C, v, berry) {
    const a = [], R = Math.max(.26, C.w * .42), top = dim(C.b[1], 1.1), bot = dim(C.b[3] || C.b[2], .74);
    for (let i = 0; i < 4; i++) { const an = i * 2.1 + v, r = R * (i ? .58 : .78); clump(a, i ? Math.cos(an) * R * .5 : 0, r * .62, i ? Math.sin(an) * R * .5 : 0, r, r * .8, top, bot, v * 3 + i * 5, .02, RB, -.8, .96, 6); }
    if (berry) for (let i = 0; i < 7; i++) { const an = i * .95 + v; ball(a, Math.cos(an) * R * .74, R * (.42 + (i % 3) * .27), Math.sin(an) * R * .74, .045, S8, dim(C.acc, 1.12), 1, 1, 1, 5); }
    return a;
  }
  function stump(C) { const a = []; lathe(a, 0, 0, 0, [[.2, 0], [.16, .1], [.15, .26]], 7, S8, C.trunk || C.main); lathe(a, 0, .262, 0, [[0, 0], [.13, 0]], 7, S8, dim(C.b[0] || C.main, 1.15)); return a; }
  function crystal(C, v) { const a = [], H = Math.max(.6, C.h * .85); for (let i = 0; i < 4; i++) { const an = i * 1.9 + v, d0 = i ? .2 : 0, h = H * (i ? .5 + (i % 2) * .2 : 1); lathe(a, Math.cos(an) * d0, 0, Math.sin(an) * d0, [[.1, 0], [.13, h * .7], [0, h]], 5, S8, dim(i % 2 ? C.b[1] : C.b[2], 1.1), 1, 1, 0, i); } return a; }
  function house(C) {
    const a = [], wall = C.b[3], roof = C.b[0], x0 = .1, x1 = 2.9, z0 = .4, z1 = 1.95, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, wh = 1.05, rh = 1.0, o = [cx, .6, cz], beam = dim(C.trunk || [.3, .2, .12], .55), T = M3D.geo.tri;
    box(a, cx, wh / 2, cz, x1 - x0, wh, z1 - z0, S8, wall); box(a, cx, .06, cz, x1 - x0 + .06, .12, z1 - z0 + .06, S8, [.45, .45, .47]);
    for (const x of [x0, x1, cx - .5, cx + .5]) box(a, x, wh / 2, z1 + .005, .08, wh, .03, S8, beam); box(a, cx, wh - .04, z1 + .005, x1 - x0, .08, .03, S8, beam); box(a, cx, wh * .5, z1 + .005, x1 - x0, .06, .03, S8, beam);
    box(a, cx, .36, z1 + .02, .36, .62, .04, S8, [.36, .22, .12]); box(a, cx + .1, .36, z1 + .045, .04, .05, .02, S8, [.9, .75, .3]);
    for (const x of [cx - .95, cx + .95]) { box(a, x, .62, z1 + .02, .4, .34, .04, S8, [.55, .78, .95]); box(a, x, .62, z1 + .03, .44, .04, .03, S8, beam); box(a, x, .62, z1 + .03, .04, .38, .03, S8, beam); }
    for (const [x, zz] of [[x0 - .02, cz], [x1 + .02, cz]]) box(a, x, .62, zz, .04, .32, .4, S8, [.55, .78, .95]);
    // Satteldach mit Überstand
    const ex = .16, ez = .14, A = [x0 - ex, wh - .04, z0 - ez], B = [x1 + ex, wh - .04, z0 - ez], Cc = [x1 + ex, wh - .04, z1 + ez], D = [x0 - ex, wh - .04, z1 + ez], E = [x0 - ex, wh + rh, cz], F = [x1 + ex, wh + rh, cz];
    T(a, D, Cc, F, o, roof, S8, 0); T(a, D, F, E, o, roof, S8, 0); T(a, B, A, E, o, dim(roof, .85), S8, 0); T(a, B, E, F, o, dim(roof, .85), S8, 0);
    T(a, A, D, E, o, wall, S8, 0); T(a, Cc, B, F, o, wall, S8, 0); T(a, A, B, Cc, [cx, 9, cz], dim(wall, .7), S8, 0); T(a, A, Cc, D, [cx, 9, cz], dim(wall, .7), S8, 0);
    for (let i = 1; i < 4; i++) { const k = i / 4, y = wh - .04 + rh * (1 - k) + .012, zz = cz + (z1 + ez - cz) * k; box(a, cx, y, zz + .01, x1 - x0 + ex * 2, .025, .03, S8, dim(roof, .78)); }
    box(a, cx + .8, wh + rh * .75, cz - .3, .26, .6, .26, S8, [.5, .47, .45]); box(a, cx + .8, wh + rh * .75 + .32, cz - .3, .32, .06, .32, S8, [.38, .36, .35]);
    // Feinheiten: Dachreihen hinten, First, Türrahmen, Stufe, Fensterläden, Blumenkästen, Balken an den Seiten
    for (let i = 1; i < 4; i++) { const k = i / 4, y = wh - .04 + rh * (1 - k) + .012, zz = cz - (cz - z0 + ez) * k; box(a, cx, y, zz - .01, x1 - x0 + ex * 2, .025, .03, S8, dim(roof, .7)); }
    box(a, cx, wh + rh + .01, cz, x1 - x0 + ex * 2 + .04, .06, .08, S8, dim(roof, .62));
    for (const zz of [z0 - ez, z1 + ez]) { for (const xx of [x0 - ex - .012, x1 + ex + .012]) { const p = [xx, wh - .06, zz], q = [xx, wh + rh - .02, cz], p2 = [xx, wh + .02, zz], q2 = [xx, wh + rh + .06, cz]; T(a, p, q, q2, [cx, 1, cz], beam, S8, 0); T(a, p, q2, p2, [cx, 1, cz], beam, S8, 0); } }
    box(a, cx, .37, z1 + .015, .46, .7, .04, S8, beam); box(a, cx, .36, z1 + .03, .36, .62, .04, S8, [.42, .27, .15]); for (const dx of [-.09, .09]) box(a, cx + dx, .36, z1 + .052, .012, .6, .01, S8, [.3, .18, .1]); box(a, cx + .12, .36, z1 + .06, .04, .05, .02, S8, [.9, .75, .3]);
    box(a, cx, .04, z1 + .16, .6, .08, .3, S8, [.52, .52, .54]);
    for (const x of [cx - .95, cx + .95]) { for (const sg of [1, -1]) box(a, x + sg * .29, .62, z1 + .03, .12, .36, .03, S8, dim(roof, .8)); box(a, x, .4, z1 + .07, .44, .08, .1, S8, [.4, .27, .16]); for (let i = -1; i <= 1; i++) { box(a, x + i * .13, .47, z1 + .07, .09, .07, .08, S8, [.3, .55, .25]); box(a, x + i * .13, .52, z1 + .08, .05, .05, .05, S8, i ? [.95, .8, .3] : [.9, .35, .4]); } }
    for (const xx of [x0 - .005, x1 + .005]) { for (const zz of [z0, z1, cz]) box(a, xx, wh / 2, zz, .03, wh, .08, S8, beam); box(a, xx, wh - .04, cz, .03, .08, z1 - z0, S8, beam); box(a, xx, wh + rh * .45, cz, .03, .22, .2, S8, [.55, .78, .95]); box(a, xx + (xx < cx ? -.01 : .01), wh + rh * .45, cz, .03, .26, .03, S8, beam); }
    return a;
  }
  // ---------- Gegenstände ----------
  const DARK = [.22, .17, .13], STONE = [.56, .56, .58];
  function barrel(C) { const a = []; lathe(a, 0, 0, 0, [[.19, 0], [.25, .18], [.26, .34], [.25, .5], [.19, .66]], 10, S8, C.main); for (const y of [.1, .52]) lathe(a, 0, y, 0, [[.245, 0], [.255, .05]], 10, S8, dim(C.main, .5)); lathe(a, 0, .662, 0, [[0, 0], [.17, 0]], 10, S8, dim(C.main, 1.2)); return a; }
  function crate(C) { const a = [], m = C.main, d = dim(m, .62); box(a, 0, .27, 0, .54, .54, .54, S8, m); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(a, x * .26, .27, z * .26, .06, .57, .06, S8, d); for (const y of [.03, .51]) { box(a, 0, y, .26, .56, .06, .06, S8, d); box(a, 0, y, -.26, .56, .06, .06, S8, d); box(a, .26, y, 0, .06, .06, .56, S8, d); box(a, -.26, y, 0, .06, .06, .56, S8, d); } return a; }
  function well(C) { const a = [], st = C.b[3] || STONE; lathe(a, 0, 0, 0, [[.46, 0], [.46, .38], [.36, .38]], 10, S8, st); lathe(a, 0, .26, 0, [[0, 0], [.36, 0]], 10, S8, [.25, .5, .78]); for (const s of [1, -1]) box(a, s * .4, .7, 0, .07, .7, .07, S8, DARK); box(a, 0, .95, 0, .86, .05, .05, S8, DARK); lathe(a, 0, 1.02, 0, [[.62, 0], [0, .38]], 4, S8, C.b[0], 1, 1, 0, .785); box(a, 0, .7, 0, .03, .5, .03, S8, [.75, .7, .6]); box(a, 0, .46, 0, .12, .12, .12, S8, dim(DARK, 1.6)); return a; }
  function sign(C) { const a = []; box(a, 0, .4, 0, .07, .8, .07, S8, dim(C.main, .6)); box(a, 0, .72, .04, .56, .32, .05, S8, C.main); for (const y of [.66, .74, .8]) box(a, 0, y, .07, .36, .025, .01, S8, dim(C.main, .5)); return a; }
  function hay(C) { const a = []; horiz(a, 0, .3, 0, [[0, -.36], [.3, -.34], [.3, .34], [0, .36]], 10, S8, C.main, 1); for (const z of [-.18, .18]) horiz(a, 0, .3, z, [[.31, -.02], [.31, .02]], 10, S8, dim(C.main, .7), 1); return a; }
  function grave(C) { const a = [], m = C.main; box(a, 0, .05, 0, .5, .1, .26, S8, dim(m, .8)); box(a, 0, .36, 0, .38, .55, .12, S8, m); lathe(a, 0, .62, 0, [[.19, 0], [.14, .1], [0, .14]], 8, S8, m, 1, .32); box(a, 0, .42, .065, .05, .26, .01, S8, dim(m, .6)); box(a, 0, .47, .065, .18, .05, .01, S8, dim(m, .6)); return a; }
  function stall(C) {
    const a = [], w = Math.max(1.5, C.w * .9), d = .8, r1 = C.b[0], r2 = [.96, .95, .92];
    box(a, 0, .3, 0, w, .6, d, S8, C.b[3] || C.main); box(a, 0, .62, 0, w + .08, .05, d + .08, S8, dim(C.b[4] || C.main, .8));
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(a, x * (w / 2 - .04), .85, z * (d / 2 - .04), .06, 1.7, .06, S8, DARK);
    const n = Math.max(4, Math.round(w / .28)); for (let i = 0; i < n; i++) { const x = -w / 2 - .1 + (i + .5) * (w + .2) / n, c = i % 2 ? r2 : r1; for (let k = 0; k < 3; k++) box(a, x, 1.72 - k * .09, -d / 2 - .06 + (k + .5) * (d + .3) / 3, (w + .2) / n, .05, (d + .3) / 3 + .01, S8, c); box(a, x, 1.42, d / 2 + .22, (w + .2) / n, .12, .03, S8, c); }
    for (let i = 0; i < 6; i++) box(a, -w / 2 + .2 + i * (w - .4) / 5, .7, .12 * (i % 2 ? 1 : -1), .14, .12, .14, S8, i % 3 === 0 ? C.acc : i % 3 === 1 ? [.9, .75, .3] : [.5, .75, .4]);
    return a;
  }
  function tent(C) { const a = [], w = Math.max(1.1, C.w * .55), h = Math.max(1, C.h * .8); lathe(a, 0, 0, 0, [[w, 0], [.05, h]], 4, S8, C.main, 1, 1, 0, .785); lathe(a, 0, h, 0, [[.03, -.1], [.03, .16]], 4, S8, DARK); M3D.geo.tri(a, [-.22, 0, w * .72], [.22, 0, w * .72], [0, h * .55, w * .34], [0, 0, 0], dim(C.main, .35), S8, 0); return a; }
  function anvil() { const a = [], c = [.3, .31, .34]; box(a, 0, .12, 0, .34, .24, .26, S8, dim(c, .8)); box(a, 0, .3, 0, .2, .14, .18, S8, c); box(a, 0, .44, 0, .56, .14, .24, S8, dim(c, 1.25)); box(a, .34, .44, 0, .16, .09, .14, S8, dim(c, 1.25), .4); return a; }
  function wall(C) { const a = [], m = C.main; box(a, 0, .36, 0, 1, .72, .5, S8, m); for (let i = 0; i < 3; i++) box(a, -.33 + i * .33, .78, 0, .22, .14, .5, S8, dim(m, i % 2 ? 1.1 : .9)); return a; }
  function shroom(C, v) { const a = []; for (let i = 0; i < 2 + v % 2; i++) { const x = (i - .7) * .22, z = (i % 2) * .16 - .05, h = .16 + i * .07; lathe(a, x, 0, z, [[.035, 0], [.03, h]], 6, S8, [.93, .9, .82]); lathe(a, x, h, z, [[.11, 0], [.09, .05], [0, .1]], 7, S8, i ? C.main : C.acc); } return a; }
  function logm(C) { const a = []; horiz(a, 0, .16, 0, [[0, -.42], [.16, -.42], [.16, .42], [0, .42]], 8, S8, C.main, 1); for (const z of [-.425, .425]) box(a, 0, .16, z, .2, .2, .01, S8, dim(C.b[1] || C.main, 1.35)); for (let i = 0; i < a.length; i += 11) { const x = a[i], z = a[i + 2], nx = a[i + 3], nz = a[i + 5]; a[i] = z; a[i + 2] = -x; a[i + 3] = nz; a[i + 5] = -nx; } return a; }
  function obelisk(C) { const a = [], h = Math.max(.9, C.h * .85), m = C.main; box(a, 0, .08, 0, .5, .16, .5, S8, dim(m, .8)); box(a, 0, .16 + h / 2, 0, .32, h, .32, S8, m, .6); box(a, 0, .16 + h + .06, 0, .19, .14, .19, S8, m, .05); for (let i = 0; i < 3; i++) box(a, 0, .4 + i * h * .22, .15 - i * .018, .1, .08, .02, S8, dim(C.acc, 1.3)); return a; }
  function snowpile(C) { const a = []; ball(a, 0, .1, 0, .34, S8, C.main, 1, .5, 1, 7); ball(a, .2, .08, .12, .18, S8, dim(C.main, .94), 1, .5, 1, 6); return a; }
  function flowerbed(C) { const a = []; box(a, 0, .1, 0, .8, .2, .4, S8, [.42, .29, .17]); box(a, 0, .2, 0, .72, .03, .32, S8, [.3, .22, .14]); const fc = [C.acc, C.b[0], [.95, .85, .3], [.9, .5, .7]]; for (let i = 0; i < 6; i++) { const x = -.28 + i * .112, z = (i % 2 - .5) * .14; box(a, x, .29, z, .02, .16, .02, S8, [.3, .6, .25]); box(a, x, .4, z, .09, .07, .09, S8, fc[i % 4]); } return a; }
  function blades(C, v, tall) { const a = [], T = M3D.geo.tri, n = tall ? 7 : 6, h = tall ? Math.max(.5, C.h * .8) : Math.max(.28, C.h * .7); for (let i = 0; i < n; i++) { const an = i * 6.283 / n + v, r = .06 + (i % 3) * .05, x = Math.cos(an) * r, z = Math.sin(an) * r, hh = h * (.7 + (i % 3) * .15), ox = Math.cos(an) * hh * .35, oz = Math.sin(an) * hh * .35, px = -Math.sin(an) * .035, pz = Math.cos(an) * .035, c = dim(i % 2 ? C.main : C.b[1] || C.main, .9 + (i % 3) * .1); T(a, [x - px, 0, z - pz], [x + px, 0, z + pz], [x + ox, hh, z + oz], [x, -9, z], c, S8, .12); } for (let i = 0; i < a.length; i += 11) { a[i + 3] = 0; a[i + 4] = 1; a[i + 5] = 0; } return a; }
  function fern(C, v) { const a = [], T = M3D.geo.tri; for (let i = 0; i < 6; i++) { const an = i * 1.047 + v, cx = Math.cos(an), cz = Math.sin(an), L = Math.max(.3, C.w * .5), px = -cz * .09, pz = cx * .09, c = dim(i % 2 ? C.main : C.b[2] || C.main, .92 + (i % 3) * .08); T(a, [0, .02, 0], [cx * L * .55 + px, .22, cz * L * .55 + pz], [cx * L * .55 - px, .22, cz * L * .55 - pz], [0, -9, 0], c, S8, .08); T(a, [cx * L * .55 + px, .22, cz * L * .55 + pz], [cx * L * .55 - px, .22, cz * L * .55 - pz], [cx * L, .1, cz * L], [0, -9, 0], c, S8, .08); } for (let i = 0; i < a.length; i += 11) { a[i + 3] = 0; a[i + 4] = 1; a[i + 5] = 0; } return a; }
  function flower(C, v) { const a = []; for (let i = 0; i < 3; i++) { const x = (i - 1) * .16, z = (i % 2) * .14 - .07, h = .2 + (i + v) % 3 * .06; box(a, x, h / 2, z, .022, h, .022, S8, [.3, .6, .25]); box(a, x, h + .03, z, .1, .06, .1, S8, i === 1 ? C.acc : C.b[0] || C.acc); box(a, x, h + .065, z, .04, .03, .04, S8, [.98, .9, .4]); } return a; }
  function lily(C) { const a = []; lathe(a, 0, .34, 0, [[0, 0], [.3, 0]], 8, S8, C.main); box(a, .06, .38, .04, .1, .06, .1, S8, C.acc); return a; }
  const caveIce = (C, v) => cave(C, v, true), oreGold = (C, v) => ore(C, v, 1), oreCry = (C, v) => ore(C, v, 2), berryB = (C, v) => bush(C, v, true);
  const FIXED = new Set([stall, tent, house, well, wall, sign, anvil, crate, flowerbed, grave, obelisk, cave, caveIce, temple, tower, fort, idol, cart, bonfire]);
  // ---------- Dungeon-Eingänge, Sammelstellen, Knochen, Götzen ----------
  const DARK2 = [.06, .045, .06], BONE = [.9, .87, .78];
  const turnX = (a, st) => { for (let i = st; i < a.length; i += 11) { const x = a[i], z = a[i + 2], nx = a[i + 3], nz = a[i + 5]; a[i] = z; a[i + 2] = -x; a[i + 3] = nz; a[i + 5] = -nx; } };
  function cave(C, v, ice) {
    const a = [], T = M3D.geo.tri, R = Math.max(1.5, C.w * .47), H = Math.max(2.2, C.h * .8), lt = dim(C.b[1] || C.main, 1.08), dk = dim(C.b[3] || C.main, .72);
    clump(a, 0, 0, -.25, R, H, lt, dk, 3, 0, RR, 0, 1, 9, .3); clump(a, -R * .78, 0, .25, R * .42, H * .42, lt, dk, 5, 0, RR, 0, 1, 6, .4); clump(a, R * .8, 0, .2, R * .36, H * .34, lt, dk, 6, 0, RR, 0, 1, 6, .4);
    for (let i = 0; i < a.length; i += 11) if (a[i + 4] > .7) { const t = C.b[0], k = .95 + hsh(i, 2) * .1; a[i + 6] = t[0] * k; a[i + 7] = t[1] * k; a[i + 8] = t[2] * k; }
    const zf = R * .62, ow = R * .42, oh = H * .5;
    box(a, 0, oh * .5, zf, ow * 2, oh, .9, S8, DARK2); lathe(a, 0, oh, zf, [[ow, -.45], [ow, .45]], 10, S8, DARK2, 1, 1, 0, 0); turnX(a, a.length - 11 * 10 * 12); 
    for (let i = 0; i <= 8; i++) { const an = Math.PI * i / 8, bx = Math.cos(an) * (ow + .13), by = oh + Math.sin(an) * (ow + .13); box(a, bx, by, zf + .42, .3, .3, .28, S8, dim(i % 2 ? lt : dk, 1.05)); }
    for (const sx of [1, -1]) for (let k = 0; k < 3; k++) box(a, sx * (ow + .13), oh * (k + .5) / 3, zf + .42, .32, oh / 3 - .02, .3, S8, dim(k % 2 ? lt : dk, 1.05));
    for (let i = -2; i <= 2; i++) { const hh = (ice ? .42 : .22) - Math.abs(i) * .04, px = i * ow * .36, py = oh + Math.sqrt(Math.max(0, 1 - (i * .36) ** 2)) * ow - .02; lathe(a, px, py - hh, zf + .46, [[0, 0], [.06, hh]], 5, S8, ice ? [.82, .93, 1] : BONE); }
    for (const sx of [1, -1]) { const st = a.length; lathe(a, sx * (ow + .55), 0, zf + .6, [[.09, 0], [.12, .34], [0, .6]], 5, S8, ice ? [.6, .85, 1] : [.72, .45, .95]); }
    return a;
  }
  function temple(C) {
    const a = [], Wd = Math.max(2.4, C.w * .9), H = Math.max(2, C.h * .8), m = C.b[2] || C.main, lt = dim(C.b[1] || C.main, 1.1), dk = dim(C.b[3] || C.main, .75), n = 4;
    for (let i = 0; i < n; i++) { const k = 1 - i * .2, hh = H * .2; box(a, 0, hh * (i + .5), -.2, Wd * k, hh, Wd * .62 * k, S8, i % 2 ? lt : m, .94); box(a, 0, hh * (i + 1) - .03, -.2, Wd * k * .96, .06, Wd * .62 * k * .96, S8, dk); }
    box(a, 0, H * .86, -.2, Wd * .3, H * .14, Wd * .2, S8, lt); box(a, 0, H * .96, -.2, Wd * .36, .08, Wd * .26, S8, dim(C.acc, 1.1));
    const zf = Wd * .31 - .2;
    for (let i = 0; i < 7; i++) box(a, 0, i * H * .057 + .03, zf + .5 - i * .08, Wd * .26, .07, .22, S8, i % 2 ? lt : dk);
    box(a, 0, H * .21, zf + .04, Wd * .2, H * .36, .12, S8, DARK2); box(a, 0, H * .41, zf + .08, Wd * .28, .12, .16, S8, lt);
    for (const sx of [1, -1]) { lathe(a, sx * Wd * .17, 0, zf + .1, [[.13, 0], [.1, .08], [.1, H * .36], [.14, H * .4]], 8, S8, lt); box(a, sx * Wd * .36, H * .12, zf + .2, .3, H * .24, .3, S8, dk); ball(a, sx * Wd * .36, H * .28, zf + .2, .12, S8, dim(C.acc, 1.2), 1, 1, 1, 6); }
    return a;
  }
  function tower(C) {
    const a = [], R = Math.max(.7, C.w * .36), H = Math.max(2.4, C.h * .82), m = C.b[2] || C.main, lt = dim(C.b[1] || C.main, 1.08), dk = dim(C.b[3] || C.main, .75);
    lathe(a, 0, 0, 0, [[R * 1.15, 0], [R * 1.08, .2], [R, .3], [R * .9, H * .8], [R * 1.06, H * .84], [R * 1.06, H * .9]], 10, S8, m);
    for (let k = 1; k < 5; k++) lathe(a, 0, H * .17 * k, 0, [[R * (1 - k * .02) + .012, 0], [R * (1 - k * .02) + .012, .05]], 10, S8, dk);
    for (let i = 0; i < 10; i += 2) { const an = i / 10 * 6.283 + .31; box(a, Math.cos(an) * R * 1.02, H * .94, Math.sin(an) * R * 1.02, .3, .16, .3, S8, lt); }
    lathe(a, 0, H * .9, 0, [[R * .86, 0], [R * .5, H * .16], [0, H * .3]], 10, S8, dim(C.b[0], 1.02)); box(a, 0, H * 1.24, 0, .04, .22, .04, S8, dk); box(a, .12, H * 1.28, 0, .22, .13, .02, S8, dim(C.acc, 1.2));
    box(a, 0, .42, R * .98, .5, .84, .14, S8, DARK2); lathe(a, 0, .84, R * .98, [[.25, -.07], [.25, .07]], 8, S8, DARK2); turnX(a, a.length - 11 * 8 * 12); box(a, 0, .46, R * 1.0 + .08, .62, .06, .1, S8, lt);
    for (let k = 0; k < 3; k++) { const an = 1.2 + k * 1.3, y = H * (.36 + k * .15); box(a, Math.sin(an) * R * .93, y, Math.cos(an) * R * .93, .16 + Math.abs(Math.cos(an)) * .1, .3, .16 + Math.abs(Math.sin(an)) * .1, S8, dim(C.acc, 1.25)); }
    return a;
  }
  function fort(C) {
    const a = [], Wd = Math.max(2.6, C.w * .9), H = Math.max(2, C.h * .78), m = C.main, lt = dim(C.b[1] || m, 1.1), dk = dim(C.b[3] || m, .7);
    for (const sx of [1, -1]) { const x = sx * Wd * .36; box(a, x, H * .5, 0, Wd * .26, H, Wd * .26, S8, m, .92); for (let k = 0; k < 4; k++) box(a, x, H * (.12 + k * .25), 0, Wd * .27, .06, Wd * .27, S8, dk);
      for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) box(a, x + i * Wd * .095, H + .1, j * Wd * .095, .2, .2, .2, S8, lt); box(a, x, H * .62, Wd * .125, .14, .3, .04, S8, DARK2); }
    box(a, 0, H * .36, -.05, Wd * .48, H * .72, .3, S8, dim(m, .92));
    for (let i = -4; i <= 4; i++) lathe(a, i * Wd * .052, H * .72, -.05, [[.075, 0], [.075, .14], [0, .32]], 5, S8, i % 2 ? lt : m);
    box(a, 0, H * .27, .12, Wd * .26, H * .54, .08, S8, DARK2); for (let i = -2; i <= 2; i++) box(a, i * Wd * .05, H * .27, .17, .035, H * .54, .03, S8, [.32, .3, .3]); for (const y of [.18, .36]) box(a, 0, H * y, .17, Wd * .26, .035, .03, S8, [.32, .3, .3]);
    box(a, 0, H * .56, .12, Wd * .32, .1, .14, S8, lt);
    box(a, 0, H * 1.25, -.05, .05, H * 1.0, .05, S8, dk); box(a, .2, H * 1.62, -.05, .36, .22, .02, S8, [.16, .14, .16]);
    return a;
  }
  function idol(C) {
    const a = [], H = Math.max(1.2, C.h * .85), m = C.main, n = 3, hh = H / n;
    box(a, 0, .05, 0, .6, .1, .6, S8, dim(C.b[4] || m, .7));
    for (let i = 0; i < n; i++) { const y = .1 + hh * (i + .5), c = C.b[Math.min(4, 3 - i)] || m, w = .46 - i * .03; box(a, 0, y, 0, w, hh - .03, w, S8, c, .94); for (const sx of [1, -1]) box(a, sx * w * .24, y + hh * .12, w * .5, .1, .08, .03, S8, i === 1 ? dim(C.acc, 1.3) : DARK2); box(a, 0, y - hh * .2, w * .5, w * .5, .07, .03, S8, DARK2); if (i === 2) for (const sx of [1, -1]) box(a, sx * (w * .5 + .18), y + .04, 0, .36, .1, .08, S8, dim(C.acc, 1.05)); if (i === 0) for (let t = -1; t <= 1; t++) box(a, t * .1, y - hh * .2, w * .5 + .015, .05, .08, .02, S8, BONE); }
    return a;
  }
  function bones(C, v) {
    const a = [], c = C.main[0] > .5 ? C.main : BONE; ball(a, .02, .1, .04, .11, S8, c, 1, .9, 1.1, 6); box(a, .02, .05, .13, .12, .06, .08, S8, dim(c, .92)); for (const sx of [1, -1]) box(a, .02 + sx * .045, .11, .135, .035, .04, .02, S8, DARK2);
    for (let i = 0; i < 2 + v % 2; i++) { const st = a.length, x = -.14 + i * .16, z = -.14 - (i % 2) * .08; horiz(a, 0, .035, 0, [[.03, -.17], [.018, -.12], [.018, .12], [.03, .17]], 5, S8, dim(c, .95), 1); const an = .6 + i * 1.3, cs = Math.cos(an), sn = Math.sin(an); for (let q = st; q < a.length; q += 11) { const px = a[q], pz = a[q + 2], nx = a[q + 3], nz = a[q + 5]; a[q] = px * cs + pz * sn + x; a[q + 2] = -px * sn + pz * cs + z; a[q + 3] = nx * cs + nz * sn; a[q + 5] = -nx * sn + nz * cs; } }
    return a;
  }
  function dbones(C, v) { const a = bones(C, v), c = C.main[0] > .5 ? C.main : BONE; for (let i = 0; i < 4; i++) { lathe(a, -.3, 0, -.2 + i * .13, [[.2, 0], [.2, .03]], 6, S8, dim(c, .9), .9, .12); } for (let i = 0; i < a.length; i += 11) { a[i] *= 1.5; a[i + 1] *= 1.5; a[i + 2] *= 1.5; } return a; }
  function ore(C, v, kind) {
    const a = [], m = C.b[3] || C.main, R = Math.max(.3, C.w * .4), H = Math.max(.3, C.h * .62);
    clump(a, 0, 0, 0, R, H, dim(m, 1.1), dim(m, .72), v + 11, 0, RR, 0, 1, 6, .4); clump(a, R * .6, 0, R * .3, R * .5, H * .55, dim(m, 1.1), dim(m, .7), v + 12, 0, RR, 0, 1, 5, .4);
    const g = kind === 1 ? [1, .82, .25] : dim(C.acc, 1.15);
    if (kind === 2) for (let i = 0; i < 5; i++) { const an = i * 1.4 + v, d0 = i ? R * .5 : 0, h = H * (i ? .7 : 1.3); lathe(a, Math.cos(an) * d0, H * .3, Math.sin(an) * d0, [[.07, 0], [.1, h * .6], [0, h]], 5, S8, dim(C.acc, i % 2 ? 1.25 : 1), 1, 1, 0, i); }
    else for (let i = 0; i < 7; i++) { const an = i * .93 + v, y = H * (.3 + (i % 3) * .24), d0 = R * (1.0 - (y / H) * .5); clump(a, Math.cos(an) * d0, y, Math.sin(an) * d0, .085, .075, dim(g, 1.15), dim(g, .8), i, 0, RB, -.86, .96, 5, .3); }
    return a;
  }
  function logpile(C) { const a = [], m = C.main, e = dim(C.b[1] || m, 1.35); for (const [x, y] of [[-.19, .13], [.19, .13], [0, .36]]) { horiz(a, x, y, 0, [[0, -.4], [.13, -.4], [.13, .4], [0, .4]], 8, S8, dim(m, .9 + (x + .2) * .3), 1); for (const z of [-.405, .405]) lathe(a, x, y - .0, z, [[0, -.005], [.1, -.005], [.1, .005], [0, .005]], 8, S8, e, 1, 1); } turnX(a, 0); box(a, .3, .34, .22, .04, .5, .04, S8, [.4, .28, .16]); box(a, .3, .56, .27, .05, .12, .16, S8, [.62, .64, .68]); return a; }
  function herb(C, v) { const a = fern(C, v); for (let i = 0; i < 4; i++) { const an = i * 1.6 + v, x = Math.cos(an) * .13, z = Math.sin(an) * .13, h = .26 + (i % 2) * .1; box(a, x, h / 2, z, .02, h, .02, S8, dim(C.main, .8)); ball(a, x, h + .03, z, .05, S8, dim(C.acc, 1.2), 1, .8, 1, 5); } return a; }
  function bigshroom(C, v) { const a = []; for (let i = 0; i < 4; i++) { const an = i * 1.7 + v, d0 = i ? .2 : 0, x = Math.cos(an) * d0, z = Math.sin(an) * d0, h = i ? .16 + i * .05 : .4, r = i ? .1 : .2; lathe(a, x, 0, z, [[.05, 0], [.035, h]], 6, S8, [.93, .9, .82]); lathe(a, x, h - .01, z, [[r, 0], [r * .95, .03], [r * .6, r * .5], [0, r * .65]], 8, S8, i % 2 ? C.main : C.acc); for (let k = 0; k < 3; k++) box(a, x + Math.cos(k * 2.1) * r * .5, h + r * .36, z + Math.sin(k * 2.1) * r * .5, .035, .025, .035, S8, [.98, .96, .9]); } return a; }
  function bonfire(C) { const a = []; for (let i = 0; i < 8; i++) { const an = i * .785; ball(a, Math.cos(an) * .42, .06, Math.sin(an) * .42, .1, S8, [.5, .5, .52], 1, .7, 1, 5); } for (let i = 0; i < 5; i++) { const an = i * 1.257, st = a.length; box(a, Math.cos(an) * .16, .3, Math.sin(an) * .16, .08, .66, .08, S8, [.36, .24, .14]); } lathe(a, 0, .12, 0, [[.26, 0], [.2, .4], [0, .95]], 6, S8, [1, .5, .12]); lathe(a, 0, .14, 0, [[.15, 0], [.11, .35], [0, .7]], 5, S8, [1, .85, .3], 1, 1, 0, .5); return a; }
  function cart(C) { const a = [], m = C.main, d = dim(m, .7); box(a, 0, .42, 0, .9, .1, .56, S8, m); for (const z of [-.28, .28]) box(a, 0, .58, z, .9, .26, .05, S8, dim(m, .9)); for (const x of [-.45, .45]) box(a, x, .58, 0, .05, .26, .56, S8, dim(m, .85)); for (const z of [-.33, .33]) { lathe(a, 0, 0, 0, [[0, -.03], [.26, -.03], [.26, .03], [0, .03]], 10, S8, d); const st = a.length - 11 * 10 * 12; for (let q = st; q < a.length; q += 11) { const y = a[q + 1], zz = a[q + 2], ny = a[q + 4], nz = a[q + 5]; a[q + 1] = zz + .27; a[q + 2] = y + z; a[q + 4] = nz; a[q + 5] = ny; } ball(a, 0, .27, z + (z > 0 ? .04 : -.04), .05, S8, [.7, .6, .3], 1, 1, 1, 5); } for (const z of [-.2, .2]) box(a, .75, .4, z, .6, .05, .05, S8, d); ball(a, -.1, .56, 0, .2, S8, dim(C.acc, 1.05), 1.4, .7, 1, 6); return a; }
  // welche Dinge werden zu Modellen?
  const KIND = new Map();
  function kindFor(o) {
    let k = KIND.get(o); if (k !== undefined) return k; k = null;
    if (o === O.TREE || o === O.JTREE) k = tree; else if (o === O.PINE) k = pine; else if (o === O.PALM) k = palm; else if (o === O.DEAD) k = dead; else if (o === O.CACTUS) k = cactus;
    else if (o === O.ROCK || o === O.SROCK || o === O.ICEROCK || o === O.OBSID || o === O.RUBBLE) k = rock; else if (o === O.BUSH) k = bush; else if (o === O.BERRY) k = (C, v) => bush(C, v, true);
    else if (o === O.STUMP || o === 44) k = stump; else if (o === O.CRYSTAL || o === O.CSHARD) k = crystal; else if (o === O.HOUSE) k = house; else if (SWAY.has(o)) k = tree;
    else if (o === O.BARREL) k = barrel; else if (o === O.CRATE) k = crate; else if (o === O.WELL) k = well; else if (o === O.SIGN) k = sign; else if (o === O.HAY) k = hay; else if (o === O.GRAVE) k = grave; else if (o === O.STALL) k = stall; else if (o === O.TENT) k = tent; else if (o === O.ANVIL) k = anvil; else if (o === O.WALL) k = wall;
    else if (o === O.MUSH) k = shroom; else if (o === O.LOG) k = logm; else if (o === O.OBELISK || o === O.WAYSTONE) k = obelisk; else if (o === O.SNOWPILE) k = snowpile; else if (o === O.FLOWERBED) k = flowerbed; else if (o === O.TGRASS) k = blades; else if (o === O.REED) k = (C, v) => blades(C, v, true); else if (o === O.FERN) k = fern; else if (o === O.JFLOWER) k = flower; else if (o === O.LILY) k = lily; else if (o === O.FENCE) k = fence;
    if (!k) { if (o === O.CAVE) k = cave; else if (o === O.ICECAVE) k = caveIce; else if (o === O.TEMPLE) k = temple; else if (o === O.TOWER) k = tower; else if (o === O.FORT) k = fort; else if (o === O.IDOL) k = idol; else if (o === O.BONES) k = bones; else if (o === O.DBONES) k = dbones; else if (o === O.N_ORE) k = ore; else if (o === O.N_GOLD) k = oreGold; else if (o === O.N_PRISM || o === O.N_ICE) k = oreCry; else if (o === O.N_LOG) k = logpile; else if (o === O.N_HERB) k = herb; else if (o === O.N_BERRY) k = berryB; else if (o === O.N_SHROOM) k = bigshroom; else if (o === O.BONFIRE) k = bonfire; else if (o === O.CART) k = cart; }
    KIND.set(o, k); return k;
  }
  M3D.kindOfObj = kindFor;
  const spOf = (o, x, y) => { let sp = OBJ[o]; if (window.objVar) { const v = objVar(o, x, y); if (v) sp = v; } return sp; };
  M3D.claims = (o, sp, it) => scene === 'world' && TP.on && !!kindFor(o) && !!sp && !!sp.c;
  function fence() { return []; }
  const GCOL = new Map(), GRASSY = new Set([G.GRASS, G.DGRASS, G.FLOWERS, G.JUNGLE, G.SWAMP].filter(v => v != null));
  function gcol(g) { let c = GCOL.get(g); if (c) return c; c = [.35, .6, .3]; try { const d = atlas.getContext('2d').getImageData(0, g * TS, TS, TS).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 16 * 255; c = [r / n, gg / n, b / n]; } catch (e) { } GCOL.set(g, c); return c; }
  const PR = new Map();
  function proto(fn, c, v) { const C = cols(c), key = C.id * 8 + v; let m = PR.get(fn); if (!m) PR.set(fn, m = new Map()); let p = m.get(key); if (!p) m.set(key, p = new Float32Array(fn(C, v))); return p; }
  // ---------- Blöcke ----------
  const CH = new Map(), CS = 16; let frame = 0, built = 0;
  function sig(cx, cy, full) { let s = 0; const x1 = Math.min(W, cx * CS + CS), y1 = Math.min(H, cy * CS + CS); for (let y = cy * CS; y < y1; y++) for (let x = cx * CS; x < x1; x++) { const o = obj[y * W + x]; if (!o) { s = (s + ground[y * W + x]) | 0; continue; } s = (s * 31 + o * 7 + x + y * 3) | 0; if (full && kindFor(o)) { const sp = spOf(o, x, y); if (sp && sp.c) s = (s + cols(sp.c).id * 131) | 0; } } return s; }
  function build(ch, cx, cy) {
    const out = [], tf = [], x1 = Math.min(W, cx * CS + CS), y1 = Math.min(H, cy * CS + CS);
    for (let y = cy * CS; y < y1; y++) for (let x = cx * CS; x < x1; x++) {
      const o = obj[y * W + x], fn = o && kindFor(o);
      if (!o) { // Grasbüschel auf freien Wiesenfeldern
        const g = ground[y * W + x]; if (!GRASSY.has(g)) continue; const gc = gcol(g), T = M3D.geo.tri, dn = h2(x, y, 90), gq = typeof PQ !== 'undefined' ? PQ.lvl : 1, n = Math.round((dn > .85 ? 4 : 9 + Math.floor(h2(x, y, 91) * 6)) * [1, .6, .3, .12][gq]);
        for (let i = 0; i < n; i++) {
          const r1 = h2(x * 7 + i, y * 3 + i * 5, 92), r2 = h2(x * 5 + i * 3, y * 11 + i, 93), r3 = h2(x + i * 17, y + i * 29, 94), bx = x + r1, bz = y + r2, hb = TP.hgt(bx, bz), hh = (.09 + r3 * .17) * (i % 5 === 0 ? 1.45 : 1), an = r1 * 91.7 + r2 * 37.3, px = Math.cos(an) * .042, pz = Math.sin(an) * .042, k = .86 + r3 * .3, st = tf.length, ln = (r2 - .5) * .12;
          T(tf, [bx - px, hb - .01, bz - pz], [bx + px, hb - .01, bz + pz], [bx + pz * 1.6 + ln, hb + hh, bz - px * 1.6 + ln], [bx, -9, bz], [gc[0] * k, gc[1] * k, gc[2] * k], 8, 0);
          for (let q = st; q < tf.length; q += 11) { tf[q + 3] = 0; tf[q + 4] = 1; tf[q + 5] = 0; tf[q + 9] = hb; const up = tf[q + 1] - hb > .02; tf[q + 10] = up ? hh * .55 : 0; if (up) { tf[q + 6] = Math.min(1, gc[0] * k * 1.22 + .03); tf[q + 7] = Math.min(1, gc[1] * k * 1.2 + .03); tf[q + 8] = gc[2] * k * 1.05; } }
        }
        continue;
      }
      if (!fn) continue; const sp = spOf(o, x, y); if (!sp || !sp.c) continue;
      if (fn === fence) { // Zaun richtet sich nach den Nachbarn
        const C = cols(sp.c), m = C.main, d = dim(m, .75), f = (a, b) => a >= 0 && b >= 0 && a < W && b < H && obj[b * W + a] === O.FENCE, t = [], l = f(x - 1, y), r = f(x + 1, y), u = f(x, y - 1), dn = f(x, y + 1), alone = !l && !r && !u && !dn;
        box(t, 0, .3, 0, .09, .62, .09, 8, d); box(t, 0, .63, 0, .11, .04, .11, 8, m);
        for (const yy of [.2, .45]) { if (l || alone) box(t, -.25, yy, 0, .5, .06, .04, 8, m); if (r || alone) box(t, .25, yy, 0, .5, .06, .04, 8, m); if (u) box(t, 0, yy, -.25, .04, .06, .5, 8, m); if (dn) box(t, 0, yy, .25, .04, .06, .5, 8, m); }
        const hb = TP.hgt(x + .5, y + .6); for (let i = 0; i < t.length; i += 11) out.push(t[i] + x + .5, t[i + 1] + hb, t[i + 2] + y + .6, t[i + 3], t[i + 4], t[i + 5], t[i + 6], t[i + 7], t[i + 8], hb, 0);
        continue;
      }
      const hs = h2(x, y, 77), v = Math.floor(hs * 3), p = proto(fn, sp.c, FIXED.has(fn) ? 0 : v);
      let wx, wz, rot = 0, sc = 1;
      if (fn === house) { wx = x; wz = y; } else if (FIXED.has(fn)) { wx = x + (sp.ox + sp.c.width / 2) / TS; wz = y + Math.min(1, (sp.oy + sp.c.height) / TS) - .3; } else { wx = x + .5 + (h2(x, y, 78) - .5) * .3; wz = y + .62 + (h2(x, y, 79) - .5) * .2; rot = hs * 6.283; sc = .9 + h2(x, y, 80) * .25; }
      const hb = fn === house ? TP.hgt(x + 1.5, y + 1.2) - .08 : TP.hgt(wx, wz) - .03, c = Math.cos(rot), s = Math.sin(rot), gb = fn === house ? hb + .08 : hb + .03;
      for (let i = 0; i < p.length; i += 11) { const px = p[i] * sc, pz = p[i + 2] * sc, nx = p[i + 3], nz = p[i + 5]; out.push(wx + px * c + pz * s, hb + p[i + 1] * sc, wz - px * s + pz * c, nx * c + nz * s, p[i + 4], -nx * s + nz * c, p[i + 6], p[i + 7], p[i + 8], gb, p[i + 10]); }
    }
    if (!ch.vbo) ch.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ch.vbo); ch.ns = out.length / 11; for (let i = 0; i < tf.length; i++) out.push(tf[i]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW); ch.n = out.length / 11;
  }
  const WP = new Float32Array(27).fill(1), IDM = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  M3D.sceneDraw = function (env) {
    if (scene !== 'world') return; frame++; built = 0;
    const U = M3D.U, c0x = Math.max(0, Math.floor(env.bx0 / CS)), c1x = Math.min(Math.ceil(W / CS) - 1, Math.floor((env.bx0 + env.NT) / CS)), c0y = Math.max(0, Math.floor(env.by0 / CS)), c1y = Math.min(Math.ceil(H / CS) - 1, Math.floor((env.by0 + env.NT) / CS));
    gl.uniform3fv(U.pal, WP); gl.uniformMatrix4fv(U.w, false, IDM); gl.uniform4f(U.fx, 0, 0, 1, 1); gl.uniform3f(U.shv, 0, 0, 1);
    for (let cy = c0y; cy <= c1y; cy++) for (let cx = c0x; cx <= c1x; cx++) {
      const key = cx + cy * 4096; let ch = CH.get(key); if (!ch) CH.set(key, ch = { n: 0, s: null, f: 0, vbo: null });
      const q = sig(cx, cy, false), chk = (frame + cx * 7 + cy * 13) % 90 === 0; const gq = typeof PQ !== 'undefined' ? PQ.lvl : 1; let need = !ch.vbo || q !== ch.q || ch.gq !== gq, fs = null;
      if (!need && chk) { fs = sig(cx, cy, true); need = fs !== ch.s; }
      if (need && built < 3) { build(ch, cx, cy); ch.q = q; ch.gq = gq; ch.s = fs == null ? sig(cx, cy, true) : fs; built++; }
      ch.f = frame;
      if (ch.n) { M3D.bind(ch.vbo); gl.drawArrays(gl.TRIANGLES, 0, ch.n); }
    }
    gl.uniform3f(U.shv, 0, 0, 0);
    if (frame % 600 === 0) for (const [k, ch] of CH) if (frame - ch.f > 900) { if (ch.vbo) gl.deleteBuffer(ch.vbo); CH.delete(k); }
  };
  M3D.sceneShadows = function (env, s0, s1) {
    if (scene !== 'world') return; const U = M3D.U;
    gl.uniform3fv(U.pal, WP); gl.uniformMatrix4fv(U.w, false, IDM); gl.uniform3f(U.shv, s0, s1, 1);
    const c0x = Math.max(0, Math.floor(env.bx0 / CS)), c1x = Math.min(Math.ceil(W / CS) - 1, Math.floor((env.bx0 + env.NT) / CS)), c0y = Math.max(0, Math.floor(env.by0 / CS)), c1y = Math.min(Math.ceil(H / CS) - 1, Math.floor((env.by0 + env.NT) / CS));
    for (let cy = c0y; cy <= c1y; cy++) for (let cx = c0x; cx <= c1x; cx++) { const ch = CH.get(cx + cy * 4096); if (ch && ch.ns) { M3D.bind(ch.vbo); gl.drawArrays(gl.TRIANGLES, 0, ch.ns); } }
    gl.uniform3f(U.shv, 0, 0, 0);
  };
  M3D.resetScene = () => { for (const ch of CH.values()) ch.s = null; };
})();
