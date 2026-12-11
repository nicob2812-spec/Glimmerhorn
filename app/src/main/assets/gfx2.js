'use strict';
// ================= Grafik 2.0 (v1.0.9) =================
// 1. Bodenkacheln neu gemalt (nahtloses Rauschen, Paletten, Dithering, Details)
// 2. Bäume, Felsen und Haus neu, alle Objekte mit Umriss und Licht von oben links
// 3. Großflächige Helligkeitsvariation, Waldboden-Abdunklung, Wassertiefe
// 4. Schlagschatten von Objekten und Figuren je nach Sonnenstand
// 5. Figuren mit Umriss, Volumen-Schattierung und Schlagschatten
const g2low = () => $('game').classList.contains('gfxlow');
const G2 = (() => {
  const N = TS;
  const hexRGB = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const wrap = (a, m) => ((a % m) + m) % m;
  // periodisches Wertrauschen: Periode = Kachelbreite, damit alles nahtlos bleibt
  function pn(x, y, cells, seed) {
    const sc = N / cells, gx = x / sc, gy = y / sc, x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const H = (a, b) => h2(wrap(a, cells), wrap(b, cells), seed);
    const a = H(x0, y0), b = H(x0 + 1, y0), c = H(x0, y0 + 1), d = H(x0 + 1, y0 + 1);
    const top = a + (b - a) * sx, bot = c + (d - c) * sx; return top + (bot - top) * sy;
  }
  const fbm = (x, y, seed) => pn(x, y, 4, seed) * .5 + pn(x, y, 8, seed + 1) * .32 + pn(x, y, 16, seed + 2) * .18;
  return { N, hexRGB, BAY, wrap, pn, fbm };
})();

