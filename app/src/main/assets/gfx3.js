'use strict';
// ================= Grafik 3.0: Baum-Varianten nach Jahreszeit, Boden-Details, Ufer, Wasser, Licht =================
const G3 = { jx: 0, jy: 0, season: 0, V: {}, rays: null, vig: null, bloom: document.createElement('canvas'), amb: [] };
const SEASON_MS = 2 * 86400000, SEASON_NAMES = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
function seasonNow() {
  try { const t = localStorage.getItem('glimmer2-seasontest'); if (t != null && t !== '') return Number(t) & 3; } catch (e) {}
  return Math.floor(Date.now() / SEASON_MS + 1) & 3;
}
G3.season = seasonNow();
function g3Outline(c, col) {
  const w = c.width, h = c.height, src = c.getContext('2d').getImageData(0, 0, w, h).data;
  return mk(w + 2, h + 2, g => {
    const im = g.createImageData(w + 2, h + 2), d = im.data, A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3];
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      if (A(x, y) > 150) continue;
      if (A(x - 1, y) > 150 || A(x + 1, y) > 150 || A(x, y - 1) > 150 || A(x, y + 1) > 150) { const q = ((y + 1) * (w + 2) + x + 1) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 215; }
    }
    g.putImageData(im, 0, 0); g.drawImage(c, 1, 1);
  });
}
(function buildTrees() {
  const PAL = [
    ['#123a1a', '#1a4c24', '#24632e', '#30793a', '#429346', '#5aad54', '#7fc868', '#a8e088'],
    ['#0f3018', '#164022', '#1f5530', '#2a6c3b', '#388447', '#4c9e54', '#6fbe62', '#96d67a'],
    null,
    ['#18282a', '#213836', '#2b4a44', '#385c54', '#4a7066', '#c9d9e6', '#e6eff6', '#ffffff'],
  ];
  const AUT = [
    ['#4a1a0c', '#6a2810', '#8c3a14', '#b0521a', '#cf7222', '#e6962e', '#f4ba4a', '#fbd978'],
    ['#3a0e10', '#561416', '#781c1c', '#9c2a22', '#bd3f2a', '#d85c36', '#ec8448', '#f7ae66'],
    ['#3c3a10', '#555216', '#746f1c', '#958f24', '#b6ae30', '#d2c844', '#e6dc66', '#f4ee96'],
    ['#27401a', '#3a5a22', '#547628', '#74922e', '#98ac38', '#bcc248', '#dcd662', '#f0e888'],
  ];
  // [w, h, Krone-Blobs, Stamm x/y/w/h]
  const SHAPES = [
    [44, 58, [[12, 31, 10], [32, 31, 10], [22, 22, 16, 15, .05], [13, 27, 9], [31, 27, 9], [16, 14, 8, 7, .1], [28, 13, 7, 6, .1]], [19, 32, 7, 23]],
    [58, 74, [[14, 40, 12], [44, 40, 12], [29, 28, 21, 19, .05], [15, 30, 11], [43, 30, 11], [20, 16, 11, 9, .1], [37, 15, 10, 8, .1], [29, 10, 9, 7, .15]], [25, 42, 9, 29]],
    [36, 66, [[18, 34, 11, 10], [18, 24, 13, 13, .05], [12, 28, 7], [24, 28, 7], [18, 13, 9, 9, .1]], [15, 36, 6, 27]],
    [52, 60, [[13, 33, 11, 10], [39, 34, 11, 10], [26, 28, 14, 12], [17, 21, 11, 10, .08], [35, 20, 11, 10, .08], [26, 13, 9, 7, .12]], [22, 34, 8, 23]],
  ];
  const tree = (sh, pal, seed, deco) => {
    const [w, h, blobs, tr] = sh;
    const c = mk(w, h, g => {
      ell(g, w / 2, h - 3, w * .32, 4, 'rgba(0,0,0,.22)');
      g2Trunk(g, tr[0], tr[1], tr[2], tr[3], '#3f2a1a', '#6b4a2b', '#8f6943');
      g.fillStyle = '#3f2a1a'; g.fillRect(tr[0] - 3, h - 5, 3, 2); g.fillRect(tr[0] + tr[2], h - 5, 3, 2); g.fillRect(tr[0] - 1, h - 6, 2, 2);
      g.fillStyle = '#5a3d22'; g.fillRect(tr[0] + tr[2] - 1, tr[1] + 8, 4, 2); g.fillRect(tr[0] - 3, tr[1] + 13, 4, 2);
      const cr = g2Blobs(w, tr[1] + 14, blobs, pal, { clump: 3, seed });
      g.drawImage(cr, 0, 0);
      const cd = cr.getContext('2d').getImageData(0, 0, w, tr[1] + 14).data, on = (x, y) => cd[((y | 0) * w + (x | 0)) * 4 + 3] > 0;
      if (deco) for (let k = 0; k < deco.n; k++) { const x = 3 + hash(seed * 31 + k) * (w - 8), y = 3 + hash(seed * 17 + k + 40) * (tr[1] + 6); if (!on(x, y) || !on(x + 2, y + 2)) continue; g.fillStyle = deco.c[k % deco.c.length]; g.fillRect(x | 0, y | 0, 2, 2); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x | 0, y | 0, 1, 1); }
    });
    return { c: g3Outline(c, [16, 26, 22]), ox: (TS - w) / 2 - 1, oy: TS - h - 1 };
  };
  const pine = (w, h, n, pal, snow, seed) => {
    const P = pal.map(G2.hexRGB);
    const c = mk(w, h, g => {
      ell(g, w / 2, h - 3, w * .34, 3.5, 'rgba(0,0,0,.22)');
      g2Trunk(g, w / 2 - 3, h - 15, 6, 13, '#3e2a18', '#5b3d24', '#7a5634');
      const im = g.getImageData(0, 0, w, h), d = im.data, top = 2, bot = h - 9, th = (bot - top) / (n * .62 + .38);
      for (let t = n - 1; t >= 0; t--) {
        const y0 = Math.round(top + t * th * .62), y1 = Math.round(y0 + th), hw = (w / 2 - 2) * (.45 + .55 * (t + 1) / n);
        for (let y = y0; y < y1; y++) {
          const k = (y - y0) / (y1 - y0), half = hw * k + 1.2;
          for (let x = Math.ceil(w / 2 - half); x < w / 2 + half; x++) {
            const u = (x - w / 2) / half, edge = Math.abs(u) > .78 && ((x + y * 3 + seed) % 5 === 0); if (edge) continue;
            let lum = .55 - u * .38 - k * .25 + (noise(x, y, 2.5, seed) - .5) * .5 + (G2.BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .2;
            if (snow && k < .34 + noise(x, y, 4, seed + 3) * .25) lum = .86 + noise(x, y, 2, 9) * .14;
            else if (snow) lum = Math.min(lum, .6);
            if (k > .88) lum -= .25;
            const i = Math.max(0, Math.min(P.length - 1, Math.floor(lum * P.length))), q = (y * w + x) * 4; d[q] = P[i][0]; d[q + 1] = P[i][1]; d[q + 2] = P[i][2]; d[q + 3] = 255;
          }
        }
      }
      g.putImageData(im, 0, 0);
    });
    return { c: g3Outline(c, [12, 24, 20]), ox: (TS - w) / 2 - 1, oy: TS - h - 1 };
  };
  const PINE_S = ['#0e2e1c', '#123a24', '#174a2c', '#1d5733', '#246a3e', '#2f7d4a', '#3f935a', '#58ab6c'], PINE_W = ['#0e2e1c', '#123a24', '#174a2c', '#1d5733', '#246a3e', '#2f7d4a', '#dbe7f1', '#ffffff'];
  const T = [], Pn = [];
  for (let se = 0; se < 4; se++) {
    T[se] = []; Pn[se] = [];
    SHAPES.forEach((sh, i) => {
      const pal = se === 2 ? AUT[i] : PAL[se];
      const deco = se === 0 ? { n: 14, c: i % 2 ? ['#ffd0e4', '#ffffff', '#ff9cc4'] : ['#ffffff', '#fff2b0'] } : se === 1 && i === 3 ? { n: 12, c: ['#e23a36', '#ff6a4a'] } : se === 2 ? { n: 8, c: ['#fff0a0'] } : null;
      T[se].push(tree(sh, pal, 7 + i * 3 + se, deco));
    });
    if (se === 2) T[se].push(tree(SHAPES[0], PAL[1], 5, null));
    [[36, 60, 3], [42, 76, 4], [30, 50, 3]].forEach(([w, h, n], i) => Pn[se].push(pine(w, h, n, se === 3 ? PINE_W : PINE_S, se === 3, 3 + i)));
  }
  G3.V[O.TREE] = T; G3.V[O.PINE] = Pn;
  // Baumstumpf und Geröll (für gefällte Bäume und zerschlagene Felsen)
  G3.stump = mk(32, 32, g => { ell(g, 16, 27, 10, 3.5, 'rgba(0,0,0,.2)'); g.fillStyle = '#5a3d22'; g.fillRect(10, 17, 12, 10); g.fillStyle = '#3f2a1a'; g.fillRect(19, 17, 3, 10); g.fillRect(8, 25, 3, 2); g.fillRect(21, 25, 4, 2); ell(g, 16, 17, 6, 3, '#c9a26a'); ell(g, 16, 17, 3.5, 1.6, '#a8804c'); g.fillStyle = '#8a6440'; g.fillRect(15, 17, 2, 1); g.fillStyle = '#6fbe62'; g.fillRect(9, 23, 2, 2); });
  G3.rubble = mk(32, 32, g => { ell(g, 16, 27, 11, 3, 'rgba(0,0,0,.18)'); for (const [x, y, r] of [[10, 24, 4], [18, 25, 5], [24, 23, 3], [14, 21, 3]]) { ell(g, x, y, r, r * .7, '#6d7774'); ell(g, x - 1, y - 1, r * .5, r * .35, '#a2aca8'); } });
})();
window.objVar = function (o, x, y) {
  const set = G3.V[o]; if (!set) return null;
  const bb = biome[y * W + x], arr = set[bb === BI.FROST ? 3 : bb === BI.GOLD ? 2 : bb === BI.DUNES ? 1 : G3.season], hv = h2(x, y, 91);
  G3.jx = (h2(x, y, 92) - .5) * 9; G3.jy = (h2(x, y, 93) - .5) * 5;
  return arr[Math.floor(hv * arr.length) % arr.length];
};

