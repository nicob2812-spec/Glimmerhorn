'use strict';
// ================= Langzeit: Berufe, Woche, Login-Serie, Jahreszeiten, Blutmond, Invasionen, Arena, Expeditionen, Lager, Ruf, Söldner =================
// ---------- Berufe ----------
const PROF = { berg: ['Bergbau', 'Erz, Stein, Gold und Kristall abbauen, Felsen zerschlagen', 'Mehr Ertrag, ab Stufe 6 manchmal Runen'], angel: ['Angeln', 'Fische fangen', 'Öfter zwei Fische, ab Stufe 5 mehr seltene, ab 7 der Kleine Krake'], koch: ['Kochen', 'Essen zubereiten', 'Essen hält länger, neue Gerichte ab Stufe 2, 3, 5 und 8'], schmied: ['Schmieden', 'Herstellen, Veredeln, Runen verschmelzen', 'Sockel bohren ab Stufe 3, Boni neu würfeln ab 5, günstiger ab 7'] };
const PROF_XP = [0, 15, 40, 80, 140, 230, 350, 520, 750, 1050];
function profLvl(k) { const x = me.v20.prof[k] || 0; let l = 1; while (l < 10 && x >= PROF_XP[l]) l++; return l; }
function profXp(k, n) { const l0 = profLvl(k); me.v20.prof[k] = (me.v20.prof[k] || 0) + n; const l = profLvl(k); if (l > l0) { toast(`${PROF[k][0]} ist jetzt Stufe ${l}!`); addSys(`Beruf ${PROF[k][0]} Stufe ${l}: ${PROF[k][2]}.`); sfx.level && sfx.level(); } }
const MINE_NODES = new Set([O.N_ORE, O.N_GOLD, O.N_PRISM, O.N_ICE]);
const _finishGather20 = finishGather;
finishGather = function (g) {
  const n = g.n, o = n.o, was = n.at; const r = _finishGather20.apply(this, arguments);
  if (!was && n.at) {
    if (MINE_NODES.has(o)) { profXp('berg', 3); const l = profLvl('berg'); if (Math.random() < l * .05) { const d = NODE_DEF[o].give()[0]; addMat(d[0], 1, n.x + .5, n.y - .4); } if (l >= 6 && Math.random() < .03) addRune(randRune(), n.x + .5, n.y); }
    else if (G3.season === 0 && Math.random() < .3) { const d = NODE_DEF[o].give()[0]; addMat(d[0], 1, n.x + .5, n.y - .4); floatText(n.x + .5, n.y - 2, 'Frühlingsbonus', '#ffb8d8'); }
    wkProg('gather', 1);
  }
  return r;
};
Object.assign(FISH, {
  ahorn: { name: 'Ahornbarsch', col: '#e6962e', w: 20, price: 40, b: [BI.GOLD] }, aal: { name: 'Nebelaal', col: '#7a9a84', w: 20, price: 48, b: [BI.MOOR] },
  oase: { name: 'Oasenkarpfen', col: '#d8b070', w: 20, price: 38, b: [BI.DUNES] }, glut: { name: 'Glutfisch', col: '#ff7a3a', w: 9, price: 120, rare: 1, b: [BI.VULKAN] },
  krake: { name: 'Kleiner Krake', col: '#c08aff', w: 0, price: 400, rare: 3 },
});
const _rollFish20 = rollFish;
rollFish = function () {
  const l = profLvl('angel'); FISH.krake.w = l >= 7 ? 1.2 : 0;
  let id = _rollFish20.apply(this, arguments);
  if (l >= 5 && FISH[id] && !FISH[id].rare && Math.random() < .12) id = _rollFish20.apply(this, arguments);
  if (FISH[id] && FISH[id].junk && Math.random() < l * .07) id = _rollFish20.apply(this, arguments);
  return id;
};
const _reel20 = reel;
reel = function () {
  const n0 = me.fishN, before = Object.assign({}, me.fish); const r = _reel20.apply(this, arguments);
  if (me.fishN > n0) { profXp('angel', 3); wkProg('fish', 1); const got = Object.keys(me.fish).find(k => (me.fish[k] || 0) > (before[k] || 0)); if (got) { if (Math.random() < profLvl('angel') * .05 + (G3.season === 1 ? .15 : 0)) { me.fish[got]++; floatText(me.x, me.y - 2, 'Doppelter Fang!', '#bfe8ff'); } cookNote('fish', got); } }
  return r;
};
Object.assign(FOODS, {
  beerk: { name: 'Beerenkuchen', need: {}, mat: { beere: 4 }, prof: 2, desc: '+20 % Erfahrung · 4 Beeren', xp: .2 },
  pilzp: { name: 'Pilzpfanne', need: {}, mat: { pilz: 3, kraut: 1 }, prof: 3, desc: '+30 % Mana, Mana lädt schneller · 3 Pilze, 1 Kraut', mp: .3, mpr: .4 },
  held: { name: 'Heldenmahl', need: { any: 2 }, mat: { kraut: 2, beere: 2 }, prof: 5, desc: '+15 % Angriff, +15 % Leben · dazu 2 Kraut, 2 Beeren', atk: .15, hp: .15 },
  bank: { name: 'Königsbankett', need: { hecht: 1, gold: 1 }, mat: { pilz: 2 }, prof: 8, desc: '+20 % Angriff, Leben und Gold, +10 % Krit · dazu 2 Pilze', atk: .2, hp: .2, gold: .2, crit: .1 },
});
const _canCook20 = canCook;
canCook = function (f) { if (f.prof && profLvl('koch') < f.prof) return false; if (f.mat) for (const [k, n] of Object.entries(f.mat)) if ((me.mat[k] || 0) < n) return false; return _canCook20.apply(this, arguments); };
const _cookUse20 = cookUse;
cookUse = function (f) { if (f.mat) for (const [k, n] of Object.entries(f.mat)) me.mat[k] -= n; return _cookUse20.apply(this, arguments); };
const _eat20 = eat;
eat = function (id) { const r = _eat20.apply(this, arguments); profXp('koch', 4); if (me.food) me.food.until += BUFF_MS * (profLvl('koch') - 1) * .08; cookNote('cook', id); wkProg('cook', 1); return r; };
{
  const _rc = renderCook;
  renderCook = function () { const r = _rc.apply(this, arguments); try { const b = $('modal').querySelector('.panel-body'); const l = profLvl('koch'); const lock = Object.values(FOODS).filter(f => f.prof && f.prof > l).map(f => `${f.name} (Kochen ${f.prof})`); b.append(el('p', 'muted', `Kochen Stufe ${l}: Essen hält ${Math.round((l - 1) * 8)} % länger.${lock.length ? ' Noch gesperrt: ' + lock.join(', ') + '.' : ''}`)); } catch (e) {} return r; };
}
// Schmieden: Erfahrung über Herstellen/Veredeln, „Boni neu würfeln“ ab Stufe 5
{
  const _dx = window.detailX;
  window.detailX = function (det, it, sl) {
    _dx.apply(this, arguments);
    if (it.af && it.af.length && !it.u) { const c = { marks: 4 + it.r * 2, gold: 200 + it.t * 150 }; const row = det.querySelector('.lookrow'); if (row) row.append(btn20(`Boni neu würfeln · ${cost20(c)}`, () => { if (profLvl('schmied') < 5) { toast('Dafür brauchst du Schmieden Stufe 5 (Chronik → Berufe).'); return; } if (!pay20(c)) { toast('Dafür fehlt dir etwas.'); return; } const so = it.so, ru = it.ru; rollAffixes(it); it.so = Math.max(so || 0, it.so || 0); it.ru = ru; profXp('schmied', 5); const r = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(r * ST.maxHp)); sfx.coin(); dirty(); renderSheet(); })); }
  };
}

