'use strict';
// Glimmerholm 1.0.21 – Städte im Stil ihres Landes: eigene Häuser, Pflaster und Stadtschmuck je Gebiet
(function () {
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // ---------- Häuser: Dach, Putz und Balken umfärben, dann Details je Land ----------
  const HP = {};
  HP[BI.FOREST] = { roof: [58, 92, 78], wall: [176, 132, 88], wood: [62, 40, 24], logs: true, moss: '#6fa04c' };
  HP[BI.DESERT] = { roof: [60, 132, 150], wall: [244, 236, 214], wood: [120, 84, 50], awning: ['#e8e2d0', '#3c8496'] };
  HP[BI.FROST] = { roof: [84, 104, 132], wall: [150, 118, 92], wood: [54, 36, 26], snow: true, glow: '#ffcf6a' };
  HP[BI.JUNGLE] = { roof: [196, 160, 84], wall: [168, 150, 96], wood: [84, 58, 30], thatch: true, vines: true, bamboo: true };
  HP[BI.CRYSTAL] = { roof: [128, 92, 176], wall: [226, 214, 238], wood: [78, 60, 104], crystals: true, glow: '#8ff0ff' };
  HP[BI.GOLD] = { roof: [176, 98, 36], wall: [246, 238, 220], wood: [74, 44, 24], leaves: true };
  HP[BI.MOOR] = { roof: [70, 84, 72], wall: [112, 104, 88], wood: [44, 36, 30], moss: '#7e985c', lantern: '#9dffb0', stilts: true };
  HP[BI.VULKAN] = { roof: [56, 52, 58], wall: [92, 84, 84], wood: [36, 30, 30], glow: '#ff9a3a', soot: true, ember: true };
  HP[BI.DUNES] = { roof: [44, 150, 150], wall: [236, 208, 152], wood: [150, 104, 60], awning: ['#f4ecd6', '#d8553a'], stripes: true };
  const base = OBJ[O.HOUSE];
  function house(P) {
    const src = base.c, w = src.width, h = src.height;
    return mk(w, h, g => {
      g.drawImage(src, 0, 0);
      const im = g.getImageData(0, 0, w, h), d = im.data;
      for (let q = 0; q < d.length; q += 4) {
        if (!d[q + 3]) continue; const r = d[q], gg = d[q + 1], b = d[q + 2], y = Math.floor(q / 4 / w), x = (q / 4) % w;
        let to = null, ref = 1;
        if (r > gg * 1.55 && r > b * 1.55 && r > 70) { to = P.roof; ref = r / 168; }
        else if (r > 180 && gg > 160 && b > 110 && b < 215 && r > b + 25 && y > 44) { to = P.wall; ref = r / 231; }
        else if (r > 60 && r < 135 && gg > 35 && gg < 100 && b < 70 && r > gg && gg > b) { to = P.wood; ref = r / 96; }
        if (!to) continue;
        if (to === P.roof && P.stripes && ((x + y) >> 2) % 3 === 0) to = [240, 228, 200];
        if (to === P.roof && P.thatch) ref *= .86 + ((x * 7 + y * 3) % 5) * .06;
        if (to === P.wall && P.logs) ref *= (y % 6 < 1) ? .62 : (y % 6 < 2 ? 1.12 : 1);
        if (to === P.wall && P.bamboo) ref *= (x % 5 < 1) ? .66 : (x % 5 < 2 ? 1.14 : 1);
        if (to === P.wall && P.soot) ref *= 1 - Math.max(0, (60 - y)) * .012;
        d[q] = Math.min(255, to[0] * ref); d[q + 1] = Math.min(255, to[1] * ref); d[q + 2] = Math.min(255, to[2] * ref);
      }
      g.putImageData(im, 0, 0);
      // Fenster zum Leuchten bringen
      if (P.glow) { g.globalAlpha = .55; for (const wx of [17, 67]) { R(g, P.glow, wx + 1, 63, 7, 7); R(g, P.glow, wx + 10, 63, 7, 7); R(g, P.glow, wx + 1, 72, 7, 6); R(g, P.glow, wx + 10, 72, 7, 6); } g.globalAlpha = 1; }
      if (P.snow) {
        // dicke Schneedecke auf dem Dach, Schnee auf Schornstein und Fensterbank, Eiszapfen
        for (let x = 2; x < 96; x++) { const top = 5 + Math.abs(x - 49) * 1.02, th = 7 + Math.round(noise(x, 3, 5, 77) * 5); R(g, '#f4f8ff', x, Math.round(top) - 1, 1, th); R(g, '#c9d8ee', x, Math.round(top) - 1 + th, 1, 2); }
        R(g, '#f4f8ff', 65, 5, 14, 4); R(g, '#f4f8ff', 15, 79, 22, 2); R(g, '#f4f8ff', 65, 79, 22, 2);
        for (let x = 6; x < 92; x += 5) { const l = 2 + Math.floor(hash(x * 3) * 5); R(g, '#dff0ff', x, 55, 1, l); R(g, '#ffffff', x, 55, 1, 1); }
        R(g, '#f4f8ff', 4, 100, 30, 3); R(g, '#f4f8ff', 62, 101, 32, 2);
      }
      if (P.vines) {
        for (const [vx, len] of [[9, 30], [13, 18], [45, 14], [88, 34], [84, 20], [60, 10]]) for (let k = 0; k < len; k += 2) { const sx = vx + Math.round(Math.sin(k * .5 + vx) * 1.5); R(g, k % 6 ? '#2f8a3e' : '#5fc86a', sx, 50 + k, 2, 2); if (k % 8 === 4) R(g, '#ff7ab0', sx + 1, 50 + k, 2, 2); }
        for (let k = 0; k < 16; k++) { const x = 6 + Math.floor(hash(k * 5 + 1) * 84), y = 8 + Math.abs(x - 49) + Math.floor(hash(k * 9) * 10); if (y < 52) { R(g, '#4ea64c', x, y, 4, 2); R(g, '#7fd66a', x + 1, y, 2, 1); } }
        R(g, '#2f8a3e', 4, 52, 90, 2); for (let x = 5; x < 94; x += 4) R(g, '#5fc86a', x, 53 + (x % 8 ? 1 : 2), 2, 2);
      }
      if (P.moss) for (let k = 0; k < 14; k++) { const x = 6 + Math.floor(hash(k * 7 + 3) * 84), y = 10 + Math.abs(x - 49) + Math.floor(hash(k * 11) * 8); if (y < 52) { R(g, P.moss, x, y, 5, 2); R(g, shade(P.moss, .2), x + 1, y, 2, 1); } }
      if (P.crystals) for (const [x, y, s, c] of [[30, 20, 7, '#8ff0ff'], [44, 3, 6, '#e0a8ff'], [58, 14, 5, '#8ff0ff'], [12, 44, 5, '#e0a8ff'], [82, 42, 6, '#8ff0ff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s); g.lineTo(x + s / 2, y - s * .6); g.lineTo(x + s, y + s); g.fill(); R(g, '#ffffff', x + Math.floor(s / 2), y, 1, Math.floor(s * .7)); }
      if (P.leaves) for (let k = 0; k < 26; k++) { const x = 4 + Math.floor(hash(k * 5 + 2) * 88), y = 8 + Math.abs(x - 49) + Math.floor(hash(k * 13) * 12); if (y < 53) R(g, ['#f4d04a', '#e6962e', '#d85c36'][k % 3], x, y, 3, 2); }
      if (P.leaves) for (let k = 0; k < 8; k++) R(g, ['#f4d04a', '#e6962e', '#d85c36'][k % 3], 6 + k * 11 + (k % 2) * 3, 100 + (k % 2), 4, 2);
      if (P.awning) { for (let x = 36; x < 62; x++) { const c = P.awning[(x >> 2) % 2]; R(g, c, x, 68, 1, 5 + ((x >> 1) % 2)); } R(g, 'rgba(0,0,0,.25)', 36, 74, 26, 1); }
      if (P.lantern) { R(g, '#3a3028', 60, 78, 2, 8); R(g, '#2a2420', 58, 84, 6, 7); R(g, P.lantern, 59, 85, 4, 5); R(g, '#ffffff', 60, 86, 2, 2); }
      if (P.stilts) { R(g, '#2c2620', 8, 98, 4, 8); R(g, '#2c2620', 46, 98, 4, 8); R(g, '#2c2620', 86, 98, 4, 8); R(g, 'rgba(60,90,70,.5)', 4, 103, 90, 3); }
      if (P.ember) { R(g, '#ff7a2a', 68, 3, 6, 3); R(g, '#ffd27a', 70, 2, 2, 2); R(g, '#ff7a2a', 40, 102, 18, 1); }
    });
  }
  G3.H = {};
  for (const k of Object.keys(HP)) G3.H[k] = { c: house(HP[k]), ox: base.ox, oy: base.oy };
  const _ov = window.objVar, HB = new Map();
  window.objVar = function (o, x, y) {
    if (o === O.HOUSE) { let bb = HB.get(y * W + x); if (bb === undefined) { const t = TOWNS.find(t => Math.abs(t.x - x) <= 10 && Math.abs(t.y - y) <= 10); bb = t ? t.b : biome[y * W + x]; HB.set(y * W + x, bb); } const v = G3.H[bb]; if (v) { G3.jx = 0; G3.jy = 0; return v; } return null; }
    return _ov ? _ov.apply(this, arguments) : null;
  };

  // ---------- Pflaster je Land ----------
  const PT = {}; // Tönung, Fugenfarbe, Detailfarben
  PT[BI.FOREST] = ['rgba(70,96,60,.22)', '#5a8a40', ['#6fa04c', '#4c7a34']];
  PT[BI.DESERT] = ['rgba(232,196,120,.30)', '#e0c07e', ['#f0d8a0', '#c8a468']];
  PT[BI.FROST] = ['rgba(190,214,244,.34)', '#f4f8ff', ['#ffffff', '#d4e4f8']];
  PT[BI.JUNGLE] = ['rgba(60,120,70,.26)', '#2f8a3e', ['#5fc86a', '#3a9a48']];
  PT[BI.CRYSTAL] = ['rgba(170,130,230,.26)', '#b48af0', ['#8ff0ff', '#e0a8ff']];
  PT[BI.GOLD] = ['rgba(220,150,60,.16)', '#e6962e', ['#f4d04a', '#d85c36']];
  PT[BI.MOOR] = ['rgba(40,60,56,.34)', '#4e6a52', ['#7e985c', '#3a5230']];
  PT[BI.VULKAN] = ['rgba(30,20,24,.44)', '#ff7a2a', ['#3a3034', '#5a4a4a']];
  PT[BI.DUNES] = ['rgba(240,200,120,.34)', '#f0d08a', ['#ffe8b0', '#d8b070']];
  const _gd = window.g3Decor;
  window.g3Decor = function (g, cx0, cy0, cw, chh) {
    if (_gd) _gd.apply(this, arguments);
    for (let y = cy0; y < cy0 + chh; y++) for (let x = cx0; x < cx0 + cw; x++) {
      const i = idx(x, y); if (GR[i] !== G.PLAZA) continue; const P = PT[biome[i]]; if (!P) continue;
      const X = (x - cx0) * TS, Y = (y - cy0) * TS, H = k => h2(x, y, 700 + k), b = biome[i];
      g.fillStyle = P[0]; g.fillRect(X, Y, TS, TS);
      // Fugen: Moos, Schnee, Sand oder Glut
      g.fillStyle = P[1]; g.globalAlpha = b === BI.VULKAN ? .55 : .5;
      for (let k = 0; k < 3; k++) if (H(k) < .55) { const horiz = H(k + 3) < .5, px = X + Math.floor(H(k + 6) * 24), py = Y + Math.floor(H(k + 9) * 3) * 10 + 9; if (horiz) g.fillRect(px, py, 5 + Math.floor(H(k + 12) * 6), 1); else g.fillRect(X + Math.floor(H(k + 6) * 3) * 10 + 9, Y + Math.floor(H(k + 9) * 24), 1, 5 + Math.floor(H(k + 12) * 5)); }
      g.globalAlpha = 1;
      // Flecken: Laub, Schneewehen, Sandzungen, Kristallsplitter, Pfützen
      for (let k = 0; k < 2; k++) if (H(20 + k) < (b === BI.FROST || b === BI.DUNES || b === BI.DESERT ? .5 : .32)) {
        const px = X + 2 + Math.floor(H(22 + k) * 24), py = Y + 2 + Math.floor(H(24 + k) * 24), c = P[2][k];
        if (b === BI.FROST || b === BI.DUNES || b === BI.DESERT) { g.globalAlpha = .7; g.fillStyle = c; g.fillRect(px, py, 7, 3); g.fillRect(px + 1, py - 1, 4, 1); g.fillRect(px + 2, py + 3, 4, 1); g.globalAlpha = 1; }
        else if (b === BI.CRYSTAL) { g.fillStyle = c; g.fillRect(px, py, 2, 3); g.fillStyle = '#ffffff'; g.fillRect(px, py, 1, 1); }
        else if (b === BI.MOOR) { g.globalAlpha = .45; g.fillStyle = '#243a3c'; g.fillRect(px, py, 8, 3); g.fillRect(px + 1, py + 3, 5, 1); g.globalAlpha = .5; g.fillStyle = '#9ac0b8'; g.fillRect(px + 1, py, 3, 1); g.globalAlpha = 1; }
        else if (b === BI.VULKAN) { g.fillStyle = c; g.fillRect(px, py, 5, 2); g.fillStyle = '#ffb04a'; g.globalAlpha = .7; g.fillRect(px + 1, py + 2, 2, 1); g.globalAlpha = 1; }
        else { g.fillStyle = c; g.fillRect(px, py, 3, 2); g.fillRect(px + 1, py - 1, 1, 1); }
      }
    }
  };

  // ---------- Stadtschmuck: Wimpelkette, Banner und zwei Stücke je Land ----------
  const TC = { [BI.FOREST]: '#3f8a5a', [BI.DESERT]: '#3c8496', [BI.FROST]: '#6aa0e0', [BI.JUNGLE]: '#e8b040', [BI.CRYSTAL]: '#b48af0', [BI.GOLD]: '#e6762e', [BI.MOOR]: '#5fae8a', [BI.VULKAN]: '#d8452a', [BI.DUNES]: '#2c9696' };
  const banner = col => mk(16, 44, g => { ell(g, 8, 41, 6, 2, 'rgba(0,0,0,.25)'); R(g, '#4a3524', 7, 4, 2, 38); R(g, '#6e5034', 7, 4, 1, 38); R(g, '#e8c860', 6, 2, 4, 3); for (let y = 0; y < 18; y++) { const w = y < 14 ? 7 : 7 - (y - 13) * 1.6; R(g, y % 6 < 1 ? shade(col, -.25) : col, 9, 7 + y, Math.max(1, Math.round(w)), 1); } R(g, shade(col, .3), 9, 7, 7, 1); R(g, '#fff3c8', 11, 12, 3, 3); });
  const PROP = {};
  PROP[BI.FOREST] = [mk(24, 22, g => { ell(g, 12, 19, 10, 3, 'rgba(0,0,0,.22)'); for (const [x, y] of [[3, 12], [10, 12], [17, 12], [6, 6], [13, 6]]) { R(g, '#6e4a2a', x, y, 6, 6); R(g, '#c9a26a', x + 1, y + 1, 4, 4); R(g, '#a8804c', x + 2, y + 2, 2, 2); } }),
    mk(18, 34, g => { ell(g, 9, 31, 7, 2.5, 'rgba(0,0,0,.25)'); R(g, '#6e4a2a', 4, 10, 10, 21); R(g, '#8a6038', 4, 10, 3, 21); R(g, '#6e4a2a', 3, 4, 12, 9); R(g, '#8a6038', 3, 4, 4, 9); R(g, '#6e4a2a', 2, 2, 4, 4); R(g, '#6e4a2a', 12, 2, 4, 4); R(g, '#2a1a10', 5, 7, 2, 2); R(g, '#2a1a10', 11, 7, 2, 2); R(g, '#3a2414', 7, 10, 4, 2); R(g, '#4a3020', 6, 18, 6, 1); R(g, '#4a3020', 6, 24, 6, 1); })];
  PROP[BI.DESERT] = [mk(18, 26, g => { ell(g, 9, 23, 7, 2.5, 'rgba(0,0,0,.25)'); R(g, '#c8643a', 5, 8, 8, 14); R(g, '#b0522e', 4, 10, 10, 9); R(g, '#e08a58', 5, 10, 2, 9); R(g, '#c8643a', 6, 3, 6, 5); R(g, '#8a3e22', 5, 2, 8, 2); R(g, '#f4ecd6', 4, 13, 10, 1); R(g, '#3c8496', 4, 15, 10, 1); }),
    mk(30, 30, g => { ell(g, 15, 27, 12, 2.5, 'rgba(0,0,0,.22)'); R(g, '#6e5034', 3, 6, 2, 22); R(g, '#6e5034', 25, 6, 2, 22); R(g, '#8a6a44', 2, 7, 26, 2); for (let k = 0; k < 5; k++) { R(g, '#b8c4cc', 6 + k * 4, 9, 2, 7 + (k % 2) * 2); R(g, '#8a98a4', 7 + k * 4, 9, 1, 7 + (k % 2) * 2); R(g, '#6a7884', 5 + k * 4, 15 + (k % 2) * 2, 4, 2); } })];
  PROP[BI.FROST] = [mk(22, 30, g => { ell(g, 11, 27, 9, 3, 'rgba(60,90,140,.25)'); ell(g, 11, 21, 8, 7, '#f4f8ff'); ell(g, 11, 11, 5.5, 5, '#f4f8ff'); ell(g, 13, 23, 4, 4, '#dbe8f8'); R(g, '#1c2230', 9, 9, 1, 2); R(g, '#1c2230', 13, 9, 1, 2); R(g, '#ff8a2a', 11, 11, 4, 1); R(g, '#c8343a', 6, 15, 10, 2); R(g, '#c8343a', 14, 16, 2, 5); R(g, '#3a2a1c', 7, 3, 8, 4); R(g, '#3a2a1c', 5, 6, 12, 1); R(g, '#1c2230', 11, 19, 1, 1); R(g, '#1c2230', 11, 23, 1, 1); }),
    mk(20, 28, g => { ell(g, 10, 25, 8, 2.5, 'rgba(0,0,0,.25)'); R(g, '#3a3640', 9, 14, 2, 11); R(g, '#3a3640', 5, 23, 10, 2); R(g, '#4e4a58', 3, 10, 14, 5); R(g, '#6a6676', 3, 10, 14, 1); R(g, '#ff7a2a', 5, 6, 10, 5); R(g, '#ffc04a', 7, 4, 6, 6); R(g, '#fff0a0', 9, 6, 2, 4); })];
  PROP[BI.JUNGLE] = [mk(18, 38, g => { ell(g, 9, 35, 7, 2.5, 'rgba(0,0,0,.25)'); R(g, '#7a5230', 4, 6, 10, 29); R(g, '#96683c', 4, 6, 3, 29); for (const [y, c] of [[7, '#e8b040'], [16, '#d8453a'], [25, '#3aa0a0']]) { R(g, c, 4, y, 10, 2); R(g, '#1c140c', 6, y + 3, 2, 2); R(g, '#1c140c', 10, y + 3, 2, 2); R(g, '#f4ecd6', 6, y + 6, 6, 1); } R(g, '#e8b040', 1, 3, 4, 5); R(g, '#d8453a', 13, 3, 4, 5); R(g, '#3aa0a0', 7, 1, 4, 6); }),
    mk(24, 24, g => { ell(g, 12, 21, 10, 3, 'rgba(0,0,0,.22)'); R(g, '#8a6038', 5, 14, 14, 7); R(g, '#6e4a2a', 5, 20, 14, 1); for (const [x, y, c] of [[4, 8, '#ff7ab0'], [10, 6, '#ffd94a'], [15, 9, '#ff6a5a'], [8, 11, '#ffffff'], [17, 5, '#ff7ab0']]) { R(g, '#3a9a48', x + 1, y + 2, 1, 6); R(g, c, x, y, 3, 3); R(g, '#fff3c8', x + 1, y + 1, 1, 1); } R(g, '#5fc86a', 3, 13, 18, 2); })];
  PROP[BI.CRYSTAL] = [mk(16, 34, g => { ell(g, 8, 31, 6, 2.5, 'rgba(0,0,0,.25)'); R(g, '#5a4a78', 7, 12, 2, 19); R(g, '#5a4a78', 4, 29, 8, 2); g.fillStyle = '#8ff0ff'; g.beginPath(); g.moveTo(8, 0); g.lineTo(13, 8); g.lineTo(8, 15); g.lineTo(3, 8); g.fill(); g.fillStyle = '#e8feff'; g.beginPath(); g.moveTo(8, 2); g.lineTo(10, 8); g.lineTo(8, 12); g.lineTo(6, 8); g.fill(); }),
    mk(22, 22, g => { ell(g, 11, 19, 9, 3, 'rgba(0,0,0,.22)'); for (const [x, y, s, c] of [[3, 16, 6, '#e0a8ff'], [9, 17, 9, '#8ff0ff'], [15, 16, 5, '#b48af0']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + s / 2, y - s * 1.4); g.lineTo(x + s, y + 2); g.fill(); R(g, '#ffffff', x + Math.floor(s / 2), y - s, 1, s); } })];
  PROP[BI.GOLD] = [mk(26, 20, g => { ell(g, 13, 17, 11, 3, 'rgba(0,0,0,.22)'); for (const [x, y, r] of [[7, 12, 5], [17, 13, 4.5], [12, 8, 4]]) { ell(g, x, y, r, r * .8, '#e6762e'); ell(g, x - 1, y - 1, r * .5, r * .4, '#f4a04a'); R(g, '#4c7a34', x, y - Math.round(r) - 1, 2, 3); } }),
    mk(20, 30, g => { ell(g, 10, 27, 8, 2.5, 'rgba(0,0,0,.25)'); R(g, '#a8804c', 3, 14, 14, 12); R(g, '#c9a26a', 3, 14, 14, 2); R(g, '#8a6438', 3, 19, 14, 1); R(g, '#8a6438', 9, 14, 1, 12); for (let k = 0; k < 8; k++) R(g, ['#f4d04a', '#e6962e', '#d85c36'][k % 3], 3 + (k * 5) % 13, 8 + (k * 3) % 6, 4, 3); })];
  PROP[BI.MOOR] = [mk(16, 38, g => { ell(g, 8, 35, 6, 2.5, 'rgba(0,0,0,.3)'); R(g, '#2c2620', 7, 8, 2, 27); R(g, '#2c2620', 7, 8, 7, 2); R(g, '#3a3028', 11, 10, 1, 4); R(g, '#2a2420', 9, 14, 6, 8); R(g, '#9dffb0', 10, 15, 4, 6); R(g, '#ffffff', 11, 16, 2, 3); }),
    mk(28, 26, g => { ell(g, 14, 23, 11, 2.5, 'rgba(0,0,0,.25)'); R(g, '#3a3028', 3, 4, 2, 20); R(g, '#3a3028', 23, 4, 2, 20); R(g, '#4e4236', 2, 5, 24, 2); g.strokeStyle = 'rgba(190,200,180,.7)'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(5 + k * 4, 7); g.lineTo(3 + k * 4, 20); g.stroke(); g.beginPath(); g.moveTo(5 + k * 4, 7); g.lineTo(9 + k * 4, 20); g.stroke(); } R(g, '#7a8a92', 8, 15, 3, 2); R(g, '#7a8a92', 16, 12, 3, 2); })];
  PROP[BI.VULKAN] = [mk(22, 28, g => { ell(g, 11, 25, 9, 3, 'rgba(0,0,0,.3)'); R(g, '#2c282c', 3, 12, 16, 12); R(g, '#484048', 3, 12, 16, 2); R(g, '#1c181c', 6, 16, 10, 8); R(g, '#ff7a2a', 7, 18, 8, 6); R(g, '#ffc04a', 9, 20, 4, 4); R(g, '#2c282c', 8, 2, 6, 10); R(g, '#484048', 8, 2, 2, 10); R(g, '#ff9a3a', 9, 0, 4, 2); }),
    mk(20, 22, g => { ell(g, 10, 19, 8, 2.5, 'rgba(0,0,0,.3)'); R(g, '#4a4046', 4, 8, 12, 11); R(g, '#62565e', 4, 8, 3, 11); R(g, '#2c262a', 3, 7, 14, 2); R(g, '#ff6a1a', 5, 5, 10, 3); R(g, '#ffc04a', 7, 4, 6, 2); R(g, '#8a7a80', 2, 11, 2, 4); R(g, '#8a7a80', 16, 11, 2, 4); })];
  PROP[BI.DUNES] = [mk(22, 36, g => { ell(g, 11, 33, 8, 2.5, 'rgba(0,0,0,.22)'); R(g, '#c8643a', 6, 24, 10, 8); R(g, '#e08a58', 6, 24, 3, 8); R(g, '#8a3e22', 5, 23, 12, 2); R(g, '#7a5a34', 10, 10, 2, 14); for (const [dx, dy] of [[-8, 2], [-6, -3], [0, -5], [5, -3], [8, 2]]) { g.strokeStyle = '#3a9a48'; g.lineWidth = 2; g.beginPath(); g.moveTo(11, 11); g.quadraticCurveTo(11 + dx * .6, 6 + dy, 11 + dx, 11 + dy + 3); g.stroke(); } }),
    mk(30, 28, g => { ell(g, 15, 25, 12, 2.5, 'rgba(0,0,0,.22)'); R(g, '#7a5a34', 3, 8, 2, 18); R(g, '#7a5a34', 25, 8, 2, 18); for (let x = 1; x < 29; x++) R(g, (x >> 2) % 2 ? '#d8553a' : '#f4ecd6', x, 4 + Math.round(Math.sin(x / 9) * 1.5), 1, 6); R(g, '#2c9696', 6, 18, 18, 6); R(g, '#f4d04a', 7, 19, 16, 1); R(g, '#f4d04a', 7, 22, 16, 1); R(g, '#d8553a', 12, 20, 6, 2); })];
  const GLOWP = { [BI.FROST]: [1, '255,160,70'], [BI.CRYSTAL]: [0, '143,240,255'], [BI.MOOR]: [0, '157,255,176'], [BI.VULKAN]: [0, '255,140,50'] };
  const DECO = [];
  for (const t of TOWNS) {
    const P = PROP[t.b]; if (!P) continue; const bn = banner(TC[t.b] || '#c8343a');
    const free = (x, y) => inB(x, y) && obj[idx(x, y)] === O.NONE && !GBLOCK.has(ground[idx(x, y)]) && !NPCS.some(n => Math.abs(n.x - x - .5) < 1 && Math.abs(n.y - y - .5) < 1.2);
    const add = (dx, dy, sp, glow) => { const x = t.x + dx, y = t.y + dy; if (free(x, y)) DECO.push({ x, y, sp, glow }); };
    add(-3, -3, bn); add(3, -1, bn); add(-1, 3, bn);
    const G = GLOWP[t.b];
    add(-5, 0, P[0], G && G[0] === 0 ? G[1] : null); add(5, 0, P[1], G && G[0] === 1 ? G[1] : null); add(-2, -5, P[1], G && G[0] === 1 ? G[1] : null); add(2, 5, P[0], G && G[0] === 0 ? G[1] : null); add(1, -5, P[0], G && G[0] === 0 ? G[1] : null);
  }
  const _ee = window.extraEnts;
  window.extraEnts = function (list, x0, y0, x1, y1, world) {
    if (_ee) _ee.apply(this, arguments); if (!world) return;
    for (const d of DECO) if (d.x >= x0 - 1 && d.x <= x1 + 1 && d.y >= y0 - 1 && d.y <= y1 + 2) list.push({ y: d.y + .95, k: 'x', draw(sc, cam, z, now) {
      const X = (d.x + .5) * sc - cam.cx, Y = (d.y + 1) * sc - cam.cy, w = d.sp.width, h = d.sp.height;
      if (d.glow) { ctx.save(); ctx.globalAlpha = (DI.night ? .7 : .35) + .1 * Math.sin(now / 300 + d.x); ctx.drawImage(glowSprite(d.glow, .35), X - 30 * z, Y - h * z - 14 * z, 60 * z, 60 * z); ctx.restore(); }
      ctx.drawImage(d.sp, Math.round(X - w / 2 * z), Math.round(Y - (h - 3) * z), w * z, h * z); return null; } });
  };
})();
