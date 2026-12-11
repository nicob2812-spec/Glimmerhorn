'use strict';
// ================= Beute 2.0: Zufallsboni, Sockel und Runen, Aussehen, Elite-Gegner, Sammelbuch, Fällen =================
// ---------- Zufallsboni ----------
const AFX = {
  atk: { n: 'Angriff', pre: 'Scharfe', v: t => 2 + t * 2, st: 1 }, def: { n: 'Rüstung', pre: 'Standhafte', v: t => 2 + t * 1.6, st: 1 }, hp: { n: 'Leben', pre: 'Zähe', v: t => 12 + t * 12, st: 1 },
  mp: { n: 'Mana', pre: 'Weise', v: t => 8 + t * 6, st: 1 }, spell: { n: 'Zauberschaden', pre: 'Arkane', v: t => 2 + t, st: 1, suf: ' %' }, crit: { n: 'Krit-Chance', pre: 'Tödliche', v: t => 2 + t * .5, st: 1, suf: ' %' },
  spd: { n: 'Tempo', pre: 'Flinke', v: t => 2 + t * .4, st: 1, suf: ' %' }, ls: { n: 'Lebensraub', pre: 'Blutige', v: t => .5 + t * .15, suf: ' %' }, gold: { n: 'Goldfund', pre: 'Goldene', v: t => 6 + t * 2, suf: ' %' },
  xp: { n: 'Erfahrung', pre: 'Gelehrte', v: t => 2 + t * .5, suf: ' %' }, thorn: { n: 'Dornen', pre: 'Dornige', v: t => 6 + t * 2, suf: ' %' }, mf: { n: 'Fundglück', pre: 'Glückliche', v: t => 5 + t * 2, suf: ' %' }, dmg: { n: 'Schaden', pre: 'Wütende', v: t => 1 + t * .3, suf: ' %' },
};
const AFX_KEYS = Object.keys(AFX);
function rollAffixes(it) {
  const n = [0, 1, 2, 3, 4][it.r] || 0; if (!n || it.u) return it;
  const keys = AFX_KEYS.slice(), af = [];
  for (let k = 0; k < n; k++) { const key = keys.splice(Math.floor(Math.random() * keys.length), 1)[0]; af.push([key, Math.max(1, Math.round(AFX[key].v(it.t) * rnd(.7, 1.3) * 10) / 10)]); }
  it.af = af; if (it.r >= 2) it.so = it.r === 4 ? 2 : it.r === 3 ? rint(1, 2) : rint(0, 1);
  return it;
}
const _rollItem20 = rollItem;
rollItem = function (tier, bonus) { const it = _rollItem20.call(this, tier, (bonus || 0) + X20.mf / 400); return rollAffixes(it); };
// ---------- Runen ----------
const RUNES = {
  rub: { n: 'Rubinrune', col: '#ff5a5a', k: 'atk', v: [4, 9, 16], d: 'Angriff' }, sma: { n: 'Smaragdrune', col: '#5ad87a', k: 'hp', v: [20, 45, 90], d: 'Leben' }, sap: { n: 'Saphirrune', col: '#5aa8ff', k: 'mp', v: [20, 45, 90], d: 'Mana' },
  top: { n: 'Topasrune', col: '#ffd23a', k: 'crit', v: [1, 2, 3], d: 'Krit-Chance %' }, ame: { n: 'Amethystrune', col: '#c58af5', k: 'spell', v: [3, 6, 10], d: 'Zauberschaden %' }, ony: { n: 'Onyxrune', col: '#8a8f96', k: 'def', v: [4, 9, 16], d: 'Rüstung' },
  blu: { n: 'Blutrune', col: '#c0304a', k: 'ls', v: [.5, 1, 1.5], d: 'Lebensraub %' }, win: { n: 'Windrune', col: '#bfe8ff', k: 'spd', v: [1, 2, 3], d: 'Tempo %' },
};
const RUNE_IDS = Object.keys(RUNES), RUNE_LV = ['Kleine', 'Große', 'Meisterliche'];
const runeName = id => `${RUNE_LV[+id.slice(3) - 1]} ${RUNES[id.slice(0, 3)].n}`;
const runeTxt = id => { const r = RUNES[id.slice(0, 3)]; return `+${r.v[+id.slice(3) - 1]} ${r.d}`; };
function addRune(id, x, y) { me.v20.runes[id] = (me.v20.runes[id] || 0) + 1; if (x != null) floatText(x, y - 1.6, runeName(id), RUNES[id.slice(0, 3)].col, true); addSys(`Rune gefunden: ${runeName(id)} (${runeTxt(id)}). Einsetzen in der Tasche bei einem Teil mit Sockel.`); }
function randRune(lvBias = 0) { const r = Math.random() + lvBias; return pick(RUNE_IDS) + (r > 1.05 ? 3 : r > .78 ? 2 : 1); }
// Von jeder Runenart wirken nur die drei stärksten, die du trägst
const RUNE_MAX = 3; let RUNE_ACT = new Map();
function runeActive() {
  const m = new Map(), by = {};
  for (const k of EQ_SLOTS) { const it = me.eq[k]; if (!it || !it.ru || !it.ru.length) continue; m.set(it, it.ru.map(() => false)); it.ru.forEach((id, j) => { (by[id.slice(0, 3)] = by[id.slice(0, 3)] || []).push([+id.slice(3), it, j]); }); }
  for (const a of Object.values(by)) { a.sort((x, y) => y[0] - x[0]); a.slice(0, RUNE_MAX).forEach(([, it, j]) => { m.get(it)[j] = true; }); }
  RUNE_ACT = m;
}
{ const _rc = recalc; recalc = function () { try { runeActive(); } catch (e) {} return _rc.apply(this, arguments); }; }
const _itemStats20 = itemStats;
itemStats = function (it) {
  const s = _itemStats20.apply(this, arguments);
  if (it.af) for (const [k, v] of it.af) if (AFX[k] && AFX[k].st) s[k] = Math.round(((s[k] || 0) + v) * 10) / 10;
  if (it.ru) { const act = RUNE_ACT.get(it); it.ru.forEach((id, j) => { const r = RUNES[id.slice(0, 3)]; if (r && r.k !== 'ls' && (!act || act[j])) s[r.k] = (s[r.k] || 0) + r.v[+id.slice(3) - 1]; }); }
  for (const k of ['atk', 'def', 'hp', 'mp']) if (s[k]) s[k] = Math.round(s[k]);
  return s;
};
V20.recalc.push(() => {
  for (const k of EQ_SLOTS) { const it = me.eq[k]; if (!it) continue; if (it.af) for (const [a, v] of it.af) if (AFX[a] && !AFX[a].st) X20[a] += v; if (it.ru) { const act = RUNE_ACT.get(it); it.ru.forEach((id, j) => { if (id.slice(0, 3) === 'blu' && (!act || act[j])) X20.ls += RUNES.blu.v[+id.slice(3) - 1]; }); } }
});
window.itemNameX = (it, base) => (it.af && it.af.length && !it.u) ? `${AFX[it.af[0][0]] ? AFX[it.af[0][0]].pre + (/(klinge|axt|rüstung|kette|kappe|krone|robe|hose|platte)$/i.test(base.split(' +')[0]) ? ' ' : 'r ') : ''}${base}`.replace(/^(\S+)r (.*(schild|helm|ring|umhang|stiefel|mantel|hammer|stab|bogen|dolch|speer|panzer|harnisch|handschuhe|schuhe|gürtel).*)$/i, '$1r $2') : base;
// einfacher: Namenszusatz hinten, das passt grammatisch immer
window.itemNameX = (it, base) => (it.af && it.af.length && !it.u && AFX[it.af[0][0]]) ? `${base} · ${AFX[it.af[0][0]].pre.replace(/e$/, '')}` : base;
// ---------- Aussehen: übertragen und färben ----------
window.DYES = ['#8e98a3', '#b8432f', '#3f6fb0', '#3f8a4e', '#d9b44a', '#7a4aa8', '#2a2a34', '#f0f0f4', '#e07ab0', '#2fa090', '#ff8a3a', '#7fe0ff'];
const DYE_N = ['Eisen', 'Rubinrot', 'Königsblau', 'Waldgrün', 'Gold', 'Violett', 'Nachtschwarz', 'Schneeweiß', 'Rosé', 'Türkis', 'Glutorange', 'Eisblau'];
const DYEABLE = new Set(['a', 'h', 'c', 's', 'w']);
let lookMode = null;
window.detailX = function (det, it, sl) {
  if (it.af && it.af.length) { const d = el('div', 'afx'); for (const [k, v] of it.af) if (AFX[k]) d.append(el('span', AFX[k].st ? 'a1' : 'a2', `+${v}${AFX[k].suf || ''} ${AFX[k].n}`)); det.append(d); }
  if (it.so) {
    const d = el('div', 'socks'); it.ru = it.ru || [];
    for (let k = 0; k < it.so; k++) {
      const act = RUNE_ACT.get(it), off = id0 => id0 && act && !act[k]; const id = it.ru[k], b = el('button', 'sock' + (id ? ' full' : ''), id ? runeTxt(id) + (off(id) ? ' (ruht)' : '') : 'Leerer Sockel'); if (off(id)) b.style.opacity = '.55'; if (id) b.style.borderColor = b.style.color = RUNES[id.slice(0, 3)].col;
      b.addEventListener('click', () => { lookMode = { k: 'rune', slot: k }; renderSheet(); }); d.append(b);
    }
    det.append(d);
  }
  const row = el('div', 'row lookrow');
  if ((it.so || 0) < 2 && it.r >= 1) { const c = { gold: 400 + it.t * 250, erz: 6 + it.t * 2 }; const b = btn20(`Sockel bohren · ${cost20(c)}`, () => { if (profLvl('schmied') < 3) { toast('Dafür brauchst du Schmieden Stufe 3 (Chronik → Berufe).'); return; } if (!pay20(c)) { toast('Dafür fehlt dir etwas.'); return; } it.so = (it.so || 0) + 1; profXp('schmied', 6); sfx.coin(); dirty(); renderSheet(); }); row.append(b); }
  row.append(btn20('Aussehen', () => { lookMode = lookMode && lookMode.k === 'look' ? null : { k: 'look' }; renderSheet(); }));
  det.append(row);
  if (lookMode && lookMode.k === 'rune' && it.so) {
    const box = el('div', 'pick20'); const have = Object.entries(me.v20.runes).filter(([, n]) => n > 0); box.append(el('p', 'muted', 'Von jeder Runenart wirken nur die drei stärksten, die du gerade trägst. Mischen lohnt sich.'));
    if (it.ru[lookMode.slot]) box.append(btn20('Rune herausnehmen · 100 Gold', () => { if (me.gold < 100) return; me.gold -= 100; const id = it.ru[lookMode.slot]; me.v20.runes[id] = (me.v20.runes[id] || 0) + 1; it.ru.splice(lookMode.slot, 1); lookMode = null; recalc(); dirty(); renderSheet(); }));
    if (!have.length) box.append(el('p', 'muted', 'Du hast keine Runen. Elite-Gegner, Bosse, die Arena und gefällte Bäume oder zerschlagene Felsen geben welche.'));
    for (const [id, n] of have) { const b = btn20(`${runeName(id)} ×${n} · ${runeTxt(id)}`, () => { const old = it.ru[lookMode.slot]; if (old) me.v20.runes[old] = (me.v20.runes[old] || 0) + 1; it.ru[lookMode.slot] = id; me.v20.runes[id]--; lookMode = null; const r = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(r * ST.maxHp)); sfx.coin(); dirty(); renderSheet(); }); b.style.color = RUNES[id.slice(0, 3)].col; box.append(b);
      if (n >= 3 && +id.slice(3) < 3) box.append(btn20(`3 verschmelzen → ${runeName(id.slice(0, 3) + (+id.slice(3) + 1))}`, () => { me.v20.runes[id] -= 3; const up = id.slice(0, 3) + (+id.slice(3) + 1); me.v20.runes[up] = (me.v20.runes[up] || 0) + 1; profXp('schmied', 4); sfx.coin(); dirty(); renderSheet(); })); }
    det.append(box);
  } else if (lookMode && lookMode.k === 'look') {
    const box = el('div', 'pick20');
    box.append(el('p', 'muted', 'Aussehen übertragen: wähle ein anderes Teil derselben Art aus der Tasche. Es wird verbraucht, dein Teil sieht danach so aus und behält seine Werte.'));
    const kind = it.s, src = me.inv.map((o, i) => [o, i]).filter(([o]) => o !== it && o.s === kind && lookT(o) !== lookT(it));
    for (const [o, i] of src.slice(0, 8)) box.append(btn20(`wie ${NAMES[o.s][lookT(o)]} · 150 Gold`, () => { if (me.gold < 150) { toast('Zu wenig Gold.'); return; } me.gold -= 150; it.lk = lookT(o); const selIt = it; me.inv.splice(i, 1); if (sl.where === 'inv') sel = { where: 'inv', i: me.inv.indexOf(selIt) }; lookMode = null; drawPortrait(); sendPresence(); dirty(); renderSheet(); }));
    if (it.lk != null) box.append(btn20('Ursprüngliches Aussehen', () => { delete it.lk; drawPortrait(); dirty(); renderSheet(); }));
    if (DYEABLE.has(it.s)) {
      box.append(el('p', 'muted', 'Färben (75 Gold). Weitere Farben schaltest du über Sammelbuch und Ruf frei.'));
      const dr = el('div', 'dyes');
      me.v20.dyes.forEach(di => { const b = el('button', 'dye' + (it.dy === di ? ' on' : '')); b.style.background = DYES[di]; b.title = DYE_N[di]; b.addEventListener('click', () => { if (me.gold < 75) { toast('Zu wenig Gold.'); return; } me.gold -= 75; it.dy = di; drawPortrait(); sendPresence(); dirty(); renderSheet(); }); dr.append(b); });
      if (it.dy != null) dr.append(btn20('Farbe entfernen', () => { delete it.dy; drawPortrait(); dirty(); renderSheet(); }));
      box.append(dr);
    }
    det.append(box);
  }
};
function unlockDye(i) { if (!me.v20.dyes.includes(i)) { me.v20.dyes.push(i); addSys(`Neue Farbe freigeschaltet: ${DYE_N[i]}.`); } }