// ---------- Wochenaufträge ----------
const WK_POOL = [
  { k: 'kill', n: 150, text: 'Besiege 150 Gegner' }, { k: 'elite', n: 12, text: 'Besiege 12 Champions' }, { k: 'boss', n: 4, text: 'Besiege 4 Bosse' }, { k: 'dungeon', n: 5, text: 'Schließe 5 Dungeons ab' },
  { k: 'abyss', n: 8, text: 'Schaffe 8 Etagen im Abgrund' }, { k: 'gather', n: 40, text: 'Sammle 40 Rohstoffe' }, { k: 'fish', n: 15, text: 'Fange 15 Fische' }, { k: 'fell', n: 40, text: 'Fälle oder zerschlage 40 Bäume, Büsche und Felsen' },
  { k: 'arena', n: 15, text: 'Überstehe 15 Wellen in der Arena' }, { k: 'craft', n: 5, text: 'Stelle 5 Dinge her' }, { k: 'chest', n: 12, text: 'Öffne 12 Truhen' }, { k: 'cook', n: 6, text: 'Koche 6 Gerichte' }, { k: 'inv', n: 2, text: 'Wehre 2 Invasionen ab' },
];
function wkEnsure() {
  const w = V20.week(); if (me.v20.wk && me.v20.wk.w === w) return;
  const R = wrng(w * 7 + 3), pool = WK_POOL.slice(), list = [];
  for (let k = 0; k < 5; k++) { const q = pool.splice(Math.floor(R() * pool.length), 1)[0]; list.push({ k: q.k, n: q.n, c: 0, text: q.text }); }
  me.v20.wk = { w, list, all: 0 };
}
function wkProg(k, n = 1) {
  wkEnsure();
  for (const q of me.v20.wk.list) {
    if (q.done || q.k !== k) continue; q.c += n;
    if (q.c >= q.n) { q.done = 1; const g = 400 + ST.lvl * 60, xp = 500 + ST.lvl * 120; me.gold += g; gainXp(xp); me.v20.marks += 6; toast(`Wochenauftrag erledigt: ${q.text}. +${g} Gold, +${xp} EP, 6 Elitemarken`); sfx.ach(); }
  }
  if (!me.v20.wk.all && me.v20.wk.list.every(q => q.done)) { me.v20.wk.all = 1; me.v20.marks += 25; addRune(pick(RUNE_IDS) + 2); const it = rollAffixes({ s: pick(ITEM_KINDS), t: clamp(Math.floor(ST.lvl / 5), 2, 6), r: 3, q: .9 }); if (me.inv.length < INV_MAX) { me.inv.push(it); seeItem(it); } addSys(`Alle Wochenaufträge geschafft! Wochentruhe: ${itemName(it)} (Legendär), eine Große Rune, 25 Elitemarken.`); sfx.ach(); }
  dirty();
}
window.wkProg = wkProg;
{
  const _dq = window.dqProgress;
  window.dqProgress = function (k, t) { const r = _dq ? _dq.apply(this, arguments) : undefined; try { if (k !== 'kill' && k !== 'gather' && k !== 'fish') wkProg(k, 1); if (k === 'craft') profXp('schmied', 3); } catch (e) {} return r; };
}
V20.kill.push((msg, m, mine) => { if (!mine) return; wkProg('kill', 1); if (msg.e) wkProg('elite', 1); if (BOSS(msg.t)) wkProg('boss', 1); repKill(msg); mercXp(MT[msg.t].xp); });

// ---------- Login-Serie ----------
const LOGIN_REW = [['300 Gold', () => { me.gold += 300; }], ['5 Heiltränke', () => { me.potions = Math.min(99, me.potions + 5); }], ['10 Elitemarken', () => { me.v20.marks += 10; }], ['Eine Rune', () => addRune(randRune())], ['800 Gold und 10 Holz, 10 Stein', () => { me.gold += 800; addMat('holz', 10); addMat('stein', 10); }], ['20 Elitemarken', () => { me.v20.marks += 20; }], ['Legendäres Teil und Große Rune', () => { const it = rollAffixes({ s: pick(ITEM_KINDS), t: clamp(Math.floor(ST.lvl / 5), 1, 6), r: 3, q: .8 }); if (me.inv.length < INV_MAX) me.inv.push(it); addRune(pick(RUNE_IDS) + 2); }]];
function loginTick() {
  const L = me.v20.login, d = V20.day(); if (L.d === d) return;
  const y = new Date(Date.now() - 86400000), yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  L.n = L.d === yd ? L.n + 1 : 1; L.d = d; L.got = 0; dirty();
  setTimeout(() => addSys(`Login-Serie: Tag ${L.n}. Deine Belohnung wartet unter Menü → Chronik.`), 4000);
}
V20.tick.push(loginTick);