// ---------- 1. Kacheln ----------
(function repaintAtlas() {
  const { N, hexRGB, BAY, pn, fbm } = G2;
  const g = atlas.getContext('2d');
  for (let t = 0; t < NG; t++) for (let v = 0; v < 4; v++) {
    const im = g.createImageData(N, N), d = im.data;
    const R = k => hash(t * 131 + v * 17 + k * 7 + 3);
    const set = (x, y, c, a = 255) => {
      x = G2.wrap(Math.round(x), N); y = G2.wrap(Math.round(y), N);
      const k = (y * N + x) * 4, rgb = typeof c === 'string' ? hexRGB(c) : c;
      if (a >= 255) { d[k] = rgb[0]; d[k + 1] = rgb[1]; d[k + 2] = rgb[2]; d[k + 3] = 255; }
      else { const f = a / 255; d[k] = d[k] * (1 - f) + rgb[0] * f; d[k + 1] = d[k + 1] * (1 - f) + rgb[1] * f; d[k + 2] = d[k + 2] * (1 - f) + rgb[2] * f; d[k + 3] = 255; }
    };
    const get = (x, y) => { const k = (G2.wrap(y, N) * N + G2.wrap(x, N)) * 4; return [d[k], d[k + 1], d[k + 2]]; };
    const mul = (c, f) => [Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f)];
    const inner = (x, y) => { const e = Math.min(x, y, N - 1 - x, N - 1 - y); return Math.min(1, Math.max(0, (e - 1) / 7)); };
    // Grundfläche: Rauschen -> Palette mit Bayer-Dithering, Varianten nur im Inneren verschieden
    const field = (pal, seed, extra, dith = .6) => {
      const P = pal.map(hexRGB);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let val = fbm(x, y, seed * 3 + t);
        val += (pn(x, y, 8, seed * 7 + v * 31 + 500) - .5) * .35 * inner(x, y);
        val = (val - .5) * 1.55 + .5;
        if (extra) val += extra(x, y);
        val += (BAY[(y & 3) * 4 + (x & 3)] / 16 - .47) * dith / P.length * 1.1;
        const i = Math.max(0, Math.min(P.length - 1, Math.floor(val * P.length)));
        set(x, y, P[i]);
      }
    };
    const spot = (k0) => [3 + R(k0) * (N - 7), 3 + R(k0 + 40) * (N - 7)];
    const tuft = (x, y, D, L) => { set(x, y, D); set(x - 1, y - 1, D); set(x + 1, y - 1, D); set(x - 1, y - 2, L); set(x + 1, y - 2, L); set(x, y - 1, D); };
    const pebble = (x, y, base, hi, lo) => { set(x, y, hi); set(x + 1, y, base); set(x, y + 1, base); set(x + 1, y + 1, lo); set(x, y + 2, lo, 90); set(x + 1, y + 2, lo, 90); };
    const flower = (x, y, c) => { const D = mul(hexRGB(c), .7); set(x, y - 1, c); set(x - 1, y, c); set(x + 1, y, c); set(x, y + 1, D); set(x, y, '#ffe27a'); set(x, y + 2, '#3e7a30'); };
    const cobbles = (stones, mortar, rowH, seed, moss) => {
      const S = stones.map(hexRGB), M = hexRGB(mortar);
      const rows = N / rowH;
      for (let r = 0; r < rows; r++) {
        const off = rowH === 8 ? [0, 6, 3, 9][r] : (r % 2) * 8, widths = rowH === 8 ? [[10, 12, 10], [12, 8, 12], [9, 13, 10], [11, 10, 11]][r] : [16, 16];
        let x = off;
        for (let b = 0; b < widths.length; b++) {
          const w = widths[b], col = S[Math.floor(h2(r, b, seed + t) * S.length)];
          for (let yy = 0; yy < rowH; yy++) for (let xx = 0; xx < w; xx++) {
            const px = x + xx, py = r * rowH + yy;
            if (yy === rowH - 1 || xx === w - 1) { set(px, py, M); continue; }
            let f = 1 + (pn(px, py, 16, seed + 9) - .5) * .14;
            if (yy === 0 || xx === 0) f *= 1.13;
            else if (yy === rowH - 2 || xx === w - 2) f *= .84;
            set(px, py, mul(col, f));
          }
          x += w;
        }
      }
      if (moss) for (let k = 0; k < 3 + v; k++) { const [mx, my] = spot(k + 60); if (R(k + 70) < .6) { set(mx, my, moss[0]); set(mx + 1, my, moss[1]); set(mx, my + 1, moss[1]); } }
    };
    const bricks = (stones, mortar, seed, accent) => {
      const S = stones.map(hexRGB), M = hexRGB(mortar);
      for (let r = 0; r < 4; r++) {
        const off = (r % 2) * 8;
        for (let b = 0; b < 2; b++) {
          const col = S[Math.floor(h2(r, b + v * 3, seed + t) * S.length)];
          for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 16; xx++) {
            const px = off + b * 16 + xx, py = r * 8 + yy;
            if (yy === 7 || xx === 15) { set(px, py, M); continue; }
            let f = 1 + (pn(px, py, 16, seed + 4) - .5) * .25;
            if (yy === 0) f *= 1.25; else if (xx === 0) f *= 1.12; else if (yy === 6) f *= .75; else if (xx === 14) f *= .82;
            set(px, py, mul(col, f));
          }
        }
      }
      if (accent) for (let k = 0; k < 2; k++) { const [ax, ay] = spot(k + 80); if (R(k + 90) < .5) { set(ax, ay, accent); set(ax, ay + 1, mul(hexRGB(accent), .7)); } }
    };
    if (t === G.WATER || t === G.BRIDGE) {
      field(['#1f5683', '#245f8c', '#2a6996', '#30739f', '#3a7fab', '#4a8cb6'], 11, (x, y) => Math.sin((y + pn(x, y, 4, 33) * 6) / N * Math.PI * 8) * .1);
      for (let k = 0; k < 3; k++) { const [x, y] = spot(k + 1); for (let i = 0; i < 4; i++) set(x + i, y, '#79b7dc', 140 + i * 20); }
      if (t === G.BRIDGE) {
        for (let y = 0; y < N; y++) for (let x = 2; x < N - 2; x++) {
          const plank = Math.floor(y / 8), py = y % 8, base = hexRGB(['#9a6b3c', '#a3733f', '#946638', '#a87a45'][(plank + v) % 4]);
          let f = 1 + Math.sin(x * .9 + plank * 3 + Math.sin(y * 1.7) * .6) * .06 + (pn(x, y, 8, 61) - .5) * .12;
          if (py === 0) f *= 1.22; else if (py === 7) f = .55; else if (py === 6) f *= .82;
          set(x, y, mul(base, f));
          if ((x === 5 || x === N - 6) && py === 3) set(x, y, '#3a2818');
        }
        for (let y = 0; y < N; y++) { set(2, y, '#5e3f25'); set(3, y, '#7a5230'); set(N - 3, y, '#4a311c'); set(N - 4, y, '#6b4728'); }
      }
    }
    else if (t === G.GRASS || t === G.FLOWERS) {
      field(['#4a8a3a', '#549640', '#5fa246', '#6aad4d', '#77b956'], 21);
      for (let k = 0; k < 9; k++) { const [x, y] = spot(k + 1); tuft(x, y, R(k + 5) < .5 ? '#3b7130' : '#447d36', R(k + 9) < .5 ? '#94d06a' : '#86c45f'); }
      if (R(99) < .35) { const [x, y] = spot(98); pebble(x, y, '#9a9a8a', '#c8c8b8', '#6a6a5e'); }
      if (t === G.FLOWERS) { const cols = ['#f3d34a', '#f07aa0', '#ffffff', '#b58af0', '#ff8a5a']; for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 30); flower(x, y, cols[Math.floor(R(k + 35) * cols.length)]); } }
    }
    else if (t === G.DGRASS) {
      field(['#2c5a2c', '#336531', '#3b7036', '#447c3c', '#4f8843'], 23);
      for (let k = 0; k < 8; k++) { const [x, y] = spot(k + 1); tuft(x, y, '#244a25', '#5e9a4c'); }
      for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 20); const c = ['#7a5a2b', '#a0662a', '#6b4a2b', '#8a7a2a'][k % 4]; set(x, y, c); set(x + 1, y, mul(hexRGB(c), .8)); }
      if (R(50) < .4) { const [x, y] = spot(51); set(x, y, '#d6453a'); set(x + 1, y, '#d6453a'); set(x, y + 1, '#efe6d2'); }
    }
    else if (t === G.SAND) {
      field(['#cbb176', '#d8c086', '#e3cd95', '#ecd8a4', '#f4e4b8'], 31, (x, y) => Math.sin((y + pn(x, y, 4, 37) * 5) / N * Math.PI * 8) * .14);
      for (let k = 0; k < 3; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#c9b07a', '#f7ecd0', '#a58e5c'); }
      if (R(60) < .3) { const [x, y] = spot(61); set(x, y, '#f4d0c0'); set(x + 1, y, '#e8b0a0'); set(x, y + 1, '#e8b0a0'); }
    }
    else if (t === G.DSAND) {
      field(['#c3924c', '#d0a259', '#dcb066', '#e6bd74', '#efcb88', '#f6d99e'], 41, (x, y) => Math.sin((x + y * 2 + pn(x, y, 4, 47) * 6) / 16 * Math.PI * 2) * .16);
      for (let k = 0; k < 2; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#b98a4a', '#f6dcaa', '#8a6232'); }
    }
    else if (t === G.SWAMP) {
      field(['#3a4f2d', '#435a33', '#4e6739', '#5a7440', '#678249', '#748f52'], 51);
      for (let k = 0; k < 2; k++) { const [x, y] = spot(k + 1); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) if (Math.abs(i) + Math.abs(j) < 3) set(x + i, y + j, j < 0 ? '#3d5a4c' : '#33503f'); set(x - 1, y - 1, '#6f9a8a'); }
      for (let k = 0; k < 3; k++) { const [x, y] = spot(k + 10); const h = 3 + Math.floor(R(k + 14) * 3); for (let i = 0; i < h; i++) set(x, y - i, i === h - 1 ? '#8a6a3a' : '#2f5a28'); }
    }
    else if (t === G.BOG) {
      field(['#24392f', '#2b4337', '#334d3f', '#3c5848', '#466452', '#527160'], 61);
      for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 1); set(x, y, '#7a9a5a'); set(x + 1, y, '#6a8a4a'); }
      if (R(30) < .6) { const [x, y] = spot(31); set(x, y, '#9fc0b0'); set(x + 1, y - 1, '#7fa090'); }
    }
    else if (t === G.DIRT) {
      field(['#655640', '#72624b', '#7f6e55', '#8c7a60', '#99876b', '#a7957a'], 71);
      for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#8a8070', '#bab0a0', '#544a3a'); }
      for (let k = 0; k < 2; k++) { const [x, y] = spot(k + 20); tuft(x, y, '#4a6a30', '#6a8a40'); }
    }
    else if (t === G.PATH) {
      field(['#a3804c', '#b08b55', '#bd975f', '#c9a36a', '#d4af76', '#dfbd86'], 81);
      for (let k = 0; k < 5; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#a89272', '#e6d2ac', '#7a6444'); }
    }
    else if (t === G.PLAZA) cobbles(['#a39b8c', '#aea698', '#b8b0a2', '#c2baac', '#cbc3b5'], '#7e776b', 8, 91);
    else if (t === G.RUIN) { cobbles(['#79746a', '#837e74', '#8d887e', '#979288'], '#58534b', 16, 93, ['#5f8044', '#7a9a50']); if (R(77) < .5) { const [x, y] = spot(77); for (let i = 0; i < 6; i++) set(x + i, y + Math.round(Math.sin(i) * 1.3), '#4a463f'); } }
    else if (t === G.CRYPT) cobbles(['#4b4957', '#54525f', '#5d5b68', '#676573'], '#363441', 16, 95, ['#3a5a3a', '#4a6a4a']);
    else if (t === G.ASH) {
      field(['#352c29', '#3e3431', '#473c38', '#51453f', '#5c4f48', '#675850'], 101);
      for (let k = 0; k < 3; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#5a4e48', '#7a6c64', '#2a2220'); }
      if (R(40) < .5) { const [x, y] = spot(41); set(x, y, '#e8541d'); set(x + 1, y, '#a83a18'); }
    }
    else if (t === G.LAVA) {
      const P = ['#4a2418', '#5e2c1a', '#a02a10', '#c23a14', '#d9501a', '#ee7a26', '#ffa83a', '#ffd36a'].map(hexRGB);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const val = fbm(x, y, 113), cr = pn(x, y, 8, 117);
        let i = cr > .62 ? (cr > .7 ? 0 : 1) : Math.max(2, Math.min(7, Math.floor(2 + val * 7 + (BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .8)));
        set(x, y, P[i]);
      }
    }
    else if (t === G.CAVE) {
      field(['#3a332e', '#433b35', '#4c433d', '#554c45', '#5f554d', '#6a5f56'], 121);
      for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#5a524a', '#7e746a', '#2a2420'); }
      if (R(40) < .25) { const [x, y] = spot(41); set(x, y, '#9fe0f0'); set(x, y + 1, '#5a9aaa'); }
    }
    else if (t === G.MAGMA) {
      field(['#2a1e1a', '#33241f', '#3c2a24', '#46312a', '#503830'], 131);
      for (let k = 0; k < 2; k++) { let [x, y] = spot(k + 1); for (let i = 0; i < 7; i++) { set(x, y, i % 3 ? '#c9481c' : '#ff9a3a'); x += 1; y += R(k * 9 + i) < .5 ? 1 : 0; } }
    }
    else if (t === G.CWALL) bricks(['#2e2723', '#332b26', '#2a231f'], '#16110e', 141, '#3d4a3a');
    else if (t === G.KWALL) bricks(['#2c2a36', '#312f3c', '#282632'], '#15141b', 143, '#3a5a3a');
    else if (t === G.MWALL) bricks(['#2a1a16', '#30201a', '#261612'], '#120a08', 145, '#a8381a');
    else if (t === G.SNOW) {
      field(['#c4d2e0', '#d2deea', '#dde7f0', '#e8eff6', '#f2f6fa', '#ffffff'], 151, null, .5);
      for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 1); set(x, y, '#ffffff'); set(x + 1, y, '#ffffff'); set(x, y + 1, '#b4c6d8'); set(x + 1, y + 1, '#b4c6d8'); }
      if (R(40) < .3) { const [x, y] = spot(41); tuft(x, y, '#6a7a5a', '#9aa888'); }
    }
    else if (t === G.ICE) {
      field(['#6aa6cc', '#7cb6d8', '#8fc4e2', '#a2d0ea', '#b8dcf0', '#d0eaf8'], 161, (x, y) => Math.sin((x - y + pn(x, y, 4, 163) * 8) / N * Math.PI * 4) * .12);
      for (let k = 0; k < 2; k++) { let [x, y] = spot(k + 1); for (let i = 0; i < 8; i++) { set(x, y, '#eefaff', 200); x += 1; y += R(k * 7 + i) < .45 ? 1 : R(k * 7 + i) > .8 ? -1 : 0; } }
      for (let k = 0; k < 2; k++) { const [x, y] = spot(k + 20); set(x, y, '#ffffff'); set(x + 1, y + 1, '#ffffff', 160); }
    }
    else if (t === G.JUNGLE) {
      field(['#14502a', '#1a6032', '#21703a', '#2a8244', '#36964e', '#48aa58'], 171);
      for (let k = 0; k < 10; k++) { const [x, y] = spot(k + 1); tuft(x, y, R(k + 5) < .5 ? '#0f4222' : '#165228', R(k + 9) < .5 ? '#7ad06a' : '#5cc070'); }
      for (let k = 0; k < 2; k++) { const [x, y] = spot(k + 30); if (R(k + 33) < .6) flower(x, y, ['#ff5a7a', '#ffb02a', '#d070ff'][Math.floor(R(k + 36) * 3)]); }
      if (R(60) < .4) { const [x, y] = spot(61); for (let i = 0; i < 5; i++) set(x + i, y + (i % 2), '#0d3a1e'); }
    }
    else if (t === G.CRYS) {
      field(['#3c3058', '#463864', '#514170', '#5d4b7e', '#6a568c', '#78629a'], 181);
      for (let k = 0; k < 4; k++) { const [x, y] = spot(k + 1); pebble(x, y, '#8a74b8', '#d8c8ff', '#33284c'); }
      for (let k = 0; k < 2; k++) { const [x, y] = spot(k + 20); if (R(k + 22) < .6) { set(x, y, '#9ff0ff'); set(x, y - 1, '#e8fcff'); set(x + 1, y, '#5ab8d8'); } }
    }
    else if (t === G.CRACK) {
      field(['#1c1628', '#221a30', '#281f38', '#2f2540', '#372c4a'], 191);
      for (let k = 0; k < 3; k++) { let [x, y] = spot(k + 1); const c = k % 2 ? '#7fe0ff' : '#c070ff'; for (let i = 0; i < 9; i++) { set(x, y, i % 4 === 0 ? '#ffffff' : c); set(x, y + 1, c, 90); x += 1; y += R(k * 11 + i) < .4 ? 1 : R(k * 11 + i) > .75 ? -1 : 0; } }
    }
    else continue;
    g.putImageData(im, v * N, t * N);
  }
  // Übergangskanten aus den neuen Kacheln neu aufbauen
  for (const [gg] of EDGE_PRI) {
    for (let dir = 0; dir < 4; dir++) {
      const c = edgeSp[gg][dir], cx = c.getContext('2d');
      cx.clearRect(0, 0, TS, TS);
      cx.drawImage(atlas, (gg === G.FLOWERS ? 1 : 0) * TS, (gg === G.FLOWERS ? G.GRASS : gg) * TS, TS, TS, 0, 0, TS, TS);
      const im = cx.getImageData(0, 0, TS, TS), d = im.data;
      for (let by = 0; by < TS; by += 2) for (let bx = 0; bx < TS; bx += 2) {
        const along = dir === 0 || dir === 2 ? bx : by;
        const depth = dir === 0 ? by : dir === 2 ? TS - 2 - by : dir === 3 ? bx : TS - 2 - bx;
        const lim = 3 + 5 * noise(along, gg * 7 + dir, 6, 91) + 3 * hash(along * 13 + gg * 101 + dir * 7);
        for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) {
          const k = ((by + yy) * TS + bx + xx) * 4;
          if (depth >= lim) d[k + 3] = 0;
          else if (depth >= lim - 2) { d[k] *= .8; d[k + 1] *= .8; d[k + 2] *= .8; d[k + 3] = 255; }
          else d[k + 3] = 255;
        }
      }
      cx.putImageData(im, 0, 0);
    }
  }
})();

