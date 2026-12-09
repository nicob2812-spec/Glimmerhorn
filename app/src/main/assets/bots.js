'use strict';
// ================= MMO-Gefühl (App, offline) =================
// Simulierte Mitspieler: laufen herum, jagen Monster, sterben, steigen auf und schreiben im Weltchat.
const BOT_NAMES = ['Drachenherz', 'Lyra', 'xXSchattenXx', 'Bjoern92', 'Feuerfaust', 'Kalle', 'Nachtklinge', 'Toni_HD', 'Eisenmaid', 'Grimbart',
  'Pixelpaul', 'Sturmwind', 'HexeHilde', 'RitterRudi', 'Lenny', 'Wolfsblut', 'Silberpfeil', 'Mausi', 'DerBaron', 'Kräuterkai', 'Funkenflug', 'Jule',
  'Schildmaid', 'OrkSchreck', 'Nebelfuchs', 'Tobi2010', 'Morgentau', 'Klingenkarl', 'Sonnja', 'Zwergenbart', 'Elfenlied', 'Rostritter', 'Knappe_Kevin'];
const BOT_GUILDS = ['Glut', 'Eiche', 'Mond', 'Rabe', null, null];
const BOT_N = 18;
const BOT_SPEED = 3.4;
const botState = [];   // Laufzeitdaten, parallel zu peers 'bot*'
let botSaveAt = 0;

function botWalk(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !GBLOCK.has(ground[y * W + x]) && ODECO.has(obj[y * W + x]); }
function botStand(x, y) { const R = .25; return botWalk(Math.floor(x - R), Math.floor(y - R)) && botWalk(Math.floor(x + R), Math.floor(y - R)) && botWalk(Math.floor(x - R), Math.floor(y + R)) && botWalk(Math.floor(x + R), Math.floor(y + R)); }
function botPath(sx, sy, tx, ty) {
  sx = Math.floor(sx); sy = Math.floor(sy);
  if (!botWalk(tx, ty) || !botWalk(sx, sy)) return null;
  const prev = new Int32Array(W * H).fill(-2), q = new Int32Array(W * H); let head = 0, tail = 0;
  const s0 = sy * W + sx, goal = ty * W + tx; q[tail++] = s0; prev[s0] = -1;
  while (head < tail) {
    const k = q[head++];
    if (k === goal) { const out = []; let c = k; while (c !== s0 && c >= 0) { out.push({ x: c % W + .5, y: ((c / W) | 0) + .5 }); c = prev[c]; } return out.reverse(); }
    const x = k % W, y = (k / W) | 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
      if (!botWalk(nx, ny)) continue; const nk = ny * W + nx; if (prev[nk] !== -2) continue;
      prev[nk] = k; q[tail++] = nk;
    }
  }
  return null;
}
const botTier = l => l < 4 ? 0 : l < 8 ? 1 : l < 12 ? 2 : 3;
function botRandomVillageSpot() {
  const c = Math.random() < .55 ? { x: CX, y: CY, r: SAFE_R - 2.5 } : (t => ({ x: t.x, y: t.y, r: 6 }))(pick(TOWNS));
  for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, r = Math.random() * c.r, x = Math.floor(c.x + Math.cos(a) * r), y = Math.floor(c.y + Math.sin(a) * r); if (botWalk(x, y)) return { x, y }; }
  return { x: CX, y: CY + 3 };
}
function botHuntSpot(lvl) {
  const tier = botTier(lvl), list = spawns.map((s, i) => ({ s, i })).filter(o => !BOSS(o.s.t) && MT[o.s.t].tier === tier);
  const o = list.length ? pick(list) : pick(spawns.map((s, i) => ({ s, i })).filter(o => !BOSS(o.s.t)));
  for (let k = 0; k < 12; k++) { const x = Math.floor(o.s.x + rnd(-2.5, 2.5)), y = Math.floor(o.s.y + rnd(-2.5, 2.5)); if (botWalk(x, y)) return { x, y }; }
  return { x: Math.floor(o.s.x), y: Math.floor(o.s.y) };
}

