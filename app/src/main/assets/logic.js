'use strict';
// ================= Zustand =================
let room = null, db = null, uid = null, myPeer = null, hostPeer = null, isHost = false, hostSince = 0;
const peers = new Map();
const M = new Map();        // Weltmonster, wenn dieser Tab sie berechnet
const disp = new Map();     // Weltmonster vom Host
const DM = new Map();       // Dungeonmonster (nur lokal)
const bubbles = new Map(), emotes = new Map();
const floats = [], effects = [], drops = [], parts = [], critters = [], birds = [], projs = [], teles = [];
let path = [], target = null, pendingInteract = null, attackHeld = false;
const keys = new Set();
let joy = null;
let lastAtk = 0, lastHurt = -1e9, lastPotion = 0, lastBroadcast = 0, lastHostData = 0, lastElect = 0, hb = 0, lastHb = 0;
const spellCd = [0, 0, 0, 0];
let dodgeCd = 0;
const pet = { x: me.x - 1, y: me.y, face: 1, moving: false, atkAt: 0 };
let dungeon = null, worldReturn = null, explored = null;
const send = (topic, data) => { if (room && scene === 'world') room.emit(topic, data).catch(() => {}); };
function floatText(x, y, txt, col, big) { floats.push({ x, y, txt, col, t: performance.now(), big: !!big }); }

// ================= Host-Wahl =================
function elect() {
  if (!room) { myPeer = 'solo'; setHost(scene === 'world' ? 'solo' : null); return; }
  if (!myPeer) return;
  const nowMs = Date.now(), now = performance.now(), list = [];
  for (const p of room.peers()) {
    if (p.kind !== 'viewer' || p.sameTab) continue;
    const pr = p.presence || {};
    if (pr.v !== 2 || pr.away || pr.dg) continue;
    if (nowMs - p.updatedAt > 3500) continue;
    if (p.peer === hostPeer && !isHost && now - lastHostData > 5000 && now - hostSince > 5000) continue;
    list.push(p.peer);
  }
  if (!document.hidden && scene === 'world') list.push(myPeer);
  list.sort();
  setHost(list[0] || null);
}
function setHost(h) {
  if (h === hostPeer) return;
  const was = isHost; hostPeer = h; isHost = !!h && h === myPeer; hostSince = performance.now();
  if (isHost && !was) becomeHost();
  if (!isHost) {
    M.clear();
    if (was && room) room.presence({ m: null }).catch(() => {});
    const hp = room && h ? room.peers().find(p => p.peer === h) : null;
    readHostMonsters(hp && hp.presence ? hp.presence.m : null);
  }
}
function newMonster(i, s, d, inDungeon) {
  const def = MT[s.t], elite = d ? !!d.elite : (!BOSS(s.t) && Math.random() < (inDungeon ? .15 : .1)), max = def.hp * (elite ? 3 : 1);
  return { sp: i, t: s.t, x: d ? d.tx : s.x, y: d ? d.ty : s.y, hx: s.x, hy: s.y, max, hp: d ? Math.max(1, d.hpPct / 100 * max) : max, hpPct: d ? d.hpPct : 100, elite,
    dead: false, respawnAt: 0, cd: 0, target: null, wander: null, face: 1, lunge: 0, hitAt: 0, alertAt: 0, frozenUntil: 0, hitters: new Set(), near: false, returning: false };
}
function becomeHost() { M.clear(); spawns.forEach((s, i) => M.set(i, newMonster(i, s, disp.get(i), false))); disp.clear(); }
function readHostMonsters(arr) {
  if (!Array.isArray(arr)) { disp.clear(); return; }
  lastHostData = performance.now();
  const seen = new Set(), now = performance.now();
  for (const e of arr.slice(0, 140)) {
    if (!Array.isArray(e) || e.length < 5) continue;
    const sp = e[0] | 0; if (sp < 0 || sp >= spawns.length) continue;
    const x = Number(e[1]) / 10, y = Number(e[2]) / 10; if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const hp = clamp(Number(e[3]) || 0, 0, 100);
    seen.add(sp);
    let d = disp.get(sp);
    if (!d) { d = { sp, t: spawns[sp].t, x, y, tx: x, ty: y, hpPct: hp, face: 1, lunge: 0, hitAt: 0, alertAt: 0, aggro: 0, elite: !!e[5], frozen: false }; disp.set(sp, d); }
    else { if (Math.abs(x - d.tx) > .02) d.face = x > d.tx ? 1 : -1; d.tx = x; d.ty = y; d.hpPct = hp; d.elite = !!e[5]; }
    if (e[4]) d.lunge = now;
    const ag = e[6] ? 1 : 0; if (ag && !d.aggro) d.alertAt = now; d.aggro = ag;
    d.frozen = !!e[7];
  }
  for (const k of [...disp.keys()]) if (!seen.has(k)) disp.delete(k);
}
function viewMonsters() {
  if (scene === 'dungeon') return [...DM.values()].filter(m => !m.dead);
  return isHost ? [...M.values()].filter(m => !m.dead) : [...disp.values()];
}
function findMon(sp) {
  if (scene === 'dungeon') { const m = DM.get(sp); return m && !m.dead ? m : null; }
  if (isHost) { const m = M.get(sp); return m && !m.dead ? m : null; }
  return disp.get(sp) || null;
}
const nameOf = peer => peer === myPeer ? me.nick : (peers.get(peer) ? peers.get(peer).nick : 'Jemand');

