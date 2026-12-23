'use strict';
// ================= 3D-Modelle, Teil 2 =================
// Kreaturen genau nach ihren Pixel-Vorlagen (monsprites.js) und besondere Gegner-Körper.
// Maße der Kreaturen stehen in Pixeln der Vorlage und werden am Ende mit U umgerechnet.
(() => {
  if (typeof M3D === 'undefined' || !M3D.ok) return;
  const G = M3D.geo, { box, lathe, ball, horiz, tri } = G, { builder, model, pal, rgb } = M3D;
  const W = [1, 1, 1], D8 = [.72, .72, .72], GL = [1.3, 1.3, 1.3], EW = [1.4, 1.4, 1.4], EP = [.09, .07, .12], GOLD = [.95, .78, .3], PI = Math.PI, U = .042;
  const MEMO = new Map();
  function memo(key, f) { const lw = G.low(); if (lw) key += '~'; let m = MEMO.get(key); if (m) return m; const sm = G.smooth(true); try { m = f(); } finally { G.smooth(sm); } MEMO.set(key, m); if (!lw && m && typeof m === 'object' && !m.lowF) { const k0 = key; m.lowF = () => { G.low(true); try { return memo(k0, f); } finally { G.low(false); } }; } return m; }
  // ---------- Bau-Helfer ----------
  // Geometrie aus fn gedreht (R = Ry * Rx * Rz), vergrößert und verschoben anfügen
  function at(v, T, fn) {
    const t = []; fn(t); const rx = T.rx || 0, ry = T.ry || 0, rz = T.rz || 0, s = T.s || 1, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    const m = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx], ox = T.x || 0, oy = T.y || 0, oz = T.z || 0;
    for (let i = 0; i < t.length; i += 11) {
      const x = t[i] * s, y = t[i + 1] * s, z = t[i + 2] * s, nx = t[i + 3], ny = t[i + 4], nz = t[i + 5];
      v.push(m[0] * x + m[1] * y + m[2] * z + ox, m[3] * x + m[4] * y + m[5] * z + oy, m[6] * x + m[7] * y + m[8] * z + oz, m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz, t[i + 6], t[i + 7], t[i + 8], t[i + 9], t[i + 10]);
    }
  }
  // Kegel mit Fuß bei (x,y,z), Spitze zeigt nach oben und wird mit rx/rz gekippt
  const spike = (v, x, y, z, r, h, slot, col, rx, rz, seg) => at(v, { x, y, z, rx: rx || 0, rz: rz || 0 }, t => lathe(t, 0, 0, 0, [[r, 0], [0, h]], seg || 5, slot, col || W));
  // Stab von a nach b mit Radius r0 -> r1
  function rod(v, a, b, r0, r1, slot, col, seg) {
    seg = seg || 5; col = col || W; const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1, n = [d[0] / L, d[1] / L, d[2] / L], u = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
    let p = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; const pl = Math.hypot(p[0], p[1], p[2]) || 1; p = [p[0] / pl, p[1] / pl, p[2] / pl];
    const q = [n[1] * p[2] - n[2] * p[1], n[2] * p[0] - n[0] * p[2], n[0] * p[1] - n[1] * p[0]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const pt = (c, r, j) => { const an = j / seg * PI * 2, cs = Math.cos(an) * r, sn = Math.sin(an) * r; return [c[0] + p[0] * cs + q[0] * sn, c[1] + p[1] * cs + q[1] * sn, c[2] + p[2] * cs + q[2] * sn]; };
    for (let j = 0; j < seg; j++) { const A0 = pt(a, r0, j), A1 = pt(a, r0, j + 1), B0 = pt(b, r1, j), B1 = pt(b, r1, j + 1); tri(v, A0, A1, B1, mid, col, slot, 0); if (r1 > 1e-4) tri(v, A0, B1, B0, mid, col, slot, 0); }
  }
  // flache Fläche (Flügel, Blatt, Flosse); o liegt auf der Rückseite
  function panel(v, pts, o, slot, col) { for (let i = 1; i < pts.length - 1; i++) tri(v, pts[0], pts[i], pts[i + 1], o, col || W, slot, 0); }
  function ring(v, cx, cy, cz, r, th, slot, col, seg) { seg = seg || 10; for (let i = 0; i < seg; i++) { const a = i / seg * PI * 2, b = (i + 1) / seg * PI * 2; rod(v, [cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, cy, cz + Math.sin(b) * r], th, th, slot, col, 4); } }
  // Augenpaar an einem Kopf, der nach +z schaut
  function eyes(v, ex, y, z, r, big, angry, glow) {
    const R = r * (big ? 1.3 : 1);
    for (const s of [1, -1]) {
      if (glow) { ball(v, s * ex, y, z, R * .8, 6, [1.7, 1.7, 1.7], 1, .8, .5, 6); continue; }
      ball(v, s * ex, y, z, R, 8, EW, 1, 1.1, .5, 8); ball(v, s * ex * .95, y - R * .05, z + R * .34, R * .58, 8, EP, 1, 1.1, .5, 6); box(v, s * ex * .95 + R * .2, y + R * .3, z + R * .62, R * .26, R * .26, R * .06, 8, EW);
      if (angry) at(v, { x: s * ex, y: y + R * 1.05, z: z + R * .3, rz: s * .45 }, t => box(t, 0, 0, 0, R * 1.9, R * .4, R * .5, 3));
    }
  }
  function fin(P, anim, sc) {
    if (sc && sc !== 1) for (const p of P) { p.piv = p.piv.map(x => x * sc); const v = p.v; for (let i = 0; i < v.length; i += 11) { v[i] *= sc; v[i + 1] *= sc; v[i + 2] *= sc; v[i + 10] *= sc; } }
    return model(P, anim);
  }
  const TM = (st, now) => st.frozen ? 0 : now / 1000 + (st.seed || 0);

  // ================= Kreaturen =================
  // Farbplätze: 0 Körper, 1 Bauch, 2 Akzent, 3 dunkel, 6 Leuchten (Elementfarbe)
  // ---------- Vierbeiner: 0 Wurzel, 1 Rumpf, 2 Kopf, 3-6 Beine, 7 Schweif, 8/9 Flügel ----------
  const aQuad = (P, st, now) => {
    const t = TM(st, now), mv = st.moving ? 1 : 0, ph = t * 11, s = Math.sin(ph) * mv;
    P[3].rx = s * .7; P[6].rx = s * .7; P[4].rx = -s * .7; P[5].rx = -s * .7;
    P[1].ty = mv ? Math.abs(Math.cos(ph)) * .025 : Math.sin(t * 2) * .006; P[2].rx = mv ? Math.sin(ph * 2) * .05 : Math.sin(t * .9) * .08; P[2].ry = mv ? 0 : Math.sin(t * .6) * .25;
    P[7].ry = Math.sin(t * (mv ? 9 : 2.5)) * .35; P[8].rz = -.1 + Math.sin(t * 6) * .3; P[9].rz = .1 - Math.sin(t * 6) * .3;
    if (st.lunge) { P[0].rx = .22; P[0].tz = .12; P[2].rx = -.3; }
  };
  function cQuad(F, e) {
    const { P, part } = builder(), lg = F.long ? 1.25 : 1, bl = 7 * lg, bh = 4.6, bw = 4.3, lh = 4, by = lh + bh, hr = F.small ? 4.6 : 4;
    part(-1, 0, 0, 0);
    const b = part(0, 0, by, 0);
    horiz(b, 0, 0, 0, [[0, -bl], [bw * .72, -bl * .84], [bw, -bl * .4], [bw, bl * .35], [bw * .8, bl * .8], [0, bl]], 10, 0, W, bh / bw, 1);
    if (F.fluffy) for (let i = -2; i <= 2; i++) ball(b, 0, bh * .7, i * bl * .35, 2, 0, [1.06, 1.06, 1.06], 1.6, 1, 1, 6);
    if (F.stripes) for (let i = -1; i <= 1; i++) box(b, 0, bh * .55, i * bl * .4, bw * 1.72, bh * .96, 1.5, 2);
    if (F.spikes || F.icicles) for (let i = -2; i <= 1; i++) spike(b, 0, bh * .85, i * bl * .3, 1.3, 3 + bh * .2, F.icicles ? 6 : 2, F.icicles ? GL : W, -.25);
    if (F.flowers) for (const [az, ay, sx] of [[-.5, .75, 1], [.1, .9, -1], [-.2, .45, 1], [.4, .6, -1]]) { const x = sx * bw * Math.sqrt(1 - ay * ay) * .95; ball(b, x, ay * bh, az * bl, 1.6, 2, W, 1, 1, 1, 6); ball(b, x * 1.12, ay * bh + .5, az * bl, .7, 6, GL, 1, 1, 1, 5); }
    if (F.bones) for (const s of [1, -1]) for (let i = -1; i <= 1; i++) box(b, s * bw * .97, -bh * .05, i * bl * .33, .6, bh * 1.1, 1.1, 1);
    if (F.crystals || F.rocks) for (let i = 0; i < 3; i++) spike(b, (i - 1) * bw * .4, bh * .8, (i % 2 - .5) * bl * .6, 1.2, 4 + i, F.crystals ? 6 : 2, F.crystals ? GL : W, 0, (1 - i) * .3, 4);
    // Kopf
    const hz = bl * .85, hy = by + bh * .8 + hr * .45, h = part(1, 0, hy - by, hz), ez = F.bones ? hr * 1.0 : hr * .84;
    if (F.mane) {
      ball(h, 0, -hr * .3, -hr * .5, hr * 1.3, F.icemane ? 6 : 2, F.icemane ? GL : W, 1, 1.05, .8, 9);
      if (F.flamemane || F.icemane) for (let i = 0; i < 7; i++) { const a = -1.3 + i * .43; spike(h, Math.sin(a) * hr * 1.1, -hr * .3 + Math.cos(a) * hr * 1.15, -hr * .7, hr * .34, hr * 1.2, 6, GL, -.35, -a); }
    }
    if (F.ears) for (const s of [1, -1]) { spike(h, s * hr * .52, hr * .55, -hr * .1, hr * .42, hr * 1.35, 0, W, -.1, -s * .3, 6); spike(h, s * hr * .52, hr * .62, hr * .08, hr * .24, hr * .95, 2, W, -.1, -s * .3, 5); if (F.tufts) spike(h, s * hr * .9, hr * 1.75, -hr * .22, hr * .1, hr * .5, 3, W, -.1, -s * .3, 4); }
    if (F.longears) for (const s of [1, -1]) at(h, { x: s * hr * .4, y: hr * .7, z: -hr * .15, rz: -s * .18, rx: -.15 }, t => { ball(t, 0, hr * 1.2, 0, hr * .38, 0, W, 1, 3.2, .55, 8); ball(t, 0, hr * 1.2, hr * .12, hr * .2, 2, W, 1, 4, .4, 6); });
    if (F.roundears) for (const s of [1, -1]) { ball(h, s * hr * .68, hr * .78, -hr * .05, hr * .55, 0, W, 1, 1, .5, 8); ball(h, s * hr * .68, hr * .78, hr * .12, hr * .32, 2, W, 1, 1, .4, 6); }
    ball(h, 0, 0, 0, hr, 0, W, 1, .92, 1, 10);
    ball(h, 0, -hr * .3, hr * .8, hr * .55, 1, W, 1.05, .75, 1, 8); ball(h, 0, -hr * .12, hr * 1.32, hr * .16, 3, W, 1.3, 1, 1, 6);
    if (F.leaf) { rod(h, [0, hr * .85, 0], [0, hr * 1.5, -hr * .2], .3, .25, 3); panel(h, [[0, hr * 1.4, -hr * .2], [hr * .5, hr * 2.0, -hr * .7], [0, hr * 2.4, -hr * 1.0], [-hr * .5, hr * 2.0, -hr * .7]], [0, 0, -hr * 9], 2); }
    if (F.antlers) for (const s of [1, -1]) { rod(h, [s * hr * .3, hr * .7, -hr * .1], [s * hr * .9, hr * 2.6, -hr * .5], .7, .45, 2); rod(h, [s * hr * .62, hr * 1.7, -hr * .3], [s * hr * 1.5, hr * 2.2, -hr * .2], .5, .3, 2); rod(h, [s * hr * .78, hr * 2.2, -hr * .42], [s * hr * .5, hr * 2.9, -hr * .1], .45, .25, 2); ball(h, s * hr * .9, hr * 2.65, -hr * .5, .9, 6, GL, 1, 1, 1, 5); }
    if (F.bones) ball(h, 0, hr * .28, hr * .05, hr * 1.04, 1, W, 1.02, .68, 1, 9);
    if (F.halo) ring(h, 0, hr * 1.9, 0, hr * .95, .45, 6, GL);
    if (F.crest) for (let i = 0; i < 3; i++) spike(h, 0, hr * .8, hr * (.3 - i * .4), hr * .25, hr * .9, 2, W, -.5);
    if (F.horns) for (const s of [1, -1]) rod(h, [s * hr * .4, hr * .7, 0], [s * hr * .75, hr * 1.7, -hr * .5], .7, 0, 1);
    eyes(h, hr * .5, hr * .14, ez, hr * .26, e === 0, e === 2, F.legend);
    // Beine
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const L = lh + bh * .5, l = part(0, sx * bw * .58, L, sz * bl * .5); lathe(l, 0, -L, 0, [[1.25, .5], [1.05, L * .5], [1.5, L]], 7, 0, sz > 0 ? W : D8); box(l, 0, -L + .45, .3, 2.7, .9, 3.3, 3); }
    // Schweif
    const t = part(1, 0, bh * .25, -bl * .92);
    if (F.flametail) { rod(t, [0, 0, 0], [0, 4, -4], 1.5, 1.2, 0, W, 6); rod(t, [0, 4, -4], [0, 8.5, -3.5], 1.2, .9, 0, W, 6); ball(t, 0, 10.5, -3.6, 2.6, 6, GL, 1, 1.35, 1, 8); spike(t, 0, 13, -3.6, 1.7, 3.4, 6, GL, 0, 0, 6); ball(t, 0, 10, -2.2, 1.5, 1, [1.2, 1.2, 1.2], 1, 1.3, 1, 6); }
    else if (F.glowtail) { rod(t, [0, 0, 0], [0, 3, -4], .8, .6, 0); ball(t, 0, 3.6, -4.6, 1.9, 6, GL, 1, 1, 1, 7); }
    else if (F.bushy) ball(t, 0, 2.2, -2.2, 3.2, 1, W, 1, 1.15, 1, 9);
    else if (F.thintail) { rod(t, [0, 0, 0], [0, 2, -4.5], .55, .45, 2); rod(t, [0, 2, -4.5], [0, 4.5, -7.5], .45, .2, 2); }
    else if (F.leaf) panel(t, [[0, 0, 0], [1.7, 3, -3], [0, 5, -6.5], [-1.7, 3, -3]], [0, -40, 0], 2);
    else ball(t, 0, 1, -1, 2, 0, W, 1, .8, 1.1, 7);
    for (const s of [1, -1]) { const w = part(1, s * bw * .5, bh * .7, -bl * .05); if (F.wings) { panel(w, [[0, 0, bl * .3], [s * bw * 2.6, bh * 2.6, -bl * 1.0], [s * bw * 1.8, bh * .9, -bl * .8], [s * bw * .4, 0, -bl * .5]], [0, -40, 0], 2); panel(w, [[s * .3, .3, bl * .15], [s * bw * 1.9, bh * 2.0, -bl * .7], [s * bw * 1.3, bh * 1.0, -bl * .55]], [0, -40, 0], 6, GL); } }
    return fin(P, aQuad, U);
  }
  // ---------- Vogel: 0 Wurzel, 1 Körper, 2 Kopf, 3/4 Flügel, 5 Schwanz ----------
  const aBird = (P, st, now) => {
    const t = TM(st, now), mv = st.moving ? 1 : 0, f = Math.sin(t * (mv ? 14 : 3));
    P[1].ty = mv ? Math.abs(Math.sin(t * 9)) * .06 : Math.sin(t * 2.2) * .008; P[3].rz = (mv ? .45 : .07) * (f + 1); P[4].rz = -(mv ? .45 : .07) * (f + 1);
    P[5].rx = Math.sin(t * 3) * .12; P[2].ry = Math.sin(t * .8) * .35; P[2].rx = Math.sin(t * 1.7) * .06;
    if (st.lunge) { P[0].tz = .16; P[1].rx = .35; }
  };
  function cBird(F, e) {
    const { P, part } = builder(), owl = F.owl, bwd = 5, bh = 6, by = 3 + bh, hr = owl ? 4.6 : 3.6;
    part(-1, 0, 0, 0); const b = part(0, 0, by, 0);
    ball(b, 0, 0, 0, bwd, 0, W, .92, bh / bwd, 1, 10); ball(b, 0, -bh * .28, bwd * .42, bwd * .68, 1, W, .95, 1, .9, 8);
    for (const s of [1, -1]) { rod(b, [s * 1.6, -bh * .7, 0], [s * 1.6, -by + .5, .3], .45, .4, 2); box(b, s * 1.6, -by + .35, 1.1, 1.9, .7, 3.2, 2); }
    if (owl) for (let i = 0; i < 3; i++) box(b, (i - 1) * 1.6, -bh * .1 - (i % 2) * 1.3, bwd * 1.0, 1, .7, .4, 0, D8);
    const h = part(1, 0, bh * .75 + (owl ? 0 : hr * .3), owl ? bwd * .22 : bwd * .55);
    if (F.crest) { spike(h, 0, hr * .65, -hr * .25, hr * .32, hr * 1.9, 2, W, -1.0); spike(h, 0, hr * .78, hr * .05, hr * .28, hr * 1.5, 2, W, -.55); }
    if (F.tufts || owl) for (const s of [1, -1]) spike(h, s * hr * .6, hr * .55, 0, hr * .3, hr * .95, 0, W, -.1, -s * .35);
    ball(h, 0, 0, 0, hr, 0, W, 1, .92, 1, 10);
    if (owl) { for (const s of [1, -1]) { ball(h, s * hr * .42, 0, hr * .78, hr * .44, 1, W, 1, 1, .4, 8); ball(h, s * hr * .42, hr * .02, hr * .95, hr * .22, 6, [1.7, 1.7, 1.7], 1, 1, .5, 6); ball(h, s * hr * .42, hr * .02, hr * 1.05, hr * .1, 8, EP, 1, 1, .5, 5); } spike(h, 0, -hr * .12, hr * .98, hr * .16, hr * .5, 2, W, 2.3); }
    else { spike(h, 0, -hr * .05, hr * .78, hr * .36, hr * 1.35, 2, W, PI / 2, 0, 6); eyes(h, hr * .56, hr * .2, hr * .68, hr * .27, e === 0, e === 2, F.legend); }
    if (F.halo) ring(h, 0, hr * 1.8, 0, hr * .95, .45, 6, GL);
    for (const s of [1, -1]) {
      const w = part(1, s * bwd * .82, bh * .25, 0);
      ball(w, s * .5, -bh * .45, -bwd * .25, bwd * .72, 2, W, .28, 1.25, 1.15, 8);
      if (F.bigwing) {
        panel(w, [[0, 0, 0], [s * bwd * 1.7, bh * 1.7, -bwd * .7], [s * bwd * 2.4, bh * .8, -bwd * 1.0], [s * bwd * 1.9, -bh * .5, -bwd * .9], [s * bwd * .4, -bh * .6, -bwd * .3]], [0, -40, 0], 0, D8);
        panel(w, [[s * bwd * 1.15, bh * 1.2, -bwd * .45], [s * bwd * 1.7, bh * 1.72, -bwd * .68], [s * bwd * 2.42, bh * .8, -bwd * .98], [s * bwd * 1.6, bh * .45, -bwd * .66]], [0, -40, 0], 2);
        if (F.bolts) { let p0 = [s * bwd * 1.7, bh * 1.25, -bwd * .55]; for (const q of [[1.3, .75], [1.65, .4], [1.15, .0]]) { const p1 = [s * bwd * q[0], bh * q[1], -bwd * .5]; rod(w, p0, p1, .4, .4, 6, GL, 4); p0 = p1; } }
        if (F.stars || F.dots) for (const [ax, ay] of [[.8, .5], [1.4, .9], [1.75, .25], [1.1, 0]]) box(w, s * bwd * ax, bh * ay, -bwd * (.05 + ax * .36), .8, .8, .8, 6, GL);
      }
    }
    const t = part(1, 0, -bh * .3, -bwd * .7);
    if (F.tailfan) panel(t, [[0, 0, 0], [-3.4, 1.5, -6.5], [0, 3.2, -7.5], [3.4, 1.5, -6.5]], [0, -40, 0], 2); else spike(t, 0, 0, 0, 1.7, 4.2, 0, W, -2.0);
    return fin(P, aBird, U);
  }
  // ---------- Kugelwesen: 0 Wurzel, 1 Körper ----------
  const aBlob = (P, st, now) => { const t = TM(st, now), k = st.moving ? Math.max(0, Math.sin(t * 8)) : 0; P[1].ty = k * .12; P[1].sy = 1 + Math.sin(t * (st.moving ? 8 : 3)) * (st.moving ? .1 : .04); if (st.lunge) { P[0].tz = .14; P[1].rx = .25; } };
  function cBlob(F, e) {
    const { P, part } = builder(), r = 7, cy = r * .85; part(-1, 0, 0, 0); const b = part(0, 0, 0, 0);
    if (F.drop) lathe(b, 0, cy + r * .55, 0, [[r * .5, 0], [r * .22, r * .7], [0, r * 1.25]], 10, 0);
    if (F.ears) for (const s of [1, -1]) spike(b, s * r * .5, cy + r * .55, 0, r * .32, r * .9, 0, W, 0, -s * .35, 6);
    if (F.horns) for (const s of [1, -1]) spike(b, s * r * .45, cy + r * .6, 0, r * .16, r * .7, 2, W, 0, -s * .4, 5);
    lathe(b, 0, 0, 0, [[r * .86, 0], [r * .99, r * .42], [r, cy], [r * .87, cy + r * .425], [r * .5, cy + r * .74], [0, cy + r * .85]], 12, 0);
    ball(b, 0, r * .5, r * .55, r * .62, 1, W, 1, .6, .85, 8);
    if (F.swirl) { rod(b, [0, cy + r * .8, 0], [-r * .5, cy + r * 1.5, 0], .8, .7, 2); rod(b, [-r * .5, cy + r * 1.5, 0], [r * .1, cy + r * 1.95, 0], .7, .4, 2); ball(b, -r * .5, cy + r * .1, r * .8, r * .24, 2, W, 1, .5, .4, 6); ball(b, r * .55, cy - r * .32, r * .76, r * .28, 2, W, 1, .45, .4, 6); }
    if (F.fins) for (const s of [1, -1]) panel(b, [[s * r * .92, cy + 1.5, 0], [s * (r + 3.6), cy + 2.4, -1], [s * (r + 2.6), cy - 2.4, -1], [s * r * .92, cy - 1.5, 0]], [0, cy, -40], 2);
    if (F.leaf) { rod(b, [0, cy + r * .8, 0], [r * .1, cy + r * 1.25, 0], .4, .35, 3); panel(b, [[r * .1, cy + r * 1.2, 0], [r * .55, cy + r * 1.62, .9], [r * .95, cy + r * 1.6, 0], [r * .55, cy + r * 1.3, -.9]], [0, -40, 0], 2); }
    if (F.antenna) for (const s of [1, -1]) { rod(b, [s * r * .2, cy + r * .8, r * .2], [s * r * .5, cy + r * 1.5, r * .4], .3, .25, 3); ball(b, s * r * .5, cy + r * 1.55, r * .4, .8, 6, GL, 1, 1, 1, 5); }
    if (F.sparkle) for (const [x, y] of [[-.6, .4], [.65, -.1], [-.35, -.5]]) box(b, x * r, cy + y * r * .85, Math.sqrt(Math.max(.05, 1 - x * x - y * y)) * r, .9, .9, .6, 6, GL);
    eyes(b, r * .34, cy + r * .12, r * .88, r * .2, true, false, F.legend); box(b, 0, cy - r * .26, r * .96, 2, .6, .5, 3);
    return fin(P, aBlob, U);
  }
  // ---------- Schlange / Molch: 0 Wurzel, 1 Kopf, 2.. Glieder vom Hals zum Schwanz ----------
  const aSerp = (P, st, now, n) => {
    const t = TM(st, now), a = st.moving ? .05 : .02, w = st.moving ? 9 : 2.5;
    P[1].tx = Math.sin(t * w) * a * .6; P[1].ty = Math.sin(t * 2) * .012; P[1].rx = st.lunge ? .35 : 0; P[1].ry = Math.sin(t * .7) * .2;
    for (let i = 2; i < n; i++) { P[i].tx = Math.sin(t * w - (i - 1) * .9) * a; P[i].ry = Math.cos(t * w - (i - 1) * .9) * .3; }
    if (st.lunge) P[1].tz = .12;
  };
  function cSerp(F, e) {
    const { P, part } = builder(), n = F.segments ? 6 : 7, r0 = 3.2, len = 16, pts = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1); pts.push([(-.55 + t) * len, r0 + 1 + Math.sin(t * 3.4 + .4) * 2.2 + t * 3, r0 * (.55 + t * .45)]); }
    part(-1, 0, 0, 0);
    const [hz0, hy0, hr0] = pts[n - 1], hr = hr0 * 1.25, h = part(0, 0, hy0 + hr * .3, hz0 + hr * .4);
    if (F.crest) for (let i = 0; i < 3; i++) spike(h, 0, hr * .7, hr * (.35 - i * .42), hr * .26, hr * 1.25, 2, W, -.6);
    if (F.horns) for (const s of [1, -1]) rod(h, [s * hr * .35, hr * .6, -hr * .1], [s * hr * .7, hr * 1.8, -hr * 1.0], .7, 0, 1);
    if (F.antenna) for (const s of [1, -1]) { rod(h, [s * hr * .25, hr * .7, hr * .2], [s * hr * .6, hr * 1.9, hr * .5], .3, .25, 3); ball(h, s * hr * .6, hr * 1.95, hr * .5, .75, 6, GL, 1, 1, 1, 5); }
    ball(h, 0, 0, 0, hr * 1.05, 0, W, .95, .86, 1.1, 10); ball(h, 0, -hr * .25, hr * .72, hr * .56, 1, W, 1.05, .7, 1, 8);
    for (const s of [1, -1]) box(h, s * hr * .16, -hr * .12, hr * 1.27, .5, .5, .3, 3);
    if (F.gills) for (const s of [1, -1]) for (let i = 0; i < 3; i++) spike(h, s * hr * .8, (1 - i) * hr * .38, -hr * .45, hr * .17, hr * 1.0, 6, GL, -1.1, -s * 1.0, 4);
    eyes(h, hr * .5, hr * .2, hr * .84, hr * .27, e === 0, e === 2, F.legend);
    for (let i = n - 2; i >= 0; i--) {
      const [z, y, r] = pts[i], s = part(0, 0, y, z);
      ball(s, 0, 0, 0, r, 0, W, 1, 1, 1.3, 8); ball(s, 0, -r * .42, 0, r * .78, 1, W, .9, .62, 1.25, 6);
      if (F.segments && i % 2) ball(s, 0, r * .3, 0, r * .8, 2, W, 1.02, .72, .62, 8);
      if (F.spots && i % 2) for (const q of [1, -1]) ball(s, q * r * .6, r * .5, 0, r * .34, 6, GL, 1, 1, 1, 5);
      if (F.lavacore && i % 2 === 0) ball(s, 0, r * .62, 0, r * .45, 6, GL, 1, .6, 1, 5);
      if (F.spikes && i > 0) spike(s, 0, r * .8, 0, r * .36, 2.5 + r * .35, 2, W, -.2);
      if (F.stars && i % 2) for (const q of [1, -1]) box(s, q * r * .55, r * .72, r * .3, .7, .7, .7, 6, GL);
      if (F.legs && (i === 1 || i === 4)) for (const q of [1, -1]) { rod(s, [q * r * .7, -r * .2, 0], [q * r * 1.5, -y + .7, r * .4], 1, .85, 0, D8); box(s, q * r * 1.5, -y + .4, r * .7, 2.2, .8, 2.8, 3); }
      if (F.wings && i === 3) for (const q of [1, -1]) { panel(s, [[q * r * .4, r * .6, 1.5], [q * 9, 13, -6], [q * 11, 6, -7], [q * 4, 1, -3]], [0, -40, 0], 2); panel(s, [[q * r * .5, r * .9, 1.2], [q * 7.5, 11, -5], [q * 5, 5.4, -4]], [0, -40, 0], 6, GL); }
      if (F.glowtail && i === 0) ball(s, 0, 0, -r * 1.1, r * 1.0, 6, GL, 1, 1, 1, 7);
      if (F.fins && i === 2) panel(s, [[0, r * .7, -r], [0, r * 2.4, -r * .3], [0, r * .7, r * 1.4]], [-40, 0, 0], 2);
    }
    return fin(P, (P2, st, now) => aSerp(P2, st, now, n + 1), U);
  }
  // ---------- Falter: 0 Wurzel, 1 Körper, 2/3 Flügel ----------
  const aMoth = (P, st, now) => { const t = TM(st, now), f = Math.sin(t * (st.moving ? 16 : 9)); P[1].ty = Math.sin(t * 3) * .03; P[1].rx = st.moving ? .2 : .05; P[2].ry = .15 + f * .5; P[3].ry = -.15 - f * .5; if (st.lunge) P[0].tz = .15; };
  function cMoth(F, e) {
    const { P, part } = builder(), r = 3, ww = F.bigwing ? 1.35 : 1; part(-1, 0, 0, 0); const b = part(0, 0, 10, 0);
    ball(b, 0, -r * .4, -r * 1.3, r * .85, 0, W, 1, 1, 1.7, 8); ball(b, 0, 0, 0, r * .92, 0, W, 1, 1, 1, 8); ball(b, 0, r * .4, r * 1.2, r * 1.05, 0, W, 1, 1, 1, 9); ball(b, 0, r * .2, r * 1.75, r * .6, 1, W, 1, .85, .7, 6);
    if (F.stripes) for (let i = 0; i < 3; i++) ball(b, 0, -r * .4, -r * (.7 + i * .55), r * .9, 2, W, 1, 1, .2, 8);
    for (const s of [1, -1]) { rod(b, [s * r * .3, r * 1.3, r * 1.4], [s * r * 1.0, r * 3.2, r * 2.1], .3, .25, 3); ball(b, s * r * 1.0, r * 3.25, r * 2.1, .8, 6, GL, 1, 1, 1, 5); rod(b, [s * r * .4, -r * .6, r * .3], [s * r * .7, -r * 2.4, r * .6], .3, .2, 3); rod(b, [s * r * .4, -r * .7, -r * .5], [s * r * .7, -r * 2.5, -r * .6], .3, .2, 3); }
    if (F.horns) spike(b, 0, r * 1.2, r * 1.8, r * .28, r * 1.6, 2, W, .9);
    if (F.halo) ring(b, 0, r * 2.5, r * 1.2, r * 1.15, .45, 6, GL);
    eyes(b, r * .55, r * .65, r * 1.95, r * .36, true, false, F.legend);
    for (const s of [1, -1]) {
      const w = part(1, s * r * .35, r * .3, -r * .2);
      panel(w, [[0, 0, 0], [s * 10 * ww, 10 * ww, -1], [s * 12 * ww, 2, -1.5], [s * 3, -2, -.5]], [0, 0, -90], 6, [1.12, 1.12, 1.12]);
      panel(w, [[0, -1, -.3], [s * 8 * ww, -7 * ww, -1.5], [s * 3, -4, -1]], [0, 0, -90], 6);
      panel(w, [[s * .5, .3, .2], [s * 7 * ww, 7 * ww, -.5], [s * 8 * ww, 2, -.8]], [0, 0, -90], 2);
      if (F.bolts) { rod(w, [s * 4 * ww, 5 * ww, .1], [s * 6 * ww, 4 * ww, -.2], .35, .35, 3, W, 4); rod(w, [s * 6 * ww, 4 * ww, -.2], [s * 5 * ww, 2.5 * ww, -.3], .35, .35, 3, W, 4); }
    }
    return fin(P, aMoth, U);
  }
  // ---------- Klotzwesen: 0 Wurzel, 1 Körper, 2/3 Beine, 4/5 Arme ----------
  const aGolem = (P, st, now) => {
    const t = TM(st, now), mv = st.moving ? 1 : 0, s = Math.sin(t * 8) * mv;
    P[2].rx = s * .5; P[3].rx = -s * .5; P[4].rx = -s * .45; P[5].rx = s * .45; P[4].rz = .06; P[5].rz = -.06;
    P[1].ty = mv ? Math.abs(Math.cos(t * 8)) * .02 : Math.sin(t * 2) * .005; P[1].rz = s * .05;
    if (st.lunge) { P[4].rx = -1.3; P[5].rx = -1.3; P[1].rx = .2; P[0].tz = .1; }
  };
  function cGolem(F, e) {
    const { P, part } = builder(), w = 6 * (F.big ? 1.1 : 1), h = 7, cy = h + 3, dz = w * .62; part(-1, 0, 0, 0); const b = part(0, 0, cy, 0);
    box(b, 0, -h * .1, 0, w * 2, h * 1.4, dz * 2, 0, W, .9); ball(b, 0, h * .58, 0, w * .92, 0, W, 1, .32, .62, 8);
    box(b, 0, -h * .34, dz * .97, w * 1.3, h * .6, .5, 1);
    if (F.lavacore) { ball(b, 0, -h * .12, dz, w * .45, 6, [1.5, 1.5, 1.5], 1, .8, .3, 8); for (const s of [1, -1]) box(b, s * w * .34, h * .4, dz * .93, 2.1, 1.6, .5, 6, [1.7, 1.7, 1.7]); }
    else { eyes(b, w * .34, h * .36, dz * .93, 1.3, true, e === 2, F.legend); box(b, 0, h * .06, dz * .96, 2.4, .6, .4, 3); }
    if (F.rocks) { ball(b, -w * .9, h * .72, 0, 2.3, 2, W, 1, .85, 1, 6); ball(b, w * .45, h * .9, -.5, 1.9, 2, W, 1, .85, 1, 6); ball(b, w * .95, h * .6, .4, 1.5, 2, W, 1, .85, 1, 6); }
    if (F.crystals) for (let i = 0; i < 3; i++) spike(b, (-.5 + i * .5) * w, h * .72, -dz * .2, 1.1, 4.5 + i, 6, GL, 0, .25 - i * .25, 4);
    if (F.icicles) for (let i = 0; i < 4; i++) spike(b, (-.75 + i * .5) * w, -h * .8, dz * .7, .6, 2.2, 2, W, PI);
    if (F.hat) at(b, { x: 0, y: h * .62, z: 0, rz: -.12 }, t => { lathe(t, 0, 0, 0, [[w * .95, 0], [w * .4, 3.6], [0, 7.5]], 8, 2); ball(t, 0, 7.8, 0, 1.4, 8, EW, 1, 1, 1, 6); lathe(t, 0, -.5, 0, [[w * 1.02, 0], [w * 1.02, 1]], 8, 8, EW); });
    if (F.bolts) { let p0 = [w * .9, h * 1.3, 0]; for (const q of [[1.5, .9], [1.1, .6], [1.6, .2]]) { const p1 = [w * q[0], h * q[1], 0]; rod(b, p0, p1, .4, .4, 6, GL, 4); p0 = p1; } }
    for (const s of [1, -1]) { const L = cy - h * .7, l = part(0, s * w * .4, L, 0); box(l, 0, -L / 2 + h * .1, 0, w * .55, L + h * .2, dz * 1.3, 0, D8); box(l, 0, -L + .5, .6, w * .62, 1, dz * 1.6, 3); }
    for (const s of [1, -1]) { const a = part(1, s * (w + 1.3), h * .3, 0); box(a, 0, -h * .45, 0, 2.6, h * .9, 3.2, 0); box(a, 0, -h * .98, 0, 3.1, 1.9, 3.7, 2); }
    return fin(P, aGolem, U);
  }
  // ---------- Krebs: 0 Wurzel, 1 Körper, 2-7 Beine, 8/9 Scheren ----------
  const aCrab = (P, st, now) => {
    const t = TM(st, now), mv = st.moving ? 1 : .1;
    for (let i = 0; i < 6; i++) P[2 + i].rz = Math.sin(t * 14 + i * 2.1) * mv * .3;
    P[1].ty = Math.sin(t * (st.moving ? 14 : 3)) * .006; P[8].rz = Math.sin(t * 2) * .15 + (st.lunge ? .5 : 0); P[9].rz = -Math.sin(t * 2 + 1) * .15 - (st.lunge ? .5 : 0);
    if (st.lunge) P[0].tz = .12;
  };
  function cCrab(F, e) {
    const { P, part } = builder(), w = 7, h = 4, cy = h + 3; part(-1, 0, 0, 0); const b = part(0, 0, cy, 0);
    ball(b, 0, 0, 0, w, 0, W, 1, h / w, .7, 12); ball(b, 0, -h * .38, w * .3, w * .7, 1, W, 1, .4, .62, 8);
    if (F.spikes) for (let i = -2; i <= 2; i++) spike(b, i * w * .33, h * Math.sqrt(1 - i * i * .1) * .85, 0, 1.2, 2.8, 2, W, 0, -i * .15);
    if (F.pearl) { ball(b, w * .1, h * .95, w * .05, 1.9, 2, [1.1, 1.1, 1.1], 1, 1, 1, 7); box(b, w * .1 - .7, h * .95 + 1.1, w * .05 + 1.3, .6, .6, .4, 6, GL); }
    if (F.rocks) for (const [x, z, r] of [[-.45, -.1, 2.2], [.3, .15, 1.8], [0, -.3, 1.6]]) ball(b, x * w, h * .8, z * w, r, 2, W, 1, .8, 1, 5);
    if (F.crystals) for (let i = 0; i < 3; i++) spike(b, (-.4 + i * .4) * w, h * .8, -w * .1, 1, 4 + i, 6, GL, 0, .2 - i * .2, 4);
    for (const s of [1, -1]) rod(b, [s * w * .27, h * .6, w * .42], [s * w * .3, h * 1.75, w * .5], .5, .45, 0);
    eyes(b, w * .3, h * 1.95, w * .52, 1.15, false, false, F.legend); box(b, 0, -h * .05, w * .69, 2.2, .5, .4, 3);
    for (const s of [1, -1]) for (let j = 0; j < 3; j++) { const l = part(1, s * w * .78, -h * .2, (j - 1) * w * .32 - w * .05); rod(l, [0, 0, 0], [s * w * .42, h * .5, (j - 1) * .8], .7, .6, 0, D8); rod(l, [s * w * .42, h * .5, (j - 1) * .8], [s * w * .75, -(cy - h * .2) + .2, (j - 1) * 1.6], .6, .3, 0, D8); }
    for (const s of [1, -1]) { const c = part(1, s * w * .9, h * .1, w * .3); rod(c, [0, 0, 0], [s * 3, h * .5, 2], 1, .9, 0); ball(c, s * 4.2, h * .75, 3, 3.1, 0, W, 1, .9, 1, 8); spike(c, s * 4.6, h * .75 + 2, 3.6, 1.5, 4.6, 2, W, .35, -s * .1, 5); spike(c, s * 3.6, h * .75 + 1.6, 4.4, 1.1, 3.2, 0, [.9, .9, .9], .9, 0, 5); }
    return fin(P, aCrab, U);
  }
  // ---------- Geist: 0 Wurzel, 1 Kopf, 2 Schleier ----------
  const aWisp = (P, st, now) => { const t = TM(st, now); P[1].ty = Math.sin(t * 2.4) * .05; P[2].rz = Math.sin(t * 3) * .18; P[2].rx = st.moving ? .4 : Math.sin(t * 2) * .1; if (st.lunge) { P[0].tz = .15; P[1].rx = .2; } };
  function cWisp(F, e) {
    const { P, part } = builder(), r = 5.5, cy = r + 6; part(-1, 0, 0, 0); const b = part(0, 0, cy, 0);
    ball(b, 0, 0, 0, r, 0, W, 1, 1, 1, 12); ball(b, 0, -r * .05, r * .62, r * .62, 6, [1.15, 1.15, 1.15], 1, 1, .7, 8); ball(b, 0, -r * .45, r * .6, r * .66, 1, W, 1, .5, .68, 8);
    const tl = part(1, 0, -r * .2, 0); lathe(tl, 0, 0, 0, [[0, -r * 2.3], [r * .24, -r * 1.6], [r * .58, -r * .85], [r * .84, -r * .2], [r * .9, .1]], 10, 0, [.94, .94, .94]);
    if (F.swirl) { ring(tl, 0, -r * .65, 0, r * .98, .7, 2, W); ring(tl, 0, -r * 1.3, 0, r * .66, .6, 2, W); }
    if (F.bolts) { let p0 = [r * .9, r * 1.0, 0]; for (const q of [[1.5, .3], [1.1, -.2], [1.6, -.7]]) { const p1 = [r * q[0], r * q[1], 0]; rod(b, p0, p1, .4, .4, 6, GL, 4); p0 = p1; } }
    if (F.lantern) { const lx = r * 1.45, ly = -r * .3, lz = r * .3; rod(b, [r * .7, r * .5, lz], [lx, ly + 2.6, lz], .3, .3, 3); box(b, lx, ly + 2.3, lz, 3.4, .6, 3.4, 2); box(b, lx, ly - 2.3, lz, 3.4, .6, 3.4, 2); box(b, lx, ly, lz, 2.4, 4, 2.4, 6, [1.7, 1.7, 1.7]); for (const [qx, qz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) box(b, lx + qx * 1.5, ly, lz + qz * 1.5, .5, 4.4, .5, 2); }
    if (F.horns) for (const s of [1, -1]) spike(b, s * r * .55, r * .75, 0, r * .2, r * .8, 2, W, -.1, -s * .5);
    if (F.halo) ring(b, 0, r * 1.5, 0, r * .8, .5, 6, GL);
    if (F.stars || F.dots || F.sparkle) for (const [x, y] of [[-.6, .45], [.62, .3], [0, .78], [-.3, -.6]]) box(b, x * r, y * r, Math.sqrt(Math.max(.02, 1 - x * x - y * y)) * r * .98, .8, .8, .5, F.dots ? 2 : 6, GL);
    eyes(b, r * .36, r * .02, r * .99, r * .2, true, e === 2, F.legend);
    return fin(P, aWisp, U);
  }
  // ---------- Pilz: 0 Wurzel, 1 Körper, 2/3 Füße ----------
  const aMush = (P, st, now) => { const t = TM(st, now), k = st.moving ? Math.sin(t * 10) : 0; P[1].rz = k * .1; P[2].rx = k * .6; P[3].rx = -k * .6; P[1].sy = 1 + Math.sin(t * 2.2) * .03; if (st.lunge) { P[0].tz = .12; P[1].rx = .3; } };
  function cMush(F, e) {
    const { P, part } = builder(), r = 6, sh = 6, cyc = sh + r * .1; part(-1, 0, 0, 0); const b = part(0, 0, 0, 0);
    ball(b, 0, sh * .62, 0, r * .62, 0, W, 1, sh * .66 / (r * .62), 1, 10); ball(b, 0, sh * .45, r * .3, r * .42, 1, W, 1, 1, .8, 8);
    lathe(b, 0, cyc + r * .12, 0, [[r * .9, -r * .3], [r * 1.08, -r * .2], [r * 1.06, .05 * r], [r * .86, r * .45], [r * .46, r * .68], [0, r * .76]], 12, 2);
    lathe(b, 0, cyc - r * .2, 0, [[0, -.05], [r * .9, 0]], 12, 1, [.78, .78, .78]);
    const DOTS = [[-.6, .2, .3], [.1, .62, .44], [.62, -.2, .28], [-.15, -.5, .5], [.2, 0, .7]];
    if (F.dots) for (const [ax, az, ay] of DOTS) ball(b, ax * r * .88, cyc + r * .12 + ay * r, az * r * .88, r * .2, 1, W, 1, .5, 1, 6);
    if (F.spots) for (const [ax, az, ay] of DOTS) ball(b, ax * r * .88, cyc + r * .12 + ay * r, az * r * .88, r * .19, 6, GL, 1, .5, 1, 6);
    if (F.glowtail || F.lantern) ball(b, 0, cyc + r * .98, 0, 1.3, 6, [1.7, 1.7, 1.7], 1, 1, 1, 6);
    if (F.arms) for (const s of [1, -1]) rod(b, [s * r * .5, sh * .75, 0], [s * r * 1.1, sh * .25, r * .2], 1, .8, 0);
    eyes(b, r * .26, sh * .62, r * .58, r * .2, true, false, F.legend); box(b, 0, sh * .36, r * .66, 1.6, .5, .4, 3);
    for (const s of [1, -1]) { const f = part(0, s * 1.6, 1.2, 0); box(f, 0, -.6, .8, 2.4, 1.2, 3.6, 3); }
    return fin(P, aMush, U);
  }
  const ARCH = { quad: cQuad, bird: cBird, blob: cBlob, serp: cSerp, bug: cMoth, golem: cGolem, crab: cCrab, wisp: cWisp, mush: cMush };
  const SPM = new Map(), CK = new Map();
  M3D.creature = function (sid, sh) {
    const key = sid + '|' + (sh ? 1 : 0); let K = CK.get(key); if (K) return K;
    if (!SPM.size) for (const s of SPECIES) SPM.set(s.id, s);
    const S = SPM.get(sid) || { a: 'quad', f: [], pal: ['#888', '#bbb', '#e84', '#333'], k: 1, el: 'fels' }, F = {}; for (const f of S.f || []) F[f] = 1;
    let p = S.pal || ['#888', '#bbb', '#e84', '#333']; if (sh) p = [p[2], p[1], p[0], p[3]];
    const k = S.k || 1, e = k < 1 ? 0 : k > 1.3 ? 2 : 1, el = rgb((typeof ELEM !== 'undefined' && ELEM[S.el] ? ELEM[S.el].col : p[2])), glow = sh ? rgb(p[2]).map(c => c + (1 - c) * .4) : el.map(c => c + (1 - c) * .45), dk = rgb(p[3] || '#202020').map(c => c * .75);
    const fn = ARCH[S.a] || cQuad, mdl = memo(S.a + '|' + (S.f || []).slice().sort().join(',') + '|' + e, () => fn(F, e));
    K = { mdl, P: pal(p[0], p[1], p[2], dk, p[2], p[1], glow, dk), s: k, hov: 0 };
    CK.set(key, K); return K;
  };

  // ================= Besondere Gegner (Maße in Feldern) =================
  // ---------- Steinriese / Dämon: 0 Wurzel, 1 Rumpf, 2 Kopf, 3/4 Arme, 5/6 Beine, 7/8 Flügel ----------
  const aGolemM = (P, st, now) => {
    const t = TM(st, now), mv = st.moving ? 1 : 0, s = Math.sin(t * 7) * mv;
    if (st.dead) { P[0].rx = -1.45; P[0].ty = .2; return; }
    P[5].rx = -s * .55; P[6].rx = s * .55; P[3].rx = s * .45; P[4].rx = -s * .45; P[3].rz = .08; P[4].rz = -.08;
    P[1].ty = mv ? Math.abs(Math.cos(t * 7)) * .03 : Math.sin(t * 1.6) * .008; P[1].ry = s * .08; P[2].ry = mv ? 0 : Math.sin(t * .6) * .2;
    P[7].ry = -.2 - Math.sin(t * 2.5) * .25; P[8].ry = .2 + Math.sin(t * 2.5) * .25;
    if (st.lunge) { P[1].rx = .25; P[3].rx = -1.5; P[4].rx = -1.5; }
  };
  function golemM(o) {
    return memo('G' + JSON.stringify(o), () => {
      const { P, part } = builder(), GE = [1.7, 1.7, 1.7]; part(-1, 0, 0, 0);
      const t = part(0, 0, .44, 0);
      box(t, 0, .23, 0, .6, .46, .36, 0, W, .86); box(t, 0, -.04, 0, .42, .16, .3, 0, D8);
      if (!o.nocore) { ball(t, 0, .25, .165, .085, 6, GE, 1, 1, .4, 8); for (const s of [1, -1]) for (const q of [1, -1]) at(t, { x: s * .17, y: .25 + q * .045, z: .172, rz: s * q * .7 }, g => box(g, 0, 0, 0, .03, .12, .02, 6, GE)); }
      if (o.fur) for (let i = 0; i < 5; i++) spike(t, (i - 2) * .12, .02, .15, .05, .12, 0, [1.06, 1.06, 1.06], PI, 0, 4);
      for (const s of [1, -1]) {
        box(t, s * .37, .4, 0, .24, .2, .32, 0, [1.08, 1.08, 1.08], .85);
        if (o.crystals) { spike(t, s * .4, .48, 0, .06, .26, 6, GE, 0, -s * .35, 4); spike(t, s * .3, .48, -.06, .045, .18, 6, GE, -.2, -s * .1, 4); }
        if (o.leaves) ball(t, s * .38, .54, 0, .16, 2, W, 1, .7, 1, 6);
        if (o.rocks) ball(t, s * .4, .52, 0, .1, 2, W, 1, .8, 1, 5);
      }
      const h = part(1, 0, .5, .02), ez = o.mask ? .148 : .125;
      box(h, 0, .11, 0, .28, .24, .26, 0, W, .88); box(h, 0, .02, .1, .2, .07, .1, 0, D8);
      if (o.mask) box(h, 0, .12, .132, .22, .2, .02, 8, GOLD);
      for (const s of [1, -1]) { box(h, s * .07, .13, ez, .07, .045, .02, 6, GE); if (o.horns) rod(h, [s * .12, .2, 0], [s * .27, .44, -.04], .05, 0, 2, W, 5); }
      if (o.crown) { lathe(h, 0, .225, 0, [[.14, 0], [.14, .04]], 8, 8, GOLD); for (let i = 0; i < 6; i++) { const a = i * PI / 3; spike(h, Math.cos(a) * .115, .26, Math.sin(a) * .105, .035, .11, 8, GOLD, 0, 0, 4); } }
      if (o.leaves) { ball(h, 0, .3, 0, .2, 2, W, 1, .6, 1, 7); ball(h, .1, .27, -.05, .13, 2, [1.12, 1.12, 1.12], 1, .7, 1, 6); }
      if (o.beard) box(h, 0, -.05, .1, .2, .16, .08, 8, [.92, .95, 1], .5);
      for (const s of [1, -1]) {
        const a = part(1, s * .42, .4, 0); box(a, 0, -.15, 0, .17, .32, .19, 0, [.94, .94, .94]); box(a, 0, -.4, .01, .21, .26, .23, 0); box(a, 0, -.58, .02, .24, .15, .26, 0, D8);
        if (o.fur) box(a, 0, -.5, .01, .25, .06, .27, 0, [1.08, 1.08, 1.08]);
        if (o.wp && s === -1) { if (o.wp === 4) { rod(a, [0, -.58, .08], [0, -.46, .72], .028, .028, 8, [.42, .3, .2]); box(a, 0, -.45, .76, .18, .22, .26, 8, [.62, .64, .68]); } else { box(a, 0, -.52, .5, .05, .1, .72, 4, W, 1, .6); box(a, 0, -.56, .16, .2, .05, .05, 8, GOLD); } }
      }
      for (const s of [1, -1]) { const l = part(0, s * .15, .44, 0); box(l, 0, -.2, 0, .22, .42, .26, 0, D8); box(l, 0, -.4, .03, .26, .08, .32, 3); }
      for (const s of [1, -1]) { const w = part(1, s * .2, .36, -.17); if (o.wings) { rod(w, [0, 0, 0], [s * .55, .45, -.12], .04, .025, 3); for (const q of [[.95, .25], [.8, -.1], [.45, -.28]]) rod(w, [s * .55, .45, -.12], [s * q[0], q[1], -.2], .025, .01, 3); panel(w, [[0, 0, 0], [s * .55, .45, -.12], [s * .95, .25, -.2], [s * .8, -.1, -.2], [s * .45, -.28, -.2], [s * .1, -.2, -.08]], [0, 0, 40], 2); } }
      return fin(P, aGolemM, 1);
    });
  }
  // ---------- Drache / Hydra: 0 Wurzel, 1 Rumpf, 2 Hals+Kopf, 3-6 Beine, 7 Schweif, 8/9 Flügel ----------
  const aDragon = (P, st, now) => {
    const t = TM(st, now), mv = st.moving ? 1 : 0, ph = t * 8, s = Math.sin(ph) * mv;
    P[3].rx = s * .6; P[6].rx = s * .6; P[4].rx = -s * .6; P[5].rx = -s * .6;
    P[1].ty = mv ? Math.abs(Math.cos(ph)) * .03 : Math.sin(t * 1.6) * .01; P[2].rx = Math.sin(t * 1.1) * .08; P[2].ry = Math.sin(t * .6) * .22;
    P[7].ry = Math.sin(t * (mv ? 6 : 1.8)) * .35; P[8].rz = .05 + Math.sin(t * 3) * .3; P[9].rz = -.05 - Math.sin(t * 3) * .3;
    if (st.lunge) { P[0].rx = .15; P[0].tz = .15; P[2].rx = .45; }
  };
  function dragon(o) {
    return memo('D' + JSON.stringify(o), () => {
      const { P, part } = builder(); part(-1, 0, 0, 0);
      const b = part(0, 0, .5, 0);
      horiz(b, 0, 0, 0, [[0, -.52], [.17, -.42], [.27, -.15], [.3, .15], [.22, .4], [0, .5]], 10, 0, W, .95, 1);
      for (let i = 0; i < 5; i++) spike(b, 0, .27 - Math.abs(i - 2) * .03, .3 - i * .17, .05, .15, 2, W, -.3, 0, 4);
      const headGeo = g => {
        rod(g, [0, 0, 0], [0, .4, .18], .15, .11, 0, W, 8);
        for (let i = 0; i < 3; i++) spike(g, 0, .14 + i * .1, -.04 + i * .045, .035, .1, 2, W, -.9, 0, 4);
        ball(g, 0, .5, .26, .17, 0, W, .92, .82, 1.1, 9);
        at(g, { x: 0, y: .47, z: .36, rx: PI / 2 }, q => lathe(q, 0, 0, 0, [[.125, 0], [.1, .2], [.07, .27]], 8, 0));
        box(g, 0, .405, .5, .15, .035, .24, 1);
        for (const s of [1, -1]) {
          box(g, s * .04, .5, .635, .025, .025, .02, 3); rod(g, [s * .09, .62, .2], [s * .17, .86, -.06], .045, 0, 2, W, 5);
          ball(g, s * .125, .56, .36, .04, 6, [1.7, 1.7, 1.7], .6, 1, 1, 6); box(g, s * .135, .605, .37, .03, .025, .13, 3);
          for (let i = 0; i < 3; i++) spike(g, s * .07, .43, .46 + i * .06, .014, .05, 8, EW, PI, 0, 4);
          panel(g, [[s * .15, .52, .18], [s * .3, .6, .08], [s * .16, .42, .12]], [0, .5, 2], 2);
        }
      };
      const h = part(1, 0, .12, .36);
      if (o.heads === 3) { at(h, { rz: .6, x: -.06 }, headGeo); at(h, { rz: -.6, x: .06 }, headGeo); }
      headGeo(h);
      for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = part(0, sx * .24, .42, sz * .3); ball(l, 0, -.02, 0, .13, 0, sz > 0 ? W : D8, .8, 1.35, 1.1, 7); rod(l, [0, -.12, 0], [0, -.38, .03], .07, .06, 0, D8, 6); box(l, 0, -.395, .07, .15, .05, .22, 0, D8); for (let i = -1; i <= 1; i++) spike(l, i * .05, -.4, .18, .018, .07, 8, EW, PI / 2, 0, 4); }
      const tl = part(1, 0, .02, -.46); rod(tl, [0, 0, 0], [0, -.14, -.4], .15, .1, 0, W, 8); rod(tl, [0, -.14, -.4], [0, -.22, -.8], .1, .045, 0, W, 8);
      for (let i = 0; i < 4; i++) spike(tl, 0, .1 - i * .075, -.1 - i * .2, .04, .12, 2, W, -.5, 0, 4);
      panel(tl, [[0, -.22, -.78], [.11, -.2, -.92], [0, -.22, -1.06], [-.11, -.2, -.92]], [0, -9, -.9], 2);
      for (const s of [1, -1]) { const w = part(1, s * .18, .22, -.02); if (!o.nowings) { rod(w, [0, 0, 0], [s * .5, .5, -.1], .045, .03, 0, D8); for (const q of [[1.05, .55, -.3], [1.1, .12, -.45], [.72, -.1, -.4]]) rod(w, [s * .5, .5, -.1], [s * q[0], q[1], q[2]], .028, .012, 0, D8); panel(w, [[0, 0, 0], [s * .5, .5, -.1], [s * 1.05, .55, -.3], [s * 1.1, .12, -.45], [s * .72, -.1, -.4], [s * .3, -.12, -.3], [0, -.05, -.2]], [0, -40, 0], 2); } }
      return fin(P, aDragon, 1);
    });
  }
  // ---------- Fleischpflanze: 0 Wurzel, 1 Fuß, 2 Kopf ----------
  function plant() {
    return memo('PL', () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, 0, 0);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566; panel(b, [[0, .02, 0], [Math.cos(a - .35) * .3, .12, Math.sin(a - .35) * .3], [Math.cos(a) * .52, .04, Math.sin(a) * .52], [Math.cos(a + .35) * .3, .12, Math.sin(a + .35) * .3]], [0, -9, 0], 1); }
      rod(b, [0, 0, 0], [.04, .3, -.03], .05, .045, 1, [.9, .9, .9], 6);
      const h = part(1, .04, .3, -.03); rod(h, [0, 0, 0], [-.03, .3, .06], .045, .04, 1, [.9, .9, .9], 6);
      panel(h, [[0, .1, 0], [.2, .2, .05], [.32, .12, 0], [.18, .08, -.05]], [0, -9, 0], 1);
      const hc = [-.03, .44, .12];
      at(h, { x: hc[0], y: hc[1] + .03, z: hc[2], rx: -.4 }, q => { lathe(q, 0, 0, 0, [[.2, 0], [.19, .06], [.13, .15], [0, .19]], 9, 0); lathe(q, 0, 0, 0, [[.185, -.006], [0, -.005]], 9, 8, [.3, .06, .16]); for (let i = 0; i < 7; i++) { const a = i * PI / 6; spike(q, Math.cos(a) * .165, 0, Math.sin(a) * .165, .022, .085, 8, EW, PI, 0, 4); } for (const [x, z] of [[-.09, .02], [.08, -.04], [0, .1], [.02, -.1]]) ball(q, x, .12, z, .04, 2, [1.15, 1.15, 1.15], 1, .5, 1, 5); });
      at(h, { x: hc[0], y: hc[1] - .03, z: hc[2], rx: .3 }, q => { lathe(q, 0, 0, 0, [[0, -.17], [.12, -.13], [.18, -.05], [.2, 0]], 9, 0, [.88, .88, .88]); lathe(q, 0, 0, 0, [[0, .005], [.185, .006]], 9, 8, [.3, .06, .16]); for (let i = 0; i < 7; i++) { const a = i * PI / 6; spike(q, Math.cos(a) * .165, 0, Math.sin(a) * .165, .022, .085, 8, EW, 0, 0, 4); } });
      return fin(P, (Q, st, now) => { const t = TM(st, now); Q[1].rz = Math.sin(t * 1.5) * .1; Q[2].rx = Math.sin(t * 2) * .12 + (st.lunge ? .6 : 0); Q[2].rz = Math.sin(t * 1.1) * .08; if (st.lunge) Q[0].tz = .1; }, 1);
    });
  }
  // ---------- Sandwurm: 0 Wurzel, 1 Hügel, 2/3 Glieder, 4 Kopf ----------
  function sandworm() {
    return memo('SW', () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const m = part(0, 0, 0, 0); ball(m, 0, 0, 0, .44, 1, [.9, .9, .9], 1, .2, 1, 9);
      const seg = (parent, y) => { const s = part(parent, 0, y, 0); lathe(s, 0, 0, 0, [[.19, 0], [.225, .09], [.19, .18], [.22, .27], [.185, .36]], 10, 0); box(s, 0, .18, .185, .2, .34, .06, 1); for (const yy of [.0, .18]) lathe(s, 0, yy - .012, 0, [[.196, 0], [.196, .024]], 10, 2, [.85, .85, .85]); spike(s, 0, .12, -.2, .04, .12, 2, W, -1.2, 0, 4); return s; };
      seg(0, 0); seg(2, .35);
      const h = part(3, 0, .35, 0); lathe(h, 0, 0, 0, [[.185, 0], [.22, .1], [.2, .22], [.15, .27]], 10, 0); lathe(h, 0, 0, 0, [[0, .262], [.15, .264]], 10, 8, [.2, .08, .08]); ring(h, 0, .272, 0, .155, .022, 2, W);
      for (let i = 0; i < 8; i++) { const a = i * PI / 4; spike(h, Math.cos(a) * .115, .262, Math.sin(a) * .115, .028, .1, 8, EW, 0, 0, 4); }
      for (const s of [1, -1]) box(h, s * .09, .14, .2, .04, .03, .02, 3);
      return fin(P, (Q, st, now) => { const t = TM(st, now), L = st.lunge ? .45 : 0; Q[2].rx = .1 + Math.sin(t * 1.3) * .08 + L * .5; Q[2].rz = Math.sin(t * .9) * .08; Q[3].rx = .15 + Math.sin(t * 1.7 + 1) * .1 + L; Q[4].rx = .35 + Math.sin(t * 2.1) * .1 + L; }, 1);
    });
  }
  // ---------- Kobra: 0 Wurzel, 1 Fuß, 2 Hals, 3 Kopf ----------
  function cobra(o) {
    return memo('CB' + JSON.stringify(o || {}), () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const b = part(0, 0, 0, 0);
      lathe(b, 0, 0, 0, [[.3, 0], [.34, .07], [.3, .14]], 10, 0); lathe(b, 0, .12, 0, [[.22, 0], [.25, .06], [.2, .13]], 10, 0, [.92, .92, .92]); rod(b, [.26, .05, .12], [.5, .03, .28], .05, .01, 0);
      if (o && o.staff) { rod(b, [.42, 0, .22], [.42, 1.05, .22], .025, .025, 8, [.45, .32, .2]); ball(b, .42, 1.12, .22, .075, 6, [1.7, 1.7, 1.7], 1, 1, 1, 7); }
      const n = part(1, 0, .2, 0); rod(n, [0, 0, 0], [0, .4, .03], .11, .1, 0, W, 8); rod(n, [0, .4, .03], [0, .72, .1], .1, .09, 0, W, 8); box(n, 0, .36, .105, .1, .7, .04, 1);
      ball(n, 0, .66, .06, .2, 0, W, 1.35, 1.25, .3, 9); ball(n, 0, .64, .1, .15, 1, W, 1.3, 1.3, .25, 8); for (const s of [1, -1]) ball(n, s * .09, .7, .135, .035, 2, W, 1, 1.4, .3, 5);
      const h = part(2, 0, .78, .14); ball(h, 0, .05, .05, .11, 0, W, 1, .8, 1.3, 8); box(h, 0, 0, .17, .12, .04, .1, 1);
      for (const s of [1, -1]) ball(h, s * .065, .08, .12, .028, 6, [1.7, 1.7, 1.7], 1, 1, .6, 5);
      rod(h, [0, 0, .2], [0, -.03, .32], .012, .006, 8, [.9, .15, .2], 4);
      return fin(P, (Q, st, now) => { const t = TM(st, now); Q[2].rz = Math.sin(t * 1.4) * .12; Q[2].rx = Math.sin(t * 1.1) * .06 + (st.lunge ? .5 : 0); Q[3].rx = Math.sin(t * 2) * .08; if (st.lunge) Q[0].tz = .1; }, 1);
    });
  }
  // ---------- Kristallwesen: 0 Wurzel, 1 Kern, 2 Splitter ----------
  function shard() {
    return memo('SH', () => {
      const { P, part } = builder(); part(-1, 0, 0, 0); const c = part(0, 0, .5, 0);
      lathe(c, 0, 0, 0, [[0, -.32], [.19, 0], [0, .36]], 4, 0, W, 1, 1, 0, .785, false); lathe(c, 0, 0, 0, [[0, -.2], [.2, 0], [0, .22]], 4, 6, [1.3, 1.3, 1.3], 1, .5, 0, 0, false);
      for (const s of [1, -1]) box(c, s * .06, .04, .135, .04, .06, .03, 3); box(c, 0, -.05, .125, .06, .02, .03, 3);
      const r = part(1, 0, 0, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094; lathe(r, Math.cos(a) * .34, Math.sin(a * 2) * .08, Math.sin(a) * .34, [[0, -.09], [.05, 0], [0, .11]], 4, 2, [1.2, 1.2, 1.2], 1, 1, 0, a, false); }
      return fin(P, (Q, st, now) => { const t = TM(st, now); Q[1].ty = Math.sin(t * 2.4) * .06; Q[1].ry = Math.sin(t * .8) * .3; Q[2].ry = t * 2; if (st.lunge) Q[0].tz = .15; }, 1);
    });
  }

  // ================= Gegenstände, die sich bewegen oder leuchten =================
  const WOOD = [.36, .25, .15], IRON = [.2, .2, .23], STN = [.5, .5, .54], FLA = [[2.2, .75, .2], [2.4, 1.4, .3], [2.6, 2.3, 1.0]];
  // Flamme als eigenes Teil (flackert über die Pose)
  const flame = (v, k) => { for (let i = 0; i < 3; i++) lathe(v, 0, i * .02 * k, 0, [[(.11 - i * .03) * k, 0], [(.085 - i * .025) * k, (.12 - i * .01) * k], [0, (.36 - i * .07) * k]], 6, 8, FLA[i], 1, 1, 0, i * .5); };
  const aFire = idx => (P, st, now) => { const t = now / 1000 + (st.seed || 0); P[idx].sy = 1 + Math.sin(t * 13) * .12 + Math.sin(t * 7.3) * .08; P[idx].s = 1 + Math.sin(t * 9.1) * .05; P[idx].ry = t * 2; P[idx].rz = Math.sin(t * 5) * .06; };
  const lantern = () => memo('o-lantern', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    lathe(r, 0, 0, 0, [[.1, 0], [.08, .06], [.045, .1]], 6, 8, IRON); lathe(r, 0, .1, 0, [[.04, 0], [.032, 1.22]], 6, 8, WOOD); lathe(r, 0, 1.3, 0, [[.03, 0], [.11, .04], [.11, .06]], 6, 8, IRON);
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) box(r, x * .085, 1.47, z * .085, .02, .22, .02, 8, IRON);
    lathe(r, 0, 1.58, 0, [[.14, 0], [.05, .1], [0, .16]], 4, 8, IRON, 1, 1, 0, .785);
    const g = part(0, 0, 1.47, 0); box(g, 0, 0, 0, .15, .2, .15, 6, [1, 1, 1]);
    return fin(P, null, 1);
  });
  const campfire = () => memo('o-camp', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; ball(r, Math.cos(a) * .33, .05, Math.sin(a) * .33, .085, 8, k % 2 ? STN : [.42, .42, .45], 1, .75, 1, 5); }
    for (let k = 0; k < 3; k++) at(r, { ry: k * 1.05, y: .06 }, t => { rod(t, [-.26, 0, 0], [.26, .06, 0], .05, .045, 8, WOOD, 6); });
    lathe(r, 0, .012, 0, [[0, 0], [.28, .002]], 8, 8, [.16, .13, .11]);
    const f = part(0, 0, .1, 0); flame(f, 1.25);
    return fin(P, aFire(1), 1);
  });
  const brazier = () => memo('o-braz', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    lathe(r, 0, 0, 0, [[.17, 0], [.15, .04], [.04, .07]], 6, 8, IRON); lathe(r, 0, .07, 0, [[.035, 0], [.035, .5]], 6, 8, IRON);
    for (let k = 0; k < 3; k++) { const a = k * 2.094; rod(r, [Math.cos(a) * .15, .02, Math.sin(a) * .15], [0, .3, 0], .018, .018, 8, IRON, 4); }
    lathe(r, 0, .56, 0, [[.06, 0], [.2, .1], [.23, .16], [.2, .16]], 8, 8, [.3, .29, .3]); lathe(r, 0, .7, 0, [[0, 0], [.2, .002]], 8, 8, [.5, .16, .06]);
    const f = part(0, 0, .7, 0); flame(f, .95);
    return fin(P, aFire(1), 1);
  });
  const torch = () => memo('o-torch', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    rod(r, [0, .42, -.12], [0, .78, 0], .028, .034, 8, WOOD, 6); lathe(r, 0, .76, 0, [[.045, 0], [.055, .06]], 6, 8, IRON); box(r, 0, .46, -.14, .1, .08, .05, 8, IRON);
    const f = part(0, 0, .8, 0); flame(f, .65);
    return fin(P, aFire(1), 1);
  });
  const portal = () => memo('o-portal', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    lathe(r, 0, 0, 0, [[.5, 0], [.46, .06], [.4, .08]], 10, 8, STN); for (const s of [1, -1]) { box(r, s * .38, .12, 0, .14, .12, .2, 8, [.44, .44, .5]); }
    const g = part(0, 0, .95, 0); ball(g, 0, 0, 0, .3, 8, [1.5, 1.3, 2.2], 1, 2.1, .12, 10); ball(g, 0, 0, 0, .19, 8, [2.3, 2.1, 2.6], 1, 2.2, .2, 8);
    const a = part(0, 0, .95, 0), b = part(0, 0, .95, 0), c = part(0, 0, .95, 0);
    const arc = (v, rx, ry, a0, a1, th, col) => { const n = 9; for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; rod(v, [Math.cos(p) * rx, Math.sin(p) * ry, 0], [Math.cos(q) * rx, Math.sin(q) * ry, 0], th, th, 8, col, 4); } };
    arc(a, .42, .78, 0, 4.5, .04, [1.5, .9, 2.4]); arc(b, .33, .62, 1, 5.5, .035, [1.2, 1.2, 2.5]); arc(c, .24, .46, 2, 6.5, .03, [1.0, 1.5, 2.5]);
    return fin(P, (Q, st, now) => { const t = now / 1000; Q[2].rz = t * 3; Q[3].rz = -t * 2.2; Q[4].rz = t * 4; Q[1].s = 1 + Math.sin(t * 3) * .05; }, 1);
  });
  const shrine = () => memo('o-shrine', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    box(r, 0, .06, 0, .86, .12, .6, 8, [.37, .38, .42]); box(r, 0, .17, 0, .68, .1, .46, 8, [.42, .43, .47]);
    box(r, 0, .72, 0, .46, 1.0, .3, 8, [.44, .46, .5], .78); lathe(r, 0, 1.22, 0, [[.26, 0], [0, .26]], 4, 8, [.5, .52, .56], 1, .7, 0, .785);
    const g = part(0, 0, .78, .145); box(g, 0, 0, 0, .06, .56, .03, 6, [1, 1, 1]); box(g, 0, .12, 0, .26, .06, .03, 6, [1, 1, 1]);
    return fin(P, null, 1);
  });
  const chest = () => memo('o-chest', () => {
    const { P, part } = builder(), r = part(-1, 0, 0, 0);
    box(r, 0, .17, 0, .62, .34, .42, 0); box(r, 0, .33, 0, .56, .02, .36, 3); for (const s of [1, -1]) box(r, s * .24, .17, 0, .06, .35, .44, 2); box(r, 0, .03, 0, .64, .06, .44, 0, D8);
    const l = part(0, 0, .34, -.21);
    horiz(l, 0, 0, .21, [[0, -.31], [.215, -.31], [.215, .31], [0, .31]], 8, 1, W, .7);
    for (let i = 0; i < l.length; i += 11) { const x = l[i], z = l[i + 2], nx = l[i + 3], nz = l[i + 5]; l[i] = z - .21; l[i + 2] = x + .21; l[i + 3] = nz; l[i + 5] = nx; if (l[i + 1] < 0) l[i + 1] = 0; }
    for (const s of [1, -1]) box(l, s * .24, .075, .21, .065, .17, .45, 2); box(l, 0, .0, .43, .1, .12, .03, 2); box(l, 0, -.02, .445, .04, .04, .02, 3);
    return fin(P, (Q, st) => { Q[1].rx = st.open ? -1.25 : 0; }, 1);
  });
  const PWOOD = pal('#8a5a2b', '#a66b33', '#d9b44a', '#2a1a0e'), PGOLD = pal('#b8862b', '#d9a63a', '#fff0b0', '#3a2408'), PW = pal('#fff'), LAMP = [0, 1, 2, 3].map(i => { const p = pal('#fff'); const k = .55 + i * .28; p[18] = 1.7 * k; p[19] = 1.25 * k; p[20] = .5 * k; return p; }), RUNE = [0, 1, 2, 3].map(i => { const p = pal('#fff'), k = .25 + i * .5; p[18] = .5 * k; p[19] = 1.25 * k; p[20] = 1.5 * k; return p; });
  if (typeof drawDyn === 'function') {
    const _dyn = drawDyn;
    drawDyn = function (o, X, Y, s, z, now, tx, ty) {
      if (!M3D.active()) return _dyn.apply(this, arguments);
      const sp = TP.spot(X + s / 2, Y + s * (o === O.CAMPFIRE || o === O.PORTAL ? .68 : .9)), k = z * sp.s, sd = (tx * 7 + ty * 13) % 10;
      if (o === O.LANTERN) { let lit = 1; try { lit = DI.dk > .1 || raining() ? 1 : 0; } catch (e) { } M3D.add(lantern(), sp, 0, k, LAMP[lit ? 2 + (Math.sin(now / 80 + tx) > 0 ? 1 : 0) : 0], {}); }
      else if (o === O.CAMPFIRE) M3D.add(campfire(), sp, sd, k, PW, { seed: sd });
      else if (o === O.BRAZIER) M3D.add(brazier(), sp, sd, k, PW, { seed: sd });
      else if (o === O.TORCH) M3D.add(torch(), sp, 0, k, PW, { seed: sd }, { noShadow: true });
      else if (o === O.PORTAL) M3D.add(portal(), sp, M3D.toward(sp.x, sp.z, me.x, me.y), k, PW, {}, { noShadow: true });
      else if (o === O.SHRINE) { let ready = true; try { const si = SHRINES.findIndex(sh => sh.x === tx && sh.y === ty); ready = !shrineUsed[si] || performance.now() - shrineUsed[si] > 300000; } catch (e) { } M3D.add(shrine(), sp, 0, k, RUNE[ready ? 1 + Math.round(1 + Math.sin(now / 400)) : 0], {}); }
      else return _dyn.apply(this, arguments);
    };
  }
  if (typeof drawChest === 'function') {
    const _chest = drawChest;
    drawChest = function (c, X, Y, z, open) {
      if (!M3D.active()) return _chest.apply(this, arguments);
      const s = TS * z, sp = TP.spot(X + s / 2, Y + s * .82); M3D.add(chest(), sp, 0, z * sp.s, c.tier >= 4 || c.boss ? PGOLD : PWOOD, { open: !!open });
    };
  }
  M3D.body2 = { golemM, dragon, plant, sandworm, cobra, shard };
  M3D.kit = { at, spike, rod, panel, ring, eyes, fin, memo };
})();
