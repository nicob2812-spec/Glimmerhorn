'use strict';
const $ = id => document.getElementById(id);
// ================= Zeichnen =================
function draw(now) {
  const tp = TP.on && TP.begin(now);
  if (!tp) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  let cam = tp ? TP.gcam : camera(); const s = cam.s, z = cam.zoom, world = scene === 'world';
  if (!tp && !(typeof GC !== 'undefined' && GC.on && now > shakeUntil && MW * s >= vw && MH * s >= vh)) { ctx.fillStyle = world ? '#2f6f9f' : '#0b0807'; ctx.fillRect(0, 0, vw, vh); }
  let x0 = Math.max(0, Math.floor(cam.cx / s)), y0 = Math.max(0, Math.floor(cam.cy / s));
  let x1 = Math.min(MW - 1, Math.ceil((cam.cx + vw) / s)), y1 = Math.min(MH - 1, Math.ceil((cam.cy + vh) / s));
  const t0 = now / 1000;
  const cached = window.groundLayer && groundLayer(cam, x0, y0, x1, y1, world);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = idx(x, y), g = GR[i], X = Math.floor(x * s - cam.cx), Y = Math.floor(y * s - cam.cy);
    if (cached) { if (g === G.WATER || g === G.LAVA) groundAnim(x, y, g, X, Y, s, z, t0); continue; }
    ctx.drawImage(atlas, VAR[i] * TS, g * TS, TS, TS, X, Y, Math.ceil(s) + 1, Math.ceil(s) + 1);
    if (world) drawEdges(x, y, g, X, Y, Math.ceil(s) + 1);
    if (g === G.WATER) {
      if (gAt(x, y - 1) !== G.WATER && gAt(x, y - 1) !== G.BRIDGE) { ctx.fillStyle = `rgba(255,255,255,${.3 + .15 * Math.sin(t0 * 2 + x)})`; ctx.fillRect(X, Y + Math.sin(t0 * 1.5 + x) * 1.5, s + 1, 3); }
      if (Math.sin(t0 * 1.6 + h2(x, y, 7) * 6.28) > .7) { ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(X + 8 * z, Y + 14 * z, 10 * z, 2); }
    } else if (g === G.LAVA) { ctx.fillStyle = `rgba(255,220,120,${.15 + .15 * Math.sin(t0 * 2 + h2(x, y, 7) * 6.28)})`; ctx.fillRect(X, Y, s + 1, s + 1); }
    else if (GWALL.has(g)) { ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(X, Y, s + 1, 3 * z); if (!GWALL.has(gAt(x, y + 1))) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(X, Y + s - 5 * z, s + 1, 5 * z); } }
    else if (!world && GWALL.has(gAt(x, y - 1))) { const gr = ctx.createLinearGradient(0, Y, 0, Y + 10 * z); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(X, Y, s + 1, 10 * z); }
  }
  if (window.afterGround) afterGround(cam, now, x0, y0, x1, y1, world);
  if (window.afterGround2) afterGround2(cam, now);
  for (const e of effects) if (e.k === 'dust') { const age = (now - e.t) / 400; if (age > 1) continue; ctx.fillStyle = `rgba(200,180,140,${.5 * (1 - age)})`; ctx.beginPath(); ctx.arc(e.x * s - cam.cx - 3 * z, e.y * s - cam.cy - age * 4, (2 + age * 4) * z, 0, Math.PI * 2); ctx.fill(); }
  if (!tp) for (const d of drops) drawDrop(d, d.x * s - cam.cx, d.y * s - cam.cy, z, now);
  if (path.length && target == null) { const e = path[path.length - 1]; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.strokeRect(e.x * s - cam.cx + 4, e.y * s - cam.cy + 4, s - 8, s - 8); }
  for (const t of teles) {
    const X = t.x * s - cam.cx, Y = t.y * s - cam.cy, R = t.r * s, k = clamp((now - t.born) / (t.at - t.born), 0, 1); const ry = tp ? 1 : .6;
    ctx.save(); ctx.fillStyle = `rgba(220,40,30,${.18 + .12 * Math.sin(now / 60)})`; ctx.beginPath(); ctx.ellipse(X, Y, R, R * ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,70,40,.35)'; ctx.beginPath(); ctx.ellipse(X, Y, R * k, R * ry * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,90,60,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(X, Y, R, R * ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  // Tiefensortierung
  const list = [];
  if (tp) { cam = TP.ground(now); [x0, y0, x1, y1] = TP.box; for (const d of drops) if (TP.vis(d.x, d.y)) list.push({ y: d.y, k: 'd', d }); }
  for (let y = y0; y <= Math.min(MH - 1, y1 + 3); y++) for (let x = tp ? Math.max(0, TP.rowX0(y)) : Math.max(0, x0 - 2), xe = tp ? Math.min(MW - 1, TP.rowX1(y)) : x1; x <= xe; x++) {
    const o = OB[idx(x, y)]; if (!o || o === O.HPART || o === O.SPART || o === O.TPART) continue;
    list.push({ y: o === O.HOUSE ? y + 2 : (o === O.BONES || o === O.MUSH || o === O.FLOWERBED || o === O.DBONES || o === O.PORTAL) ? y + .2 : o === O.TORCH ? y + .9 : y + 1, k: 'o', o, x, ty: y });
  }
  const chestList = world ? chests : dungeon.chests;
  for (const c of chestList) if (c.x >= x0 - 1 && c.x <= x1 + 1 && c.y >= y0 - 1 && c.y <= y1 + 1) list.push({ y: c.y + .8, k: 'c', c });
  if (world) {
    for (const n of NPCS) if (n.x > x0 - 2 && n.x < x1 + 2 && n.y > y0 - 2 && n.y < y1 + 3) list.push({ y: n.y, k: 'n', n });
    for (const v of villagers) if (v.x > x0 - 2 && v.x < x1 + 2 && v.y > y0 - 2 && v.y < y1 + 3) list.push({ y: v.y, k: 'v', v });
    for (const c of chickens) list.push({ y: c.y, k: 'cr', c });
    for (const [peer, p] of peers) { if (p.dg) continue; list.push({ y: p.y, k: 'p', p, id: peer }); if (p.pet) list.push({ y: p.py, k: 'pf', p }); }
  }
  for (const c of critters) list.push({ y: c.y, k: 'cr', c });
  if (window.extraEnts) window.extraEnts(list, x0, y0, x1, y1, world);
  if (tp) TP.walls(list);
  for (const m of viewMonsters()) { const X = m.x * s - cam.cx, Y = m.y * s - cam.cy; if (tp ? TP.vis(m.x, m.y, 3) : (X > -160 && Y > -200 && X < vw + 160 && Y < vh + 80)) list.push({ y: m.y, k: 'm', m }); }
  if (me.pet && !(window.monFollow && window.monFollow())) list.push({ y: pet.y, k: 'pet' });
  list.push({ y: me.y, k: 'me' });
  list.sort((a, b) => a.y - b.y);
  const heads = [];
  for (const it of list) {
    if (tp) { TP.heads(heads); if (TP.at(it.y, it)) continue; }
    if (it.k === 'd') { drawDrop(it.d, it.d.x * s - cam.cx, it.d.y * s - cam.cy, z, now); continue; }
    if (it.k === 'o') {
      let X = Math.floor(it.x * s - cam.cx), Y = Math.floor(it.ty * s - cam.cy);
      if (DYN.has(it.o)) { drawDyn(it.o, X, Y, s, z, now, it.x, it.ty); continue; }
      let sp = OBJ[it.o]; if (!sp) continue;
      if (world && window.objVar) { const v = objVar(it.o, it.x, it.ty); if (v) { sp = v; X += Math.round(G3.jx * z); Y += Math.round(G3.jy * z); } }
      if (SWAY.has(it.o)) {
        const sh = Math.sin(t0 * 1.3 + it.x * .7 + it.ty * .3) * (raining() ? .06 : .03), bx = X + sp.ox * z + sp.c.width * z / 2, by = Y + sp.oy * z + sp.c.height * z;
        ctx.save(); ctx.translate(bx, by); ctx.transform(1, 0, sh, 1, 0, 0); ctx.drawImage(sp.c, -sp.c.width * z / 2, -sp.c.height * z, sp.c.width * z, sp.c.height * z); ctx.restore();
      } else ctx.drawImage(sp.c, X + sp.ox * z, Y + sp.oy * z, sp.c.width * z, sp.c.height * z);
      if (DUNGEON_ENT.has(it.o)) { const d = DUNGEONS.find(dd => dd.x === it.x && dd.y === it.ty); if (d) heads.push({ X: X + s / 2, Y: Y + 30 * z, label: d.name, sign: true, z }); }
    }
    else if (it.k === 'c') drawChest(it.c, it.c.x * s - cam.cx, it.c.y * s - cam.cy, z, !chestReady(it.c));
    else if (it.k === 'n') { const X = it.n.x * s - cam.cx, Y = it.n.y * s - cam.cy; drawNpc(it.n, X, Y, z, now); heads.push({ X, Y, label: it.n.name, npc: true, id: 'n' + it.n.id, z }); }
    else if (it.k === 'v') { const X = it.v.x * s - cam.cx, Y = it.v.y * s - cam.cy; drawPeasant(X, Y, z, it.v, now); heads.push({ X, Y, label: it.v.name, villager: true, id: 'v' + it.v.name, z }); }
    else if (it.k === 'cr') drawCritter(it.c, it.c.x * s - cam.cx, it.c.y * s - cam.cy, z, now);
    else if (it.k === 'm') drawMonster(it.m, it.m.x * s - cam.cx, it.m.y * s - cam.cy, z, now);
    else if (it.k === 'x') { const hh = it.draw(s, cam, z, now); if (hh) heads.push(hh); }
    else if (it.k === 'pet') drawFox(pet.x * s - cam.cx, pet.y * s - cam.cy, z, pet.face, pet.moving, now);
    else if (it.k === 'pf') drawFox(it.p.px * s - cam.cx, it.p.py * s - cam.cy, z, it.p.pface || 1, it.p.pmoving, now);
    else if (it.k === 'p') {
      const p = it.p, X = p.x * s - cam.cx, Y = p.y * s - cam.cy;
      if (tp ? !TP.vis(p.x, p.y, 2) : (X < -60 || Y < -80 || X > vw + 60 || Y > vh + 60)) continue;
      if (p.rd) { drawHorse(X, Y, z, p.dir === 3 ? -1 : 1, p.moving, now); drawKnight(X, Y - 11 * z, z, { ...p, moving: false }, now); }
      else drawKnight(X, Y, z, p, now);
      heads.push({ X, Y: Y - (p.rd ? 11 * z : 0), label: `${p.nick}  ${p.lvl}`, hp: p.hpPct, id: it.id, z });
    } else {
      const X = me.x * s - cam.cx, Y = me.y * s - cam.cy;
      if (buffOn()) { ctx.save(); ctx.globalAlpha = .25 + .1 * Math.sin(now / 150); ell(ctx, X, Y - 2 * z, 14 * z, 5 * z, '#78e6ff'); ctx.restore(); }
      if (me.riding) { if (me.dir === 1) me.hface = 1; else if (me.dir === 3) me.hface = -1; (window.drawMyHorse || drawHorse)(X, Y, z, me.hface || 1, me.moving, now); }
      const KY = me.riding ? Y - 11 * z : Y;
      drawKnight(X, KY, z, { ...gearLook(), dir: tp ? TP.dir(me.dir) : me.dir, color: me.color, a: lookT(me.eq.a) || 0, w: lookT(me.eq.w) || 0, s: lookT(me.eq.s) || 0, moving: me.moving && !me.riding, swingAt: me.swingAt, whirlAt: me.whirlAt, dead: me.dead, ghost: now < me.invulnUntil }, now);
      { const ml = window.myLabel ? window.myLabel() : ''; if (ml) heads.push({ X, Y: KY, label: ml, mine: true, id: 'me', z }); }
    }
  }
  if (tp) { TP.heads(heads); TP.map(); }
  // Ausholen der Gegner: Ring zieht sich zusammen, dann kommt der Schlag
  for (const m of viewMonsters()) if (m.wind && now < m.wind) {
    if (tp) TP.at(m.y, null, m.x);
    const X = m.x * s - cam.cx, Y = m.y * s - cam.cy, k = clamp(1 - (m.wind - now) / windMs(m), 0, 1), R = (BOSS(m.t) ? 30 : 13) * z * (1.5 - .5 * k);
    ctx.strokeStyle = `rgba(255,${Math.round(210 - 150 * k)},70,${.35 + .6 * k})`; ctx.lineWidth = (1.5 + 1.5 * k) * z; ctx.beginPath(); ctx.ellipse(X, Y, R, R * .38, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (target != null) { const m = findMon(target); if (m) { if (tp) TP.at(m.y, null, m.x); const X = m.x * s - cam.cx, Y = m.y * s - cam.cy; ctx.strokeStyle = 'rgba(255,90,70,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Y, (BOSS(m.t) ? 26 : 12) * z, (BOSS(m.t) ? 8 : 4) * z, 0, 0, Math.PI * 2); ctx.stroke(); } }
  // Projektile
  for (const p of projs) { if (tp) TP.at(p.y, null, p.x); const X = p.x * s - cam.cx, Y = p.y * s - cam.cy; circ(ctx, X, Y, 9 * z, 'rgba(255,140,40,.35)'); circ(ctx, X, Y, 6 * z, '#e8541d'); circ(ctx, X, Y, 4 * z, '#f39c12'); circ(ctx, X - z, Y - z, 2 * z, '#ffe27a'); }
  if (tp) TP.mp();
  drawEffects(now, cam);
  if (tp) TP.mp();
  drawParticles(now, cam);
  if (tp) TP.mp();
  for (const bd of birds) { const X = bd.x * s - cam.cx, Y = bd.y * s - cam.cy, wing = Math.sin(now / 80 + bd.seed * 9) * 4 * z; ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(X - 3 * z, Y + 30 * z, 6 * z, 2 * z); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 1.8 * z; ctx.beginPath(); ctx.moveTo(X - 6 * z, Y - wing); ctx.lineTo(X, Y); ctx.lineTo(X + 6 * z, Y - wing); ctx.stroke(); }
  if (tp) TP.screen();
  const rain = raining() && curBiome !== BI.DESERT && curBiome !== BI.LAIR && curBiome !== BI.VULKAN && curBiome !== BI.DUNES && curBiome !== BI.FROST && curBiome !== BI.CRYSTAL;
  if (world && (curBiome === BI.SWAMP || (curBiome === BI.RUINS && DI.night))) for (let i = 0; i < 7; i++) {
    const fx = ((hash(i + 1) * vw * 1.6 + t0 * (8 + i * 3)) % (vw * 1.6)) - vw * .3, fy = hash(i + 50) * vh, fr = 120 + hash(i + 90) * 140;
    const gr = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr); gr.addColorStop(0, 'rgba(225,235,230,.16)'); gr.addColorStop(1, 'rgba(225,235,230,0)'); ctx.fillStyle = gr; ctx.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
  }
  if (world && curBiome === BI.DESERT && !DI.night) { ctx.fillStyle = 'rgba(255,200,120,.06)'; ctx.fillRect(0, 0, vw, vh); }
  if (DI.dusk > 0) { ctx.fillStyle = `rgba(255,120,50,${.16 * DI.dusk})`; ctx.fillRect(0, 0, vw, vh); }
  if (rain) {
    ctx.fillStyle = 'rgba(40,60,90,.12)'; ctx.fillRect(0, 0, vw, vh);
    ctx.strokeStyle = 'rgba(200,220,255,.45)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 110; i++) { const sp = .8 + hash(i + 7) * .5, x = ((hash(i) * vw * 1.2 + t0 * 140 * sp) % (vw * 1.2)) - vw * .1, y = (hash(i + 99) * vh + t0 * 720 * sp) % (vh + 20) - 10; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); }
    ctx.stroke();
  }
  if (tp) TP.screen();
  drawLighting(now, cam, Math.min(.8, DI.dk + (rain ? .14 : 0)));
  if (tp) TP.screen();
  for (const h of heads) {
    ctx.font = `700 ${10.5 * h.z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center';
    const tw = ctx.measureText(h.label).width, ty = h.Y - 62 * h.z;
    // Namensschilder nur in der Nähe zeigen, sonst wird die Welt zugekleistert
    const hd = h.hd != null ? h.hd : Math.hypot(h.X - (me.x * s - cam.cx), h.Y - (me.y * s - cam.cy)) / s;
    if (hd < (h.villager ? 4 : h.npc ? 6.5 : h.sign ? 8 : h.mine ? 99 : 9)) {
      ctx.fillStyle = h.sign ? 'rgba(80,40,120,.85)' : h.npc ? 'rgba(120,80,20,.85)' : h.villager ? 'rgba(60,60,60,.6)' : h.mine ? 'rgba(140,58,47,.9)' : 'rgba(16,20,18,.7)';
      const px = h.X - tw / 2 - 5, py = ty - 10.5 * h.z, pw = tw + 10, ph = 14 * h.z;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.beginPath(); ctx.roundRect(px + 1, py + 1, pw - 2, ph * .45, [4, 4, 1, 1]); ctx.fill();
      ctx.strokeStyle = h.sign ? 'rgba(200,160,255,.75)' : h.npc ? 'rgba(255,214,120,.85)' : h.mine ? 'rgba(255,190,140,.8)' : h.villager ? 'rgba(255,255,255,.18)' : 'rgba(201,154,62,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(px + .5, py + .5, pw - 1, ph - 1, 5); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(h.label, h.X, ty + 1);
      ctx.fillStyle = h.npc ? '#ffe9b0' : '#fff'; ctx.fillText(h.label, h.X, ty);
    }
    if (h.hp != null && h.hp < 100) { const bw = 30 * h.z, bx = h.X - bw / 2, by = ty + 6 * h.z, bh = 4 * h.z; ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.beginPath(); ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 2); ctx.fill(); const hg = ctx.createLinearGradient(0, by, 0, by + bh); hg.addColorStop(0, '#ff8a6a'); hg.addColorStop(1, '#b8321f'); ctx.fillStyle = hg; ctx.fillRect(bx, by, bw * Math.max(0, h.hp) / 100, bh); }
    if (!h.id) continue;
    const b = bubbles.get(h.id); if (b && b.until > now) drawBubble(h.X, ty - 14 * h.z, b.text, h.z);
    const e = emotes.get(h.id);
    if (e && e.until > now) { const lift = (1 - (e.until - now) / 2500) * 10; ctx.font = `700 ${22 * h.z}px "Pixelify Sans", monospace`; ctx.fillStyle = e.e === '♥' ? '#e2405f' : '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeText(e.e, h.X + 22 * h.z, ty - 6 - lift); ctx.fillText(e.e, h.X + 22 * h.z, ty - 6 - lift); }
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i], age = (now - f.t) / 1000;
    if (age > 1) { floats.splice(i, 1); continue; }
    if (tp) TP.at(f.y, null, f.x);
    const X = f.x * s - cam.cx, Y = f.y * s - cam.cy - age * 30, pop = f.big ? 1 + Math.max(0, .22 - age) * 4 : 1 + Math.max(0, .12 - age) * 3;
    ctx.font = `700 ${(f.big ? 17 : 13) * z * pop}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.globalAlpha = 1 - age * age;
    ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = f.big ? 4 : 3; ctx.lineJoin = 'round'; ctx.strokeText(f.txt, X, Y); ctx.fillStyle = f.col; ctx.fillText(f.txt, X, Y); ctx.globalAlpha = 1;
  }
  if (tp) TP.screen();
  const hpR = me.hp / ST.maxHp;
  if (!me.dead && hpR < .3) { const a = (.3 - hpR) / .3 * (.45 + .2 * Math.sin(now / 160)); const gr = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * .3, vw / 2, vh / 2, Math.max(vw, vh) * .7); gr.addColorStop(0, 'rgba(160,0,0,0)'); gr.addColorStop(1, `rgba(160,0,0,${a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, vw, vh); }
}
function drawDrop(d, X, Y, z, now) {
  const bob = Math.sin(now / 250 + d.x) * 2;
    if (d.k === 'g') { circ(ctx, X, Y + bob, 6 * z, '#e2b33c'); circ(ctx, X - 2 * z, Y + bob - 2 * z, 2 * z, '#fff3b8'); }
    else if (d.k === 'p') ctx.drawImage(iconImg('p'), X - 10 * z, Y - 12 * z + bob, 20 * z, 20 * z);
    else {
      const col = ['#d8dde2', '#4ea3ff', '#b56cf0', '#f0a630', '#ff5c7a'][d.it.r] || '#ffffff';
      if (d.it.r >= 1) { const gr = ctx.createLinearGradient(0, Y - 90 * z, 0, Y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, col); ctx.save(); ctx.globalAlpha = (.25 + .15 * Math.sin(now / 200)) * (d.it.r >= 2 ? 1.6 : .8); ctx.fillStyle = gr; ctx.fillRect(X - 5 * z, Y - 90 * z, 10 * z, 90 * z); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = .35 + .2 * Math.sin(now / 200); circ(ctx, X, Y, 14 * z, col); ctx.restore();
      ctx.drawImage(iconImg(d.it.s, d.it.t), X - 11 * z, Y - 13 * z + bob, 22 * z, 22 * z);
    }
}
function drawEffects(now, cam) {
  const s = cam.s, z = cam.zoom;
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i], dur = { puff: 700, slash: 450, sparkle: 600, spark: 300, dust: 400, pillar: 1300, fish: 950, coins: 500, heal: 900, boom: 450, whirl: 420, frost: 650, ghost: 260 }[e.k] || 500, age = (now - e.t) / dur;
    if (age > 1) { effects.splice(i, 1); continue; }
    if (TP.on) TP.at(e.y, null, e.x);
    const X = e.x * s - cam.cx, Y = e.y * s - cam.cy;
    if (e.k === 'puff') { const n = e.big ? 22 : 10; for (let k = 0; k < n; k++) { const a = k / n * 6.28, d = age * (e.big ? 70 : 26) * z; ctx.fillStyle = `rgba(230,225,215,${.85 * (1 - age)})`; ctx.fillRect(X + Math.cos(a) * d - 3, Y - 8 * z + Math.sin(a) * d * .6 - 3, 7 * z * (1 - age * .5), 7 * z * (1 - age * .5)); } }
    else if (e.k === 'slash') { ctx.strokeStyle = `rgba(255,80,60,${1 - age})`; ctx.lineWidth = 3 * z; ctx.beginPath(); ctx.moveTo(X - 9 * z, Y - 22 * z); ctx.lineTo(X + 9 * z, Y - 8 * z); ctx.stroke(); }
    else if (e.k === 'spark') { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + e.x, d = age * 20 * z; ctx.fillStyle = `rgba(255,${230 - k * 10},140,${1 - age})`; ctx.fillRect(X + Math.cos(a) * d - 2, Y - 8 * z + Math.sin(a) * d - 2, 3 * z, 3 * z); } }
    else if (e.k === 'pillar') { const a = Math.sin(age * Math.PI), gr = ctx.createLinearGradient(0, Y - 160 * z, 0, Y); gr.addColorStop(0, `rgba(${e.col},0)`); gr.addColorStop(1, `rgba(${e.col},${.6 * a})`); ctx.fillStyle = gr; ctx.fillRect(X - 14 * z, Y - 160 * z, 28 * z, 160 * z); for (let k = 0; k < 8; k++) { ctx.fillStyle = `rgba(${e.col},${1 - age})`; ctx.fillRect(X + Math.sin(k * 7 + age * 6) * 14 * z, Y - (age * 120 + k * 12) * z, 3 * z, 3 * z); } }
    else if (e.k === 'heal') { for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(123,211,91,${1 - age})`; const xx = X + Math.sin(k * 2.1) * 12 * z, yy = Y - (10 + age * 40 + k * 4) * z; ctx.fillRect(xx - z, yy - 3 * z, 2 * z, 6 * z); ctx.fillRect(xx - 3 * z, yy - z, 6 * z, 2 * z); } }
    else if (e.k === 'coins') { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .4; circ(ctx, X + Math.cos(a) * age * 26 * z, Y + Math.sin(a) * age * 26 * z + age * age * 20 * z, 3 * z, `rgba(242,196,70,${1 - age})`); } }
    else if (e.k === 'fish') { const fx = X + (age - .5) * 26 * z * e.dir, fy = Y - Math.sin(age * Math.PI) * 22 * z; ctx.save(); ctx.translate(fx, fy); ctx.rotate((age - .5) * 2.2 * e.dir); ell(ctx, 0, 0, 6 * z, 2.5 * z, '#c0d4e0'); ctx.restore(); ctx.strokeStyle = `rgba(255,255,255,${.6 * (1 - age)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(X, Y, (4 + age * 10) * z, (1.5 + age * 3) * z, 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (e.k === 'sparkle') { ctx.fillStyle = `rgba(255,236,150,${1 - age})`; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28, d = age * 34 * z; ctx.fillRect(X + Math.cos(a) * d - 2, Y - 6 * z + Math.sin(a) * d - 2, 4, 4); } }
    else if (e.k === 'boom') { const r = (10 + age * 50) * z; const gr = ctx.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(255,240,160,${1 - age})`); gr.addColorStop(.5, `rgba(255,120,30,${.8 * (1 - age)})`); gr.addColorStop(1, 'rgba(200,40,10,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.fill(); }
    else if (e.k === 'whirl') { ctx.strokeStyle = `rgba(230,240,255,${.9 * (1 - age)})`; ctx.lineWidth = 4 * z; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(X, Y - 8 * z, (30 + age * 40) * z, (14 + age * 16) * z, 0, age * 12 + k * 2.1, age * 12 + k * 2.1 + 1.4); ctx.stroke(); } }
    else if (e.k === 'frost') { const r = (age * 3.2) * s; ctx.strokeStyle = e.red ? `rgba(255,120,60,${1 - age})` : `rgba(190,235,255,${1 - age})`; ctx.lineWidth = 5 * z; ctx.beginPath(); ctx.ellipse(X, Y - 4 * z, r, r * .55, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(230,248,255,${1 - age})`; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; ctx.fillRect(X + Math.cos(a) * r - 2 * z, Y - 4 * z + Math.sin(a) * r * .55 - 5 * z, 4 * z, 9 * z); } }
    else if (e.k === 'ghost') { ctx.save(); ctx.globalAlpha = .3 * (1 - age); drawKnight(X, Y, z, { dir: e.dir, color: me.color, a: me.eq.a ? me.eq.a.t : 0, w: 0, s: me.eq.s ? me.eq.s.t : 0, moving: false, swingAt: -1e9, noSword: true }, now); ctx.restore(); }
  }
}
function drawParticles(now, cam) {
  const s = cam.s, z = cam.zoom;
  for (const p of parts) {
    if (TP.on) TP.at(p.y, null, p.x);
    const age = (now - p.t0) / 1000, X = p.x * s - cam.cx, Y = p.y * s - cam.cy, fade = Math.min(1, age * 2, (p.life - age) * 2);
    if (X < -20 || Y < -20 || X > vw + 20 || Y > vh + 20) continue;
    ctx.globalAlpha = clamp(fade, 0, 1);
    if (p.k === 'leaf') { ctx.save(); ctx.translate(X + Math.sin(age * 3 + p.seed * 6) * 8 * z, Y); ctx.rotate(age * 3 + p.seed * 6); ctx.fillStyle = p.col; ctx.fillRect(-3 * z, -1.5 * z, 6 * z, 3 * z); ctx.restore(); }
    else if (p.k === 'butterfly') { const w = Math.abs(Math.sin(now / 60 + p.seed * 9)) * 4 * z; ctx.fillStyle = p.col; ctx.fillRect(X - w, Y - 2 * z, w, 3 * z); ctx.fillRect(X + z, Y - 2 * z, w, 3 * z); }
    else if (p.k === 'pollen' || p.k === 'mote') { ctx.fillStyle = p.k === 'mote' ? 'rgba(220,210,190,.6)' : '#fffbe0'; ctx.fillRect(X, Y, 2, 2); }
    else if (p.k === 'firefly') { ctx.globalAlpha *= .5 + .5 * Math.sin(now / 200 + p.seed * 20); circ(ctx, X, Y, 4 * z, 'rgba(220,255,120,.35)'); ctx.fillStyle = '#f2ff9a'; ctx.fillRect(X - 1, Y - 1, 2.5, 2.5); }
    else if (p.k === 'dust') { ctx.fillStyle = 'rgba(240,215,160,.5)'; ctx.fillRect(X, Y, 14 * z, 1.5); }
    else if (p.k === 'ember' || p.k === 'spark') { ctx.fillStyle = p.k === 'ember' ? '#ff9a3a' : '#ffd36a'; ctx.fillRect(X, Y, 2.5 * z, 2.5 * z); }
    else if (p.k === 'wisp') { circ(ctx, X, Y + Math.sin(now / 300 + p.seed * 9) * 4, 6 * z, 'rgba(120,200,255,.25)'); circ(ctx, X, Y + Math.sin(now / 300 + p.seed * 9) * 4, 2.5 * z, '#bfe8ff'); }
    else if (p.k === 'smoke') circ(ctx, X + Math.sin(age * 2 + p.seed * 6) * 4, Y, (3 + age * 4) * z, `rgba(200,200,205,${.35 * (1 - age / p.life)})`);
    else if (p.k === 'bubble') { ctx.strokeStyle = 'rgba(200,240,200,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y - age * 6, 2 + age * 2, 0, Math.PI * 2); ctx.stroke(); }
    else if (p.k === 'drip') { ctx.fillStyle = 'rgba(150,200,230,.8)'; ctx.fillRect(X, Y, 1.5 * z, 4 * z); }
    ctx.globalAlpha = 1;
  }
}
// Weiche Lichtkreise einmal vorrendern statt jedes Bild neue Verläufe zu bauen
const glowSprites = new Map();
function glowSprite(col, mid) {
  const k = col + '|' + (mid == null ? '' : mid); let c = glowSprites.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${col},1)`); if (mid != null) gr.addColorStop(.5, `rgba(${col},${mid})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowSprites.set(k, c); return c;
}
function drawLighting(now, cam, dk) {
  if (dk < .02) return;
  const q = .5, l = lctx, s = cam.s, LW = lightCv.width, LH = lightCv.height;
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, LW, LH);
  l.fillStyle = scene === 'dungeon' ? `rgba(6,4,10,${dk})` : `rgba(10,14,42,${dk})`; l.fillRect(0, 0, LW, LH);
  l.globalCompositeOperation = 'destination-out';
  const hole = (wx, wy, r, a) => {
    let X = (wx * s - cam.cx) * q, Y = (wy * s - cam.cy) * q, R = r * s * q;
    if (TP.on) { const P = TP.proj(wx, wy + .5); if (!P.ok) return; X = P.x * q; Y = (P.y - P.kt * .6) * q; R = r * P.kt * q * .62; }
    if (X < -R || Y < -R || X > LW + R || Y > LH + R) return;
    l.globalAlpha = a; l.drawImage(glowSprite('0,0,0', .6), X - R, Y - R, 2 * R, 2 * R); l.globalAlpha = 1;
  };
  hole(me.x, me.y - .5, scene === 'dungeon' ? 5 : 4.4, 1);
  if (scene === 'world') for (const p of peers.values()) if (!p.dg) hole(p.x, p.y - .5, 3.4, .9);
  for (const L of LIGHTS) { const fl = L.flick ? (.9 + .07 * Math.sin(now / 90 + L.x * 3) + .05 * Math.sin(now / 37 + L.y)) : 1; hole(L.x, L.y, L.r * fl, .95); }
  if (scene === 'world') for (const [hx, hy] of HOUSES) { hole(hx + .75, hy + .9, 1.4, .75); hole(hx + 2.3, hy + .9, 1.4, .75); }
  const x0 = Math.max(0, Math.floor(cam.cx / s)), y0 = Math.max(0, Math.floor(cam.cy / s)), x1 = Math.min(MW - 1, Math.ceil((cam.cx + vw) / s)), y1 = Math.min(MH - 1, Math.ceil((cam.cy + vh) / s));
  let n = 0; for (let y = y0; y <= y1 && n < 60; y++) for (let x = x0; x <= x1 && n < 60; x++) if (GR[idx(x, y)] === G.LAVA) { hole(x + .5, y + .5, 2, .85); n++; }
  for (const p of parts) if (p.glow) hole(p.x, p.y, p.glow, .8);
  for (const p of projs) hole(p.x, p.y, 2.6, 1);
  for (const d of drops) if (d.k === 'i' && d.it.r >= 1) hole(d.x, d.y, 1.4, .7);
  for (const m of viewMonsters()) if ((m.t === 6 && now - m.lunge < 300) || m.t === 9 || m.t === 10) hole(m.x, m.y - 1, m.t === 9 ? 3 : 1.8, .8);
  for (const e of effects) if (e.k === 'pillar' || e.k === 'boom' || e.k === 'frost') hole(e.x, e.y - 1, 3, .9);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(lightCv, 0, 0, vw, vh);
  ctx.globalCompositeOperation = 'lighter';
  for (const L of LIGHTS) {
    let X = L.x * s - cam.cx, Y = L.y * s - cam.cy, R = L.r * s * .55;
    if (TP.on) { const P = TP.proj(L.x, L.y + .5); if (!P.ok) continue; X = P.x; Y = P.y - P.kt * .6; R = L.r * P.kt * .4; }
    if (X < -R || Y < -R || X > vw + R || Y > vh + R) continue;
    ctx.globalAlpha = .2 * dk + .04; ctx.drawImage(glowSprite(L.col), X - R, Y - R, 2 * R, 2 * R); ctx.globalAlpha = 1;
  }
  if (!TP.on) for (const p of parts) if (p.glow) circ(ctx, p.x * s - cam.cx, p.y * s - cam.cy, 3 * cam.zoom, p.k === 'wisp' ? 'rgba(140,210,255,.5)' : 'rgba(255,200,120,.45)');
  ctx.restore();
}
function drawBubble(X, Y, text, z) {
  ctx.font = `${13 * z}px "Atkinson Hyperlegible", sans-serif`;
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > 170 && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  const shown = lines.slice(0, 4), bw = Math.min(190, Math.max(...shown.map(l => ctx.measureText(l).width)) + 14), bh = shown.length * 16 * z + 8, bx = X - bw / 2, by = Y - bh;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(bx + 2, by + 3, bw, bh, 7); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.strokeStyle = 'rgba(120,80,30,.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X - 5, by + bh); ctx.lineTo(X, by + bh + 6); ctx.lineTo(X + 5, by + bh); ctx.fill();
  ctx.fillStyle = '#1d2520'; ctx.textAlign = 'center'; shown.forEach((l, i) => ctx.fillText(l, X, by + 15 * z + i * 16 * z));
}
function paintMap(g, big) {
  g.imageSmoothingEnabled = false;
  if (scene === 'dungeon') {
    g.fillStyle = '#0b0807'; g.fillRect(0, 0, MW, MH);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (!explored[y * MW + x]) continue; const gg = GR[y * MW + x]; g.fillStyle = GWALL.has(gg) ? '#2a2420' : '#7a6a5a'; g.fillRect(x, y, 1, 1); if (OB[y * MW + x] === O.PORTAL) { g.fillStyle = '#c58af5'; g.fillRect(x - 1, y - 1, 3, 3); } }
    for (const c of dungeon.chests) if (explored[c.y * MW + c.x] && !c.opened) { g.fillStyle = '#ffd23a'; g.fillRect(c.x, c.y, 1, 1); }
    for (const m of viewMonsters()) if (explored[Math.floor(m.y) * MW + Math.floor(m.x)]) { g.fillStyle = BOSS(m.t) ? '#ffde59' : '#e5533f'; const r = BOSS(m.t) ? 3 : 1; g.fillRect(Math.round(m.x) - (r >> 1), Math.round(m.y) - (r >> 1), r, r); }
  } else {
    g.drawImage(mmBase, 0, 0);
    if (DI.dk > .05) { g.fillStyle = `rgba(10,14,42,${DI.dk * .5})`; g.fillRect(0, 0, W, H); }
    for (const c of chests) if (chestReady(c)) { g.fillStyle = '#ffd23a'; g.fillRect(c.x, c.y, 1, 1); }
    for (const c of CAMPS) { g.fillStyle = '#ff8a3a'; g.fillRect(c.x - 1, c.y - 1, 3, 3); }
    for (const s of SHRINES) { g.fillStyle = '#78e6ff'; g.fillRect(s.x - 1, s.y - 1, 2, 2); }
    for (const d of DUNGEONS) { g.fillStyle = '#c58af5'; g.fillRect(d.x - 1, d.y - 1, 3, 3); }
    for (const m of viewMonsters()) { g.fillStyle = BOSS(m.t) ? '#ffde59' : m.elite ? '#ffb02a' : '#e5533f'; const r = BOSS(m.t) ? 3 : 1; g.fillRect(Math.round(m.x) - (r >> 1), Math.round(m.y) - (r >> 1), r, r); }
    g.fillStyle = '#ffde59'; g.fillRect(LAIR.x - 1, LAIR.y - 1, 3, 3);
    for (const p of peers.values()) { if (p.dg) continue; g.fillStyle = '#fff'; g.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 4, 4); g.fillStyle = p.color; g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2); }
  }
  g.fillStyle = '#ffffff'; g.fillRect(Math.round(me.x) - 2, Math.round(me.y) - 2, 4, 4);
  g.fillStyle = me.color; g.fillRect(Math.round(me.x) - 1, Math.round(me.y) - 1, 2, 2);
}
let lastMini = 0;
function drawMini(now) { if (now - lastMini < 250) return; lastMini = now; paintMap(mctx); if (sheet === 'map') { const c = $('bigmap'); if (c) paintMap(c.getContext('2d'), true); } }

// ================= HUD =================
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function setWidth(id, v) { const k = id + 'w'; if (hudCache[k] !== v) { hudCache[k] = v; $(id).style.width = v; } }
const skillBtns = [...document.querySelectorAll('[data-skill]')];
function refreshSkillButtons() {
  skillBtns.forEach((b, i) => { const sp = SPELLS[i]; b.querySelector('img').src = icon(sp.id); b.querySelector('.cost').textContent = ST.lvl >= sp.lvl ? sp.mp : 'St. ' + sp.lvl; b.classList.toggle('locked', ST.lvl < sp.lvl); b.setAttribute('aria-label', `${sp.name}${ST.lvl < sp.lvl ? ', ab Stufe ' + sp.lvl : ''}`); });
}
function updateHud(now) {
  const li = lvlInfo(me.xp);
  setText('hudLv', String(ST.lvl)); setText('hudName', me.nick);
  setWidth('hpFill', (clamp(me.hp / ST.maxHp, 0, 1) * 100).toFixed(1) + '%'); setText('hpText', `${Math.ceil(Math.max(0, me.hp))} / ${ST.maxHp}`);
  setWidth('mpFill', (clamp(me.mp / ST.maxMp, 0, 1) * 100).toFixed(1) + '%'); setText('mpText', `${Math.floor(me.mp)} / ${ST.maxMp}`);
  setWidth('xpFill', (li.into / li.need * 100).toFixed(1) + '%');
  setText('hudGold', String(me.gold)); setText('potCnt', String(me.potions));
  setText('hudZone', zoneAt(me.x, me.y).title);
  setText('hudTime', DI.label + (raining() && curBiome !== BI.DESERT && curBiome !== BI.LAIR && curBiome !== BI.VULKAN && curBiome !== BI.DUNES ? ', Regen' : ''));
  const q = questDef(me.quest.i); if (hudCache.trk !== q.title + me.quest.n) { hudCache.trk = q.title + me.quest.n; const t = $('tracker'); t.innerHTML = ''; const b = document.createElement('b'); b.textContent = q.title; const tn = document.createElement('span'); tn.className = 'tn'; tn.textContent = `${me.quest.n}/${q.n}`; const tx = document.createElement('span'); tx.className = 'tx'; tx.textContent = q.text; t.append(b, tn, tx); if (hudCache.trkT !== q.title) { hudCache.trkT = q.title; t.classList.add('open'); clearTimeout(t.__o); t.__o = setTimeout(() => t.classList.remove('open'), 7000); } }
  let bf = '';
  if (buffOn()) bf += `<span class="buff">Segen ${Math.ceil((me.buffUntil - now) / 1000)} s</span>`;
  if (now < me.hotUntil) bf += `<span class="buff heal">Heilung ${Math.ceil((me.hotUntil - now) / 1000)} s</span>`;
  if (hudCache.buffs !== bf) { hudCache.buffs = bf; $('buffs').innerHTML = bf; }
  const it = me.dead ? null : nearestInteract(), bi = $('bInteract');
  if (it) { bi.hidden = false; setText('bInteract', it.label); } else bi.hidden = true;
  skillBtns.forEach((b, i) => {
    const sp = SPELLS[i], rem = Math.max(0, spellCd[i] - now), deg = rem > 0 ? Math.round(rem / sp.cd * 360) : 0;
    const k = 'cd' + i; if (hudCache[k] !== deg) { hudCache[k] = deg; b.style.setProperty('--cd', deg + 'deg'); }
    const nm = ST.lvl >= sp.lvl && me.mp < sp.mp; if (hudCache['nm' + i] !== nm) { hudCache['nm' + i] = nm; b.classList.toggle('nomana', nm); }
  });
  const dd = Math.max(0, dodgeCd - now), dg = Math.round(dd / 1200 * 360); if (hudCache.dodge !== dg) { hudCache.dodge = dg; $('bDodge').style.setProperty('--cd', dg + 'deg'); }
  const fr = ST.free > 0; if (hudCache.free !== fr) { hudCache.free = fr; $('menuDot').hidden = !fr; }
  const hs = me.horse ? (me.riding ? 2 : 1) : 0; if (hudCache.horse !== hs) { hudCache.horse = hs; $('bHorse').hidden = !me.horse; $('bHorse').classList.toggle('on', me.riding); $('bHorse').textContent = me.riding ? 'Ab' : 'Pferd'; }
  if (newLoot !== hudCache.loot) { hudCache.loot = newLoot; $('bagDot').hidden = !newLoot; }
}
let toastTimer = 0;
function toast(text) { const t = $('toast'); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3400); }
const feedEl = $('feed');
function feedLine(build) {
  const d = document.createElement('div'); build(d); feedEl.appendChild(d);
  while (feedEl.children.length > 3) feedEl.firstChild.remove();
  setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 900); }, 5500);
  chatLog.push(d.textContent); if (chatLog.length > 60) chatLog.shift(); if (sheet === 'chat') renderSheet();
}
const chatLog = [];
function addLog(nick, text) { feedLine(d => { const b = document.createElement('b'); b.textContent = nick + ': '; d.append(b, document.createTextNode(text)); }); }
function addSys(text) { feedLine(d => { d.className = 'sys'; d.textContent = text; }); }

// ================= Erfolge und Tagesbelohnung =================
const ACH = [
  { id: 'k10', name: 'Erste Schritte', desc: 'Besiege 10 Monster.', ok: () => me.kills >= 10, gold: 30 },
  { id: 'k100', name: 'Monsterjäger', desc: 'Besiege 100 Monster.', ok: () => me.kills >= 100, gold: 200 },
  { id: 'k500', name: 'Legende der Insel', desc: 'Besiege 500 Monster.', ok: () => me.kills >= 500, gold: 800 },
  { id: 'lv5', name: 'Knappe', desc: 'Erreiche Stufe 5.', ok: () => ST.lvl >= 5, gold: 50 },
  { id: 'lv10', name: 'Ritter', desc: 'Erreiche Stufe 10.', ok: () => ST.lvl >= 10, gold: 200 },
  { id: 'lv20', name: 'Paladin', desc: 'Erreiche Stufe 20.', ok: () => ST.lvl >= 20, gold: 600 },
  { id: 'z6', name: 'Entdecker', desc: 'Betritt alle 6 Gebiete der Insel.', ok: () => (me.zones & 63) === 63, gold: 150 },
  { id: 'ch10', name: 'Schatzsucher', desc: 'Öffne 10 Truhen.', ok: () => me.stats.chests >= 10, gold: 100 },
  { id: 'd1', name: 'Höhlenforscher', desc: 'Schließe einen Dungeon ab.', ok: () => me.dclear > 0, gold: 150 },
  { id: 'd3', name: 'Dungeonmeister', desc: 'Schließe alle drei Dungeons ab.', ok: () => (me.dclear & 7) === 7, gold: 600 },
  { id: 'drg', name: 'Drachentöter', desc: 'Hilf beim Sieg über den Aschedrachen.', ok: () => me.stats.dragon > 0, gold: 1000 },
  { id: 'leg', name: 'Glückspilz', desc: 'Finde einen legendären Gegenstand.', ok: () => me.stats.legend > 0, gold: 300 },
  { id: 'champ', name: 'Championjäger', desc: 'Besiege 10 Champions.', ok: () => me.stats.champs >= 10, gold: 250 },
  { id: 'horse', name: 'Reiter', desc: 'Kaufe ein Pferd bei Mira.', ok: () => me.horse, gold: 60 },
  { id: 'tal5', name: 'Gut ausgebildet', desc: 'Verteile 5 Talentpunkte.', ok: () => me.tal.k + me.tal.z + me.tal.w >= 5, gold: 120 },
  { id: 'pet', name: 'Bester Freund', desc: 'Nimm den Fuchs bei Mira auf.', ok: () => me.pet, gold: 50 },
];
function checkAch() {
  for (const a of ACH) if (!me.ach[a.id] && a.ok()) { me.ach[a.id] = 1; me.gold += a.gold; toast(`Erfolg: ${a.name}! +${a.gold} Gold`); addSys(`Erfolg freigeschaltet: ${a.name}.`); sfx.ach(); }
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function checkDaily() {
  const t = today(); if (me.daily && me.daily.d === t) return null;
  const y = new Date(Date.now() - 86400000), ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
  const streak = me.daily && me.daily.d === ys ? me.daily.s + 1 : 1;
  const gold = 25 * Math.min(streak, 7);
  me.daily = { d: t, s: streak }; me.gold += gold; me.potions = Math.min(99, me.potions + 1); dirty();
  return { streak, gold };
}

// ================= Fenster =================
let sheet = null, sheetTab = 'bag', sel = null, modal = null, modalNpc = null;
const TABS = [['bag', 'Tasche'], ['tal', 'Talente'], ['spells', 'Zauber'], ['quests', 'Aufträge'], ['ach', 'Erfolge'], ['rank', 'Rangliste'], ['chat', 'Chat'], ['map', 'Karte'], ['opts', 'Optionen']];
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function openSheet(tab) { sheet = tab; sheetTab = tab; if (tab === 'bag') newLoot = false; renderSheet(); }
function closeSheet() { sheet = null; $('sheet').hidden = true; }
function renderSheet() {
  const box = $('sheet'); if (!sheet) { box.hidden = true; return; }
  box.hidden = false; box.innerHTML = '';
  const p = el('div', 'panel'), head = el('div', 'panel-head'), tabs = el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
  for (const [k, name] of TABS) { const t = el('button', 'tab', name); t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', String(k === sheet)); t.addEventListener('click', () => openSheet(k)); tabs.append(t); }
  const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', closeSheet);
  head.append(tabs, x);
  const body = el('div', 'panel-body');
  ({ bag: renderBag, tal: renderTal, spells: renderSpells, quests: renderQuests, ach: renderAch, rank: renderRank, chat: renderChat, map: renderMap, opts: renderOpts })[sheet](body);
  p.append(head, body); box.append(p);
}
function statLines(it) { const st = itemStats(it), out = []; for (const [k, n, suf] of [['atk', 'Angriff', ''], ['def', 'Rüstung', ''], ['hp', 'Leben', ''], ['mp', 'Mana', ''], ['spell', 'Zauberschaden', ' %'], ['crit', 'Krit-Chance', ' %'], ['spd', 'Tempo', ' %']]) if (st[k]) out.push([n, st[k], k, suf]); return out; }
function slotBtn(it, selected, label) {
  const b = el('button', 'slot' + (it ? ' r' + it.r : '') + (selected ? ' sel' : ''));
  if (it) { const im = el('img'); im.src = icon(it.s, it.t); im.alt = ''; b.append(im); b.setAttribute('aria-label', `${itemName(it)}, ${RARITY[it.r]}`); }
  if (label) b.append(el('span', null, label));
  return b;
}
function renderBag(body) {
  const st = el('div', 'stats');
  for (const [k, v] of [['Angriff', atkNow()], ['Rüstung', ST.def], ['Leben', ST.maxHp], ['Mana', ST.maxMp], ['Gold', me.gold], ['Siege', me.kills]]) { const d = el('div', 'stat'); d.append(el('small', null, k), el('b', null, String(v))); st.append(d); }
  const cols = el('div', 'cols'), left = el('div'), right = el('div'); left.style.display = right.style.display = 'grid'; left.style.gap = right.style.gap = '8px';
  const eq = el('div', 'eq');
  for (const k of EQ_SLOTS) { const b = slotBtn(me.eq[k], sel && sel.where === 'eq' && sel.k === k, SLOT_NAMES[k]); b.classList.add('eq-' + k); if (!me.eq[k]) { const gi = el('img', 'ghost'); gi.src = icon(slotKind(k), 0); gi.alt = ''; b.prepend(gi); } b.addEventListener('click', () => { sel = { where: 'eq', k }; renderSheet(); }); eq.append(b); }
  const bag = el('div', 'bag');
  for (let i = 0; i < INV_MAX; i++) { const it = me.inv[i], b = slotBtn(it, sel && sel.where === 'inv' && sel.i === i); if (!it) b.disabled = true; b.addEventListener('click', () => { sel = { where: 'inv', i }; renderSheet(); }); bag.append(b); }
  left.append(el('h3', null, 'Ausrüstung'), eq, el('h3', null, `Tasche ${me.inv.length} / ${INV_MAX}`), bag);
  const det = el('div', 'detail');
  const it = sel ? (sel.where === 'eq' ? me.eq[sel.k] : me.inv[sel.i]) : null;
  if (!it) det.append(el('p', 'muted', 'Tippe ein Teil an, um es anzusehen und anzulegen. Verkaufen kannst du bei Händlerin Mira, veredeln bei Schmied Borin.'));
  else {
    det.append(el('div', 'nmx rt' + it.r, itemName(it)), el('div', 'rt' + it.r, `${RARITY[it.r]} · ${SLOT_NAMES[it.s]} · Stufe ${it.t + 1}`));
    const cur = sel.where === 'inv' ? me.eq[targetSlot(it)] : null, curSt = cur ? itemStats(cur) : {};
    for (const [name, v, key, suf] of statLines(it)) { const row = el('div', null, `${name} ${v}${suf || ''}`); if (sel.where === 'inv') { const diff = v - (curSt[key] || 0); if (diff) row.append(el('span', diff > 0 ? 'up' : 'down', `  (${diff > 0 ? '+' : ''}${diff})`)); } det.append(row); }
    if (sel.where === 'inv') {
      const row = el('div', 'row');
      const eqB = el('button', 'btn small gold', 'Anlegen'); eqB.addEventListener('click', () => equip(sel.i));
      const dropB = el('button', 'btn small', `Verschrotten · +${Math.ceil(itemValue(it) / 3)} Gold`); dropB.addEventListener('click', () => { me.gold += Math.ceil(itemValue(it) / 3); me.inv.splice(sel.i, 1); sel = null; sfx.coin(); renderSheet(); dirty(); });
      row.append(eqB, dropB); det.append(row);
      if (cur) { const lost = statLines(cur).filter(([, , k]) => !itemStats(it)[k]); if (lost.length) det.append(el('div', 'down', 'Fällt weg: ' + lost.map(l => `${l[0]} ${l[1]}${l[3] || ''}`).join(', '))); }
    } else {
      const row = el('div', 'row'), off = el('button', 'btn small', 'Ablegen');
      off.disabled = me.inv.length >= INV_MAX;
      off.addEventListener('click', () => { if (me.inv.length >= INV_MAX) return; me.inv.push(it); delete me.eq[sel.k]; sel = null; const r = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(r * ST.maxHp)); drawPortrait(); sendPresence(); renderSheet(); dirty(); });
      row.append(off); det.append(row);
    }
  }
  right.append(el('h3', null, 'Details'), det);
  const petCard = el('div', 'card'); petCard.append(el('h3', null, 'Begleiter'), el('p', 'muted', (me.mon && me.mon.started) ? 'Deine Kreaturen findest du oben im Reiter „Kreaturen“. Die vorderste im Team läuft mit dir und kämpft mit.' : me.pet ? 'Dein Fuchs begleitet dich, beißt Gegner in deiner Nähe und bringt dir Beute.' : 'Noch kein Begleiter. Händlerin Mira hat einen Fuchs, der ein Zuhause sucht.'));
  right.append(petCard);
  cols.append(left, right); body.append(st, cols);
}
function equip(i) {
  const it = me.inv[i]; if (!it) return;
  const k = targetSlot(it), prev = me.eq[k]; me.eq[k] = it; me.inv.splice(i, 1); if (prev) me.inv.push(prev);
  const ratio = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(ratio * ST.maxHp));
  sel = { where: 'eq', k }; renderSheet(); if (modal) renderModal(); sendPresence(); drawPortrait(); dirty(); sfx.coin();
}
const TALENTS = [
  ['k', 'Kraft', 'Jeder Punkt: +3 Angriff.'],
  ['z', 'Zähigkeit', 'Jeder Punkt: +15 Leben und +1 Rüstung.'],
  ['w', 'Weisheit', 'Jeder Punkt: +8 Mana und +10 % Zauberschaden.'],
];
function renderTal(body) {
  body.append(el('p', 'muted', `Mit jeder Stufe bekommst du einen Talentpunkt. Freie Punkte: ${ST.free}.`));
  for (const [k, name, desc] of TALENTS) {
    const c = el('div', 'card talent'), info = el('div'); info.append(el('h3', null, name), el('div', 'muted', desc));
    const right = el('div', 'row'), b = el('button', 'btn gold', '+1'); b.disabled = ST.free <= 0; b.setAttribute('aria-label', name + ' um einen Punkt erhöhen');
    b.addEventListener('click', () => { if (ST.free <= 0) return; me.tal[k]++; const r = me.hp / ST.maxHp; recalc(); me.hp = Math.round(r * ST.maxHp); sfx.coin(); dirty(); renderSheet(); });
    right.append(el('span', 'pts', String(me.tal[k])), b); c.append(info, right); body.append(c);
  }
  const used = me.tal.k + me.tal.z + me.tal.w, cost = 50 * ST.lvl;
  if (used) { const r = el('button', 'btn', `Talente zurücksetzen · ${cost} Gold`); r.disabled = me.gold < cost; r.addEventListener('click', () => { if (me.gold < cost) return; me.gold -= cost; me.tal = { k: 0, z: 0, w: 0 }; recalc(); dirty(); renderSheet(); }); body.append(r); }
}
function renderSpells(body) {
  body.append(el('p', 'muted', 'Zauber kosten Mana. Mana füllt sich mit der Zeit wieder auf, im Dorf und an Schreinen besonders schnell. Neue Zauber lernst du durch Stufenaufstiege.'));
  const g = el('div', 'grid2');
  SPELLS.forEach((sp, i) => {
    const c = el('div', 'card spell' + (ST.lvl < sp.lvl ? ' lockd' : '')), im = el('img'); im.src = icon(sp.id); im.alt = '';
    const info = el('div'); info.style.display = 'grid'; info.style.gap = '4px';
    info.append(el('h3', null, `${i + 1}. ${sp.name}`), el('div', 'muted', ST.lvl >= sp.lvl ? `${sp.mp} Mana · ${sp.cd / 1000} s Abklingzeit` : `Ab Stufe ${sp.lvl}`), el('div', null, sp.desc));
    c.append(im, info); g.append(c);
  });
  const d = el('div', 'card spell'), im = el('img'); im.src = icon('dodge'); im.alt = '';
  const info = el('div'); info.append(el('h3', null, 'Ausweichrolle'), el('div', 'muted', 'Kein Mana · 1,2 s Abklingzeit'), el('div', null, 'Ein schneller Sprung in Laufrichtung. Während der Rolle bist du unverwundbar.'));
  d.append(im, info); g.append(d); body.append(g);
}
function renderQuests(body) {
  const q = questDef(me.quest.i), c = el('div', 'card');
  const pr = el('div', 'prog'), fill = el('i'); fill.style.width = (me.quest.n / q.n * 100) + '%'; pr.append(fill);
  c.append(el('h3', null, q.title), el('p', null, q.text), pr, el('p', 'muted', `${me.quest.n} von ${q.n} · Belohnung: ${q.xp} EP und ${q.gold} Gold`));
  body.append(c);
  const dc = el('div', 'card'); dc.append(el('h3', null, 'Dungeons'));
  for (const d of DUNGEONS) dc.append(el('div', null, `${me.dclear & (1 << d.id) ? '✔' : '○'} ${d.name} · ab Stufe ${d.lvl} · Boss: ${MT[d.boss].name}`));
  dc.append(el('p', 'muted', 'Die Eingänge sind auf der Karte lila markiert. Dungeons spielst du allein; jeder Besuch ist neu ausgewürfelt.'));
  body.append(dc, el('p', 'muted', 'Tipps: Champions leuchten golden und geben dreifache Beute. Der Schleimkönig erscheint alle paar Minuten im Grünland. Nachts gibt es 20 % mehr Erfahrung.'));
}
function renderAch(body) {
  const n = ACH.filter(a => me.ach[a.id]).length;
  body.append(el('p', 'muted', `${n} von ${ACH.length} Erfolgen freigeschaltet. Jeder Erfolg bringt Gold.`));
  const g = el('div', 'grid2');
  for (const a of ACH) { const c = el('div', 'card' + (me.ach[a.id] ? ' done' : ' lockd')); c.append(el('h3', null, (me.ach[a.id] ? '★ ' : '') + a.name), el('div', null, a.desc), el('div', 'muted', `+${a.gold} Gold`)); g.append(c); }
  body.append(g);
}
let boardRows = [];
function renderRank(body) {
  const ol = el('ol', 'board');
  const rows = boardRows.length ? boardRows : [{ id: 'me', nick: me.nick, lvl: ST.lvl, kills: me.kills }];
  rows.forEach((r, i) => { const li = el('li'); if (r.id === uid || r.id === 'me') li.className = 'mine'; li.append(el('span', 'rank', String(i + 1)), el('span', 'name', String(r.nick || 'Ritter').slice(0, 16)), el('span', 'muted', `${Number(r.kills) || 0} Siege`), el('span', 'lv', 'St. ' + (Number(r.lvl) || 1))); ol.append(li); });
  body.append(ol);
  if (!boardRows.length) body.append(el('p', 'muted', db ? 'Noch keine Einträge. Besiege ein Monster, um auf die Liste zu kommen.' : 'Die gemeinsame Rangliste erscheint, sobald das Spiel verbunden ist.'));
}
function renderChat(body) {
  const c = el('div', 'card'); if (!chatLog.length) c.append(el('p', 'muted', 'Noch keine Nachrichten.'));
  for (const line of chatLog.slice(-40)) c.append(el('div', null, line));
  const b = el('button', 'btn gold', 'Nachricht schreiben'); b.addEventListener('click', () => { closeSheet(); openChat(); });
  body.append(b, c);
}
function renderMap(body) {
  const box = el('div', 'mapbox'), c = el('canvas'); c.id = 'bigmap'; c.width = scene === 'dungeon' ? MW : W; c.height = scene === 'dungeon' ? MH : H; box.append(c);
  paintMap(c.getContext('2d'), true);
  const lg = el('div', 'legend');
  for (const [col, t] of [['#ffffff', 'Du'], ['#e5533f', 'Monster'], ['#ffb02a', 'Champion'], ['#ffde59', 'Boss'], ['#ffd23a', 'Truhe'], ['#ff8a3a', 'Lager'], ['#78e6ff', 'Schrein'], ['#c58af5', 'Dungeon']]) { const s = el('span'); const i = el('i'); i.style.background = col; s.append(i, document.createTextNode(t)); lg.append(s); }
  body.append(el('h3', null, scene === 'dungeon' ? dungeon.def.name : 'Insel Glimmerholm'), box, lg);
}
function renderOpts(body) {
  const f = el('div', 'field'), lab = el('label', 'muted', 'Name deines Ritters'), inp = el('input'); inp.id = 'optNick'; inp.maxLength = 16; inp.value = me.nick; lab.htmlFor = 'optNick';
  inp.addEventListener('change', () => { const v = inp.value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16); if (v) { me.nick = v; sendPresence(); dirty(); } else inp.value = me.nick; });
  f.append(lab, inp);
  const sw = el('div', 'swatches'); renderSwatches(sw, () => renderSheet());
  const row = el('div', 'row');
  const snd = el('button', 'btn', muted ? 'Ton: aus' : 'Ton: an'); snd.addEventListener('click', () => { muted = !muted; local.set('mute', muted); renderSheet(); });
  const mus = el('button', 'btn', musicOff ? 'Musik: aus' : 'Musik: an'); mus.addEventListener('click', () => { musicOff = !musicOff; local.set('musicoff', musicOff); renderSheet(); });
  const fs = el('button', 'btn', 'Vollbild'); fs.addEventListener('click', () => { const p = document.fullscreenElement ? document.exitFullscreen() : gameEl.requestFullscreen && gameEl.requestFullscreen(); if (p && p.catch) p.catch(() => toast('Vollbild ist hier nicht verfügbar.')); });
  row.append(snd, mus, fs);
  body.append(el('h3', null, 'Dein Ritter'), f, sw, el('h3', null, 'Einstellungen'), row);
  if (scene === 'dungeon') { const b = el('button', 'btn gold', 'Dungeon verlassen'); b.addEventListener('click', leaveDungeon); body.append(b); }
  body.append(el('p', 'muted', 'Steuerung am PC: WASD laufen, Leertaste schlagen, 1–4 Zauber, Shift ausweichen, Q Trank, E benutzen, M Karte, I Tasche, Enter Chat.'));
}
function renderSwatches(box, after) {
  box.innerHTML = '';
  for (const c of COLORS) { const b = el('button', 'sw'); b.style.background = c; b.setAttribute('aria-label', 'Wappenfarbe ' + c); b.setAttribute('aria-pressed', String(c === me.color)); b.addEventListener('click', () => { me.color = c; sendPresence(); drawPortrait(); dirty(); after && after(); renderSwatches(box, after); }); box.append(b); }
}

// Händlerin und Schmied
function openModal(kind) { modal = kind; renderModal(); }
function closeModal() { modal = null; $('modal').hidden = true; }
const PET_PRICE = 250;
function smithCost(it, kind) { return kind === 'r' ? Math.round(itemValue(it) * 1.5 + 50 * (it.r + 1)) : 140 * (it.t + 1); }
function renderModal() {
  const box = $('modal'); if (!modal) { box.hidden = true; return; }
  box.hidden = false; box.innerHTML = '';
  const p = el('div', 'panel'), head = el('div', 'panel-head'), body = el('div', 'panel-body');
  const t = el('h3', null, modalNpc ? modalNpc.name : modal === 'shop' ? 'Händlerin Mira' : 'Schmied Borin'); t.style.flex = '1'; t.style.margin = '0 6px';
  const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', closeModal); head.append(t, x);
  if (modal === 'shop') {
    body.append(el('p', 'muted', `„Gutes Zeug für mutige Ritter.“ Du hast ${me.gold} Gold und ${me.potions} Tränke.`));
    const grid = el('div', 'shop-grid'), crate = 40 + ST.lvl * 15;
    const offers = [
      ['Heiltrank', 'Heilt die Hälfte deines Lebens.', 15, () => { me.potions++; }, () => me.potions >= 99],
      ['5 Heiltränke', 'Vorrat für lange Ausflüge.', 65, () => { me.potions = Math.min(99, me.potions + 5); }, () => me.potions >= 99],
      ['Waffenkiste', 'Ein zufälliges Ausrüstungsteil passend zu deiner Stufe.', crate, () => { me.inv.push(rollItem(clamp(Math.floor(ST.lvl / 4), 0, 6), .04)); newLoot = true; }, () => me.inv.length >= INV_MAX],
    ];
    if (!me.horse) offers.push(['Pferd', 'Reite fast doppelt so schnell über die Insel. Taste R oder Knopf „Pferd“.', 400, () => { me.horse = true; me.riding = scene === 'world'; sfx.neigh(); sendPresence(); toast('Dein Pferd ist gesattelt!'); }, () => me.horse]);
    if (!me.pet) offers.push(['Fuchswelpe', 'Ein treuer Begleiter: beißt Gegner und sammelt Beute für dich ein.', PET_PRICE, () => { me.pet = true; pet.x = me.x - 1; pet.y = me.y; sendPresence(); toast('Der Fuchs folgt dir jetzt!'); }, () => me.pet]);
    for (const [name, desc, price, fn, blocked] of offers) {
      const b = el('button', 'shop-item'); b.append(el('b', null, name), el('small', 'muted', desc), el('span', null, price + ' Gold'));
      b.disabled = me.gold < price || blocked();
      b.addEventListener('click', () => { if (me.gold < price || blocked()) return; me.gold -= price; fn(); sfx.coin(); renderModal(); dirty(); });
      grid.append(b);
    }
    body.append(grid, el('h3', null, 'Verkaufen'));
    if (!me.inv.length) body.append(el('p', 'muted', 'Deine Tasche ist leer.'));
    me.inv.forEach((it, i) => {
      const row = el('div', 'sell-row'), im = el('img'); im.src = icon(it.s, it.t); im.alt = '';
      const b = el('button', 'btn small', `${itemValue(it)} Gold`); b.addEventListener('click', () => { me.gold += itemValue(it); me.inv.splice(i, 1); sel = null; sfx.coin(); renderModal(); dirty(); });
      row.append(im, el('span', 'rt' + it.r, `${itemName(it)} · ${RARITY[it.r]}`), b); body.append(row);
    });
    if (me.inv.some(it => it.r === 0)) {
      const all = el('button', 'btn', 'Alles Gewöhnliche verkaufen');
      all.addEventListener('click', () => { let g = 0; me.inv = me.inv.filter(it => { if (it.r === 0) { g += itemValue(it); return false; } return true; }); me.gold += g; sel = null; sfx.coin(); renderModal(); dirty(); });
      body.append(all);
    }
  } else {
    body.append(el('p', 'muted', `„Bring mir Gold, und ich mache aus deinem Zeug etwas Besonderes.“ Du hast ${me.gold} Gold.`));
    for (const k of EQ_SLOTS) {
      const it = me.eq[k]; if (!it) continue;
      const row = el('div', 'card spell'), im = el('img'); im.src = icon(it.s, it.t); im.alt = '';
      const info = el('div'); info.style.display = 'grid'; info.style.gap = '6px';
      info.append(el('div', 'rt' + it.r, `${itemName(it)} · ${RARITY[it.r]}`), el('div', 'muted', statLines(it).map(l => `${l[0]} ${l[1]}${l[3] || ''}`).join(' · ')));
      const btns = el('div', 'row');
      if (it.r < 4) { const c = smithCost(it, 'r'), b = el('button', 'btn small gold', `Veredeln zu ${RARITY[it.r + 1]} · ${c} Gold`); b.disabled = me.gold < c; b.addEventListener('click', () => { if (me.gold < c) return; me.gold -= c; it.r++; it.q = Math.max(it.q, Math.round(Math.random() * 100) / 100); afterSmith(); }); btns.append(b); }
      const maxT = clamp(Math.floor(ST.lvl / 3), 0, 6);
      if (it.t < 6) { const c = smithCost(it, 't'), b = el('button', 'btn small', `Neu schmieden: ${it.u ? itemName(it) : NAMES[it.s][it.t + 1]} · ${c} Gold`); b.disabled = me.gold < c || it.t >= maxT; b.addEventListener('click', () => { if (me.gold < c || it.t >= maxT) return; me.gold -= c; it.t++; afterSmith(); }); btns.append(b); if (it.t >= maxT) info.append(el('div', 'muted', `Neu schmieden geht ab Stufe ${(it.t + 1) * 3}.`)); }
      info.append(btns); row.append(im, info); body.append(row);
    }
  }
  p.append(head, body); box.append(p);
}
function afterSmith() {
  const ratio = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(ratio * ST.maxHp));
  sfx.clang(); setTimeout(sfx.clang, 140); sfx.chest(); effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '255,170,80' });
  renderModal(); sendPresence(); drawPortrait(); dirty();
}

// ================= Eingaben =================
const KEYMAP = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
const chatInput = $('chatInput');
const uiOpen = () => !$('title').hidden || sheet || modal;
function openChat() { $('chatbar').hidden = false; chatInput.focus(); }
function closeChat() { $('chatbar').hidden = true; chatInput.blur(); }
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') { e.target.blur(); closeChat(); } return; }
  if (e.key === 'Escape') { if (modal) closeModal(); else if (sheet) closeSheet(); return; }
  if (!$('title').hidden) { if (e.key === 'Enter') startGame(); return; }
  if (e.key === 'Enter') { e.preventDefault(); openChat(); return; }
  if (e.key === 'm' || e.key === 'M') { sheet === 'map' ? closeSheet() : openSheet('map'); return; }
  if (e.key === 'i' || e.key === 'I' || e.key === 'b' || e.key === 'B') { sheet === 'bag' ? closeSheet() : openSheet('bag'); return; }
  if (uiOpen()) return;
  if (e.key === ' ') { e.preventDefault(); attack(performance.now()); return; }
  if (e.key >= '1' && e.key <= '4') { cast(+e.key - 1); return; }
  if (e.key === 'Shift') { dodge(); return; }
  if (e.key === 'q' || e.key === 'Q') { drink(); return; }
  if (e.key === 'e' || e.key === 'E') { doInteract(nearestInteract()); return; }
  if (e.key === 'r' || e.key === 'R') { toggleRide(); return; }
  const k = KEYMAP[e.key]; if (k) { keys.add(k); e.preventDefault(); }
});
window.addEventListener('keyup', e => { const k = KEYMAP[e.key]; if (k) keys.delete(k); });
window.addEventListener('blur', () => { keys.clear(); attackHeld = false; joy = null; $('joy').hidden = true; });
function tapWorld(e) {
  if (me.dead) return;
  const r = cv.getBoundingClientRect(), cam = camera();
  if (TP.on) return TP.tap(e.clientX - r.left, e.clientY - r.top);
  const wx = (e.clientX - r.left + cam.cx) / cam.s, wy = (e.clientY - r.top + cam.cy) / cam.s;
  let best = null, bd = 9;
  for (const m of viewMonsters()) { const lim = BOSS(m.t) ? 2.6 : 1, d = Math.hypot(m.x - wx, m.y - (BOSS(m.t) ? 1.2 : .5) - wy); if (d < lim && d < bd) { bd = d; best = m; } }
  if (best) { target = best.sp; path = []; pendingInteract = null; return; }
  for (const it of interactables()) if (Math.hypot(it.x - wx, it.y - .4 - wy) < .9) { target = null; pendingInteract = it; path = findPath(Math.floor(it.x), Math.floor(it.y)); if (Math.hypot(it.x - me.x, it.y - me.y) < 1.5) { doInteract(it); pendingInteract = null; } return; }
  target = null; pendingInteract = null; path = findPath(Math.floor(wx), Math.floor(wy));
}
cv.addEventListener('pointerdown', e => {
  if (uiOpen()) return;
  const r = cv.getBoundingClientRect();
  if (e.pointerType !== 'mouse' && (window.__lefty ? r.right - e.clientX : e.clientX - r.left) < r.width * .5 && !joy) {
    joy = { id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top, dx: 0, dy: 0 };
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    const j = $('joy'); j.style.left = joy.ox + 'px'; j.style.top = joy.oy + 'px'; j.hidden = false; $('knob').style.transform = '';
    target = null; path = []; return;
  }
  if (TP.on && TP.dragStart(e)) return;
  tapWorld(e);
});
cv.addEventListener('pointermove', e => {
  if (TP.dragMove(e)) return;
  if (!joy || e.pointerId !== joy.id) return;
  const r = cv.getBoundingClientRect(); let dx = e.clientX - r.left - joy.ox, dy = e.clientY - r.top - joy.oy; const d = Math.hypot(dx, dy), max = 52;
  if (d > max) { dx *= max / d; dy *= max / d; }
  joy.dx = dx / max; joy.dy = dy / max; $('knob').style.transform = `translate(${dx}px, ${dy}px)`;
});
function endJoy(e) { if (TP.dragEnd(e)) return; if (joy && e.pointerId === joy.id) { joy = null; $('joy').hidden = true; } }
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
const atkBtn = $('bAttack');
atkBtn.addEventListener('pointerdown', e => { e.preventDefault(); attackHeld = true; attack(performance.now()); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) atkBtn.addEventListener(ev, () => { attackHeld = false; });
skillBtns.forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); cast(i); }));
$('bDodge').addEventListener('pointerdown', e => { e.preventDefault(); dodge(); });
$('bPotion').addEventListener('pointerdown', e => { e.preventDefault(); drink(); });
$('bInteract').addEventListener('click', () => doInteract(nearestInteract()));
$('bBag').addEventListener('click', () => openSheet('bag'));
$('bHorse').addEventListener('click', toggleRide);
$('bMenu').addEventListener('click', () => openSheet(ST.free > 0 ? 'tal' : sheetTab === 'bag' ? 'quests' : sheetTab));
$('bChat').addEventListener('click', () => $('chatbar').hidden ? openChat() : closeChat());
mini.addEventListener('click', () => openSheet('map'));
$('tracker').addEventListener('click', () => openSheet('quests'));
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) closeSheet(); });
$('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });
let lastChat = 0;
$('chatbar').addEventListener('submit', e => {
  e.preventDefault();
  const text = chatInput.value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 120);
  if (!text) { closeChat(); return; }
  if (Date.now() - lastChat < 700) return;
  lastChat = Date.now(); chatInput.value = '';
  bubbles.set('me', { text, until: performance.now() + 6000 }); addLog(me.nick, text);
  if (room && scene === 'world') room.emit('chat', { t: text, n: me.nick }).catch(err => { if (err && err.code === 'not_permitted') addSys('Du kannst hier nur zuschauen, nicht schreiben.'); });
  else if (scene === 'dungeon') addSys('Im Dungeon hört dich niemand.');
  closeChat();
});
document.querySelectorAll('[data-emote]').forEach(b => b.addEventListener('click', () => { const e = b.dataset.emote; emotes.set('me', { e, until: performance.now() + 2500 }); send('emote', { e }); closeChat(); }));

// ================= Speichern =================
let saveTimer = 0, lastSaved = '', lastHall = '';
function saveData() { return { v: 4, nick: me.nick, color: me.color, xp: me.xp, gold: me.gold, potions: me.potions, kills: me.kills, inv: me.inv, eq: me.eq, quest: me.quest, chests: me.chests, zones: me.zones, camp: me.camp, pet: me.pet, horse: me.horse, tal: me.tal, ach: me.ach, daily: me.daily, stats: me.stats, dclear: me.dclear, towns: me.towns, guild: me.guild, ah: me.ah, wb: me.wb, cls: me.cls, sk: me.sk, mat: me.mat, abyss: me.abyss, story: me.story, sn: me.sn, dq: me.dq, petType: me.petType, pets: me.pets, crafted: me.crafted, mpots: me.mpots, pvp: me.pvp, pvpL: me.pvpL, home: me.home, furn: me.furn, rod: me.rod, fish: me.fish, fishN: me.fishN, food: me.food, mount: me.mount, mounts: me.mounts, snow: me.snow, candy: me.candy, wbk: me.wbk, side: me.side, uq: me.uq }; }
function dirty() { checkAch(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 2500); if (sheet && sheet !== 'map' && sheet !== 'opts') renderSheet(); }
async function save() {
  const data = saveData(), k = JSON.stringify(data);
  if (k === lastSaved) return; lastSaved = k;
  local.set('save', data);
  if (!db || !uid) return;
  try {
    await db.doc(`data/users/${uid}/save2`).set(data);
    const hall = { nick: me.nick, lvl: ST.lvl, score: me.xp, kills: me.kills }, hk = JSON.stringify(hall);
    if (me.xp > 0 && hk !== lastHall) { lastHall = hk; await db.doc(`hall/${uid}`).set(hall); }
  } catch (e) { lastSaved = ''; }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { save(); if (room) room.presence({ away: 1 }).catch(() => {}); }
  else { if (room && scene === 'world') room.presence({ away: null }).catch(() => {}); elect(); }
});
function renderAll() { drawPortrait(); refreshSkillButtons(); if (sheet) renderSheet(); }

// ================= Verbindung =================
function renderOnline() {
  const n = [...peers.values()].filter(p => !p.dg).length;
  $('online').textContent = !room ? 'Allein' : scene === 'dungeon' ? 'Im Dungeon' : n === 0 ? 'Nur du online' : `${n + 1} Ritter online`;
}
async function connect() {
  const c = window.claude;
  if (!c || !c.use) { elect(); return; }
  const [r, d, u] = await Promise.all([c.use('room'), c.use('db'), c.use('user')]);
  if (u) { try { uid = await u.id(); } catch (e) {} }
  if (d && uid) {
    db = d;
    try {
      const snap = await db.doc(`data/users/${uid}/save2`).get();
      const s = snap.exists ? snap.data() : null;
      if (s && Number(s.xp) > me.xp) { applySave(s); recalc(); me.hp = ST.maxHp; me.mp = ST.maxMp; renderAll(); $('tNick').value = me.nick; renderSwatches($('tSwatches')); }
    } catch (e) {}
    db.collection('hall').orderBy('score', 'desc').limit(10).onSnapshot(snap => { boardRows = snap.docs.map(x => ({ id: x.id, ...x.data() })).filter(x => Number.isFinite(Number(x.score))); if (sheet === 'rank') renderSheet(); }, () => {});
    dirty();
  }
  if (!r) { elect(); renderOnline(); return; }
  room = r;
  room.onConnection(on => $('connDot').classList.toggle('on', on), () => { $('connDot').classList.remove('on'); room = null; peers.clear(); hostPeer = null; elect(); renderOnline(); });
  room.onPeers(ch => {
    for (const p of ch.joined) if (p.sameTab) myPeer = p.peer;
    for (const p of ch.left) { const old = peers.get(p.peer); if (old && !old.dg) addSys(`${old.nick} hat die Insel verlassen.`); peers.delete(p.peer); bubbles.delete(p.peer); emotes.delete(p.peer); }
    const now = performance.now();
    elect();
    for (const p of [...ch.joined, ...ch.updated]) {
      if (p.sameTab || p.kind !== 'viewer') continue;
      const pr = p.presence || {};
      if (p.peer === hostPeer && !isHost && pr.m) readHostMonsters(pr.m);
      const x = Number(pr.x), y = Number(pr.y);
      if (pr.v !== 2 || !Number.isFinite(x) || !Number.isFinite(y)) continue;
      const st = {
        tx: x, ty: y, dir: [0, 1, 2, 3].includes(pr.d) ? pr.d : 0,
        nick: typeof pr.n === 'string' && pr.n.trim() ? pr.n.slice(0, 16) : 'Ritter',
        color: typeof pr.c === 'string' && /^#[0-9a-fA-F]{6}$/.test(pr.c) ? pr.c : '#cccccc',
        lvl: clamp(Math.floor(Number(pr.l) || 1), 1, 99), hpPct: clamp(Number(pr.hp) || 0, 0, 100),
        a: clamp(pr.a | 0, 0, 4), w: clamp(pr.w | 0, 0, 4), s: clamp(pr.s | 0, 0, 4), dead: pr.dd === 1, pet: pr.pt === 1, dg: pr.dg ? 1 : 0, rd: pr.rd === 1,
      };
      const ex = peers.get(p.peer);
      if (ex) { if (pr.sw !== ex.sw) { ex.sw = pr.sw; ex.swingAt = now; } if (pr.wa !== ex.wa) { ex.wa = pr.wa; ex.whirlAt = ex.wa == null ? -1e9 : now; } Object.assign(ex, st); }
      else { peers.set(p.peer, { ...st, x, y, px: x - 1, py: y, sw: pr.sw, wa: pr.wa, swingAt: -1e9, whirlAt: -1e9, moving: false, seed: Math.random() * 9 }); if (!st.dg) addSys(`${st.nick} ist auf der Insel.`); }
    }
    renderOnline();
  }, () => { peers.clear(); room = null; hostPeer = null; elect(); renderOnline(); });
  room.on('chat', m => {
    if (m.sameTab || scene !== 'world') return;
    const t = m.data && typeof m.data.t === 'string' ? m.data.t.slice(0, 120) : ''; if (!t) return;
    const nick = peers.get(m.peer) ? peers.get(m.peer).nick : (typeof m.data.n === 'string' ? m.data.n.slice(0, 16) : 'Ritter');
    bubbles.set(m.peer, { text: t, until: performance.now() + 6000 }); addLog(nick, t);
  });
  room.on('emote', m => { if (m.sameTab) return; const e = m.data && ['♥', '!', '?', '♪'].includes(m.data.e) ? m.data.e : null; if (e) emotes.set(m.peer, { e, until: performance.now() + 2500 }); });
  room.on('hit', m => { if (!isHost || m.sameTab || !m.data) return; hostHit(m.data.m | 0, clamp(Number(m.data.d) || 0, 0, 3000), m.peer, !!m.data.f); });
  room.on('kill', m => {
    if (m.sameTab || m.peer !== hostPeer || !m.data || scene !== 'world') return;
    const d = m.data, t = d.t | 0; if (t < 0 || t >= MT.length) return;
    handleKill({ m: d.m | 0, by: String(d.by || ''), h: Array.isArray(d.h) ? d.h.slice(0, 8).map(String) : [], t, e: d.e ? 1 : 0, x: Number(d.x) || 0, y: Number(d.y) || 0 });
  });
  room.on('mhit', m => {
    if (m.sameTab || m.peer !== hostPeer || !m.data || scene !== 'world') return;
    if (m.data.to === myPeer) takeDamage(clamp(Number(m.data.d) || 0, 0, 500), m.data.t | 0);
    else { const p = peers.get(m.data.to); if (p) effects.push({ k: 'slash', x: p.x, y: p.y, t: performance.now() }); }
  });
  room.on('fx', m => {
    if (m.sameTab || !m.data || scene !== 'world') return;
    const d = m.data, x = Number(d.x), y = Number(d.y), now = performance.now(); if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (d.k === 'fire') { const vx = clamp(Number(d.vx) || 0, -10, 10), vy = clamp(Number(d.vy) || 0, -10, 10); projs.push({ x, y, vx, vy, born: now, mine: false }); }
    else if (d.k === 'whirl' || d.k === 'frost') effects.push({ k: d.k, x, y, t: now });
    else if (d.k === 'heal') effects.push({ k: 'pillar', x, y, t: now, col: '123,211,91' });
    else if (d.k === 'tele' && m.peer === hostPeer) addTele(x, y, clamp(Number(d.r) || 2, .5, 3), clamp(Number(d.ms) || 1200, 300, 3000), 0, 0, false);
  });
  room.on('event', m => { if (m.sameTab || m.peer !== hostPeer || !m.data) return; if (m.data.k === 'king' && scene === 'world') announceKing(); });
  sendPresence(); elect(); renderOnline();
}

// ================= Titelbild und Start =================
let started = false;
function startGame() {
  if (started) return; started = true;
  const v = $('tNick').value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16); if (v) me.nick = v;
  $('title').hidden = true; unlockAudio(); drawPortrait(); sendPresence(); dirty();
  addSys('Willkommen auf Glimmerholm! Auf dem Dorfplatz warten Hauptmann Brann, Händlerin Mira und Schmied Borin.');
  const dr = checkDaily(); if (dr) setTimeout(() => toast(`Tagesbelohnung: ${dr.gold} Gold und ein Heiltrank (Tag ${dr.streak} in Folge)`), 600);
}
$('tStart').addEventListener('click', startGame);
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  step(dt, now); draw(now); drawMini(now); updateHud(now);
  requestAnimationFrame(loop);
}
function start(data) {
  if (data && Number.isFinite(data.x) && canStand(data.x, data.y)) { me.x = data.x; me.y = data.y; me.dir = data.dir || 0; }
  pet.x = me.x - 1; pet.y = me.y;
  $('tNick').value = me.nick; renderSwatches($('tSwatches'));
  $('tStart').textContent = me.xp > 0 ? `Weiterspielen · Stufe ${ST.lvl}` : 'Abenteuer starten';
  const t = today();
  if (!me.daily || me.daily.d !== t) { const dly = $('daily'); dly.hidden = false; dly.textContent = 'Heute wartet eine Tagesbelohnung auf dich: Gold und ein Heiltrank. Jeden Tag in Folge gibt es mehr.'; }
  $('bagIcon').src = icon('bag'); $('potIcon').src = icon('p'); $('dodgeIcon').src = icon('dodge'); $('atkIcon').src = icon('sword');
  renderAll(); elect();
  requestAnimationFrame(loop);
  connect().catch(() => { elect(); renderOnline(); });
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ x: scene === 'world' ? me.x : worldReturn.x, y: scene === 'world' ? me.y : worldReturn.y, dir: me.dir }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
