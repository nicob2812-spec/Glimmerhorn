'use strict';
// ================= Neue Gegenstands-Symbole (24x24, jede Stufe mit eigener Form und Farbe) =================
const IC_PAL = [
  { m: '#a06f3e', d: '#5e3d1e', l: '#d0a269', a: '#8b939b', g: null },      // 0 Leder / Rost
  { m: '#8e98a3', d: '#4f5862', l: '#c9d2dc', a: '#7a5230', g: null },      // 1 Eisen
  { m: '#d3dbe5', d: '#7c8898', l: '#ffffff', a: '#3f6fb0', g: null },      // 2 Stahl
  { m: '#4f7fc8', d: '#243f78', l: '#a8d6ff', a: '#7ff0ff', g: '#7ff0ff' }, // 3 Runen
  { m: '#c43a2a', d: '#6a1810', l: '#ff8f4f', a: '#ffd23a', g: '#ff9a3a' }, // 4 Drache
  { m: '#7fe0d0', d: '#2a8a80', l: '#eafffb', a: '#ffffff', g: '#b9fff2' }, // 5 Mithril
  { m: '#5546b8', d: '#241c60', l: '#c0b0ff', a: '#ffe27a', g: '#e0c0ff' }, // 6 Sterne
];
const TIER_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const ICON2 = {};
(function () {
  const GOLD = '#e2b54a', GOLDD = '#9a742a', WOOD = '#6b4a2b', WOODD = '#3f2a16', INK = '#151010';
  // Klinge schräg von unten links nach oben rechts
  function blade(p, x0, y0, len, w, P, opt = {}) {
    for (let i = 0; i < len; i++) {
      const c = opt.curve ? Math.round(Math.sin(i / len * Math.PI) * opt.curve) : 0, ww = opt.taper && i > len - 3 ? Math.max(1, w - (i - (len - 3))) : w;
      p(x0 + i + c, y0 - i - ww + 1, ww, ww, P.m);
      p(x0 + i + c, y0 - i - ww + 1, 1, 1, P.l);
      if (ww > 1) p(x0 + i + c + ww - 1, y0 - i, 1, 1, P.d);
      if (opt.saw && i % 3 === 1 && i < len - 2) p(x0 + i + c + ww, y0 - i + 1, 1, 1, P.d);
    }
  }
  const star = (p, x, y, col, big) => { p(x, y - 1, 1, 3, col); p(x - 1, y, 3, 1, col); if (big) { p(x, y - 2, 1, 5, col); p(x - 2, y, 5, 1, col); p(x, y, 1, 1, '#ffffff'); } };
  const D = {
    w(p, t, P) {
      if (t === 0) { blade(p, 8, 15, 12, 3, { m: '#9a8f86', l: '#c4b8ad', d: '#6a5a50' }, { taper: 1 }); p(11, 11, 2, 1, '#a04a22'); p(15, 8, 1, 2, '#a04a22'); p(13, 12, 1, 1, '#6a5a50'); p(17, 5, 1, 1, '#a04a22'); p(5, 13, 6, 2, WOOD); p(4, 17, 4, 4, WOOD); p(5, 18, 2, 2, WOODD); p(6, 15, 3, 3, WOODD); }
      else if (t === 1) { blade(p, 8, 15, 13, 3, P, { taper: 1 }); p(4, 12, 8, 2, P.d); p(5, 12, 6, 1, P.m); p(5, 15, 4, 4, WOOD); p(3, 18, 4, 4, P.d); p(4, 19, 2, 2, P.m); }
      else if (t === 2) { blade(p, 8, 16, 13, 3, P, { taper: 1 }); for (let i = 1; i < 10; i++) p(9 + i, 14 - i, 1, 1, P.d); p(3, 12, 10, 2, GOLD); p(3, 13, 10, 1, GOLDD); p(5, 15, 4, 4, P.a); p(6, 16, 1, 1, '#9fc0f0'); p(2, 18, 4, 4, GOLD); p(3, 19, 2, 2, '#fff1c1'); }
      else if (t === 3) { blade(p, 8, 16, 13, 3, P, { taper: 1 }); for (let i = 1; i < 11; i += 3) { p(9 + i, 14 - i, 2, 1, P.a); p(10 + i, 13 - i, 1, 1, '#ffffff'); } p(3, 10, 2, 3, P.a); p(4, 12, 9, 2, P.d); p(11, 13, 2, 3, P.a); p(5, 15, 4, 4, '#2a2a3a'); p(2, 18, 4, 4, P.d); p(3, 19, 2, 2, P.a); }
      else if (t === 4) { blade(p, 7, 17, 15, 3, P, { curve: 2.6, saw: 1, taper: 1 }); for (let i = 2; i < 12; i += 2) p(8 + i + Math.round(Math.sin(i / 15 * Math.PI) * 2.6), 15 - i, 1, 1, P.a); p(3, 13, 9, 2, GOLD); p(2, 11, 2, 3, GOLD); p(11, 14, 2, 3, GOLD); p(4, 16, 4, 4, INK); p(2, 19, 4, 4, P.m); p(3, 20, 2, 2, P.a); }
      else if (t === 5) { blade(p, 9, 15, 14, 2, P, { taper: 1 }); p(10, 13, 1, 1, '#ffffff'); p(15, 8, 1, 1, '#ffffff'); p(2, 9, 3, 2, P.l); p(4, 11, 3, 2, P.l); p(6, 13, 5, 2, P.m); p(11, 15, 3, 2, P.l); p(13, 17, 3, 2, P.l); p(1, 8, 2, 1, '#ffffff'); p(15, 19, 2, 1, '#ffffff'); p(5, 15, 4, 4, '#e8e8f0'); p(3, 18, 3, 3, P.d); p(4, 19, 1, 1, '#ffffff'); }
      else { blade(p, 8, 17, 14, 4, P, { taper: 1 }); for (let i = 0; i < 12; i++) p(8 + i, 14 - i, 1, 1, P.a); for (let i = 1; i < 11; i += 2) p(10 + i, 15 - i, 1, 1, P.l); p(2, 12, 12, 2, GOLD); p(2, 13, 12, 1, GOLDD); star(p, 8, 12, '#fff1c1', 1); p(5, 16, 4, 4, P.d); p(2, 19, 4, 4, GOLD); star(p, 20, 4, '#ffffff'); star(p, 4, 5, P.l); }
    },
    a(p, t, P) {
      const sh = t >= 2 ? 4 : t === 1 ? 3 : 0;
      p(6, 5, 12, 15, P.m); p(7, 20, 10, 1, P.d);
      if (sh) { p(6 - sh, 5, sh, t >= 2 ? 6 : 5, P.m); p(18, 5, sh, t >= 2 ? 6 : 5, P.m); p(6 - sh, 5, sh, 1, P.l); p(18, 5, sh, 1, P.l); p(6 - sh, 10, sh, 1, P.d); p(18, 10, sh, 1, P.d); }
      p(10, 3, 4, 3, P.d); p(6, 5, 4, 1, P.l); p(14, 5, 4, 1, P.l); p(6, 6, 1, 13, P.l); p(17, 6, 1, 14, P.d);
      if (t === 0) { for (let y = 7; y < 16; y += 3) { p(11, y, 1, 1, '#e8d8b0'); p(12, y + 1, 1, 1, '#e8d8b0'); } p(6, 16, 12, 2, WOODD); p(11, 16, 2, 2, GOLD); }
      else if (t === 1) { for (let y = 7; y < 19; y += 2) for (let x = 7 + (y >> 1) % 2; x < 17; x += 2) p(x, y, 1, 1, P.d); p(6, 16, 12, 2, P.a); p(11, 16, 2, 2, GOLD); }
      else if (t === 2) { p(8, 8, 8, 5, P.l); p(9, 9, 6, 3, P.m); p(11, 6, 2, 12, P.d); p(6, 15, 12, 2, P.a); p(11, 15, 2, 2, GOLD); p(3, 6, 2, 1, '#ffffff'); p(19, 6, 2, 1, '#ffffff'); }
      else if (t === 3) { p(8, 8, 8, 6, P.d); p(11, 8, 2, 6, P.a); p(9, 10, 6, 2, P.a); p(11, 10, 2, 2, '#ffffff'); p(6, 16, 12, 2, '#1c2a4a'); p(2, 5, 4, 1, P.a); p(18, 5, 4, 1, P.a); p(7, 19, 10, 1, P.a); }
      else if (t === 4) { for (let y = 7; y < 19; y += 3) for (let x = 7 + (y % 2) * 2; x < 16; x += 4) { p(x, y, 3, 2, P.l); p(x, y + 2, 3, 1, P.d); } p(1, 3, 2, 3, P.a); p(3, 2, 2, 3, P.a); p(19, 2, 2, 3, P.a); p(21, 3, 2, 3, P.a); p(6, 16, 12, 2, INK); p(11, 16, 2, 2, P.a); }
      else if (t === 5) { p(8, 7, 8, 8, P.l); p(10, 9, 4, 4, '#ffffff'); p(11, 10, 2, 2, '#5ad0ff'); p(1, 3, 3, 2, P.l); p(20, 3, 3, 2, P.l); p(0, 2, 2, 1, '#ffffff'); p(22, 2, 2, 1, '#ffffff'); p(6, 16, 12, 1, P.d); p(8, 18, 8, 1, P.l); }
      else { p(8, 2, 2, 4, GOLD); p(14, 2, 2, 4, GOLD); p(6, 5, 12, 1, GOLD); p(2, 5, 4, 1, GOLD); p(18, 5, 4, 1, GOLD); p(6, 16, 12, 2, GOLD); p(6, 17, 12, 1, GOLDD); star(p, 12, 11, '#ffe27a', 1); star(p, 8, 8, P.l); star(p, 16, 14, P.l); p(2, 10, 4, 1, GOLD); p(18, 10, 4, 1, GOLD); }
    },
    s(p, t, P) {
      if (t <= 1) { for (let y = 0; y < 16; y++) { const w = Math.round(Math.sqrt(64 - (y - 7.5) * (y - 7.5)) * 2); p(12 - (w >> 1), 4 + y, w, 1, t ? P.m : P.m); } if (t === 0) { for (let x = 6; x < 19; x += 4) p(x, 5, 1, 14, P.d); p(5, 8, 14, 1, '#8b939b'); p(5, 15, 14, 1, '#8b939b'); p(10, 10, 4, 4, '#8b939b'); p(11, 11, 2, 2, '#c9d2dc'); } else { p(6, 6, 6, 2, P.l); p(10, 10, 4, 4, P.d); p(11, 11, 2, 2, P.l); for (const [x, y] of [[12, 5], [6, 11], [17, 11], [12, 18], [8, 7], [16, 7], [8, 16], [16, 16]]) p(x, y, 1, 1, P.d); } }
      else if (t === 2) { p(6, 2, 12, 20, P.m); p(6, 2, 12, 1, P.l); p(6, 2, 1, 20, P.l); p(17, 3, 1, 19, P.d); p(6, 21, 12, 1, P.d); p(11, 3, 2, 18, P.a); p(7, 10, 10, 2, P.a); p(7, 3, 1, 1, GOLD); p(16, 3, 1, 1, GOLD); p(7, 20, 1, 1, GOLD); p(16, 20, 1, 1, GOLD); }
      else {
        const top = t === 4 ? 4 : 3;
        for (let y = 0; y < 18; y++) { const w = y < 8 ? 16 : Math.max(2, 16 - (y - 7) * 1.6 | 0); p(12 - (w >> 1), top + y, w, 1, P.m); }
        p(4, top, 16, 1, P.l); p(4, top, 1, 8, P.l); p(19, top + 1, 1, 8, P.d);
        if (t === 3) { p(11, 6, 2, 11, P.a); p(8, 9, 8, 2, P.a); p(11, 9, 2, 2, '#ffffff'); p(6, 5, 2, 1, P.a); p(16, 5, 2, 1, P.a); }
        else if (t === 4) { p(3, 1, 2, 4, P.a); p(19, 1, 2, 4, P.a); p(11, 1, 2, 3, P.a); p(8, 9, 8, 5, P.a); p(9, 10, 6, 3, '#ff8f4f'); p(11, 9, 2, 5, INK); p(6, 6, 2, 1, P.l); p(16, 6, 2, 1, P.l); p(11, 17, 2, 3, P.d); }
        else if (t === 5) { p(11, 4, 2, 15, '#ffffff'); p(6, 7, 5, 1, P.l); p(13, 7, 5, 1, P.l); p(7, 9, 4, 1, P.l); p(13, 9, 4, 1, P.l); p(8, 11, 3, 1, P.l); p(13, 11, 3, 1, P.l); p(1, 5, 3, 2, P.l); p(20, 5, 3, 2, P.l); p(11, 8, 2, 2, '#5ad0ff'); }
        else { p(4, 3, 16, 1, GOLD); p(4, 3, 1, 8, GOLD); p(19, 3, 1, 8, GOLD); star(p, 12, 10, '#ffe27a', 1); star(p, 7, 6, P.l); star(p, 17, 6, P.l); star(p, 12, 16, P.l); p(11, 20, 2, 2, GOLD); }
      }
    },
    h(p, t, P) {
      if (t === 6) { p(4, 10, 16, 8, GOLD); p(4, 16, 16, 2, GOLDD); for (const x of [4, 8, 11, 15, 19]) p(x, x === 11 ? 3 : 6, x === 11 ? 2 : 1, x === 11 ? 7 : 4, GOLD); p(4, 6, 2, 4, GOLD); p(18, 6, 2, 4, GOLD); p(5, 10, 14, 1, '#fff1c1'); p(11, 12, 2, 3, P.l); p(6, 12, 2, 2, '#ff5a7a'); p(16, 12, 2, 2, '#5ad0ff'); star(p, 12, 2, '#ffffff', 1); return; }
      p(6, 5, 12, 13, P.m); p(5, 8, 14, 9, P.m); p(7, 4, 10, 1, P.m); p(7, 4, 10, 1, P.l); p(6, 5, 2, 6, P.l); p(5, 17, 14, 2, P.d); p(17, 6, 2, 11, P.d);
      if (t === 0) { p(5, 13, 14, 2, WOODD); p(8, 6, 1, 7, P.d); p(15, 6, 1, 7, P.d); p(9, 17, 6, 3, '#e8c9a0'); }
      else if (t === 1) { p(5, 11, 14, 1, P.d); p(11, 11, 2, 8, P.l); p(7, 13, 4, 2, INK); p(13, 13, 4, 2, INK); p(11, 2, 2, 3, P.d); }
      else if (t === 2) { p(6, 11, 12, 4, P.d); p(7, 12, 10, 1, INK); p(7, 14, 10, 1, INK); p(11, 2, 2, 3, P.a); p(10, 0, 5, 3, P.a); p(14, 1, 4, 5, '#c0392b'); p(16, 4, 3, 5, '#c0392b'); }
      else if (t === 3) { p(6, 11, 12, 4, '#101828'); p(8, 12, 3, 2, P.a); p(13, 12, 3, 2, P.a); p(9, 12, 1, 1, '#ffffff'); p(14, 12, 1, 1, '#ffffff'); p(11, 3, 2, 8, P.a); p(11, 15, 2, 4, P.d); }
      else if (t === 4) { p(2, 2, 2, 7, P.a); p(4, 6, 2, 4, P.a); p(20, 2, 2, 7, P.a); p(18, 6, 2, 4, P.a); p(1, 1, 2, 2, '#fff1c1'); p(21, 1, 2, 2, '#fff1c1'); p(6, 11, 12, 3, INK); p(8, 12, 2, 1, '#ffb040'); p(14, 12, 2, 1, '#ffb040'); p(10, 3, 4, 2, P.l); p(11, 14, 2, 5, P.d); }
      else { p(1, 3, 4, 2, P.l); p(2, 5, 4, 2, P.l); p(3, 7, 3, 2, '#ffffff'); p(19, 3, 4, 2, P.l); p(18, 5, 4, 2, P.l); p(18, 7, 3, 2, '#ffffff'); p(7, 11, 10, 3, '#12303a'); p(11, 8, 2, 11, P.l); p(11, 5, 2, 2, '#5ad0ff'); }
    },
    l(p, t, P) {
      p(6, 3, 12, 5, P.m); p(6, 8, 5, 12, P.m); p(13, 8, 5, 12, P.m); p(6, 3, 12, 1, P.l); p(6, 4, 1, 16, P.l); p(10, 8, 1, 12, P.d); p(17, 4, 1, 16, P.d); p(6, 3, 12, 2, t === 0 ? WOODD : t >= 6 ? GOLD : P.d); p(11, 3, 2, 2, GOLD);
      if (t === 1) for (let y = 9; y < 19; y += 2) for (const x0 of [7, 14]) for (let x = x0 + (y >> 1) % 2; x < x0 + 3; x += 2) p(x, y, 1, 1, P.d);
      if (t >= 2) { p(6, 12, 5, 3, P.l); p(13, 12, 5, 3, P.l); p(7, 13, 3, 1, t >= 3 ? P.a : P.d); p(14, 13, 3, 1, t >= 3 ? P.a : P.d); }
      if (t === 4) { p(4, 11, 2, 2, P.a); p(18, 11, 2, 2, P.a); p(7, 17, 3, 1, P.l); p(14, 17, 3, 1, P.l); }
      if (t === 5) { p(7, 9, 1, 3, '#ffffff'); p(14, 9, 1, 3, '#ffffff'); p(6, 19, 5, 1, '#ffffff'); p(13, 19, 5, 1, '#ffffff'); }
      if (t === 6) { star(p, 8, 17, '#ffe27a'); star(p, 15, 10, '#ffe27a'); p(6, 19, 5, 1, GOLD); p(13, 19, 5, 1, GOLD); }
      p(6, 20, 5, 1, INK); p(13, 20, 5, 1, INK);
    },
    f(p, t, P) {
      for (const x of [2, 13]) {
        p(x + 2, 4, 5, 12, P.m); p(x, 15, 9, 5, P.m); p(x + 2, 4, 5, 1, P.l); p(x + 2, 5, 1, 10, P.l); p(x + 6, 5, 1, 10, P.d); p(x, 15, 3, 1, P.l); p(x, 20, 9, 1, INK);
        if (t === 0) { p(x + 2, 7, 5, 1, WOODD); p(x + 2, 10, 5, 1, WOODD); }
        if (t >= 1) p(x, 18, 9, 2, P.d);
        if (t >= 2) { p(x + 1, 3, 7, 2, P.l); p(x + 2, 9, 5, 2, t >= 3 ? P.a : P.d); }
        if (t === 4) { p(x - 1, 14, 2, 2, P.a); p(x + 7, 2, 2, 2, P.a); }
        if (t === 5) { p(x + 7, 6, 3, 1, '#ffffff'); p(x + 7, 8, 2, 1, '#ffffff'); p(x + 7, 4, 4, 1, P.l); }
        if (t === 6) { p(x + 1, 3, 7, 1, GOLD); star(p, x + 4, 12, '#ffe27a'); p(x, 18, 9, 1, GOLD); }
      }
    },
    g(p, t, P) {
      p(6, 7, 11, 10, P.m); p(3, 10, 3, 6, P.m); for (let i = 0; i < 4; i++) { p(6 + i * 3, 2 + (i === 0 || i === 3 ? 1 : 0), 2, 6, P.m); p(6 + i * 3, 2 + (i === 0 || i === 3 ? 1 : 0), 2, 1, P.l); }
      p(6, 7, 1, 9, P.l); p(16, 8, 1, 9, P.d); p(7, 17, 9, 4, P.d); p(7, 17, 9, 1, t >= 6 ? GOLD : t >= 2 ? P.l : P.m);
      if (t === 0) { p(8, 10, 7, 1, WOODD); p(8, 13, 7, 1, WOODD); }
      if (t === 1) for (let y = 9; y < 16; y += 2) for (let x = 7 + (y >> 1) % 2; x < 16; x += 2) p(x, y, 1, 1, P.d);
      if (t >= 2) { p(8, 9, 7, 5, P.l); p(9, 10, 5, 3, t >= 3 ? P.a : P.m); }
      if (t === 3) p(11, 11, 1, 1, '#ffffff');
      if (t === 4) { for (let i = 0; i < 4; i++) p(6 + i * 3, i === 0 || i === 3 ? 1 : 0, 2, 2, '#fff1c1'); p(2, 9, 2, 2, '#fff1c1'); }
      if (t === 5) { p(17, 9, 3, 2, P.l); p(17, 12, 4, 2, '#ffffff'); p(11, 11, 1, 1, '#5ad0ff'); }
      if (t === 6) { star(p, 11, 11, '#ffe27a', 1); p(7, 20, 9, 1, GOLD); }
    },
    c(p, t, P) {
      const C = [['#8a6a48', '#5a4028', '#b08a60'], ['#5f7a3a', '#3a4f20', '#8aa85a'], ['#9a2f2a', '#5e1512', '#d05a4a'], [P.m, P.d, P.l], [P.m, P.d, P.l], [P.m, P.d, P.l], [P.m, P.d, P.l]][t];
      for (let y = 0; y < 17; y++) { const w = 10 + Math.min(8, y); p(12 - (w >> 1), 4 + y, w, 1, C[0]); }
      p(7, 4, 2, 6, C[2]); for (let y = 6; y < 21; y++) { p(12 - ((10 + Math.min(8, y - 4)) >> 1), y, 2, 1, C[1]); p(12 + ((10 + Math.min(8, y - 4)) >> 1) - 2, y, 2, 1, C[1]); }
      p(11, 6, 2, 14, C[1]); p(8, 2, 8, 3, t >= 2 ? GOLD : WOOD); p(11, 3, 2, 2, t >= 3 ? P.a : t >= 2 ? '#fff1c1' : WOODD);
      if (t <= 1) { p(4, 20, 3, 1, C[1]); p(10, 20, 2, 1, 'rgba(0,0,0,0)'); } else p(3, 19, 18, 2, t >= 6 ? GOLD : C[2]);
      if (t === 3) { p(7, 10, 2, 2, P.a); p(15, 13, 2, 2, P.a); p(8, 15, 1, 2, P.a); }
      if (t === 4) { for (let x = 3; x < 21; x += 4) p(x, 21, 2, 2, C[0]); p(6, 9, 3, 1, P.l); p(15, 9, 3, 1, P.l); p(5, 13, 3, 1, P.l); p(16, 13, 3, 1, P.l); }
      if (t === 5) { p(5, 9, 5, 1, '#ffffff'); p(14, 9, 5, 1, '#ffffff'); p(4, 12, 6, 1, '#ffffff'); p(14, 12, 6, 1, '#ffffff'); p(4, 15, 6, 1, '#ffffff'); p(14, 15, 6, 1, '#ffffff'); }
      if (t === 6) { star(p, 8, 10, '#ffe27a'); star(p, 16, 9, '#ffffff'); star(p, 15, 15, '#ffe27a'); star(p, 7, 16, '#ffffff'); }
    },
    n(p, t, P) {
      const ch = t >= 2 ? (t >= 6 ? GOLD : '#d8dde4') : t === 1 ? '#d0703a' : '#8a6a48';
      for (let i = 0; i < 8; i++) { p(4 + i, 2 + i, 1, 2, ch); p(19 - i, 2 + i, 1, 2, ch); }
      const gem = ['#e8e2cf', '#d0703a', '#dfe5ec', '#7ff0ff', '#ff5a3a', '#7fe0d0', '#ffe27a'][t];
      if (t === 0) { p(10, 11, 4, 8, gem); p(9, 12, 6, 2, gem); p(9, 17, 6, 2, gem); p(11, 12, 1, 6, '#ffffff'); }
      else if (t === 1) { p(8, 11, 8, 8, ch); p(10, 13, 4, 4, '#7a3a18'); p(9, 12, 2, 1, '#f0a070'); }
      else if (t === 2) { p(9, 10, 6, 10, ch); p(8, 12, 8, 6, ch); p(10, 12, 4, 6, '#5ab8ff'); p(10, 12, 2, 2, '#ffffff'); }
      else if (t === 3) { for (let y = 0; y < 10; y++) { const w = y < 5 ? 2 + y * 2 : 20 - y * 2; p(12 - w / 2, 10 + y, w, 1, y % 3 === 0 ? P.d : P.m); } p(11, 12, 2, 6, gem); p(9, 14, 6, 2, gem); p(11, 14, 2, 2, '#ffffff'); }
      else if (t === 4) { p(8, 11, 4, 4, gem); p(12, 11, 4, 4, gem); p(8, 13, 8, 4, gem); p(9, 17, 6, 2, gem); p(11, 19, 2, 2, gem); p(9, 12, 2, 2, '#ffb09a'); p(7, 10, 10, 1, GOLD); }
      else if (t === 5) { p(11, 10, 2, 2, gem); p(10, 12, 4, 3, gem); p(9, 15, 6, 4, gem); p(10, 19, 4, 1, gem); p(10, 15, 2, 2, '#ffffff'); p(6, 12, 3, 1, P.l); p(15, 12, 3, 1, P.l); p(5, 10, 3, 1, '#ffffff'); p(16, 10, 3, 1, '#ffffff'); }
      else { p(8, 11, 8, 8, P.m); p(7, 13, 10, 4, P.m); star(p, 12, 15, gem, 1); p(8, 11, 8, 1, GOLD); p(8, 18, 8, 1, GOLD); star(p, 5, 18, '#ffffff'); star(p, 19, 12, P.l); }
    },
    r(p, t, P) {
      const band = t >= 6 ? GOLD : t >= 5 ? P.l : t >= 4 ? GOLD : t === 3 ? '#9fb8e0' : t === 2 ? '#d8dde4' : t === 1 ? '#d0703a' : '#8a6a48', bd = t === 0 ? WOODD : t === 1 ? '#7a3a18' : '#6a6f7a';
      for (let a = 0; a < 40; a++) { const x = 12 + Math.cos(a / 40 * 6.283) * 6, y = 14 + Math.sin(a / 40 * 6.283) * 6; p(Math.round(x) - 1, Math.round(y) - 1, 2, 2, a > 4 && a < 18 ? bd : band); }
      const gem = ['', '', '#dfe5ec', '#7ff0ff', '#ff5a3a', '#7fe0d0', '#c070ff'][t];
      if (t === 0) { p(10, 6, 4, 3, band); p(11, 7, 2, 1, WOODD); }
      else if (t === 1) { p(9, 5, 6, 4, band); p(10, 6, 4, 2, '#f0a070'); }
      else if (t === 2) { p(10, 4, 4, 5, gem); p(9, 5, 6, 3, gem); p(10, 5, 2, 1, '#ffffff'); p(9, 9, 6, 1, band); }
      else if (t === 3) { p(9, 3, 6, 6, P.d); p(10, 4, 4, 4, gem); p(11, 5, 2, 2, '#ffffff'); p(8, 9, 8, 1, band); }
      else if (t === 4) { p(9, 4, 6, 5, gem); p(11, 2, 2, 2, gem); p(8, 6, 8, 2, gem); p(10, 5, 2, 2, '#ffd0a0'); p(8, 9, 8, 1, GOLD); p(7, 4, 2, 2, GOLD); p(15, 4, 2, 2, GOLD); }
      else if (t === 5) { p(11, 2, 2, 7, gem); p(10, 4, 4, 4, gem); p(11, 4, 1, 2, '#ffffff'); p(7, 6, 3, 1, P.l); p(14, 6, 3, 1, P.l); p(6, 4, 2, 1, '#ffffff'); p(16, 4, 2, 1, '#ffffff'); }
      else { p(9, 3, 6, 6, P.m); star(p, 12, 6, '#ffe27a', 1); p(8, 9, 8, 1, GOLD); star(p, 5, 5, '#ffffff'); star(p, 19, 8, P.l); }
    },
  };
  function outline(c, col) {
    const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, src = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) src[i] = a[i * 4 + 3] > 40 ? 1 : 0;
    const r = parseInt(col.slice(1, 3), 16), gg = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) continue; if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) { a[i * 4] = r; a[i * 4 + 1] = gg; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; } }
    g.putImageData(d, 0, 0);
  }
  window.iconOutline = outline;
  const _icon = icon;
  const cache2 = new Map();
  icon = function (kind, t = 0) {
    const fn = D[kind] || ICON2[kind];
    if (!fn) return _icon(kind, t);
    const k = kind + ':' + t; if (cache2.has(k)) return cache2.get(k);
    const tt = clamp(t | 0, 0, 6), P = IC_PAL[tt];
    const c = mk(24, 24, g => { const p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); }; fn(p, tt, P, g); });
    outline(c, '#120c0a');
    const url = c.toDataURL(); cache2.set(k, url); return url;
  };
  if (typeof iconImgs !== 'undefined') iconImgs.clear();
  // Stufe als kleine Marke am Platz, damit man Teile auf einen Blick einordnen kann
  const _slotBtn = slotBtn;
  slotBtn = function (it, selected, label) {
    const b = _slotBtn.apply(this, arguments);
    if (it) { const tg = el('i', 'tier t' + it.t, TIER_ROMAN[it.t] || ''); b.append(tg); if (it.u) b.classList.add('uq'); if (it.up) { const u = el('i', 'upg', '+' + it.up); b.append(u); } }
    return b;
  };
})();