// ---------- Jahreszeiten und Wetter ----------
const SEASON_FX = ['Frühling: Pflanzen geben öfter ein Stück mehr, Blüten überall', 'Sommer: +15 % Gold, öfter doppelter Fang beim Angeln', 'Herbst: +15 % Fundglück, buntes Laub', 'Winter: +15 % Erfahrung, Schnee im Grünland und Nordwald'];
V20.recalc.push(() => { const s = G3.season; if (s === 1) X20.gold += 15; else if (s === 2) X20.mf += 15; else if (s === 3) X20.xp += 15; if (bloodMoon()) { X20.gold += 40; X20.xp += 40; X20.mf += 30; } });
const WET_T = new Set([3, 15, 29, T4 + 3, T4 + 4, T4 + 5]), FIRE_T = new Set([5, 6, 9, 10, T4 + 9, T4 + 10, T4 + 11, T4 + 15, T4 + 19]);
// ---------- Blutmond ----------
function bloodMoon() { if (scene !== 'world' || !DI.night) return false; try { if (localStorage.getItem('glimmer2-bloodtest')) return true; } catch (e) {} return hash(Math.floor(Date.now() / DAY_MS) * 31 + 7) < .25; }
let bmWas = false, bmBoss = false;
{
  const _td = takeDamage;
  takeDamage = function (d, t) {
    if (scene === 'world') { if (bloodMoon()) d = Math.round(d * 1.3); if (raining()) { if (WET_T.has(t)) d = Math.round(d * 1.15); else if (FIRE_T.has(t)) d = Math.round(d * .85); } if (G3.season === 3 && curBiome === BI.FROST) d = Math.round(d * 1.1); }
    return _td.call(this, d, t);
  };
}
V20.tick.push(now => {
  const bm = bloodMoon();
  if (bm !== bmWas) {
    bmWas = bm; recalc();
    if (bm) { toast('Der Blutmond geht auf! Gegner treffen härter, geben aber viel mehr Gold, Erfahrung und Beute.'); addSys('Blutmond: +30 % Gegnerschaden, +40 % Gold und Erfahrung, +30 % Fundglück. Irgendwo streift der Schnitter umher.'); sfx.roar && sfx.roar(); shake(5, 400); bmBoss = false; }
    else { addSys('Der Blutmond verblasst.'); tmpClear(m => m.t === T4 + 21); }
  }
  if (bm && !bmBoss && !inSafe(me.x, me.y) && ST.lvl >= 8) { bmBoss = true; const [x, y] = freeNear(me.x + rnd(-1, 1) * 9, me.y + rnd(-1, 1) * 7, 4); const m = tmpSpawn(x, y, T4 + 21, { hpM: 1.4 }); m.secret = 'schnitter'; addSys('Ein kalter Wind: der Blutmond-Schnitter ist in deiner Nähe erschienen.'); }
  // seltene Nacht-Gegner
  if (scene === 'world' && DI.night && !inSafe(me.x, me.y) && ST.lvl >= 5 && Math.random() < .012 && ![...M.values()].some(m => m.t === T4 + 20 && !m.dead)) { const [x, y] = freeNear(me.x + (Math.random() < .5 ? -7 : 7), me.y + rnd(-4, 4), 3); tmpSpawn(x, y, T4 + 20, { hpM: 1.5 }); floatText(x, y - 2, 'Ein Nachtmahr!', '#c08aff', true); }
  if (!DI.night) tmpClear(m => m.t === T4 + 20 && !m.target);
});
{
  const _d = draw;
  draw = function (now) { const r = _d.apply(this, arguments); if (bmWas && scene === 'world' && $('title').hidden) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(150,0,24,${.15 + .04 * Math.sin(now / 900)})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); } return r; };
  const _uh = updateHud; let lastBm = 0;
  updateHud = function (now) { const r = _uh.apply(this, arguments); if (bmWas && now - lastBm > 400) { lastBm = now; const e = $('hudTime'); if (e && !/Blutmond/.test(e.textContent)) e.textContent += ' · Blutmond'; } return r; };
}
// ---------- Invasionen ----------
let INV = null, invNext = performance.now() + 9 * 60000;
function startInvasion() {
  if (INV || scene !== 'world' || inSafe(me.x, me.y) || me.dead) return false;
  const near = [...M.values()].filter(m => !m.dead && !BOSS(m.t) && !(spawns[m.sp] && spawns[m.sp].tmp) && Math.hypot(m.x - me.x, m.y - me.y) < 28);
  if (!near.length) return false;
  const types = [...new Set(near.map(m => m.t))].slice(0, 3);
  INV = { wave: 0, types, x: me.x, y: me.y, until: performance.now() + 240000, n: 0 };
  toast(`Invasion im Gebiet ${ZONE_NAMES[curBiome] || ''}! Drei Wellen rücken an.`); addSys('Weltereignis: Invasion. Besiege alle drei Wellen in 4 Minuten. Belohnung: Gold, Erfahrung, Elitemarken, Ruf.'); sfx.roar && sfx.roar(); shake(6, 400);
  invWave(); return true;
}
function invWave() {
  INV.wave++; const n = INV.wave === 3 ? 4 : 4 + INV.wave;
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, [x, y] = freeNear(me.x + Math.cos(a) * 7, me.y + Math.sin(a) * 6, 2.5); const m = tmpSpawn(x, y, pick(INV.types), { inv: 1 }); m.target = myPeer; m.alertAt = performance.now(); if (INV.wave === 3 && k === 0) { m.elite = true; m.max *= 4; m.hp = m.max; eliteMods(m); } }
  addSys(`Invasion: Welle ${INV.wave} von 3.`);
}
V20.tick.push(now => {
  if (!INV) { if (now > invNext) { invNext = now + rnd(11, 16) * 60000; if (ST.lvl >= 6 && !bmWas) startInvasion(); } return; }
  const left = [...M.values()].filter(m => m.inv && !m.dead).length;
  if (now > INV.until || scene !== 'world') { tmpClear(m => m.inv); toast('Die Invasion ist weitergezogen.'); INV = null; return; }
  if (!left) {
    if (INV.wave < 3) invWave();
    else { const g = 500 + ST.lvl * 70, xp = 600 + ST.lvl * 150; me.gold += g; gainXp(xp); me.v20.marks += 8; repAdd(nearTown(me.x, me.y), 60); wkProg('inv', 1); toast(`Invasion abgewehrt! +${g} Gold, +${xp} EP, 8 Elitemarken, Ruf`); sfx.ach(); INV = null; dirty(); }
  }
});
window.startInvasion = startInvasion;

// ---------- Ruf bei den Städten ----------
const REP_LV = [0, 150, 600, 1800, 5000], REP_N = ['Fremder', 'Bekannt', 'Geachtet', 'Verehrt', 'Held'];
const REP_MOUNT = ['greifhirsch', 'sandlaeufer', 'tannenhirsch', 'lianenechse', 'prismaross', 'eisbaer', 'ahornhirsch', 'moorross', 'duenenlaeufer', 'glutross'];
Object.assign(MOUNTS, {
  dorf: { name: 'Glimmerross', spd: 1.3, filter: 'sepia(1) saturate(2.5) brightness(1.25)', rep: 1, desc: 'Ruf-Belohnung.' },
  sandlaeufer: { name: 'Sandläufer', spd: 1.3, filter: 'sepia(.9) saturate(1.6) brightness(1.3)', rep: 1, desc: 'Ruf-Belohnung aus Sandhafen.' }, tannenhirsch: { name: 'Tannenross', spd: 1.3, filter: 'hue-rotate(70deg) saturate(1.4) brightness(.8)', rep: 1, desc: 'Ruf-Belohnung aus Tannwacht.' },
  lianenechse: { name: 'Dschungelross', spd: 1.35, filter: 'hue-rotate(90deg) saturate(2)', rep: 1, desc: 'Ruf-Belohnung aus Lianenheim.' }, prismaross: { name: 'Prismaross', spd: 1.4, filter: 'hue-rotate(230deg) saturate(2) brightness(1.3)', rep: 1, desc: 'Ruf-Belohnung aus Prismafurt.' },
  eisbaer: { name: 'Gletscherross', spd: 1.4, filter: 'grayscale(.8) brightness(1.8) hue-rotate(180deg)', rep: 1, desc: 'Ruf-Belohnung aus Eiswacht.' }, ahornhirsch: { name: 'Ahornross', spd: 1.45, filter: 'hue-rotate(-15deg) saturate(2.4) brightness(1.15)', rep: 1, desc: 'Ruf-Belohnung aus Ahornruh.' },
  moorross: { name: 'Moorross', spd: 1.45, filter: 'hue-rotate(110deg) saturate(.8) brightness(.7)', rep: 1, desc: 'Ruf-Belohnung aus Laternenhafen.' }, duenenlaeufer: { name: 'Dünenläufer', spd: 1.45, filter: 'sepia(1) saturate(3) brightness(1.4)', rep: 1, desc: 'Ruf-Belohnung aus Sonnentor.' },
  glutross: { name: 'Glutross', spd: 1.5, filter: 'hue-rotate(-40deg) saturate(3) brightness(.9) contrast(1.3)', rep: 1, desc: 'Ruf-Belohnung aus Glutschmiede. Das schnellste Reittier.' },
});
const REP_PLACES = [{ name: 'Dorf Glimmerholm', x: CX, y: CY, mount: 'dorf' }].concat(TOWNS.map((t, i) => ({ name: t.name, x: t.x, y: t.y, mount: REP_MOUNT[i + 1] })));
function nearTown(x, y) { let b = 0, bd = 1e9; REP_PLACES.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = i; } }); return b; }
const repLvl = i => { const v = me.v20.rep[i] || 0; let l = 0; while (l < 4 && v >= REP_LV[l + 1]) l++; return l; };
function repAdd(i, n) { const l0 = repLvl(i); me.v20.rep[i] = (me.v20.rep[i] || 0) + n; const l = repLvl(i); if (l > l0) { toast(`Ruf in ${REP_PLACES[i].name}: ${REP_N[l]}!`); addSys(`Dein Ruf in ${REP_PLACES[i].name} ist jetzt „${REP_N[l]}“. Belohnung unter Chronik → Ruf.`); sfx.ach(); } }
function repKill(msg) { if (scene !== 'world') return; repAdd(nearTown(msg.x, msg.y), BOSS(msg.t) ? 40 : msg.e ? 8 : 1); }
REP_PLACES.forEach((p, i) => TITLES.push(['rep' + i, 'Held von ' + p.name.replace('Dorf ', ''), () => repLvl(i) >= 4]));
const REP_REW = [null, ['Neue Farbe und 5 Elitemarken', i => { unlockDye(4 + (i % 8)); me.v20.marks += 5; }], ['Große Rune und 10 Heiltränke', () => { addRune(pick(RUNE_IDS) + 2); me.potions = Math.min(99, me.potions + 10); }], ['Reittier der Stadt', i => { const id = REP_PLACES[i].mount; if (!me.mounts.includes(id)) me.mounts.push(id); addSys(`Neues Reittier im Stall: ${MOUNTS[id].name}.`); }], ['Titel „Held von …“, Meisterliche Rune, 2000 Gold', () => { addRune(pick(RUNE_IDS) + 3); me.gold += 2000; }]];
CHRON.push({ id: 'ruf', name: 'Ruf', dot: () => REP_PLACES.some((p, i) => repLvl(i) > ((me.v20.sb.repGot || {})[i] || 0)), render(body) {
  body.append(el('p', 'muted', 'Ruf bekommst du für besiegte Gegner, Champions, Bosse und abgewehrte Invasionen im Umland einer Stadt, und für Spenden. Jede Stufe schaltet eine Belohnung frei.'));
  me.v20.sb.repGot = me.v20.sb.repGot || {};
  REP_PLACES.forEach((p, i) => {
    const v = me.v20.rep[i] || 0, l = repLvl(i), got = me.v20.sb.repGot[i] || 0; if (!v && i > 0 && !(me.towns & (1 << (i - 1)))) return;
    const c = card20(`${p.name} · ${REP_N[l]}`); c.append(bar20(v - REP_LV[l], (REP_LV[l + 1] || v) - REP_LV[l] || 1, l < 4 ? `${v} / ${REP_LV[l + 1]}` : 'Höchste Stufe'));
    const row = el('div', 'row');
    if (got < l) row.append(btn20(`Belohnung abholen: ${REP_REW[got + 1][0]}`, () => { REP_REW[got + 1][1](i); me.v20.sb.repGot[i] = got + 1; sfx.ach(); dirty(); renderSheet(); }, 'gold'));
    else if (l < 4) row.append(el('span', 'muted', `Nächste Stufe: ${REP_REW[l + 1][0]}`));
    const mats = Object.keys(me.mat).filter(k => me.mat[k] >= 10 && MATS[k]);
    if (mats.length && l < 4) row.append(btn20(`Spenden: 10 ${MATS[mats[0]][0]} → 25 Ruf`, () => { me.mat[mats[0]] -= 10; repAdd(i, 25); dirty(); renderSheet(); }));
    c.append(row); body.append(c);
  });
} });