// ---------- Elite-Gegner mit Eigenschaften ----------
const EMOD = { schnell: 'Flinker', zaeh: 'Zäher', wut: 'Wütender', explo: 'Explosiver', vamp: 'Blutsaugender', riese: 'Riesiger' };
window.eliteTag = m => m.em ? m.em.map(k => EMOD[k]).join(' ') + ' Champion: ' : 'Champion: ';
function eliteMods(m) {
  if (!m.elite || m.em) return;
  const pool = Object.keys(EMOD), n = ST.lvl >= 18 ? 2 : 1; m.em = [];
  for (let k = 0; k < n; k++) m.em.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  if (m.em.includes('schnell')) m.spdM = 1.35;
  if (m.em.includes('zaeh')) { m.max = Math.round(m.max * 1.5); m.hp = m.max; }
  if (m.em.includes('riese')) { m.max = Math.round(m.max * 1.3); m.hp = m.max; m.pw = (m.pw || 1) * 1.15; }
  if (m.em.includes('wut')) m.pw = (m.pw || 1) * 1.3;
}
const _newMonster20 = newMonster;
newMonster = function () { const m = _newMonster20.apply(this, arguments); try { eliteMods(m); } catch (e) {} return m; };
try { for (const m of M.values()) eliteMods(m); } catch (e) {}
const _simOne20 = simOne;
simOne = function (m) { const l0 = m.lunge, r = _simOne20.apply(this, arguments); if (m.lunge !== l0 && m.em && m.em.includes('vamp') && !m.dead && m.hp < m.max) { m.hp = Math.min(m.max, m.hp + m.max * .025); m.hpPct = m.hp / m.max * 100; floatText(m.x, m.y - 1.6, '+Blut', '#ff5a7a'); } return r; };
V20.kill.push((msg, m, mine) => {
  if (!mine) return;
  const t = msg.t, K = me.v20.kills; K[t] = (K[t] || 0) + 1;
  const n = K[t]; if (n === 10 || n === 50 || n === 200) { const st = n === 10 ? 1 : n === 50 ? 2 : 3; toast(`Sammelbuch: ${MT[t].name} ${'★'.repeat(st)}`); me.gold += 40 * st * (MT[t].lv || 5); codexCheck(); }
  if (msg.e) {
    const mk = 1 + (m && m.em ? m.em.length : 0); me.v20.marks += mk; floatText(msg.x, msg.y - 2, `+${mk} Elitemarke${mk > 1 ? 'n' : ''}`, '#ffd23a');
    if (Math.random() < .15 + X20.mf / 400) addRune(randRune(ST.lvl / 200), msg.x, msg.y);
    if (m && m.em && m.em.includes('explo')) addTele(msg.x, msg.y, 2.3, 900, Math.round(MT[t].dmg * (m.pw || 1) * 1.6), t, true);
  } else if (BOSS(t)) { me.v20.marks += 3; if (Math.random() < .6) addRune(randRune(.15), msg.x, msg.y); }
});

