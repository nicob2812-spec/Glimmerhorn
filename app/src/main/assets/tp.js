'use strict';
// ================= Third Person =================
// Kamera hinter und über der Figur, Blick nach Norden. Die Spiellogik bleibt wie sie ist:
// der Boden wird wie bisher von oben in einen Puffer gemalt und dann zeilenweise in die Tiefe gekippt,
// alle Figuren und Objekte stehen aufrecht und werden je nach Entfernung skaliert.
const TP = (() => {
  let on = true; try { on = localStorage.getItem('glimmer2-view') !== 'top'; } catch (e) {}
  const G = document.createElement('canvas'), gx = G.getContext('2d');
  const T = { on, G, gcam: { cx: 0, cy: 0, s: TS, zoom: 1 }, box: [0, 0, 0, 0], k: 1, ox: 0, oy: 0 };
  let rctx = null, rw = 0, rh = 0, inG = false, hn = 0, hz = false;
  let F = 320, FH = 1900, Yh = 20, Ytop = 95, D = 8, dMax = 26, dB = 5, camY = 0, bx0 = 0, by0 = 0, wT = 1, hT = 1, T0 = 40;
  // ferne Bergkette als Kulisse
  const RIDGE = document.createElement('canvas'); RIDGE.width = 1024; RIDGE.height = 72;
  (() => {
    const g = RIDGE.getContext('2d');
    const lay = (col, amp, base, f, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 72); for (let x = 0; x <= 1024; x += 4) { const a = x / 1024 * Math.PI * 2; g.lineTo(x, base - amp * (.5 + .28 * Math.sin(a * f + seed) + .16 * Math.sin(a * f * 2.7 + seed * 3) + .08 * Math.sin(a * f * 6 + seed * 5))); } g.lineTo(1024, 72); g.fill(); };
    lay('#9fbcd6', 50, 62, 3, 1.3); lay('#86a9c4', 38, 68, 5, 4.1); lay('#6f97ad', 22, 72, 9, 2.2);
  })();
  T.begin = function (now) {
    if (inG) { ctx = rctx; vw = rw; vh = rh; inG = false; }
    rctx = ctx; rw = vw; rh = vh; hn = 0;
    const zm = clamp(window.__zoom || 1, .8, 1.6), lvl = typeof PQ !== 'undefined' ? PQ.lvl : 1;
    T0 = clamp(Math.min(vw, vh) / 390, .9, 1.4) * 44 * zm;
    D = 8; dMax = D + ([17, 15, 13, 11][lvl] || 15);
    F = T0 * D; Yh = vh * .06; FH = (vh * .72 - Yh) * D;
    Ytop = Yh + FH / dMax; dB = FH / (vh + 6 - Yh);
    camY = me.y + D;
    const half = Math.min(31, Math.ceil(vw / 2 * dMax / F) + 1);
    wT = half * 2 + 1; hT = Math.ceil(dMax - dB) + 2;
    bx0 = Math.floor(me.x) - half; by0 = Math.floor(me.y) + D - dMax - 1;
    const BW = wT * TS, BH = hT * TS;
    if (G.width !== BW || G.height !== BH) { G.width = BW; G.height = BH; }
    T.gcam.cx = bx0 * TS; T.gcam.cy = by0 * TS;
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = 1;
    if (bx0 < 0 || by0 < 0 || bx0 + wT > MW || by0 + hT > MH || !(typeof GC !== 'undefined' && GC.on)) { gx.fillStyle = scene === 'world' ? '#2f6f9f' : '#0b0807'; gx.fillRect(0, 0, BW, BH); }
    ctx = gx; vw = BW; vh = BH; inG = true;
    return true;
  };
  T.ground = function (now) {
    ctx = rctx; vw = rw; vh = rh; inG = false;
    const c = ctx, W = c.canvas.width, H = c.canvas.height, world = scene === 'world';
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
    // Himmel
    const yt = Ytop + 6;
    if (world) {
      const gr = c.createLinearGradient(0, 0, 0, yt); gr.addColorStop(0, '#5fa5e3'); gr.addColorStop(1, '#d4e9f6'); c.fillStyle = gr; c.fillRect(0, 0, vw, yt);
      if (DI.dk > .25) { c.fillStyle = `rgba(255,255,255,${Math.min(1, DI.dk * 1.4)})`; for (let i = 0; i < 40; i++) c.fillRect(hash(i + 300) * vw, hash(i + 400) * yt * .8, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
      c.imageSmoothingEnabled = true;
      const rw2 = 1024 * (vh / 360), rh2 = 72 * (vh / 360), off = ((me.x * 5 * (vh / 360)) % rw2 + rw2) % rw2;
      for (let x = -off; x < vw; x += rw2) c.drawImage(RIDGE, x, yt - rh2 + 2, rw2 + 1, rh2);
    } else { c.fillStyle = '#0b0807'; c.fillRect(0, 0, vw, yt); }
    // Boden zeilenweise in die Tiefe kippen (in Gerätepixeln, damit keine Nähte entstehen)
    c.setTransform(1, 0, 0, 1, 0, 0);
    const sx = Math.round(shakeX * dpr), sy = Math.round(shakeY * dpr), cxb = (me.x - bx0) * TS, FHd = FH * dpr, Yhd = Yh * dpr, hw = W / 2 / (F * dpr) * TS;
    const hq = Math.max(1, Math.round(dpr * .75)), sm = true;
    let Y = Math.floor(Ytop * dpr);
    while (Y < H + 4) {
      const rel = Y - Yhd, h = (rel < 120 * dpr ? 1 : rel < 200 * dpr ? 2 : 3) * hq;
      const d1 = FHd / rel, d2 = FHd / (rel + h), dm = (d1 + d2) / 2;
      const sY = (camY - d1 - by0) * TS, sH = (d1 - d2) * TS, half = hw * dm;
      c.imageSmoothingEnabled = sm && sH > h * 1.6;
      c.drawImage(G, cxb - half, sY, half * 2, sH, sx, Y + sy, W, h);
      Y += h;
    }
    c.imageSmoothingEnabled = false;
    T.box = [Math.max(0, bx0), Math.max(0, by0), Math.min(MW - 1, bx0 + wT), Math.min(MH - 1, Math.floor(camY - dB + 1))];
    hz = true;
    T.at(me.y);
    return T.cam();
  };
  T.cam = () => inG ? T.gcam : { cx: me.x * TS - vw / 2, cy: me.y * TS - vh / 2, s: TS, zoom: 1 };
  T.proj = function (wx, wy) { const rd = camY - wy, d = Math.max(.4, rd), kt = F / d; return { x: vw / 2 + (wx - me.x) * kt, y: Yh + FH / d, kt, k: kt / TS, d, ok: rd > 2 && rd < dMax + 3 }; };
  T.unproj = function (px, py) { const d = clamp(FH / Math.max(1, py - Yh), dB * .8, dMax); return { x: me.x + (px - vw / 2) * d / F, y: camY - d }; };
  T.vis = function (x, y, m) { m = m || 1; const d = camY - y; return d > dB - m - 2 && d < dMax + .5 && Math.abs(x - me.x) < vw / 2 * Math.max(d, 1) / F + m; };
  T.rowX0 = y => Math.floor(me.x - vw / 2 * Math.max(1, camY - y) / F - 3);
  T.rowX1 = y => Math.ceil(me.x + vw / 2 * Math.max(1, camY - y) / F + 3);
  // Zeichen-Transformation für alles, was auf Höhe y steht
  T.at = function (y, it) {
    const d = camY - y;
    ctx.globalAlpha = 1;
    if (d < dB - 1.6 || d > dMax + 1) { T.k = .001; T.ox = -1e5; T.oy = -1e5; ctx.setTransform(.001, 0, 0, .001, -1e5, -1e5); return; }
    const k = F / d / TS, Yp = Yh + FH / d;
    T.k = k; T.ox = vw / 2 * (1 - k) + shakeX; T.oy = Yp - k * ((y - me.y) * TS + vh / 2) + shakeY;
    ctx.setTransform(dpr * k, 0, 0, dpr * k, Math.round(dpr * T.ox), Math.round(dpr * T.oy));
    // Hohes direkt vor der Kamera wird durchsichtig, damit die Figur nie verdeckt ist
    if (it && it.k === 'o' && y > me.y + .15 && Math.abs(it.x + .5 - me.x) < 2) { const sp = OBJ[it.o]; if (sp && sp.c && sp.c.height > 40) ctx.globalAlpha = y < me.y + 2.5 ? .13 : .3; }
  };
  T.heads = function (heads) {
    for (; hn < heads.length; hn++) {
      const h = heads[hn], zz = clamp(T.k, .8, 1.5);
      h.hd = Math.hypot(h.X - vw / 2, h.Y - vh / 2) / TS;
      h.X = h.X * T.k + T.ox; h.Y = h.Y * T.k + T.oy - 62 * T.k + 62 * zz; h.z = zz;
    }
  };
  T.haze = function () {
    if (!hz) return; hz = false;
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
    const world = scene === 'world', col = world ? '212,233,246' : '11,8,7', y0 = Ytop - 34, y1 = Ytop + 40;
    const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(.45, `rgba(${col},${world ? .7 : .95})`); gr.addColorStop(.6, `rgba(${col},${world ? .45 : .8})`); gr.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = gr; c.fillRect(0, y0, vw, y1 - y0);
  };
  T.map = T.mp = function () { T.haze(); T.at(me.y); };
  T.screen = function () { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; };
  // Mauern in Dungeons bekommen eine aufrechte Vorderseite
  T.walls = function (list) {
    const [x0, y0, x1, y1] = T.box;
    for (let y = y0; y <= y1; y++) {
      if (y + 1 >= MH) continue;
      const xa = Math.max(x0, T.rowX0(y)), xb = Math.min(x1, T.rowX1(y)); let run = null;
      for (let x = xa; x <= xb + 1; x++) {
        const face = x <= xb && GWALL.has(GR[idx(x, y)]) && !GWALL.has(GR[idx(x, y + 1)]);
        if (face) { if (!run) run = { y: y + .99, k: 'x', a: x, b: x, ty: y, draw: wallDraw }; run.b = x; }
        else if (run) { list.push(run); run = null; }
      }
    }
  };
  function wallDraw(s, cam) {
    const home = !!(dungeon && dungeon.def && dungeon.def.home), Yb = (this.ty + 1) * s - cam.cy, hgt = home ? 58 : 36, front = this.ty + 1 > me.y;
    for (let x = this.a; x <= this.b; x++) {
      const i = idx(x, this.ty), X = x * s - cam.cx;
      ctx.globalAlpha = front && Math.abs(x + .5 - me.x) < 3 ? .3 : 1;
      ctx.drawImage(atlas, VAR[i] * TS, GR[i] * TS, TS, TS, X, Yb - hgt, s + .6, hgt);
      ctx.fillStyle = home ? 'rgba(150,105,70,.5)' : 'rgba(0,0,0,.3)'; ctx.fillRect(X, Yb - hgt, s + .6, hgt);
      ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(X, Yb - hgt, s + .6, 2);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(X, Yb - 5, s + .6, 5);
    }
    ctx.globalAlpha = 1;
  }
  // Antippen: erst Figuren (die stehen aufrecht), sonst der Boden darunter
  T.tap = function (px, py) {
    let best = null, bd = 1e9;
    for (const m of viewMonsters()) {
      const P = T.proj(m.x, m.y), big = BOSS(m.t);
      if (Math.abs(px - P.x) < P.kt * (big ? 1.7 : .8) && py > P.y - P.kt * (big ? 3.2 : 1.7) && py < P.y + P.kt * .45 && P.d < bd) { bd = P.d; best = m; }
    }
    if (best) { target = best.sp; path = []; pendingInteract = null; return; }
    for (const it of interactables()) {
      const P = T.proj(it.x, it.y);
      if (Math.abs(px - P.x) < P.kt * .9 && py > P.y - P.kt * 1.5 && py < P.y + P.kt * .5) { target = null; pendingInteract = it; path = findPath(Math.floor(it.x), Math.floor(it.y)); if (Math.hypot(it.x - me.x, it.y - me.y) < 1.5) { doInteract(it); pendingInteract = null; } return; }
    }
    const w = T.unproj(px, py);
    target = null; pendingInteract = null; path = findPath(Math.floor(w.x), Math.floor(w.y));
  };
  T.set = function (v) { T.on = !!v; try { localStorage.setItem('glimmer2-view', v ? 'tp' : 'top'); } catch (e) {} if (window.groundDirty) groundDirty(); };
  return T;
})();