// ================= Monster-Verhalten =================
function canStand(x, y, R = .28) {
  return walkable(Math.floor(x - R), Math.floor(y - R)) && walkable(Math.floor(x + R), Math.floor(y - R)) && walkable(Math.floor(x - R), Math.floor(y + R)) && walkable(Math.floor(x + R), Math.floor(y + R));
}
function moveM(m, tx, ty, spd, dt) {
  const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy); if (d < .01) return;
  const nx = m.x + dx / d * spd * dt, ny = m.y + dy / d * spd * dt;
  if (!inSafe(nx, m.y) && canStand(nx, m.y, .3)) m.x = nx;
  if (!inSafe(m.x, ny) && canStand(m.x, ny, .3)) m.y = ny;
  if (Math.abs(dx) > .05) m.face = dx > 0 ? 1 : -1;
}
const windMs = m => BOSS(m.t) ? 520 : 400;
function simOne(m, players, dt, now, aggroMul, onAttack) {
  const def = MT[m.t];
  if (now < m.frozenUntil) { m.wind = 0; m.hpPct = m.hp / m.max * 100; return; }
  const dHome = Math.hypot(m.x - m.hx, m.y - m.hy);
  if (m.returning) { moveM(m, m.hx, m.hy, def.spd * 1.4, dt); if (dHome < .5) { m.returning = false; m.hp = m.max; } m.hpPct = m.hp / m.max * 100; return; }
  if (dHome > def.leash) { m.returning = true; m.target = null; return; }
  let tgt = null;
  if (m.target) { tgt = players.find(p => p.peer === m.target) || null; if (tgt && Math.hypot(tgt.x - m.x, tgt.y - m.y) > def.aggro * 2.5) tgt = null; }
  if (!tgt) { let best = def.aggro * aggroMul; for (const p of players) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < best) { best = d; tgt = p; } } }
  if (tgt) {
    if (m.target !== tgt.peer) { m.alertAt = now; if (BOSS(m.t) && tgt.peer === myPeer) sfx.roar(); }
    m.target = tgt.peer;
    const d = Math.hypot(tgt.x - m.x, tgt.y - m.y);
    m.face = tgt.x >= m.x ? 1 : -1;
    if (BOSS(m.t) && now > (m.skillAt || 0)) {
      if (!m.skillAt) m.skillAt = now + 2500;
      else { m.skillAt = now + rnd(4500, 6500); addTele(tgt.x, tgt.y, (m.t === 6 || m.t === 9) ? 2.4 : 1.8, 1200, Math.round(def.dmg * (m.pw || 1) * 1.6), m.t, true); }
    }
    // Nahkämpfer holen kurz aus (sichtbarer Ring), bevor sie treffen: wer rechtzeitig weggeht oder ausweicht, bekommt nichts ab.
    if (m.wind) {
      if (now >= m.wind) {
        m.wind = 0; m.cd = now + Math.max(300, def.cd - windMs(m)); m.lunge = now;
        if (d <= def.reach * 1.3 + .2) onAttack(tgt, Math.round(def.dmg * (m.pw || 1) * (m.elite ? 1.5 : 1) * rnd(.85, 1.15)), m);
        else if (tgt.peer === myPeer) floatText(m.x, m.y - 1.2, 'Daneben', '#cfe8ff');
      }
    }
    else if (d > def.reach) moveM(m, tgt.x, tgt.y, def.spd * (m.elite ? 1.1 : 1) * (m.spdM || 1), dt);
    else if (now >= m.cd) {
      if (def.ranged) { m.cd = now + def.cd; m.lunge = now; onAttack(tgt, Math.round(def.dmg * (m.pw || 1) * (m.elite ? 1.5 : 1) * rnd(.85, 1.15)), m); }
      else { m.wind = now + windMs(m); m.windAt = now; }
    }
  } else {
    m.target = null; m.wind = 0;
    if (!m.wander || now > m.wander.until) { const a = Math.random() * 6.28, rr = Math.random() * 3; m.wander = { x: m.hx + Math.cos(a) * rr, y: m.hy + Math.sin(a) * rr, until: now + rnd(2000, 6000) }; }
    if (Math.hypot(m.wander.x - m.x, m.wander.y - m.y) > .2) moveM(m, m.wander.x, m.wander.y, def.spd * .35, dt);
    if (m.hp < m.max) m.hp = Math.min(m.max, m.hp + m.max * .02 * dt);
  }
  m.hpPct = m.hp / m.max * 100;
}
function hostTick(dt, now) {
  const players = [], allPos = [{ x: me.x, y: me.y }];
  if (!me.dead && !inSafe(me.x, me.y)) players.push({ peer: myPeer, x: me.x, y: me.y });
  for (const [peer, p] of peers) { if (p.dg) continue; allPos.push({ x: p.tx, y: p.ty }); if (!p.dead && !inSafe(p.tx, p.ty)) players.push({ peer, x: p.tx, y: p.ty }); }
  const aggroMul = DI.night ? 1.35 : 1;
  for (const m of M.values()) {
    if (m.dead) {
      if (now < m.respawnAt) continue;
      Object.assign(m, newMonster(m.sp, spawns[m.sp], null, false));
      if (m.t === 7) { send('event', { k: 'king' }); announceKing(); }
    }
    m.near = allPos.some(p => Math.abs(p.x - m.x) < 30 && Math.abs(p.y - m.y) < 24);
    if (!m.near) continue;
    simOne(m, players, dt, now, aggroMul, hostAttack);
  }
  if (room && now - lastBroadcast > 200) {
    lastBroadcast = now;
    const arr = [];
    for (const m of M.values()) {
      if (m.dead || !m.near) continue;
      if (!allPos.some(p => Math.abs(p.x - m.x) < 24 && Math.abs(p.y - m.y) < 18)) continue;
      arr.push([m.sp, Math.round(m.x * 10), Math.round(m.y * 10), Math.round(m.hpPct), now - m.lunge < 300 ? 1 : 0, m.elite ? 1 : 0, m.target ? 1 : 0, now < m.frozenUntil ? 1 : 0]);
      if (arr.length >= 100) break;
    }
    room.presence({ m: arr, hb: (hb = (hb + 1) % 100000) }).catch(() => {});
    lastHb = now;
  }
}
function hostAttack(tgt, dmg, m) {
  if (tgt.peer === myPeer) takeDamage(dmg, m.t);
  else { send('mhit', { to: tgt.peer, d: dmg, t: m.t }); effects.push({ k: 'slash', x: tgt.x, y: tgt.y, t: performance.now() }); }
}
function knock(m, src) {
  if (BOSS(m.t) || !src) return;
  const dx = m.x - src.x, dy = m.y - src.y, d = Math.hypot(dx, dy) || 1, nx = m.x + dx / d * .35, ny = m.y + dy / d * .35;
  if (canStand(nx, ny, .3) && !inSafe(nx, ny)) { m.x = nx; m.y = ny; }
}
function applyHit(m, dmg, by, freeze, src) {
  const now = performance.now();
  m.hp -= clamp(dmg, 0, 9999); m.hitAt = now; m.hitters.add(by); m.returning = false;
  if (freeze) m.frozenUntil = now + 3000;
  if (!m.target) { m.target = by; m.alertAt = now; }
  knock(m, src);
  if (m.hp > 0) return null;
  m.dead = true; m.respawnAt = now + MT[m.t].respawn;
  const msg = { m: m.sp, by, h: [...m.hitters].slice(0, 8), t: m.t, e: m.elite ? 1 : 0, x: Math.round(m.x * 10) / 10, y: Math.round(m.y * 10) / 10 };
  m.hitters = new Set();
  return msg;
}
function hostHit(sp, dmg, by, freeze) {
  const m = M.get(sp); if (!m || m.dead) return;
  const msg = applyHit(m, dmg, by, freeze, by === myPeer ? me : peers.get(by));
  if (msg) { send('kill', msg); handleKill(msg); }
}
function dungeonHit(m, dmg, freeze) {
  if (m.dead) return;
  const msg = applyHit(m, dmg, myPeer, freeze, me);
  if (msg) handleKill(msg);
}
function announceKing() { toast('Der Schleimkönig ist im Grünland erschienen!'); addSys('Der Schleimkönig ist im Grünland westlich des Dorfes erschienen!'); }