// ---------- Sammelbuch ----------
const codexStars = t => { const n = me.v20.kills[t] || 0; return n >= 200 ? 3 : n >= 50 ? 2 : n >= 10 ? 1 : 0; };
function seeItem(it) { if (!it) return; const k = it.u ? 'u' + it.u : it.s + it.t; if (!me.v20.seen[k]) { me.v20.seen[k] = 1; codexCheck(); } }
const _takeDrop20 = takeDrop;
takeDrop = function (d, now) { const r = _takeDrop20.apply(this, arguments); if (r && d.it) seeItem(d.it); return r; };
function codexCounts() {
  const en = MT.reduce((a, _, t) => a + codexStars(t), 0), enMax = MT.length * 3;
  const itN = Object.keys(me.v20.seen).length, itMax = ITEM_KINDS.length * 7 + Object.keys(UNIQUES).length;
  const cr = me.mon && me.mon.caught ? Object.keys(me.mon.caught).length : 0, crMax = typeof SPECIES !== 'undefined' ? SPECIES.length : 1;
  const fi = Object.keys(me.v20.sb.fish || {}).length, fiMax = Object.keys(FISH).filter(k => !FISH[k].junk).length;
  const pct = Math.round((en / enMax + itN / itMax + cr / crMax + fi / fiMax) / 4 * 100);
  return { en, enMax, itN, itMax, cr, crMax, fi, fiMax, pct };
}
const CODEX_REW = [[5, 'Sammler', 300, 4], [15, 'Chronist', 1200, 5], [30, 'Archivar', 3000, 6], [50, 'Gelehrter der Welt', 8000, 8], [70, 'Hüter des Wissens', 20000, 9], [90, 'Allwissend', 50000, 11]];
const AURAS = [null, ['Goldener Schein', '255,220,120', 15], ['Smaragdglanz', '120,255,160', 30], ['Sternenlicht', '170,200,255', 50], ['Blutmond', '255,90,110', 70], ['Regenbogen', '', 90]];
function codexCheck() {
  for (const it of Object.values(me.eq)) if (it) { const k = it.u ? 'u' + it.u : it.s + it.t; me.v20.seen[k] = 1; }
  for (const it of me.inv) { const k = it.u ? 'u' + it.u : it.s + it.t; me.v20.seen[k] = 1; }
  me.v20.sb.fish = me.v20.sb.fish || {}; for (const k of Object.keys(me.fish || {})) if (FISH[k] && !FISH[k].junk) me.v20.sb.fish[k] = 1;
  const c = codexCounts(); me.v20.sb.rew = me.v20.sb.rew || 0;
  while (me.v20.sb.rew < CODEX_REW.length && c.pct >= CODEX_REW[me.v20.sb.rew][0]) { const [p, title, g, dye] = CODEX_REW[me.v20.sb.rew++]; me.gold += g; unlockDye(dye); toast(`Sammelbuch ${p} %: Titel „${title}“, +${g} Gold`); sfx.ach(); dirty(); }
}
setInterval(() => { try { if ($('title').hidden) codexCheck(); } catch (e) {} }, 5000);
CODEX_REW.forEach(([p, title], i) => TITLES.push(['sb' + i, title, () => (me.v20.sb.rew || 0) > i]));
let codexPage = 'gegner';
CHRON.push({ id: 'buch', name: 'Sammelbuch', render(body) {
  const c = codexCounts();
  const head = card20(`Sammelbuch · ${c.pct} %`, 'Alles, was du besiegt, gefunden, gefangen und geangelt hast. Fortschritt gibt Gold, Titel, Farben und einen Schein um deinen Ritter.');
  head.append(bar20(c.pct, 100, `${c.pct} %`));
  const next = CODEX_REW[me.v20.sb.rew || 0]; if (next) head.append(el('p', 'muted', `Nächste Belohnung bei ${next[0]} %: Titel „${next[1]}“, ${next[2]} Gold, Farbe ${DYE_N[next[3]]}.`));
  const ar = el('div', 'row'); ar.append(el('span', 'muted', 'Schein: '));
  AURAS.forEach((a, i) => { const ok = !a || c.pct >= a[2]; const b = btn20(a ? (ok ? a[0] : `${a[0]} (${a[2]} %)`) : 'Keiner', () => { if (!ok) return; me.v20.aura = i; dirty(); renderSheet(); }, me.v20.aura === i ? 'gold' : ''); b.disabled = !ok; ar.append(b); });
  head.append(ar); body.append(head);
  const nav = el('div', 'row');
  for (const [k, n] of [['gegner', `Gegner ${c.en}/${c.enMax} ★`], ['items', `Ausrüstung ${c.itN}/${c.itMax}`], ['kreat', `Kreaturen ${c.cr}/${c.crMax}`], ['fisch', `Fische ${c.fi}/${c.fiMax}`]]) nav.append(btn20(n, () => { codexPage = k; renderSheet(); }, codexPage === k ? 'gold' : ''));
  body.append(nav);
  const grid = el('div', 'codex');
  if (codexPage === 'gegner') MT.forEach((d, t) => { const n = me.v20.kills[t] || 0, st = codexStars(t), ce = el('div', 'cx' + (n ? ' got' : '')); ce.append(el('b', null, n ? d.name : '???'), el('small', null, n ? `${'★'.repeat(st)}${'☆'.repeat(3 - st)} · ${n} besiegt` : 'noch nie besiegt')); if (n && st < 3) ce.append(bar20(n, [10, 50, 200][st], `${n}/${[10, 50, 200][st]}`)); grid.append(ce); });
  else if (codexPage === 'items') { for (const s of ITEM_KINDS) for (let t = 0; t < 7; t++) { const got = me.v20.seen[s + t], ce = el('div', 'cx it' + (got ? ' got' : '')); const im = el('img'); im.src = icon(s, t); im.alt = ''; ce.append(im, el('small', null, got ? NAMES[s][t] : '???')); grid.append(ce); } for (const [id, u] of Object.entries(UNIQUES)) { const got = me.v20.seen['u' + id], ce = el('div', 'cx it' + (got ? ' got uq' : '')); const im = el('img'); im.src = icon(u.s, 6); im.alt = ''; ce.append(im, el('small', null, got ? u.name : 'Unikat ???')); grid.append(ce); } }
  else if (codexPage === 'kreat') body.append(el('p', 'muted', `Gefangen: ${c.cr} von ${c.crMax} Arten. Das ausführliche Kreaturenbuch findest du im Reiter „Kreaturen“.`));
  else for (const [id, f] of Object.entries(FISH)) { if (f.junk) continue; const got = (me.v20.sb.fish || {})[id], ce = el('div', 'cx' + (got ? ' got' : '')); ce.append(el('b', null, got ? f.name : '???'), el('small', null, got ? (f.rare ? 'Seltener Fang' : 'Gefangen') : (f.b ? 'Lebt nur in bestimmten Gebieten' : 'Noch nicht gefangen'))); if (got) ce.style.borderColor = f.col; grid.append(ce); }
  body.append(grid);
} });
// Schein unter dem Ritter
{
  const _ag2 = window.afterGround2;
  window.afterGround2 = function (cam, now) {
    if (_ag2) _ag2.apply(this, arguments);
    const a = AURAS[me.v20.aura]; if (!a || me.dead) return;
    const X = me.x * cam.s - cam.cx, Y = me.y * cam.s - cam.cy, z = cam.zoom, col = a[1] || `${Math.round(128 + 127 * Math.sin(now / 400))},${Math.round(128 + 127 * Math.sin(now / 400 + 2.1))},${Math.round(128 + 127 * Math.sin(now / 400 + 4.2))}`;
    ctx.save(); ctx.globalAlpha = .5 + .15 * Math.sin(now / 350); const R = 26 * z; ctx.drawImage(glowSprite(col, .45), X - R, Y - R * .5, R * 2, R); ctx.restore();
  };
}

