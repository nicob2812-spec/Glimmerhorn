'use strict';
// ================= Bilder für die neuen Länder: Objekte, Gegner, Bosse =================
// Läuft nach content2.js. world2Objects() wird von gfx2.js aufgerufen, bevor dort die Umrisse gebacken werden.

function world2Objects() {
  const rockP = pal => mk(32, 32, g => { ell(g, 16, 27, 13, 4, 'rgba(0,0,0,.22)'); g.drawImage(g2Blobs(32, 32, [[15, 19, 11, 9], [10, 17, 6, 6, .08], [21, 22, 7, 5], [26, 25, 4, 3]], pal, { facet: 2, clump: 3, seed: 3 }), 0, 0); });
  // Schneetanne: die Tanne von gfx2, oben weiß gepudert
  OBJ[O.SPINE] = { ox: OBJ[O.PINE].ox, oy: OBJ[O.PINE].oy, c: mk(36, 58, g => {
    g.drawImage(OBJ[O.PINE].c, 0, 0);
    const im = g.getImageData(0, 0, 36, 58), d = im.data;
    for (let y = 0; y < 44; y++) for (let x = 0; x < 36; x++) {
      const k = (y * 36 + x) * 4; if (d[k + 3] < 200) continue;
      const lum = d[k + 1], up = y > 0 ? d[((y - 1) * 36 + x) * 4 + 3] < 200 : true;
      if (lum > 104 || up || (lum > 88 && h2(x, y, 5) > .5)) { const w = up ? 255 : 226 + h2(x, y, 7) * 24; d[k] = w - 14; d[k + 1] = w - 4; d[k + 2] = 255; }
      else { d[k] = d[k] * .8 + 20; d[k + 1] = d[k + 1] * .85 + 14; d[k + 2] = d[k + 2] * .9 + 40; }
    }
    g.putImageData(im, 0, 0);
  }) };
  OBJ[O.ICEROCK] = { ox: 0, oy: 0, c: rockP(['#5a8ab0', '#70a2c6', '#88b8d8', '#a4cee8', '#c4e2f4', '#eaf8ff']) };
  OBJ[O.OBSID] = { ox: 0, oy: 0, c: rockP(['#16101f', '#20182c', '#2c2140', '#3a2c54', '#4c3c6c', '#8a70c0']) };
  // Urwaldriese
  OBJ[O.JTREE] = { ox: -8, oy: -36, c: mk(48, 68, g => {
    ell(g, 24, 65, 16, 4, 'rgba(0,0,0,.24)');
    g2Trunk(g, 20, 36, 9, 29, '#3a2a1c', '#5a4028', '#7a5a38');
    g.fillStyle = '#3a2a1c'; g.fillRect(15, 62, 5, 3); g.fillRect(29, 62, 5, 3); g.fillRect(17, 58, 3, 4); g.fillRect(29, 59, 3, 3);
    g.drawImage(g2Blobs(48, 50, [[12, 32, 10], [36, 32, 10], [24, 22, 18, 16, .05], [10, 24, 8], [38, 24, 8], [17, 12, 9, 7, .1], [31, 11, 8, 6, .1], [24, 34, 12, 8]], ['#062414', '#0a3a1e', '#0f4f28', '#166634', '#1f7e40', '#2c9a4e', '#48b85e', '#7ad87a'], { clump: 3, seed: 21 }), 0, 0);
    for (const [x, len] of [[9, 12], [15, 9], [33, 11], [40, 8], [27, 7]]) { for (let k = 0; k < len; k++) { g.fillStyle = k % 3 ? '#1f7e40' : '#48b85e'; g.fillRect(x + Math.round(Math.sin(k * .7 + x) * .8), 38 + k, 1, 1); } }
    for (const [x, y, c] of [[14, 18, '#ff5a7a'], [34, 26, '#ffb02a'], [26, 8, '#ff5a7a'], [8, 30, '#d070ff']]) { g.fillStyle = c; g.fillRect(x, y, 2, 2); g.fillStyle = '#fff2b0'; g.fillRect(x, y, 1, 1); }
  }) };
  OBJ[O.JFLOWER] = { ox: 0, oy: -4, c: mk(32, 36, g => {
    g.strokeStyle = '#1f7e40'; g.lineWidth = 2; g.lineCap = 'round'; for (const [ex, ey] of [[5, 22], [27, 22], [10, 28], [22, 28]]) { g.beginPath(); g.moveTo(16, 33); g.quadraticCurveTo(ex, ey + 6, ex, ey); g.stroke(); }
    g.fillStyle = '#1f7e40'; g.fillRect(15, 16, 2, 17);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; circ(g, 16 + Math.cos(a) * 5, 13 + Math.sin(a) * 4.4, 3.4, k % 2 ? '#e8304a' : '#ff5a7a'); }
    circ(g, 16, 13, 3, '#ffd23a'); circ(g, 15, 12, 1, '#fff2b0');
  }) };
  // Kristalle
  OBJ[O.CRYSTAL] = { ox: 0, oy: -16, c: mk(32, 48, g => {
    ell(g, 16, 44, 12, 3.5, 'rgba(0,0,0,.25)');
    const shard = (x, top, w, bot, a, b, c) => { tri(g, x, top, x - w, bot - 6, x, bot, a); tri(g, x, top, x + w, bot - 6, x, bot, b); g.fillStyle = a; g.fillRect(x - w, bot - 6, w, 6); g.fillStyle = b; g.fillRect(x, bot - 6, w, 6); g.fillStyle = c; g.fillRect(x - 1, top + 4, 1, bot - top - 10); };
    shard(8, 20, 4, 44, '#7a5ad0', '#4a3490', '#d8c8ff'); shard(24, 16, 5, 44, '#5ab8e8', '#2f7ab0', '#e8fcff'); shard(16, 3, 6, 45, '#b08af8', '#6a48c0', '#ffffff');
    g.fillStyle = '#ffffff'; g.fillRect(14, 10, 1, 3); g.fillRect(22, 22, 1, 2);
  }) };
  OBJ[O.CSHARD] = { ox: 0, oy: 0, c: mk(32, 32, g => {
    for (const [x, y, h, c, c2] of [[9, 26, 9, '#b08af8', '#6a48c0'], [18, 28, 12, '#7fe0ff', '#2f8ab0'], [25, 25, 7, '#d8c8ff', '#7a5ad0']]) { tri(g, x, y - h, x - 3, y, x, y, c); tri(g, x, y - h, x + 3, y, x, y, c2); }
    g.fillStyle = '#ffffff'; g.fillRect(17, 19, 1, 2);
  }) };
  // Götzenbild
  OBJ[O.IDOL] = { ox: 0, oy: -20, c: mk(32, 52, g => {
    ell(g, 16, 48, 12, 3.5, 'rgba(0,0,0,.25)');
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    r(7, 40, 18, 8, '#6a6658'); r(9, 8, 14, 33, '#8a8672'); r(9, 8, 3, 33, '#a8a48c'); r(20, 8, 3, 33, '#5e5a4c'); r(7, 4, 18, 6, '#7a7664'); r(11, 1, 10, 4, '#8a8672');
    r(11, 14, 4, 4, '#1c1c18'); r(17, 14, 4, 4, '#1c1c18'); r(12, 15, 2, 2, '#58f0a0'); r(18, 15, 2, 2, '#58f0a0'); r(14, 20, 4, 5, '#5e5a4c'); r(11, 28, 10, 3, '#1c1c18'); for (let k = 0; k < 4; k++) r(12 + k * 2.4, 28, 1, 2, '#e8e2cf');
    r(9, 34, 14, 1, '#5e5a4c'); r(8, 9, 5, 2, '#2c9a4e'); r(19, 30, 5, 2, '#2c9a4e'); r(7, 42, 6, 2, '#1f7e40'); r(22, 12, 2, 6, '#2c9a4e');
  }) };
  OBJ[O.SNOWPILE] = { ox: 0, oy: 0, c: mk(32, 32, g => { ell(g, 16, 26, 12, 5, '#c4d2e0'); ell(g, 15, 24, 10, 5, '#f2f6fa'); ell(g, 12, 22, 5, 2.5, '#ffffff'); g.fillStyle = '#9ab0c4'; g.fillRect(20, 27, 4, 1); }) };
  // Wegstein: Schnellreisepunkt
  OBJ[O.WAYSTONE] = { ox: 0, oy: -18, c: mk(32, 50, g => {
    ell(g, 16, 46, 11, 3.5, 'rgba(0,0,0,.25)');
    g.fillStyle = '#5a6068'; g.beginPath(); g.moveTo(8, 46); g.lineTo(10, 10); g.lineTo(16, 3); g.lineTo(22, 10); g.lineTo(24, 46); g.closePath(); g.fill();
    g.fillStyle = '#7a828c'; g.beginPath(); g.moveTo(10, 46); g.lineTo(11, 11); g.lineTo(16, 5); g.lineTo(16, 46); g.closePath(); g.fill();
    g.fillStyle = '#58f0d0'; g.fillRect(15, 14, 2, 14); g.fillRect(12, 18, 8, 2); g.fillRect(13, 30, 6, 2); g.fillRect(15, 34, 2, 5); g.fillStyle = '#d0fff4'; g.fillRect(15, 18, 2, 2);
    g.fillStyle = '#3e444a'; g.fillRect(6, 44, 20, 3);
  }) };
  // ---------- Sammelstellen ----------
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const oreRock = (flecks, pal) => mk(32, 32, g => {
    ell(g, 16, 27, 12, 4, 'rgba(0,0,0,.22)');
    g.drawImage(g2Blobs(32, 32, [[16, 19, 11, 8], [10, 20, 6, 6, .08], [22, 16, 7, 6]], pal || ['#3c3a38', '#4e4c48', '#62605a', '#78766e', '#928f84', '#b4b0a2'], { facet: 2, clump: 3, seed: 9 }), 0, 0);
    for (const [x, y, c, c2] of flecks) { r(g, x, y, 3, 2, c); r(g, x + 1, y - 1, 2, 1, c); r(g, x, y, 1, 1, c2); }
  });
  OBJ[O.N_ORE] = { ox: 0, oy: 0, c: oreRock([[9, 17, '#d8884a', '#ffd0a0'], [17, 13, '#c8ced6', '#ffffff'], [20, 21, '#d8884a', '#ffd0a0'], [13, 22, '#c8ced6', '#ffffff'], [23, 16, '#d8884a', '#ffd0a0']]) };
  OBJ[O.N_GOLD] = { ox: 0, oy: 0, c: oreRock([[8, 18, '#f2c84a', '#fff6c0'], [14, 14, '#f2c84a', '#fff6c0'], [19, 20, '#f2c84a', '#fff6c0'], [22, 15, '#f2c84a', '#fff6c0'], [12, 23, '#e0a82a', '#fff6c0'], [17, 17, '#f2c84a', '#ffffff']], ['#2c2620', '#3e362c', '#52483a', '#685c4a', '#82745c', '#a8987a']) };
  OBJ[O.N_LOG] = { ox: 0, oy: 0, c: mk(32, 32, g => {
    ell(g, 16, 27, 14, 3.5, 'rgba(0,0,0,.22)');
    r(g, 4, 17, 22, 9, '#6b4a2b'); r(g, 4, 17, 22, 2, '#8a6238'); r(g, 4, 24, 22, 2, '#4a321c'); for (let x = 7; x < 24; x += 5) r(g, x, 20, 3, 1, '#4a321c');
    ell(g, 26, 21.5, 3, 4.5, '#c9a468'); ell(g, 26, 21.5, 1.6, 2.8, '#a88248'); r(g, 26, 21, 1, 1, '#6b4a2b');
    r(g, 9, 13, 2, 5, '#6b4a2b'); r(g, 8, 12, 4, 2, '#4f9a3a'); r(g, 16, 15, 5, 2, '#5cb04a'); r(g, 17, 14, 2, 1, '#8ad86a'); r(g, 5, 16, 3, 1, '#5cb04a');
  }) };
  OBJ[O.N_HERB] = { ox: 0, oy: 0, c: mk(32, 32, g => {
    ell(g, 16, 27, 9, 3, 'rgba(0,0,0,.2)');
    g.strokeStyle = '#2f7a34'; g.lineWidth = 2; g.lineCap = 'round'; for (const [ex, ey] of [[8, 14], [16, 9], [24, 14], [12, 11], [20, 11]]) { g.beginPath(); g.moveTo(16, 27); g.quadraticCurveTo((ex + 16) / 2, ey + 9, ex, ey); g.stroke(); }
    for (const [x, y] of [[6, 14], [22, 14], [10, 19], [19, 20], [14, 15]]) { r(g, x, y, 4, 2, '#58b84a'); r(g, x + 1, y - 1, 2, 1, '#8ad86a'); }
    for (const [x, y] of [[7, 11], [15, 6], [23, 11], [11, 8], [19, 8]]) { r(g, x, y, 3, 3, '#ffffff'); r(g, x + 1, y + 1, 1, 1, '#ffd23a'); }
  }) };
  OBJ[O.N_BERRY] = { ox: 0, oy: 0, c: mk(32, 32, g => {
    ell(g, 16, 27, 12, 3.5, 'rgba(0,0,0,.22)');
    g.drawImage(g2Blobs(32, 32, [[16, 18, 11, 8], [9, 20, 6, 5], [23, 19, 6, 6], [16, 12, 7, 5]], ['#123a18', '#1a5222', '#246a2c', '#308438', '#429e48', '#62bc5e'], { clump: 3, seed: 14 }), 0, 0);
    for (const [x, y] of [[9, 17], [14, 13], [20, 16], [24, 20], [12, 22], [18, 21], [16, 9]]) { r(g, x, y, 3, 3, '#e8304a'); r(g, x, y, 1, 1, '#ffb0c0'); r(g, x + 2, y + 2, 1, 1, '#9a1228'); }
  }) };
  OBJ[O.N_SHROOM] = { ox: 0, oy: 0, c: mk(32, 32, g => {
    ell(g, 16, 27, 10, 3, 'rgba(0,0,0,.2)');
    for (const [x, y, w, h] of [[9, 16, 8, 10], [19, 19, 6, 7], [15, 11, 7, 9]]) { r(g, x + w / 2 - 1, y + 3, 3, h - 3, '#e8e0f4'); ell(g, x + w / 2, y + 3, w / 2 + 1, 3.6, '#a868e8'); ell(g, x + w / 2, y + 2, w / 2 - .5, 2.2, '#d0a0ff'); r(g, x + 1, y + 2, 1, 1, '#ffffff'); r(g, x + w - 2, y + 3, 1, 1, '#f0e0ff'); }
  }) };
  OBJ[O.N_PRISM] = { ox: 0, oy: -6, c: mk(32, 38, g => {
    ell(g, 16, 33, 12, 3.5, 'rgba(0,0,0,.25)');
    g.drawImage(g2Blobs(32, 38, [[16, 27, 12, 6], [9, 28, 5, 4], [24, 28, 5, 4]], ['#1c1626', '#2a2038', '#3a2c4e', '#4c3c66', '#62508a', '#8a70c0'], { facet: 2, clump: 3, seed: 4 }), 0, 0);
    const sh = (x, top, w, bot, a, b) => { tri(g, x, top, x - w, bot, x, bot, a); tri(g, x, top, x + w, bot, x, bot, b); r(g, x - 1, top + 3, 1, bot - top - 4, '#ffffff'); };
    sh(10, 13, 3, 27, '#ff9ae0', '#c050a8'); sh(22, 11, 3, 27, '#8af0ff', '#38a8c8'); sh(16, 4, 4, 28, '#fff0a8', '#e8b040'); r(g, 13, 8, 1, 1, '#ffffff'); r(g, 25, 14, 1, 1, '#ffffff');
  }) };
  OBJ[O.N_ICE] = { ox: 0, oy: -4, c: mk(32, 36, g => {
    ell(g, 16, 31, 12, 3.5, 'rgba(0,0,0,.2)');
    g.fillStyle = '#7ec8ee'; g.beginPath(); g.moveTo(6, 30); g.lineTo(8, 12); g.lineTo(14, 5); g.lineTo(22, 8); g.lineTo(26, 18); g.lineTo(25, 30); g.closePath(); g.fill();
    g.fillStyle = '#b8e6fa'; g.beginPath(); g.moveTo(8, 30); g.lineTo(9, 13); g.lineTo(14, 7); g.lineTo(16, 30); g.closePath(); g.fill();
    g.fillStyle = '#4a9ad0'; g.beginPath(); g.moveTo(20, 30); g.lineTo(21, 9); g.lineTo(26, 18); g.lineTo(25, 30); g.closePath(); g.fill();
    r(g, 12, 14, 5, 7, '#2f6ab8'); r(g, 13, 15, 3, 5, '#6ad0ff'); r(g, 14, 16, 1, 2, '#ffffff'); r(g, 10, 10, 1, 4, '#ffffff'); r(g, 11, 9, 2, 1, '#ffffff');
  }) };
  // ---------- Eigenes Lager ----------
  OBJ[O.C_CHEST] = { ox: 0, oy: -4, c: mk(32, 36, g => {
    ell(g, 16, 32, 13, 3.5, 'rgba(0,0,0,.25)');
    r(g, 4, 14, 24, 17, '#7a4f26'); r(g, 4, 14, 24, 6, '#96652f'); r(g, 4, 12, 24, 3, '#b07c3c'); r(g, 4, 20, 24, 1, '#4a2e14'); r(g, 4, 29, 24, 2, '#4a2e14');
    for (const x of [4, 15, 26]) { r(g, x, 12, 2, 19, '#8e98a3'); r(g, x, 12, 1, 19, '#c3ccd6'); }
    r(g, 14, 19, 4, 5, '#e2b54a'); r(g, 15, 21, 2, 2, '#3a2408'); r(g, 9, 6, 6, 7, '#a06f3e'); r(g, 9, 6, 6, 1, '#d0a269'); r(g, 19, 8, 7, 5, '#8e98a3'); r(g, 19, 8, 7, 1, '#c3ccd6');
  }) };
  OBJ[O.C_BENCH] = { ox: 0, oy: -6, c: mk(32, 38, g => {
    ell(g, 16, 34, 14, 3.5, 'rgba(0,0,0,.25)');
    r(g, 2, 17, 28, 5, '#96652f'); r(g, 2, 17, 28, 1, '#c79a62'); r(g, 2, 21, 28, 1, '#4a2e14'); r(g, 4, 22, 3, 11, '#6b4a2b'); r(g, 25, 22, 3, 11, '#6b4a2b'); r(g, 7, 27, 18, 2, '#6b4a2b');
    r(g, 5, 11, 9, 6, '#555e69'); r(g, 3, 11, 13, 2, '#8e98a3'); r(g, 7, 9, 5, 2, '#8e98a3'); r(g, 3, 11, 13, 1, '#c3ccd6');
    r(g, 19, 6, 2, 11, '#6b4a2b'); r(g, 16, 5, 8, 4, '#8e98a3'); r(g, 16, 5, 8, 1, '#c3ccd6'); r(g, 25, 13, 4, 4, '#d8884a'); r(g, 25, 13, 2, 1, '#ffd0a0');
  }) };
  OBJ[O.C_FLAG] = { ox: 0, oy: -22, c: mk(32, 54, g => {
    ell(g, 16, 50, 8, 3, 'rgba(0,0,0,.25)');
    r(g, 15, 4, 2, 46, '#6b4a2b'); r(g, 15, 4, 1, 46, '#96652f'); r(g, 14, 2, 4, 3, '#e2b54a'); r(g, 12, 48, 8, 3, '#5a6068');
    r(g, 17, 7, 12, 12, '#c0392b'); r(g, 17, 7, 12, 2, '#e05a48'); r(g, 27, 15, 2, 4, 'rgba(0,0,0,0)'); tri(g, 17, 19, 29, 19, 23, 24, '#c0392b'); r(g, 21, 10, 4, 6, '#ffd23a'); r(g, 20, 12, 6, 2, '#ffd23a'); r(g, 22, 12, 2, 2, '#fff6c0');
    r(g, 13, 30, 6, 8, '#5a6068'); r(g, 15, 32, 2, 4, '#58f0d0');
  }) };
  OBJ[O.C_TROPHY] = { ox: 0, oy: -10, c: mk(32, 42, g => {
    ell(g, 16, 38, 12, 3.5, 'rgba(0,0,0,.25)');
    r(g, 6, 30, 20, 7, '#6b4a2b'); r(g, 6, 30, 20, 2, '#96652f'); r(g, 14, 22, 4, 8, '#6b4a2b');
    r(g, 8, 6, 16, 16, '#e8e2cf'); r(g, 8, 6, 16, 2, '#ffffff'); r(g, 10, 22, 12, 3, '#c8c2af'); r(g, 11, 11, 4, 5, '#1c1c18'); r(g, 17, 11, 4, 5, '#1c1c18'); r(g, 15, 17, 2, 3, '#1c1c18'); for (let k = 0; k < 5; k++) r(g, 10 + k * 2.6, 22, 1, 3, '#1c1c18');
    r(g, 4, 2, 3, 8, '#d8d0b8'); r(g, 2, 1, 3, 3, '#d8d0b8'); r(g, 25, 2, 3, 8, '#d8d0b8'); r(g, 27, 1, 3, 3, '#d8d0b8'); r(g, 12, 12, 2, 2, '#ff5a3a'); r(g, 18, 12, 2, 2, '#ff5a3a');
  }) };
}

