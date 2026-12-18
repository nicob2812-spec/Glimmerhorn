'use strict';
// ================= Third Person in echtem 3D (WebGL) =================
// Die Spiellogik bleibt wie sie ist. Die Welt wird in 3D aufgebaut: der Boden als Fläche mit echter Perspektive,
// Mauern als Blöcke, Häuser als Körper, Bäume aus gekreuzten Flächen. Figuren werden mit dem bestehenden
// Zeichen-Code in einen Atlas gemalt und stehen als Tafeln in der Welt. Die Kamera kreist frei um die Figur.
// Effekte, Licht und Schilder liegen als 2D-Ebene darüber und werden über TP.at(y, null, x) platziert.
const TP = (() => {
  let want = true; try { want = localStorage.getItem('glimmer2-view') !== 'top'; } catch (e) {}
  const T = { on: false, gcam: { cx: 0, cy: 0, s: TS, zoom: 1 }, box: [0, 0, 0, 0], k: 1, ox: 0, oy: 0, yaw: 0 };
  try { T.yaw = Number(localStorage.getItem('glimmer2-yaw')) || 0; } catch (e) {}
  const G = document.createElement('canvas'), gx = G.getContext('2d'); T.G = G;
  const AT = document.createElement('canvas'), ax = AT.getContext('2d'); AT.width = 2048; AT.height = 1024;
  const CELL = 128, COLS = 16, ROWS = 8;
  const glc = document.createElement('canvas'); glc.id = 'gl3'; glc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none';
  cv.parentNode.insertBefore(glc, cv);
  let gl = null; try { gl = glc.getContext('webgl', { alpha: false, antialias: false, depth: true, premultipliedAlpha: true }); } catch (e) {}
  let prog, loc = {}, vbuf;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec2 uv;attribute vec3 a;uniform mat4 m;uniform float t;varying vec2 vU;varying vec2 vA;varying float vD;void main(){vec3 q=p;q.x+=sin(t*1.3+p.x*.7+p.z*.3)*.05*a.y;gl_Position=m*vec4(q,1.);vU=uv;vA=a.xz;vD=gl_Position.w;}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D tx;uniform vec3 fog;uniform vec2 fr;varying vec2 vU;varying vec2 vA;varying float vD;void main(){vec4 c=texture2D(tx,vU);if(c.a<.3)discard;if(vA.y<.99&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;float f=clamp((vD-fr.x)/(fr.y-fr.x),0.,1.);gl_FragColor=vec4(mix(c.rgb*vA.x,fog*c.a,f),c.a);}'));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) gl = null;
    else { for (const n of ['m', 't', 'tx', 'fog', 'fr']) loc[n] = gl.getUniformLocation(prog, n); for (const n of ['p', 'uv', 'a']) loc[n] = gl.getAttribLocation(prog, n); vbuf = gl.createBuffer(); }
  }
  T.ok = !!gl; T.on = want && T.ok;
  // ---------- Kamera ----------
  let rctx = null, rw = 0, rh = 0, inG = false, hn = 0, pend = false, last = null, inCell = false;
  let M = new Float32Array(16), eye = [0, 0, 0], F = [0, 0, -1], R = [1, 0, 0], U = [0, 1, 0], tanF = .4, P5 = 2.4, tgt = [0, 0, 0];
  const RAD = 22, PITCH = .46, FOV = .86;
  let bx0 = 0, by0 = 0, NT = RAD * 2 + 1, dist = 9;
  function camSetup() {
    const zm = clamp(window.__zoom || 1, .6, 1.8); dist = 8.2 / zm;
    const th = T.yaw, cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    tgt = [me.x + shakeX / 40 - Math.sin(T.yaw) * 1.6, 1.1, me.y + shakeY / 40 - Math.cos(T.yaw) * 1.6];
    eye = [tgt[0] + dist * Math.sin(th) * cp, tgt[1] + dist * sp, tgt[2] + dist * Math.cos(th) * cp];
    F = [tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]; const fl = Math.hypot(F[0], F[1], F[2]); F = F.map(v => v / fl);
    R = [Math.cos(th), 0, -Math.sin(th)];
    U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const asp = vw / vh; tanF = Math.tan(FOV / 2); P5 = 1 / tanF;
    const n = .3, f = 80, A = (f + n) / (n - f), B = 2 * f * n / (n - f), ex = -(R[0] * eye[0] + R[1] * eye[1] + R[2] * eye[2]), ey = -(U[0] * eye[0] + U[1] * eye[1] + U[2] * eye[2]), ez = F[0] * eye[0] + F[1] * eye[1] + F[2] * eye[2];
    // M = P * V (spaltenweise)
    const px = P5 / asp;
    M[0] = R[0] * px; M[4] = R[1] * px; M[8] = R[2] * px; M[12] = ex * px;
    M[1] = U[0] * P5; M[5] = U[1] * P5; M[9] = U[2] * P5; M[13] = ey * P5;
    M[2] = -F[0] * A; M[6] = -F[1] * A; M[10] = -F[2] * A; M[14] = ez * A + B;
    M[3] = F[0]; M[7] = F[1]; M[11] = F[2]; M[15] = -ez;
  }
  // Weltpunkt (x, y auf der Karte, h = Höhe) -> Bildschirm
  T.proj = function (wx, wy, h) {
    h = h || 0;
    const w = M[3] * wx + M[7] * h + M[11] * wy + M[15];
    if (w < .5) return { x: -1e5, y: -1e5, kt: .01, k: .0003, d: w, ok: false };
    const X = (M[0] * wx + M[4] * h + M[8] * wy + M[12]) / w, Y = (M[1] * wx + M[5] * h + M[9] * wy + M[13]) / w, kt = P5 * vh / 2 / w;
    return { x: (X * .5 + .5) * vw, y: (.5 - Y * .5) * vh, kt, k: kt / TS, d: w, ok: w < RAD + 6 && Math.hypot(wx - me.x, wy - me.y) < RAD + 4 };
  };
  T.unproj = function (px, py) {
    const nx = (px / vw * 2 - 1) * tanF * vw / vh, ny = (1 - py / vh * 2) * tanF;
    const d = [F[0] + R[0] * nx + U[0] * ny, F[1] + R[1] * nx + U[1] * ny, F[2] + R[2] * nx + U[2] * ny];
    if (d[1] > -.02) { const l = Math.hypot(d[0], d[2]) || 1; return { x: me.x + d[0] / l * 8, y: me.y + d[2] / l * 8 }; }
    const t = Math.min(40, -eye[1] / d[1]); return { x: eye[0] + d[0] * t, y: eye[2] + d[2] * t };
  };
  T.cam = () => inG ? T.gcam : { cx: me.x * TS - vw / 2, cy: me.y * TS - vh / 2, s: TS, zoom: 1 };
  T.vis = function (x, y, m) { const dx = x - me.x, dy = y - me.y; return dx * dx + dy * dy < (RAD - 1) * (RAD - 1) && (x - eye[0]) * F[0] + (y - eye[2]) * F[2] > -(m || 1); };
  T.rowX0 = () => T.box[0]; T.rowX1 = () => T.box[2];
  // Laufrichtung und Blickrichtung relativ zur Kamera
  T.move = function (vx, vy) { const c = Math.cos(T.yaw), s = Math.sin(T.yaw); return [vx * c + vy * s, -vx * s + vy * c]; };
  T.dir = function (d) { const q = Math.round(T.yaw / (Math.PI / 2)); return (((d - q) % 4) + 4) % 4; };
  // ---------- Bildaufbau ----------
  let cells = 0, bigs = 0, bills = [], objs = new Map();
  T.begin = function (now) {
    if (inG) { ctx = rctx; vw = rw; vh = rh; inG = false; }
    if (inCell) { ax.restore(); inCell = false; ctx = rctx; }
    rctx = ctx; rw = vw; rh = vh; hn = 0; last = null; cells = 0; bigs = 0; bills = []; objs = new Map();
    camSetup();
    bx0 = Math.floor(me.x) - RAD; by0 = Math.floor(me.y) - RAD;
    const B = NT * TS; if (G.width !== B) { G.width = B; G.height = B; }
    T.gcam.cx = bx0 * TS; T.gcam.cy = by0 * TS;
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = 1;
    if (bx0 < 0 || by0 < 0 || bx0 + NT > MW || by0 + NT > MH || !(typeof GC !== 'undefined' && GC.on)) { gx.fillStyle = scene === 'world' ? '#2f6f9f' : '#0b0807'; gx.fillRect(0, 0, B, B); }
    ctx = gx; vw = B; vh = B; inG = true;
    return true;
  };
  T.ground = function (now) {
    ctx = rctx; vw = rw; vh = rh; inG = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, AT.width, AT.height); ax.imageSmoothingEnabled = false;
    T.box = [Math.max(0, bx0), Math.max(0, by0), Math.min(MW - 1, bx0 + NT - 1), Math.min(MH - 1, by0 + NT - 4)];
    pend = true;
    return T.cam();
  };
  // Messfühler: findet heraus, wo und wie groß ein frei gezeichnetes Ding ist
  const PRc = document.createElement('canvas'); PRc.width = PRc.height = 2; const pr = PRc.getContext('2d');
  let pb = null;
  {
    const proto = CanvasRenderingContext2D.prototype, add = (c, x, y) => { const m = c.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < pb[0]) pb[0] = X; if (X > pb[2]) pb[2] = X; if (Y < pb[1]) pb[1] = Y; if (Y > pb[3]) pb[3] = Y; };
    const box = (c, x, y, w, h) => { add(c, x, y); add(c, x + w, y + h); add(c, x + w, y); add(c, x, y + h); };
    pr.fillRect = function (x, y, w, h) { box(this, x, y, w, h); }; pr.strokeRect = pr.fillRect; pr.rect = pr.fillRect; pr.roundRect = pr.fillRect; pr.clearRect = function () {};
    pr.drawImage = function (im, a, b, c, d, e, f, g, h) { if (e != null) box(this, e, f, g, h); else if (c != null) box(this, a, b, c, d); else box(this, a, b, im.width, im.height); };
    pr.arc = function (x, y, r) { box(this, x - r, y - r, 2 * r, 2 * r); }; pr.ellipse = function (x, y, rx, ry) { box(this, x - rx, y - ry, 2 * rx, 2 * ry); };
    pr.moveTo = function (x, y) { add(this, x, y); }; pr.lineTo = pr.moveTo; pr.fill = pr.stroke = function () {}; pr.fillText = pr.strokeText = function (t, x, y) { box(this, x - 20, y - 10, 40, 12); };
    pr.createLinearGradient = function () { return proto.createLinearGradient.call(this, 0, 0, 1, 1); }; pr.createRadialGradient = function () { return proto.createRadialGradient.call(this, 0, 0, 0, 0, 0, 1); };
  }
  function probe(it) {
    pb = [1e9, 1e9, -1e9, -1e9]; const keep = ctx; ctx = pr; pr.setTransform(1, 0, 0, 1, 0, 0);
    try { pr.save(); it.draw(TS, T.cam(), 1, performance.now()); } catch (e) {} finally { pr.restore(); pr.setTransform(1, 0, 0, 1, 0, 0); ctx = keep; }
    return pb[2] >= pb[0] ? pb : null;
  }
  const xOf = it => it.k === 'o' ? it.x + .5 : it.k === 'c' ? it.c.x + .5 : it.k === 'n' ? it.n.x : it.k === 'v' ? it.v.x : it.k === 'cr' ? it.c.x : it.k === 'm' ? it.m.x : it.k === 'pet' ? pet.x : it.k === 'pf' ? it.p.px : it.k === 'p' ? it.p.x : it.k === 'd' ? it.d.x : me.x;
  function cellFor(big) {
    if (big) { const n = bigs, col = (n % 8) * 2, row = ROWS - 2 - Math.floor(n / 8) * 2; if (row < 0 || row * COLS < cells + COLS) return null; bigs++; return [col * CELL, row * CELL, CELL * 2, CELL * 2]; }
    const lim = (ROWS - Math.ceil(bigs / 8) * 2) * COLS; if (cells >= lim) return null; const n = cells++; return [(n % COLS) * CELL, Math.floor(n / COLS) * CELL, CELL, CELL];
  }
  function near(x, y) { // steht es zwischen Kamera und Figur?
    const dx = me.x - eye[0], dz = me.y - eye[2], l = Math.hypot(dx, dz) || 1, t = ((x - eye[0]) * dx + (y - eye[2]) * dz) / (l * l);
    if (t < .15 || t > .97) return false; const px = eye[0] + dx * t - x, pz = eye[2] + dz * t - y; return px * px + pz * pz < 1.7;
  }
  function pushObj(tex, arr) { let a = objs.get(tex); if (!a) { a = []; objs.set(tex, a); } for (let i = 0; i < arr.length; i++) a.push(arr[i]); }
  function quad(a, x0, y0, z0, x1, y1, z1, u0, v0, u1, v1, sh, sw, al) {
    // senkrechte Fläche von (x0,z0) nach (x1,z1), unten y0, oben y1
    a.push(x0, y1, z0, u0, v0, sh, sw, al, x1, y1, z1, u1, v0, sh, sw, al, x0, y0, z0, u0, v1, sh, 0, al, x1, y1, z1, u1, v0, sh, sw, al, x1, y0, z1, u1, v1, sh, 0, al, x0, y0, z0, u0, v1, sh, 0, al);
  }
  function staticObj(it) {
    const o = it.o; let sp = OBJ[o]; if (!sp || !sp.c) return false;
    if (scene === 'world' && window.objVar) { const v = objVar(o, it.x, it.ty); if (v) sp = v; }
    const c = sp.c, w = c.width / TS, h = c.height / TS, cx = it.x + (sp.ox + c.width / 2) / TS, base = it.ty + Math.min(1, (sp.oy + c.height) / TS), a = [];
    const al = h > 1.2 && near(cx, base) ? .5 : 1;
    if (o === O.HOUSE) {
      const x0 = it.x + .08, x1 = it.x + 2.92, z0 = it.ty + .35, z1 = it.ty + 1.95;
      quad(a, x0, 0, z1, x1, h, z1, 0, 0, 1, 1, 1, 0, al); quad(a, x1, 0, z0, x0, h, z0, 0, 0, 1, 1, .8, 0, al);
      quad(a, x0, 0, z0, x0, h, z1, .12, 0, .88, 1, .7, 0, al); quad(a, x1, 0, z1, x1, h, z0, .12, 0, .88, 1, .7, 0, al);
      // Dachfläche, damit man nicht in den Körper schaut
      const u = .5, v = .22, yh = h * .52; a.push(x0, yh, z0, u, v, .75, 0, al, x1, yh, z0, u + .02, v, .75, 0, al, x0, yh, z1, u, v + .02, .75, 0, al, x1, yh, z0, u + .02, v, .75, 0, al, x1, yh, z1, u + .02, v + .02, .75, 0, al, x0, yh, z1, u, v + .02, .75, 0, al);
    } else if (SWAY.has(o) || (h > 1.25 && w > .9 && w < 2.4)) {
      const sw = SWAY.has(o) ? 1 : 0, r = w / 2, j = h2(it.x, it.ty, 91) * 1.05;
      for (let k = 0; k < 3; k++) { const an = j + k * 1.047, dx = Math.cos(an) * r, dz = Math.sin(an) * r * .9; quad(a, cx - dx, -.02, base - .15 - dz, cx + dx, h, base - .15 + dz, 0, 0, 1, 1, k ? .9 : 1, sw, al); }
    } else quad(a, cx - R[0] * w / 2, -.02, base - .1 - R[2] * w / 2, cx + R[0] * w / 2, h, base - .1 + R[2] * w / 2, 0, 0, 1, 1, 1, 0, al);
    pushObj(c, a); return true;
  }
  // Zeichen-Ziel für alles, was auf (x, y) steht. Mit it: Figur aus der Liste (kommt in den Atlas oder direkt in 3D).
  T.at = function (y, it, x) {
    if (inCell) { ax.restore(); inCell = false; ctx = rctx; }
    if (!it) {
      if (x == null) x = me.x;
      const P = T.proj(x, y), k = P.k; ctx.globalAlpha = 1;
      if (!P.ok) { ctx.setTransform(.001, 0, 0, .001, -1e5, -1e5); return false; }
      T.k = k; T.ox = P.x - k * ((x - me.x) * TS + vw / 2); T.oy = P.y - k * ((y - me.y) * TS + vh / 2);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * T.ox, dpr * T.oy); return false;
    }
    last = null;
    let wx = xOf(it), cw = 60, up = 100, dn = 20, big = false, Xc = null;
    if (it.k === 'x') {
      const b = probe(it); if (!b) return true;
      Xc = (b[0] + b[2]) / 2; wx = me.x + (Xc - vw / 2) / TS; const Ya = (y - me.y) * TS + vh / 2;
      cw = (b[2] - b[0]) / 2 + 3; up = Math.max(8, Ya - b[1] + 3); dn = Math.max(4, b[3] - Ya + 3);
    } else if (it.k === 'o') {
      if (!DYN.has(it.o) && !(typeof DUNGEON_ENT !== 'undefined' && DUNGEON_ENT.has(it.o))) { if (T.vis(wx, y, 4)) staticObj(it); return true; }
      cw = 100; up = 190; dn = 30;
    } else if (it.k === 'm') { if (BOSS(it.m.t) || it.m.t === 7) { cw = 124; up = 215; dn = 36; } else if (it.m.elite) { cw = 124; up = 120; } }
    else if (it.k === 'me') { up = 104; }
    if (it.k !== 'me' && !T.vis(wx, y, 3)) return true;
    let sc = 1; big = cw > 62 || up > 106 || dn > 20;
    if (big) sc = Math.min(1, 126 / cw, 218 / up, 36 / dn);
    const cl = cellFor(big); if (!cl) return true;
    const axp = cl[2] / 2, ayp = big ? 220 : 106, Xa = Xc != null ? Xc : (wx - me.x) * TS + vw / 2, Ya = (y - me.y) * TS + vh / 2;
    ctx = ax; ax.save(); ax.beginPath(); ax.rect(cl[0] + 1, cl[1] + 1, cl[2] - 2, cl[3] - 2); ax.clip();
    ax.setTransform(sc, 0, 0, sc, cl[0] + axp - sc * Xa, cl[1] + ayp - sc * Ya); ax.globalAlpha = 1; inCell = true;
    const ws = 1 / (TS * sc);
    bills.push([wx, y, cl[0], cl[1], cl[2], cl[3], axp * ws, ayp * ws, (cl[3] - ayp) * ws]);
    last = { x: wx, y, Xa, Ya };
    return false;
  };
  T.heads = function (heads) {
    for (; hn < heads.length; hn++) {
      const h = heads[hn]; if (!last) { h.hd = 99; h.X = -1e4; continue; }
      const P = T.proj(last.x, last.y), zz = clamp(P.k, .75, 1.4);
      h.hd = P.ok ? Math.hypot(last.x - me.x, last.y - me.y) : 99;
      h.X = P.x + (h.X - last.Xa) * P.k; h.Y = P.y + (h.Y - last.Ya) * P.k - 62 * P.k + 62 * zz; h.z = zz;
    }
  };
  // ---------- 3D zeichnen ----------
  const texs = new WeakMap();
  function texOf(src, fresh, linear) {
    let t = texs.get(src);
    if (!t) { t = { t: gl.createTexture() }; texs.set(src, t); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, linear ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); fresh = true; }
    gl.bindTexture(gl.TEXTURE_2D, t.t);
    if (fresh) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    return t;
  }
  let fa = new Float32Array(8 * 6 * 512);
  function drawArr(arr) {
    if (!arr.length) return;
    if (arr.length > fa.length) fa = new Float32Array(arr.length * 2);
    fa.set(arr); gl.bufferData(gl.ARRAY_BUFFER, fa.subarray(0, arr.length), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(loc.a, 3, gl.FLOAT, false, 32, 20);
    gl.drawArrays(gl.TRIANGLES, 0, arr.length / 8);
  }
  function cubes() {
    const a = [], home = !!(dungeon && dungeon.def && dungeon.def.home), H = home ? 1.7 : 1.15, tw = atlas.width, th = atlas.height, e = .5 / tw;
    const x0 = Math.max(0, bx0), x1 = Math.min(MW - 1, bx0 + NT - 1), y0 = Math.max(0, by0), y1 = Math.min(MH - 1, by0 + NT - 1);
    const wall = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? true : GWALL.has(GR[y * MW + x]);
    const dme = (me.x - eye[0]) * F[0] + (me.y - eye[2]) * F[2];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * MW + x, g = GR[i]; if (!GWALL.has(g)) continue;
      const s = !wall(x, y + 1), n = !wall(x, y - 1), w = !wall(x - 1, y), ea = !wall(x + 1, y);
      if (!s && !n && !w && !ea && wall(x - 1, y - 1) && wall(x + 1, y - 1) && wall(x - 1, y + 1) && wall(x + 1, y + 1)) continue;
      const u0 = VAR[i] * TS / tw + e, u1 = (VAR[i] + 1) * TS / tw - e, v0 = g * TS / th + e, v1 = (g + 1) * TS / th - e;
      const al = (home || near(x + .5, y + .5)) && ((x + .5 - eye[0]) * F[0] + (y + .5 - eye[2]) * F[2]) < dme - .4 ? .5 : 1;
      const tint = home ? 1.5 : 1;
      a.push(x, H, y, u0, v0, tint, 0, al, x + 1, H, y, u1, v0, tint, 0, al, x, H, y + 1, u0, v1, tint, 0, al, x + 1, H, y, u1, v0, tint, 0, al, x + 1, H, y + 1, u1, v1, tint, 0, al, x, H, y + 1, u0, v1, tint, 0, al);
      if (s) quad(a, x, 0, y + 1, x + 1, H, y + 1, u0, v0, u1, v1, .72 * tint, 0, al);
      if (n) quad(a, x + 1, 0, y, x, H, y, u0, v0, u1, v1, .5 * tint, 0, al);
      if (w) quad(a, x, 0, y, x, H, y + 1, u0, v0, u1, v1, .6 * tint, 0, al);
      if (ea) quad(a, x + 1, 0, y + 1, x + 1, H, y, u0, v0, u1, v1, .6 * tint, 0, al);
    }
    return a;
  }
  let atlasAge = 0;
  function render(now) {
    const W = Math.round(vw * dpr), H = Math.round(vh * dpr); if (glc.width !== W || glc.height !== H) { glc.width = W; glc.height = H; }
    const world = scene === 'world', fog = world ? [.80, .90, .96] : [.043, .031, .027];
    gl.viewport(0, 0, W, H); gl.clearColor(fog[0], fog[1], fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.uv); gl.enableVertexAttribArray(loc.a);
    gl.uniformMatrix4fv(loc.m, false, M); gl.uniform1f(loc.t, (now / 1000) % 1000); gl.uniform1i(loc.tx, 0); gl.uniform3fv(loc.fog, fog); gl.uniform2f(loc.fr, dist + RAD * .45, dist + RAD - 3.5);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
    // Boden
    gl.disable(gl.DEPTH_TEST); texOf(G, true, true);
    const X0 = bx0, X1 = bx0 + NT, Z0 = by0, Z1 = by0 + NT;
    drawArr([X0, 0, Z0, 0, 0, 1, 0, 1, X1, 0, Z0, 1, 0, 1, 0, 1, X0, 0, Z1, 0, 1, 1, 0, 1, X1, 0, Z0, 1, 0, 1, 0, 1, X1, 0, Z1, 1, 1, 1, 0, 1, X0, 0, Z1, 0, 1, 1, 0, 1]);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    // Mauern
    if (!world) { const a = cubes(); if (a.length) { texOf(atlas, (atlasAge++ % 600) === 0); drawArr(a); } }
    // Bäume, Felsen, Häuser
    for (const [c, a] of objs) { texOf(c, false); drawArr(a); }
    // Figuren aus dem Atlas
    if (bills.length) {
      texOf(AT, true); const a = [];
      for (const b of bills) {
        const [x, z, cx, cy, cw, ch, hw, up, dn] = b, u0 = (cx + 1) / AT.width, u1 = (cx + cw - 1) / AT.width, v0 = (cy + 1) / AT.height, v1 = (cy + ch - 1) / AT.height;
        // unten leicht zur Kamera gezogen, damit die Füße nicht im Boden stecken
        const x0 = x - R[0] * hw, z0 = z - R[2] * hw, x1 = x + R[0] * hw, z1 = z + R[2] * hw, qx = -F[0] * dn * .9, qz = -F[2] * dn * .9;
        a.push(x0, up, z0, u0, v0, 1, 0, 1, x1, up, z1, u1, v0, 1, 0, 1, x0 + qx, .02, z0 + qz, u0, v1, 1, 0, 1, x1, up, z1, u1, v0, 1, 0, 1, x1 + qx, .02, z1 + qz, u1, v1, 1, 0, 1, x0 + qx, .02, z0 + qz, u0, v1, 1, 0, 1);
      }
      drawArr(a);
    }
  }
  T.map = T.mp = function () {
    if (inCell) { ax.restore(); inCell = false; }
    ctx = rctx;
    if (pend) { pend = false; try { render(performance.now()); } catch (e) { console.error(e); } }
    T.at(me.y, null, me.x);
  };
  T.haze = function () {};
  T.screen = function () { if (inCell) { ax.restore(); inCell = false; } ctx = rctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; };
  T.walls = function () {};
  // ---------- Antippen und Drehen ----------
  T.tap = function (px, py) {
    let best = null, bd = 1e9;
    for (const m of viewMonsters()) {
      const P = T.proj(m.x, m.y), big = BOSS(m.t); if (!P.ok) continue;
      if (Math.abs(px - P.x) < P.kt * (big ? 1.7 : .8) && py > P.y - P.kt * (big ? 3.2 : 1.7) && py < P.y + P.kt * .45 && P.d < bd) { bd = P.d; best = m; }
    }
    if (best) { target = best.sp; path = []; pendingInteract = null; return; }
    for (const it of interactables()) {
      const P = T.proj(it.x, it.y); if (!P.ok) continue;
      if (Math.abs(px - P.x) < P.kt * .9 && py > P.y - P.kt * 1.5 && py < P.y + P.kt * .5) { target = null; pendingInteract = it; path = findPath(Math.floor(it.x), Math.floor(it.y)); if (Math.hypot(it.x - me.x, it.y - me.y) < 1.5) { doInteract(it); pendingInteract = null; } return; }
    }
    const w = T.unproj(px, py);
    target = null; pendingInteract = null; path = findPath(Math.floor(w.x), Math.floor(w.y));
  };
  let drag = null;
  T.dragStart = function (e) { if (!T.on) return false; const r = cv.getBoundingClientRect(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX - r.left, y0: e.clientY - r.top, yaw: T.yaw, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (err) {} return true; };
  T.dragMove = function (e) {
    if (!drag || e.pointerId !== drag.id) return false;
    const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) + Math.abs(e.clientY - drag.y) > 12) drag.moved = true;
    if (drag.moved) T.yaw = drag.yaw - dx * .009;
    return true;
  };
  T.dragEnd = function (e) {
    if (!drag || e.pointerId !== drag.id) return false; const d = drag; drag = null;
    if (!d.moved) { if (e.type === 'pointerup') T.tap(d.x0, d.y0); } else { T.yaw = ((T.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; try { localStorage.setItem('glimmer2-yaw', T.yaw.toFixed(3)); } catch (err) {} }
    return true;
  };
  T.set = function (v) { T.on = !!v && T.ok; glc.style.display = T.on ? 'block' : 'none'; try { localStorage.setItem('glimmer2-view', v ? 'tp' : 'top'); } catch (e) {} if (window.groundDirty) groundDirty(); };
  glc.style.display = T.on ? 'block' : 'none';
  return T;
})();
