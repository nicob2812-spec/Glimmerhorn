'use strict';
// ================= Mehr für das ganze Spiel: Ereignisse, Kopfgeld, Schatzgoblin, Mythische Dungeons, Sets, Titel =================
function defaultX() { return { bounty: null, myth: {}, title: '', titles: {}, gobK: 0, evN: 0, mythN: 0, bountyN: 0 }; }
me.xtra = defaultX();
const _saveDataX = saveData;
saveData = function () { const d = _saveDataX.apply(this, arguments); d.xtra = me.xtra; return d; };
function applyX(x) {
  me.xtra = defaultX(); if (!x || typeof x !== 'object') return;
  const X2 = me.xtra, num = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  for (const k of ['gobK', 'evN', 'mythN', 'bountyN']) X2[k] = num(x[k]);
  if (typeof x.title === 'string') X2.title = x.title.slice(0, 20);
  if (x.myth && typeof x.myth === 'object') for (const k in x.myth) if (/^\d{1,2}$/.test(k)) X2.myth[k] = Math.min(99, num(x.myth[k]));
  if (x.titles && typeof x.titles === 'object') for (const k in x.titles) if (/^[a-z0-9]{1,16}$/.test(k)) X2.titles[k] = 1;
  if (x.bounty && typeof x.bounty.d === 'string' && Array.isArray(x.bounty.list)) X2.bounty = { d: x.bounty.d.slice(0, 12), list: x.bounty.list.filter(b => b && typeof b.k === 'string').slice(0, 4).map(b => ({ k: b.k, t: b.t, n: num(b.n) || 1, c: num(b.c), text: String(b.text || '').slice(0, 80), g: num(b.g), done: !!b.done, got: !!b.got })) };
}
const _applySaveX = applySave;
applySave = function (s) { const r = _applySaveX.apply(this, arguments); applyX(s && s.xtra); return r; };
try { const sv = local.get('save'); if (sv) applyX(sv.xtra); } catch (e) {}