// ---------- Gegner als kleine Pixelbilder ----------
// Jedes Bild schaut nach rechts, Füße unten in der Mitte. R = [x, y, b, h, Farbe].
const L2S = (() => {
  const make = (w, h, rects, opt = {}) => {
    const c = mk(w + 2, h + 2, g => { for (const [x, y, rw, rh, col] of rects) { g.fillStyle = col; g.fillRect(x + 1, y + 1, rw, rh); } });
    // dunkler Umriss
    const g = c.getContext('2d'), im = g.getImageData(0, 0, w + 2, h + 2), d = im.data, src = new Uint8ClampedArray(d), A = (x, y) => (x < 0 || y < 0 || x >= w + 2 || y >= h + 2) ? 0 : src[(y * (w + 2) + x) * 4 + 3];
    for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) { const k = (y * (w + 2) + x) * 4; if (src[k + 3]) continue; if (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1)) { d[k] = opt.oc ? opt.oc[0] : 18; d[k + 1] = opt.oc ? opt.oc[1] : 14; d[k + 2] = opt.oc ? opt.oc[2] : 24; d[k + 3] = 235; } }
    g.putImageData(im, 0, 0);
    return Object.assign({ c, w: w + 2, h: h + 2, k: 2 }, opt);
  };
  const S = [];
  // 0 Dschungelpanther
  { const B = '#22222e', D = '#14141c', L = '#3a3a50', E = '#48d878';
    S.push(make(24, 14, [[0, 2, 2, 4, B], [1, 5, 4, 2, B], [4, 4, 14, 7, B], [4, 4, 14, 1, L], [5, 10, 12, 1, D], [16, 2, 7, 7, B], [16, 1, 2, 2, B], [21, 1, 2, 2, B], [17, 2, 1, 1, '#c86a8a'], [19, 4, 1, 2, '#ffe14a'], [22, 4, 1, 2, '#ffe14a'], [21, 7, 2, 1, '#e8e2cf'], [5, 11, 2, 3, B], [8, 11, 2, 3, D], [13, 11, 2, 3, B], [16, 11, 2, 3, D], [7, 6, 2, 1, E], [11, 7, 2, 1, E], [14, 5, 1, 1, E], [9, 5, 1, 1, L]])); }
  // 1 Giftspucker
  { const P = '#a03a8a', PD = '#6a2260', PL = '#d868c0', G1 = '#2f8a3e', G2c = '#1f6a2e';
    S.push(make(16, 19, [[7, 9, 2, 10, G1], [8, 9, 1, 10, G2c], [1, 14, 6, 2, G1], [0, 13, 3, 1, G2c], [9, 13, 6, 2, G1], [13, 12, 3, 1, G2c], [3, 16, 4, 2, G2c], [9, 16, 4, 2, G2c], [3, 1, 10, 9, P], [2, 3, 12, 5, P], [3, 1, 10, 1, PL], [4, 2, 2, 2, PL], [10, 3, 2, 1, PL], [9, 5, 5, 3, '#2a0a22'], [9, 5, 1, 1, '#f4f0d8'], [11, 5, 1, 1, '#f4f0d8'], [13, 5, 1, 1, '#f4f0d8'], [10, 7, 1, 1, '#f4f0d8'], [12, 7, 1, 1, '#f4f0d8'], [5, 3, 2, 2, '#ffe14a'], [6, 4, 1, 1, '#1a0a14'], [3, 8, 10, 1, PD], [14, 8, 1, 3, '#8af060'], [14, 11, 1, 1, '#c8ffa0']])); }
  // 2 Götzenwächter
  { const A = '#8a8672', D = '#5e5a4c', L = '#aaa690', M = '#2c9a4e', E = '#58f0a0';
    S.push(make(18, 23, [[4, 0, 10, 8, A], [4, 0, 10, 1, L], [4, 0, 2, 8, L], [12, 0, 2, 8, D], [6, 2, 2, 3, '#1c1c18'], [10, 2, 2, 3, '#1c1c18'], [6, 3, 2, 1, E], [10, 3, 2, 1, E], [7, 6, 4, 1, '#1c1c18'], [2, 8, 14, 9, A], [2, 8, 14, 1, L], [13, 8, 3, 9, D], [6, 10, 6, 5, D], [7, 11, 4, 3, E], [0, 8, 3, 10, A], [0, 16, 3, 3, D], [15, 8, 3, 10, D], [15, 16, 3, 3, '#4a463a'], [3, 17, 5, 6, A], [10, 17, 5, 6, D], [3, 22, 5, 1, '#4a463a'], [10, 22, 5, 1, '#4a463a'], [2, 9, 4, 1, M], [12, 1, 3, 1, M], [4, 18, 2, 2, M], [0, 12, 2, 1, M]])); }
  // 3 Kristallkrabbler
  { const B = '#3a2c54', D = '#241a38', C = '#7fe0ff', V = '#b08af8', W2 = '#ffffff';
    S.push(make(22, 13, [[4, 6, 14, 5, B], [4, 6, 14, 1, '#56437a'], [5, 10, 12, 1, D], [17, 5, 4, 5, B], [19, 6, 1, 1, '#ff5ac8'], [20, 8, 2, 1, D], [1, 9, 3, 1, D], [0, 10, 2, 3, D], [5, 11, 1, 2, D], [8, 11, 1, 2, D], [12, 11, 1, 2, D], [15, 11, 1, 2, D], [18, 10, 3, 1, D], [20, 11, 1, 2, D], [6, 2, 2, 4, V], [6, 1, 1, 1, W2], [9, 0, 3, 6, C], [10, 0, 1, 2, W2], [9, 3, 1, 3, '#2f8ab0'], [13, 2, 2, 4, V], [14, 3, 1, 3, '#6a48c0'], [16, 4, 1, 2, C]], { oc: [20, 12, 40] })); }
  // 4 Splittergeist
  { const C = '#7fe0ff', V = '#b08af8', D = '#6a48c0', W2 = '#ffffff';
    S.push(make(14, 20, [[6, 0, 2, 3, V], [5, 3, 4, 5, V], [5, 3, 1, 5, W2], [8, 3, 1, 5, D], [4, 8, 6, 5, C], [4, 8, 1, 5, W2], [9, 8, 1, 5, '#2f8ab0'], [6, 9, 2, 2, W2], [5, 13, 4, 4, V], [8, 13, 1, 4, D], [6, 17, 2, 3, D], [0, 6, 2, 4, C], [1, 10, 1, 2, C], [12, 5, 2, 4, V], [12, 9, 1, 2, V], [2, 14, 1, 3, V], [11, 13, 1, 3, C]], { fly: 10, glow: '176,138,248', oc: [40, 24, 80] })); }
  // 5 Prismagolem
  { const A = '#7a5ad0', D = '#4a3490', L = '#b08af8', C = '#7fe0ff', W2 = '#ffffff';
    S.push(make(20, 24, [[6, 0, 8, 7, A], [6, 0, 3, 7, L], [12, 0, 2, 7, D], [8, 3, 2, 1, C], [11, 3, 2, 1, C], [3, 7, 14, 9, A], [3, 7, 4, 9, L], [14, 7, 3, 9, D], [8, 9, 4, 5, C], [9, 10, 2, 2, W2], [0, 6, 4, 4, L], [0, 10, 3, 8, A], [0, 17, 3, 2, C], [16, 6, 4, 4, A], [17, 10, 3, 8, D], [17, 17, 3, 2, C], [4, 16, 5, 8, A], [4, 16, 2, 8, L], [11, 16, 5, 8, D], [4, 23, 5, 1, '#2c1e5a'], [11, 23, 5, 1, '#2c1e5a'], [7, 1, 1, 2, W2], [4, 8, 1, 3, W2]], { oc: [30, 18, 60] })); }
  // 6 Schneewolf
  { const B = '#e8f0f8', D = '#a8bcd0', L = '#ffffff', N = '#5a7088';
    S.push(make(24, 14, [[0, 3, 3, 3, B], [1, 5, 4, 2, D], [4, 4, 14, 7, B], [4, 4, 14, 1, L], [5, 10, 12, 1, D], [16, 1, 7, 7, B], [16, 0, 2, 2, B], [20, 0, 2, 2, B], [21, 5, 3, 3, B], [23, 5, 1, 1, '#22222e'], [19, 3, 1, 2, '#58c8ff'], [21, 8, 2, 1, N], [5, 11, 2, 3, B], [8, 11, 2, 3, D], [13, 11, 2, 3, B], [16, 11, 2, 3, D], [7, 6, 3, 1, D], [12, 7, 3, 1, D], [15, 8, 3, 2, L]], { oc: [50, 70, 100] })); }
  // 7 Eishexe
  { const Rb = '#9fc8e8', RD = '#5a8ab8', H = '#e8f8ff', F = '#cfe0f0';
    S.push(make(16, 21, [[4, 0, 3, 2, Rb], [3, 2, 6, 3, Rb], [2, 5, 8, 2, RD], [4, 5, 5, 4, F], [5, 6, 1, 1, '#2a6aa0'], [8, 6, 1, 1, '#2a6aa0'], [3, 9, 7, 5, Rb], [2, 14, 9, 6, Rb], [2, 14, 2, 6, RD], [9, 14, 2, 6, RD], [6, 9, 1, 11, H], [1, 19, 11, 2, RD], [10, 10, 3, 2, Rb], [13, 2, 1, 19, '#d8f2ff'], [12, 0, 3, 3, '#7fe0ff'], [13, 1, 1, 1, '#ffffff'], [0, 10, 3, 2, Rb]], { oc: [30, 50, 90] })); }
  // 8 Yeti
  { const B = '#eef4fa', D = '#b4c8dc', F = '#6aa0c8', L = '#ffffff';
    S.push(make(20, 26, [[5, 0, 10, 8, B], [5, 0, 10, 1, L], [7, 2, 6, 5, F], [8, 3, 1, 1, '#141c28'], [11, 3, 1, 1, '#141c28'], [8, 5, 4, 1, '#141c28'], [8, 5, 1, 1, L], [11, 5, 1, 1, L], [3, 7, 14, 11, B], [3, 7, 14, 1, L], [14, 8, 3, 10, D], [7, 10, 6, 6, D], [0, 7, 4, 13, B], [0, 18, 4, 3, D], [16, 7, 4, 13, D], [16, 18, 4, 3, '#8aa4bc'], [4, 18, 5, 8, B], [11, 18, 5, 8, D], [3, 24, 6, 2, D], [11, 24, 6, 2, '#8aa4bc'], [5, 9, 1, 2, D], [9, 17, 2, 1, D], [6, 0, 1, 1, D], [13, 0, 1, 1, D]], { oc: [50, 70, 100] })); }
  // 9 Tzaka der Dschungelkönig
  { const B = '#2a2a38', D = '#16161e', L = '#44445c', Gd = '#ffd23a', GD = '#b8862b', E = '#48d878';
    S.push(make(34, 30, [[10, 0, 14, 4, GD], [12, 0, 2, 3, '#e8304a'], [16, 0, 2, 4, E], [20, 0, 2, 3, '#e8304a'], [9, 4, 16, 10, B], [11, 5, 12, 8, Gd], [11, 5, 12, 1, '#fff2b0'], [13, 7, 3, 2, D], [18, 7, 3, 2, D], [14, 7, 1, 1, E], [19, 7, 1, 1, E], [14, 10, 6, 2, D], [14, 10, 1, 2, '#f4f0d8'], [19, 10, 1, 2, '#f4f0d8'], [6, 13, 22, 11, B], [6, 13, 22, 1, L], [22, 14, 6, 10, D], [11, 15, 12, 6, L], [13, 16, 8, 1, E], [13, 18, 8, 1, E], [0, 12, 7, 6, B], [0, 17, 5, 9, B], [0, 25, 6, 3, D], [27, 12, 7, 6, D], [29, 17, 5, 9, D], [28, 25, 6, 3, '#0e0e14'], [8, 23, 7, 7, B], [19, 23, 7, 7, D], [7, 28, 8, 2, D], [19, 28, 8, 2, '#0e0e14'], [1, 14, 3, 1, Gd], [30, 14, 3, 1, Gd], [9, 24, 5, 1, Gd], [20, 24, 5, 1, GD]], { k: 2.3 })); }
  // 10 Kristallkoloss
  { const A = '#6a4ac0', D = '#3e2a80', L = '#a888f0', C = '#7fe0ff', W2 = '#ffffff', Dk = '#22163e';
    S.push(make(34, 38, [[12, 0, 10, 9, A], [12, 0, 4, 9, L], [19, 0, 3, 9, D], [14, 4, 2, 2, C], [18, 4, 2, 2, C], [14, 4, 1, 1, W2], [6, 9, 22, 15, A], [6, 9, 6, 15, L], [23, 9, 5, 15, D], [13, 12, 8, 8, C], [15, 14, 4, 4, W2], [13, 12, 8, 1, '#d0f6ff'], [0, 7, 7, 7, L], [0, 14, 6, 13, A], [0, 26, 6, 4, C], [27, 7, 7, 7, A], [28, 14, 6, 13, D], [28, 26, 6, 4, C], [8, 24, 8, 14, A], [8, 24, 3, 14, L], [18, 24, 8, 14, D], [7, 36, 9, 2, Dk], [18, 36, 9, 2, Dk], [2, 2, 3, 6, C], [3, 0, 1, 3, W2], [29, 1, 3, 7, L], [30, 0, 1, 2, W2], [9, 3, 2, 6, C], [23, 4, 2, 5, L], [7, 10, 1, 5, W2], [13, 1, 1, 3, W2]], { k: 2.3, oc: [30, 18, 60] })); }
  // 11 Frostwyrm Skadi
  { const B = '#bfe2f6', D = '#6aa6cc', L = '#effaff', Dk = '#3a6a90', W2 = '#ffffff', E = '#ff5ac8';
    S.push(make(44, 30, [[0, 20, 8, 3, D], [0, 18, 3, 3, D], [6, 18, 8, 5, B], [12, 14, 20, 11, B], [12, 14, 20, 1, L], [14, 23, 16, 2, D], [16, 16, 12, 6, L], [28, 8, 8, 10, B], [28, 8, 3, 10, L], [32, 2, 11, 9, B], [32, 2, 11, 1, L], [40, 6, 4, 4, B], [43, 7, 1, 1, Dk], [36, 4, 2, 2, E], [36, 4, 1, 1, W2], [38, 10, 5, 1, Dk], [39, 10, 1, 2, W2], [41, 10, 1, 2, W2], [32, 0, 2, 3, W2], [35, 0, 2, 2, W2], [14, 25, 4, 5, B], [26, 25, 4, 5, D], [13, 29, 6, 1, Dk], [25, 29, 6, 1, Dk], [10, 2, 14, 3, D], [8, 4, 16, 3, D], [12, 6, 12, 8, D], [12, 6, 2, 8, B], [17, 6, 1, 8, B], [22, 6, 1, 8, B], [9, 5, 14, 1, L], [15, 12, 1, 2, W2], [19, 12, 1, 2, W2], [23, 12, 1, 2, W2], [29, 10, 1, 1, W2], [30, 13, 1, 1, W2]], { k: 2.4, oc: [30, 60, 100] })); }
  // 12 Hohepriesterin Ixal
  { const Rb = '#2c9a4e', RD = '#166634', Gd = '#ffd23a', Sk = '#c88a5a', Rd = '#e8304a';
    S.push(make(18, 26, [[5, 0, 2, 5, Rd], [8, 0, 2, 6, '#48d878'], [11, 0, 2, 5, Rd], [3, 2, 2, 4, '#ffb02a'], [13, 2, 2, 4, '#ffb02a'], [5, 5, 8, 2, Gd], [6, 7, 6, 5, Sk], [7, 8, 1, 1, '#1c1c18'], [10, 8, 1, 1, '#1c1c18'], [6, 10, 6, 1, Gd], [4, 12, 10, 6, Rb], [4, 12, 2, 6, RD], [12, 12, 2, 6, RD], [8, 12, 2, 13, Gd], [3, 18, 12, 7, Rb], [3, 18, 2, 7, RD], [13, 18, 2, 7, RD], [3, 24, 12, 2, RD], [1, 12, 3, 3, Rb], [14, 12, 3, 3, Rb], [16, 3, 1, 23, '#7a5a38'], [15, 1, 3, 3, '#58f0a0'], [16, 2, 1, 1, '#ffffff'], [6, 14, 1, 1, Gd], [11, 16, 1, 1, Gd]], { k: 2.5, glow: '88,240,160' })); }
  // 13 Der Prismenfürst
  { const A = '#b08af8', D = '#6a48c0', C = '#7fe0ff', W2 = '#ffffff', Dk = '#2c1e5a';
    S.push(make(22, 28, [[8, 0, 1, 3, C], [11, 0, 1, 4, W2], [14, 0, 1, 3, C], [7, 3, 9, 7, A], [7, 3, 3, 7, '#d8c8ff'], [14, 3, 2, 7, D], [9, 6, 5, 1, Dk], [10, 6, 1, 1, C], [13, 6, 1, 1, C], [5, 10, 13, 9, A], [5, 10, 4, 9, '#d8c8ff'], [15, 10, 3, 9, D], [10, 12, 3, 4, C], [11, 13, 1, 2, W2], [2, 9, 4, 4, '#d8c8ff'], [17, 9, 4, 4, D], [2, 13, 3, 7, A], [18, 13, 3, 7, D], [6, 19, 4, 9, A], [12, 19, 4, 9, D], [5, 27, 5, 1, Dk], [12, 27, 5, 1, Dk], [5, 18, 13, 1, Dk], [20, 2, 1, 20, C], [20, 0, 1, 3, W2], [19, 12, 3, 1, D], [0, 12, 3, 8, '#4a3490'], [0, 12, 3, 1, C], [1, 15, 1, 2, C]], { k: 2.4, glow: '176,138,248', oc: [30, 18, 60] })); }
  // 14 Gletscherkönig Hrim
  { const B = '#9fc8e8', D = '#5a8ab8', L = '#e8f8ff', F = '#cfe6f6', W2 = '#ffffff', Dk = '#2a4a70';
    S.push(make(26, 30, [[9, 0, 1, 3, W2], [12, 0, 2, 4, '#7fe0ff'], [16, 0, 1, 3, W2], [8, 3, 10, 2, L], [8, 5, 10, 7, F], [10, 7, 2, 1, Dk], [14, 7, 2, 1, Dk], [9, 9, 8, 6, W2], [10, 15, 6, 2, W2], [5, 12, 16, 10, B], [5, 12, 5, 10, L], [17, 12, 4, 10, D], [1, 11, 5, 5, L], [20, 11, 5, 5, D], [1, 16, 4, 8, B], [21, 16, 4, 8, D], [6, 22, 6, 8, B], [14, 22, 6, 8, D], [5, 29, 7, 1, Dk], [14, 29, 7, 1, Dk], [5, 21, 16, 1, Dk], [12, 21, 2, 1, '#ffd23a'], [23, 6, 1, 20, '#7a5a38'], [20, 1, 6, 6, B], [20, 1, 6, 1, L], [20, 6, 6, 1, Dk], [21, 3, 4, 2, L]], { k: 2.5, oc: [30, 50, 90] })); }
  S.make = make;
  return S;
})();
for (let i = 0; i < L2S.length; i++) MT[T2 + i].top = Math.round((L2S[i].h * L2S[i].k + (L2S[i].fly || 0)) * 1.02);

