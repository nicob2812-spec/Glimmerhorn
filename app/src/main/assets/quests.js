'use strict';
// ================= Abgrund, Geschichte, Tagesaufträge, Erfolge, Einstellungen, Sturmwetter (App-Ausbau 2) =================

// ---------- NPCs ----------
const TW = TOWNS[1];
NPCS.push({ id: 'abyss', name: 'Hüterin Nyra', x: TW.x + 5.5, y: TW.y - 1.6, kind: 'abyss', lines: ['Der Abgrund hat keinen Boden. Wie tief traust du dich?'] });
NPCS.push({ id: 'seer', name: 'Seherin Maelis', x: CX + 5.5, y: CY - 4.4, kind: 'story', lines: ['Die Sterne flüstern von dir, Ritter.'] });
const _interactablesQ = interactables;
interactables = function () {
  const out = _interactablesQ.apply(this, arguments);
  for (const it of out) {
    if (it.kind === 'abyss') it.label = 'Abgrund betreten';
    else if (it.kind === 'story') it.label = 'Reden';
    else if (it.kind === 'exit' && dungeon && dungeon.def.abyss && dungeon.cleared && Math.hypot(it.x - dungeon.boss.cx, it.y - dungeon.boss.cy) < 4) it.label = `Tiefer hinab: Etage ${dungeon.def.floor + 1}`;
  }
  return out;
};
const _doInteractQ = doInteract;
doInteract = function (it) {
  if (!it || me.dead) return;
  if (it.kind === 'abyss') { modalNpc = it.ref; openModal('abyss'); return; }
  if (it.ref && storyTalk(it.ref)) return;
  if (it.kind === 'story') { toast(`${it.ref.name}: „${pick(it.ref.lines)}“`); return; }
  if (it.kind === 'exit' && dungeon && dungeon.def.abyss && dungeon.cleared && Math.hypot(it.x - dungeon.boss.cx, it.y - dungeon.boss.cy) < 4) { descend(dungeon.def.floor + 1); return; }
  return _doInteractQ.apply(this, arguments);
};
const _drawNpcQ = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  const look = { travel: { col: '#3b6ea8', hair: '#c9a04a', hat: true, face: 1 }, guild: { col: '#8c3a2f', hair: '#2b1d12', robe: true, face: -1 },
    auction: { col: '#b8862b', hair: '#5a3a1f', robe: true, hat: true, face: 1 }, abyss: { col: '#3a2456', hair: '#e8e2cf', robe: true, face: -1 },
    story: { col: '#4a2d6e', hair: '#f4f4f4', robe: true, face: 1 } }[n.kind];
  if (look) drawPeasant(X, Y, z, look, now); else _drawNpcQ.apply(this, arguments);
  const st = STORY[me.story];
  if (st && st.npc === n.id && !(st.kill && me.sn < st.n) && !(st.floor && me.abyss < st.floor) && !(st.dclear != null && !(me.dclear & (1 << st.dclear)))) {
    const b = Math.sin(now / 200) * 3 * z; ctx.font = `700 ${22 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4; ctx.strokeText('!', X, Y - 78 * z + b); ctx.fillStyle = '#ffd23a'; ctx.fillText('!', X, Y - 78 * z + b);
  }
};

// ---------- Endlos-Dungeon: der Abgrund ----------
const ABYSS_MOBS = [[11, 1, 0], [11, 1, 4], [4, 3, 11], [4, 10, 3], [10, 5, 4], [10, 5, 5]];
const ABYSS_BOSS = [12, 7, 8, 9, 6];
const abyssDef = f => ({ id: 3, abyss: true, floor: f, name: `Abgrund · Etage ${f}`, sub: 'Endlos-Dungeon', lvl: Math.min(30, 2 + f * 2), x: TW.x + 5, y: TW.y - 2.6,
  theme: ['cave', 'crypt', 'magma'][(f - 1) % 3], mobs: ABYSS_MOBS[Math.min(ABYSS_MOBS.length - 1, Math.floor((f - 1) / 3))], boss: ABYSS_BOSS[(f - 1) % ABYSS_BOSS.length], tier: clamp(1 + Math.floor(f / 3), 1, 6) });
function scaleAbyss(f) {
  const hpM = 1 + (f - 1) * .2, dmM = 1 + (f - 1) * .1;
  dungeon.dmgMul = dmM;
  for (const m of DM.values()) { m.max = Math.round(m.max * hpM); m.hp = m.max; }
}
function enterAbyss(f) {
  enterDungeon(abyssDef(f)); scaleAbyss(f);
  worldReturn = { x: TW.x + 5.5, y: TW.y - .4 };
  toast(`Abgrund, Etage ${f}. Besiege den Wächter, um tiefer zu kommen.`);
}
function descend(f) {
  const now = performance.now();
  for (const d of drops.slice()) takeDrop(d, now);
  const keep = worldReturn;
  enterDungeon(abyssDef(f)); scaleAbyss(f); worldReturn = keep;
  me.hp = Math.min(ST.maxHp, me.hp + ST.maxHp * .3);
  toast(`Etage ${f}! Die Monster werden stärker.`);
}
function abyssCleared() {
  const f = dungeon.def.floor, b = dungeon.boss;
  dungeon.cleared = true;
  dungeon.chests.push({ i: 1100, x: b.cx - 1, y: b.cy - 1, tier: dungeon.def.tier, dungeon: true, opened: false, boss: true });
  const px = b.cx + 1, py = b.cy - 1;
  if (inB(px, py)) { OB[idx(px, py)] = O.PORTAL; dungeon.map.lights.push({ x: px + .5, y: py + .3, r: 4, flick: false, col: '255,120,200' }); }
  const best = f > me.abyss; me.abyss = Math.max(me.abyss, f); me.stats.dungeons++;
  gainXp(120 * f); me.gold += 40 * f;
  toast(`Etage ${f} geschafft! +${120 * f} EP, +${40 * f} Gold${best ? ' · Neuer Rekord!' : ''}. Das Portal führt tiefer.`);
  if (best && f % 5 === 0) setTimeout(() => botSay(pick(botState), pick([`${me.nick} ist auf Etage ${f} im Abgrund, krass`, `gz zu Etage ${f}!`])), 2500);
  if (window.dqProgress) dqProgress('abyss'); storyCheck(); sfx.level(); dirty();
}
function abyssBoard() {
  const rows = botState.map(b => ({ nick: b.nick, f: Math.max(0, Math.floor(b.lvl * .9 + (b.nick.length % 4) - 2)) }));
  rows.push({ nick: me.nick, f: me.abyss, me: true });
  return rows.filter(r => r.f > 0).sort((a, b) => b.f - a.f).slice(0, 10);
}
function renderAbyss() {
  const body = modalFrame(modalNpc ? modalNpc.name : 'Abgrund');
  body.append(el('p', 'muted', '„Jede Etage ist neu und härter als die letzte. Nach jedem Wächter darfst du tiefer oder zurück. Beute und Erfahrung wachsen mit der Tiefe.“'));
  const row = el('div', 'row');
  const go1 = el('button', 'btn gold', 'Bei Etage 1 beginnen'); go1.addEventListener('click', () => { closeModal(); enterAbyss(1); }); row.append(go1);
  if (me.abyss >= 5) { const start = Math.floor(me.abyss / 5) * 5; const go = el('button', 'btn', `Bei Etage ${start} einsteigen`); go.addEventListener('click', () => { closeModal(); enterAbyss(start); }); row.append(go); }
  body.append(row, el('h3', null, `Bestenliste · dein Rekord: Etage ${me.abyss}`));
  const ol = el('ol', 'board');
  abyssBoard().forEach((r, i) => { const li = el('li'); if (r.me) li.className = 'mine'; li.append(el('span', 'rank', String(i + 1)), el('span', 'name', r.nick), el('span', 'muted', ''), el('span', 'lv', 'Etage ' + r.f)); ol.append(li); });
  body.append(ol);
}

// ---------- Geschichte: Die Splitter des Sturms ----------
const scoutOf = t => 'scout' + CAMPS.findIndex(c => c.town === t);
const STORY = [
  { npc: 'seer', title: 'Ein dunkles Omen', goal: 'Sprich mit Seherin Maelis auf dem Dorfplatz.',
    talk: ['Ritter! Endlich. Seit Tagen sehe ich Blitze in meinen Träumen, obwohl der Himmel klar ist.', 'In Tannwacht verschwinden Holzfäller. Wirt Bodo weiß mehr. Geh zu ihm, im Norden hinter dem Wald.'], xp: 80, gold: 30 },
  { npc: scoutOf(TOWNS[1]), title: 'Verschwundene Holzfäller', goal: 'Reise nach Tannwacht und sprich mit Wirt Bodo.',
    talk: ['Die Seherin schickt dich? Gut. Meine Holzfäller wurden von Wölfen überrascht, die leuchtende Augen hatten.', 'Erlege 6 Wölfe im Nordwald. Vielleicht finden wir heraus, was sie so wild macht.'], xp: 200, gold: 60 },
  { npc: scoutOf(TOWNS[1]), kill: 1, n: 6, title: 'Leuchtende Augen', goal: 'Besiege 6 Wölfe und kehre zu Wirt Bodo zurück.',
    talk: ['Du hast es geschafft! Und schau, was einer der Wölfe im Fell trug: ein blauer Splitter, der knistert.', 'So etwas habe ich nie gesehen. Schmiedin Kara in Sandhafen kennt sich mit seltsamen Steinen aus.'], xp: 350, gold: 100 },
  { npc: 'ts0', title: 'Der knisternde Splitter', goal: 'Bring den Splitter zu Schmiedin Kara in Sandhafen.',
    talk: ['Zeig her … bei meinem Amboss! Das ist ein Sturmsplitter. Er stammt vom Sturmtitanen.', 'Solange der Titan lebt, vergiftet sein Sturm die Tiere. Hilf, ihn auf dem Sturmfeld zu besiegen, wenn er erscheint.'], xp: 400, gold: 120 },
  { npc: 'ts0', kill: 13, n: 1, title: 'Das Auge des Sturms', goal: 'Hilf beim Sieg über den Sturmtitanen und kehre zu Kara zurück.',
    talk: ['Der Titan ist gefallen, aber sieh: Sein Herz ist in die Tiefe gestürzt, in den Abgrund bei Tannwacht.', 'Seherin Maelis muss davon erfahren. Geh zu ihr zurück.'], xp: 900, gold: 300 },
  { npc: 'seer', title: 'Das Herz in der Tiefe', goal: 'Berichte Seherin Maelis davon.',
    talk: ['Das Herz des Sturms … es ruft nach neuen Titanen. Es muss zerschlagen werden.', 'Steig in den Abgrund und erreiche Etage 5. Dort, so sagen die Sterne, schlägt es.'], xp: 500, gold: 150 },
  { npc: 'seer', floor: 5, title: 'Hinab in den Abgrund', goal: 'Erreiche Etage 5 im Abgrund (Hüterin Nyra in Tannwacht) und kehre zu Maelis zurück.',
    talk: ['Du hast das Herz zerschlagen! Ich spüre, wie der Sturm schwächer wird.', 'Nimm dies, Held von Glimmerholm. Die Insel steht in deiner Schuld.'], xp: 2000, gold: 800, reward: () => craftItem(null, 'fix5', 3) },
];
function storyTalk(n) {
  const st = STORY[me.story]; if (!st || st.npc !== n.id) return false;
  if (st.kill && me.sn < st.n) return false;
  if (st.floor && me.abyss < st.floor) { dialog(n.name, ['Du warst noch nicht tief genug. Erreiche Etage ' + st.floor + ' im Abgrund.']); return true; }
  dialog(n.name, st.talk, () => {
    me.story++; me.sn = 0; me.gold += st.gold; gainXp(st.xp);
    let extra = ''; if (st.reward) { const r = st.reward(); if (r) extra = ` und ${r}`; }
    toast(`Geschichte: ${st.title} abgeschlossen. +${st.xp} EP, +${st.gold} Gold${extra}`); sfx.ach();
    const nx = STORY[me.story]; if (nx) addSys(`Neues Kapitel: ${nx.title}. ${nx.goal}`); else addSys('Du hast die Geschichte von Glimmerholm abgeschlossen!');
    dirty();
  });
  return true;
}
function storyCheck() { const st = STORY[me.story]; if (st && st.floor && me.abyss >= st.floor) toast('Kehre zu Seherin Maelis zurück!'); }
const _progressQuestQ = progressQuest;
progressQuest = function (t) {
  const st = STORY[me.story];
  if (st && st.kill === t && me.sn < st.n) { me.sn++; if (me.sn >= st.n) toast(`Geschichte: Ziel erreicht! ${st.goal.split(' und ')[1] ? 'Kehre zurück.' : ''}`); }
  return _progressQuestQ.apply(this, arguments);
};
let dlg = null;
function dialog(who, pages, done) { dlg = { who, pages, i: 0, done }; renderDialog(); }
function renderDialog() {
  let box = $('dlg'); if (!dlg) { if (box) box.remove(); return; }
  if (!box) { box = el('div', 'dlg'); box.id = 'dlg'; $('game').append(box); }
  box.innerHTML = '';
  const card = el('div', 'dlg-card'); card.append(el('b', null, dlg.who), el('p', null, dlg.pages[dlg.i]));
  const last = dlg.i >= dlg.pages.length - 1, b = el('button', 'btn gold', last ? 'Verstanden' : 'Weiter');
  b.addEventListener('click', () => { if (!last) { dlg.i++; renderDialog(); return; } const d = dlg.done; dlg = null; renderDialog(); if (d) d(); });
  card.append(b); box.append(card);
}
const _renderQuestsQ = renderQuests;
renderQuests = function (body) {
  const st = STORY[me.story], c = el('div', 'card story');
  if (st) {
    c.append(el('h3', null, `Geschichte · Kapitel ${me.story + 1}: ${st.title}`), el('p', null, st.goal));
    if (st.kill) { const pr = el('div', 'prog'), f = el('i'); f.style.width = Math.min(100, me.sn / st.n * 100) + '%'; pr.append(f); c.append(pr, el('p', 'muted', `${Math.min(me.sn, st.n)} von ${st.n}`)); }
    if (st.floor) c.append(el('p', 'muted', `Dein Rekord: Etage ${me.abyss} von ${st.floor}`));
    c.append(el('p', 'muted', 'Ein gelbes ! zeigt dir, mit wem du reden musst.'));
  } else c.append(el('h3', null, 'Geschichte abgeschlossen'), el('p', 'muted', 'Du bist der Held von Glimmerholm. Der Abgrund wartet trotzdem.'));
  body.append(c);
  renderDaily(body);
  _renderQuestsQ(body);
};

// ---------- Tagesaufträge ----------
function dqMake() {
  const tier = clamp(Math.floor(ST.lvl / 4), 0, 4), opts = [0, 1, 2, 3, 4, 5].filter(t => MT[t].tier <= tier + 1);
  const t1 = pick(opts), t2 = pick(opts.filter(t => t !== t1)) ?? t1;
  return { d: today(), list: [
    { k: 'kill', t: t1, n: 8 + tier * 2, c: 0, text: `Besiege ${8 + tier * 2} ${MT[t1].pl}` },
    { k: 'kill', t: t2, n: 6 + tier * 2, c: 0, text: `Besiege ${6 + tier * 2} ${MT[t2].pl}` },
    pick([{ k: 'chest', n: 3, c: 0, text: 'Öffne 3 Truhen' }, { k: 'craft', n: 1, c: 0, text: 'Stelle beim Schmied etwas her' }, { k: 'abyss', n: 1, c: 0, text: 'Schaffe eine Etage im Abgrund' }, { k: 'dungeon', n: 1, c: 0, text: 'Schließe einen Dungeon ab' }]),
  ] };
}
function dqEnsure() { if (!me.dq || me.dq.d !== today()) me.dq = dqMake(); }
window.dqProgress = function (k, t) {
  dqEnsure();
  for (const q of me.dq.list) {
    if (q.done || q.k !== k || (k === 'kill' && q.t !== t)) continue;
    q.c++;
    if (q.c >= q.n) {
      q.done = true; const g = 60 + ST.lvl * 12, xp = 80 + ST.lvl * 25; me.gold += g; gainXp(xp);
      const mat = pick(Object.keys(MATS).slice(0, 6)); addMat(mat, 2);
      toast(`Tagesauftrag erledigt: ${q.text}. +${g} Gold, +${xp} EP, 2× ${MATS[mat][0]}`); sfx.ach();
      if (me.dq.list.every(x => x.done)) { me.potions = Math.min(99, me.potions + 3); addSys('Alle Tagesaufträge erledigt! Bonus: 3 Heiltränke.'); }
    }
  }
  dirty();
};
function renderDaily(body) {
  dqEnsure();
  const c = el('div', 'card'); c.append(el('h3', null, 'Tagesaufträge'));
  for (const q of me.dq.list) c.append(el('div', q.done ? 'up' : null, `${q.done ? '✔' : '○'} ${q.text} (${Math.min(q.c, q.n)}/${q.n})`));
  c.append(el('p', 'muted', 'Jeden Tag neu. Alle drei geschafft: 3 Heiltränke extra.'));
  body.append(c);
}
const _openChestQ = openChest;
openChest = function (c) { const before = me.stats.chests; const r = _openChestQ.apply(this, arguments); if (me.stats.chests > before) dqProgress('chest'); return r; };
const _dungeonClearedQ = dungeonCleared;
dungeonCleared = function () { const abyss = dungeon && dungeon.def.abyss, was = dungeon && dungeon.cleared; const r = _dungeonClearedQ.apply(this, arguments); if (!abyss && !was && dungeon && dungeon.cleared) dqProgress('dungeon'); return r; };

// ---------- Neue Erfolge ----------
ACH.push(
  { id: 'cls', name: 'Berufung', desc: 'Wähle eine Klasse.', ok: () => !!me.cls, gold: 100 },
  { id: 'sk6', name: 'Spezialist', desc: 'Verteile 6 Skillpunkte.', ok: () => Object.values(me.sk).reduce((a, b) => a + b, 0) >= 6, gold: 300 },
  { id: 'craft1', name: 'Handwerker', desc: 'Stelle beim Schmied etwas her.', ok: () => me.crafted >= 1, gold: 80 },
  { id: 'craft10', name: 'Meisterschmied', desc: 'Stelle 10 Dinge her.', ok: () => me.crafted >= 10, gold: 400 },
  { id: 'ab5', name: 'Tiefgänger', desc: 'Erreiche Etage 5 im Abgrund.', ok: () => me.abyss >= 5, gold: 300 },
  { id: 'ab15', name: 'Bodenlos', desc: 'Erreiche Etage 15 im Abgrund.', ok: () => me.abyss >= 15, gold: 1500 },
  { id: 'town2', name: 'Weltenbummler', desc: 'Entdecke Sandhafen und Tannwacht.', ok: () => (me.towns & 3) === 3, gold: 150 },
  { id: 'guild', name: 'Gemeinsam stark', desc: 'Tritt einer Gilde bei.', ok: () => !!me.guild, gold: 60 },
  { id: 'wb1', name: 'Sturmbrecher', desc: 'Hilf beim Sieg über den Sturmtitanen.', ok: () => me.wb >= 1, gold: 500 },
  { id: 'wb5', name: 'Titanenjäger', desc: 'Besiege den Sturmtitanen 5 Mal.', ok: () => me.wb >= 5, gold: 1500 },
  { id: 'story', name: 'Held von Glimmerholm', desc: 'Schließe die Geschichte ab.', ok: () => me.story >= STORY.length, gold: 1000 },
  { id: 'pets', name: 'Fuchsrudel', desc: 'Sammle alle vier Füchse.', ok: () => Object.keys(PETS).every(p => me.pets.includes(p)), gold: 500 },
  { id: 'myth', name: 'Mythos', desc: 'Besitze einen mythischen Gegenstand.', ok: () => [...me.inv, ...Object.values(me.eq)].some(it => it && it.r === 4), gold: 1000 },
  { id: 'lv30', name: 'Champion', desc: 'Erreiche Stufe 30.', ok: () => ST.lvl >= 30, gold: 1500 },
);

// ---------- Einstellungen ----------
window.__vol = Number(local.get('vol') ?? 1); window.__mvol = Number(local.get('mvol') ?? 1);
window.__lefty = !!local.get('lefty'); document.getElementById('game').classList.toggle('lefty', window.__lefty);
function slider(label, id, val, fn) {
  const f = el('div', 'field'), l = el('label', 'muted', label), i = el('input'); i.type = 'range'; i.min = '0'; i.max = '100'; i.value = String(Math.round(val * 100)); i.id = id; l.htmlFor = id;
  i.addEventListener('input', () => fn(Number(i.value) / 100)); f.append(l, i); return f;
}
const _renderOptsQ = renderOpts;
renderOpts = function (body) {
  _renderOptsQ(body);
  const anchor = body.querySelector('#optZoom') ? body.querySelector('#optZoom').parentElement : null;
  const box = el('div'); box.style.display = 'grid'; box.style.gap = '10px';
  box.append(slider('Lautstärke Effekte', 'optVol', window.__vol, v => { window.__vol = v; local.set('vol', v); }),
    slider('Lautstärke Musik', 'optMvol', window.__mvol, v => { window.__mvol = v; local.set('mvol', v); }));
  const row = el('div', 'row');
  const lefty = el('button', 'btn', window.__lefty ? 'Steuerung: Linkshänder' : 'Steuerung: Rechtshänder');
  lefty.addEventListener('click', () => { window.__lefty = !window.__lefty; local.set('lefty', window.__lefty); $('game').classList.toggle('lefty', window.__lefty); renderSheet(); });
  const low = !!local.get('gfxlow'), gfx = el('button', 'btn', low ? 'Grafik: Akku sparen' : 'Grafik: Hoch');
  gfx.addEventListener('click', () => { local.set('gfxlow', !low); $('game').classList.toggle('gfxlow', !low); resize(); renderSheet(); });
  const dmg = el('button', 'btn', local.get('nonum') ? 'Schadenszahlen: aus' : 'Schadenszahlen: an');
  dmg.addEventListener('click', () => { local.set('nonum', !local.get('nonum')); renderSheet(); });
  row.append(lefty, gfx, dmg); box.append(row);
  if (anchor) anchor.after(box); else body.append(box);
};
$('game').classList.toggle('gfxlow', !!local.get('gfxlow'));
const _floatTextQ = floatText;
floatText = function (x, y, txt, col, big) { if (local.get('nonum') && /^(Krit! )?\d+$/.test(String(txt))) return; return _floatTextQ.apply(this, arguments); };
// Akku sparen: keine Bodenübergänge
const _drawEdgesQ = drawEdges;
drawEdges = function () { if ($('game').classList.contains('gfxlow')) return; return _drawEdgesQ.apply(this, arguments); };

// ---------- Sturmwetter beim Weltboss ----------
let flashUntil = 0, nextFlash = 0;
const _drawQ = draw;
draw = function (now) {
  const r = _drawQ.apply(this, arguments);
  if (scene === 'world' && typeof wbAlive === 'function' && wbAlive()) {
    const d = Math.hypot(me.x - WB_FIELD.x, me.y - WB_FIELD.y);
    if (d < 22) {
      const k = clamp(1 - d / 22, 0, 1);
      ctx.fillStyle = `rgba(20,24,50,${.28 * k})`; ctx.fillRect(0, 0, vw, vh);
      if (now > nextFlash) { nextFlash = now + rnd(2500, 7000); flashUntil = now + 140; if (k > .3) { sfx.boom(); shake(3, 120); } }
      if (now < flashUntil) { ctx.fillStyle = `rgba(220,235,255,${.45 * k})`; ctx.fillRect(0, 0, vw, vh); }
    }
  }
  return r;
};
const _renderModalQ = renderModal;
renderModal = function () { if (modal === 'abyss') return renderAbyss(); return _renderModalQ.apply(this, arguments); };
const _appBackQ = window.__appBack;
window.__appBack = function () { if (dlg) { dlg = null; renderDialog(); return true; } return _appBackQ ? _appBackQ() : false; };
// Hinweis auf die Geschichte für neue und alte Spielstände
setTimeout(() => { const st = STORY[me.story]; if (st && $('title').hidden === false) return; }, 0);
$('tStart').addEventListener('click', () => setTimeout(() => { const st = STORY[me.story]; if (st && me.story === 0) addSys('Seherin Maelis auf dem Dorfplatz möchte mit dir sprechen. Achte auf das gelbe !'); }, 4000));