// ================= Kampf =================
const FACE = [[0, 1], [1, 0], [0, -1], [-1, 0]];
function dealDamage(m, mult, opts = {}) {
  const now = performance.now();
  const crit = !opts.noCrit && Math.random() < .12 + CB.crit;
  const dmg = Math.max(1, Math.round(atkNow() * mult * (opts.spell ? ST.spell : 1) * rnd(.88, 1.12) * (crit ? CB.critM : 1)));
  if (CB.leech && !opts.noCrit) me.hp = Math.min(ST.maxHp, me.hp + dmg * CB.leech);
  floatText(m.x + rnd(-.2, .2), m.y - (BOSS(m.t) ? 2.5 : 1), (crit ? 'Krit! ' : '') + dmg, opts.col || (crit ? '#ffd23a' : '#ffffff'), crit);
  effects.push({ k: 'spark', x: m.x, y: m.y - .4, t: now });
  m.hitAt = now;
  if (scene === 'dungeon') dungeonHit(m, dmg, opts.freeze);
  else if (isHost) hostHit(m.sp, dmg, myPeer, opts.freeze);
  else { send('hit', { m: m.sp, d: dmg, f: opts.freeze ? 1 : 0 }); m.hpPct = Math.max(0, m.hpPct - dmg / (MT[m.t].hp * (m.elite ? 3 : 1)) * 100); if (opts.freeze) m.frozen = true; }
  return crit;
}
function attack(now) {
  if (me.dead || now - lastAtk < 450) return;
  lastAtk = now; me.swing = (me.swing + 1) % 1000; me.swingAt = now; dismount();
  { const nm = nearestMonster(1.7); if (nm) { const dx = nm.x - me.x, dy = nm.y - me.y, f = FACE[me.dir]; if (Math.hypot(dx, dy) > .6 && (dx * f[0] + dy * f[1]) / Math.hypot(dx, dy) < .1) me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); } }
  sendPresence();
  sfx.swing();
  const fv = FACE[me.dir]; let hits = 0, crits = 0;
  for (const m of viewMonsters()) {
    const dx = m.x - me.x, dy = m.y - me.y, d = Math.hypot(dx, dy), reach = BOSS(m.t) ? 2.6 : 1.5;
    if (d > reach) continue;
    if (d > .6 && (dx * fv[0] + dy * fv[1]) / d < .1) continue;
    if (dealDamage(m, 1)) crits++;
    if (++hits >= 3) break;
  }
  if (hits) { crits ? sfx.crit() : sfx.hit(); shake(crits ? 5 : 2.5, crits ? 160 : 90); }
}
function nearestMonster(range, x = me.x, y = me.y) {
  let best = null, bd = range;
  for (const m of viewMonsters()) { const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } }
  return best;
}
function cast(i) {
  const sp = SPELLS[i], now = performance.now();
  if (me.dead || !sp) return;
  if (ST.lvl < sp.lvl) { toast(`${sp.name} lernst du auf Stufe ${sp.lvl}.`); return; }
  if (now < spellCd[i]) return;
  if (me.mp < sp.mp) { toast('Nicht genug Mana.'); return; }
  me.mp -= sp.mp; spellCd[i] = now + sp.cd * (sp.o != null ? CB.cd[sp.o] : (window.spellCdMul ? window.spellCdMul(sp) : 1)); dismount();
  if (sp.id === 'fire') {
    const tg = (target != null && findMon(target)) || nearestMonster(9);
    let vx = FACE[me.dir][0], vy = FACE[me.dir][1];
    if (tg) { const dx = tg.x - me.x, dy = tg.y - .4 - (me.y - .5), d = Math.hypot(dx, dy) || 1; vx = dx / d; vy = dy / d; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); }
    projs.push({ x: me.x, y: me.y - .5, vx: vx * 9, vy: vy * 9, born: now, mine: true });
    me.swing = (me.swing + 1) % 1000; me.swingAt = now;
    send('fx', { k: 'fire', x: Math.round(me.x * 10) / 10, y: Math.round((me.y - .5) * 10) / 10, vx: Math.round(vx * 90) / 10, vy: Math.round(vy * 90) / 10 });
    sfx.fire();
  } else if (sp.id === 'whirl') {
    me.whirlAt = now; let n = 0;
    for (const m of viewMonsters()) if (Math.hypot(m.x - me.x, m.y - me.y) < 2.2) { dealDamage(m, 1.3, { spell: true }); n++; }
    effects.push({ k: 'whirl', x: me.x, y: me.y, t: now }); send('fx', { k: 'whirl', x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10 });
    sfx.whirl(); if (n) shake(4, 160);
  } else if (sp.id === 'heal') {
    const h = Math.round(ST.maxHp * .4); me.hp = Math.min(ST.maxHp, me.hp + h); me.hotUntil = now + 5000;
    floatText(me.x, me.y - 1.3, '+' + h, '#7bd35b', true);
    effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '123,211,91' }); send('fx', { k: 'heal', x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10 });
    sfx.heal();
  } else if (sp.id === 'frost') {
    for (const m of viewMonsters()) if (Math.hypot(m.x - me.x, m.y - me.y) < 3.2) dealDamage(m, .9, { freeze: true, col: '#bfeaff', spell: true });
    effects.push({ k: 'frost', x: me.x, y: me.y, t: now }); send('fx', { k: 'frost', x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10 });
    sfx.frost(); shake(3, 150);
  } else if (window.castExtra) window.castExtra(sp, now, i);
  sendPresence();
}
function explode(p, now) {
  effects.push({ k: 'boom', x: p.x, y: p.y, t: now });
  if (p.mine) { let n = 0; for (const m of viewMonsters()) if (Math.hypot(m.x - p.x, m.y - .4 - p.y) < 1.8) { dealDamage(m, 1.6, { col: '#ffb27a', spell: true }); n++; } if (n) shake(4, 140); }
  sfx.boom();
}
function updateProjs(dt, now) {
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (Math.random() < .7) parts.push({ k: 'ember', x: p.x + rnd(-.1, .1), y: p.y + rnd(-.1, .1), vx: rnd(-.3, .3), vy: rnd(-.6, .1), t0: now, life: .5, seed: Math.random(), glow: .4 });
    let hit = now - p.born > (p.mine ? 1100 : 700);
    if (!walkable(Math.floor(p.x), Math.floor(p.y + .5)) && GBLOCK.has(gAt(Math.floor(p.x), Math.floor(p.y + .5))) && GWALL.has(gAt(Math.floor(p.x), Math.floor(p.y + .5)))) hit = true;
    if (p.mine && !hit) for (const m of viewMonsters()) if (Math.hypot(m.x - p.x, m.y - .4 - p.y) < (BOSS(m.t) ? 1.4 : .7)) { hit = true; break; }
    if (hit) { explode(p, now); projs.splice(i, 1); }
  }
}
function dodge() {
  const now = performance.now();
  if (me.dead || now < dodgeCd) return;
  let vx = 0, vy = 0;
  if (joy && Math.hypot(joy.dx, joy.dy) > .2) { vx = joy.dx; vy = joy.dy; }
  else { if (keys.has('left')) vx -= 1; if (keys.has('right')) vx += 1; if (keys.has('up')) vy -= 1; if (keys.has('down')) vy += 1; }
  if (TP.on && (vx || vy)) [vx, vy] = TP.move(vx, vy);
  if (!vx && !vy) { vx = FACE[me.dir][0]; vy = FACE[me.dir][1]; }
  const d = Math.hypot(vx, vy); me.dashX = vx / d; me.dashY = vy / d;
  me.dashUntil = now + 220; me.invulnUntil = now + 380; dodgeCd = now + 1200 * CB.dodge;
  path = []; sfx.dash();
}
function takeDamage(d, t) {
  const now = performance.now();
  if (me.dead || inSafe(me.x, me.y)) return;
  if (now < me.invulnUntil) { floatText(me.x, me.y - 1.2, 'Ausgewichen', '#f6dc94'); return; }
  const dmg = Math.max(1, Math.round(d * 100 / (100 + ST.def * 1.5)));
  me.hp -= dmg; lastHurt = now; dismount();
  floatText(me.x, me.y - 1.2, '-' + dmg, '#ff6b5a');
  effects.push({ k: 'slash', x: me.x, y: me.y, t: now });
  sfx.hurt(); shake(t === 6 || t === 9 ? 8 : 4, t === 6 ? 260 : 140);
  if (me.hp <= 0) die();
  sendPresence();
}
function die() {
  me.dead = true; me.hp = 0; target = null; path = []; pendingInteract = null; attackHeld = false;
  const lost = Math.floor(me.gold * .1); me.gold -= lost;
  const where = scene === 'dungeon' ? 'am Eingang des Dungeons' : me.camp >= 0 ? (CAMPS[me.camp].own ? 'in deinem Lager' : (CAMPS[me.camp].town ? 'in ' : 'am ') + CAMPS[me.camp].name) : 'im Dorf';
  document.getElementById('veilText').textContent = (lost ? `Du verlierst ${lost} Gold. ` : '') + `Du wachst gleich ${where} auf.`;
  document.getElementById('veil').hidden = false;
  sfx.die(); dirty();
  setTimeout(() => {
    me.dead = false; me.hp = ST.maxHp; me.mp = ST.maxMp; me.dir = 0;
    if (scene === 'dungeon') { me.x = dungeon.start.cx + .5; me.y = dungeon.start.cy + 1.5; }
    else if (me.camp >= 0) { me.x = CAMPS[me.camp].x + 1.5; me.y = CAMPS[me.camp].y + 1.5; } else { me.x = CX + .5; me.y = CY + 3.5; }
    pet.x = me.x - 1; pet.y = me.y;
    document.getElementById('veil').hidden = true; sendPresence(); renderAll();
  }, 4000);
}
function gainXp(n) {
  const before = ST.lvl; me.xp += n; recalc();
  floatText(me.x, me.y - 1.6, `+${n} EP`, '#e2b33c');
  if (ST.lvl > before) {
    me.hp = ST.maxHp; me.mp = ST.maxMp; sfx.level();
    const sp = SPELLS.find(s => s.lvl === ST.lvl);
    toast(sp ? `Stufe ${ST.lvl}! Neuer Zauber: ${sp.name}. Dazu 1 Talentpunkt.` : `Stufe ${ST.lvl}! Du hast einen Talentpunkt bekommen.`);
    effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '255,214,90' });
    emotes.set('me', { e: '!', until: performance.now() + 2500 }); send('emote', { e: '!' }); addSys(`Du hast Stufe ${ST.lvl} erreicht.`);
    drawPortrait(); refreshSkillButtons();
  }
  dirty();
}
const QUESTS = [
  { t: 0, n: 5, title: 'Schleimplage', text: 'Besiege 5 Schleime rund um das Dorf.', xp: 60, gold: 25 },
  { t: 1, n: 6, title: 'Heulen im Norden', text: 'Besiege 6 Wölfe im Nordwald. Folge der Straße nach Norden zum Waldlager.', xp: 160, gold: 50 },
  { t: 11, n: 8, title: 'Krabbelnde Gefahr', text: 'Besiege 8 Höhlenspinnen in der Spinnenhöhle südlich des Dorfes.', xp: 220, gold: 70 },
  { t: 2, n: 6, title: 'Stachel im Sand', text: 'Besiege 6 Skorpione in der Ostwüste.', xp: 260, gold: 80 },
  { t: 3, n: 6, title: 'Quaken im Moor', text: 'Besiege 6 Giftkröten im Südsumpf.', xp: 320, gold: 90 },
  { t: 4, n: 8, title: 'Ruhelose Knochen', text: 'Besiege 8 Skelette in den Westruinen oder in der Gruft.', xp: 500, gold: 130 },
  { t: 8, n: 1, title: 'Der Knochenfürst', text: 'Besiege den Knochenfürsten tief in der Gruft der Ahnen.', xp: 900, gold: 250 },
  { t: 5, n: 5, title: 'Orkbanner', text: 'Besiege 5 Orks am äußeren Rand der Insel.', xp: 750, gold: 180 },
  { t: 9, n: 1, title: 'Herz aus Magma', text: 'Besiege den Magmagolem im Feuerschlund nahe dem Aschehort.', xp: 1600, gold: 400 },
  { t: 6, n: 1, title: 'Der Aschedrache', text: 'Besiege den Aschedrachen im Aschehort ganz im Nordosten. Nimm Freunde mit.', xp: 2000, gold: 600 },
  { t: 13, n: 1, title: 'Der Sturmtitan', text: 'Kämpfe gegen den Sturmtitanen, der alle 15 Minuten auf dem Sturmfeld nordöstlich des Dorfes erscheint.', xp: 2500, gold: 700 },
];
function questDef(i) {
  if (i < QUESTS.length) return QUESTS[i];
  const k = i - QUESTS.length, t = k % 6, n = 8 + (k % 3) * 2;
  return { t, n, title: `Kopfgeld: ${MT[t].pl}`, text: `Besiege ${n} ${MT[t].pl} für die Stadtwache.`, xp: Math.round(MT[t].xp * n * 1.2), gold: MT[t].gold[1] * n };
}
function progressQuest(t) {
  const q = questDef(me.quest.i); if (q.t !== t) return;
  me.quest.n++;
  if (me.quest.n >= q.n) {
    me.quest = { i: me.quest.i + 1, n: 0 }; me.gold += q.gold;
    toast(`Auftrag erfüllt: ${q.title}. +${q.xp} EP, +${q.gold} Gold`); addSys(`Auftrag erfüllt: ${q.title}.`); sfx.chest();
    gainXp(q.xp);
  }
  dirty();
}
function handleKill(msg) {
  const now = performance.now(), t = msg.t;
  effects.push({ k: 'puff', x: msg.x, y: msg.y, t: now, big: BOSS(t) });
  if (scene === 'world') disp.delete(msg.m);
  if (target === msg.m) target = null;
  const mine = msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer));
  if (mine) {
    me.kills++; if (msg.e) me.stats.champs++; if (t === 6) me.stats.dragon++;
    let xp = MT[t].xp * (msg.e ? 3 : 1); if (DI.night) xp = Math.round(xp * 1.2); if (scene === 'dungeon') xp = Math.round(xp * 1.3);
    gainXp(xp); progressQuest(t);
  }
  if (msg.by === myPeer) dropLoot(t, msg.x, msg.y, !!msg.e);
  if (t === 6) { addSys(`${nameOf(msg.by)} hat den Aschedrachen besiegt!`); shake(10, 500); }
  if (t === 7) { addSys(`${nameOf(msg.by)} hat den Schleimkönig besiegt!`); shake(6, 300); }
  if (scene === 'dungeon' && dungeon && msg.m === dungeon.bossIdx) dungeonCleared();
}
function dropLoot(t, x, y, elite) {
  const def = MT[t], now = performance.now(), sc = () => rnd(-.6, .6);
  drops.push({ k: 'g', v: Math.round(rint(def.gold[0], def.gold[1]) * (elite ? 3 : 1) * CB.gold), x: x + sc(), y: y + sc(), born: now });
  if (BOSS(t)) { drops.push({ k: 'i', it: rollItem(def.tier, .25), x: x + sc(), y: y + sc(), born: now }); drops.push({ k: 'i', it: rollItem(def.tier, .2), x: x + sc(), y: y + sc(), born: now }); }
  else if (elite) drops.push({ k: 'i', it: rollItem(def.tier, .12), x: x + sc(), y: y + sc(), born: now });
  else if (Math.random() < def.loot) drops.push({ k: 'i', it: rollItem(def.tier), x: x + sc(), y: y + sc(), born: now });
  if (Math.random() < (elite ? .5 : .1)) drops.push({ k: 'p', x: x + sc(), y: y + sc(), born: now });
}
let bagFullWarned = 0;
function takeDrop(d, now) {
  if (d.k === 'g') { me.gold += d.v; floatText(d.x, d.y - .6, `+${d.v} Gold`, '#f3d06a'); sfx.coin(); effects.push({ k: 'coins', x: d.x, y: d.y, t: now }); return true; }
  if (d.k === 'p') { me.potions = Math.min(99, me.potions + 1); floatText(d.x, d.y - .6, '+1 Trank', '#ff8a7a'); sfx.coin(); return true; }
  if (me.inv.length >= INV_MAX) { if (now - bagFullWarned > 4000) { toast('Deine Tasche ist voll. Verkaufe oder wirf etwas weg.'); bagFullWarned = now; } return false; }
  me.inv.push(d.it); floatText(d.x, d.y - .6, itemName(d.it), RCOL[d.it.r], d.it.r >= 2);
  if (d.it.r === 3) me.stats.legend++;
  addSys(`Gefunden: ${itemName(d.it)} (${RARITY[d.it.r]}).`); sfx.chest(); newLoot = true;
  if (d.it.r >= 2) effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: d.it.r === 3 ? '243,176,74' : '197,138,245' });
  return true;
}
let newLoot = false;
function pickDrops(now, dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    if (now - d.born > 90000) { drops.splice(i, 1); continue; }
    const dist = Math.hypot(d.x - me.x, d.y - me.y);
    if (me.pet && dist < 3.2 && now - d.born > 500) { d.x += (me.x - d.x) * Math.min(1, dt * 5); d.y += (me.y - d.y) * Math.min(1, dt * 5); }
    if (now - d.born < 350 || dist > .75) continue;
    if (takeDrop(d, now)) { drops.splice(i, 1); dirty(); if (sheet === 'bag') renderSheet(); }
  }
}
const chestReady = c => c.dungeon ? !c.opened : (!me.chests[c.i] || Date.now() - me.chests[c.i] > 8 * 60000);
function openChest(c) {
  if (!chestReady(c)) { toast('Diese Truhe ist leer. Sie füllt sich in ein paar Minuten wieder.'); return; }
  if (c.dungeon) c.opened = true; else me.chests[c.i] = Date.now();
  me.stats.chests++;
  const now = performance.now(), tier = c.tier, gold = rint(8, 20) * Math.max(1, tier) * (c.boss ? 4 : 1) + rint(0, 10);
  drops.push({ k: 'g', v: gold, x: c.x + .5 + rnd(-.4, .4), y: c.y + 1.1, born: now });
  if (c.boss) { drops.push({ k: 'i', it: rollItem(tier, .3), x: c.x + .1, y: c.y + 1.3, born: now }); drops.push({ k: 'i', it: rollItem(tier + 1, .1), x: c.x + .9, y: c.y + 1.3, born: now }); }
  else if (tier === 4 || Math.random() < .7) drops.push({ k: 'i', it: rollItem(tier, tier === 4 ? .2 : .05), x: c.x + .5 + rnd(-.4, .4), y: c.y + 1.2, born: now });
  if (Math.random() < .35 || c.boss) drops.push({ k: 'p', x: c.x + .5 + rnd(-.4, .4), y: c.y + 1.1, born: now });
  effects.push({ k: 'sparkle', x: c.x + .5, y: c.y + .5, t: now });
  sfx.chest(); dirty();
}
function drink() {
  const now = performance.now();
  if (me.dead || now - lastPotion < 800) return;
  if (me.potions <= 0) { toast('Keine Tränke mehr. Mira im Dorf verkauft welche.'); return; }
  if (me.hp >= ST.maxHp) { toast('Du bist schon bei voller Gesundheit.'); return; }
  lastPotion = now; me.potions--; const heal = Math.round(ST.maxHp * .5 * CB.pot); me.hp = Math.min(ST.maxHp, me.hp + heal);
  floatText(me.x, me.y - 1.2, '+' + heal, '#7bd35b'); sfx.drink(); sendPresence(); dirty();
  effects.push({ k: 'heal', x: me.x, y: me.y, t: now });
}