// ---------- Profile (bleiben zwischen den Sitzungen gleich) ----------
function botProfiles() {
  let list = local.get('bots');
  if (!Array.isArray(list) || list.length !== BOT_N) {
    const names = [...BOT_NAMES].sort(() => Math.random() - .5);
    list = Array.from({ length: BOT_N }, (_, i) => {
      const lvl = Math.random() < .5 ? rint(1, 6) : rint(5, 16);
      let xp = 0; for (let l = 1; l < lvl; l++) xp += xpNeed(l);
      return { nick: names[i], color: pick(COLORS), xp, kills: rint(0, 40) * lvl, pet: Math.random() < .25, horse: lvl > 6 && Math.random() < .6, guild: pick(BOT_GUILDS) };
    });
  }
  // Während du weg warst, haben die anderen weitergespielt.
  const away = Date.now() - (Number(local.get('botsAt')) || Date.now());
  if (away > 60000) for (const b of list) { const h = Math.min(48, away / 3600000); if (Math.random() < .7) { b.xp += Math.round(h * rnd(30, 140) * (1 + lvlInfo(b.xp).l * .4)); b.kills += Math.round(h * rnd(2, 12)); } }
  return list;
}
function botSave() {
  const list = botState.map(b => ({ nick: b.nick, color: b.color, xp: Math.round(b.xp), kills: b.kills, pet: b.pet, horse: b.horse, guild: b.guild || null }));
  local.set('bots', list); local.set('botsAt', Date.now());
}

// ---------- Erzeugen ----------
// Sichtbare Zusatz-Ausrüstung der Mitspieler (Helm, Beine, Schuhe, Handschuhe, Umhang)
function botLook(i, t) { const H = k => hash(i * 97 + k * 13 + 5), pick = k => H(k) < .25 ? undefined : clamp(t + (H(k + 9) < .3 ? -1 : H(k + 9) > .85 ? 1 : 0), 0, 6); return { h: pick(1), l: pick(2), f: pick(3), g: pick(4), c: H(6) < .45 ? undefined : clamp(Math.floor(H(7) * 7), 0, 6) }; }
function botGear(lvl) { const t = clamp(Math.floor((lvl - 1) / 4), 0, 6); return { a: t, w: clamp(t + (lvl % 3 === 0 ? 1 : 0), 0, 6), s: t }; }
function botMaxHp(lvl) { return 60 + (lvl - 1) * 12 + Math.floor((lvl - 1) / 4) * 14; }
function spawnBots() {
  const profiles = botProfiles();
  profiles.forEach((pr, i) => {
    const id = 'bot' + i, lvl = lvlInfo(pr.xp).l, g = botGear(lvl);
    const inTown = i < 6 || Math.random() < .2;
    const pos = inTown ? botRandomVillageSpot() : botHuntSpot(lvl);
    const st = { id, nick: pr.nick, color: pr.color, xp: pr.xp, kills: pr.kills, pet: pr.pet, horse: pr.horse, guild: pr.guild, lvl,
      x: pos.x + .5, y: pos.y + .5, mode: inTown ? 'town' : 'hunt', until: performance.now() + rnd(5000, inTown ? 40000 : 120000), path: null, goal: null,
      hp: botMaxHp(lvl), maxHp: botMaxHp(lvl), dead: false, respawnAt: 0, atkAt: 0, potAt: 0, tgt: null, idleUntil: 0, dir: 0, stuck: 0 };
    botState.push(st);
    peers.set(id, { tx: st.x, ty: st.y, x: st.x, y: st.y, px: st.x - 1, py: st.y, dir: 0, nick: pr.nick, color: pr.color, lvl, hpPct: 100, a: g.a, w: g.w, s: g.s, ...botLook(i, g.a),
      dead: false, pet: pr.pet, dg: 0, rd: false, sw: 0, wa: null, swingAt: -1e9, whirlAt: -1e9, moving: false, seed: Math.random() * 9, bot: true });
  });
}