function drawL2Monster(m, X, Y, z, now) {
  const d = L2S[m.t - T2], f = m.face < 0 ? -1 : 1, mv = newMoving(m), tn = (m.frozenUntil && now < m.frozenUntil) ? 0 : now, lung = now - m.lunge < 260;
  const k = d.k * z, big = BOSS(m.t), wind = m.wind && now < m.wind;
  const bob = d.fly ? Math.sin(tn / 300 + m.sp) * 3 * z : mv ? Math.abs(Math.sin(tn / (big ? 170 : 110) + m.sp)) * (big ? 2.4 : 1.6) * z : Math.sin(tn / 600 + m.sp) * .5 * z;
  ell(ctx, X, Y, d.w * k * .42, d.w * k * .12, 'rgba(0,0,0,.26)');
  ctx.save(); ctx.translate(Math.round(X + (lung ? f * 5 * z : wind ? -f * 2 * z : 0)), Math.round(Y - bob - (d.fly || 0) * z));
  if (d.glow) { ctx.save(); ctx.globalAlpha = .2 + .08 * Math.sin(now / 280); circ(ctx, 0, -d.h * k * .5, d.h * k * .62, `rgb(${d.glow})`); ctx.restore(); }
  ctx.scale(f, 1);
  if (mv && !d.fly) ctx.rotate(Math.sin(tn / (big ? 170 : 110) + m.sp) * .035);
  if (wind) ctx.scale(1.06, .94);
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(d.c, -d.w * k / 2, -d.h * k, d.w * k, d.h * k);
  ctx.imageSmoothingEnabled = sm; ctx.restore();
}
{
  const _drawMonsterL2 = drawMonster;
  drawMonster = function (m, X, Y, z, now) {
    if (m.t < T2 || m.t >= T2 + L2S.length) return _drawMonsterL2.apply(this, arguments);
    const big = BOSS(m.t), elite = !!m.elite && !big;
    if (!big) {
      ctx.save(); if (elite && ctx.canvas === cv) { ctx.translate(X, Y); ctx.scale(1.25, 1.25); ctx.translate(-X, -Y); }
      drawL2Monster(m, X, Y, z, now); ctx.restore();
      if (ctx.canvas === cv) drawMonsterBars(m, X, Y, z, now, false);
      return;
    }
    drawL2Monster(m, X, Y, z, now);
    drawMonsterBars(m, X, Y, z, now, true);
  };
}