// ---------- Arena ----------
let ARENA = null, arenaKey = 9000;
function arenaTypes() { const out = []; MT.forEach((d, t) => { if (!d.boss && t !== T4 + 20 && t !== T4 + 23 && (d.lv || 1) <= ST.lvl + 2 && (d.lv || 1) >= ST.lvl * .35 - 2 && !(t >= 13 && t <= 15)) out.push(t); }); return out.length ? out : [0, 1]; }
function arenaEnter() {
  if (scene !== 'world' || me.dead) { toast('Die Arena betrittst du von der Welt aus.'); return; }
  closeSheet();
  const keep = { x: me.x, y: me.y };
  enterDungeon({ id: 3, arena: true, name: 'Arena der Tausend Klingen', sub: 'Wellen ohne Ende', lvl: 1, x: Math.floor(me.x), y: Math.floor(me.y), theme: 'fort', mobs: [0, 0, 0], boss: 12, tier: clamp(Math.floor(ST.lvl / 6), 1, 6) });
  worldReturn = keep; DM.clear(); dungeon.chests.length = 0; dungeon.bossIdx = -1; dungeon.cleared = false;
  const b = dungeon.boss; me.x = b.cx + .5; me.y = b.cy + 1.5;
  ARENA = { wave: 0, next: performance.now() + 2500, cx: b.cx + .5, cy: b.cy + .5, got: 0 };
  toast('Arena! Halte so viele Wellen durch wie du kannst. Menü → Chronik → Arena zum Verlassen.');
}
function arenaWave(now) {
  const A = ARENA; A.wave++; const w = A.wave, boss = w % 5 === 0, types = arenaTypes(), n = boss ? 2 : Math.min(9, 3 + Math.floor(w / 2));
  const hpM = 1 + w * .12, pw = 1 + w * .06;
  for (let k = 0; k < n; k++) {
    const a = Math.random() * 6.28, r = rnd(2.5, 4.5); let x = A.cx + Math.cos(a) * r, y = A.cy + Math.sin(a) * r * .7; if (!canStand(x, y)) { x = A.cx; y = A.cy; }
    const t = boss && k === 0 ? T4 + 24 : pick(types), key = arenaKey++, m = newMonster(key, { x, y, t }, null, true);
    m.elite = false; m.em = null; m.max = MT[t].hp; if (window.applyScale) try { applyScale(m); } catch (e) {}
    m.max = Math.round(m.max * hpM * (boss && k === 0 ? 1 + w * .1 : 1)); m.hp = m.max; m.hpPct = 100; m.pw = (m.pw || 1) * pw; m.arena = 1; m.alertAt = now; DM.set(key, m);
  }
  floatText(me.x, me.y - 2.4, boss ? `Welle ${w}: Arenameister Krag!` : `Welle ${w}`, '#ffd23a', true); (sfx.quest || sfx.coin)();
}
V20.tick.push(now => {
  if (!ARENA) return;
  if (scene !== 'dungeon' || !dungeon || !dungeon.def.arena) { arenaEnd(); return; }
  if (me.dead) { arenaEnd(); return; }
  const left = [...DM.values()].filter(m => m.arena && !m.dead).length;
  if (!left && now > ARENA.next) {
    if (ARENA.wave > 0) { const c = 1 + Math.floor(ARENA.wave / 3); me.v20.aren += c; ARENA.got += c; wkProg('arena', 1); if (ARENA.wave > me.v20.rec.arena) me.v20.rec.arena = ARENA.wave; me.hp = Math.min(ST.maxHp, me.hp + ST.maxHp * .15); if (ARENA.wave % 5 === 0) { addRune(randRune(ARENA.wave / 100), me.x, me.y); me.v20.marks += 3; } dirty(); }
    for (const [k, m] of DM) if (m.arena && m.dead) DM.delete(k);
    ARENA.next = now + 2200; arenaWave(now);
  } else if (left) ARENA.next = now + 1800;
});
{ const _die20 = die; die = function () { const g = me.gold, ar = !!ARENA; const r = _die20.apply(this, arguments); if (ar) { me.gold = g; document.getElementById('veilText').textContent = 'Die Arena ist vorbei. Du verlierst nichts und wachst gleich draußen auf.'; } return r; }; }
V20.tick.push(() => { if (!ARENA && scene === 'dungeon' && dungeon && dungeon.def.arena && !me.dead) leaveDungeon(); });
function arenaEnd() { if (!ARENA) return; const A = ARENA; ARENA = null; recAdd('arena', A.wave - 1); addSys(`Arena beendet nach Welle ${Math.max(0, A.wave - 1)}. Verdient: ${A.got} Arenamünzen. Rekord: Welle ${me.v20.rec.arena}.`); dirty(); }
function recAdd(k, v) { if (v <= 0) return; me.v20.sb.runs = me.v20.sb.runs || {}; const a = me.v20.sb.runs[k] = me.v20.sb.runs[k] || []; a.push([v, V20.day()]); a.sort((x, y) => y[0] - x[0]); a.length = Math.min(a.length, 5); }
const SHOP20 = [
  ['Kleine Rune nach Wahl des Zufalls', { aren: 12 }, () => addRune(pick(RUNE_IDS) + 1)], ['Große Rune', { aren: 40 }, () => addRune(pick(RUNE_IDS) + 2)], ['Meisterliche Rune', { aren: 120 }, () => addRune(pick(RUNE_IDS) + 3)],
  ['Legendäre Kiste (Teil mit 2 Sockeln)', { aren: 60 }, () => { const it = rollAffixes({ s: pick(ITEM_KINDS), t: clamp(Math.floor(ST.lvl / 5), 1, 6), r: 3, q: 1 }); it.so = 2; if (me.inv.length < INV_MAX) { me.inv.push(it); seeItem(it); addSys(`Aus der Kiste: ${itemName(it)}.`); } else { me.v20.aren += 60; toast('Deine Tasche ist voll.'); } }],
  ['10 Heiltränke', { aren: 8 }, () => { me.potions = Math.min(99, me.potions + 10); }], ['Farbe Glutorange', { aren: 30 }, () => unlockDye(10)],
  ['Große Rune', { marks: 30 }, () => addRune(pick(RUNE_IDS) + 2)], ['Mythische Kiste', { marks: 150 }, () => { const it = rollAffixes({ s: pick(ITEM_KINDS), t: 6, r: 4, q: 1 }); if (me.inv.length < INV_MAX) { me.inv.push(it); seeItem(it); addSys(`Aus der Kiste: ${itemName(it)} (Mythisch).`); } else { me.v20.marks += 150; toast('Deine Tasche ist voll.'); } }], ['Farbe Nachtschwarz', { marks: 20 }, () => unlockDye(6)],
  ['Große Rune', { split: 25 }, () => addRune(pick(RUNE_IDS) + 2)], ['Abgrund-Kiste (Legendär, Stufe +1)', { split: 60 }, () => { const it = rollAffixes({ s: pick(ITEM_KINDS), t: clamp(Math.floor(ST.lvl / 5) + 1, 2, 6), r: 3, q: 1 }); it.so = 2; if (me.inv.length < INV_MAX) { me.inv.push(it); seeItem(it); addSys(`Aus der Kiste: ${itemName(it)}.`); } else { me.v20.split += 60; toast('Deine Tasche ist voll.'); } }], ['Farbe Eisblau', { split: 20 }, () => unlockDye(11)],
];
CHRON.push({ id: 'arena', name: 'Arena & Rekorde', render(body) {
  const a = card20('Arena der Tausend Klingen', 'Gegnerwellen ohne Ende, jede fünfte Welle kommt Arenameister Krag. Jede Welle gibt Arenamünzen, jede fünfte eine Rune. Zwischen den Wellen heilst du ein Stück.');
  const row = el('div', 'row');
  if (ARENA) row.append(btn20('Arena verlassen', () => { closeSheet(); arenaEnd(); leaveDungeon(); }, 'gold')); else row.append(btn20('Arena betreten', arenaEnter, 'gold'));
  row.append(el('span', 'muted', `Rekord: Welle ${me.v20.rec.arena} · Arenamünzen: ${me.v20.aren}`)); a.append(row); body.append(a);
  const wm = WEEKMODS[V20.week() % WEEKMODS.length];
  const r = card20('Deine Rekorde', `Abgrund: Etage ${me.abyss} · Turm der Bändiger: Etage ${me.mon ? me.mon.towerBest || me.mon.tower || 0 : 0} · Arena: Welle ${me.v20.rec.arena} · Mythisch: +${me.xtra ? me.xtra.mythN || 0 : 0}`);
  r.append(el('p', null, `Regel der Woche im Abgrund und im Turm: ${wm[0]}. ${wm[1]}`));
  const runs = me.v20.sb.runs || {}; for (const [k, n] of [['abyss', 'Abgrund-Läufe'], ['arena', 'Arena-Läufe']]) if (runs[k] && runs[k].length) r.append(el('div', 'muted', `${n}: ` + runs[k].map(([v, d]) => `${k === 'abyss' ? 'Etage' : 'Welle'} ${v} (${d.split('-').reverse().slice(0, 2).join('.')}.)`).join(' · ')));
  body.append(r);
  const s = card20('Händler der Kämpfer', `Arenamünzen: ${me.v20.aren} · Elitemarken: ${me.v20.marks} · Abgrundsplitter: ${me.v20.split}`), g = el('div', 'shop-grid');
  for (const [name, cost, fn] of SHOP20) { const b = el('button', 'shop-item'); b.append(el('b', null, name), el('span', null, cost20(cost))); b.addEventListener('click', () => { if (!pay20(cost)) { toast('Dafür reicht es noch nicht.'); return; } fn(); sfx.coin(); dirty(); renderSheet(); }); g.append(b); }
  s.append(g); body.append(s);
} });