// ---------- Verhalten ----------
function botGoto(b, x, y) { b.goal = { x, y }; b.path = botPath(b.x, b.y, x, y); if (!b.path) b.goal = null; }
function botStep(b, tx, ty, spd, dt) {
  const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy); if (d < .05) return true;
  const st = Math.min(d, spd * dt), nx = b.x + dx / d * st, ny = b.y + dy / d * st;
  if (botStand(nx, ny)) { b.x = nx; b.y = ny; b.stuck = 0; }
  else if (botStand(nx, b.y)) { b.x = nx; b.stuck++; } else if (botStand(b.x, ny)) { b.y = ny; b.stuck++; } else b.stuck += 3;
  b.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2);
  return d <= st + .02;
}
function botFollowPath(b, dt, spd) {
  if (!b.path || !b.path.length) return true;
  const n = b.path[0];
  if (botStep(b, n.x, n.y, spd, dt)) b.path.shift();
  if (b.stuck > 40) { b.stuck = 0; if (b.goal) botGoto(b, b.goal.x, b.goal.y); if (!b.path) { const p = botRandomVillageSpot(); b.x = p.x + .5; b.y = p.y + .5; } }
  return !b.path || !b.path.length;
}
function botFindMonster(b, now) {
  let best = null, bd = 9;
  const playerNear = Math.hypot(me.x - b.x, me.y - b.y) < 20;
  for (const m of M.values()) {
    if (m.dead || m.returning) continue;
    if (m.target === myPeer) continue; // Kein Beuteklau bei deinem Kampf
    if (BOSS(m.t) && (playerNear || b.lvl < (m.t === 7 ? 7 : 16))) continue;
    if (MT[m.t].tier > botTier(b.lvl) + 1) continue;
    const d = Math.hypot(m.x - b.x, m.y - b.y); if (d < bd) { bd = d; best = m; }
  }
  return best;
}
function botAtk(b) { const g = botGear(b.lvl); return (6 + (b.lvl - 1) * 2 + 4 + g.w * 6) * .55; }
function botTick(b, p, dt, now) {
  if (b.dead) {
    if (now >= b.respawnAt) { const s = botRandomVillageSpot(); b.x = s.x + .5; b.y = s.y + .5; b.dead = false; b.hp = b.maxHp; b.mode = 'town'; b.until = now + rnd(15000, 40000); b.path = null; p.x = b.x; p.y = b.y; }
    return;
  }
  if (now >= b.potAt && b.hp < b.maxHp * .35) { b.hp = Math.min(b.maxHp, b.hp + b.maxHp * .5); b.potAt = now + 14000; effects.push({ k: 'heal', x: b.x, y: b.y, t: now }); }
  if (inSafe(b.x, b.y)) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * .1 * dt);
  let riding = false;
  const wbOn = typeof wbAlive === 'function' && wbAlive();
  if (wbOn && b.lvl >= 5 && b.mode !== 'raid' && Math.random() < dt * .15) {
    b.mode = 'raid'; b.tgt = null; botGoto(b, Math.floor(WB_FIELD.x + rnd(-3, 3)), Math.floor(WB_FIELD.y + rnd(2, 4)));
    if (Math.random() < .25) setTimeout(() => botSay(b, pick(['bin auf dem Weg zum Titan', 'Titan! Wartet auf mich', 'omw'])), 600);
  }
  if (b.mode === 'raid') {
    const m = M.get(WB_SP);
    if (!wbOn || !m || m.dead) { b.mode = 'return'; const s = botRandomVillageSpot(); botGoto(b, s.x, s.y); if (!b.path) { b.mode = 'town'; b.until = now + 20000; } }
    else {
      riding = b.horse && Math.hypot(m.x - b.x, m.y - b.y) > 6;
      const d = Math.hypot(m.x - b.x, m.y - b.y);
      if (d > 2.2) { if (b.path && b.path.length && d > 5) botFollowPath(b, dt, BOT_SPEED * (riding ? 1.7 : 1)); else { botStep(b, m.x + Math.cos(b.seedA || (b.seedA = rnd(0, 6.28))) * 1.6, m.y + Math.sin(b.seedA) * 1.2, BOT_SPEED, dt); } }
      else if (now >= b.atkAt && scene === 'world') {
        b.atkAt = now + rnd(800, 1100); p.swingAt = now; b.dir = Math.abs(m.x - b.x) > Math.abs(m.y - b.y) ? (m.x > b.x ? 1 : 3) : (m.y > b.y ? 0 : 2);
        hostHit(WB_SP, Math.round(botAtk(b) * .35 * rnd(.8, 1.2)), b.id, false);
      }
    }
  } else if (b.mode === 'town') {
    if (now > b.until) { b.mode = 'travel'; const s = botHuntSpot(b.lvl); botGoto(b, s.x, s.y); if (!b.path) { b.mode = 'town'; b.until = now + 5000; } }
    else if (!b.path || !b.path.length) {
      if (now > b.idleUntil) { const npc = pick(NPCS.slice(0, 3)), s = Math.random() < .3 ? { x: Math.floor(npc.x), y: Math.floor(npc.y + 1.4) } : botRandomVillageSpot(); botGoto(b, s.x, s.y); b.idleUntil = now + rnd(4000, 14000); }
    } else botFollowPath(b, dt, BOT_SPEED * .55);
  } else if (b.mode === 'travel') {
    riding = b.horse;
    if (botFollowPath(b, dt, BOT_SPEED * (riding ? 1.7 : 1))) { b.mode = 'hunt'; b.until = now + rnd(60000, 200000); b.home = { x: b.x, y: b.y }; }
  } else if (b.mode === 'hunt') {
    if (now > b.until || b.hp < b.maxHp * .2) { b.mode = 'return'; const s = botRandomVillageSpot(); botGoto(b, s.x, s.y); b.tgt = null; if (!b.path) { b.x = s.x + .5; b.y = s.y + .5; b.mode = 'town'; b.until = now + rnd(15000, 50000); } }
    else if (scene === 'world') {
      let m = b.tgt != null ? M.get(b.tgt) : null;
      if (!m || m.dead) { m = botFindMonster(b, now); b.tgt = m ? m.sp : null; }
      if (m) {
        const d = Math.hypot(m.x - b.x, m.y - b.y);
        if (d > 14) b.tgt = null;
        else if (d > .85) { botStep(b, m.x, m.y, BOT_SPEED, dt); if (b.stuck > 30) { b.stuck = 0; b.tgt = null; } }
        else if (now >= b.atkAt) {
          b.atkAt = now + rnd(650, 950); p.swingAt = now; b.dir = Math.abs(m.x - b.x) > Math.abs(m.y - b.y) ? (m.x > b.x ? 1 : 3) : (m.y > b.y ? 0 : 2);
          if (Math.random() < .12 && b.lvl >= 3) { p.whirlAt = now; for (const o of M.values()) if (!o.dead && Math.hypot(o.x - b.x, o.y - b.y) < 2 && o.target !== myPeer) hostHit(o.sp, Math.round(botAtk(b) * 1.3), b.id, false); }
          else hostHit(m.sp, Math.round(botAtk(b) * rnd(.85, 1.15)), b.id, false);
          if (m.dead) botOnKill(b, m, now);
        }
      } else if (!b.path || !b.path.length) {
        if (now > b.idleUntil) { const h = b.home || { x: b.x, y: b.y }; const x = Math.floor(h.x + rnd(-5, 5)), y = Math.floor(h.y + rnd(-5, 5)); if (botWalk(x, y)) botGoto(b, x, y); b.idleUntil = now + rnd(1500, 5000); }
      } else botFollowPath(b, dt, BOT_SPEED * .6);
    }
  } else if (b.mode === 'return') {
    riding = b.horse;
    if (botFollowPath(b, dt, BOT_SPEED * (riding ? 1.7 : 1))) { b.mode = 'town'; b.until = now + rnd(15000, 60000); }
  }
  p.rd = riding; p.tx = b.x; p.ty = b.y; p.dir = b.dir; p.hpPct = Math.round(b.hp / b.maxHp * 100);
}
function botOnKill(b, m, now) {
  b.tgt = null; b.kills++;
  const before = b.lvl; b.xp += MT[m.t].xp * (m.elite ? 3 : 1); b.lvl = lvlInfo(b.xp).l;
  if (b.lvl > before) botLevelUp(b, now);
  if (BOSS(m.t)) setTimeout(() => botSay(b, pick(['EZ', 'Boss liegt!', 'Endlich, der hat Loot gedroppt', 'Wer hat noch Tränke? Fast gestorben xD'])), 1500);
}
function botLevelUp(b, now) {
  const p = peers.get(b.id); const g = botGear(b.lvl);
  b.maxHp = botMaxHp(b.lvl); b.hp = b.maxHp;
  if (p) { p.lvl = b.lvl; p.a = g.a; p.w = g.w; p.s = g.s; }
  effects.push({ k: 'pillar', x: b.x, y: b.y, t: now, col: '255,220,120' });
  if (Math.random() < .5) setTimeout(() => botSay(b, pick([`Stufe ${b.lvl}!`, `ding ${b.lvl}`, `endlich ${b.lvl} 🎉`.replace(' 🎉', '')])), 800);
  if (Math.random() < .5) setTimeout(() => { const o = pick(botState.filter(x => x !== b)); if (o) botSay(o, pick(['gz', 'gz!', `gz ${b.nick}`, 'glückwunsch'])); }, rnd(1800, 4000));
}
// Wenn ein Monster einen simulierten Spieler trifft
const _hostAttack = hostAttack;
hostAttack = function (tgt, dmg, m) {
  const b = botState.find(x => x.id === tgt.peer);
  if (!b) return _hostAttack(tgt, dmg, m);
  effects.push({ k: 'slash', x: b.x, y: b.y, t: performance.now() });
  const def = botGear(b.lvl).a * 4 + 2 + botGear(b.lvl).s * 3;
  b.hp -= Math.max(1, dmg - def * .5);
  if (b.hp <= 0 && !b.dead) {
    b.dead = true; b.respawnAt = performance.now() + 6000; b.tgt = null;
    const p = peers.get(b.id); if (p) { p.dead = true; p.hpPct = 0; }
    if (Math.random() < .4) setTimeout(() => botSay(b, pick(['lag!!', 'wtf', 'zu viele...', 'brb, rüste kurz auf', 'das war knapp... nicht'])), 1500);
  }
};