// ---------- Bäume fällen, Felsen zerschlagen ----------
Object.assign(O, { STUMP: 90, RUBBLE: 91 });
ODECO.add(O.STUMP); ODECO.add(O.RUBBLE);
OBJ[O.STUMP] = { ox: 0, oy: 0, c: G3.stump }; OBJ[O.RUBBLE] = { ox: 0, oy: 0, c: G3.rubble };
const FELL = {};
for (const [o, hp, kind] of [[O.TREE, 3, 'holz'], [O.PINE, 3, 'holz'], [O.DEAD, 2, 'holz'], [O.PALM, 3, 'holz'], [O.JTREE, 4, 'holz'], [O.SPINE, 3, 'holz'], [O.CACTUS, 2, 'kraut'], [O.BUSH, 1, 'beere'], [O.ROCK, 4, 'stein'], [O.SROCK, 4, 'stein'], [O.ICEROCK, 4, 'eis'], [O.OBSID, 5, 'erz'], [O.CSHARD, 3, 'prisma'], [O.SNOWPILE, 1, null], [O.FERN, 1, 'kraut'], [O.TGRASS, 1, 'kraut'], [O.REED, 1, 'kraut']]) if (o != null) FELL[o] = { hp, kind };
const felled = [], fellHp = new Map();
function fellAt(x, y, now) {
  if (scene !== 'world' || !inB(x, y)) return false;
  const i = y * W + x, o = obj[i], f = FELL[o]; if (!f) return false;
  if (typeof inVillage === 'function' && inVillage(x + .5, y + .5)) return false;
  if (CAMPS.some(c => Math.hypot(x - c.x, y - c.y) < (c.r || 3) + 1)) return false;
  const h = (fellHp.get(i) || 0) + 1; fellHp.set(i, h);
  effects.push({ k: 'spark', x: x + .5, y: y + .3, t: now }); for (let k = 0; k < 4; k++) spawnPart('pstep', x + .5 + rnd(-.3, .3), y + .4, { vx: rnd(-.8, .8), vy: -rnd(.3, .9), life: .5, col: f.kind === 'holz' ? '140,100,60' : '150,150,150' });
  (sfx.hit || sfx.coin)(); shake(1.5, 70);
  if (h < f.hp) { floatText(x + .5, y - .6, `${h}/${f.hp}`, '#e9dcc0'); return true; }
  fellHp.delete(i);
  const tree = f.kind === 'holz', rock = f.kind === 'stein' || f.kind === 'erz' || f.kind === 'eis' || f.kind === 'prisma';
  obj[i] = tree ? O.STUMP : rock ? O.RUBBLE : O.NONE; felled.push({ i, o, at: now + rnd(200000, 300000) });
  effects.push({ k: 'puff', x: x + .5, y: y + .4, t: now, big: tree }); (sfx.pop || sfx.coin)();
  if (f.kind && MATS[f.kind]) addMat(f.kind, tree || rock ? rint(1, 3) : 1, x + .5, y + .4);
  if (rock) profXp('berg', 2); else me.v19.gath += .25;
  // Funde
  const r = Math.random(), luck = 1 + X20.mf / 100;
  if (r < .05 * luck) { const g = rint(15, 60) + ST.lvl * 4; drops.push({ k: 'g', v: g, x: x + .5, y: y + .8, born: now }); floatText(x + .5, y - 1, tree ? 'Ein Vogelnest mit Münzen!' : 'Eine Goldader!', '#ffd23a'); }
  else if (r < .075 * luck) { drops.push({ k: 'i', it: rollItem(clamp(Math.floor(ST.lvl / 6), 0, 6), .1), x: x + .5, y: y + .8, born: now }); floatText(x + .5, y - 1, 'Etwas war hier versteckt!', '#c58af5'); }
  else if (r < .09 * luck) addRune(randRune(), x + .5, y);
  else if (r < .1 * luck && window.giveTmap) giveTmap(x + .5, y);
  else if (r < .13 && tree) addMat('beere', 1, x + .5, y);
  else if (r < .14 && rock) addMat('gold', 1, x + .5, y);
  if (window.wkProg) wkProg('fell', 1);
  dirty(); return true;
}
V20.tick.push(now => { for (let k = felled.length - 1; k >= 0; k--) { const f = felled[k]; if (now < f.at) continue; const x = f.i % W, y = Math.floor(f.i / W); if (Math.hypot(x + .5 - me.x, y + .5 - me.y) < 2.2) continue; if (obj[f.i] === O.STUMP || obj[f.i] === O.RUBBLE || obj[f.i] === O.NONE) obj[f.i] = f.o; felled.splice(k, 1); } });
const _attack20 = attack;
attack = function (now) {
  const sw = me.swing; _attack20.apply(this, arguments);
  if (me.swing === sw || me.dead) return;
  if (nearestMonster(1.6)) return;
  const fv = FACE[me.dir], x = Math.floor(me.x + fv[0] * .9), y = Math.floor(me.y + fv[1] * .9);
  if (!fellAt(x, y, now)) fellAt(Math.floor(me.x + fv[0] * 1.5), Math.floor(me.y + fv[1] * 1.5), now);
};