// ---------- 2. Objekte ----------
// Pixel-Kugelschattierung für Laubkronen und Felsen
function g2Blobs(w, h, blobs, pal, opts = {}) {
  const c = mk(w, h, () => {}), g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data;
  const P = pal.map(G2.hexRGB), L = [-.55, -.65, .52], ll = Math.hypot(...L);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = -1, nx = 0, ny = 0, nz = 0;
    for (const b of blobs) {
      const dx = (x + .5 - b[0]) / b[2], dy = (y + .5 - b[1]) / (b[3] || b[2]), r2 = dx * dx + dy * dy;
      if (r2 > 1) continue;
      const hz = Math.sqrt(1 - r2) + (b[4] || 0);
      if (hz > best) { best = hz; nx = dx; ny = dy; nz = Math.sqrt(1 - r2); }
    }
    if (best < 0) continue;
    let lum = (nx * L[0] + ny * L[1] + nz * L[2]) / ll;
    if (opts.clump) lum += (noise(x, y, opts.clump, opts.seed || 5) - .5) * .7;
    if (opts.facet) lum = Math.round(lum * opts.facet) / opts.facet;
    lum += (G2.BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .22;
    const i = Math.max(0, Math.min(P.length - 1, Math.floor((lum * .5 + .5) * P.length)));
    const k = (y * w + x) * 4; d[k] = P[i][0]; d[k + 1] = P[i][1]; d[k + 2] = P[i][2]; d[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
function g2Trunk(g, x, y, w, h, dark, mid, light) { g.fillStyle = mid; g.fillRect(x, y, w, h); g.fillStyle = light; g.fillRect(x, y, Math.max(1, Math.floor(w / 3)), h); g.fillStyle = dark; g.fillRect(x + w - Math.max(1, Math.floor(w / 3)), y, Math.max(1, Math.floor(w / 3)), h); for (let k = 0; k < h; k += 4) { g.fillStyle = dark; g.fillRect(x + 1 + (k % 3), y + k, 1, 2); } }
(function newObjects() {
  const LEAF = ['#0f3018', '#164022', '#1f5530', '#2a6c3b', '#388447', '#4c9e54', '#6fbe62', '#96d67a'];
  OBJ[O.TREE].c = mk(40, 54, g => {
    ell(g, 20, 51, 13, 4, 'rgba(0,0,0,.22)');
    g2Trunk(g, 17, 30, 7, 21, '#4a3220', '#6b4a2b', '#8a6440');
    g.fillStyle = '#4a3220'; g.fillRect(14, 49, 3, 2); g.fillRect(24, 49, 3, 2);
    g.drawImage(g2Blobs(40, 44, [[11, 29, 9], [29, 29, 9], [20, 21, 14.5, 13.5, .05], [12, 26, 8], [28, 26, 8], [15, 14, 7, 6, .1], [25, 13, 6, 5, .1]], LEAF, { clump: 3, seed: 7 }), 0, 0);
    for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(160,230,140,.55)'; g.fillRect(9 + hash(k + 3) * 16, 8 + hash(k + 9) * 12, 1, 1); }
  });
  OBJ[O.PINE].c = mk(36, 58, g => {
    ell(g, 18, 55, 12, 3.5, 'rgba(0,0,0,.22)');
    g2Trunk(g, 16, 44, 5, 12, '#3e2a18', '#5b3d24', '#7a5634');
    const tiers = [[22, 48, 17], [13, 37, 14.5], [4, 25, 11]];
    const P = ['#123a24', '#174a2c', '#1d5733', '#246a3e', '#2f7d4a', '#3f935a'].map(G2.hexRGB);
    const im = g.getImageData(0, 0, 36, 58), d = im.data;
    for (const [top, bot, hw] of tiers) for (let y = top; y < bot; y++) {
      const k = (y - top) / (bot - top), half = hw * k + 1;
      for (let x = Math.floor(18 - half); x < Math.ceil(18 + half); x++) {
        const u = (x + .5 - 18) / half; // -1 links .. 1 rechts
        let lum = -u * .55 + (1 - k) * .35 - (k > .82 ? .45 : 0) + (noise(x, y, 2, 13) - .5) * .5 + Math.sin((x - y * .9) * 1.3) * .12;
        lum += (G2.BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .25;
        const i = Math.max(0, Math.min(P.length - 1, Math.floor((lum * .5 + .5) * P.length)));
        const q = (y * 36 + x) * 4; d[q] = P[i][0]; d[q + 1] = P[i][1]; d[q + 2] = P[i][2]; d[q + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  });
  const rock = (base) => mk(32, 32, g => {
    ell(g, 16, 27, 13, 4, 'rgba(0,0,0,.22)');
    g.drawImage(g2Blobs(32, 32, [[15, 19, 11, 9], [10, 17, 6, 6, .08], [21, 22, 7, 5], [26, 25, 4, 3]], base, { facet: 2, clump: 3, seed: 3 }), 0, 0);
  });
  OBJ[O.ROCK].c = rock(['#4e5654', '#5d6664', '#6d7774', '#7f8a86', '#939e9a', '#aab4b0']);
  { const g = OBJ[O.ROCK].c.getContext('2d'); g.fillStyle = '#5a8a40'; g.fillRect(20, 25, 6, 2); g.fillStyle = '#76a854'; g.fillRect(21, 24, 3, 1); g.fillRect(8, 18, 2, 1); }
  OBJ[O.SROCK].c = rock(['#7a5a34', '#8f6a40', '#a47a4b', '#b98d5a', '#cda06a', '#e0b67e']);
  // Haus mit Schindeln, Fachwerk, Putz und Fensterläden
  OBJ[O.HOUSE].c = mk(96, 104, g => {
    ell(g, 48, 100, 46, 6, 'rgba(0,0,0,.22)');
    const im0 = g.getImageData(0, 0, 96, 104), d = im0.data;
    for (let y = 46; y < 102; y++) for (let x = 6; x < 90; x++) {
      const f = 1 + (noise(x, y, 3, 17) - .5) * .12 + (G2.BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .05 - (y > 92 ? (y - 92) * .02 : 0);
      const q = (y * 96 + x) * 4; d[q] = 231 * f; d[q + 1] = 211 * f; d[q + 2] = 174 * f; d[q + 3] = 255;
    }
    g.putImageData(im0, 0, 0);
    g.fillStyle = '#8a7a64'; g.fillRect(6, 96, 84, 6); g.fillStyle = '#a59880'; for (let x = 6; x < 90; x += 7) g.fillRect(x, 96, 6, 2);
    g.fillStyle = '#5a3d22'; g.fillRect(6, 46, 84, 4); g.fillRect(6, 46, 4, 52); g.fillRect(86, 46, 4, 52); g.fillRect(46, 50, 4, 22); g.fillRect(6, 70, 84, 3);
    g.fillStyle = '#7a5634'; g.fillRect(6, 46, 84, 1); g.fillRect(6, 46, 1, 52); g.fillRect(6, 70, 84, 1);
    g.strokeStyle = '#5a3d22'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 70); g.lineTo(28, 50); g.moveTo(84, 70); g.lineTo(68, 50); g.stroke();
    // Schornstein
    g.fillStyle = '#6e685f'; g.fillRect(66, 8, 10, 24); g.fillStyle = '#8a847a'; for (let y = 8; y < 32; y += 4) g.fillRect(66 + (y % 8 ? 0 : 5), y, 5, 3); g.fillStyle = '#4e4a44'; g.fillRect(64, 6, 14, 4); g.fillStyle = '#6e685f'; g.fillRect(64, 6, 14, 1);
    // Dach mit Schindelreihen
    g.save(); g.beginPath(); g.moveTo(-2, 54); g.lineTo(48, 4); g.lineTo(98, 54); g.closePath(); g.clip();
    for (let r = 0; r < 13; r++) {
      const y = 4 + r * 4;
      for (let x = -4 + (r % 2) * 3; x < 100; x += 6) {
        const hsh = hash(r * 97 + x * 13), base = hsh < .15 ? '#93382d' : hsh > .85 ? '#b85345' : '#a8473a';
        g.fillStyle = base; g.fillRect(x, y, 6, 4); g.fillStyle = shade(base, .18); g.fillRect(x, y, 5, 1); g.fillStyle = shade(base, -.3); g.fillRect(x + 5, y, 1, 4); g.fillRect(x, y + 3, 6, 1);
      }
    }
    const rg = g.createLinearGradient(0, 0, 96, 0); rg.addColorStop(0, 'rgba(255,230,190,.12)'); rg.addColorStop(.5, 'rgba(0,0,0,0)'); rg.addColorStop(.5, 'rgba(0,0,0,.14)'); rg.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = rg; g.fillRect(0, 0, 96, 60);
    g.restore();
    g.strokeStyle = '#6b2a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, 54); g.lineTo(48, 4); g.lineTo(98, 54); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(6, 54, 84, 3);
    // Tür
    g.fillStyle = '#3e2814'; g.fillRect(39, 73, 18, 29); g.fillStyle = '#6a4424'; g.fillRect(41, 75, 14, 27); g.fillStyle = '#5a3a1f'; for (let x = 44; x < 55; x += 4) g.fillRect(x, 75, 1, 27); g.fillStyle = '#7e5430'; g.fillRect(41, 75, 14, 1);
    g.fillStyle = '#2a2a2a'; g.fillRect(41, 80, 14, 2); g.fillRect(41, 95, 14, 2); g.fillStyle = '#e2c25a'; g.fillRect(52, 88, 2, 2);
    // Fenster mit Läden und Blumenkasten
    for (const wx of [16, 66]) {
      g.fillStyle = '#4a3220'; g.fillRect(wx - 2, 60, 18, 18);
      const wg = g.createLinearGradient(wx, 62, wx + 14, 76); wg.addColorStop(0, '#cdeaf6'); wg.addColorStop(.5, '#8cc4e0'); wg.addColorStop(1, '#5a8eb0'); g.fillStyle = wg; g.fillRect(wx, 62, 14, 14);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(wx + 1, 63, 2, 4); g.fillStyle = '#4a3220'; g.fillRect(wx + 6, 62, 2, 14); g.fillRect(wx, 68, 14, 2);
      g.fillStyle = '#3f6a8a'; g.fillRect(wx - 7, 60, 5, 18); g.fillRect(wx + 16, 60, 5, 18); g.fillStyle = '#2f5470'; for (let y = 62; y < 77; y += 3) { g.fillRect(wx - 7, y, 5, 1); g.fillRect(wx + 16, y, 5, 1); }
      g.fillStyle = '#6b4a2b'; g.fillRect(wx - 3, 78, 20, 4); g.fillStyle = '#4a8a3a'; g.fillRect(wx - 2, 76, 18, 2);
      const fc = ['#f07aa0', '#f3d34a', '#ffffff', '#f07aa0', '#b58af0']; for (let k = 0; k < 5; k++) { g.fillStyle = fc[k]; g.fillRect(wx - 1 + k * 4, 75, 2, 2); }
    }
    g.fillStyle = '#5a3d22'; g.fillRect(30, 60, 4, 6); g.fillStyle = '#ffcf6a'; g.fillRect(31, 62, 2, 3);
  });
})();

if (typeof world2Objects === 'function') world2Objects();
// Alle Objekt-Bilder: 1-Pixel-Umriss in dunkler Eigenfarbe, Licht oben links, Schatten unten rechts
const OBJ_SIL = {};
(function bakeObjects() {
  for (const key of Object.keys(OBJ)) {
    const sp = OBJ[key]; if (!sp || !sp.c || sp.g2) continue;
    const w = sp.c.width, h = sp.c.height, W2 = w + 2, H2 = h + 2;
    const src = sp.c.getContext('2d').getImageData(0, 0, w, h).data;
    const out = mk(W2, H2, () => {}), og = out.getContext('2d'), im = og.createImageData(W2, H2), d = im.data;
    const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3];
    const solid = (x, y) => A(x, y) > 150;
    let foot = 0;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const q = ((y + 1) * W2 + x + 1) * 4;
      if (solid(x, y)) {
        const k = (y * w + x) * 4; let r = src[k], g = src[k + 1], b = src[k + 2], f = 1;
        if (!solid(x, y - 1)) f = 1.22; else if (!solid(x - 1, y)) f = 1.1;
        if (!solid(x, y + 1)) f = .78; else if (!solid(x + 1, y)) f = Math.min(f, .86);
        d[q] = Math.min(255, r * f); d[q + 1] = Math.min(255, g * f); d[q + 2] = Math.min(255, b * f); d[q + 3] = 255;
        if (y > foot) foot = y;
      } else {
        let nb = null;
        for (const [ax, ay] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (solid(x + ax, y + ay)) { nb = (((y + ay) * w) + x + ax) * 4; break; }
        if (nb != null) { d[q] = src[nb] * .28; d[q + 1] = src[nb + 1] * .26; d[q + 2] = src[nb + 2] * .3; d[q + 3] = 235; }
        else if (A(x, y) > 0) { const k = (y * w + x) * 4; d[q] = src[k]; d[q + 1] = src[k + 1]; d[q + 2] = src[k + 2]; d[q + 3] = src[k + 3]; }
      }
    }
    og.putImageData(im, 0, 0);
    // Silhouette für Schlagschatten (ohne den weichen Bodenschatten)
    const sil = mk(W2, H2, () => {}), sg = sil.getContext('2d'), si = sg.createImageData(W2, H2), sd = si.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) { const q = ((y + 1) * W2 + x + 1) * 4; sd[q] = 16; sd[q + 1] = 22; sd[q + 2] = 34; sd[q + 3] = 255; }
    sg.putImageData(si, 0, 0);
    sp.c = out; sp.ox -= 1; sp.oy -= 1; sp.g2 = true;
    if (h >= 34 || +key === O.HOUSE) OBJ_SIL[key] = { c: sil, foot: foot + 1 };
  }
})();

// ---------- 3./4. Bodenlicht und Schlagschatten ----------
function g2Sun() {
  if (scene !== 'world') return null;
  const p = DI.p, rain = raining() ? .45 : 1;
  if (p < .5) { const a = p / .5 * Math.PI, s = Math.sin(a); return { kx: Math.cos(a) * 1.05, ky: .3 + .4 * Math.abs(Math.cos(a)), a: .4 * Math.min(1, s * 4 + .15) * rain }; }
  if (p > .9) { const k = (p - .9) / .1; return { kx: 1.05, ky: .7, a: .3 * k * .5 * rain }; }
  if (p < .6) { const k = 1 - (p - .5) / .1; return { kx: -1.05, ky: .7, a: .3 * k * .5 * rain }; }
  return { kx: -.35, ky: .45, a: .12 * rain };
}
let g2Tint = null;
function g2BuildTint() {
  if (g2Tint || typeof ground === 'undefined') return;
  const dark = mk(W, H, () => {}), light = mk(W, H, () => {});
  const dg = dark.getContext('2d'), lg = light.getContext('2d'), di = dg.createImageData(W, H), li = lg.createImageData(W, H), dd = di.data, ld = li.data;
  const TALL = new Set([O.TREE, O.PINE, O.DEAD, O.PALM, O.JTREE, O.SPINE]);
  // Wassertiefe: Abstand zum Ufer
  const dist = new Int16Array(W * H).fill(99), q = [];
  for (let i = 0; i < W * H; i++) if (ground[i] !== G.WATER) { dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, y = (i / W) | 0; if (dist[i] >= 6) continue; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + ax, ny = y + ay; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (dist[j] > dist[i] + 1) { dist[j] = dist[i] + 1; q.push(j); } } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = i * 4, gr = ground[i];
    if (gr === G.WATER) { const dep = Math.min(6, dist[i]); dd[k] = 8; dd[k + 1] = 26; dd[k + 2] = 58; dd[k + 3] = Math.max(0, dep - 1) * 22; continue; }
    const n = noise(x, y, 9, 77) * .65 + noise(x, y, 3, 78) * .35;
    let trees = 0; for (let ay = -1; ay <= 1; ay++) for (let ax = -1; ax <= 1; ax++) { const nx = x + ax, ny = y + ay; if (nx >= 0 && ny >= 0 && nx < W && ny < H && TALL.has(obj[ny * W + nx])) trees++; }
    const da = Math.max(0, (.5 - n) * .34) + Math.min(.3, trees * .045);
    dd[k] = 12; dd[k + 1] = 26; dd[k + 2] = 18; dd[k + 3] = Math.min(255, da * 255);
    const la = Math.max(0, (n - .55) * .3);
    ld[k] = 255; ld[k + 1] = 236; ld[k + 2] = 170; ld[k + 3] = la * 255;
  }
  dg.putImageData(di, 0, 0); lg.putImageData(li, 0, 0);
  g2Tint = { dark, light };
}
const g2Shadow = document.createElement('canvas');
function afterGround(cam, now, x0, y0, x1, y1, world) {
  if (g2low()) return;
  const s = cam.s, z = cam.zoom;
  if (world) {
    g2BuildTint();
    if (g2Tint) {
      const sx = Math.max(0, x0 - 1), sy = Math.max(0, y0 - 1), sw = Math.min(W, x1 + 2) - sx, sh = Math.min(H, y1 + 2) - sy;
      ctx.save(); ctx.imageSmoothingEnabled = true;
      const dx = (sx - .0) * s - cam.cx, dy = sy * s - cam.cy;
      if (!window.__gcDark) ctx.drawImage(g2Tint.dark, sx, sy, sw, sh, dx, dy, sw * s, sh * s);
      if (!window.__gcDark) { ctx.globalAlpha = 1 - DI.dk; ctx.drawImage(g2Tint.light, sx, sy, sw, sh, dx, dy, sw * s, sh * s); }
      ctx.restore();
    }
  }
  const sun = g2Sun(); if (!sun || sun.a < .02) return;
  // Alle Schlagschatten in halber Auflösung auf eine Ebene, dann einmal abgedunkelt drüber (schneller, keine doppelt dunklen Überlappungen)
  const SW = Math.max(1, Math.ceil(vw / 2)), SH = Math.max(1, Math.ceil(vh / 2));
  if (g2Shadow.width !== SW || g2Shadow.height !== SH) { g2Shadow.width = SW; g2Shadow.height = SH; }
  const sg = g2Shadow.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, SW, SH);
  let any = false;
  for (let y = Math.max(0, y0 - 1); y <= Math.min(MH - 1, y1 + 6); y++) for (let x = Math.max(0, x0 - 5); x <= Math.min(MW - 1, x1 + 5); x++) {
    const o = OB[idx(x, y)], sl = o && OBJ_SIL[o]; if (!sl) continue;
    const sp = OBJ[o], X = Math.floor(x * s - cam.cx), Y = Math.floor(y * s - cam.cy);
    const fx = X + sp.ox * z + sp.c.width * z / 2, fy = Y + (sp.oy + sl.foot) * z - (o === O.HOUSE ? 4 * z : 2 * z);
    sg.setTransform(.5 * z, 0, sun.kx * .5 * z, .5 * z * sun.ky, .5 * fx, .5 * fy);
    sg.drawImage(sl.c, -sl.c.width / 2, -sl.foot); any = true;
  }
  if (!any) return;
  ctx.save(); ctx.globalAlpha = sun.a; ctx.imageSmoothingEnabled = true; ctx.drawImage(g2Shadow, 0, 0, vw, vh);
  ctx.restore();
}

// ---------- 5. Figuren: Umriss, Volumen, Schlagschatten ----------
const G2A = (() => {
  const B = document.createElement('canvas'), bx = B.getContext('2d');
  const S = document.createElement('canvas'), sx = S.getContext('2d');
  let busy = false, defer = [], pathKind = 'none', lastEll = null, shadowStyle = false;
  // Weiche Bodenschatten / Leuchtringe landen nicht im Puffer, sondern werden direkt gemalt
  const proto = CanvasRenderingContext2D.prototype, fsDesc = Object.getOwnPropertyDescriptor(proto, 'fillStyle');
  Object.defineProperty(bx, 'fillStyle', { get() { return fsDesc.get.call(this); }, set(v) { shadowStyle = typeof v === 'string' && /^rgba\(0,\s*0,\s*0,/.test(v); fsDesc.set.call(this, v); } });
  bx.beginPath = function () { pathKind = 'none'; return proto.beginPath.call(this); };
  bx.ellipse = function (...a) { pathKind = pathKind === 'none' ? 'ell' : 'other'; lastEll = a; return proto.ellipse.apply(this, a); };
  for (const m of ['arc', 'moveTo', 'lineTo', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'arcTo']) bx[m] = function (...a) { pathKind = 'other'; return proto[m].apply(this, a); };
  bx.fill = function (...a) {
    if (busy && pathKind === 'ell' && (shadowStyle || this.globalAlpha < .6)) { defer.push({ m: this.getTransform(), e: lastEll, st: fsDesc.get.call(this), al: this.globalAlpha }); return; }
    return proto.fill.apply(this, a);
  };
  function ensure(w, h) { if (B.width < w || B.height < h) { B.width = S.width = Math.max(B.width, w); B.height = S.height = Math.max(B.height, h); } }
  // box: [links, oben, rechts, unten] in Vielfachen von z um den Fußpunkt
  function run(fn, self, args, X, Y, z, box, opt = {}) {
    if (window.g2Allow && !g2Allow(X, Y, z)) {
      if (!opt.pre) return fn.apply(self, args);
      ctx.save(); opt.pre(ctx); try { return fn.apply(self, args); } finally { ctx.restore(); }
    }
    const main = ctx, M = main.getTransform();
    const pts = [[X + box[0] * z, Y + box[1] * z], [X + box[2] * z, Y + box[1] * z], [X + box[0] * z, Y + box[3] * z], [X + box[2] * z, Y + box[3] * z]].map(([a, b]) => [M.a * a + M.c * b + M.e, M.b * a + M.d * b + M.f]);
    const mnx = Math.floor(Math.min(...pts.map(p => p[0]))) - 3, mny = Math.floor(Math.min(...pts.map(p => p[1]))) - 3;
    const w = Math.ceil(Math.max(...pts.map(p => p[0]))) + 3 - mnx, h = Math.ceil(Math.max(...pts.map(p => p[1]))) + 3 - mny;
    if (w > 1400 || h > 1400 || w < 4 || h < 4) return fn.apply(self, args);
    ensure(w, h);
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, w, h);
    bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; bx.filter = main.filter || 'none'; bx.imageSmoothingEnabled = false;
    bx.setTransform(M.a, M.b, M.c, M.d, M.e - mnx, M.f - mny);
    if (opt.pre) opt.pre(bx);
    busy = true; defer = []; ctx = bx;
    try { fn.apply(self, args); } finally { ctx = main; busy = false; bx.filter = 'none'; }
    // Volumen: oben warm aufhellen, unten abdunkeln
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalCompositeOperation = 'source-atop';
    const gr = bx.createLinearGradient(0, 0, w * .35, h); gr.addColorStop(0, 'rgba(255,244,214,.16)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,10,30,.22)');
    bx.fillStyle = gr; bx.fillRect(0, 0, w, h); bx.globalCompositeOperation = 'source-over';
    // Silhouette
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, w, h);
    sx.drawImage(B, 0, 0, w, h, 0, 0, w, h); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#1a1210'; sx.fillRect(0, 0, w, h); sx.globalCompositeOperation = 'source-over';
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
    // Schlagschatten der Figur
    const sun = g2Sun(), fx = M.a * X + M.c * Y + M.e, fy = M.b * X + M.d * Y + M.f;
    if (sun && sun.a > .02 && !opt.noCast) {
      main.save(); main.globalAlpha *= sun.a * .8; main.setTransform(1, 0, sun.kx, sun.ky, fx, fy);
      main.drawImage(S, 0, 0, w, h, mnx - fx, (mny - fy), w, h); main.restore();
    }
    for (const dz of defer) { main.save(); main.setTransform(dz.m.a, dz.m.b, dz.m.c, dz.m.d, dz.m.e + mnx, dz.m.f + mny); main.globalAlpha *= dz.al; main.fillStyle = dz.st; main.beginPath(); main.ellipse(...dz.e); main.fill(); main.restore(); }
    const o = Math.max(1, Math.round(z * dpr * 1.1));
    for (const [ax, ay] of [[-o, 0], [o, 0], [0, -o], [0, o]]) main.drawImage(S, 0, 0, w, h, mnx + ax, mny + ay, w, h);
    main.drawImage(B, 0, 0, w, h, mnx, mny, w, h);
    main.restore();
  }
  const skip = () => busy || g2low() || typeof ctx === 'undefined' || ctx.canvas !== cv;
  return { run, skip };
})();
{
  const _k = drawKnight;
  drawKnight = function (X, Y, z, o, now) {
    if (G2A.skip() || o.dead || o.ghost || o.noSword || ctx.globalAlpha < .9) return _k.apply(this, arguments);
    return G2A.run(_k, this, arguments, X, Y, z, [-34, -62, 34, 8]);
  };
  const _p = drawPeasant;
  drawPeasant = function (X, Y, z, o, now) { if (G2A.skip() || ctx.globalAlpha < .9) return _p.apply(this, arguments); return G2A.run(_p, this, arguments, X, Y, z, [-22, -58, 22, 8]); };
  const _h = drawHorse;
  drawHorse = function (X, Y, z) { if (G2A.skip()) return _h.apply(this, arguments); return G2A.run(_h, this, arguments, X, Y, z, [-24, -36, 26, 8]); };
  if (window.drawMyHorse) { const _mh = window.drawMyHorse; window.drawMyHorse = function (X, Y, z) { if (G2A.skip()) return _mh.apply(this, arguments); return G2A.run(_mh, this, arguments, X, Y, z, [-26, -40, 28, 8]); }; }
  const _f = drawFox;
  drawFox = function (X, Y, z) { if (G2A.skip()) return _f.apply(this, arguments); return G2A.run(_f, this, arguments, X, Y, z, [-16, -18, 16, 6]); };
  // Monster: Körper im Puffer, Leiste/Name/Effekte danach normal darüber
  const _m = drawMonster;
  drawMonster = function (m, X, Y, z, now) {
    if (G2A.skip() || (m.t >= 13 && m.t < 16) || BOSS(m.t) || m.t === 6 || (scene === 'dungeon' && dungeon && dungeon.def && dungeon.def.spook && m.t === 8)) return _m.apply(this, arguments);
    const elite = !!m.elite, sc = elite ? 1.25 : 1, frozen = m.frozenUntil && now < m.frozenUntil || m.frozen;
    if (frozen) return _m.apply(this, arguments);
    if (elite) { ctx.save(); ctx.globalAlpha = .35 + .15 * Math.sin(now / 200); ell(ctx, X, Y - 6 * z, 18 * z, 12 * z, '#ffd23a'); ctx.restore(); }
    const body = { ...m, hpPct: 100, elite: false, alertAt: 0, hitAt: 0 };
    const top = (MT[m.t].top || 24) * 1.2 + 14, wide = m.t === 7 ? 2.6 : 1;
    const box = [-30 * wide * sc, -top * wide * sc, 30 * wide * sc, 8 * wide];
    G2A.run(_m, this, [body, X, Y, z, now], X, Y, z, box, { pre: elite ? b => { b.translate(X, Y); b.scale(sc, sc); b.translate(-X, -Y); } : null });
    // Overlays wie im Original (ohne Körper)
    const tp = MT[m.t].top * z * sc;
    if (now - (m.hitAt || 0) < 110) { ctx.save(); ctx.globalAlpha = .55; ell(ctx, X, Y - tp * .45, 11 * z * sc, 10 * z * sc, '#fff'); ctx.restore(); }
    if (m.alertAt && now - m.alertAt < 900) { ctx.font = `700 ${18 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.fillStyle = '#ff5a3a'; const yy = Y - tp - 14 * z; ctx.strokeText('!', X, yy); ctx.fillText('!', X, yy); }
    if (m.hpPct < 100 || elite) {
      const bw = 26 * z, by = Y - tp - 4 * z;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - bw / 2 - 1, by - 1, bw + 2, 5 * z + 2);
      ctx.fillStyle = m.hpPct > 50 ? '#7bd35b' : m.hpPct > 25 ? '#f0c040' : '#e5533f'; ctx.fillRect(X - bw / 2, by, bw * clamp(m.hpPct, 0, 100) / 100, 5 * z);
      if (elite) { const lbl = (window.eliteTag ? window.eliteTag(m) : 'Champion: ') + MT[m.t].name; ctx.font = `700 ${11 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.lineWidth = 3; ctx.strokeText(lbl, X, by - 4 * z); ctx.fillText(lbl, X, by - 4 * z); }
    }
    ctx.textAlign = 'left';
  };
}