// ---------- Chat ----------
const BOT_CHAT = [
  'Suche Gruppe für die {dungeon}, wer kommt mit?', 'LFG {dungeon}, brauche noch 2', 'Wo spawnt der Schleimkönig?', 'Westlich vom Dorf, im Grünland',
  'VK {item}, {gold} Gold, PN', 'Kaufe {item}, zahle gut', 'Hat wer Tränke über?', 'Mira hat grad Heiltränke billig',
  'Der Aschedrache hat mich gerade one-hit xD', 'Wer ist schon Stufe 20?', 'Gilde {guild} sucht noch Leute, alle Stufen willkommen!',
  'Nachts geben Monster mehr Erfahrung, lohnt sich', 'Die Schreine geben einen guten Buff', 'Hat jemand die Truhe beim Lager im {zone} gefunden?',
  'gg', 'brb', 're', 'Ist der Server heute voll', 'Moin zusammen', 'n8 Leute', 'Hat wer Lust auf {zone}?', 'Mein Fuchs hat gerade einen Schleim gebissen haha',
  'Tipp: Der Wirbelschlag ist super gegen Wölfe', 'Im {zone} sind grad viele Champions unterwegs', 'Wer hat das Pferd schon? Lohnt sich voll',
  'Borin hat meine Klinge auf +3 geschmiedet', 'Legendär gedroppt!!! {item}', 'Spinnenhöhle solo geschafft 💪'.replace(' 💪', ''), 'Wo finde ich Orks?', 'Ganz außen am Rand der Insel',
];
const BOT_ITEMS = () => { const s = pick(ITEM_KINDS), t = rint(1, 6); return `${NAMES[s][t]} (${pick(['Selten', 'Episch', 'Legendär'])})`; };
function botFill(t) {
  return t.replace('{dungeon}', pick(DUNGEONS).name).replace('{item}', BOT_ITEMS()).replace('{gold}', String(rint(8, 90) * 10))
    .replace('{zone}', pick(ZONE_NAMES.slice(0, 5))).replace('{guild}', pick(BOT_GUILDS.filter(Boolean)));
}
function botSay(b, text) {
  if (!b) return;
  const nick = (b.guild ? `[${b.guild}] ` : '') + b.nick;
  if (scene === 'world' && Math.hypot(b.x - me.x, b.y - me.y) < 14) bubbles.set(b.id, { text, until: performance.now() + 6000 });
  addLog(nick, text);
}
let nextBotChat = performance.now() + 6000;
function botChatTick(now) {
  if (now < nextBotChat) return;
  nextBotChat = now + rnd(9000, 26000);
  const b = pick(botState); if (b && !b.dead) botSay(b, botFill(pick(BOT_CHAT)));
}
const BOT_REPLIES = [
  [/\b(hallo|hi|hey|moin|servus|huhu|na)\b/i, ['hey {p}!', 'moin', 'hi {p}', 'servus', 'na {p}, alles fit?']],
  [/drache|aschedrache/i, ['Der Drache ist im Nordosten im Aschehort. Erst ab Stufe 15 oder so', 'Nimm viele Tränke mit für den Drachen']],
  [/schleimk/i, ['Der Schleimkönig spawnt westlich vom Dorf', 'Der kommt alle paar Minuten wieder']],
  [/gruft|spinne|feuerschlund|dungeon/i, ['Spinnenhöhle ist im Süden, ab Stufe 3', 'Gruft der Ahnen ist im Westen, ab 7', 'Feuerschlund erst ab 12, ist hart']],
  [/gruppe|party|grp|mitkommen|wer kommt/i, ['bin dabei, wo treffen wir uns?', 'sry, bin gleich off', 'klar, komm zum Brunnen', 'wie viel Stufe bist du?']],
  [/pferd|reiten/i, ['Das Pferd gibts im Dorf beim Stall, lohnt sich', 'Mit Pferd bist du viel schneller unterwegs']],
  [/gold|geld|reich/i, ['Champions droppen gut Gold', 'Verkauf deinen Kram bei Mira']],
  [/gilde|guild/i, ['Komm zu {g}, wir helfen uns immer', 'Gilde {g} rekrutiert!']],
  [/danke|thx|ty/i, ['np', 'gerne!', 'kein ding']],
  [/\?$/, ['keine ahnung sry', 'frag mal im Dorf rum', 'gute Frage', 'glaub ja']],
  [/./, ['xD', 'haha', 'true', 'lol', 'same', 'gl hf', 'nice']],
];
function botReplyTo(text) {
  const n = Math.random() < .35 ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const rule = BOT_REPLIES.find(([re]) => re.test(text)); if (!rule) return;
    if (rule[0].source === '.' && Math.random() < .5) return;
    const b = pick(botState.filter(x => !x.dead));
    const g = b && b.guild ? b.guild : 'Glut';
    setTimeout(() => botSay(b, pick(rule[1]).replace('{p}', me.nick).replace('{g}', g)), rnd(1500, 4500) + k * 2500);
  }
}
document.getElementById('chatbar').addEventListener('submit', () => {
  const t = document.getElementById('chatInput').value.trim(); if (t && scene === 'world') botReplyTo(t);
}, true);

