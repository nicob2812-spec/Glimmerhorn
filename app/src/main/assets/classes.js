'use strict';
// ================= Klassen, Skilltree, Crafting, Begleiter (App-Ausbau 2) =================

// ---------- Klassen ----------
const CLASSES = {
  krieger: { name: 'Krieger', icon: 'sword', desc: 'Steht in der ersten Reihe. +20 % Leben, +2 Rüstung je 5 Stufen, Nahkampf +10 %, Wirbelschlag lädt schneller.',
    col: '#e5533f', skills: [
      ['eisen', 'Eisenhaut', '+6 % Leben und +2 Rüstung pro Rang.'],
      ['meister', 'Schwertmeister', '+6 % Angriff pro Rang.'],
      ['blut', 'Blutdurst', 'Heilt dich um 1,5 % des Schadens pro Rang.'],
      ['sturm', 'Wirbelsturm', 'Wirbelschlag lädt 12 % schneller pro Rang.'],
      ['stand', 'Standhaft', 'Heiltränke heilen 15 % mehr pro Rang.'],
      ['wut', 'Berserker', '+3 % Chance auf kritische Treffer pro Rang.'],
    ] },
  magier: { name: 'Magier', icon: 'fire', desc: 'Meister der Zauber. +30 % Mana, Zauberschaden +25 %, Mana lädt 50 % schneller.',
    col: '#6ea4ff', skills: [
      ['arkan', 'Arkane Macht', '+8 % Zauberschaden pro Rang.'],
      ['quell', 'Manaquell', '+10 % Mana und 15 % schnellere Manaladung pro Rang.'],
      ['feuer', 'Feuersturm', 'Feuerball lädt 12 % schneller pro Rang.'],
      ['eis', 'Eisige Seele', 'Frostnova lädt 12 % schneller pro Rang.'],
      ['heil', 'Heilkunst', 'Heilung lädt 12 % schneller pro Rang.'],
      ['fokus', 'Fokus', '+3 % Chance auf kritische Treffer pro Rang.'],
    ] },
  jaeger: { name: 'Waldläufer', icon: 'dodge', desc: 'Schnell und tödlich. +10 % kritische Treffer, 12 % schneller, Ausweichen lädt 40 % schneller.',
    col: '#7bd35b', skills: [
      ['auge', 'Adlerauge', '+4 % Chance auf kritische Treffer pro Rang.'],
      ['praez', 'Tödliche Präzision', 'Kritische Treffer machen 15 % mehr Schaden pro Rang.'],
      ['fuss', 'Leichtfuß', '+5 % Laufgeschwindigkeit pro Rang.'],
      ['akro', 'Akrobat', 'Ausweichen lädt 15 % schneller pro Rang.'],
      ['schatz', 'Schatzjäger', '+10 % Gold pro Rang.'],
      ['jagd', 'Jagdinstinkt', '+5 % Angriff pro Rang.'],
    ] },
};
const CLASS_LVL = 5;
const skillPoints = () => Math.max(0, Math.floor((ST.lvl - 3) / 2));
const skillUsed = () => Object.values(me.sk).reduce((a, b) => a + b, 0);
const rk = id => me.sk[id] || 0;
const _recalcC = recalc;
recalc = function () {
  _recalcC.apply(this, arguments);
  Object.assign(CB, { crit: 0, critM: 1.8, spd: 1, cd: [1, 1, 1, 1], dodge: 1, leech: 0, gold: 1, xp: 1, mpr: 1, pot: 1, petM: 1, petFreeze: false });
  const c = me.cls;
  let hpM = 1, atkM = 1, mpM = 1;
  if (c === 'krieger') {
    hpM += .2 + rk('eisen') * .06; ST.def += Math.floor(ST.lvl / 5) * 2 + rk('eisen') * 2; atkM += .1 + rk('meister') * .06;
    CB.leech = rk('blut') * .015; CB.cd[1] = .7 * (1 - rk('sturm') * .12); CB.pot = 1 + rk('stand') * .15; CB.crit = rk('wut') * .03;
  } else if (c === 'magier') {
    mpM += .3 + rk('quell') * .1; CB.mpr = 1.5 + rk('quell') * .15; ST.spell *= 1.25 + rk('arkan') * .08;
    CB.cd[0] = 1 - rk('feuer') * .12; CB.cd[3] = 1 - rk('eis') * .12; CB.cd[2] = 1 - rk('heil') * .12; CB.crit = rk('fokus') * .03;
  } else if (c === 'jaeger') {
    CB.crit = .1 + rk('auge') * .04; CB.critM = 1.8 + rk('praez') * .15; CB.spd = 1.12 + rk('fuss') * .05; CB.dodge = .6 * (1 - rk('akro') * .15);
    CB.gold = 1 + rk('schatz') * .1; atkM += rk('jagd') * .05;
  }
  const pt = me.pet ? me.petType : null;
  if (pt === 'feuer') CB.petM = 1.6; else if (pt === 'schnee') CB.petFreeze = true; else if (pt === 'schatten') CB.gold *= 1.15;
  ST.atk = Math.round(ST.atk * atkM); ST.maxHp = Math.round(ST.maxHp * hpM); ST.maxMp = Math.round(ST.maxMp * mpM);
  me.hp = Math.min(me.hp, ST.maxHp); me.mp = Math.min(me.mp, ST.maxMp);
};
recalc();
function renderClass(body) {
  if (!me.cls) {
    if (ST.lvl < CLASS_LVL) { body.append(el('p', 'muted', `Ab Stufe ${CLASS_LVL} wählst du hier deine Klasse. Jede Klasse hat einen eigenen Skillbaum.`)); }
    else body.append(el('p', 'muted', 'Wähle deine Klasse. Du kannst sie später beim Gildenmeister gegen Gold wechseln.'));
    const g = el('div', 'grid2');
    for (const [id, c] of Object.entries(CLASSES)) {
      const card = el('button', 'card class-card'); card.style.borderColor = c.col; card.disabled = ST.lvl < CLASS_LVL;
      card.append(el('h3', null, c.name), el('div', null, c.desc), el('div', 'muted', c.skills.map(s => s[1]).join(' · ')));
      card.addEventListener('click', () => { me.cls = id; me.sk = {}; const r = me.hp / ST.maxHp; recalc(); me.hp = Math.round(r * ST.maxHp); sfx.level(); effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '255,220,120' }); toast(`Du bist jetzt ${c.name}!`); dirty(); renderSheet(); renderAll(); });
      g.append(card);
    }
    body.append(g); return;
  }
  const c = CLASSES[me.cls], free = skillPoints() - skillUsed();
  const head = el('div', 'card'); head.style.borderColor = c.col;
  head.append(el('h3', null, `Klasse: ${c.name}`), el('div', 'muted', c.desc), el('div', null, `Skillpunkte frei: ${free} (einen Punkt gibt es jede zweite Stufe)`));
  body.append(head);
  const g = el('div', 'grid2');
  for (const [id, name, desc] of c.skills) {
    const r = rk(id), card = el('div', 'card talent'), info = el('div');
    info.append(el('h3', null, name), el('div', 'muted', desc), el('div', 'pips', '◆'.repeat(r) + '◇'.repeat(3 - r)));
    const b = el('button', 'btn gold', '+1'); b.disabled = free <= 0 || r >= 3;
    b.addEventListener('click', () => { if (free <= 0 || r >= 3) return; me.sk[id] = r + 1; const q = me.hp / ST.maxHp; recalc(); me.hp = Math.round(q * ST.maxHp); sfx.coin(); dirty(); renderSheet(); });
    card.append(info, b); g.append(card);
  }
  body.append(g);
  const cost = 100 * ST.lvl, row = el('div', 'row');
  const reset = el('button', 'btn', `Skills zurücksetzen · ${cost} Gold`); reset.disabled = !skillUsed() || me.gold < cost;
  reset.addEventListener('click', () => { if (me.gold < cost) return; me.gold -= cost; me.sk = {}; recalc(); dirty(); renderSheet(); });
  const change = el('button', 'btn', `Klasse wechseln · ${cost * 3} Gold`); change.disabled = me.gold < cost * 3;
  change.addEventListener('click', () => { if (me.gold < cost * 3) return; me.gold -= cost * 3; me.cls = null; me.sk = {}; recalc(); dirty(); renderSheet(); });
  row.append(reset, change); body.append(row);
}
TABS.splice(2, 0, ['cls', 'Klasse']);
const _renderSheetC = renderSheet;
renderSheet = function () {
  if (sheet === 'cls') {
    const box = $('sheet'); box.hidden = false; box.innerHTML = '';
    const p = el('div', 'panel'), head = el('div', 'panel-head'), tabs = el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
    for (const [k, name] of TABS) { const t = el('button', 'tab', name); t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', String(k === sheet)); t.addEventListener('click', () => openSheet(k)); tabs.append(t); }
    const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', closeSheet);
    head.append(tabs, x); const body = el('div', 'panel-body'); renderClass(body); p.append(head, body); box.append(p);
    const sel = tabs.querySelector('[aria-selected="true"]'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
    return;
  }
  return _renderSheetC.apply(this, arguments);
};
// Name im HUD mit Klasse
const _updateHudC = updateHud;
updateHud = function () { const r = _updateHudC.apply(this, arguments); const n = $('hudName'); const want = me.cls ? `${me.nick} · ${CLASSES[me.cls].name}` : me.nick; if (n && n.textContent !== want) n.textContent = want; return r; };
// Hinweis, sobald man eine Klasse wählen kann oder Skillpunkte frei hat
setInterval(() => {
  if (!$('title').hidden) return;
  const want = (!me.cls && ST.lvl >= CLASS_LVL) || (me.cls && skillPoints() > skillUsed());
  const dot = $('menuDot'); if (want && dot) dot.hidden = false;
  if (!me.cls && ST.lvl >= CLASS_LVL && !window.__clsHint) { window.__clsHint = 1; toast('Du kannst jetzt eine Klasse wählen! Menü → Klasse'); }
}, 2000);

// ---------- Materialien und Crafting ----------
const MATS = {
  gel: ['Schleimgel', '#7bd35b'], fell: ['Wolfsfell', '#9a7b5c'], stachel: ['Skorpionstachel', '#e8c27a'], kroete: ['Krötenschleim', '#8fbf5a'],
  knochen: ['Knochenstaub', '#e8e2cf'], ork: ['Orkeisen', '#8a8f96'], schuppe: ['Drachenschuppe', '#d8433a'], seide: ['Spinnenseide', '#d0d0e8'],
  glut: ['Glutkern', '#ff9a3a'], kristall: ['Sturmkristall', '#9fd0ff'],
};
const MAT_OF = { 0: 'gel', 1: 'fell', 2: 'stachel', 3: 'kroete', 4: 'knochen', 5: 'ork', 6: 'schuppe', 7: 'gel', 8: 'knochen', 9: 'glut', 10: 'glut', 11: 'seide', 12: 'seide', 13: 'kristall' };
function addMat(id, n, x, y) {
  me.mat[id] = Math.min(999, (me.mat[id] || 0) + n);
  if (x != null) floatText(x, y - 1.4, `+${n} ${MATS[id][0]}`, MATS[id][1]);
}
const _handleKillC = handleKill;
handleKill = function (msg) {
  const r = _handleKillC.apply(this, arguments);
  const mine = msg && (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer)));
  if (mine) {
    const id = MAT_OF[msg.t];
    if (id && (BOSS(msg.t) || Math.random() < (msg.e ? .8 : .35))) addMat(id, BOSS(msg.t) ? rint(2, 4) : msg.e ? 2 : 1, msg.x, msg.y);
    if (window.dqProgress) dqProgress('kill', msg.t);
  }
  return r;
};
const RECIPES = [
  { id: 'pot', name: '3 Heiltränke', desc: 'Aus Schleimgel gebraut.', need: { gel: 4 }, gold: 10, make: () => { me.potions = Math.min(99, me.potions + 3); return '3 Heiltränke'; } },
  { id: 'jaeger', name: 'Jägerausrüstung', desc: 'Ein Ausrüstungsteil deiner Stufe, mindestens Selten.', need: { fell: 5, stachel: 3 }, gold: 100, make: () => craftItem(null, 0, 1) },
  { id: 'rune', name: 'Runenwaffe', desc: 'Eine Waffe eine Stufe über deiner, mindestens Episch.', need: { knochen: 6, seide: 4, kroete: 3 }, gold: 300, make: () => craftItem('w', 1, 2) },
  { id: 'orkstahl', name: 'Orkstahl-Panzer', desc: 'Eine Rüstung eine Stufe über deiner, mindestens Episch.', need: { ork: 6, knochen: 4 }, gold: 400, make: () => craftItem('a', 1, 2) },
  { id: 'wall', name: 'Bollwerk', desc: 'Ein Schild eine Stufe über deiner, mindestens Episch.', need: { ork: 4, fell: 6, seide: 2 }, gold: 400, make: () => craftItem('s', 1, 2) },
  { id: 'drache', name: 'Drachenschmiede', desc: 'Ein Teil der Stufe 5, mindestens Legendär.', need: { schuppe: 2, glut: 4 }, gold: 1000, make: () => craftItem(null, 'fix5', 3) },
  { id: 'stern', name: 'Sternenschmiede', desc: 'Ein Teil der Stufe 7. Mit Glück sogar Mythisch.', need: { kristall: 3, schuppe: 2, glut: 3 }, gold: 2000, make: () => craftItem(null, 'fix6', 3, .3) },
];
function craftItem(slot, up, minR, mythic = 0) {
  if (me.inv.length >= INV_MAX) return null;
  const base = clamp(Math.floor(ST.lvl / 4), 0, 6);
  const t = up === 'fix5' ? 4 : up === 'fix6' ? 6 : clamp(base + up, 0, 6);
  const it = { s: slot || pick(['w', 'a', 's']), t, r: Math.max(minR, rollRarity(.1)), q: Math.round(rnd(.5, 1) * 100) / 100 };
  if (mythic && Math.random() < mythic) it.r = 4;
  me.inv.push(it); newLoot = true; if (it.r >= 3) me.stats.legend++;
  return `${NAMES[it.s][it.t]} (${RARITY[it.r]})`;
}
const canCraft = r => me.gold >= r.gold && Object.entries(r.need).every(([k, n]) => (me.mat[k] || 0) >= n);
function renderWorkbench(body) {
  body.append(el('h3', null, 'Werkbank'));
  const g = el('div', 'shop-grid');
  for (const r of RECIPES) {
    const b = el('button', 'shop-item'), need = Object.entries(r.need).map(([k, n]) => `${n}× ${MATS[k][0]} (${me.mat[k] || 0})`).join(', ');
    b.append(el('b', null, r.name), el('small', 'muted', r.desc), el('small', null, need), el('span', null, r.gold + ' Gold'));
    b.disabled = !canCraft(r);
    b.addEventListener('click', () => {
      if (!canCraft(r)) return;
      if (r.id !== 'pot' && me.inv.length >= INV_MAX) { toast('Deine Tasche ist voll.'); return; }
      me.gold -= r.gold; for (const [k, n] of Object.entries(r.need)) me.mat[k] -= n;
      const res = r.make(); me.crafted++;
      sfx.clang(); setTimeout(sfx.clang, 140); sfx.chest(); effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '255,170,80' });
      toast(`Hergestellt: ${res}`); if (window.dqProgress) dqProgress('craft'); renderModal(); dirty();
    });
    g.append(b);
  }
  body.append(g, el('p', 'muted', 'Materialien lassen Monster fallen. Bosse und Champions geben mehr.'));
}
function renderMats(body) {
  const ids = Object.keys(MATS).filter(k => me.mat[k] > 0);
  const c = el('div', 'card'); c.append(el('h3', null, 'Materialien'));
  if (!ids.length) c.append(el('p', 'muted', 'Noch keine. Monster lassen Materialien fallen, daraus stellst du beim Schmied Ausrüstung her.'));
  else { const row = el('div', 'mats'); for (const k of ids) { const s = el('span', 'mat'); const d = el('i'); d.style.background = MATS[k][1]; s.append(d, document.createTextNode(`${MATS[k][0]} ${me.mat[k]}`)); row.append(s); } c.append(row); }
  body.append(c);
}
const _renderBagC = renderBag;
renderBag = function (body) { _renderBagC(body); renderMats(body); };
const _renderModalC = renderModal;
renderModal = function () {
  const r = _renderModalC.apply(this, arguments);
  if (modal === 'smith') { const body = $('modal').querySelector('.panel-body'); if (body) renderWorkbench(body); }
  if (modal === 'shop') { const body = $('modal').querySelector('.panel-body'); if (body) renderPetShop(body); }
  return r;
};