// ================= Dungeons =================
const DW = 56, DH = 40;
const THEMES = { cave: [G.CAVE, G.CWALL], crypt: [G.CRYPT, G.KWALL], magma: [G.MAGMA, G.MWALL] };
function genDungeon(def) {
  const g = new Uint8Array(DW * DH), o = new Uint8Array(DW * DH), v = new Uint8Array(DW * DH);
  const [FL, WL] = THEMES[def.theme]; g.fill(WL);
  for (let i = 0; i < v.length; i++) v[i] = Math.floor(Math.random() * 4);
  const I = (x, y) => y * DW + x;
  const rooms = [];
  for (let t = 0; t < 300 && rooms.length < 8; t++) {
    const w = rint(7, 11), h = rint(6, 8), x = rint(2, DW - w - 3), y = rint(2, DH - h - 3);
    if (rooms.some(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) });
  }
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) g[I(x, y)] = FL;
  const dig = (x, y) => { if (x > 0 && y > 0 && x < DW - 1 && y < DH - 1) g[I(x, y)] = FL; };
  const conn = [rooms[0]], rest = rooms.slice(1);
  while (rest.length) {
    let ba = null, bb = null, bd = 1e9;
    for (const a of conn) for (const b of rest) { const d = Math.hypot(a.cx - b.cx, a.cy - b.cy); if (d < bd) { bd = d; ba = a; bb = b; } }
    const sx = Math.sign(bb.cx - ba.cx) || 1, sy = Math.sign(bb.cy - ba.cy) || 1;
    for (let x = ba.cx; x !== bb.cx + sx; x += sx) { dig(x, ba.cy); dig(x, ba.cy + 1); }
    for (let y = ba.cy; y !== bb.cy + sy; y += sy) { dig(bb.cx, y); dig(bb.cx + 1, y); }
    conn.push(bb); rest.splice(rest.indexOf(bb), 1);
  }
  const start = rooms[0];
  let boss = rooms[1], bd = 0; for (const r of rooms.slice(1)) { const d = Math.hypot(r.cx - start.cx, r.cy - start.cy); if (d > bd) { bd = d; boss = r; } }
  const dl = [];
  for (let y = 1; y < DH - 1; y++) for (let x = 1; x < DW - 1; x++) {
    const i = I(x, y);
    if (g[i] === WL && g[I(x, y + 1)] === FL && Math.random() < .14) { o[i] = O.TORCH; dl.push({ x: x + .5, y: y + .8, r: 3.6, flick: true, col: def.theme === 'crypt' ? '150,200,255' : '255,150,60', fire: true }); }
    else if (g[i] === FL && Math.random() < .025) o[i] = O.BONES;
    else if (g[i] === FL && Math.random() < .012 && g[I(x, y - 1)] === WL) o[i] = Math.random() < .5 ? O.CRATE : O.BARREL;
    else if (g[i] === FL && def.theme === 'cave' && Math.random() < .02) o[i] = O.MUSH;
  }
  for (let y = start.y; y < start.y + start.h; y++) for (let x = start.x; x < start.x + start.w; x++) if (o[I(x, y)] !== O.TORCH) o[I(x, y)] = O.NONE;
  o[I(start.cx, start.cy)] = O.PORTAL; dl.push({ x: start.cx + .5, y: start.cy + .3, r: 4, flick: false, col: '190,120,255' });
  const freeIn = r => { for (let t = 0; t < 30; t++) { const x = rint(r.x + 1, r.x + r.w - 2), y = rint(r.y + 1, r.y + r.h - 2); if (g[I(x, y)] === FL && ODECO.has(o[I(x, y)])) return [x, y]; } return [r.cx, r.cy]; };
  const sp = [];
  for (const r of rooms) {
    if (r === start) continue;
    if (r === boss) { sp.push({ x: boss.cx + .5, y: boss.cy + .5, t: def.boss }); for (let k = 0; k < 2; k++) { const [x, y] = freeIn(r); sp.push({ x: x + .5, y: y + .5, t: def.mobs[0] }); } continue; }
    const n = rint(2, 4); for (let k = 0; k < n; k++) { const [x, y] = freeIn(r); sp.push({ x: x + .5, y: y + .5, t: pick(def.mobs) }); }
  }
  const ch = [];
  rooms.filter(r => r !== start && r !== boss).sort(() => Math.random() - .5).slice(0, 2).forEach((r, k) => { const [x, y] = freeIn(r); ch.push({ i: 1000 + k, x, y, tier: def.tier, dungeon: true, opened: false }); });
  const bossIdx = sp.findIndex(s => s.t === def.boss);
  return { def, map: { w: DW, h: DH, g, o, v, lights: dl }, rooms, start, boss, spawns: sp, chests: ch, bossIdx, cleared: false };
}
function enterDungeon(def) {
  if (ST.lvl < def.lvl) toast(`Achtung: ${def.name} ist für Stufe ${def.lvl} gedacht.`);
  worldReturn = { x: def.x + .5, y: def.y + 1.6 };
  dungeon = genDungeon(def);
  me.riding = false; teles.length = 0;
  scene = 'dungeon'; setMap(dungeon.map);
  me.x = dungeon.start.cx + .5; me.y = dungeon.start.cy + 1.5; pet.x = me.x - 1; pet.y = me.y;
  DM.clear(); dungeon.spawns.forEach((s, i) => DM.set(i, newMonster(i, s, null, true)));
  drops.length = 0; projs.length = 0; parts.length = 0; critters.length = 0; birds.length = 0; target = null; path = []; pendingInteract = null;
  explored = new Uint8Array(MW * MH); mini.width = MW; mini.height = MH;
  if (room) room.presence({ dg: def.id + 1, away: 1 }).catch(() => {});
  elect(); sfx.portal(); zoneShown = '';
  addSys(`Du betrittst ${def.name}. Besiege den Boss am Ende.`);
}
function leaveDungeon() {
  if (!dungeon) return;
  const now = performance.now();
  for (const d of drops.slice()) takeDrop(d, now);
  drops.length = 0; projs.length = 0; parts.length = 0; teles.length = 0; DM.clear(); target = null; path = []; pendingInteract = null;
  scene = 'world'; setMap(WORLD_MAP); dungeon = null;
  me.x = worldReturn.x; me.y = worldReturn.y; pet.x = me.x - 1; pet.y = me.y;
  mini.width = W; mini.height = H;
  if (room) room.presence({ dg: null, away: null }).catch(() => {});
  elect(); sendPresence(); sfx.portal(); zoneShown = ''; dirty(); closeSheet();
}
function dungeonCleared() {
  if (!dungeon || dungeon.cleared) return;
  if (dungeon.def.abyss) return abyssCleared();
  dungeon.cleared = true;
  const b = dungeon.boss, def = dungeon.def;
  dungeon.chests.push({ i: 1100, x: b.cx - 1, y: b.cy - 1, tier: def.tier + 1, dungeon: true, opened: false, boss: true });
  const px = b.cx + 1, py = b.cy - 1;
  if (inB(px, py)) { OB[idx(px, py)] = O.PORTAL; dungeon.map.lights.push({ x: px + .5, y: py + .3, r: 4, flick: false, col: '190,120,255' }); }
  const first = !(me.dclear & (1 << def.id));
  me.dclear |= 1 << def.id; me.stats.dungeons++;
  toast(first ? `${def.name} abgeschlossen! Erstbesteigung: +${300 * (def.id + 1)} EP` : `${def.name} abgeschlossen! Öffne die Schatztruhe.`);
  if (first) gainXp(300 * (def.id + 1));
  sfx.level(); dirty();
}
function dungeonTick(dt, now) {
  const players = me.dead ? [] : [{ peer: myPeer, x: me.x, y: me.y }];
  const dmul = dungeon.dmgMul || 1;
  for (const m of DM.values()) { if (m.dead) continue; if (Math.abs(m.x - me.x) > 22 || Math.abs(m.y - me.y) > 16) continue; simOne(m, players, dt, now, 1.2, (tgt, dmg, mm) => takeDamage(Math.round(dmg * dmul), mm.t)); }
  if (explored) { const r = 6, cx = Math.floor(me.x), cy = Math.floor(me.y); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (x >= 0 && y >= 0 && x < MW && y < MH) explored[y * MW + x] = 1; }
}