// ---------- Abgrund und Turm: Regel der Woche, Splitter ----------
const WEEKMODS = [['Elitewoche', 'Mehr Champions, dafür doppelte Abgrundsplitter.'], ['Reichtum', 'Gegner haben 25 % mehr Leben, geben aber 60 % mehr Gold.'], ['Blutdurst', 'Gegner treffen 15 % härter, jede Etage heilt dich dafür voll.'], ['Runenfieber', 'Jeder Wächter lässt eine Rune fallen.'], ['Eile', 'Gegner sind schneller, Erfahrung +50 %.']];
const weekMod = () => V20.week() % WEEKMODS.length;
{
  const _sa = scaleAbyss;
  scaleAbyss = function (f) {
    const r = _sa.apply(this, arguments), wm = weekMod();
    for (const m of DM.values()) { if (wm === 0 && !BOSS(m.t) && !m.elite && Math.random() < .25) { m.elite = true; m.max *= 3; m.hp = m.max; eliteMods(m); } if (wm === 1) { m.max = Math.round(m.max * 1.25); m.hp = m.max; } if (wm === 4) m.spdM = (m.spdM || 1) * 1.25; }
    if (wm === 2) { dungeon.dmgMul = (dungeon.dmgMul || 1) * 1.15; me.hp = ST.maxHp; }
    if (f % 3 === 1) addSys(`Regel der Woche: ${WEEKMODS[wm][0]}. ${WEEKMODS[wm][1]}`);
    return r;
  };
  const _ac = abyssCleared;
  abyssCleared = function () {
    const f = dungeon.def.floor, wm = weekMod(); const r = _ac.apply(this, arguments);
    const s = Math.ceil(f / 2) * (wm === 0 ? 2 : 1); me.v20.split += s; floatText(me.x, me.y - 2.2, `+${s} Abgrundsplitter`, '#c08aff');
    if (wm === 1) me.gold += Math.round(40 * f * .6); if (wm === 4) gainXp(60 * f); if (wm === 3) addRune(randRune(f / 60), me.x, me.y);
    me.v20.runF = f; return r;
  };
  const _ld = leaveDungeon;
  leaveDungeon = function () { if (dungeon && dungeon.def && dungeon.def.abyss && me.v20.runF) { recAdd('abyss', me.v20.runF); me.v20.runF = 0; } if (ARENA) arenaEnd(); return _ld.apply(this, arguments); };
  const _ra = renderAbyss;
  renderAbyss = function () { const r = _ra.apply(this, arguments); try { const b = $('modal').querySelector('.panel-body'), wm = WEEKMODS[weekMod()]; const c = card20(`Regel der Woche: ${wm[0]}`, `${wm[1]} Jede Etage gibt Abgrundsplitter (du hast ${me.v20.split}). Eintauschen unter Menü → Chronik → Arena & Rekorde.`); b.prepend(c); } catch (e) {} return r; };
}
// Turm der Bändiger: Etagen geben Elitemarken, Rekord wird gezählt
{ let lastTower = me.mon ? me.mon.tower || 0 : 0; V20.tick.push(() => { if (!me.mon) return; const t = me.mon.tower || 0; if (t > lastTower) { const wm = weekMod(); const n = (t - lastTower) * (wm === 0 ? 4 : 2); me.v20.marks += n; me.v20.rec.tower = Math.max(me.v20.rec.tower, t); addSys(`Turm der Bändiger: +${n} Elitemarken für Etage ${t}.`); if (wm === 3) addRune(randRune()); dirty(); } lastTower = t; }); }