// ---------- Bosse der neuen Länder: Phasen und eigene Angriffsmuster ----------
{
  const SAY = { 9: ['Tzaka brüllt und der Dschungel antwortet!', 'Tzaka rast vor Wut!'], 10: ['Der Koloss splittert, Kristalle regnen herab!', 'Der Kern des Kolosses glüht weiß!'], 11: ['Skadi steigt auf und ruft den Schneesturm!', 'Skadis Atem lässt die Luft gefrieren!'],
    12: ['Ixal ruft ihre Götzen zu Hilfe!', 'Ixal opfert dem Dschungel ihr Blut!'], 13: ['Der Prismenfürst teilt sein Licht!', 'Der Prismenfürst zerspringt in tausend Farben!'], 14: ['Hrim schlägt mit dem Hammer auf das Eis!', 'Hrim ruft die Kälte der Tiefe!'] };
  const ADDS = { 12: T2 + 2, 13: T2 + 3, 14: T2 + 6 };
  const _simOneL2 = simOne;
  simOne = function (m, players, dt, now) {
    const k = m.t - T2;
    if (k >= 9 && k <= 14 && m.target && !(m.frozenUntil && now < m.frozenUntil)) {
      const tgt = players.find(p => p.peer === m.target), def = MT[m.t];
      if (tgt) {
        const pct = m.hp / m.max; m.ph = m.ph || 0;
        if ((m.ph === 0 && pct < .66) || (m.ph === 1 && pct < .33)) {
          m.ph++; if (tgt.peer === myPeer) toast(SAY[k][m.ph - 1]); sfx.roar(); shake(7, 350);
          if (scene === 'dungeon' && ADDS[k]) summon(m, ADDS[k], m.ph + 1);
          for (let q = 0; q < 10; q++) { const a = q / 10 * 6.28; addTele(m.x + Math.cos(a) * 3.2, m.y + Math.sin(a) * 2.6, 1.1, 1300, Math.round(def.dmg * 1.3), m.t, true); }
        }
        if (now > (m.sk3 || 0)) {
          if (!m.sk3) m.sk3 = now + 3500;
          else {
            const fast = m.ph >= 2 ? .65 : m.ph === 1 ? .82 : 1, D2 = Math.round(def.dmg * 1.25);
            m.sk3 = now + rnd(5200, 6800) * fast;
            const dx = tgt.x - m.x, dy = tgt.y - m.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
            if (k === 9) { for (let q = 0; q < 3; q++) addTele(tgt.x + rnd(-1.4, 1.4), tgt.y + rnd(-1.1, 1.1), 1.3, 700 + q * 380, D2, m.t, true); }
            else if (k === 10) { for (let q = 0; q < 8 + m.ph * 3; q++) addTele(tgt.x + rnd(-4, 4), tgt.y + rnd(-3.2, 3.2), 1.15, 1100 + q * 90, D2, m.t, true); }
            else if (k === 11) { for (let q = 1; q <= 7; q++) addTele(m.x + ux * q * 1.5, m.y + uy * q * 1.5, 1.25, 800 + q * 110, D2, m.t, true); if (m.ph) for (let q = 0; q < 5; q++) addTele(tgt.x + rnd(-4, 4), tgt.y + rnd(-3, 3), 1.2, 1500, D2, m.t, true); }
            else if (k === 12) { for (let q = 0; q < 5 + m.ph; q++) addTele(tgt.x + rnd(-3, 3), tgt.y + rnd(-2.4, 2.4), 1.35, 1400, D2, m.t, true); }
            else if (k === 13) { for (let q = -4; q <= 4; q++) { if (!q) continue; addTele(m.x + q * 1.4, m.y, 1.0, 1100, D2, m.t, true); addTele(m.x, m.y + q * 1.2, 1.0, 1100, D2, m.t, true); if (m.ph) { addTele(m.x + q * 1.1, m.y + q * .9, 1.0, 1700, D2, m.t, true); addTele(m.x + q * 1.1, m.y - q * .9, 1.0, 1700, D2, m.t, true); } } }
            else if (k === 14) { for (const [R2, ms] of [[2.2, 1000], [4.2, 1600], [6.2, 2200]].slice(0, 2 + (m.ph ? 1 : 0))) { const n = Math.round(R2 * 4.5); for (let q = 0; q < n; q++) { const a = q / n * 6.28; addTele(m.x + Math.cos(a) * R2, m.y + Math.sin(a) * R2 * .8, 1.05, ms, D2, m.t, true); } } }
          }
        }
      }
    }
    return _simOneL2.apply(this, arguments);
  };
}