// ================= Begleiter =================
function petTick(dt, now) {
  if (!me.pet && !(window.monFollow && window.monFollow())) return;
  const behind = FACE[me.dir], tx = me.x - behind[0] * 1.1 + (behind[1] ? .8 : 0), ty = me.y - behind[1] * 1.1;
  let gx = tx, gy = ty;
  const foe = now - pet.atkAt > 1300 ? nearestMonster(3.5, pet.x, pet.y) : null;
  if (foe && Math.hypot(foe.x - me.x, foe.y - me.y) < 6) {
    gx = foe.x - .7 * Math.sign(foe.x - pet.x || 1); gy = foe.y;
    if (Math.hypot(foe.x - pet.x, foe.y - pet.y) < 1.1) { pet.atkAt = now; const pw = window.petPow ? window.petPow() : .3 * CB.petM; if (pw > 0) dealDamage(foe, pw, { noCrit: true, col: '#ffb070', freeze: CB.petFreeze && Math.random() < .25 }); }
  }
  const dx = gx - pet.x, dy = gy - pet.y, d = Math.hypot(dx, dy);
  if (d > 9) { pet.x = me.x; pet.y = me.y; }
  pet.moving = d > .25;
  if (pet.moving) { const sp = Math.min(6.5, d * 4); pet.x += dx / d * sp * dt; pet.y += dy / d * sp * dt; if (Math.abs(dx) > .05) pet.face = dx > 0 ? 1 : -1; }
}

