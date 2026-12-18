'use strict';
// ================= Kacheln und Objekte =================
function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g); return c; }
const atlas = mk(TS * 4, TS * NG, g => {
  for (let t = 0; t < NG; t++) for (let v = 0; v < 4; v++) {
    const X = v * TS, Y = t * TS, R = k => hash(t * 131 + v * 17 + k * 7 + 3);
    const dots = (col, n, w, h, k0) => { g.fillStyle = col; for (let k = 0; k < n; k++) g.fillRect(X + R(k0 + k) * (TS - w), Y + R(k0 + 50 + k) * (TS - h), w, h); };
    const base = (a, b) => { g.fillStyle = v % 2 ? a : b; g.fillRect(X, Y, TS, TS); };
    const bricks = (a, b, line) => { base(a, b); g.fillStyle = line; for (let r = 0; r < 4; r++) { g.fillRect(X, Y + r * 8, TS, 1); for (let c = 0; c < 3; c++) g.fillRect(X + c * 12 + (r % 2) * 6, Y + r * 8, 1, 8); } };
    if (t === G.WATER) { base('#2f6f9f', '#33749f'); dots('#3c80ad', 3, 8, 2, 1); }
    else if (t === G.SAND) { base('#e4d199', '#e8d6a0'); dots('#cdb87d', 5, 2, 2, 1); dots('#f4e6bc', 2, 3, 1, 20); }
    else if (t === G.GRASS || t === G.FLOWERS) {
      base('#6aad4c', '#70b351'); dots('#5c9a40', 5, 2, 5, 1); dots('#86c461', 3, 1, 4, 30);
      if (t === G.FLOWERS) { const cols = ['#f3d34a', '#f07aa0', '#ffffff', '#b58af0']; for (let k = 0; k < 3; k++) { g.fillStyle = cols[Math.floor(R(30 + k) * 4)]; const px = X + 4 + R(40 + k) * 22, py = Y + 4 + R(45 + k) * 22; g.fillRect(px, py, 4, 4); g.fillStyle = '#7a5a1a'; g.fillRect(px + 1, py + 1, 2, 2); } }
    }
    else if (t === G.DGRASS) { base('#3f7d3a', '#43823d'); dots('#336830', 6, 2, 5, 1); dots('#4f8f45', 3, 1, 3, 30); dots('#6b4a2b', 1, 3, 2, 40); }
    else if (t === G.DSAND) { base('#e8c27a', '#e3bb70'); g.fillStyle = '#d4a95e'; for (let k = 0; k < 2; k++) g.fillRect(X + R(k) * 14, Y + 6 + R(k + 5) * 20, 14, 2); dots('#f2d494', 2, 3, 1, 30); }
    else if (t === G.SWAMP) { base('#566f3c', '#4f6b3a'); dots('#445d32', 4, 5, 3, 1); dots('#6a8048', 3, 2, 4, 9); }
    else if (t === G.BOG) { base('#3e5c4a', '#3a5846'); dots('#57786a', 3, 8, 2, 1); dots('#6f8f5a', 2, 3, 3, 7); }
    else if (t === G.DIRT) { base('#8b7a5e', '#857459'); dots('#6f6149', 5, 3, 2, 1); dots('#9d8b6c', 2, 2, 2, 30); }
    else if (t === G.RUIN) { base('#8f8a80', '#8a857b'); g.strokeStyle = '#75706a'; g.lineWidth = 1; g.strokeRect(X + .5, Y + .5, 15, 15); g.strokeRect(X + 16.5, Y + .5, 15, 15); g.strokeRect(X + 8.5, Y + 16.5, 15, 15); dots('#6f8a4f', 2, 3, 2, 3); }
    else if (t === G.PATH) { base('#c9a46a', '#c4a066'); dots('#b48f58', 4, 4, 3, 1); dots('#d8b77e', 2, 2, 2, 30); }
    else if (t === G.PLAZA) { base('#bdb6a8', '#b8b1a3'); g.strokeStyle = '#a39c8e'; g.lineWidth = 1; for (const [a, b] of [[0, 0], [16, 0], [0, 16], [16, 16]]) g.strokeRect(X + a + .5, Y + b + .5, 15, 15); }
    else if (t === G.ASH) { base('#4a3f3b', '#463b37'); dots('#5d504a', 6, 2, 2, 1); dots('#2e2624', 3, 3, 2, 9); dots('#8a3a20', 1, 2, 2, 40); }
    else if (t === G.LAVA) { base('#c9401a', '#d2481c'); dots('#f7a23a', 4, 6, 4, 1); dots('#ffd36a', 2, 3, 2, 8); }
    else if (t === G.BRIDGE) { g.fillStyle = '#2f6f9f'; g.fillRect(X, Y, TS, TS); g.fillStyle = '#9a6b3c'; g.fillRect(X + 2, Y, TS - 4, TS); g.fillStyle = '#7a5230'; for (let k = 0; k < 4; k++) g.fillRect(X + 2, Y + k * 8 + 7, TS - 4, 1); g.fillStyle = '#5e3f25'; g.fillRect(X + 2, Y, 2, TS); g.fillRect(X + TS - 4, Y, 2, TS); }
    else if (t === G.CAVE) { base('#4d4540', '#494139'); dots('#5d554e', 5, 3, 2, 1); dots('#3a332e', 4, 2, 2, 9); dots('#6a8f9a', 1, 2, 2, 40); }
    else if (t === G.CWALL) { bricks('#2e2723', '#2b241f', '#1c1714'); dots('#3d3530', 4, 4, 2, 5); }
    else if (t === G.CRYPT) { base('#5a5866', '#565462'); g.strokeStyle = '#47454f'; g.lineWidth = 1; for (const [a, b] of [[0, 0], [16, 0], [0, 16], [16, 16]]) g.strokeRect(X + a + .5, Y + b + .5, 15, 15); dots('#6c6a79', 2, 3, 2, 3); }
    else if (t === G.KWALL) { bricks('#2c2a36', '#2a2833', '#1b1a22'); dots('#3a5a3a', 2, 3, 3, 7); }
    else if (t === G.MAGMA) { base('#3b2a26', '#382722'); dots('#4d3530', 5, 3, 2, 1); dots('#c9481c', 2, 3, 1, 9); dots('#ff9a3a', 1, 2, 1, 30); }
    else if (t === G.MWALL) { bricks('#2a1a16', '#281813', '#160d0a'); dots('#a8381a', 3, 2, 2, 5); }
    else if (t === G.SNOW) { base('#e8eef4', '#e2e9f0'); dots('#cfd9e4', 4, 4, 2, 1); dots('#ffffff', 3, 2, 1, 30); }
    else if (t === G.ICE) { base('#a8d4ea', '#a0cee6'); dots('#d0ecf8', 3, 8, 1, 1); dots('#7ab4d4', 2, 5, 1, 9); }
    else if (t === G.JUNGLE) { base('#2f8a4a', '#2b8445'); dots('#1f6a36', 6, 2, 5, 1); dots('#58b860', 3, 1, 4, 30); }
    else if (t === G.CRYS) { base('#5a4a78', '#564674'); dots('#46385f', 5, 3, 2, 1); dots('#8a74b8', 2, 2, 2, 30); }
    else if (t === G.CRACK) { base('#2a2238', '#282036'); dots('#c070ff', 2, 6, 1, 1); dots('#7fe0ff', 1, 3, 1, 9); }
  }
});
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.fill(); };
const ell = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); g.fill(); };
const tri = (g, a, b, c, d, e, f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.closePath(); g.fill(); };
const OBJ = {};
OBJ[O.TREE] = { ox: -4, oy: -22, c: mk(40, 54, g => { ell(g, 20, 51, 13, 4, 'rgba(0,0,0,.2)'); g.fillStyle = '#6b4a2b'; g.fillRect(17, 30, 6, 21); g.fillStyle = '#5a3d22'; g.fillRect(17, 30, 2, 21); circ(g, 11, 28, 9, '#246331'); circ(g, 29, 28, 9, '#246331'); circ(g, 20, 21, 15, '#2e7a3d'); circ(g, 12, 27, 8, '#2b733a'); circ(g, 28, 27, 8, '#2b733a'); circ(g, 15, 15, 6, '#3f9a4f'); circ(g, 24, 12, 3, '#4fae5f'); }) };
OBJ[O.PINE] = { ox: -2, oy: -26, c: mk(36, 58, g => { ell(g, 18, 55, 12, 3.5, 'rgba(0,0,0,.2)'); g.fillStyle = '#5b3d24'; g.fillRect(16, 44, 4, 12); tri(g, 18, 22, 1, 48, 35, 48, '#1d5531'); tri(g, 18, 12, 3, 36, 33, 36, '#22623a'); tri(g, 18, 2, 6, 24, 30, 24, '#287042'); tri(g, 18, 2, 12, 16, 18, 16, '#3a8a55'); }) };
OBJ[O.CACTUS] = { ox: 0, oy: -14, c: mk(32, 46, g => { ell(g, 16, 43, 9, 3, 'rgba(0,0,0,.2)'); g.fillStyle = '#4c9a4a'; g.fillRect(13, 6, 7, 38); g.fillRect(5, 16, 5, 12); g.fillRect(5, 25, 10, 4); g.fillRect(23, 12, 5, 12); g.fillRect(18, 21, 10, 4); g.fillStyle = '#62b35e'; g.fillRect(14, 6, 2, 38); g.fillStyle = '#e8f6c8'; for (let k = 0; k < 6; k++) g.fillRect(12 + (k % 2) * 8, 10 + k * 5, 1, 1); g.fillStyle = '#f07aa0'; g.fillRect(14, 4, 4, 3); }) };
OBJ[O.ROCK] = { ox: 0, oy: 0, c: mk(32, 32, g => { ell(g, 16, 26, 13, 4, 'rgba(0,0,0,.2)'); ell(g, 16, 19, 13, 10, '#7f8a86'); ell(g, 13, 16, 6, 4, '#a2aca8'); g.fillStyle = '#6a9a4a'; g.fillRect(20, 24, 6, 3); }) };
OBJ[O.SROCK] = { ox: 0, oy: 0, c: mk(32, 32, g => { ell(g, 16, 26, 13, 4, 'rgba(0,0,0,.2)'); ell(g, 16, 19, 13, 10, '#b98d5a'); ell(g, 13, 16, 6, 4, '#d6aa72'); }) };
OBJ[O.DEAD] = { ox: -2, oy: -18, c: mk(36, 50, g => { ell(g, 18, 47, 10, 3, 'rgba(0,0,0,.2)'); g.strokeStyle = '#5b4a3a'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(18, 47); g.lineTo(18, 20); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(18, 30); g.lineTo(8, 18); g.lineTo(5, 10); g.moveTo(18, 24); g.lineTo(28, 14); g.lineTo(31, 6); g.moveTo(18, 20); g.lineTo(16, 6); g.stroke(); g.fillStyle = '#6f8a4f'; g.fillRect(7, 18, 3, 6); g.fillRect(27, 14, 2, 7); }) };
OBJ[O.GRAVE] = { ox: 0, oy: -6, c: mk(32, 38, g => { ell(g, 16, 34, 11, 3, 'rgba(0,0,0,.2)'); g.fillStyle = '#6b5a45'; g.fillRect(8, 30, 16, 5); g.fillStyle = '#8c8f94'; g.beginPath(); g.roundRect(9, 6, 14, 26, [7, 7, 0, 0]); g.fill(); g.fillStyle = '#6b6e73'; g.fillRect(15, 11, 2, 12); g.fillRect(11, 15, 10, 2); g.fillStyle = '#6f8a4f'; g.fillRect(9, 26, 4, 4); }) };
OBJ[O.WALL] = { ox: 0, oy: -14, c: mk(32, 46, g => { g.fillStyle = '#7d776d'; g.beginPath(); g.moveTo(0, 46); g.lineTo(0, 12); g.lineTo(6, 8); g.lineTo(12, 14); g.lineTo(20, 4); g.lineTo(26, 10); g.lineTo(32, 6); g.lineTo(32, 46); g.fill(); g.strokeStyle = '#5e594f'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 18 + k * 8 + .5); g.lineTo(32, 18 + k * 8 + .5); g.stroke(); } g.fillStyle = '#5f8a44'; g.fillRect(2, 40, 8, 6); g.fillRect(22, 14, 4, 10); }) };
OBJ[O.BONES] = { ox: 0, oy: 0, c: mk(32, 32, g => { g.fillStyle = '#e8e2cf'; g.save(); g.translate(16, 20); g.rotate(.5); g.fillRect(-7, -1, 14, 2); circ(g, -7, -1, 2, '#e8e2cf'); circ(g, -7, 2, 2, '#e8e2cf'); circ(g, 7, -1, 2, '#e8e2cf'); circ(g, 7, 2, 2, '#e8e2cf'); g.restore(); circ(g, 9, 12, 4, '#e8e2cf'); g.fillStyle = '#3a3a3a'; g.fillRect(7, 11, 2, 2); g.fillRect(10, 11, 2, 2); }) };
OBJ[O.MUSH] = { ox: 0, oy: 0, c: mk(32, 32, g => { g.fillStyle = '#efe6d2'; g.fillRect(10, 18, 4, 8); g.fillRect(20, 20, 3, 6); ell(g, 12, 18, 7, 4, '#d6453a'); ell(g, 21.5, 20, 5, 3, '#d6453a'); g.fillStyle = '#fff'; g.fillRect(9, 16, 2, 2); g.fillRect(14, 17, 2, 2); g.fillRect(21, 19, 2, 1); }) };
OBJ[O.HOUSE] = { ox: 0, oy: -40, c: mk(96, 104, g => {
  ell(g, 48, 100, 46, 6, 'rgba(0,0,0,.2)');
  g.fillStyle = '#e7d3ae'; g.fillRect(6, 46, 84, 56); g.fillStyle = '#6b4a2b'; g.fillRect(6, 46, 84, 4); g.fillRect(6, 98, 84, 4); g.fillRect(6, 46, 4, 56); g.fillRect(86, 46, 4, 56); g.fillRect(46, 50, 4, 20);
  g.fillStyle = '#7d776d'; g.fillRect(66, 8, 10, 24); g.fillStyle = '#5e594f'; g.fillRect(64, 6, 14, 4);
  g.fillStyle = '#a8473a'; g.beginPath(); g.moveTo(-2, 52); g.lineTo(48, 4); g.lineTo(98, 52); g.closePath(); g.fill();
  g.strokeStyle = '#8c3a2f'; g.lineWidth = 2; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(48 - k * 10, 4 + k * 9.6); g.lineTo(48 + k * 10, 4 + k * 9.6); g.stroke(); }
  g.fillStyle = '#5a3a1f'; g.fillRect(40, 74, 16, 28); g.fillStyle = '#d9b44a'; g.fillRect(52, 88, 2, 2);
  for (const wx of [16, 66]) { g.fillStyle = '#6b4a2b'; g.fillRect(wx - 2, 62, 18, 16); g.fillStyle = '#9fd0e8'; g.fillRect(wx, 64, 14, 12); g.fillStyle = '#6b4a2b'; g.fillRect(wx + 6, 64, 2, 12); g.fillRect(wx, 69, 14, 2); g.fillStyle = '#5f8a44'; g.fillRect(wx - 2, 78, 18, 4); g.fillStyle = '#f07aa0'; g.fillRect(wx + 1, 77, 3, 2); g.fillRect(wx + 10, 77, 3, 2); }
}) };
OBJ[O.WELL] = { ox: 0, oy: -12, c: mk(32, 44, g => { ell(g, 16, 40, 14, 4, 'rgba(0,0,0,.2)'); g.fillStyle = '#5b3d24'; g.fillRect(4, 6, 3, 28); g.fillRect(25, 6, 3, 28); tri(g, 0, 10, 16, 0, 32, 10, '#8c3a2f'); ell(g, 16, 32, 14, 8, '#6f6a62'); ell(g, 16, 31, 10, 5, '#2a5f8c'); g.fillStyle = '#8a857b'; g.fillRect(2, 32, 28, 6); g.fillStyle = '#5b3d24'; g.fillRect(6, 14, 20, 2); g.fillStyle = '#8a5a2b'; g.fillRect(14, 16, 4, 6); }) };
OBJ[O.FENCE] = { ox: 0, oy: -6, c: mk(32, 38, g => { g.fillStyle = '#8a5a2b'; g.fillRect(3, 8, 4, 28); g.fillRect(25, 8, 4, 28); g.fillStyle = '#a66b33'; g.fillRect(0, 14, 32, 4); g.fillRect(0, 26, 32, 4); }) };
OBJ[O.BARREL] = { ox: 0, oy: -6, c: mk(32, 38, g => { ell(g, 16, 35, 10, 3, 'rgba(0,0,0,.2)'); g.fillStyle = '#8a5a2b'; g.beginPath(); g.roundRect(7, 8, 18, 27, 6); g.fill(); g.fillStyle = '#5a3a1f'; g.fillRect(7, 13, 18, 2); g.fillRect(7, 28, 18, 2); ell(g, 16, 9, 9, 3, '#a66b33'); }) };
OBJ[O.CRATE] = { ox: 0, oy: -4, c: mk(32, 36, g => { ell(g, 16, 33, 12, 3, 'rgba(0,0,0,.2)'); g.fillStyle = '#a0743f'; g.fillRect(5, 8, 22, 24); g.strokeStyle = '#7a5230'; g.lineWidth = 2; g.strokeRect(6, 9, 20, 22); g.beginPath(); g.moveTo(6, 9); g.lineTo(26, 31); g.moveTo(26, 9); g.lineTo(6, 31); g.stroke(); }) };
OBJ[O.STALL] = { ox: 0, oy: -32, c: mk(64, 64, g => {
  ell(g, 32, 60, 30, 4, 'rgba(0,0,0,.2)'); g.fillStyle = '#6b4a2b'; g.fillRect(4, 14, 4, 46); g.fillRect(56, 14, 4, 46);
  g.fillStyle = '#a0743f'; g.fillRect(2, 38, 60, 22); g.fillStyle = '#7a5230'; g.fillRect(2, 38, 60, 3);
  for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#f4efe4' : '#c0392b'; g.fillRect(k * 8, 4, 8, 14); g.beginPath(); g.arc(k * 8 + 4, 18, 4, 0, Math.PI); g.fill(); }
  for (let k = 0; k < 5; k++) circ(g, 10 + k * 5, 35, 3, k % 2 ? '#d9412e' : '#e8c547');
  g.fillStyle = '#c0392b'; g.fillRect(40, 28, 4, 8); g.fillStyle = '#5aa8ff'; g.fillRect(46, 28, 4, 8); g.fillStyle = '#7bd35b'; g.fillRect(52, 28, 4, 8);
}) };
OBJ[O.HAY] = { ox: 0, oy: -2, c: mk(32, 34, g => { ell(g, 16, 31, 13, 3, 'rgba(0,0,0,.2)'); ell(g, 16, 19, 14, 12, '#d8b44a'); g.strokeStyle = '#b8932f'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(16, 19, 4 + k * 3, .3, 2.8); g.stroke(); } }) };
OBJ[O.TENT] = { ox: 0, oy: -24, c: mk(64, 56, g => { ell(g, 32, 53, 30, 4, 'rgba(0,0,0,.2)'); tri(g, 32, 4, 2, 54, 62, 54, '#c9b48a'); tri(g, 32, 4, 32, 54, 62, 54, '#b39d72'); tri(g, 32, 22, 22, 54, 42, 54, '#3b2a1a'); g.fillStyle = '#6b4a2b'; g.fillRect(31, 0, 2, 8); tri(g, 33, 0, 44, 3, 33, 6, '#c0392b'); }) };
OBJ[O.SIGN] = { ox: 0, oy: -8, c: mk(32, 40, g => { ell(g, 16, 37, 8, 2, 'rgba(0,0,0,.2)'); g.fillStyle = '#6b4a2b'; g.fillRect(14, 10, 4, 28); g.fillStyle = '#a0743f'; g.fillRect(3, 6, 26, 12); g.fillStyle = '#7a5230'; g.fillRect(3, 6, 26, 2); g.fillStyle = '#4a3320'; g.fillRect(7, 11, 14, 1); g.fillRect(7, 14, 10, 1); tri(g, 29, 6, 32, 12, 29, 18, '#a0743f'); }) };
OBJ[O.PALM] = { ox: -8, oy: -34, c: mk(48, 66, g => { ell(g, 24, 63, 12, 3, 'rgba(0,0,0,.2)'); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#9a6b3c' : '#86592f'; g.fillRect(22 + Math.sin(k * .5) * 3, 58 - k * 6, 6, 7); } g.strokeStyle = '#3f8f3a'; g.lineWidth = 4; g.lineCap = 'round'; for (const [ex, ey] of [[4, 20], [44, 20], [10, 4], [38, 4], [24, 0], [2, 10], [46, 12]]) { g.beginPath(); g.moveTo(26, 12); g.quadraticCurveTo((26 + ex) / 2, Math.min(ey, 12) - 6, ex, ey); g.stroke(); } circ(g, 24, 15, 2.5, '#6b4a2b'); circ(g, 28, 16, 2.5, '#6b4a2b'); }) };
OBJ[O.ANVIL] = { ox: 0, oy: -4, c: mk(32, 36, g => { ell(g, 16, 33, 12, 3, 'rgba(0,0,0,.25)'); g.fillStyle = '#5b3d24'; g.fillRect(9, 22, 14, 11); g.fillStyle = '#4b5057'; g.fillRect(6, 14, 22, 6); g.fillRect(11, 20, 10, 4); tri(g, 6, 14, 0, 16, 6, 18, '#4b5057'); g.fillStyle = '#707780'; g.fillRect(6, 14, 22, 2); }) };
OBJ[O.DBONES] = { ox: -32, oy: -32, c: mk(96, 64, g => { g.strokeStyle = '#e1d9c2'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, 50); g.quadraticCurveTo(48, 30, 88, 46); g.stroke(); g.lineWidth = 3; for (let k = 0; k < 6; k++) { const x = 28 + k * 8; g.beginPath(); g.moveTo(x, 42 - k * .5); g.quadraticCurveTo(x - 10, 22, x + 2, 12); g.stroke(); } circ(g, 86, 42, 9, '#e1d9c2'); g.fillStyle = '#2a2a2a'; g.fillRect(85, 39, 4, 4); }) };
OBJ[O.FLOWERBED] = { ox: 0, oy: 0, c: mk(32, 32, g => { g.fillStyle = '#6b4a2b'; g.fillRect(3, 14, 26, 14); g.fillStyle = '#3f7d3a'; for (let k = 0; k < 5; k++) g.fillRect(5 + k * 5, 10, 2, 8); const cols = ['#f07aa0', '#f3d34a', '#b58af0', '#ffffff', '#f07aa0']; for (let k = 0; k < 5; k++) circ(g, 6 + k * 5, 9, 3, cols[k]); }) };
OBJ[O.CAVE] = { ox: -16, oy: -30, c: mk(64, 62, g => {
  ell(g, 32, 58, 30, 5, 'rgba(0,0,0,.3)');
  g.fillStyle = '#6f6a64'; g.beginPath(); g.moveTo(0, 60); g.lineTo(4, 30); g.lineTo(14, 12); g.lineTo(30, 4); g.lineTo(46, 8); g.lineTo(58, 24); g.lineTo(64, 60); g.closePath(); g.fill();
  g.fillStyle = '#8a857e'; g.beginPath(); g.moveTo(14, 12); g.lineTo(30, 4); g.lineTo(40, 8); g.lineTo(26, 16); g.closePath(); g.fill();
  g.fillStyle = '#120c10'; g.beginPath(); g.moveTo(18, 60); g.quadraticCurveTo(18, 26, 32, 24); g.quadraticCurveTo(46, 26, 46, 60); g.closePath(); g.fill();
  g.fillStyle = '#5f8a44'; g.fillRect(2, 50, 10, 4); g.fillRect(52, 46, 8, 4);
  g.fillStyle = '#e8e2cf'; g.fillRect(24, 26, 2, 5); g.fillRect(31, 24, 2, 6); g.fillRect(38, 26, 2, 5);
}) };

// Minikarte der Welt
const MM_COL = ['#2f6f9f', '#e4d199', '#6aad4c', '#6aad4c', '#3f7d3a', '#e8c27a', '#4f6b3a', '#2f412b', '#8b7a5e', '#8f8a80', '#c9a46a', '#bdb6a8', '#4a3f3b', '#d2481c', '#9a6b3c', '#6a6058', '#1e1916', '#6a6878', '#1d1c25', '#4d3530', '#1a0f0c', '#e8eef4', '#a8d4ea', '#2f8a4a', '#5a4a78', '#3a2c58'];
const mmBase = mk(W, H, g => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = obj[i];
    g.fillStyle = (o === O.TREE || o === O.PINE || o === O.PALM) ? '#24572c' : o === O.JTREE ? '#14602e' : o === O.SPINE ? '#9fb8c0' : o === O.CRYSTAL ? '#c9a0ff' : (o === O.HOUSE || o === O.HPART) ? '#a8473a' : o === O.CAVE ? '#c58af5' : (o && !ODECO.has(o)) ? '#5b5650' : MM_COL[ground[i]];
    g.fillRect(x, y, 1, 1);
  }
});

