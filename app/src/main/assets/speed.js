'use strict';
// ================= Flüssig: Boden-Zwischenspeicher, Figuren-Budget, automatische Qualität =================
// Boden (Kacheln, Übergänge, Wände, Bodenschatten) wird in 16x16-Kachel-Blöcken einmal gemalt
// und danach pro Bild nur noch als wenige große Bilder gezeichnet. Nur Wasser/Lava bewegen sich weiter.
const GC = { CH: 16, maps: new WeakMap(), order: [], max: 24, on: false };
function gcLow() { return $('game').classList.contains('gfxlow'); }
function gcBuild(cx0, cy0, world, low, lb) {
  const CH = GC.CH, cw = Math.min(CH, MW - cx0), chh = Math.min(CH, MH - cy0);
  const c = document.createElement('canvas'); c.width = cw * TS; c.height = chh * TS;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const main = ctx; ctx = g;
  try {
    for (let y = cy0; y < cy0 + chh; y++) for (let x = cx0; x < cx0 + cw; x++) {
      const i = idx(x, y), gr = GR[i], X = (x - cx0) * TS, Y = (y - cy0) * TS;
      g.drawImage(atlas, VAR[i] * TS, gr * TS, TS, TS, X, Y, TS, TS);
      if (world && !low) drawEdges(x, y, gr, X, Y, TS);
      if (GWALL.has(gr)) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(X, Y, TS, 3); if (!GWALL.has(gAt(x, y + 1))) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X, Y + TS - 5, TS, 5); } }
      else if (!world && gr !== G.WATER && gr !== G.LAVA && GWALL.has(gAt(x, y - 1))) { const gd = g.createLinearGradient(0, Y, 0, Y + 10); gd.addColorStop(0, 'rgba(0,0,0,.45)'); gd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gd; g.fillRect(X, Y, TS, 10); }
    }
    if (world && !low && window.g3Decor) g3Decor(g, cx0, cy0, cw, chh);
  } finally { ctx = main; }
  // Dunkle Bodentönung (Grafik 2.0) gleich mit einbacken
  let dark = false;
  if (world && !low && typeof g2BuildTint === 'function') {
    try {
      g2BuildTint();
      if (g2Tint) {
        const sx = Math.max(0, cx0 - 1), sy = Math.max(0, cy0 - 1), ex = Math.min(W, cx0 + cw + 1), ey = Math.min(H, cy0 + chh + 1);
        g.save(); g.imageSmoothingEnabled = true;
        g.drawImage(g2Tint.dark, sx, sy, ex - sx, ey - sy, (sx - cx0) * TS, (sy - cy0) * TS, (ex - sx) * TS, (ey - sy) * TS);
        if (lb > 0) { g.globalAlpha = lb / 8; g.drawImage(g2Tint.light, sx, sy, ex - sx, ey - sy, (sx - cx0) * TS, (sy - cy0) * TS, (ex - sx) * TS, (ey - sy) * TS); }
        g.restore(); dark = true;
      }
    } catch (e) {}
  }
  return { c, dark };
}
function groundLayer(cam, x0, y0, x1, y1, world) {
  window.__gcDark = false;
  if (!GC.on) return false;
  const low = gcLow(), lb = world && !low ? Math.round((1 - DI.dk) * 8) : 0, key0 = (low ? 'l' : 'h') + lb + (typeof G3 !== 'undefined' ? 's' + G3.season : '') + ':';
  let m = GC.maps.get(GR); if (!m) { m = new Map(); GC.maps.set(GR, m); }
  const s = cam.s, CH = GC.CH, a = Math.floor(x0 / CH), b = Math.floor(y0 / CH), e = Math.floor(x1 / CH), f = Math.floor(y1 / CH);
  let dark = true;
  for (let cy = b; cy <= f; cy++) for (let cx = a; cx <= e; cx++) {
    const k = key0 + cx + ',' + cy;
    let ch = m.get(k);
    if (!ch) {
      ch = gcBuild(cx * CH, cy * CH, world, low, lb); m.set(k, ch);
      GC.order.push([m, k]);
      while (GC.order.length > GC.max) { const [mm, kk] = GC.order.shift(); mm.delete(kk); }
    }
    if (!ch.dark) dark = false;
    const X = Math.floor(cx * CH * s - cam.cx), Y = Math.floor(cy * CH * s - cam.cy);
    const X2 = Math.floor((cx * CH + ch.c.width / TS) * s - cam.cx), Y2 = Math.floor((cy * CH + ch.c.height / TS) * s - cam.cy);
    ctx.drawImage(ch.c, X, Y, X2 - X + 1, Y2 - Y + 1);
  }
  window.__gcDark = world && !low && dark;
  return true;
}
function groundAnim(x, y, g, X, Y, s, z, t0) {
  if (g === G.WATER) {
    if (gAt(x, y - 1) !== G.WATER && gAt(x, y - 1) !== G.BRIDGE) { ctx.fillStyle = `rgba(255,255,255,${.3 + .15 * Math.sin(t0 * 2 + x)})`; ctx.fillRect(X, Y + Math.sin(t0 * 1.5 + x) * 1.5, s + 1, 3); }
    if (Math.sin(t0 * 1.6 + h2(x, y, 7) * 6.28) > .7) { ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(X + 8 * z, Y + 14 * z, 10 * z, 2); }
  } else { ctx.fillStyle = `rgba(255,220,120,${.15 + .15 * Math.sin(t0 * 2 + h2(x, y, 7) * 6.28)})`; ctx.fillRect(X, Y, s + 1, s + 1); }
}
window.groundLayer = groundLayer; window.groundAnim = groundAnim;
window.groundDirty = () => { GC.maps = new WeakMap(); GC.order = []; };
// Erst nach dem vollständigen Laden einschalten (Glimmerhof & Co. malen beim Laden noch in die Karte)
if (document.readyState === 'complete') GC.on = true; else window.addEventListener('load', () => { GC.on = true; });