// ---------- Dungeon-Stufe Heroisch ----------
let pendingHero = false;
{
  const _int = interactables;
  interactables = function () { const out = _int.apply(this, arguments); if (scene === 'world') for (const d of DUNGEONS) if ((me.dclear & (1 << d.id)) && Math.hypot(d.x + .5 - me.x, d.y + 1.5 - me.y) < 3.2) out.push({ kind: 'hero', ref: d, x: d.x - .9, y: d.y + 2.4, label: 'Heroisch betreten' }); return out; };
  const _do = doInteract;
  doInteract = function (it) { if (it && it.kind === 'hero') { pendingHero = true; return enterDungeon(it.ref); } return _do.apply(this, arguments); };
  const _ed = enterDungeon;
  enterDungeon = function (def) {
    const hero = pendingHero; pendingHero = false; const r = _ed.apply(this, arguments);
    if (hero && dungeon) { dungeon.hero = true; for (const m of DM.values()) { if (!BOSS(m.t) && !m.elite && Math.random() < .2) { m.elite = true; m.max *= 3; eliteMods(m); } m.max = Math.round(m.max * 1.8); m.hp = m.max; m.hpPct = 100; m.pw = (m.pw || 1) * 1.35; } toast('Heroisch: Gegner haben 80 % mehr Leben und treffen härter. Der Boss lässt ein Teil mit Sockeln, eine Rune und Elitemarken fallen.'); }
    return r;
  };
  const _dc = dungeonCleared;
  dungeonCleared = function () { const was = dungeon && dungeon.cleared; const r = _dc.apply(this, arguments); if (dungeon && dungeon.cleared && !was && dungeon.hero) { const it = rollAffixes({ s: pick(ITEM_KINDS), t: clamp((dungeon.def.tier || 1) + 1, 1, 6), r: Math.random() < .35 ? 3 : 2, q: .9 }); it.so = Math.max(1, it.so || 0); drops.push({ k: 'i', it, x: me.x + .6, y: me.y + .4, born: performance.now() }); addRune(randRune(.1), me.x, me.y); me.v20.marks += 6; me.v20.dt[dungeon.def.id] = 1; addSys('Heroischer Dungeon geschafft! +6 Elitemarken.'); } return r; };
}