// ---------- Boden-Details (werden in die Boden-Blöcke gebacken) ----------
const G3_GRASS = {};
G3_GRASS[G.GRASS] = ['#4c8c38', '#93d468']; G3_GRASS[G.FLOWERS] = ['#4c8c38', '#93d468']; G3_GRASS[G.DGRASS] = ['#2a5a2c', '#5fa252']; G3_GRASS[G.JUNGLE] = ['#1a5c2e', '#66c86e']; G3_GRASS[G.SWAMP] = ['#3a5230', '#7e985c'];
window.g3Decor = function (g, cx0, cy0, cw, chh) {
  const se = G3.season, FLW = ['#ffffff', '#ffd94a', '#ff8fb4', '#9db4ff', '#ff6a5a'], LEAF = ['#e6962e', '#d85c36', '#f4d04a', '#b0521a'];
  for (let y = cy0; y < cy0 + chh; y++) for (let x = cx0; x < cx0 + cw; x++) {
    const i = idx(x, y), gr = GR[i], X = (x - cx0) * TS, Y = (y - cy0) * TS, R = k => h2(x, y, 200 + k), bi = biome[i];
    const gp = G3_GRASS[gr];
    if (gp) {
      const winter = se === 3 && bi <= 1 && gr !== G.SWAMP;
      const n = R(0) < .14 ? 2 : R(0) < .55 ? 1 : 0;
      for (let k = 0; k < n; k++) {
        const px = X + 2 + Math.floor(R(1 + k * 4) * 25), py = Y + 8 + Math.floor(R(2 + k * 4) * 22);
        g.fillStyle = gp[0]; g.fillRect(px, py - 3, 1, 4); g.fillRect(px + 2, py - 2, 1, 3); g.fillRect(px + 4, py - 3, 1, 4);
        g.fillStyle = gp[1]; g.fillRect(px + 1, py - 5, 1, 6); g.fillRect(px + 3, py - 4, 1, 5);
      }
      const fl = winter ? 0 : (gr === G.FLOWERS ? .9 : gr === G.GRASS ? (se === 0 ? .3 : .13) : gr === G.JUNGLE ? .16 : .04);
      if (R(20) < fl) { const px = X + 3 + Math.floor(R(21) * 24), py = Y + 3 + Math.floor(R(22) * 24), c = FLW[Math.floor(R(23) * FLW.length)]; g.fillStyle = '#3f7a30'; g.fillRect(px + 1, py + 2, 1, 3); g.fillStyle = c; g.fillRect(px, py, 3, 1); g.fillRect(px + 1, py - 1, 1, 3); g.fillStyle = '#7a5a1a'; g.fillRect(px + 1, py, 1, 1); }
      if (R(30) < .07) { const px = X + 4 + Math.floor(R(31) * 22), py = Y + 6 + Math.floor(R(32) * 20); g.fillStyle = '#7d8580'; g.fillRect(px, py, 3, 2); g.fillStyle = '#b4bcb6'; g.fillRect(px, py, 2, 1); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(px, py + 2, 3, 1); }
      if ((se === 2 && bi <= 1) || bi === BI.GOLD) { const o = obj[i], near = o === O.TREE || obj[i + 1] === O.TREE || obj[i - 1] === O.TREE || obj[i - W] === O.TREE; const m = near ? 6 : R(40) < .4 ? 2 : 0; for (let k = 0; k < m; k++) { g.fillStyle = LEAF[Math.floor(R(41 + k) * 4)]; g.fillRect(X + Math.floor(R(50 + k) * 29), Y + Math.floor(R(60 + k) * 29), 2, 2); } }
      if (winter) {
        for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) {
          const n = noise(x * 8 + bx, y * 8 + by, 5, 41) + (noise(x * 8 + bx, y * 8 + by, 1.6, 43) - .5) * .35;
          if (n < .4) continue;
          g.fillStyle = n < .46 ? 'rgba(176,198,222,.85)' : n > .7 ? '#ffffff' : '#eaf0f6'; g.fillRect(X + bx * 4, Y + by * 4, 4, 4);
        }
      }
    } else if (gr === G.SAND || gr === G.DSAND) {
      if (R(0) < .5) { const px = X + 2 + Math.floor(R(1) * 18), py = Y + 4 + Math.floor(R(2) * 22); g.fillStyle = gr === G.SAND ? 'rgba(176,150,96,.55)' : 'rgba(190,140,70,.5)'; g.fillRect(px, py, 8, 1); g.fillRect(px + 3, py + 2, 9, 1); g.fillStyle = 'rgba(255,246,214,.5)'; g.fillRect(px + 1, py - 1, 7, 1); }
      if (R(5) < .07) { const px = X + 5 + Math.floor(R(6) * 20), py = Y + 5 + Math.floor(R(7) * 20); g.fillStyle = '#fff4ea'; g.fillRect(px, py, 3, 2); g.fillStyle = '#f0b8a8'; g.fillRect(px + 1, py, 1, 2); }
      if (R(8) < .1) { const px = X + 4 + Math.floor(R(9) * 22), py = Y + 6 + Math.floor(R(10) * 20); g.fillStyle = '#a89878'; g.fillRect(px, py, 2, 2); g.fillStyle = '#d8ccb0'; g.fillRect(px, py, 1, 1); }
      if (gr === G.DSAND && R(11) < .08) { const px = X + 4 + Math.floor(R(12) * 20), py = Y + 12 + Math.floor(R(13) * 16); g.fillStyle = '#a8914e'; g.fillRect(px, py - 4, 1, 5); g.fillRect(px + 2, py - 3, 1, 4); g.fillStyle = '#c9b56a'; g.fillRect(px + 1, py - 5, 1, 6); }
    } else if (gr === G.SNOW) {
      if (R(0) < .5) { const px = X + 3 + Math.floor(R(1) * 20), py = Y + 5 + Math.floor(R(2) * 20); g.fillStyle = 'rgba(168,190,216,.6)'; g.fillRect(px, py + 1, 7, 1); g.fillRect(px + 1, py + 2, 5, 1); g.fillStyle = '#ffffff'; g.fillRect(px + 1, py, 5, 1); }
      for (let k = 0; k < 2; k++) if (R(5 + k) < .5) { g.fillStyle = '#ffffff'; g.fillRect(X + Math.floor(R(8 + k) * 30), Y + Math.floor(R(11 + k) * 30), 1, 1); }
    } else if (gr === G.PATH || gr === G.DIRT) {
      for (let k = 0; k < 2; k++) if (R(k) < .45) { const px = X + 2 + Math.floor(R(3 + k) * 25), py = Y + 3 + Math.floor(R(6 + k) * 25); g.fillStyle = gr === G.PATH ? '#a8855a' : '#6a5c46'; g.fillRect(px, py, 4, 3); g.fillStyle = gr === G.PATH ? '#e0c48e' : '#a89678'; g.fillRect(px, py, 3, 1); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(px + 1, py + 3, 4, 1); }
    } else if (gr === G.CRYS) {
      if (R(0) < .3) { const px = X + 4 + Math.floor(R(1) * 22), py = Y + 8 + Math.floor(R(2) * 18), c = R(3) < .5 ? '#9fe8ff' : '#e0a0ff'; g.fillStyle = c; g.fillRect(px, py - 4, 2, 5); g.fillRect(px + 2, py - 2, 1, 3); g.fillStyle = '#ffffff'; g.fillRect(px, py - 4, 1, 2); }
    } else if (gr === G.ASH) {
      if (R(0) < .2) { const px = X + 4 + Math.floor(R(1) * 22), py = Y + 4 + Math.floor(R(2) * 22); g.fillStyle = '#ff8a3a'; g.fillRect(px, py, 2, 1); g.fillStyle = '#2a2220'; g.fillRect(px - 1, py + 1, 5, 2); }
    } else if (gr === G.WATER) {
      // Uferkante: das Land liegt sichtbar höher als das Wasser
      const up = gAt(x, y - 1);
      if (up !== G.WATER && up !== G.BRIDGE && inB(x, y - 1)) {
        const sand = up === G.SAND || up === G.DSAND, cold = up === G.SNOW || up === G.ICE;
        const c1 = sand ? '#cdb47c' : cold ? '#c4d6e6' : '#8a6c48', c2 = sand ? '#a88e58' : cold ? '#8fa8c0' : '#6b5236', c3 = sand ? '#7c6638' : cold ? '#5e7a94' : '#3e2e1e';
        for (let c = 0; c < 8; c++) { const hh = 5 + Math.floor(h2(x * 8 + c, y, 3) * 3), px = X + c * 4; g.fillStyle = c2; g.fillRect(px, Y, 4, hh); g.fillStyle = c1; g.fillRect(px, Y, 4, 2); g.fillStyle = c3; g.fillRect(px, Y + hh - 2, 4, 2); if (h2(x * 8 + c, y, 4) < .3) g.fillRect(px + 1, Y + 2, 1, hh - 3); g.fillStyle = 'rgba(8,30,52,.4)'; g.fillRect(px, Y + hh, 4, 3); }
        if (!sand && !cold) for (let c = 0; c < 5; c++) { g.fillStyle = c % 2 ? '#5c9a40' : '#86c461'; g.fillRect(X + Math.floor(h2(x, y, 9 + c) * 30), Y, 2, 1 + Math.floor(h2(x, y, 15 + c) * 3)); }
      }
      g.fillStyle = 'rgba(170,225,245,.22)';
      const l = gAt(x - 1, y), r = gAt(x + 1, y), dn = gAt(x, y + 1);
      if (l !== G.WATER && l !== G.BRIDGE) g.fillRect(X, Y, 3, TS); if (r !== G.WATER && r !== G.BRIDGE) g.fillRect(X + TS - 3, Y, 3, TS); if (dn !== G.WATER && dn !== G.BRIDGE) { g.fillRect(X, Y + TS - 4, TS, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X, Y + TS - 1, TS, 1); }
    }
  }
};