// ---------- Qualitätsstufen ----------
// 0 = volle Schärfe, 1 = 1,5-fach, 2 = 1,25-fach, 3 = einfach. Stellt sich bei Ruckeln selbst runter.
const PQ = { lvl: (() => { const v = localStorage.getItem('glimmer2-perflvl'); return v == null ? 1 : Math.min(3, Math.max(0, Number(v) || 0)); })() };
const PQ_DPR = [2, 1.5, 1.25, 1], PQ_FIG = [10, 8, 5, 3], PQ_RAD = [8, 7, 5.5, 4];
window.__dprCap = PQ_DPR[PQ.lvl];
function pqSet(l) {
  PQ.lvl = l; window.__dprCap = PQ_DPR[l];
  try { localStorage.setItem('glimmer2-perflvl', String(l)); } catch (e) {}
  resize();
}
window.pqSet = pqSet;
resize();

// Figuren-Umrisse (teuer) nur für die nächsten Figuren um den Spieler
const G2B = { n: 0, px: 0, py: 0, r: 0 };
window.g2Allow = function (X, Y, z) {
  if (ctx !== window.__mainCtx) return true;
  const dx = X - G2B.px, dy = Y - G2B.py;
  if (dx * dx + dy * dy < 4) return true; // der Spieler selbst
  if (G2B.n >= PQ_FIG[PQ.lvl] || dx * dx + dy * dy > G2B.r * G2B.r) return false;
  G2B.n++; return true;
};
window.__mainCtx = ctx;
const _drawSpeed = draw;
const FT = { last: 0, sum: 0, n: 0, slow: 0, t0: 0 };
draw = function (now) {
  window.__mainCtx = ctx;
  const cam = camera();
  G2B.n = 0; G2B.px = me.x * cam.s - cam.cx; G2B.py = me.y * cam.s - cam.cy; G2B.r = PQ_RAD[PQ.lvl] * cam.s;
  // Bildzeit messen (nur im laufenden Spiel, nicht im Hintergrund)
  const dt = now - FT.last; FT.last = now;
  if (dt > 0 && dt < 400 && $('title').hidden && !document.hidden) {
    FT.sum += dt; FT.n++;
    if (FT.n >= 90) {
      const avg = FT.sum / FT.n; FT.sum = 0; FT.n = 0;
      if (avg > 25 && PQ.lvl < 3) { if (++FT.slow >= 2) { FT.slow = 0; pqSet(PQ.lvl + 1); } } else FT.slow = 0;
    }
  }
  return _drawSpeed.apply(this, arguments);
};

// HUD (DOM) muss nicht 60-mal pro Sekunde neu geschrieben werden
const _updateHudSpeed = updateHud; let hudLast = 0;
updateHud = function (now) { if (now - hudLast < 70) return; hudLast = now; return _updateHudSpeed.apply(this, arguments); };

// Einstellung: Schärfe (stellt sich bei Ruckeln trotzdem selbst runter)
const PQ_NAME = ['Hoch', 'Mittel', 'Niedrig', 'Sehr niedrig'];
const _renderSheetSpeed = renderSheet;
renderSheet = function () {
  const r = _renderSheetSpeed.apply(this, arguments);
  try {
    if (sheet !== 'opts') return r;
    const body = $('sheet'); if (!body || body.querySelector('.pq-btn')) return r;
    const gfx = [...body.querySelectorAll('button')].find(b => /^Grafik:/.test(b.textContent)); if (!gfx) return r;
    const b = el('button', 'btn pq-btn', `Schärfe: ${PQ_NAME[PQ.lvl]}`);
    b.title = 'Weniger Schärfe = flüssiger. Ruckelt es, stellt sich das Spiel selbst eine Stufe runter.';
    b.addEventListener('click', () => { pqSet((PQ.lvl + 1) % 4); FT.sum = 0; FT.n = 0; FT.slow = 0; renderSheet(); });
    gfx.after(b);
  } catch (e) {}
  return r;
};