// Glückwünsche, wenn du aufsteigst oder einen Boss legst
const _gainXp = gainXp;
gainXp = function (n) {
  const before = ST.lvl; const r = _gainXp.apply(this, arguments);
  if (ST.lvl > before) { const k = rint(1, 3); for (let i = 0; i < k; i++) setTimeout(() => botSay(pick(botState), pick(['gz {p}!', 'gz', 'glückwunsch!', 'gz, weiter so', 'nice {p}']).replace('{p}', me.nick)), rnd(1200, 5000) + i * 1500); }
  return r;
};
const _handleKill = handleKill;
handleKill = function (msg) {
  const r = _handleKill.apply(this, arguments);
  if (msg && msg.by === myPeer && BOSS(msg.t)) setTimeout(() => botSay(pick(botState), pick([`stark ${me.nick}!`, 'wie hast du den solo geschafft?', 'respekt', 'was hat er gedroppt?'])), rnd(1500, 3500));
  return r;
};

// ---------- Online-Anzeige und Rangliste ----------
function fakeOnline() { const h = new Date().getHours(); const base = h >= 17 && h <= 23 ? 140 : h >= 7 ? 80 : 30; return base + Math.round(20 * Math.sin(Date.now() / 600000)) + BOT_N; }
renderOnline = function () {
  const dot = document.getElementById('connDot'); if (dot) dot.classList.add('on');
  document.getElementById('online').textContent = scene === 'dungeon' ? 'Im Dungeon' : `${fakeOnline()} Ritter online`;
};
const _renderRank = renderRank;
renderRank = function (body) {
  boardRows = [...botState.map(b => ({ id: b.id, nick: b.nick, lvl: b.lvl, score: b.xp, kills: b.kills })), { id: 'me', nick: me.nick, lvl: ST.lvl, score: me.xp, kills: me.kills }]
    .sort((a, b) => b.score - a.score).slice(0, 15);
  _renderRank(body);
};

// ---------- Hauptschleife ----------
let botLast = performance.now();
function botFrame(now) {
  requestAnimationFrame(botFrame);
  const dt = Math.min(.1, (now - botLast) / 1000); botLast = now;
  if (!document.getElementById('title').hidden) return;
  const world = scene === 'world';
  for (const b of botState) { const p = peers.get(b.id); if (!p) continue; p.dg = world ? 0 : 1; p.dead = b.dead; botTick(b, p, dt, now); }
  botChatTick(now);
  if (now - botSaveAt > 30000) { botSaveAt = now; botSave(); renderOnline(); }
}
spawnBots();
requestAnimationFrame(botFrame);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') botSave(); });
setTimeout(renderOnline, 500);