// ================= Interaktion =================
function interactables() {
  const out = [];
  if (scene === 'dungeon') {
    for (const c of dungeon.chests) out.push({ kind: 'chest', ref: c, x: c.x + .5, y: c.y + .6, label: chestReady(c) ? 'Öffnen' : 'Leer' });
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (OB[idx(x, y)] === O.PORTAL) out.push({ kind: 'exit', x: x + .5, y: y + .6, label: 'Dungeon verlassen' });
    return out;
  }
  for (const n of NPCS) out.push({ kind: n.kind, ref: n, x: n.x, y: n.y, label: { merchant: 'Handeln', smith: 'Schmieden', scout: 'Rasten', guard: 'Reden', travel: 'Fliegen', guild: 'Gilde', auction: 'Auktionshaus' }[n.kind] });
  for (const c of chests) out.push({ kind: 'chest', ref: c, x: c.x + .5, y: c.y + .6, label: chestReady(c) ? 'Öffnen' : 'Leer' });
  for (const s of SHRINES) out.push({ kind: 'shrine', ref: s, x: s.x + .5, y: s.y + 1, label: 'Beten' });
  for (const s of SIGNS) out.push({ kind: 'sign', ref: s, x: s.x + .5, y: s.y + 1, label: 'Lesen' });
  for (const d of DUNGEONS) out.push({ kind: 'dungeon', ref: d, x: d.x + .5, y: d.y + 1.2, label: `${d.name} betreten` });
  return out;
}
function nearestInteract() {
  let best = null, bd = 1.7;
  for (const it of interactables()) { const d = Math.hypot(it.x - me.x, it.y - me.y); if (d < bd) { bd = d; best = it; } }
  return best;
}
function doInteract(it) {
  if (!it || me.dead) return;
  if (it.kind === 'chest') openChest(it.ref);
  else if (it.kind === 'exit') leaveDungeon();
  else if (it.kind === 'dungeon') enterDungeon(it.ref);
  else if (it.kind === 'merchant') { modalNpc = it.ref; openModal('shop'); }
  else if (it.kind === 'smith') { modalNpc = it.ref; openModal('smith'); }
  else if (it.kind === 'travel' || it.kind === 'guild' || it.kind === 'auction') { modalNpc = it.ref; openModal(it.kind); }
  else if (it.kind === 'scout') {
    const c = CAMPS[it.ref.camp];
    me.hp = ST.maxHp; me.mp = ST.maxMp; me.camp = it.ref.camp;
    effects.push({ k: 'heal', x: me.x, y: me.y, t: performance.now() });
    toast(`${c.name}: Du rastest am Feuer. Fällst du, wachst du hier auf.`); addSys(`${it.ref.name}: „${pick(it.ref.lines)}“`); sfx.drink(); dirty();
  }
  else if (it.kind === 'shrine') {
    const used = shrineUsed[it.ref.i];
    if (used && performance.now() - used < 300000) { toast(`Der Schrein sammelt noch Kraft. Noch ${Math.ceil((300000 - (performance.now() - used)) / 60000)} Min.`); return; }
    shrineUsed[it.ref.i] = performance.now(); me.buffUntil = performance.now() + 90000; me.mp = ST.maxMp;
    effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '120,230,255' });
    toast('Segen der Ahnen: +25 % Angriff für 90 Sekunden, Mana voll.'); sfx.shrine();
  }
  else if (it.kind === 'sign') toast(it.ref.text);
  else { const q = questDef(me.quest.i); toast(`Brann: „${q.text}“`); addSys(`Hauptmann Brann: ${q.text} (${me.quest.n}/${q.n})`); }
}

// ================= Bewegung =================
function findPath(tx, ty) {
  const sx = Math.floor(me.x), sy = Math.floor(me.y);
  if (!walkable(tx, ty)) return [];
  const prev = new Map(), q = [sy * MW + sx]; prev.set(q[0], -1); let head = 0;
  while (head < q.length && prev.size < 7000) {
    const k = q[head++], x = k % MW, y = (k / MW) | 0;
    if (x === tx && y === ty) { const out = []; let c = k; while (c !== -1 && c !== q[0]) { out.unshift({ x: c % MW, y: (c / MW) | 0 }); c = prev.get(c); } return out; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, nk = ny * MW + nx;
      if (!inB(nx, ny) || prev.has(nk) || !walkable(nx, ny)) continue;
      prev.set(nk, k); q.push(nk);
    }
  }
  return [];
}
const SPEED = 4.4;
function dismount() { if (me.riding) { me.riding = false; sendPresence(); } }
function toggleRide() {
  if (!me.horse) { toast('Händlerin Mira verkauft ein Pferd.'); return; }
  if (scene !== 'world') { toast('Im Dungeon kannst du nicht reiten.'); return; }
  if (me.dead) return; me.riding = !me.riding; if (me.riding) sfx.neigh(); sendPresence();
}
function addTele(x, y, r, ms, dmg, t, real) {
  const now = performance.now(); teles.push({ x, y, r, at: now + ms, born: now, dmg, t, real });
  if (real && scene === 'world') send('fx', { k: 'tele', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r, ms });
  if (Math.hypot(x - me.x, y - me.y) < r + 3) sfx.tele();
}
function resolveTeles(now) {
  for (let i = teles.length - 1; i >= 0; i--) {
    const t = teles[i]; if (now < t.at) continue; teles.splice(i, 1);
    effects.push({ k: 'boom', x: t.x, y: t.y, t: now }); effects.push({ k: 'frost', x: t.x, y: t.y, t: now, red: true });
    if (Math.hypot(t.x - me.x, t.y - me.y) < t.r + 4) shake(6, 220);
    if (!t.real) continue;
    if (!me.dead && Math.hypot(t.x - me.x, t.y - me.y) < t.r) takeDamage(t.dmg, t.t);
    if (scene === 'world') for (const [peer, p] of peers) if (!p.dg && !p.dead && Math.hypot(t.x - p.tx, t.y - p.ty) < t.r) send('mhit', { to: peer, d: t.dmg, t: t.t });
  }
}
let lastSent = 0, lastSentKey = '', lastStep = 0;
function step(dt, now) {
  DI = dayInfo();
  let vx = 0, vy = 0, mag = 1;
  if (!me.dead) {
    if (keys.has('left')) vx -= 1; if (keys.has('right')) vx += 1; if (keys.has('up')) vy -= 1; if (keys.has('down')) vy += 1;
    if (joy && Math.hypot(joy.dx, joy.dy) > .18) { vx = joy.dx; vy = joy.dy; mag = Math.min(1, Math.hypot(vx, vy) * 1.25); }
    if (TP.on && (vx || vy)) [vx, vy] = TP.move(vx, vy);
    if (vx || vy) { path = []; pendingInteract = null; if (target != null && !attackHeld) target = null; }
    else if (target != null) {
      const m = findMon(target);
      if (!m) target = null;
      else {
        const dx = m.x - me.x, dy = m.y - me.y, d = Math.hypot(dx, dy);
        if (d > .01) me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2);
        if (d > (BOSS(m.t) ? 2.0 : 1.1)) { vx = dx / d; vy = dy / d; } else attack(now);
        if (d > 14) target = null;
      }
    } else if (path.length) {
      const n = path[0], tx = n.x + .5, ty = n.y + .5, dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy);
      if (d < .12) path.shift(); else { vx = dx / d; vy = dy / d; }
    }
    if (attackHeld) { if (target == null) { const m = nearestMonster(1.6); if (m) { const dx = m.x - me.x, dy = m.y - me.y; if (!vx && !vy) me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); } } attack(now); }
    if (pendingInteract && Math.hypot(pendingInteract.x - me.x, pendingInteract.y - me.y) < 1.5) { const it = pendingInteract; pendingInteract = null; path = []; vx = vy = 0; doInteract(it); }
  }
  if (now < me.dashUntil && !me.dead) {
    const nx = me.x + me.dashX * 13 * dt, ny = me.y + me.dashY * 13 * dt;
    if (canStand(nx, me.y)) me.x = nx; if (canStand(me.x, ny)) me.y = ny;
    if (Math.random() < .8) effects.push({ k: 'ghost', x: me.x, y: me.y, t: now, dir: me.dir });
    me.moving = true;
  } else {
    const len = Math.hypot(vx, vy);
    me.moving = len > 0;
    if (len) {
      vx /= len; vy /= len;
      const spd = SPEED * CB.spd * (me.riding ? 1.75 * (window.MOUNT_SPD || 1) : 1);
      const nx = me.x + vx * spd * mag * dt, ny = me.y + vy * spd * mag * dt;
      if (canStand(nx, me.y)) me.x = nx;
      if (canStand(me.x, ny)) me.y = ny;
      if (target == null && !attackHeld) me.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 1 : 3) : (vy > 0 ? 0 : 2);
      else if (attackHeld && target == null) me.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 1 : 3) : (vy > 0 ? 0 : 2);
      if (now - lastStep > 260) { lastStep = now; effects.push({ k: 'dust', x: me.x, y: me.y, t: now }); }
    }
  }
  if (!me.dead) {
    const safe = inSafe(me.x, me.y);
    const rate = safe ? .15 : (now - lastHurt > 6000 ? .03 : 0) + (now < me.hotUntil ? .04 : 0);
    if (rate && me.hp < ST.maxHp) me.hp = Math.min(ST.maxHp, me.hp + ST.maxHp * rate * dt);
    me.mp = Math.min(ST.maxMp, me.mp + (safe ? 8 : 2.4) * CB.mpr * dt);
    pickDrops(now, dt);
  }
  for (const p of peers.values()) {
    const ox = p.x, oy = p.y, k = Math.min(1, dt * 10);
    p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; p.moving = Math.hypot(p.x - ox, p.y - oy) > .002;
    if (p.pet) { const tx = p.x - 1, ty = p.y + .2, d = Math.hypot(tx - p.px, ty - p.py); if (d > 8) { p.px = tx; p.py = ty; } p.pmoving = d > .25; if (p.pmoving) { p.px += (tx - p.px) * Math.min(1, dt * 4); p.py += (ty - p.py) * Math.min(1, dt * 4); p.pface = tx > p.px ? 1 : -1; } }
  }
  if (scene === 'world' && !isHost) for (const d of disp.values()) { const k = Math.min(1, dt * 8); d.x += (d.tx - d.x) * k; d.y += (d.ty - d.y) * k; }
  if (now - lastElect > 1000) { lastElect = now; elect(); }
  if (scene === 'world' && isHost) hostTick(dt, now);
  if (scene === 'dungeon') dungeonTick(dt, now);
  updateProjs(dt, now);
  resolveTeles(now);
  petTick(dt, now);
  if (room && scene === 'world') {
    if (now - lastSent > 90) { const key = `${me.x.toFixed(2)},${me.y.toFixed(2)},${me.dir},${Math.round(me.hp)}`; if (key !== lastSentKey) { lastSentKey = key; lastSent = now; sendPresence(); } }
    if (now - lastHb > 1000) { lastHb = now; room.presence({ hb: (hb = (hb + 1) % 100000) }).catch(() => {}); }
  }
  lifeTick(dt, now);
  zoneTick(now);
  if (now < shakeUntil) { shakeX = (Math.random() - .5) * 2 * shakeAmp; shakeY = (Math.random() - .5) * 2 * shakeAmp; } else { shakeX = shakeY = 0; shakeAmp = 0; }
}
function sendPresence() {
  if (!room) return;
  room.presence({ v: 2, x: Math.round(me.x * 100) / 100, y: Math.round(me.y * 100) / 100, d: me.dir, n: me.nick, c: me.color, l: ST.lvl,
    hp: Math.round(clamp(me.hp / ST.maxHp, 0, 1) * 100), ...gearLook(), a: me.eq.a ? me.eq.a.t : 0, w: me.eq.w ? me.eq.w.t : 0, s: me.eq.s ? me.eq.s.t : 0, sw: me.swing, dd: me.dead ? 1 : 0, pt: me.pet ? 1 : 0, rd: me.riding ? 1 : 0, wa: Math.round(me.whirlAt) % 100000 }).catch(() => {});
}