// ---------- NPCs ----------
addNpc({ id: 'board', name: 'Kopfgeldbrett', x: CX - 4.5, y: CY + 1.6, kind: 'bounty', look: {}, lines: ['Neue Aufträge jeden Tag!'] });
const _drawNpcX = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'bounty') {
    ctx.fillStyle = '#4a3020'; ctx.fillRect(X - 2 * z, Y - 26 * z, 4 * z, 26 * z); ctx.fillRect(X - 15 * z, Y - 34 * z, 4 * z, 34 * z); ctx.fillRect(X + 11 * z, Y - 34 * z, 4 * z, 34 * z);
    ctx.fillStyle = '#7a5232'; ctx.fillRect(X - 17 * z, Y - 44 * z, 34 * z, 22 * z); ctx.fillStyle = '#5a3a22'; ctx.fillRect(X - 17 * z, Y - 44 * z, 34 * z, 2 * z);
    const pap = ['#f4e8c8', '#eadcb4', '#f8f0dc']; for (let i = 0; i < 3; i++) { ctx.fillStyle = pap[i]; ctx.fillRect(X - 14 * z + i * 10 * z, Y - 41 * z + (i % 2) * 2 * z, 8 * z, 11 * z); ctx.fillStyle = '#8a2a1a'; ctx.fillRect(X - 11 * z + i * 10 * z, Y - 40 * z + (i % 2) * 2 * z, 2 * z, 2 * z); ctx.fillStyle = '#6a5a4a'; ctx.fillRect(X - 13 * z + i * 10 * z, Y - 36 * z + (i % 2) * 2 * z, 6 * z, z); ctx.fillRect(X - 13 * z + i * 10 * z, Y - 34 * z + (i % 2) * 2 * z, 5 * z, z); }
    bountyEnsure(); if (me.xtra.bounty.list.some(b => b.done && !b.got)) { const bb = Math.sin(now / 200) * 3 * z; ctx.font = `700 ${22 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4; ctx.strokeText('?', X, Y - 52 * z + bb); ctx.fillStyle = '#ffd23a'; ctx.fillText('?', X, Y - 52 * z + bb); }
    return;
  }
  if (n.kind === 'wander') { drawPeasant(X, Y, z, n.look, now); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(X + 8 * z, Y - 22 * z, 12 * z, 16 * z); ctx.fillStyle = '#ffd23a'; ctx.fillRect(X + 12 * z, Y - 18 * z, 4 * z, 4 * z); return; }
  return _drawNpcX.apply(this, arguments);
};
const _interactablesX = interactables;
interactables = function () {
  const out = _interactablesX.apply(this, arguments);
  for (const it of out) { if (it.kind === 'bounty') it.label = 'Kopfgeldbrett'; else if (it.kind === 'wander') it.label = 'Wanderhändler'; }
  if (scene === 'world') {
    for (const m of METEORS) if (m.landed && !m.taken) out.push({ kind: 'meteor', ref: m, x: m.x, y: m.y, label: 'Sternkristall aufheben' });
    for (const d of DUNGEONS) if (me.dclear & (1 << d.id)) { const lv = (me.xtra.myth[d.id] || 0) + 1; out.push({ kind: 'myth', ref: d, x: d.x + .5, y: d.y + 2.4, label: `Mythisch +${lv} betreten` }); }
  }
  return out;
};
const _doInteractX = doInteract;
doInteract = function (it) {
  if (it && !me.dead) {
    if (it.kind === 'bounty') { modalNpc = it.ref; return openModal('bounty'); }
    if (it.kind === 'wander') { modalNpc = it.ref; return openModal('wander'); }
    if (it.kind === 'meteor') return takeMeteor(it.ref);
    if (it.kind === 'myth') return enterMythic(it.ref);
  }
  return _doInteractX.apply(this, arguments);
};

// ---------- Kopfgeldbrett ----------
function bountyMake() {
  const tier = clamp(Math.floor(ST.lvl / 4), 0, 4), opts = [0, 1, 2, 3, 4, 5].filter(t => MT[t] && MT[t].tier <= tier + 1), t = pick(opts), els = Object.keys(ELEM);
  const g = 120 + ST.lvl * 25, list = [
    { k: 'kill', t, n: 15 + tier * 3, c: 0, text: `Besiege ${15 + tier * 3} ${MT[t].pl}`, g },
    { k: 'elite', n: 3, c: 0, text: 'Besiege 3 Champion-Monster (Elite)', g: Math.round(g * 1.4) },
  ];
  if (me.mon && me.mon.started) { const e = pick(els); list.push(pick([{ k: 'mel', t: e, n: 4, c: 0, text: `Besiege 4 wilde ${ELEM[e].name}-Kreaturen`, g }, { k: 'mcatch', t: e, n: 1, c: 0, text: `Fange eine ${ELEM[e].name}-Kreatur`, g: Math.round(g * 1.2) }, { k: 'alpha', n: 1, c: 0, text: 'Besiege oder fange eine Alpha-Kreatur', g: g * 3 }])); }
  list.push(pick([{ k: 'gob', n: 1, c: 0, text: 'Erwische einen Schatzgoblin', g: g * 2 }, { k: 'dungeon', n: 1, c: 0, text: 'Schließe einen Dungeon ab (auch mythisch)', g: g * 2 }, { k: 'event', n: 1, c: 0, text: 'Nimm an einem Weltereignis teil', g: g * 2 }]));
  return { d: today(), list };
}
function bountyEnsure() { if (!me.xtra.bounty || me.xtra.bounty.d !== today()) me.xtra.bounty = bountyMake(); }
function bountyProg(k, t, n = 1) {
  bountyEnsure();
  for (const b of me.xtra.bounty.list) { if (b.done || b.k !== k || (b.t != null && t != null && b.t !== t)) continue; b.c = Math.min(b.n, b.c + n); if (b.c >= b.n) { b.done = true; toast(`Kopfgeld erfüllt: ${b.text}! Hol dir die Belohnung am Kopfgeldbrett.`); sfx.ach(); } }
}
window.bountyProg = bountyProg;
const _handleKillX = handleKill;
handleKill = function (msg) {
  const r = _handleKillX.apply(this, arguments);
  if (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer))) { bountyProg('kill', msg.t); if (msg.e) bountyProg('elite'); }
  return r;
};
const _wildDownX = wildDown;
wildDown = function (w, by) { const al = w.alpha, el2 = SP[w.sid].el, own = w.owner; const r = _wildDownX.apply(this, arguments); if (!own) bountyProg('mel', el2); if (al) bountyProg('alpha'); return r; };
const _caughtWildX = caughtWild;
caughtWild = function (w) { const al = w.alpha, el2 = SP[w.sid].el; const r = _caughtWildX.apply(this, arguments); bountyProg('mcatch', el2); if (al) bountyProg('alpha'); return r; };
const _dungeonClearedX = dungeonCleared;
dungeonCleared = function () { const was = dungeon && dungeon.cleared; const r = _dungeonClearedX.apply(this, arguments); if (dungeon && dungeon.cleared && !was) { bountyProg('dungeon'); mythCleared(); } return r; };

// ---------- Modale Fenster: Kopfgeld, Wanderhändler ----------
function giveItem(it) { if (me.inv.length < (typeof INV_MAX !== 'undefined' ? INV_MAX : 24)) { me.inv.push(it); newLoot = true; } else { me.gold += itemValue(it); toast('Tasche voll, Item verkauft.'); } }
const _renderModalX = renderModal;
renderModal = function () {
  if (!['bounty', 'wander'].includes(modal)) return _renderModalX.apply(this, arguments);
  const box = $('modal'); box.hidden = false; box.innerHTML = '';
  const p = el('div', 'panel'), head = el('div', 'panel-head'), body = el('div', 'panel-body');
  const t = el('h3', null, modal === 'bounty' ? 'Kopfgeldbrett' : 'Wanderhändler Zeno'); t.style.flex = '1'; t.style.margin = '0 6px';
  const x = el('button', 'close', '✕'); x.addEventListener('click', closeModal); head.append(t, x);
  if (modal === 'bounty') {
    bountyEnsure(); body.append(el('p', 'muted', 'Jeden Tag neue Aufträge. Erledigt sie irgendwo auf der Insel und kassiert hier ab.'));
    for (const b of me.xtra.bounty.list) {
      const c = el('div', 'card bounty' + (b.got ? ' got' : b.done ? ' done' : ''));
      c.append(el('b', null, b.text), progressBar(b.c / b.n), el('small', 'muted', `${b.c}/${b.n} · Belohnung: ${b.g} Gold, ${Math.round(b.g * 1.5)} EP` + (b.k === 'alpha' || b.k === 'gob' ? ', Großer Bannkristall' : '')));
      if (b.done && !b.got) { const btn = el('button', 'btn gold small', 'Belohnung abholen'); btn.addEventListener('click', () => { b.got = true; me.gold += b.g; gainXp(Math.round(b.g * 1.5)); if (b.k === 'alpha' || b.k === 'gob') me.mon.cr.g++; me.xtra.bountyN++; sfx.coin(); renderModal(); dirty(); }); c.append(btn); }
      else if (b.got) c.append(el('small', 'up', '✔ Abgeholt'));
      body.append(c);
    }
    if (me.xtra.bounty.list.every(b => b.got)) body.append(el('p', 'up', 'Alles erledigt! Morgen hängen hier neue Zettel.'));
  } else if (modal === 'wander') {
    body.append(el('p', 'muted', '„Nur kurz in der Stadt, dann zieh ich weiter. Seltene Ware, Freundchen!“'));
    const grid = el('div', 'shop-grid');
    for (const o of WANDER.offers) {
      const b = el('button', 'shop-item'); b.append(el('b', null, o.n), el('small', 'muted', o.d), el('span', null, o.p + ' Gold'));
      b.disabled = me.gold < o.p || o.sold; b.addEventListener('click', () => { if (me.gold < o.p || o.sold) return; me.gold -= o.p; o.fn(); o.sold = true; sfx.coin(); renderModal(); dirty(); }); grid.append(b);
    }
    body.append(grid);
  }
  p.append(head, body); box.append(p);
};

// ---------- Weltereignisse ----------
const METEORS = [];
let EV = null, evNext = performance.now() + 4 * 60000;
const WANDER = { npc: null, until: 0, offers: [] };
function startEvent(kind) {
  if (EV || scene !== 'world') return;
  kind = kind || pick(['meteor', 'horde', 'wander']);
  if (kind === 'horde' && !(me.mon && me.mon.started)) kind = 'meteor';
  me.xtra.evN++; bountyProg('event');
  if (kind === 'meteor') {
    EV = { k: 'meteor', until: performance.now() + 60000 };
    toast('Sternschnuppen! Ein Meteorregen geht über der Insel nieder. Sammle die Sternkristalle!'); addSys('Weltereignis: Meteorregen. Sternkristalle liegen in deiner Nähe.'); sfx.portal();
    for (let i = 0; i < 6; i++) setTimeout(() => { if (scene !== 'world') return; const a = Math.random() * 6.28, r = rnd(4, 13); const [x, y] = freeSpot(me.x + Math.cos(a) * r, me.y + Math.sin(a) * r); METEORS.push({ x, y, t0: performance.now(), landed: false, taken: false }); }, i * 2500);
  } else if (kind === 'horde') {
    const ang = Math.random() * 6.28, cx = CX + .5 + Math.cos(ang) * (SAFE_R + 4), cy = CY + .5 + Math.sin(ang) * (SAFE_R + 4);
    const lv = clamp(Math.round(avgTeamLv() + 2), 6, 50), team = ['gruftmaus', 'schummer', 'knochenratte', 'irrlicht', 'dämmerkauz', 'gruftmaus'];
    EV = { k: 'horde', until: performance.now() + 180000, left: team.length, total: team.length, x: cx, y: cy };
    for (const sid of team) { let id = sid, cur = SP[id]; while (cur.evo && lv >= cur.evo[1]) { id = cur.evo[0]; cur = SP[id]; } const [x, y] = freeSpot(cx + rnd(-2, 2), cy + rnd(-2, 2)); WILD.push({ sid: id, lv: lv + rint(-2, 1), x, y, hx: x, hy: y, face: -1, born: performance.now(), sh: 0, wander: null, horde: true, angry: true }); }
    toast('Alarm! Eine Schattenhorde rückt auf das Dorf vor! Halte sie auf!'); addSys('Weltereignis: Schattenhorde vor dem Dorf. Besiege alle 6 Kreaturen in 3 Minuten.'); sfx.roar(); shake(6, 400);
  } else if (kind === 'wander') {
    const lv = clamp(Math.floor(ST.lvl / 4), 1, 6);
    WANDER.offers = [
      { n: 'Meisterkristall', d: 'Fängt jede Kreatur. Garantiert.', p: 2500, fn: () => me.mon.cr.m++ },
      { n: 'Wunderbonbon ×2', d: 'Zwei Stufen für deine Kreaturen.', p: 1100, fn: () => me.mon.it.candy += 2 },
      { n: 'Legendäre Truhe', d: 'Ein Item mit mindestens Seltenheit Legendär.', p: 3000 + lv * 400, fn: () => { const it = rollItem(Math.min(6, lv + 1), .5); it.r = Math.max(it.r, 4); giveItem(it); } },
      { n: 'Lockduft ×3', d: 'Mehr Kreaturen und mehr schimmernde.', p: 380, fn: () => me.mon.it.lure += 3 },
      { n: 'Großtrank-Kiste', d: '15 Heiltränke, 10 Manatränke.', p: 260, fn: () => { me.potions = Math.min(99, me.potions + 15); me.mpots = Math.min(99, me.mpots + 10); } },
    ];
    const [x, y] = freeSpot(CX + 2.5, CY + 1.5);
    WANDER.npc = { id: 'zeno', name: 'Wanderhändler Zeno', x, y, kind: 'wander', look: { col: '#2a6a6a', hair: '#e0e0e0', hat: true, beard: true, robe: true, face: 1 }, lines: ['Seltene Ware!'] };
    NPCS.push(WANDER.npc); EV = { k: 'wander', until: performance.now() + 10 * 60000 };
    toast('Wanderhändler Zeno ist für 10 Minuten im Dorf! Er hat seltene Ware dabei.'); addSys('Weltereignis: Wanderhändler Zeno steht am Dorfplatz.'); sfx.coin();
  }
}
function takeMeteor(m) {
  if (m.taken) return; m.taken = true;
  const g = 60 + ST.lvl * 15; me.gold += g; gainXp(40 + ST.lvl * 8); let extra = '';
  const r = Math.random(); if (r < .35 && me.mon) { me.mon.cr.g++; extra = ', Großer Bannkristall'; } else if (r < .5) { const it = rollItem(clamp(Math.floor(ST.lvl / 4), 1, 6), .25); giveItem(it); extra = ', ein Item'; } else if (r < .58 && me.mon) { me.mon.cr.m++; extra = ', MEISTERKRISTALL!'; }
  effects.push({ k: 'pillar', x: m.x, y: m.y, t: performance.now(), col: '180,220,255' }); toast(`Sternkristall: +${g} Gold${extra}`); sfx.chest(); dirty();
}
function eventTick() {
  const now = performance.now();
  if (!EV && now > evNext && scene === 'world' && ST.lvl >= 3) { evNext = now + rnd(9, 15) * 60000; startEvent(); }
  if (!EV) return;
  if (EV.k === 'horde') {
    const left = WILD.filter(w => w.horde).length;
    if (!left) { const g = 300 + ST.lvl * 40; me.gold += g; gainXp(200 + ST.lvl * 30); if (me.mon) me.mon.cr.g += 2; toast(`Die Schattenhorde ist vertrieben! +${g} Gold, 2 Große Bannkristalle`); addSys('Das Dorf jubelt dir zu!'); sfx.ach(); EV = null; dirty(); return; }
    EV.left = left;
    if (now > EV.until) { for (let i = WILD.length - 1; i >= 0; i--) if (WILD[i].horde) WILD.splice(i, 1); toast('Die Schattenhorde ist wieder abgezogen.'); EV = null; }
  } else if (EV.k === 'wander' && now > EV.until) { const i = NPCS.indexOf(WANDER.npc); if (i >= 0) NPCS.splice(i, 1); WANDER.npc = null; addSys('Wanderhändler Zeno ist weitergezogen.'); EV = null; }
  else if (EV.k === 'meteor' && now > EV.until) { EV = null; for (let i = METEORS.length - 1; i >= 0; i--) if (METEORS[i].taken || now - METEORS[i].t0 > 120000) METEORS.splice(i, 1); }
}
setInterval(() => { try { eventTick(); } catch (e) { console.error(e); } }, 1000);

// ---------- Schatzgoblin ----------
let GOB = null, gobNext = performance.now() + 3 * 60000;
function gobTick(dt, now) {
  if (scene !== 'world') { GOB = null; return; }
  if (!GOB && now > gobNext && ST.lvl >= 3) {
    gobNext = now + rnd(6, 11) * 60000;
    for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28, r = rnd(6, 10), x = Math.floor(me.x + Math.cos(a) * r), y = Math.floor(me.y + Math.sin(a) * r); if (walkable(x, y) && !inSafe(x + .5, y + .5)) { const hp = 60 + ST.lvl * 18; GOB = { x: x + .5, y: y + .5, hp, max: hp, born: now, face: 1, hitAt: 0, drop: 0, moving: false }; toast('Klimper, klimper… Ein Schatzgoblin! Schnapp ihn dir, bevor er abhaut!'); addSys('Ein Schatzgoblin ist ganz in der Nähe aufgetaucht!'); sfx.coin(); break; } }
    return;
  }
  if (!GOB) return;
  const g = GOB, d = Math.hypot(g.x - me.x, g.y - me.y);
  if (now - g.born > 40000 || d > 25) { effects.push({ k: 'pillar', x: g.x, y: g.y, t: now, col: '190,120,255' }); addSys('Der Schatzgoblin ist durch ein Portal entwischt…'); GOB = null; return; }
  if (d < 7) { const a = Math.atan2(g.y - me.y, g.x - me.x) + Math.sin(now / 600) * .8; g.moving = true; stepTo(g, g.x + Math.cos(a) * 2, g.y + Math.sin(a) * 2, 3.4, dt); if (Math.random() < dt * 3) parts.push({ k: 'ember', x: g.x, y: g.y - .3, vx: rnd(-.3, .3), vy: rnd(-.6, -.1), t0: now, life: .5, seed: Math.random(), glow: .5 }); }
  else g.moving = false;
}
function hurtGob(mult) {
  const g = GOB; if (!g) return; const dmg = Math.max(1, Math.round(atkNow() * mult * rnd(.9, 1.1)));
  g.hp -= dmg; g.hitAt = performance.now(); floatText(g.x, g.y - 1.2, dmg, '#ffe27a');
  if (Math.random() < .5) drops.push({ k: 'g', v: Math.round(5 + ST.lvl * 2), x: g.x + rnd(-.5, .5), y: g.y + rnd(-.5, .5), born: performance.now() });
  if (g.hp <= 0) {
    const now = performance.now(); effects.push({ k: 'puff', x: g.x, y: g.y, t: now, big: true });
    for (let i = 0; i < 10; i++) drops.push({ k: 'g', v: Math.round(20 + ST.lvl * 8), x: g.x + rnd(-1.2, 1.2), y: g.y + rnd(-1.2, 1.2), born: now });
    for (let i = 0; i < 2; i++) { const it = rollItem(clamp(Math.floor(ST.lvl / 4), 1, 6), .3); drops.push({ k: 'i', it, x: g.x + rnd(-.8, .8), y: g.y + rnd(-.8, .8), born: now }); }
    if (me.mon) { me.mon.cr.g++; } me.xtra.gobK++; bountyProg('gob'); gainXp(150 + ST.lvl * 20);
    toast('Schatzgoblin erwischt! Goldregen!'); sfx.chest(); shake(6, 300); GOB = null; dirty();
  }
}
const _attackX = attack;
attack = function (now) { const was = lastAtk; const r = _attackX.apply(this, arguments); if (lastAtk !== was && GOB && Math.hypot(GOB.x - me.x, GOB.y - me.y) < 1.7) { hurtGob(1); sfx.hit(); } return r; };
const _castX = cast;
cast = function (i) { const before = me.mp; const r = _castX.apply(this, arguments); if (me.mp < before && GOB && SPELLS[i] && SPELLS[i].id !== 'heal' && Math.hypot(GOB.x - me.x, GOB.y - me.y) < 4) { hurtGob(1.3); if (SPELLS[i].id === 'frost') GOB.born -= 0; } return r; };
const _stepX = step;
step = function (dt, now) { const r = _stepX.apply(this, arguments); try { gobTick(dt, now); } catch (e) {} return r; };
function drawGoblin(X, Y, z, now, g) {
  ell(ctx, X, Y, 8 * z, 3 * z, 'rgba(0,0,0,.25)');
  const hop = g.moving ? -Math.abs(Math.sin(now / 70)) * 3 * z : 0, f = g.face || 1, P = 1.6 * z;
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y + hop)); if (f < 0) ctx.scale(-1, 1);
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
  R(-6, -13, 7, 8, '#8a5a2a'); R(-5, -12, 5, 6, '#a8743a'); R(-4, -14, 3, 2, '#5a3a1a'); R(-4, -10, 2, 2, '#ffd23a'); R(-2, -11, 1, 1, '#ffd23a');
  R(-2, -4, 2, 4, '#3a6a2a'); R(2, -4, 2, 4, '#3a6a2a'); R(-3, -10, 8, 7, '#5aa83a'); R(-2, -9, 6, 5, '#6ac04a');
  R(-1, -16, 7, 6, '#5aa83a'); R(5, -15, 3, 2, '#5aa83a'); R(-3, -15, 2, 2, '#5aa83a'); R(2, -14, 2, 2, '#fff'); R(3, -14, 1, 2, '#c8201a'); R(4, -12, 2, 1, '#2a1a0a');
  R(0, -18, 5, 2, '#c8201a'); R(1, -19, 3, 1, '#e83a2a');
  if (now - g.hitAt < 150) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .6; R(-6, -19, 14, 19, '#fff'); }
  ctx.restore();
  const s2 = Math.floor(now / 120) % 4; ctx.fillStyle = '#ffe27a'; ctx.fillRect(X - 10 * z + s2 * 4 * z, Y - 30 * z - s2 * 2 * z, 2 * z, 2 * z);
}
// Meteore + Goblin zeichnen (über den Kreaturen-Hook)
const _extraEntsX = window.extraEnts;
window.extraEnts = function (list, x0, y0, x1, y1, world) {
  _extraEntsX && _extraEntsX.apply(this, arguments);
  if (!world) return;
  const now = performance.now();
  for (const m of METEORS) {
    if (m.taken) continue;
    const t = (now - m.t0) / 1200;
    if (t < 1) list.push({ y: 999, k: 'x', draw: (s, cam, z) => { const X = m.x * s - cam.cx, Y = m.y * s - cam.cy, k = 1 - t, sx = X + 260 * k * z, sy = Y - 420 * k * z; const gr = ctx.createLinearGradient(sx, sy, sx + 60 * z, sy - 100 * z); gr.addColorStop(0, 'rgba(255,240,200,.95)'); gr.addColorStop(1, 'rgba(255,160,80,0)'); ctx.strokeStyle = gr; ctx.lineWidth = 6 * z; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 60 * z, sy - 100 * z); ctx.stroke(); circ(ctx, sx, sy, 6 * z, '#fff6d0'); return null; } });
    else { if (!m.landed) { m.landed = true; effects.push({ k: 'boom', x: m.x, y: m.y, t: now }); sfx.boom(); shake(3, 150); }
      list.push({ y: m.y, k: 'x', draw: (s, cam, z, nw) => { const X = m.x * s - cam.cx, Y = m.y * s - cam.cy; ctx.save(); ctx.globalAlpha = .3 + .15 * Math.sin(nw / 200); circ(ctx, X, Y - 6 * z, 16 * z, '#9fd8ff'); ctx.restore(); ell(ctx, X, Y, 10 * z, 3.5 * z, 'rgba(40,30,30,.5)'); drawGem(X, Y - 10 * z, z * 1.4, 'b', Math.sin(nw / 500) * .2, true); return Math.hypot(m.x - me.x, m.y - me.y) < 6 ? { X, Y: Y - 30 * z + 62 * z, label: 'Sternkristall', sign: true, z } : null; } }); }
  }
  if (GOB) { const g = GOB; list.push({ y: g.y, k: 'x', draw: (s, cam, z, nw) => { const X = g.x * s - cam.cx, Y = g.y * s - cam.cy; drawGoblin(X, Y, z, nw, g); return { X, Y: Y - 34 * z + 62 * z, label: 'Schatzgoblin', mine: true, hp: Math.round(g.hp / g.max * 100), z }; } }); }
};
// Banner für Ereignisse
(function () {
  const b = document.createElement('div'); b.className = 'rt-banner ev'; b.hidden = true; $('game').append(b);
  setInterval(() => {
    let t = '';
    if (EV && EV.k === 'horde') t = `Schattenhorde: noch ${EV.left}/${EV.total} · ${Math.ceil((EV.until - performance.now()) / 1000)} s`;
    else if (EV && EV.k === 'meteor') t = `Meteorregen · Sternkristalle: ${METEORS.filter(m => m.landed && !m.taken).length}`;
    else if (EV && EV.k === 'wander') t = `Wanderhändler im Dorf · ${Math.ceil((EV.until - performance.now()) / 60000)} Min.`;
    else if (GOB) t = `Schatzgoblin! · ${Math.max(0, Math.ceil((40000 - (performance.now() - GOB.born)) / 1000))} s`;
    b.hidden = !t || !!(typeof RT !== 'undefined' && RT); b.textContent = t;
  }, 300);
})();

// ---------- Mythische Dungeons ----------
let pendingMyth = 0;
function enterMythic(d) { pendingMyth = (me.xtra.myth[d.id] || 0) + 1; enterDungeon(d); }
const _enterDungeonX = enterDungeon;
enterDungeon = function (def) {
  const lv = pendingMyth; pendingMyth = 0;
  const r = _enterDungeonX.apply(this, arguments);
  if (lv && dungeon) {
    dungeon.myth = lv; const hpM = 1 + lv * .35, eliteP = lv >= 3 ? .35 : 0;
    dungeon.affix = [lv >= 1 ? 'Zäh' : '', lv >= 2 ? 'Wütend' : '', lv >= 3 ? 'Elite-Horde' : '', lv >= 5 ? 'Blutdurst' : ''].filter(Boolean);
    for (const m of DM.values()) { if (!BOSS(m.t) && Math.random() < eliteP && !m.elite) { m.elite = true; m.max *= 3; } m.max = Math.round(m.max * hpM); m.hp = m.max; m.hpPct = 100; }
    toast(`Mythisch +${lv}: ${dungeon.affix.join(', ')}. Mehr Leben, mehr Schaden, bessere Beute!`); addSys(`Mythischer Dungeon +${lv}. Zäh: Monster haben mehr Leben. Wütend: Sie treffen härter. Elite-Horde: Viele Champions. Blutdurst: Monster heilen sich, wenn sie treffen.`);
  }
  return r;
};
const _takeDamageX = takeDamage;
takeDamage = function (d, t) { if (scene === 'dungeon' && dungeon && dungeon.myth) d = Math.round(d * (1 + (dungeon.myth >= 2 ? .25 * dungeon.myth : .1))); return _takeDamageX.call(this, d, t); };
const _dropLootX = dropLoot;
dropLoot = function (t, x, y, elite) { const r = _dropLootX.apply(this, arguments); if (scene === 'dungeon' && dungeon && dungeon.myth && Math.random() < .15 + dungeon.myth * .05) { const it = rollItem(Math.min(6, MT[t].tier + 1), .1 + dungeon.myth * .04); drops.push({ k: 'i', it, x: x + rnd(-.5, .5), y: y + rnd(-.5, .5), born: performance.now() }); } return r; };
function mythCleared() {
  if (!dungeon || !dungeon.myth) return;
  const id = dungeon.def.id, lv = dungeon.myth; me.xtra.myth[id] = Math.max(me.xtra.myth[id] || 0, lv); me.xtra.mythN = Math.max(me.xtra.mythN, lv);
  const g = 300 * lv + 200; me.gold += g; gainXp(250 * lv); if (me.mon) me.mon.cr.g += 1 + Math.floor(lv / 2);
  const it = rollItem(Math.min(6, (dungeon.def.tier || 1) + 1), .25 + lv * .05); if (lv >= 4) it.r = Math.max(it.r, 4); giveItem(it);
  toast(`Mythisch +${lv} geschafft! +${g} Gold, ein starkes Item und Große Bannkristalle. Nächstes Mal: +${lv + 1}`); sfx.ach();
}

// ---------- Ausrüstungs-Sets ----------
const SET_NAMES = ['Leder', 'Eisen', 'Stahl', 'Mithril', 'Glut', 'Kristall', 'Sternen'];
function setInfo() {
  const cnt = {}; for (const k of EQ_SLOTS) { const it = me.eq[k]; if (it && it.r >= 1) cnt[it.t] = (cnt[it.t] || 0) + 1; }
  let best = null; for (const t in cnt) if (!best || cnt[t] > best.n || (cnt[t] === best.n && +t > best.t)) best = { t: +t, n: cnt[t] };
  if (!best || best.n < 3) return null;
  const lvl = best.n >= 9 ? 3 : best.n >= 6 ? 2 : 1;
  return { name: `${SET_NAMES[best.t] || 'Uralt'}-Set`, n: best.n, lvl, atk: [0, .06, .12, .2][lvl], hp: [0, .06, .12, .2][lvl], crit: lvl >= 2 ? .03 : 0 };
}
const _recalcX = recalc;
recalc = function () { const r = _recalcX.apply(this, arguments); const s = setInfo(); if (s) { ST.atk = Math.round(ST.atk * (1 + s.atk)); ST.maxHp = Math.round(ST.maxHp * (1 + s.hp)); if (typeof CB !== 'undefined') CB.crit += s.crit; } ST.set = s; return r; };
const _renderSheetX = renderSheet;
renderSheet = function () {
  const r = _renderSheetX.apply(this, arguments);
  const body = $('sheet') && $('sheet').querySelector('.panel-body'); if (!body) return r;
  if (sheet === 'bag') {
    const s = ST.set, box = el('div', 'set-box');
    if (s) box.append(el('b', null, `${s.name} (${s.n} Teile) · Stufe ${s.lvl}`), el('small', null, `+${Math.round(s.atk * 100)} % Angriff, +${Math.round(s.hp * 100)} % Leben${s.crit ? ', +3 % Krit' : ''}`));
    else box.append(el('small', 'muted', 'Set-Bonus: Trage mindestens 3 Teile derselben Stufe (ab Seltenheit Ungewöhnlich). 3, 6 und 9 Teile geben immer stärkere Boni.'));
    if (s) body.prepend(box); else body.append(box);
  }
  if (sheet === 'ach') renderTitles(body);
  return r;
};

// ---------- Titel ----------
const TITLES = [
  ['entdecker', 'Entdecker', () => (me.zones & 63) === 63], ['drache', 'Drachentöter', () => me.stats.dragon > 0], ['schatz', 'Schatzjäger', () => me.stats.chests >= 30],
  ['gob', 'Goblinschreck', () => me.xtra.gobK >= 3], ['monster', 'Monsterjäger', () => me.kills >= 500], ['dungeon', 'Gruftkenner', () => me.stats.dungeons >= 10],
  ['myth', 'Mythenbrecher', () => me.xtra.mythN >= 5], ['kopf', 'Kopfgeldjäger', () => me.xtra.bountyN >= 15], ['held', 'Held des Dorfes', () => me.xtra.evN >= 5],
  ['band', 'Bändiger', () => me.mon && me.mon.started], ['champ', 'Champion', () => me.mon && !!(me.mon.badges & 8)], ['sammler', 'Kreaturenkenner', () => me.mon && caughtCount() >= 30],
  ['alpha', 'Alphabezwinger', () => me.mon && Object.keys(me.mon.alphaT || {}).length >= 3], ['leg', 'Legende', () => me.mon && SPECIES.some(s => s.leg && me.mon.caught[s.id])],
  ['lv30', 'Veteran', () => ST.lvl >= 30], ['turm', 'Turmstürmer', () => me.mon && me.mon.towerBest >= 20],
];
setInterval(() => { for (const [id, n, ok] of TITLES) if (!me.xtra.titles[id] && ok()) { me.xtra.titles[id] = 1; toast(`Neuer Titel freigeschaltet: „${n}“! Wähle ihn unter Erfolge.`); sfx.ach(); } }, 3000);
window.myLabel = () => { const t = TITLES.find(x => x[0] === me.xtra.title); return t ? '«' + t[1] + '»' : ''; };
function renderTitles(body) {
  const box = el('div', 'title-box'); box.append(el('b', null, 'Titel'), el('small', 'muted', ' Erscheint über deinem Namen.'));
  const row = el('div', 'title-row');
  const none = el('button', 'btn small' + (!me.xtra.title ? ' gold' : ''), 'Kein Titel'); none.addEventListener('click', () => { me.xtra.title = ''; renderSheet(); dirty(); }); row.append(none);
  for (const [id, n] of TITLES) { const has = !!me.xtra.titles[id], b = el('button', 'btn small' + (me.xtra.title === id ? ' gold' : ''), has ? n : '🔒 ' + n); b.disabled = !has; b.addEventListener('click', () => { me.xtra.title = id; renderSheet(); dirty(); }); row.append(b); }
  box.append(row); body.prepend(box);
}
// ---------- Erfolge ----------
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'gob1', name: 'Erwischt!', desc: 'Fange einen Schatzgoblin.', ok: () => me.xtra.gobK >= 1, gold: 300 },
  { id: 'my1', name: 'Mythisch', desc: 'Schließe einen mythischen Dungeon ab.', ok: () => me.xtra.mythN >= 1, gold: 400 },
  { id: 'my5', name: 'Mythenbrecher', desc: 'Schaffe Mythisch +5.', ok: () => me.xtra.mythN >= 5, gold: 2000 },
  { id: 'bo5', name: 'Kopfgeldjäger', desc: 'Kassiere 5 Kopfgelder.', ok: () => me.xtra.bountyN >= 5, gold: 400 },
  { id: 'ev3', name: 'Zur Stelle', desc: 'Nimm an 3 Weltereignissen teil.', ok: () => me.xtra.evN >= 3, gold: 300 },
  { id: 'set6', name: 'Gut gekleidet', desc: 'Aktiviere einen Set-Bonus der Stufe 2.', ok: () => !!(ST.set && ST.set.lvl >= 2), gold: 600 },
);
// Weltchat
if (typeof BOT_CHAT !== 'undefined') BOT_CHAT.push('SCHATZGOBLIN beim Brunnen!!', 'Mythisch +4 Gruft geschafft, endlich', 'Kopfgeldbrett hat heute nur Wölfe', 'Meteorregen war krass, 3 Sternkristalle', 'Zeno hat ne legendäre Truhe dabei', 'Stahl-Set mit 6 Teilen ist stark');