// ---------- Expeditionen der Kreaturen ----------
const EXPED = [
  { n: 'Waldstreifzug', h: 1, lv: 1, give: c => [['holz', 6 + c.lv / 4], ['kraut', 3 + c.lv / 8], ['beere', 3 + c.lv / 8]], gold: 60 },
  { n: 'Bergwanderung', h: 3, lv: 10, give: c => [['erz', 8 + c.lv / 3], ['stein', 8 + c.lv / 3], ['gold', 1 + c.lv / 20]], gold: 200 },
  { n: 'Ruinensuche', h: 6, lv: 20, give: c => [['knochen', 4 + c.lv / 6], ['pilz', 4 + c.lv / 8]], gold: 600, item: .5, rune: .35 },
  { n: 'Reise an den Rand der Welt', h: 10, lv: 35, give: c => [['prisma', 3 + c.lv / 12], ['eis', 3 + c.lv / 12], ['liane', 3 + c.lv / 12]], gold: 1500, item: .9, rune: .7, marks: 8 },
];
function expedDone(e) { return Date.now() >= e.t0 + EXPED[e.z].h * 3600000 * (localStorage.getItem('glimmer2-exptest') ? .00001 : 1); }
function expedClaim(i) {
  const e = me.v20.exp[i], X = EXPED[e.z], c = me.mon.box.concat(me.mon.team).find(c => c.u === e.u) || { lv: e.lv || 5 }; const out = [];
  for (const [id, n] of X.give(c)) if (MATS[id]) { const k = Math.round(n * rnd(.8, 1.3)); addMat(id, k); out.push(`${k} ${MATS[id][0]}`); }
  const g = Math.round(X.gold * (1 + c.lv / 40)); me.gold += g; out.push(`${g} Gold`);
  if (X.item && Math.random() < X.item && me.inv.length < INV_MAX) { const it = rollItem(clamp(Math.floor(c.lv / 8), 1, 6), .12); me.inv.push(it); seeItem(it); out.push(itemName(it)); }
  if (X.rune && Math.random() < X.rune) { const id = randRune(c.lv / 300); me.v20.runes[id] = (me.v20.runes[id] || 0) + 1; out.push(runeName(id)); }
  if (X.marks) { me.v20.marks += X.marks; out.push(`${X.marks} Elitemarken`); }
  if (c.u != null && typeof monGainXp === 'function') try { monGainXp(c, 40 * X.h * (10 + c.lv)); } catch (er) {}
  me.v20.exp.splice(i, 1); addSys(`Expedition „${X.n}“ zurück: ${out.join(', ')}.`); sfx.chest(); dirty();
}
// ---------- Lager-Bewohner ----------
const RESJOB = { holz: ['Holzfäller', [['holz', 6]]], stein: ['Steinmetzin', [['stein', 4], ['erz', 2]]], garten: ['Gärtner', [['kraut', 3], ['beere', 3], ['pilz', 2]]], werk: ['Runenschleiferin', []] };
function resPending() { const R = me.v20.res; if (!R.t) return null; const h = Math.min(12, (Date.now() - R.t) / 3600000 * (localStorage.getItem('glimmer2-exptest') ? 3600 : 1)); const out = {}; for (const [k, lv] of Object.entries(R.job)) for (const [id, per] of RESJOB[k][1]) out[id] = (out[id] || 0) + Math.floor(per * lv * h); if (R.job.werk && h >= 12 / R.job.werk) out._rune = 1; return { h, out }; }
// ---------- Söldner ----------
const MERC_N = ['Söldnerin Kara', 'Söldner Bram', 'Söldnerin Ylva'];
const mercLvXp = l => 200 + l * l * 60;
function mercXp(n) { const m = me.v20.merc; if (!m || !m.on) return; m.xp += n * .5; while (m.lv < ST.lvl && m.xp >= mercLvXp(m.lv)) { m.xp -= mercLvXp(m.lv); m.lv++; addSys(`${MERC_N[m.id]} ist jetzt Stufe ${m.lv}.`); } }
const mercDmg = () => { const m = me.v20.merc; return Math.round((8 + m.lv * 3.2 + (m.w ? (itemStats(m.w).atk || 0) * 1.3 : 0)) * (1 + (m.a ? (itemStats(m.a).def || 0) / 300 : 0)) * (window.mercBoost ? window.mercBoost() : 1)); };
const MERC = { x: me.x, y: me.y, dir: 0, moving: false, swingAt: -1e9, cd: 0 };
{
  let last = performance.now();
  const _step = step;
  step = function (dt) {
    const r = _step.apply(this, arguments); const m = me.v20.merc; if (!m || !m.on || me.dead) return r;
    const now = performance.now(); const list = viewMonsters(); let tg = null, bd = 6;
    for (const o of list) { if (o.dead) continue; const d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd && (o.target || o.hpPct < 100)) { bd = d; tg = o; } }
    const gx = tg ? tg.x - (tg.x > MERC.x ? .9 : -.9) : me.x - 1.1, gy = tg ? tg.y + .1 : me.y + .5, dx = gx - MERC.x, dy = gy - MERC.y, d = Math.hypot(dx, dy);
    if (d > 14) { MERC.x = me.x - 1; MERC.y = me.y; }
    else if (d > .25) { const sp = Math.min(d, (tg ? 5.2 : 4.6) * (typeof dt === 'number' && dt < 1 ? dt : .016)); MERC.x += dx / d * sp; MERC.y += dy / d * sp; MERC.moving = true; MERC.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); } else MERC.moving = false;
    if (tg && Math.hypot(tg.x - MERC.x, tg.y - MERC.y) < 1.5 && now > MERC.cd) { MERC.cd = now + 1100; MERC.swingAt = now; MERC.dir = tg.x > MERC.x ? 1 : 3; const dmg = Math.round(mercDmg() * rnd(.85, 1.15)); floatText(tg.x + rnd(-.2, .2), tg.y - 1.2, String(dmg), '#ffd9a0'); tg.hitAt = now; if (scene === 'dungeon') dungeonHit(tg, dmg); else if (isHost) hostHit(tg.sp, dmg, myPeer); }
    return r;
  };
  const _ee = window.extraEnts;
  window.extraEnts = function (list) {
    if (_ee) _ee.apply(this, arguments); const m = me.v20.merc; if (!m || !m.on || me.dead) return;
    list.push({ y: MERC.y, k: 'x', draw(s, cam, z, now) { const X = MERC.x * s - cam.cx, Y = MERC.y * s - cam.cy; drawKnight(X, Y, z, { dir: MERC.dir, color: ['#c0304a', '#3f6fb0', '#3f8a4e'][m.id], a: m.a ? lookT(m.a) : 1, w: m.w ? lookT(m.w) : 1, s: 1, h: m.a ? lookT(m.a) : 1, moving: MERC.moving, swingAt: MERC.swingAt, seed: 3 }, now); return { X, Y, label: `${MERC_N[m.id]}  ${m.lv}`, id: 'merc', z }; } });
  };
}
let lagerPick = null;
CHRON.push({ id: 'lager', name: 'Lager & Reisen', dot: () => me.v20.exp.some(expedDone), render(body) {
  // Söldner
  const M2 = me.v20.merc, mc = card20('Söldner', 'Ein Begleiter, der an deiner Seite kämpft, mit dir aufsteigt (höchstens deine Stufe) und eine eigene Waffe und Rüstung trägt.');
  if (!M2) { const row = el('div', 'row'); MERC_N.forEach((n, i) => row.append(btn20(`${n} anheuern · 2000 Gold`, () => { if (ST.lvl < 10) { toast('Söldner folgen dir erst ab Stufe 10.'); return; } if (me.gold < 2000) { toast('Zu wenig Gold.'); return; } me.gold -= 2000; me.v20.merc = { id: i, on: 1, lv: Math.max(1, ST.lvl - 5), xp: 0, w: null, a: null }; MERC.x = me.x - 1; MERC.y = me.y; sfx.ach(); dirty(); renderSheet(); }))); mc.append(row); }
  else {
    mc.append(el('p', null, `${MERC_N[M2.id]} · Stufe ${M2.lv} · Schaden pro Hieb etwa ${mercDmg()}`), bar20(Math.round(M2.xp), mercLvXp(M2.lv), M2.lv >= ST.lvl ? 'wartet auf dich' : undefined));
    const row = el('div', 'row'); row.append(btn20(M2.on ? 'Im Lager lassen' : 'Mitnehmen', () => { M2.on = M2.on ? 0 : 1; MERC.x = me.x - 1; MERC.y = me.y; dirty(); renderSheet(); }));
    for (const [k, s, n] of [['w', 'w', 'Waffe'], ['a', 'a', 'Rüstung']]) row.append(btn20(`${n}: ${M2[k] ? itemName(M2[k]) : 'keine'}`, () => { lagerPick = lagerPick === k ? null : k; renderSheet(); }, lagerPick === k ? 'gold' : ''));
    mc.append(row);
    if (lagerPick) { const box = el('div', 'pick20'), s = lagerPick; const opts = me.inv.map((o, i) => [o, i]).filter(([o]) => o.s === s); if (!opts.length) box.append(el('p', 'muted', 'Kein passendes Teil in der Tasche.')); for (const [o, i] of opts.slice(0, 10)) box.append(btn20(`${itemName(o)} (${RARITY[o.r]})`, () => { const old = M2[s]; M2[s] = o; if (old) me.inv[i] = old; else me.inv.splice(i, 1); lagerPick = null; dirty(); renderSheet(); })); mc.append(box); }
  }
  body.append(mc);
  // Expeditionen
  const ec = card20('Expeditionen', 'Schick Kreaturen aus deiner Box auf Reisen. Sie bringen Rohstoffe, Gold und manchmal Ausrüstung oder Runen mit, auch während das Spiel zu ist. Bis zu 3 gleichzeitig. Es reisen nur Kreaturen aus der Box, dein Team bleibt bei dir.');
  if (!(me.mon && me.mon.started)) ec.append(el('p', 'muted', 'Dafür brauchst du Kreaturen. Bändigerin Wenna im Dorf gibt dir die erste.'));
  else {
    me.v20.exp.forEach((e, i) => { const X = EXPED[e.z], c = me.mon.box.concat(me.mon.team).find(c => c.u === e.u), nm = c && typeof SP !== 'undefined' && SP[c.s] ? SP[c.s].n : 'Kreatur', done = expedDone(e), row = el('div', 'row'); row.append(el('span', null, `${nm} · ${X.n}`)); if (done) row.append(btn20('Beute abholen', () => { expedClaim(i); renderSheet(); }, 'gold')); else row.append(el('span', 'muted', `noch ${fmtT(e.t0 + X.h * 3600000 - Date.now())}`)); ec.append(row); });
    if (me.v20.exp.length < 3) { const g = el('div', 'shop-grid'); EXPED.forEach((X, z) => { const b = el('button', 'shop-item'); b.append(el('b', null, X.n), el('small', 'muted', `${X.h} Stunde${X.h > 1 ? 'n' : ''} · Kreatur ab Stufe ${X.lv}`), el('span', null, X.give({ lv: 20 }).map(([id]) => MATS[id] ? MATS[id][0] : id).join(', ') + (X.item ? ', Ausrüstung' : '') + (X.rune ? ', Runen' : ''))); b.addEventListener('click', () => { const busy = new Set(me.v20.exp.map(e => e.u)); if (!me.mon.box.some(c => c.lv >= X.lv && !busy.has(c.u))) { toast(`Keine Kreatur frei. Sie muss in der Box liegen (Reiter „Kreaturen“ → „In die Box“) und mindestens Stufe ${X.lv} haben.`); return; } closeSheet(); openPicker(`Wer geht auf „${X.n}“?`, c => c.lv >= X.lv && !busy.has(c.u) && !me.mon.team.includes(c), c => { if (me.v20.exp.length >= 3 || me.v20.exp.some(e => e.u === c.u)) { closeModal(); return; } me.v20.exp.push({ u: c.u, z, t0: Date.now(), lv: c.lv }); closeModal(); toast(`${SP[c.s] ? SP[c.s].n : 'Deine Kreatur'} ist aufgebrochen: ${X.n}.`); dirty(); }); }); g.append(b); }); ec.append(g); }
  }
  body.append(ec);
  // Bewohner
  const rc = card20('Bewohner deines Lagers', 'Bewohner arbeiten rund um die Uhr für dich, auch wenn das Spiel zu ist (höchstens 12 Stunden am Stück). Dafür brauchst du ein eigenes Lager (Menü → Karte).');
  if (!me.v19.camp) rc.append(el('p', 'muted', 'Du hast noch kein Lager.'));
  else {
    const R = me.v20.res, p = resPending();
    if (p) { const txt = Object.entries(p.out).filter(([k, n]) => n > 0).map(([k, n]) => k === '_rune' ? 'eine Rune' : `${n} ${MATS[k][0]}`).join(', '); const row = el('div', 'row'); row.append(el('span', null, txt ? `Bereit: ${txt}` : 'Noch nichts fertig.')); if (txt) row.append(btn20('Einsammeln', () => { for (const [k, n] of Object.entries(p.out)) { if (k === '_rune') addRune(randRune(.05)); else if (n > 0) addMat(k, n); } R.t = Date.now(); sfx.coin(); dirty(); renderSheet(); }, 'gold')); rc.append(row); }
    for (const [k, [name, prod]] of Object.entries(RESJOB)) { const lv = R.job[k] || 0, cost = { gold: 800 * (lv + 1) * (k === 'werk' ? 3 : 1), holz: 15 * (lv + 1), stein: 10 * (lv + 1) }; const row = el('div', 'row'); row.append(el('span', null, `${name} ${lv ? 'Stufe ' + lv : '(nicht da)'} · ${prod.length ? prod.map(([id, n]) => `${n * Math.max(1, lv)} ${MATS[id][0]}`).join(', ') + ' pro Stunde' : `eine Rune alle ${Math.round(12 / Math.max(1, lv))} Stunden`}`)); if (lv < 3) row.append(btn20(`${lv ? 'Ausbilden' : 'Anwerben'} · ${cost20(cost)}`, () => { if (me.v19.camp.lv < 2 + (lv > 0 ? 1 : 0) && k !== 'holz') { toast('Bau dafür erst dein Lager weiter aus.'); return; } if (!pay20(cost)) { toast('Dafür fehlt dir etwas.'); return; } const pp = resPending(); if (pp) for (const [id, n] of Object.entries(pp.out)) if (id !== '_rune' && n > 0) addMat(id, n); R.job[k] = lv + 1; R.t = Date.now(); sfx.coin(); dirty(); renderSheet(); })); rc.append(row); }
  }
  body.append(rc);
} });