// ================= Lebendige Welt =================
let lastCritter = 0, lastFish = 0, lastBirds = 0, lastSmoke = 0, lastForge = 0;
function zoneAt(x, y) {
  if (scene === 'dungeon') return { key: 'dungeon', title: dungeon.def.name, sub: dungeon.cleared ? 'Abgeschlossen' : 'Finde und besiege den Boss', b: 0 };
  if (inVillage(x, y)) return { key: 'village', title: 'Dorf Glimmerholm', sub: 'Ein sicherer Ort', b: 0 };
  const c = inCamp(x, y); if (c >= 0) return CAMPS[c].town ? { key: 'village', title: CAMPS[c].name, sub: CAMPS[c].sub, b: CAMPS[c].b, town: c } : { key: 'camp', title: CAMPS[c].name, sub: 'Rastplatz am Lagerfeuer', b: CAMPS[c].b };
  const b = biome[clamp(Math.floor(y), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1)];
  return { key: 'b' + b, title: ZONE_NAMES[b], sub: ZONE_SUB[b], b };
}
let zoneShown = '', zoneCand = '', zoneSince = 0, bannerTimer = 0;
function zoneTick(now) {
  const z = zoneAt(me.x, me.y);
  curZoneKey = z.key === 'village' ? 'village' : z.key === 'camp' ? 'camp' : z.key === 'dungeon' ? 'dungeon' : z.b; curBiome = z.b;
  const key = z.key + z.title;
  if (key !== zoneCand) { zoneCand = key; zoneSince = now; }
  if (key !== zoneShown && now - zoneSince > 400) {
    zoneShown = key;
    document.getElementById('bannerTitle').textContent = z.title; document.getElementById('bannerSub').textContent = z.sub;
    const bn = document.getElementById('banner'); bn.classList.add('show'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => bn.classList.remove('show'), 2600);
    if (z.key.startsWith('b') && z.b < 20 && !(me.zones & (1 << z.b))) {
      me.zones |= 1 << z.b; const xp = 40 * (z.b + 1);
      setTimeout(() => { toast(`Neues Gebiet entdeckt: ${z.title}. +${xp} EP`); gainXp(xp); }, 900);
    }
  }
}
function spawnPart(k, x, y, extra) { if (parts.length > 220) return; parts.push(Object.assign({ k, x, y, vx: 0, vy: 0, t0: performance.now(), life: 4, seed: Math.random() }, extra)); }
function lifeTick(dt, now) {
  const cam = camera(), s = cam.s;
  const vx0 = cam.cx / s, vy0 = cam.cy / s, vwT = vw / s, vhT = vh / s;
  const rx = () => vx0 + Math.random() * vwT, ry = () => vy0 + Math.random() * vhT;
  const chance = r => Math.random() < r * dt;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i], age = (now - p.t0) / 1000;
    if (age > p.life) { parts.splice(i, 1); continue; }
    if (p.k === 'butterfly') { p.vx = clamp(p.vx + (Math.random() - .5) * 6 * dt, -1.2, 1.2); p.vy = clamp(p.vy + (Math.random() - .5) * 6 * dt, -1, 1); }
    else if (p.k === 'firefly' || p.k === 'wisp') { p.vx = clamp(p.vx + (Math.random() - .5) * 2 * dt, -.5, .5); p.vy = clamp(p.vy + (Math.random() - .5) * 2 * dt, -.5, .5); }
    else if (p.k === 'spark' || p.k === 'drip') p.vy += 6 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  if (scene === 'dungeon') {
    const th = dungeon.def.theme;
    if (th === 'cave' && chance(3)) spawnPart('drip', rx(), vy0 + Math.random() * vhT * .5, { life: 1.2 });
    if (th === 'crypt' && chance(2)) spawnPart('wisp', rx(), ry(), { life: 7, glow: 1.1 });
    if (th === 'magma' && chance(9)) spawnPart('ember', rx(), vy0 + vhT * (.4 + Math.random() * .6), { vx: rnd(-.3, .3), vy: -rnd(.8, 1.8), life: 3.5, glow: .5 });
    if (chance(1.5)) spawnPart('mote', rx(), ry(), { vx: rnd(-.1, .1), vy: rnd(-.1, .1), life: 5 });
    if (critters.length < 4 && th !== 'magma' && chance(.5)) { const x = rx(), y = ry(); critters.push({ k: 'bat', x, y, vx: rnd(-2, 2), vy: rnd(-1, 1), face: 1, until: now + 1500, moving: true, flee: false, fly: true, flyAt: now, seed: Math.random(), bat: true }); }
    for (let i = critters.length - 1; i >= 0; i--) { const c = critters[i]; c.x += c.vx * dt; c.y += c.vy * dt; if (now > c.until) { c.vx = rnd(-2.5, 2.5); c.vy = rnd(-1.2, 1.2); c.until = now + rnd(600, 1500); } c.face = c.vx > 0 ? 1 : -1; if (Math.hypot(c.x - me.x, c.y - me.y) > 18) critters.splice(i, 1); }
    return;
  }
  const b = curBiome, night = DI.night, rain = raining() && b !== BI.DESERT && b !== BI.LAIR && b !== BI.VULKAN && b !== BI.DUNES;
  if (b === BI.FOREST && chance(5)) spawnPart('leaf', rx(), vy0 + Math.random() * vhT * .6, { vx: rnd(.3, .9), vy: rnd(.5, 1), life: 6, col: pick(['#d9822b', '#c9a03a', '#5f9a40', '#a8562a']) });
  if ((b === BI.MEADOW || curZoneKey === 'village') && !night && !rain && chance(.8)) spawnPart('butterfly', rx(), ry(), { life: 10, col: pick(['#f3d34a', '#f07aa0', '#ffffff', '#7ab8f0', '#f39c12']) });
  if (b === BI.MEADOW && !night && chance(2)) spawnPart('pollen', rx(), ry(), { vx: rnd(-.2, .2), vy: -rnd(.1, .3), life: 5 });
  if (night && (b === BI.MEADOW || b === BI.FOREST || b === BI.SWAMP) && !rain && chance(3)) spawnPart('firefly', rx(), ry(), { life: 8, glow: .8 });
  if (b === BI.DESERT && chance(7)) spawnPart('dust', vx0 - 1, ry(), { vx: rnd(3, 6), vy: rnd(-.2, .2), life: vwT / 4 + 1 });
  if (b === BI.LAIR && chance(9)) spawnPart('ember', rx(), vy0 + vhT * (.4 + Math.random() * .6), { vx: rnd(-.3, .3), vy: -rnd(.8, 1.8), life: 3.5, glow: .5 });
  if (b === BI.RUINS && night && chance(.6)) spawnPart('wisp', rx(), ry(), { life: 9, glow: 1.4 });
  if (b === BI.SWAMP && chance(1.5)) spawnPart('bubble', rx(), ry(), { life: 1.2 });
  if (now - lastSmoke > 260) {
    lastSmoke = now;
    for (const [hx, hy] of HOUSES) if (Math.abs(hx - me.x) < 30 && Math.abs(hy - me.y) < 24) spawnPart('smoke', hx + 2.27 + rnd(-.1, .1), hy - 1, { vx: rnd(.05, .3), vy: -rnd(.5, .8), life: 3 });
    for (const L of lights) if (L.fire && Math.abs(L.x - me.x) < 30 && Math.abs(L.y - me.y) < 24 && Math.random() < .6) spawnPart('smoke', L.x + rnd(-.1, .1), L.y - .6, { vx: rnd(-.1, .2), vy: -rnd(.6, .9), life: 2.4 });
  }
  if (now - lastForge > 1600) {
    lastForge = now;
    const a = NPCS[2];
    if (Math.hypot(a.x - me.x, a.y - me.y) < 14) { for (let k = 0; k < 7; k++) spawnPart('spark', CX - 3.5, CY + 2.3, { vx: rnd(-1.5, 1.5), vy: -rnd(1, 2.5), life: .6, glow: .3 }); if (Math.hypot(a.x - me.x, a.y - me.y) < 7) sfx.clang(); }
  }
  if (now - lastCritter > 500) {
    lastCritter = now;
    if (critters.length < 9) {
      const x = Math.floor(vx0 - 3 + Math.random() * (vwT + 6)), y = Math.floor(vy0 - 3 + Math.random() * (vhT + 6));
      if (walkable(x, y) && !inSafe(x + .5, y + .5) && Math.hypot(x - me.x, y - me.y) > 5) {
        const bb = biome[idx(x, y)];
        const k = bb === BI.MEADOW ? 'rabbit' : bb === BI.FOREST ? (Math.random() < .5 ? 'deer' : 'rabbit') : bb === BI.DESERT ? 'lizard' : bb === BI.SWAMP ? 'frog' : bb === BI.RUINS ? 'crow' : null;
        if (k) critters.push({ k, x: x + .5, y: y + .5, vx: 0, vy: 0, face: Math.random() < .5 ? 1 : -1, until: 0, moving: false, flee: false, fly: false, flyAt: 0, seed: Math.random() });
      }
    }
  }
  for (let i = critters.length - 1; i >= 0; i--) {
    const c = critters[i], dme = Math.hypot(c.x - me.x, c.y - me.y);
    if (dme > 26 || (c.fly && now - c.flyAt > 2500)) { critters.splice(i, 1); continue; }
    if (!c.flee && dme < (c.k === 'deer' ? 4.5 : 3)) {
      c.flee = true; const dx = c.x - me.x, dy = c.y - me.y, d = Math.hypot(dx, dy) || 1, sp = { rabbit: 5, deer: 6, lizard: 4.5, frog: 2.5, crow: 0 }[c.k];
      if (c.k === 'crow') { c.fly = true; c.flyAt = now; c.vx = dx / d * 4; c.vy = dy / d * 2 - 1; } else { c.vx = dx / d * sp; c.vy = dy / d * sp; }
      c.until = now + 1600;
    }
    if (now > c.until) {
      c.flee = false;
      if (Math.random() < .5) { const a = Math.random() * 6.28, sp = c.k === 'deer' ? 1.2 : 1.6; c.vx = Math.cos(a) * sp; c.vy = Math.sin(a) * sp; c.until = now + rnd(300, 900); }
      else { c.vx = c.vy = 0; c.until = now + rnd(800, 2500); }
    }
    c.moving = Math.abs(c.vx) + Math.abs(c.vy) > .01;
    if (c.vx) c.face = c.vx > 0 ? 1 : -1;
    const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt;
    if (c.fly) { c.x = nx; c.y = ny; }
    else { if (canStand(nx, c.y, .2) && !inSafe(nx, c.y)) c.x = nx; else c.vx = 0; if (canStand(c.x, ny, .2) && !inSafe(c.x, ny)) c.y = ny; else c.vy = 0; }
  }
  if (now - lastBirds > 18000 && !DI.night && !raining()) {
    lastBirds = now + Math.random() * 10000;
    const n = rint(3, 6), dir = Math.random() < .5 ? 1 : -1, y0 = vy0 + Math.random() * vhT, x0 = dir > 0 ? vx0 - 2 : vx0 + vwT + 2;
    for (let k = 0; k < n; k++) birds.push({ x: x0 - dir * k * .8, y: y0 + (k % 2 ? 1 : -1) * k * .4, vx: dir * rnd(5, 6), vy: rnd(-.6, .6), t0: now, seed: Math.random() });
  }
  for (let i = birds.length - 1; i >= 0; i--) { const bd = birds[i]; bd.x += bd.vx * dt; bd.y += bd.vy * dt; if (now - bd.t0 > 12000) birds.splice(i, 1); }
  if (now - lastFish > 1400) {
    lastFish = now;
    for (let tries = 0; tries < 12; tries++) {
      const x = Math.floor(rx()), y = Math.floor(ry());
      if (gAt(x, y) === G.WATER && gAt(x + 1, y) === G.WATER && gAt(x - 1, y) === G.WATER) { effects.push({ k: 'fish', x: x + .5, y: y + .5, t: now, dir: Math.random() < .5 ? 1 : -1 }); if (Math.hypot(x - me.x, y - me.y) < 8) sfx.splash(); break; }
    }
  }
  for (const v of villagers) {
    if (v.pause > now) v.moving = false;
    else { v.t += v.spd * dt; v.moving = true; if (Math.random() < .002) v.pause = now + rnd(1500, 4000); }
    const [x, y, dx] = routePos(v.t); v.x = x; v.y = y; if (Math.abs(dx) > .1) v.face = dx > 0 ? 1 : -1;
    if (Math.hypot(v.x - me.x, v.y - me.y) < 2.4 && now - v.said > 14000) { v.said = now; v.pause = now + 3500; bubbles.set('v' + v.name, { text: pick(VILLAGER_LINES), until: now + 5000 }); }
  }
  for (const n of NPCS) {
    if (!n.said) n.said = 0;
    if (n.lines && n.lines.length && Math.hypot(n.x - me.x, n.y - me.y) < 2.6 && now - n.said > 16000) { n.said = now; bubbles.set('n' + n.id, { text: pick(n.lines), until: now + 4500 }); }
  }
  for (const c of chickens) {
    if (now > c.until) { c.until = now + rnd(800, 2600); if (Math.random() < .5) { c.tx = CX + 10 + rnd(-3, 3); c.ty = CY + 4.5 + rnd(-2, 2); } else c.peck = now + 500; }
    const fleeD = Math.hypot(c.x - me.x, c.y - me.y);
    let tx = c.tx, ty = c.ty, sp = 1.3;
    if (fleeD < 1.5) { tx = c.x + (c.x - me.x) * 2; ty = c.y + (c.y - me.y) * 2; sp = 3.5; }
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    c.moving = d > .15;
    if (c.moving) { const nx = c.x + dx / d * sp * dt, ny = c.y + dy / d * sp * dt; if (canStand(nx, c.y, .2) && inVillage(nx, c.y)) c.x = nx; if (canStand(c.x, ny, .2) && inVillage(c.x, ny)) c.y = ny; c.face = dx > 0 ? 1 : -1; }
  }
}