// ---------- Begleiter ----------
const PETS = {
  fuchs: { name: 'Fuchs', desc: 'Beißt Gegner und sammelt Beute ein.', price: 0, filter: 'none' },
  feuer: { name: 'Feuerfuchs', desc: 'Beißt 60 % stärker zu.', price: 900, filter: 'hue-rotate(-25deg) saturate(2) brightness(1.15)' },
  schnee: { name: 'Schneefuchs', desc: 'Seine Bisse frieren Gegner manchmal ein.', price: 900, filter: 'grayscale(1) brightness(1.8)' },
  schatten: { name: 'Schattenfuchs', desc: 'Bringt dir 15 % mehr Gold.', price: 1200, filter: 'grayscale(.6) brightness(.55) sepia(.4) hue-rotate(220deg) saturate(2)' },
};
function renderPetShop(body) {
  if (!me.pet) return;
  body.append(el('h3', null, 'Begleiter'));
  const g = el('div', 'shop-grid');
  for (const [id, p] of Object.entries(PETS)) {
    const owned = me.pets.includes(id), active = me.petType === id, b = el('button', 'shop-item');
    b.append(el('b', null, p.name), el('small', 'muted', p.desc), el('span', null, active ? 'Dabei' : owned ? 'Mitnehmen' : p.price + ' Gold'));
    b.disabled = active || (!owned && me.gold < p.price);
    b.addEventListener('click', () => {
      if (active) return; if (!owned) { if (me.gold < p.price) return; me.gold -= p.price; me.pets.push(id); sfx.coin(); }
      me.petType = id; recalc(); toast(`${p.name} begleitet dich jetzt.`); renderModal(); dirty();
    });
    g.append(b);
  }
  body.append(g);
}
const _drawFoxC = drawFox;
drawFox = function (X, Y, z, face, moving, now) {
  const p = PETS[me.petType];
  if (!p || p.filter === 'none' || !me.pet) return _drawFoxC.apply(this, arguments);
  const cam = camera(); const mine = Math.abs(X - (pet.x * cam.s - cam.cx)) < 2 && Math.abs(Y - (pet.y * cam.s - cam.cy)) < 2;
  if (!mine) return _drawFoxC.apply(this, arguments);
  ctx.save(); ctx.filter = p.filter; try { _drawFoxC.apply(this, arguments); } finally { ctx.restore(); }
  if (me.petType === 'feuer' && Math.random() < .15) parts.push({ k: 'ember', x: pet.x + rnd(-.2, .2), y: pet.y - .3, vx: rnd(-.2, .2), vy: rnd(-.8, -.3), t0: now, life: .6, seed: Math.random(), glow: .3 });
};