// ---------- Koch-Turnier (täglich) und Chronik-Startseite ----------
function cookDish() { const ids = Object.keys(FOODS).filter(k => !FOODS[k].event); return ids[Math.floor(wrng(Math.floor(Date.now() / 86400000) * 13 + 5)() * ids.length)]; }
function cookNote(kind, id) { if (kind !== 'cook') return; const C = me.v20.cook && me.v20.cook.d === V20.day() ? me.v20.cook : (me.v20.cook = { d: V20.day(), pts: 0, n: 0 }); if (id !== cookDish() || C.n >= 3) return; C.n++; const p = 40 + profLvl('koch') * 12 + rint(0, 30); C.pts += p; toast(`Koch-Turnier: ${FOODS[id].name} bringt ${p} Punkte (${C.n}/3 Versuche).`); }
function cookBoard(dayKey, mine) { const R = wrng(dayKey * 17 + 1), rows = (typeof botState !== 'undefined' ? botState : []).slice(0, 9).map(b => ({ nick: b.nick, p: Math.round(60 + R() * 330) })); if (mine > 0) rows.push({ nick: me.nick, p: mine, me: true }); return rows.sort((a, b) => b.p - a.p); }
function cookSettle() { const C = me.v20.cook; if (!C || C.d === V20.day() || C.paid) return; const rank = cookBoard(Math.floor(Date.now() / 86400000), C.pts).findIndex(r => r.me) + 1; if (rank > 0) { const g = Math.round((rank === 1 ? 1500 : rank <= 3 ? 800 : 300) * (1 + ST.lvl / 30)); me.gold += g; me.v20.marks += rank === 1 ? 10 : rank <= 3 ? 5 : 2; addSys(`Koch-Turnier von gestern: Platz ${rank}. +${g} Gold und Elitemarken.`); sfx.ach(); } C.paid = 1; dirty(); }
V20.tick.push(cookSettle);
CHRON.unshift({ id: 'woche', name: 'Woche', dot: () => me.v20.login.got === 0, render(body) {
  wkEnsure();
  const L = me.v20.login, lc = card20(`Login-Serie: Tag ${L.n}`, 'Jeden Tag reinschauen lohnt sich. Lässt du einen Tag aus, beginnt die Serie neu. Nach Tag 7 geht es von vorn los.');
  const days = el('div', 'login7'); LOGIN_REW.forEach(([txt], i) => { const cur = (L.n - 1) % 7, d = el('div', 'ld' + (i < cur || (i === cur && L.got) ? ' got' : i === cur ? ' cur' : '')); d.append(el('b', null, 'Tag ' + (i + 1)), el('small', null, txt)); days.append(d); }); lc.append(days);
  if (!L.got && L.n > 0) lc.append(btn20('Belohnung abholen', () => { const r = LOGIN_REW[(L.n - 1) % 7]; r[1](); L.got = 1; toast(`Login-Serie Tag ${L.n}: ${r[0]}`); sfx.ach(); dirty(); renderSheet(); }, 'gold'));
  body.append(lc);
  const wc = card20('Wochenaufträge', 'Jede Woche fünf neue. Jeder gibt Gold, Erfahrung und 6 Elitemarken, alle fünf zusammen eine Wochentruhe mit legendärem Teil, Großer Rune und 25 Elitemarken.');
  for (const q of me.v20.wk.list) { const r = el('div', 'wkq' + (q.done ? ' up' : '')); r.append(el('span', null, `${q.done ? '✔' : '○'} ${q.text}`), bar20(Math.min(q.c, q.n), q.n)); wc.append(r); }
  body.append(wc);
  const se = G3.season, sc = card20(`Jahreszeit: ${SEASON_NAMES[se]}`, `${SEASON_FX[se]}. Wechselt alle zwei Tage, nächster Wechsel in ${fmtT(SEASON_MS - (Date.now() + SEASON_MS) % SEASON_MS)}.`);
  sc.append(el('p', 'muted', 'Wetter: Bei Regen treffen Sumpf- und Moorwesen 15 % härter, Feuerwesen 15 % schwächer. Im Blutmond (etwa jede vierte Nacht) ist alles gefährlicher und lohnender.'));
  body.append(sc);
  const dish = cookDish(), C = me.v20.cook && me.v20.cook.d === V20.day() ? me.v20.cook : { pts: 0, n: 0 }, kc = card20('Koch-Turnier des Tages', `Heute gefragt: ${FOODS[dish].name}. Koche es bis zu dreimal an einem Lagerfeuer oder Herd, jede Portion bringt Punkte (mehr mit höherem Kochen-Beruf). Abgerechnet wird am nächsten Tag. Das Angel-Turnier findest du weiter bei Fenn am Glimmerhof.`);
  const ol = el('ol', 'board'); cookBoard(Math.floor(Date.now() / 86400000), C.pts).slice(0, 6).forEach((r, i) => { const li = el('li'); if (r.me) li.className = 'mine'; li.append(el('span', 'rank', String(i + 1)), el('span', 'name', r.nick), el('span', 'muted', ''), el('span', 'lv', r.p + ' Punkte')); ol.append(li); }); kc.append(ol); body.append(kc);
} });
CHRON.push({ id: 'beruf', name: 'Berufe', render(body) {
  for (const [k, [name, how, perk]] of Object.entries(PROF)) { const l = profLvl(k), x = me.v20.prof[k] || 0, c = card20(`${name} · Stufe ${l}`, `So lernst du: ${how}. Vorteile: ${perk}.`); c.append(l < 10 ? bar20(x - PROF_XP[l - 1], PROF_XP[l] - PROF_XP[l - 1]) : el('p', 'up', 'Meister!')); body.append(c); }
  const gl = typeof gathLvl === 'function' ? gathLvl() : 1; body.append(card20(`Sammeln · Stufe ${gl}`, 'Pflanzen pflücken, Bäume fällen. Höhere Stufe: öfter ein Stück mehr.'));
} });