// ---------- Wasser und Lava in Bewegung ----------
groundAnim = function (x, y, g, X, Y, s, z, t0) {
  if (g === G.WATER) {
    const up = gAt(x, y - 1), ph = h2(x, y, 7);
    if (up !== G.WATER && up !== G.BRIDGE) {
      const o = (9 + Math.sin(t0 * 1.5 + x * .9) * 1.6) * z;
      ctx.globalAlpha = .5 + .2 * Math.sin(t0 * 2 + x); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y + o, s + 1, 2 * z);
      ctx.globalAlpha = .22; ctx.fillRect(X, Y + o + 4 * z + Math.sin(t0 * 1.1 + x) * z, s + 1, 1.5 * z);
    }
    const k = (t0 * .3 + ph) % 1, a = Math.sin(k * Math.PI);
    ctx.fillStyle = '#d8f2ff'; ctx.globalAlpha = a * .34; ctx.fillRect(X + (3 + ph * 12 + k * 8) * z, Y + (13 + ph * 13) * z, 10 * z, 1.5 * z);
    const k2 = (t0 * .22 + ph * 3.7) % 1; ctx.globalAlpha = Math.sin(k2 * Math.PI) * .2; ctx.fillRect(X + (16 - k2 * 9 + ph * 6) * z, Y + (3 + ph * 7) * z, 7 * z, 1.5 * z);
    if (ph > .9 && !DI.night) { const tw = Math.sin(t0 * 3 + ph * 40); if (tw > .6) { ctx.globalAlpha = (tw - .6) * 2.2; ctx.fillStyle = '#ffffff'; ctx.fillRect(X + 14 * z, Y + 20 * z, 2 * z, 2 * z); ctx.fillRect(X + 12 * z, Y + 20.5 * z, 6 * z, z); ctx.fillRect(X + 14.5 * z, Y + 18 * z, z, 6 * z); } }
    ctx.globalAlpha = 1;
  } else {
    const ph = h2(x, y, 7);
    ctx.fillStyle = '#ffdc78'; ctx.globalAlpha = .15 + .15 * Math.sin(t0 * 2 + ph * 6.28); ctx.fillRect(X, Y, s + 1, s + 1);
    const k = (t0 * .25 + ph) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * .7; ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.arc(X + (6 + ph * 20) * z, Y + (8 + ph * 16) * z, (1 + k * 3) * z, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
};
window.groundAnim = groundAnim;

// ---------- Licht: Sonnenstrahlen, Glühen, Randabdunklung, Schwebeteilchen ----------
function g3Build() {
  G3.rays = mk(256, 128, g => {
    for (let k = 0; k < 7; k++) {
      const x = -40 + k * 46 + hash(k + 3) * 22, w = 10 + hash(k + 9) * 26, gd = g.createLinearGradient(0, 0, 0, 128);
      gd.addColorStop(0, `rgba(255,244,200,${.5 + hash(k) * .3})`); gd.addColorStop(.75, 'rgba(255,244,200,.08)'); gd.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = gd; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 78, 128); g.lineTo(x + 62, 128); g.closePath(); g.fill();
    }
  });
  G3.vig = mk(128, 64, g => { const gd = g.createRadialGradient(64, 32, 18, 64, 32, 76); gd.addColorStop(0, 'rgba(8,12,28,0)'); gd.addColorStop(.6, 'rgba(8,12,28,.06)'); gd.addColorStop(1, 'rgba(8,12,28,.5)'); g.fillStyle = gd; g.fillRect(0, 0, 128, 64); });
  for (let i = 0; i < 26; i++) G3.amb.push({ x: hash(i * 7 + 1), y: hash(i * 13 + 2), s: .5 + hash(i * 3 + 5), p: hash(i + 77) * 6.28 });
}
g3Build();
// Sonnenstrahlen und Randabdunklung liegen als eigene Ebenen über dem Canvas: das kostet keine Zeichenzeit
const G3L = { rays: null, vig: null, a: -1, v: null };
function g3Lay(a, vig) {
  if (!G3L.rays) {
    const st = document.createElement('style'); st.textContent = '#g3vig,#g3rays{position:absolute;pointer-events:none}#g3vig{inset:0;background:radial-gradient(ellipse at center,rgba(8,12,28,0) 30%,rgba(8,12,28,.07) 62%,rgba(8,12,28,.46) 108%)}#g3rays{top:0;bottom:0;left:-25%;right:-25%;background-size:100% 100%;opacity:0;animation:g3drift 70s ease-in-out infinite alternate;will-change:transform,opacity}@keyframes g3drift{from{transform:translateX(-7%)}to{transform:translateX(7%)}}'; document.head.append(st);
    G3L.vig = document.createElement('div'); G3L.vig.id = 'g3vig'; G3L.rays = document.createElement('div'); G3L.rays.id = 'g3rays'; G3L.rays.style.backgroundImage = `url(${G3.rays.toDataURL()})`;
    cv.after(G3L.vig, G3L.rays);
  }
  if (a !== G3L.a) { G3L.a = a; G3L.rays.style.opacity = String(a); G3L.rays.style.display = a > 0 ? '' : 'none'; }
  if (vig !== G3L.v) { G3L.v = vig; G3L.vig.style.display = vig ? '' : 'none'; }
}
function g3Post(now) {
  if ($('game').classList.contains('gfxlow') || !$('title').hidden) { g3Lay(0, false); return; }
  let rayA = 0;
  const world = scene === 'world', t = now / 1000, lvl = typeof PQ !== 'undefined' ? PQ.lvl : 1;
  ctx.save();
  if (world) {
    const se = curBiome === BI.FROST ? -1 : curBiome === BI.GOLD ? 2 : G3.season, grassy = curBiome <= 1 || curBiome === BI.JUNGLE || curBiome === BI.GOLD, n = lvl >= 2 ? 10 : 22;
    if (grassy && !raining()) {
      if (DI.night) {
        // Glühwürmchen
        const gs = glowSprite('200,255,120', .35);
        for (let i = 0; i < n; i++) { const a = G3.amb[i], x = ((a.x * vw * 1.3 + Math.sin(t * .4 * a.s + a.p) * 40 - me.x * 12) % vw + vw) % vw, y = ((a.y * vh * 1.3 + Math.cos(t * .33 * a.s + a.p) * 30 - me.y * 12) % vh + vh) % vh, bl = .35 + .65 * Math.max(0, Math.sin(t * 1.6 * a.s + a.p)); ctx.globalAlpha = bl; ctx.drawImage(gs, x - 9, y - 9, 18, 18); ctx.fillStyle = '#f4ffc8'; ctx.fillRect(x - 1, y - 1, 2, 2); }
      } else if (se === 2 || se === 0) {
        // fallende Blätter / Blüten
        const cols = se === 2 ? ['#e6962e', '#d85c36', '#f4d04a'] : ['#ffd0e4', '#ffffff', '#ff9cc4'];
        for (let i = 0; i < n * .7; i++) { const a = G3.amb[i], yy = (a.y * vh + t * 26 * a.s) % (vh + 20) - 10, xx = ((a.x * vw + Math.sin(t * 1.2 * a.s + a.p) * 22 + t * 9 - me.x * 14) % vw + vw) % vw, w = 2 + Math.abs(Math.sin(t * 3 * a.s + a.p)) * 3; ctx.globalAlpha = .85; ctx.fillStyle = cols[i % 3]; ctx.fillRect(xx, yy, w, 3); }
      } else if (se === 1 && curBiome <= 1) {
        // Schmetterlinge
        for (let i = 0; i < 5; i++) { const a = G3.amb[i], x = ((a.x * vw + Math.sin(t * .5 * a.s + a.p) * 90 - me.x * 20) % vw + vw) % vw, y = ((a.y * vh + Math.sin(t * .8 * a.s + a.p * 2) * 50 - me.y * 20) % vh + vh) % vh, w = 1 + Math.abs(Math.sin(t * 14 + a.p)) * 4; ctx.globalAlpha = .95; ctx.fillStyle = ['#ffd94a', '#ffffff', '#ff9a4a', '#9fd0ff', '#ff8fb4'][i]; ctx.fillRect(x - w, y - 2, w, 4); ctx.fillRect(x + 1, y - 2, w, 4); ctx.fillStyle = '#2a2a30'; ctx.fillRect(x, y - 2, 1, 4); }
      }
    }
    if (se === 3 && curBiome <= 1 && !raining()) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const a = G3.amb[i], yy = (a.y * vh + t * 34 * a.s) % (vh + 10) - 5, xx = ((a.x * vw + Math.sin(t * a.s + a.p) * 16 - me.x * 14) % vw + vw) % vw; ctx.globalAlpha = .8; ctx.fillRect(xx, yy, 2, 2); } }
    // Sonnenstrahlen am Tag
    const day = 1 - Math.min(1, DI.dk / .35);
    if (day > .05 && !raining() && lvl < 3) rayA = Math.round(.19 * day * (DI.dusk > 0 ? 1.25 : 1) * 50) / 50;
  }
  g3Lay(rayA, true);
  // Glühen heller Stellen
  if (lvl <= 0) {
    const b = G3.bloom, bw = Math.max(8, Math.ceil(cv.width / 6)), bh = Math.max(8, Math.ceil(cv.height / 6));
    if (b.width !== bw || b.height !== bh) { b.width = bw; b.height = bh; }
    const bg = b.getContext('2d'); bg.imageSmoothingEnabled = true; bg.globalCompositeOperation = 'copy'; bg.drawImage(cv, 0, 0, bw, bh);
    bg.globalCompositeOperation = 'multiply'; bg.drawImage(b, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .24; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(b, 0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore(); ctx.imageSmoothingEnabled = false;
}
const _drawG3 = draw;
draw = function (now) { const r = _drawG3.apply(this, arguments); try { g3Post(now); } catch (e) {} return r; };
// Jahreszeit-Wechsel im laufenden Spiel bemerken
setInterval(() => { const s = seasonNow(); if (s !== G3.season) { G3.season = s; if (window.groundDirty) groundDirty(); if (typeof addSys === 'function') addSys(`Die Jahreszeit wechselt: ${SEASON_NAMES[s]}.`); } }, 20000);