// Symbole
const ARMOR = ['#8b6a45', '#8e98a3', '#c9d2dc', '#5d8fc9', '#b8432f', '#7fe0d0', '#3b3570'];
const HELM = ['#9a7a52', '#a3adb8', '#dfe5ec', '#7aa8dc', '#cf5a40', '#a8f0e4', '#5a52a0'];
const SHIELD = ['#8a5a2b', '#7d8790', '#aab4be', '#3f6fb0', '#9e2f22', '#4fb8a8', '#2c2760'];
const CAPE = ['#7a5a3a', '#5a6a3a', '#8c2f2a', '#2f4f9a', '#a8401a', '#2fa090', '#5a3aa8'];
const BLADE = ['#b88a62', '#c8ced6', '#eef2f6', '#9fdcff', '#ffb27a', '#b9fff2', '#e6d8ff'];
const iconCache = new Map();
function icon(kind, t = 0) {
  const k = kind + t; if (iconCache.has(k)) return iconCache.get(k);
  const c = mk(16, 16, g => {
    const p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    if (kind === 'w') { for (let i = 0; i < 9; i++) p(4 + i, 11 - i, 2, 2, BLADE[t]); for (let i = 0; i < 8; i++) p(5 + i, 11 - i, 1, 1, shade(BLADE[t], .5)); p(2, 9, 6, 2, '#d9b44a'); p(4, 11, 2, 2, '#d9b44a'); p(1, 12, 3, 3, '#5a3a1f'); }
    else if (kind === 'a') { p(3, 3, 10, 11, ARMOR[t]); p(1, 3, 3, 6, shade(ARMOR[t], -.25)); p(12, 3, 3, 6, shade(ARMOR[t], -.25)); p(6, 2, 4, 2, shade(ARMOR[t], -.4)); p(4, 4, 8, 1, shade(ARMOR[t], .3)); p(4, 10, 8, 1, '#3b2a1a'); }
    else if (kind === 's') { p(3, 2, 10, 8, SHIELD[t]); p(4, 10, 8, 2, SHIELD[t]); p(5, 12, 6, 1, SHIELD[t]); p(7, 13, 2, 1, SHIELD[t]); p(3, 2, 10, 1, shade(SHIELD[t], .35)); p(7, 4, 2, 7, '#e8c547'); p(5, 6, 6, 2, '#e8c547'); }
    else if (kind === 'h') { const H = HELM[t], D = shade(H, -.35); p(4, 3, 8, 9, H); p(3, 5, 10, 6, H); p(4, 3, 8, 1, shade(H, .35)); p(4, 8, 8, 1, '#151515'); p(7, 9, 2, 2, '#151515'); p(3, 11, 10, 2, D); if (t >= 3) { p(7, 1, 2, 2, BLADE[t]); } }
    else if (kind === 'l') { const L = ARMOR[t], D = shade(L, -.35); p(4, 2, 8, 3, L); p(4, 5, 3, 9, L); p(9, 5, 3, 9, L); p(4, 2, 8, 1, shade(L, .3)); p(6, 5, 1, 9, D); p(11, 5, 1, 9, D); p(4, 13, 3, 2, '#3b2a1a'); p(9, 13, 3, 2, '#3b2a1a'); }
    else if (kind === 'f') { const F = shade(HELM[t], -.2); p(3, 4, 4, 7, F); p(9, 4, 4, 7, F); p(2, 10, 6, 4, F); p(8, 10, 6, 4, F); p(3, 4, 4, 1, shade(F, .35)); p(9, 4, 4, 1, shade(F, .35)); p(2, 13, 6, 1, '#2b2018'); p(8, 13, 6, 1, '#2b2018'); }
    else if (kind === 'g') { const Gc = HELM[t]; p(4, 3, 8, 8, Gc); p(3, 5, 2, 5, Gc); p(12, 4, 2, 4, shade(Gc, -.2)); p(4, 3, 8, 1, shade(Gc, .35)); p(5, 11, 6, 3, shade(Gc, -.35)); for (let i = 0; i < 4; i++) p(4 + i * 2, 2, 1, 2, shade(Gc, -.2)); }
    else if (kind === 'c') { const Cc = CAPE[t]; p(5, 2, 6, 2, '#d9b44a'); p(4, 3, 8, 3, Cc); p(3, 5, 10, 9, Cc); p(3, 5, 2, 9, shade(Cc, -.3)); p(11, 5, 2, 9, shade(Cc, -.3)); p(4, 13, 8, 1, shade(Cc, .25)); p(7, 5, 2, 8, shade(Cc, .15)); }
    else if (kind === 'n') { const gem = ['#c8a060', '#d0703a', '#dfe5ec', '#5ab8ff', '#ff5a3a', '#7fe0d0', '#c070ff'][t]; g.strokeStyle = t >= 2 ? '#e8d27a' : '#a8743e'; g.lineWidth = 1; g.beginPath(); g.moveTo(3, 2); g.lineTo(8, 9); g.lineTo(13, 2); g.stroke(); p(5, 8, 6, 6, '#d9b44a'); p(6, 9, 4, 4, gem); p(6, 9, 2, 1, '#ffffff'); }
    else if (kind === 'r') { const band = t >= 2 ? '#e8d27a' : t === 1 ? '#d0703a' : '#a8743e', gem = ['#7a5a3a', '#d0703a', '#dfe5ec', '#5ab8ff', '#ff5a3a', '#7fe0d0', '#c070ff'][t]; g.strokeStyle = band; g.lineWidth = 2; g.beginPath(); g.arc(8, 10, 4, 0, Math.PI * 2); g.stroke(); p(6, 2, 4, 4, gem); p(6, 2, 2, 1, '#ffffff'); p(5, 5, 6, 1, band); }
    else if (kind === 'p') { p(6, 2, 4, 3, '#c8ced6'); p(7, 1, 2, 1, '#8b6a45'); p(4, 5, 8, 9, '#c0392b'); p(5, 6, 2, 3, '#f08a7a'); p(3, 7, 1, 6, '#c0392b'); p(12, 7, 1, 6, '#c0392b'); }
    else if (kind === 'fire') { circ(g, 8, 9, 5, '#e8541d'); circ(g, 8, 9, 3.5, '#f39c12'); circ(g, 8, 9, 2, '#ffe27a'); tri(g, 4, 7, 8, 1, 12, 7, '#e8541d'); tri(g, 6, 6, 9, 2, 11, 7, '#f39c12'); }
    else if (kind === 'whirl') { g.strokeStyle = '#eef2f6'; g.lineWidth = 2; g.beginPath(); g.arc(8, 8, 6, 0, 4.8); g.stroke(); g.strokeStyle = '#9fdcff'; g.beginPath(); g.arc(8, 8, 3, 1, 5.5); g.stroke(); tri(g, 13, 4, 15, 8, 11, 7, '#eef2f6'); }
    else if (kind === 'heal') { p(6, 2, 4, 12, '#7bd35b'); p(2, 6, 12, 4, '#7bd35b'); p(7, 3, 2, 10, '#c8f5b5'); p(3, 7, 10, 2, '#c8f5b5'); }
    else if (kind === 'frost') { g.strokeStyle = '#bfeaff'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7); g.lineTo(8 - Math.cos(a) * 7, 8 - Math.sin(a) * 7); g.stroke(); } circ(g, 8, 8, 2, '#ffffff'); }
    else if (kind === 'dodge') { for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(246,220,148,${.4 + k * .3})`; g.beginPath(); g.moveTo(2 + k * 4, 3); g.lineTo(7 + k * 4, 8); g.lineTo(2 + k * 4, 13); g.lineTo(4 + k * 4, 8); g.fill(); } }
    else if (kind === 'sword') { for (let i = 0; i < 9; i++) p(4 + i, 11 - i, 2, 2, '#eef2f6'); p(2, 9, 6, 2, '#d9b44a'); p(4, 11, 2, 2, '#d9b44a'); p(1, 12, 3, 3, '#5a3a1f'); }
    else if (kind === 'bag') { p(4, 5, 8, 9, '#a0743f'); p(3, 7, 10, 7, '#8a5a2b'); p(6, 3, 4, 3, '#6b4a2b'); p(7, 8, 2, 2, '#e2b54a'); }
  });
  const url = c.toDataURL(); iconCache.set(k, url); return url;
}
const iconImgs = new Map();
function iconImg(kind, t = 0) { const k = kind + t; if (!iconImgs.has(k)) { const im = new Image(); im.src = icon(kind, t); iconImgs.set(k, im); } return iconImgs.get(k); }

// ================= Leinwand =================
const cv = document.getElementById('cv'), gameEl = document.getElementById('game');
let ctx = cv.getContext('2d');
const mini = document.getElementById('mini'), mctx = mini.getContext('2d');
const faceCv = document.getElementById('face'), faceCtx = faceCv.getContext('2d');
const lightCv = document.createElement('canvas'), lctx = lightCv.getContext('2d');
let vw = 0, vh = 0, dpr = 1, shakeX = 0, shakeY = 0, shakeUntil = 0, shakeAmp = 0;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, (() => { try { return localStorage.getItem('glimmer2-gfxlow') === 'true'; } catch (e) { return false; } })() ? 1 : (window.__dprCap || 2));
  vw = gameEl.clientWidth; vh = gameEl.clientHeight;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  lightCv.width = Math.max(1, Math.ceil(vw / 2)); lightCv.height = Math.max(1, Math.ceil(vh / 2));
}
new ResizeObserver(resize).observe(gameEl);
resize();
function shake(amp, ms) { shakeAmp = Math.max(shakeAmp, amp); shakeUntil = Math.max(shakeUntil, performance.now() + ms); }
function camera() {
  if (typeof TP !== 'undefined' && TP.on) return TP.cam();
  const zoom = clamp(Math.min(vw, vh) / 390, .9, 1.4) * (window.__zoom || 1), s = TS * zoom;
  let cx = me.x * s - vw / 2, cy = me.y * s - vh / 2;
  cx = MW * s > vw ? clamp(cx, 0, MW * s - vw) : (MW * s - vw) / 2;
  cy = MH * s > vh ? clamp(cy, 0, MH * s - vh) : (MH * s - vh) / 2;
  return { cx: cx + shakeX, cy: cy + shakeY, s, zoom };
}

// ================= Figuren =================
function drawKnight(X, Y, z, o, now) {
  const P = 2.2 * z;
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y));
  ell(ctx, 0, 0, 9 * z, 3.5 * z, 'rgba(0,0,0,.25)');
  if (o.dead) ctx.globalAlpha = .35;
  if (o.ghost) ctx.globalAlpha = .45;
  const dir = o.dir; if (dir === 3) ctx.scale(-1, 1);
  const f = o.moving ? Math.floor(now / 110) % 4 : 0, la = f === 1 ? 1 : 0, lb = f === 3 ? 1 : 0;
  const breathe = o.moving ? 0 : (Math.sin(now / 500 + (o.seed || 0)) > .6 ? -.5 : 0);
  const bob = (o.moving && f % 2 === 1) ? -1 : breathe;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
  const DY = o.dy || {}, DC = window.DYES || [];
  const A = DC[DY.a] || ARMOR[o.a] || ARMOR[0], Ad = shade(A, -.3), Hm = DC[DY.h] || HELM[o.h != null ? o.h : o.a] || HELM[0], Hd = shade(Hm, -.35), C = o.color, Cd = shade(C, -.3), S = DC[DY.s] || SHIELD[o.s] || SHIELD[0];
  const legC = o.l != null ? shade(ARMOR[o.l] || ARMOR[0], -.35) : '#4a3b2e', boot = o.f != null ? shade(HELM[o.f] || HELM[0], -.5) : '#2b2018';
  const Cp = o.c != null ? (DC[DY.c] || CAPE[o.c]) : null, Gl = o.g != null ? HELM[o.g] : null, flut = o.moving ? Math.sin(now / 90) * .8 : Math.sin(now / 700) * .3;
  const whirl = (now - (o.whirlAt || -1e9)) / 400;
  const sp = (now - o.swingAt) / 230, swinging = sp >= 0 && sp < 1, ease = 1 - Math.pow(1 - clamp(sp, 0, 1), 3);
  const face = dir === 0 ? Math.PI : dir === 2 ? 0 : Math.PI / 2;
  let ang = swinging ? face - 1.5 + 3 * ease : (dir === 0 ? .5 : dir === 2 ? -.5 : .7);
  if (whirl >= 0 && whirl < 1) ang = whirl * Math.PI * 4;
  const hand = dir === 0 ? [6, -8] : dir === 2 ? [-6, -8] : [3, -8];
  const sword = () => {
    if (o.noSword) return;
    ctx.save(); ctx.translate(hand[0] * P, (hand[1] + bob) * P); ctx.rotate(ang);
    const B = DC[DY.w] || BLADE[o.w] || BLADE[0];
    const bl = 9 + Math.min(3, (o.w || 0) * .5), bw = o.w >= 4 ? 1.5 : 1, gw = o.w >= 2 ? 4 : 3;
    if (o.w >= 3) { ctx.fillStyle = o.w === 4 ? 'rgba(255,140,60,.35)' : o.w >= 6 ? 'rgba(200,150,255,.4)' : 'rgba(120,200,255,.35)'; ctx.fillRect(-(bw / 2 + 1) * P, -(bl + 2.5) * P, (bw + 2) * P, (bl + 2) * P); }
    ctx.fillStyle = B; ctx.fillRect(-bw / 2 * P, -(bl + 1) * P, bw * P, bl * P); ctx.fillRect(-bw / 4 * P, -(bl + 1.8) * P, bw / 2 * P, P); ctx.fillStyle = shade(B, .45); ctx.fillRect(-bw / 2 * P, -(bl + 1) * P, bw / 2 * P, bl * P); ctx.fillStyle = shade(B, -.25); ctx.fillRect((bw / 2 - .25) * P, -(bl + 1) * P, .25 * P, bl * P);
    if (o.w >= 5) { ctx.fillStyle = 'rgba(255,255,255,.85)'; const gp = ((now / 600) % 1) * bl; ctx.fillRect(-bw / 2 * P, -(1.5 + gp) * P, bw * P, .6 * P); }
    ctx.fillStyle = '#d9b44a'; ctx.fillRect(-gw / 2 * P, -1.2 * P, gw * P, P); ctx.fillStyle = '#fff0a8'; ctx.fillRect(-gw / 2 * P, -1.2 * P, gw * P, .35 * P); ctx.fillStyle = '#5a3a1f'; ctx.fillRect(-.5 * P, -.2 * P, P, 2 * P);
    if (o.w >= 4) { ctx.fillStyle = o.w === 4 ? '#ff7a3a' : o.w >= 6 ? '#c08aff' : '#7fe0ff'; ctx.fillRect(-.6 * P, 1.6 * P, 1.2 * P, 1.1 * P); }
    ctx.restore();
  };
  const trail = () => {
    if (!swinging) return;
    ctx.strokeStyle = `rgba(255,255,255,${.8 * (1 - sp)})`; ctx.lineWidth = 3.5 * z; ctx.beginPath();
    ctx.arc(hand[0] * P, hand[1] * P, 10 * P, face - 1.5 - Math.PI / 2, face - 1.5 + 3 * ease - Math.PI / 2); ctx.stroke();
  };
  const legs = (x1, x2, w) => { r(x1, -6, w, 6 - la, legC); r(x2, -6, w, 6 - lb, legC); r(x1, -6, .5, 5 - la, shade(legC, .18)); r(x2, -6, .5, 5 - lb, shade(legC, .18)); r(x1, -4 - la, w, 1, shade(legC, .3)); r(x2, -4 - lb, w, 1, shade(legC, .3)); r(x1, -1.5 - la, w, 1.5, boot); r(x2, -1.5 - lb, w, 1.5, boot); r(x1, -1.5 - la, w, .5, shade(boot, .35)); r(x2, -1.5 - lb, w, .5, shade(boot, .35)); };
  if (dir === 0) {
    if (Cp) { ctx.translate(0, bob * P); r(-6, -13, 12, 11 + flut, shade(Cp, -.25)); r(-6, -13, 1, 11 + flut, shade(Cp, -.45)); r(5, -13, 1, 11 + flut, shade(Cp, -.45)); ctx.translate(0, -bob * P); }
    legs(-4, 1, 3);
    ctx.translate(0, bob * P);
    r(-5, -13, 10, 7, A); r(-5, -13, 10, 1, shade(A, .25)); r(-3, -13, 6, 8, C); r(-3, -6, 6, 1, Cd); r(-5, -7, 10, 1, '#3b2a1a'); r(-1, -7, 2, 1, '#d9b44a');
    r(-7, -12, 2, 5, Ad); r(5, -12, 2, 5, Ad); if (Gl) { r(-7, -8, 2, 2, Gl); r(5, -8, 2, 2, Gl); }
    r(-4, -20, 8, 7, Hm); r(-3, -21, 6, 1, Hm); r(-4, -20, 8, 1, shade(Hm, .3)); r(-3, -17, 6, 1, '#151515'); r(-1, -16, 2, 2, '#151515');
    r(-1, -23, 2, 2, C); r(0, -24, 2, 1, C);
    r(-3, -12.5, .5, 7, shade(C, .25)); r(2.5, -12.5, .5, 7, Cd); r(-.5, -12, 1, 1, '#d9b44a'); r(-1.5, -11, 3, 1, '#d9b44a'); r(-.5, -10, 1, 1, '#d9b44a'); r(-.5, -11, 1, 1, shade(C, .3)); r(-5, -13, 2, 1.5, shade(A, .35)); r(3, -13, 2, 1.5, shade(A, .1));
    r(-7.5, -13, 3, 2, A); r(4.5, -13, 3, 2, A); r(-7.5, -13, 3, .5, shade(A, .45)); r(4.5, -13, 3, .5, shade(A, .3)); r(-7.5, -11.5, 3, .5, Ad); r(4.5, -11.5, 3, .5, Ad);
    r(-4, -20, 1, 7, shade(Hm, .15)); r(3, -20, 1, 7, Hd); r(-3, -15, 6, .5, Hd); r(-3.5, -19, .5, .5, shade(Hm, .5)); r(3, -19, .5, .5, Hd); r(-2.5, -17.5, 5, .5, shade(Hm, .45));
    r(-10, -12, 4, 6, S); r(-10, -12, 4, 1, shade(S, .3)); r(-9, -6, 2, 1, S); r(-10, -12, .5, 6, shade(S, -.35)); r(-6.5, -12, .5, 6, shade(S, -.35)); r(-9, -10, 2, 2, C); r(-9, -10, 1, 1, shade(C, .35));
    ctx.translate(0, -bob * P);
    sword(); trail();
  } else if (dir === 2) {
    sword(); trail();
    legs(-4, 1, 3);
    ctx.translate(0, bob * P);
    r(-5, -13, 10, 7, A); r(-7, -12, 2, 5, Ad); r(5, -12, 2, 5, Ad);
    r(-4, -13, 8, 9, C); r(-4, -5, 8, 1, Cd);
    r(-4, -20, 8, 7, Hm); r(-3, -21, 6, 1, Hm); r(-4, -15, 8, 2, Hd); r(-4, -20, 1, 5, shade(Hm, .15)); r(3, -20, 1, 5, Hd); r(-.5, -21, 1, 6, shade(Hm, .3)); r(-5, -9, 10, 1, '#3b2a1a'); r(-7.5, -13, 3, 2, A); r(4.5, -13, 3, 2, A); r(-7.5, -13, 3, .5, shade(A, .4)); r(4.5, -13, 3, .5, shade(A, .4));
    r(-1, -23, 2, 2, C); r(-2, -24, 2, 1, C);
    if (Cp) { r(-5, -14, 10, 12 + flut, Cp); r(-5, -14, 10, 1, shade(Cp, .25)); r(-1, -13, 2, 11 + flut, shade(Cp, -.15)); r(-5, -3 + flut, 10, 1, shade(Cp, -.3)); }
    r(6, -12, 4, 6, S); r(7, -10, 2, 2, C);
    ctx.translate(0, -bob * P);
  } else {
    if (Cp) { ctx.translate(0, bob * P); r(-5 - flut, -13, 3, 11, shade(Cp, -.2)); r(-6 - flut * 1.6, -4, 3, 3 + flut, shade(Cp, -.35)); ctx.translate(0, -bob * P); }
    ctx.translate(0, bob * P); r(-6, -12, 3, 6, S); r(-6, -12, 3, 1, shade(S, .3)); ctx.translate(0, -bob * P);
    legs(-2, 1, 2);
    ctx.translate(0, bob * P);
    r(-3, -13, 7, 7, A); r(-3, -13, 7, 1, shade(A, .25)); r(-1, -13, 3, 8, C); r(-3, -7, 7, 1, '#3b2a1a');
    r(-3, -20, 7, 7, Hm); r(-2, -21, 5, 1, Hm); r(-3, -20, 7, 1, shade(Hm, .3)); r(1, -17, 3, 1, '#151515'); r(-3, -20, 1, 7, Hd); r(3, -16, 1, 2, '#151515'); r(-1, -15, 4, .5, Hd); r(-1.5, -18, .5, .5, shade(Hm, .5));
    r(-3, -13, 7, .5, shade(A, .4)); r(3.5, -13, .5, 6, Ad); r(-1, -11, 3, .5, shade(C, .25)); r(-1, -12, 3, 1.5, A); r(-1, -12, 3, .5, shade(A, .4));
    r(-3, -23, 2, 2, C); r(-4, -24, 2, 1, C);
    r(0, -12, 2, 5, Ad); if (Gl) r(0, -8, 2, 2, Gl);
    ctx.translate(0, -bob * P);
    sword(); trail();
  }
  // Zierde nach Ausrüstungsstufe: Helmflügel, Schulterplatten, Aura
  const th = o.h != null ? o.h : o.a, ta = o.a || 0;
  if (!o.dead && (th >= 3 || ta >= 4)) {
    ctx.translate(0, bob * P);
    if (th >= 3) { const hc = shade(Hm, .4); if (dir === 0 || dir === 2) { r(-6, -21, 2, 3, hc); r(-7, -23, 1, 3, hc); r(4, -21, 2, 3, hc); r(6, -23, 1, 3, hc); if (th >= 5) { r(-8, -25, 1, 3, '#ffe27a'); r(7, -25, 1, 3, '#ffe27a'); } } else { r(-4, -22, 2, 3, hc); r(-5, -24, 1, 3, hc); if (th >= 5) r(-6, -26, 1, 3, '#ffe27a'); } }
    if (ta >= 4 && (dir === 0 || dir === 2)) { r(-8.5, -14.5, 4, 1.5, shade(A, .5)); r(4.5, -14.5, 4, 1.5, shade(A, .5)); r(-9, -15.5, 1, 1.5, shade(A, .65)); r(8, -15.5, 1, 1.5, shade(A, .65)); }
    if ((th >= 6 || ta >= 6) && typeof glowSprite === 'function') { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (.3 + .12 * Math.sin(now / 300)); ctx.drawImage(glowSprite(ta >= 6 ? '190,150,255' : '255,220,130', .3), -15 * P, -27 * P, 30 * P, 30 * P); ctx.globalAlpha = ga; }
    ctx.translate(0, -bob * P);
  }
  ctx.restore();
}
function drawPortrait() {
  const saved = ctx; ctx = faceCtx;
  faceCtx.setTransform(1, 0, 0, 1, 0, 0); faceCtx.clearRect(0, 0, 40, 40); faceCtx.imageSmoothingEnabled = false;
  drawKnight(20, 44, .78, { ...gearLook(), dir: 0, color: me.color, a: me.eq.a ? me.eq.a.t : 0, w: me.eq.w ? me.eq.w.t : 0, s: me.eq.s ? me.eq.s.t : 0, moving: false, swingAt: -1e9, noSword: true }, 0);
  ctx = saved;
}
function drawHorse(X, Y, z, face, moving, now) {
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y)); if (face < 0) ctx.scale(-1, 1);
  ell(ctx, 0, 0, 14 * z, 3.5 * z, 'rgba(0,0,0,.25)');
  const f = moving ? Math.floor(now / 90) % 4 : 0, bob = moving && f % 2 ? -1.5 * z : 0, B = '#8a5a32', Bd = '#6b4325';
  ctx.fillStyle = Bd; for (const [lx, o2] of [[-10, f === 1], [-6, f === 3], [5, f === 3], [9, f === 1]]) ctx.fillRect(lx * z, -9 * z, 2.4 * z, (9 - (o2 ? 2 : 0)) * z);
  ctx.fillStyle = '#2b2018'; for (const lx of [-10, -6, 5, 9]) ctx.fillRect(lx * z, -1.5 * z, 2.4 * z, 1.5 * z);
  ctx.translate(0, bob);
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 3 * z; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12 * z, -14 * z); ctx.quadraticCurveTo(-17 * z, -12 * z + Math.sin(now / 150) * 2 * z, -16 * z, -6 * z); ctx.stroke();
  ell(ctx, 0, -13 * z, 13 * z, 5.5 * z, B);
  ctx.fillStyle = B; ctx.beginPath(); ctx.moveTo(8 * z, -16 * z); ctx.lineTo(13 * z, -26 * z); ctx.lineTo(17 * z, -25 * z); ctx.lineTo(13 * z, -13 * z); ctx.closePath(); ctx.fill();
  ell(ctx, 16 * z, -25 * z, 5 * z, 2.8 * z, B); ctx.fillStyle = '#3a2416'; ctx.fillRect(10 * z, -27 * z, 2 * z, 10 * z); ctx.fillRect(19.5 * z, -25 * z, 1.5 * z, 1.2 * z);
  tri(ctx, 13 * z, -28 * z, 14 * z, -31 * z, 15 * z, -28 * z, Bd);
  ctx.fillStyle = '#8c3a2f'; ctx.fillRect(-5 * z, -19 * z, 10 * z, 5 * z); ctx.fillStyle = '#d9b44a'; ctx.fillRect(-5 * z, -15 * z, 10 * z, 1 * z);
  ctx.restore();
}
function drawPeasant(X, Y, z, o, now) {
  const P = 2.1 * z; ctx.save(); ctx.translate(Math.round(X), Math.round(Y));
  ell(ctx, 0, 0, 8 * z, 3 * z, 'rgba(0,0,0,.25)');
  if (o.face < 0) ctx.scale(-1, 1);
  const f = o.moving ? Math.floor(now / 130) % 4 : 0, la = f === 1 ? 1 : 0, lb = f === 3 ? 1 : 0, bob = (o.moving && f % 2) ? -1 : 0;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
  const skin = '#e8b98a';
  r(-3, -6, 2, 6 - la, '#4a3b2e'); r(1, -6, 2, 6 - lb, '#4a3b2e'); r(-3, -1.5 - la, 2, 1.5, '#2b2018'); r(1, -1.5 - lb, 2, 1.5, '#2b2018');
  ctx.translate(0, bob * P);
  r(-4, -13, 8, 8, o.col); r(-4, -13, 8, 1, shade(o.col, .25)); r(-4, -7, 8, 1, '#3b2a1a');
  if (o.apron) r(-3, -12, 6, 7, '#6b4a2b');
  if (o.robe) { r(-5, -13, 10, 13, o.col); r(-1, -13, 2, 13, '#d9b44a'); }
  r(-5, -12, 1, 5, shade(o.col, -.25)); r(4, -12, 1, 5, shade(o.col, -.25)); r(-5, -7, 1, 1, skin); r(4, -7, 1, 1, skin);
  r(-4, -13, 1, 6, shade(o.col, .15)); r(3, -13, 1, 6, shade(o.col, -.2)); r(-1, -12, .5, 4, shade(o.col, -.25));
  r(-3, -19, 6, 6, skin); r(2, -19, 1, 6, '#d39a6a'); r(-3, -14, 6, .5, '#d39a6a'); r(-3, -20, 6, 2, o.hair); r(-3, -20, 6, .5, shade(o.hair, .35)); r(-3, -19, 1, 3, o.hair); r(-1, -17, 1, 1, '#222'); r(1, -17, 1, 1, '#222'); r(-1, -17, .5, .5, '#fff'); r(1, -17, .5, .5, '#fff'); r(-.5, -15.5, 1.5, .5, '#b5705a'); r(-2.5, -16, 1, .5, 'rgba(230,120,110,.5)'); r(1.5, -16, 1, .5, 'rgba(230,120,110,.5)');
  if (o.hat) { r(-5, -20, 10, 2, '#5a3a1f'); r(-3, -24, 6, 4, '#5a3a1f'); r(-3, -21, 6, 1, '#d9b44a'); }
  if (o.beard) r(-3, -15, 6, 2, o.hair);
  if (o.hammer) { const hit = Math.sin(now / 240) > .7; ctx.save(); ctx.translate(5 * P, -9 * P); ctx.rotate(hit ? 1.3 : -.4); r(-.5, -6, 1, 6, '#6b4a2b'); r(-2, -8, 4, 2, '#4b5057'); ctx.restore(); }
  ctx.restore();
}
function drawNpc(n, X, Y, z, now) {
  if (n.kind === 'merchant') drawPeasant(X, Y, z, { col: '#6d4c8f', hair: '#3a2416', robe: true, hat: true, face: 1 }, now);
  else if (n.kind === 'smith') drawPeasant(X, Y, z, { col: '#5f6b75', hair: '#2b1d12', apron: true, beard: true, hammer: true, face: -1 }, now);
  else if (n.kind === 'scout') drawKnight(X, Y, z, { dir: 0, color: ['#27ae60', '#e67e22', '#6c5ce7', '#7f8c8d'][n.camp] || '#27ae60', a: 1, w: 1, s: 1, moving: false, swingAt: -1e9, seed: n.camp }, now);
  else drawKnight(X, Y, z, { dir: 0, color: '#c0392b', a: 2, w: 2, s: 2, moving: false, swingAt: -1e9, seed: 3 }, now);
}
function drawFox(X, Y, z, face, moving, now) {
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y)); if (face < 0) ctx.scale(-1, 1);
  ell(ctx, 0, 0, 6 * z, 2 * z, 'rgba(0,0,0,.22)');
  const hop = moving ? -Math.abs(Math.sin(now / 85)) * 2.5 * z : 0; ctx.translate(0, hop);
  const st = moving ? Math.floor(now / 90) % 2 : 0;
  ctx.fillStyle = '#7a3a12'; ctx.fillRect(-4 * z, -3 * z, 1.5 * z, (3 - st) * z); ctx.fillRect(3 * z, -3 * z, 1.5 * z, (2 + st) * z);
  ell(ctx, -8 * z, -6 * z + Math.sin(now / 200) * z, 4.5 * z, 2.6 * z, '#e07b2a'); ell(ctx, -11.5 * z, -6.5 * z + Math.sin(now / 200) * z, 2 * z, 1.7 * z, '#fff');
  ell(ctx, 0, -5 * z, 6 * z, 3.4 * z, '#e07b2a'); ell(ctx, 1 * z, -4 * z, 3.5 * z, 1.8 * z, '#f6e2c8');
  circ(ctx, 6 * z, -8 * z, 3.2 * z, '#e07b2a'); tri(ctx, 8 * z, -9 * z, 11 * z, -7.5 * z, 8 * z, -6.5 * z, '#e07b2a'); circ(ctx, 11 * z, -7.5 * z, .9 * z, '#222');
  tri(ctx, 4 * z, -10 * z, 5 * z, -14 * z, 7 * z, -10.5 * z, '#b85a1a'); tri(ctx, 6.5 * z, -10.5 * z, 8 * z, -14 * z, 9 * z, -10 * z, '#b85a1a');
  ctx.fillStyle = '#222'; ctx.fillRect(7 * z, -9 * z, z, z);
  ctx.restore();
}

function drawSpider(z, now, m, k, col) {
  const step = Math.sin(now / 70 + m.sp) * 1.5;
  ctx.strokeStyle = shade(col, -.35); ctx.lineWidth = 1.5 * z * Math.min(k, 1.8);
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
    const lx = (-3 + i * 2) * z * k, s2 = (i % 2 ? step : -step) * z * k * .3;
    ctx.beginPath(); ctx.moveTo(lx, -5 * z * k); ctx.lineTo(lx + sd * 4 * z * k, -9 * z * k + s2); ctx.lineTo(lx + sd * 7 * z * k, 0); ctx.stroke();
  }
  ell(ctx, -3 * z * k, -6 * z * k, 6 * z * k, 4.5 * z * k, col); ell(ctx, 4 * z * k, -6 * z * k, 3.5 * z * k, 3 * z * k, shade(col, .1));
  ctx.fillStyle = '#ff3a3a'; for (const [ex, ey] of [[5, -7.5], [6.5, -7], [5.5, -6]]) ctx.fillRect(ex * z * k, ey * z * k, 1.2 * z * k, 1.2 * z * k);
  ctx.fillStyle = shade(col, .3); ctx.fillRect(-5 * z * k, -9 * z * k, 4 * z * k, 1 * z * k);
}
function drawMonster(m, X, Y, z, now) {
  const elite = !!m.elite, sc = elite ? 1.25 : 1, frozen = m.frozenUntil && now < m.frozenUntil || m.frozen;
  if (elite) { ctx.save(); ctx.globalAlpha = .35 + .15 * Math.sin(now / 200); ell(ctx, X, Y - 6 * z, 18 * z, 12 * z, '#ffd23a'); ctx.restore(); }
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y)); if (elite) ctx.scale(sc, sc);
  const lunging = now - m.lunge < 300;
  const tnow = frozen ? 0 : now;
  if (m.t === 6) {
    const D = z * 2.4; ell(ctx, 0, 0, 22 * D, 6 * D, 'rgba(0,0,0,.3)');
    ctx.scale(m.face < 0 ? -1 : 1, 1);
    const flap = Math.sin(tnow / 200) * 4;
    tri(ctx, -2 * D, -18 * D, -18 * D, (-32 + flap) * D, -6 * D, -10 * D, '#6e1f19');
    ctx.strokeStyle = '#a3312a'; ctx.lineWidth = 4 * D; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8 * D, -9 * D); ctx.quadraticCurveTo(-20 * D, -6 * D, -24 * D, -14 * D); ctx.stroke();
    ctx.fillStyle = '#a3312a'; ctx.fillRect(-7 * D, -6 * D, 4 * D, 6 * D); ctx.fillRect(4 * D, -6 * D, 4 * D, 6 * D);
    ell(ctx, 0, -11 * D, 12 * D, 8 * D, '#c0392b'); ell(ctx, 2 * D, -8 * D, 8 * D, 4 * D, '#f0b27a');
    ell(ctx, 9 * D, -17 * D, 4 * D, 7 * D, '#c0392b'); ell(ctx, 13 * D, -23 * D, 6.5 * D, 4.5 * D, '#c0392b');
    tri(ctx, 10 * D, -26 * D, 7 * D, -32 * D, 13 * D, -27 * D, '#f3e2c0'); tri(ctx, 14 * D, -27 * D, 13 * D, -33 * D, 17 * D, -27 * D, '#f3e2c0');
    ctx.fillStyle = '#ffde59'; ctx.fillRect(14 * D, -25 * D, 2 * D, 1.5 * D);
    tri(ctx, 0, -18 * D, 16 * D, (-34 + flap) * D, 8 * D, -10 * D, '#8e2a22');
    if (lunging) { const gr = ctx.createLinearGradient(18 * D, 0, 52 * D, 0); gr.addColorStop(0, 'rgba(255,230,120,.95)'); gr.addColorStop(.5, 'rgba(255,140,40,.8)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(18 * D, -22 * D); ctx.lineTo(52 * D, -34 * D); ctx.lineTo(52 * D, -8 * D); ctx.closePath(); ctx.fill(); }
  } else if (m.t === 0 || m.t === 7) {
    const k = m.t === 7 ? 2.6 : 1, sq = 1 + Math.sin(tnow / (m.t === 7 ? 260 : 180) + m.sp) * .08;
    ell(ctx, 0, 0, 9 * z * k, 3 * z * k, 'rgba(0,0,0,.25)');
    const body = elite ? '#d9c24a' : '#4fb85c', light = elite ? '#f0dc6a' : '#5fcf6a';
    ell(ctx, 0, -6 * z * k, 10 * z * sq * k, 8 * z / sq * k, body); ell(ctx, 0, -7 * z * k, 9 * z * sq * k, 7 * z / sq * k, light); ell(ctx, -3 * z * k, -10 * z * k, 3 * z * k, 2 * z * k, 'rgba(255,255,255,.6)');
    ctx.fillStyle = '#1b2a1d'; ctx.fillRect((-4 + (m.face || 1)) * z * k, -9 * z * k, 2 * z * k, 3 * z * k); ctx.fillRect((2 + (m.face || 1)) * z * k, -9 * z * k, 2 * z * k, 3 * z * k);
    if (m.t === 7) { const cy = -13.5 * z * k / sq; ctx.fillStyle = '#e8c547'; ctx.beginPath(); ctx.moveTo(-9 * z, cy); ctx.lineTo(-9 * z, cy - 10 * z); ctx.lineTo(-4.5 * z, cy - 5 * z); ctx.lineTo(0, cy - 12 * z); ctx.lineTo(4.5 * z, cy - 5 * z); ctx.lineTo(9 * z, cy - 10 * z); ctx.lineTo(9 * z, cy); ctx.closePath(); ctx.fill(); circ(ctx, 0, cy - 4 * z, 2 * z, '#c0392b'); }
  } else if (m.t === 1) {
    ell(ctx, 0, 0, 12 * z, 3 * z, 'rgba(0,0,0,.25)'); ctx.scale(m.face < 0 ? -1 : 1, 1);
    const st = Math.floor(tnow / 100) % 2, fur = elite ? '#c9b06a' : '#7d8590', furD = elite ? '#9a8448' : '#5c636c';
    ctx.fillStyle = furD; for (const [lx, o2] of [[-8, st], [-4, 1 - st], [3, st], [7, 1 - st]]) ctx.fillRect(lx * z, -6 * z, 2 * z, (6 - o2) * z);
    ctx.strokeStyle = fur; ctx.lineWidth = 3 * z; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10 * z, -10 * z); ctx.lineTo(-16 * z, (lunging ? -12 : -15) * z); ctx.stroke();
    ell(ctx, 0, -9 * z, 11 * z, 5.5 * z, fur); ell(ctx, 0, -7 * z, 8 * z, 3 * z, '#a3a9b1');
    const hx = lunging ? 13 : 10;
    circ(ctx, hx * z, -13 * z, 5 * z, fur); ctx.fillStyle = fur; ctx.fillRect((hx + 3) * z, -13 * z, 5 * z, 3 * z);
    tri(ctx, (hx - 3) * z, -16 * z, (hx - 2) * z, -21 * z, hx * z, -17 * z, furD); tri(ctx, (hx + 1) * z, -16 * z, (hx + 2) * z, -21 * z, (hx + 3) * z, -16 * z, furD);
    ctx.fillStyle = '#ffd23a'; ctx.fillRect((hx + 1) * z, -14 * z, 2 * z, 1.5 * z);
  } else if (m.t === 2) {
    ell(ctx, 0, 0, 12 * z, 3 * z, 'rgba(0,0,0,.25)'); ctx.scale(m.face < 0 ? -1 : 1, 1);
    const shell = elite ? '#3a2a5a' : '#c7772f', shellL = elite ? '#5a4a8a' : '#de9150', tl = lunging ? 4 : 0;
    for (const [tx, ty, rr] of [[-8, -6, 3.2], [-12, -11, 3], [-12 + tl, -16, 2.8], [-8 + tl * 1.5, -20, 2.6]]) circ(ctx, tx * z, ty * z, rr * z, shell);
    tri(ctx, (-5 + tl * 1.5) * z, -21 * z, (-3 + tl * 2) * z, -17 * z, (-7 + tl * 1.5) * z, -18 * z, '#3a2210');
    ell(ctx, 0, -5 * z, 8 * z, 4.5 * z, shell); ell(ctx, 0, -6 * z, 6 * z, 2.5 * z, shellL);
    ell(ctx, 10 * z, -7 * z, 3.5 * z, 2.5 * z, shell); ell(ctx, 10 * z, -2 * z, 3.5 * z, 2.5 * z, shell);
  } else if (m.t === 3) {
    const hop = lunging ? -4 : Math.abs(Math.sin(tnow / 300 + m.sp)) * -1.5;
    ell(ctx, 0, 0, 11 * z, 3 * z, 'rgba(0,0,0,.25)'); ctx.translate(0, hop * z);
    const skin = elite ? '#8f4f9a' : '#6f8f3a';
    ell(ctx, 0, -6 * z, 11 * z, 7 * z, skin); ell(ctx, 0, -4 * z, 8 * z, 3.5 * z, '#c9c77a');
    circ(ctx, -5 * z, -12 * z, 3 * z, '#e3d34a'); circ(ctx, 5 * z, -12 * z, 3 * z, '#e3d34a');
    ctx.fillStyle = '#111'; ctx.fillRect(-5.5 * z, -13 * z, 1.5 * z, 2.5 * z); ctx.fillRect(4.5 * z, -13 * z, 1.5 * z, 2.5 * z);
  } else if (m.t === 4 || m.t === 5 || m.t === 8) {
    const ork = m.t === 5, lord = m.t === 8, P = (ork ? 2.4 : lord ? 4.4 : 2) * z;
    ell(ctx, 0, 0, (ork ? 11 : lord ? 20 : 8) * z, 3 * z * (lord ? 2 : 1), 'rgba(0,0,0,.25)');
    ctx.scale(m.face < 0 ? -1 : 1, 1);
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
    const st = Math.floor(tnow / 140) % 2;
    if (!ork) {
      const B = elite ? '#e8d27a' : '#e8e2cf';
      if (lord) { r(-5, -14, 11, 14, '#4a2a6a'); r(-5, -14, 11, 1, '#7a4aa8'); }
      r(-3, -7, 1, 7 - st, B); r(2, -7, 1, 6 + st, B); r(-3, -8, 6, 1, B); r(0, -14, 1, 6, B);
      r(-3, -13, 7, 1, B); r(-3, -11, 7, 1, B); r(-2, -9, 5, 1, B); r(-5, -13, 1, 6, B);
      r(-3, -20, 7, 6, B); r(-2, -18, 2, 2, '#1a1a1a'); r(1, -18, 2, 2, '#1a1a1a'); r(-2, -15, 5, 1, '#bdb6a2');
      if (DI.night || lord || scene === 'dungeon') { r(-2, -18, 1, 1, lord ? '#c070ff' : '#5ff0ff'); r(1, -18, 1, 1, lord ? '#c070ff' : '#5ff0ff'); }
      if (lord) { ctx.fillStyle = '#e8c547'; ctx.beginPath(); ctx.moveTo(-3 * P, -20 * P); ctx.lineTo(-3 * P, -23 * P); ctx.lineTo(-1.5 * P, -21.5 * P); ctx.lineTo(.5 * P, -23.5 * P); ctx.lineTo(2.5 * P, -21.5 * P); ctx.lineTo(4 * P, -23 * P); ctx.lineTo(4 * P, -20 * P); ctx.fill(); }
      ctx.save(); ctx.translate(5 * P, -10 * P); ctx.rotate(lunging ? 1.6 : .3); r(-.5, -8, 1, 8, lord ? '#9a7ad0' : '#9a7b5c'); r(-1.5, -.5, 3, 1, '#5a4a3a'); ctx.restore();
      r(5, -13, 1, 4, B);
    } else {
      const SK = elite ? '#8f6a3f' : '#5f8f3f';
      r(-4, -7, 3, 7 - st, '#4a3324'); r(1, -7, 3, 6 + st, '#4a3324');
      r(-6, -16, 12, 9, SK); r(-5, -15, 10, 7, '#6b4a2b'); r(-5, -9, 10, 1, '#3b2a1a'); r(-8, -15, 2, 7, SK);
      r(-4, -23, 8, 7, SK); r(-3, -20, 2, 1, '#e33'); r(1, -20, 2, 1, '#e33'); r(-3, -17, 1, 2, '#fff'); r(2, -17, 1, 2, '#fff');
      ctx.save(); ctx.translate(7 * P, -12 * P); ctx.rotate(lunging ? 1.4 : -.2); r(-1.5, -10, 3, 10, '#7a5230'); r(-2, -11, 4, 3, '#5e3f25'); ctx.restore();
      r(6, -15, 2, 7, SK);
    }
  } else if (m.t === 9) {
    const D = z * 2.6; ell(ctx, 0, 0, 16 * D, 4 * D, 'rgba(0,0,0,.35)'); ctx.scale(m.face < 0 ? -1 : 1, 1);
    const glow = `rgba(255,${120 + 60 * Math.sin(tnow / 200) | 0},40,1)`, rock = '#3d3634', rockL = '#57504c';
    ctx.fillStyle = rock; ctx.fillRect(-7 * D, -8 * D, 5 * D, 8 * D); ctx.fillRect(2 * D, -8 * D, 5 * D, 8 * D);
    ctx.beginPath(); ctx.moveTo(-11 * D, -8 * D); ctx.lineTo(-9 * D, -24 * D); ctx.lineTo(9 * D, -25 * D); ctx.lineTo(12 * D, -8 * D); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rockL; ctx.fillRect(-8 * D, -24 * D, 10 * D, 3 * D);
    ctx.fillStyle = rock; ctx.fillRect(-15 * D, (lunging ? -26 : -22) * D, 5 * D, 14 * D); ctx.fillRect(11 * D, (lunging ? -28 : -22) * D, 5 * D, 14 * D);
    ctx.fillRect(-4 * D, -32 * D, 9 * D, 8 * D);
    ctx.strokeStyle = glow; ctx.lineWidth = 1.2 * D; ctx.beginPath(); ctx.moveTo(-6 * D, -20 * D); ctx.lineTo(-2 * D, -15 * D); ctx.lineTo(-5 * D, -11 * D); ctx.moveTo(4 * D, -22 * D); ctx.lineTo(6 * D, -16 * D); ctx.lineTo(3 * D, -12 * D); ctx.moveTo(-13 * D, -18 * D); ctx.lineTo(-12 * D, -14 * D); ctx.stroke();
    ctx.fillStyle = glow; ctx.fillRect(-2 * D, -29 * D, 2 * D, 1.5 * D); ctx.fillRect(2 * D, -29 * D, 2 * D, 1.5 * D);
  } else if (m.t === 10) {
    const fl = Math.sin(tnow / 60) * z; ell(ctx, 0, 0, 7 * z, 2.5 * z, 'rgba(0,0,0,.25)'); ctx.scale(m.face < 0 ? -1 : 1, 1);
    ctx.save(); ctx.globalAlpha = .5; ell(ctx, 0, -9 * z, 9 * z, 10 * z + fl, '#ff7a2a'); ctx.restore();
    ell(ctx, 0, -7 * z, 5 * z, 6 * z, elite ? '#8a2ad0' : '#c0301a'); circ(ctx, 1 * z, -14 * z, 4 * z, elite ? '#8a2ad0' : '#c0301a');
    tri(ctx, -2 * z, -17 * z, -3 * z, -21 * z, 0, -17.5 * z, '#2a1a1a'); tri(ctx, 2 * z, -17.5 * z, 4 * z, -21 * z, 4 * z, -16.5 * z, '#2a1a1a');
    ctx.fillStyle = '#ffde59'; ctx.fillRect(1 * z, -15 * z, 1.5 * z, 1.5 * z); ctx.fillRect(3.5 * z, -15 * z, 1.5 * z, 1.5 * z);
    ctx.strokeStyle = '#2a1a1a'; ctx.lineWidth = 1.2 * z; ctx.beginPath(); ctx.moveTo(-4 * z, -5 * z); ctx.quadraticCurveTo(-9 * z, -4 * z, -8 * z, -10 * z + fl); ctx.stroke();
  } else if (m.t === 11 || m.t === 12) {
    const k = m.t === 12 ? 2.4 : 1;
    ell(ctx, 0, 0, 9 * z * k, 2.5 * z * k, 'rgba(0,0,0,.25)'); ctx.scale(m.face < 0 ? -1 : 1, 1);
    drawSpider(z, tnow, m, k, elite ? '#8a6a2a' : m.t === 12 ? '#4a1f5a' : '#3a2f45');
    if (m.t === 12) { ctx.fillStyle = '#e8c547'; ctx.fillRect(-6 * z * k, -11 * z * k, 4 * z * k, 1.2 * z * k); ctx.fillStyle = '#c0392b'; ctx.fillRect(-4.5 * z * k, -6.5 * z * k, 3 * z * k, 1.5 * z * k); }
  }
  ctx.restore();
  const big = BOSS(m.t), top = MT[m.t].top * z * sc;
  if (frozen) { ctx.save(); ctx.globalAlpha = .45; ell(ctx, X, Y - top * .4, (big ? 30 : 12) * z, (big ? 26 : 12) * z, '#9fdcff'); ctx.restore(); ctx.fillStyle = '#e8f8ff'; for (let k = 0; k < 4; k++) ctx.fillRect(X + (k - 1.5) * 6 * z, Y - top * .5 + (k % 2) * 6 * z, 2 * z, 5 * z); }
  if (now - (m.hitAt || 0) < 110) { ctx.save(); ctx.globalAlpha = .55; ell(ctx, X, Y - top * .45, (big ? 30 : 11) * z * sc, (big ? 22 : 10) * z * sc, '#fff'); ctx.restore(); }
  if (m.alertAt && now - m.alertAt < 900) { ctx.font = `700 ${18 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.fillStyle = '#ff5a3a'; const yy = Y - top - 14 * z; ctx.strokeText('!', X, yy); ctx.fillText('!', X, yy); }
  if (m.hpPct < 100 || big || elite) {
    const bw = (big ? 80 : 26) * z, by = Y - top - (big ? 8 : 4) * z;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - bw / 2 - 1, by - 1, bw + 2, 5 * z + 2);
    ctx.fillStyle = m.hpPct > 50 ? '#7bd35b' : m.hpPct > 25 ? '#f0c040' : '#e5533f'; ctx.fillRect(X - bw / 2, by, bw * clamp(m.hpPct, 0, 100) / 100, 5 * z);
    if (big || elite) { const lbl = big ? MT[m.t].name : (window.eliteTag ? window.eliteTag(m) : 'Champion: ') + MT[m.t].name; ctx.font = `700 ${(big ? 13 : 11) * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = big ? '#ffb27a' : '#ffd23a'; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.lineWidth = 3; ctx.strokeText(lbl, X, by - 4 * z); ctx.fillText(lbl, X, by - 4 * z); }
  }
}
function drawChest(c, X, Y, z, open) {
  const s = TS * z, gold = c.tier >= 4 || c.boss;
  ctx.save(); ctx.translate(X, Y);
  ell(ctx, s / 2, s * .85, s * .38, s * .1, 'rgba(0,0,0,.25)');
  const body = gold ? '#b8862b' : '#8a5a2b', lid = gold ? '#d9a63a' : '#a66b33', trim = gold ? '#fff0b0' : '#d9b44a';
  ctx.fillStyle = body; ctx.fillRect(s * .16, s * .45, s * .68, s * .38);
  if (open) { ctx.fillStyle = '#2a1a0e'; ctx.fillRect(s * .2, s * .38, s * .6, s * .1); ctx.fillStyle = lid; ctx.fillRect(s * .16, s * .18, s * .68, s * .2); }
  else { ctx.fillStyle = lid; ctx.fillRect(s * .16, s * .3, s * .68, s * .17); ctx.fillStyle = trim; ctx.fillRect(s * .45, s * .42, s * .1, s * .12); }
  ctx.fillStyle = trim; ctx.fillRect(s * .16, s * .45, s * .68, s * .04);
  if (!open && Math.sin(performance.now() / 300 + c.i) > .8) { ctx.fillStyle = '#fff7c8'; ctx.fillRect(s * .7, s * .26, 3, 3); }
  ctx.restore();
}
function drawFire(X, Y, z, now, k = 1) {
  for (let i = 0; i < 3; i++) {
    const f = Math.sin(now / (70 + i * 23) + i * 2) * 2 * z, h = (12 + i * 3 + Math.sin(now / 90 + i) * 3) * z * k;
    tri(ctx, X - (5 - i) * z * k + f * .3, Y, X + (5 - i) * z * k + f * .3, Y, X + f, Y - h, ['#e8541d', '#f39c12', '#ffe27a'][i]);
  }
}
function drawDyn(o, X, Y, s, z, now, tx, ty) {
  if (o === O.LANTERN) {
    ell(ctx, X + s / 2, Y + s * .9, 6 * z, 2 * z, 'rgba(0,0,0,.2)');
    ctx.fillStyle = '#3b2a1a'; ctx.fillRect(X + s / 2 - 2 * z, Y - 18 * z, 4 * z, s + 16 * z); ctx.fillRect(X + s / 2 - 6 * z, Y - 22 * z, 12 * z, 3 * z);
    const glow = DI.dk > .1 || raining() ? 1 : .55, fl = .85 + .15 * Math.sin(now / 80 + tx);
    ctx.fillStyle = '#2a1d12'; ctx.fillRect(X + s / 2 - 5 * z, Y - 34 * z, 10 * z, 13 * z);
    ctx.fillStyle = `rgba(255,${200 * fl | 0},90,${glow})`; ctx.fillRect(X + s / 2 - 3 * z, Y - 32 * z, 6 * z, 9 * z);
  } else if (o === O.CAMPFIRE) {
    ell(ctx, X + s / 2, Y + s * .7, 14 * z, 5 * z, 'rgba(0,0,0,.25)');
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; circ(ctx, X + s / 2 + Math.cos(a) * 11 * z, Y + s * .65 + Math.sin(a) * 4 * z, 3 * z, '#7d776d'); }
    ctx.save(); ctx.translate(X + s / 2, Y + s * .6); ctx.rotate(.4); ctx.fillStyle = '#5a3a1f'; ctx.fillRect(-9 * z, -2 * z, 18 * z, 4 * z); ctx.rotate(-.8); ctx.fillRect(-9 * z, -2 * z, 18 * z, 4 * z); ctx.restore();
    drawFire(X + s / 2, Y + s * .62, z, now, 1.2);
  } else if (o === O.BRAZIER) {
    ell(ctx, X + s / 2, Y + s * .9, 8 * z, 3 * z, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#3d3a38'; ctx.fillRect(X + s / 2 - 1.5 * z, Y + 4 * z, 3 * z, s - 6 * z); ctx.fillRect(X + s / 2 - 7 * z, Y + s - 4 * z, 14 * z, 3 * z);
    ctx.fillStyle = '#4b4744'; ctx.beginPath(); ctx.moveTo(X + s / 2 - 10 * z, Y); ctx.lineTo(X + s / 2 + 10 * z, Y); ctx.lineTo(X + s / 2 + 6 * z, Y + 6 * z); ctx.lineTo(X + s / 2 - 6 * z, Y + 6 * z); ctx.fill();
    drawFire(X + s / 2, Y + z, z, now, .9);
  } else if (o === O.TORCH) {
    ctx.fillStyle = '#5a3a1f'; ctx.fillRect(X + s / 2 - 2 * z, Y + s * .45, 4 * z, 12 * z); ctx.fillStyle = '#3d3a38'; ctx.fillRect(X + s / 2 - 4 * z, Y + s * .45, 8 * z, 3 * z);
    drawFire(X + s / 2, Y + s * .47, z, now, .7);
  } else if (o === O.PORTAL) {
    const t = now / 1000;
    ell(ctx, X + s / 2, Y + s * .7, 16 * z, 6 * z, 'rgba(120,60,200,.35)');
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(${190 - k * 30},${120 + k * 30},255,${.8 - k * .2})`; ctx.lineWidth = 2.5 * z; ctx.beginPath(); ctx.ellipse(X + s / 2, Y + s * .1, (11 - k * 3) * z, (18 - k * 4) * z, 0, t * 3 + k, t * 3 + k + 4.5); ctx.stroke(); }
    ell(ctx, X + s / 2, Y + s * .1, 6 * z, 11 * z, 'rgba(230,210,255,.5)');
  } else if (o === O.SHRINE) {
    ell(ctx, X + s / 2, Y + s * .9, 12 * z, 4 * z, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#5e626b'; ctx.fillRect(X + s / 2 - 12 * z, Y + s * .6, 24 * z, 8 * z);
    ctx.fillStyle = '#6b6f78'; ctx.beginPath(); ctx.moveTo(X + s / 2 - 8 * z, Y + s * .62); ctx.lineTo(X + s / 2 - 6 * z, Y - 22 * z); ctx.lineTo(X + s / 2, Y - 28 * z); ctx.lineTo(X + s / 2 + 6 * z, Y - 22 * z); ctx.lineTo(X + s / 2 + 8 * z, Y + s * .62); ctx.fill();
    const si = SHRINES.findIndex(sh => sh.x === tx && sh.y === ty), ready = !shrineUsed[si] || performance.now() - shrineUsed[si] > 300000;
    const pulse = ready ? .6 + .4 * Math.sin(now / 400) : .2;
    ctx.fillStyle = `rgba(120,230,255,${pulse})`; ctx.fillRect(X + s / 2 - 1.5 * z, Y - 18 * z, 3 * z, 20 * z); ctx.fillRect(X + s / 2 - 5 * z, Y - 10 * z, 10 * z, 3 * z);
  }
}
function drawCritter(c, X, Y, z, now) {
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y)); if (c.face < 0) ctx.scale(-1, 1);
  const hop = c.moving ? -Math.abs(Math.sin(now / 90)) * 3 * z : 0;
  if (c.k === 'rabbit') {
    ell(ctx, 0, 0, 5 * z, 1.8 * z, 'rgba(0,0,0,.2)'); ctx.translate(0, hop);
    ell(ctx, 0, -4 * z, 5 * z, 3.5 * z, '#b59a7a'); circ(ctx, 4 * z, -7 * z, 2.6 * z, '#b59a7a'); ctx.fillStyle = '#b59a7a'; ctx.fillRect(3 * z, -13 * z, 1.4 * z, 5 * z); ctx.fillRect(5 * z, -12.5 * z, 1.4 * z, 5 * z);
    circ(ctx, -5 * z, -4.5 * z, 1.6 * z, '#f4f1ea'); ctx.fillStyle = '#222'; ctx.fillRect(5 * z, -7.5 * z, z, z);
  } else if (c.k === 'deer') {
    ell(ctx, 0, 0, 9 * z, 2.5 * z, 'rgba(0,0,0,.2)'); ctx.translate(0, hop * .6);
    ctx.fillStyle = '#7a4f2a'; const st = c.moving ? Math.floor(now / 90) % 2 : 0; for (const [lx, o2] of [[-6, st], [-3, 1 - st], [4, st], [6, 1 - st]]) ctx.fillRect(lx * z, -8 * z, 1.5 * z, (8 - o2) * z);
    ell(ctx, 0, -10 * z, 8 * z, 4 * z, '#a0683a'); ctx.fillStyle = '#a0683a'; ctx.fillRect(5 * z, -18 * z, 3 * z, 8 * z); ell(ctx, 8 * z, -18 * z, 3.5 * z, 2.5 * z, '#a0683a');
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-8 * z, -12 * z, 2 * z, 2 * z);
  } else if (c.k === 'lizard') {
    ell(ctx, 0, -1 * z, 4 * z, 1.8 * z, '#9a8a3a'); ctx.strokeStyle = '#9a8a3a'; ctx.lineWidth = 1.5 * z; ctx.beginPath(); ctx.moveTo(-3 * z, -1 * z); ctx.quadraticCurveTo(-7 * z, -1 * z + Math.sin(now / 100) * 2 * z, -10 * z, -2 * z); ctx.stroke(); circ(ctx, 4 * z, -1.5 * z, 1.8 * z, '#a99a4a');
  } else if (c.k === 'frog') {
    ctx.translate(0, hop); ell(ctx, 0, -2.5 * z, 4 * z, 3 * z, '#4f9a3a'); circ(ctx, -2 * z, -5 * z, 1.4 * z, '#e3d34a'); circ(ctx, 2 * z, -5 * z, 1.4 * z, '#e3d34a');
  } else if (c.k === 'crow' || c.k === 'bat') {
    const fly = c.fly || c.k === 'bat' ? -18 * z - (c.k === 'bat' ? Math.sin(now / 200 + c.seed * 9) * 6 * z : (now - c.flyAt) / 40 * z) : 0;
    if (!c.fly && c.k !== 'bat') ell(ctx, 0, 0, 4 * z, 1.4 * z, 'rgba(0,0,0,.2)');
    ctx.translate(0, fly);
    const col = c.k === 'bat' ? '#3a2a45' : '#1f1f24';
    ell(ctx, 0, -4 * z, 4 * z, 3 * z, col);
    if (c.k === 'bat' || c.fly) { const w = Math.sin(now / 45) * 5 * z; tri(ctx, -1 * z, -5 * z, -9 * z, -5 * z - w, -4 * z, -2 * z, col); tri(ctx, 1 * z, -5 * z, 9 * z, -5 * z - w, 4 * z, -2 * z, col); }
    if (c.k === 'crow') { circ(ctx, 3.5 * z, -7 * z, 2.2 * z, col); tri(ctx, 5 * z, -7.5 * z, 8 * z, -7 * z, 5 * z, -6 * z, '#d9a43a'); }
    else { ctx.fillStyle = '#ff5a5a'; ctx.fillRect(-1.5 * z, -5 * z, z, z); ctx.fillRect(.5 * z, -5 * z, z, z); }
  } else if (c.k === 'chicken') {
    const peck = now < c.peck ? 3 * z : 0;
    ell(ctx, 0, 0, 5 * z, 1.6 * z, 'rgba(0,0,0,.2)'); ctx.translate(0, hop * .5);
    ell(ctx, 0, -5 * z, 5 * z, 3.6 * z, '#f4f1ea'); tri(ctx, -4 * z, -6 * z, -8 * z, -10 * z, -6 * z, -4 * z, '#e8e2d2');
    circ(ctx, 4 * z, -8 * z + peck, 2.4 * z, '#f4f1ea'); ctx.fillStyle = '#d6453a'; ctx.fillRect(3.5 * z, -11 * z + peck, 1.6 * z, 1.6 * z); tri(ctx, 6 * z, -8.5 * z + peck, 8 * z, -7.8 * z + peck, 6 * z, -7 * z + peck, '#e8a33a');
  }
  ctx.restore();
}
