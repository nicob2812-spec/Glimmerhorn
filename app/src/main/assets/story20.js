'use strict';
// ================= Tiefe: Talente mit Kombos, Geheimnisse, legendäre Waffen, Zwischensequenzen, Schatz-Rätsel, Wucht, Musik =================
// ---------- Inhalte der neuen Länder an bestehende Tabellen hängen ----------
Object.assign(MATS, { ahorn: ['Goldlaub', '#f4ba4a'], moorherz: ['Moorherz', '#7a9a84'], sonnen: ['Sonnenstein', '#ffd98a'], magma: ['Magmakern', '#ff7a3a'] });
for (let i = 0; i < 3; i++) { MAT19[T4 + i] = 'ahorn'; MAT19[T4 + 3 + i] = 'moorherz'; MAT19[T4 + 6 + i] = 'sonnen'; MAT19[T4 + 9 + i] = 'magma'; }
Object.assign(MAT19, { [T4 + 12]: 'ahorn', [T4 + 13]: 'moorherz', [T4 + 14]: 'sonnen', [T4 + 15]: 'magma', [T4 + 16]: 'ahorn', [T4 + 17]: 'moorherz', [T4 + 18]: 'sonnen', [T4 + 19]: 'magma' });
Object.assign(TROPHY, { [T4 + 12]: 'Geweih des Alten Hirschs', [T4 + 13]: 'Laterne der Nebelmutter', [T4 + 14]: 'Maske des Sonnenkönigs', [T4 + 15]: 'Ignars Glutherz', [T4 + 16]: 'Yseras Wurzel', [T4 + 17]: 'Mortans Stab', [T4 + 18]: 'Sethos\' Siegel', [T4 + 19]: 'Vulkars Hammer', [T4 + 21]: 'Sense des Schnitters', [T4 + 22]: 'Maske des Namenlosen', [T4 + 25]: 'Herz des Baumgeists' });
Object.assign(BOSS_SUB, { [T4 + 12]: 'Hüter des ewigen Herbstes', [T4 + 13]: 'Sie ruft im Nebel', [T4 + 14]: 'Herr über Sand und Sonne', [T4 + 15]: 'Das Ende aller Wege', [T4 + 16]: 'Die Wurzeln gehorchen ihr', [T4 + 17]: 'Er predigt den Toten', [T4 + 18]: 'Wächter des versiegelten Grabs', [T4 + 19]: 'Sein Amboss ist ein Vulkan', [T4 + 21]: 'Er kommt nur im Blutmond', [T4 + 22]: 'Niemand kennt sein Gesicht', [T4 + 24]: 'Tausend Siege, keine Niederlage', [T4 + 25]: 'Der Wald vergisst nicht' });
{
  const Q = (t, n, title, text, xp, gold) => ({ t, n, title, text, xp, gold });
  QUESTS.push(
    Q(T4 + 6, 12, 'Käfer im Sand', 'Reise über die Brücke östlich der Kristallöde ins Dünenmeer und besiege 12 Skarabäen.', 30000, 5000), Q(T4 + 8, 6, 'Was unter den Dünen lebt', 'Besiege 6 Dünenwürmer im Dünenmeer.', 34000, 5600), Q(T4 + 18, 1, 'Das versiegelte Grab', 'Besiege Grabwächter Sethos im Grab des Sonnenkönigs östlich von Sonnentor.', 50000, 9000), Q(T4 + 14, 1, 'Sonnenkönig Anhur', 'Besiege den Sonnenkönig südwestlich von Sonnentor.', 60000, 11000),
    Q(T4, 12, 'Eber im Laub', 'Reise südlich des Dschungels in den Goldhain und besiege 12 Wildeber.', 36000, 6000), Q(T4 + 2, 6, 'Wandelndes Laub', 'Besiege 6 Laubgolems im Goldhain.', 40000, 6500), Q(T4 + 16, 1, 'Die Wurzelgruft', 'Besiege Wurzelmutter Ysera in der Wurzelgruft südöstlich von Ahornruh.', 56000, 10000), Q(T4 + 12, 1, 'Der Alte Hirsch', 'Besiege den Alten Hirsch auf seiner Lichtung westlich von Ahornruh.', 66000, 12000),
    Q(T4 + 3, 12, 'Die nicht ruhen', 'Besiege 12 Moorleichen im Nebelmoor südlich der Frostlande.', 44000, 7000), Q(T4 + 5, 6, 'Drei Köpfe', 'Besiege 6 Sumpfhydren im Nebelmoor.', 48000, 7600), Q(T4 + 17, 1, 'Die versunkene Abtei', 'Besiege Abt Mortan in der Versunkenen Abtei östlich von Laternenhafen.', 64000, 12000), Q(T4 + 13, 1, 'Die Nebelmutter', 'Besiege die Nebelmutter südwestlich von Laternenhafen.', 76000, 14000),
    Q(T4 + 9, 12, 'Glut auf vier Beinen', 'Reise östlich der Frostlande in die Aschelande und besiege 12 Magmakriecher.', 56000, 9000), Q(T4 + 11, 6, 'Berge, die gehen', 'Besiege 6 Lavagolems in den Aschelanden.', 62000, 10000), Q(T4 + 19, 1, 'Der Glutkern', 'Besiege Schmiedefürst Vulkar im Glutkern südwestlich von Glutschmiede.', 84000, 16000), Q(T4 + 15, 1, 'Ignar der Weltenbrand', 'Besiege Ignar östlich von Glutschmiede. Danach gibt es nichts mehr, das dich aufhält.', 120000, 25000),
  );
  ACH.push({ id: 'w20a', name: 'Bis ans Ende der Welt', desc: 'Betritt alle dreizehn Gebiete.', ok: () => (me.zones & 0x1fff) === 0x1fff, gold: 5000 }, { id: 'w20b', name: 'Weltenbrand gelöscht', desc: 'Besiege Ignar den Weltenbrand.', ok: () => me.v19.tro.includes(T4 + 15), gold: 8000 },
    { id: 'w20c', name: 'Holzfäller', desc: 'Fälle oder zerschlage 200 Bäume und Felsen.', ok: () => (me.v20.sb.fell || 0) >= 200, gold: 1000 }, { id: 'w20d', name: 'Höhlenforscher', desc: 'Finde 5 verborgene Höhlen.', ok: () => me.v20.caves.length >= 5, gold: 2500 },
    { id: 'w20e', name: 'Gesegnet', desc: 'Finde 8 verwitterte Schreine.', ok: () => me.v20.shr.length >= 8, gold: 2500 }, { id: 'w20f', name: 'Legendenschmied', desc: 'Vollende eine legendäre Waffe.', ok: () => Object.values(me.v20.leg).some(l => l.done), gold: 6000 },
    { id: 'w20g', name: 'Gladiator', desc: 'Überstehe Welle 20 in der Arena.', ok: () => me.v20.rec.arena >= 20, gold: 4000 }, { id: 'w20h', name: 'Blutmondjäger', desc: 'Besiege den Blutmond-Schnitter.', ok: () => (me.v20.kills[T4 + 21] || 0) > 0, gold: 3000 });
}
{ const _wp = window.wkProg; window.wkProg = function (k, n) { if (k === 'fell') me.v20.sb.fell = (me.v20.sb.fell || 0) + (n || 1); return _wp.apply(this, arguments); }; }

// ---------- Talente je Klasse: drei Entscheidungen, Zauber-Kombos ----------
const SPEC = {
  krieger: [[12, ['Berserker', '+12 % Schaden, +4 % Lebensraub'], ['Bollwerk', '+20 % Leben, +15 % Rüstung, Dornen 25 %']], [22, ['Hinrichter', '+40 % Schaden gegen Gegner unter 30 % Leben'], ['Schlachtruf', 'Nach einem Zauber: nächste 3 Hiebe +35 % Schaden']], [32, ['Titanenkraft', 'Jeder 4. Hieb trifft alle Gegner um dich herum'], ['Unaufhaltsam', 'Unter 35 % Leben: +30 % Schaden und 3 % Lebensraub']]],
  magier: [[12, ['Elementarist', '+20 % Zauberschaden'], ['Kampfmagier', '+10 % Schaden, Hiebe geben 2 Mana']], [22, ['Zerspringen', 'Eingefrorene Gegner nehmen 50 % mehr Schaden'], ['Nachhall', 'Nach einem Zauber: nächster Hieb löst eine Arkanwelle aus']], [32, ['Manasturm', 'Über 70 % Mana: +25 % Schaden'], ['Zeitdehnung', 'Zauber laden 15 % schneller, +10 % Tempo']]],
  jaeger: [[12, ['Scharfschütze', '+8 % Krit-Chance, Krits treffen härter'], ['Fährtenleser', '+25 % Fundglück, +15 % Gold']], [22, ['Großwildjäger', '+30 % Schaden gegen Champions und Bosse'], ['Giftklinge', 'Hiebe vergiften: 3 Sekunden Schaden über Zeit']], [32, ['Schattentanz', 'Nach dem Ausweichen: 4 Sekunden +40 % Schaden'], ['Rudelführer', 'Begleiter und Söldner treffen 40 % härter']]],
};
const specOn = (tier, opt) => me.cls && me.v20.spec[me.cls] && me.v20.spec[me.cls][tier] === opt;
let castAt20 = -1e9, afterCast = 0, hitN20 = 0, dodgeAt20 = -1e9, procBusy = false;
V20.recalc.push(() => {
  const c = me.cls; if (!c || !SPEC[c]) return;
  if (c === 'krieger') { if (specOn(0, 0)) { X20.dmg += 12; X20.ls += 4; } if (specOn(0, 1)) { ST.maxHp = Math.round(ST.maxHp * 1.2); ST.def = Math.round(ST.def * 1.15); X20.thorn += 25; } }
  if (c === 'magier') { if (specOn(0, 0)) ST.spell *= 1.2; if (specOn(0, 1)) X20.dmg += 10; if (specOn(2, 1)) { for (let i = 0; i < 4; i++) CB.cd[i] *= .85; CB.spd *= 1.1; } }
  if (c === 'jaeger') { if (specOn(0, 0)) { CB.crit += .08; CB.critM += .3; } if (specOn(0, 1)) { X20.mf += 25; X20.gold += 15; } }
});
window.dmgVs = function (m, opts) {
  const c = me.cls, now = performance.now(); let k = 1; if (!c) return k;
  const hpP = m.max ? m.hp / m.max : (m.hpPct || 100) / 100;
  if (c === 'krieger') { if (specOn(1, 0) && hpP < .3) k *= 1.4; if (specOn(1, 1) && afterCast > 0 && !opts.spell) { k *= 1.35; afterCast--; } if (specOn(2, 1) && me.hp < ST.maxHp * .35) k *= 1.3; }
  if (c === 'magier') { if (specOn(1, 0) && (m.frozen || (m.frozenUntil && now < m.frozenUntil))) k *= 1.5; if (specOn(2, 0) && me.mp > ST.maxMp * .7) k *= 1.25; }
  if (c === 'jaeger') { if (specOn(1, 0) && (m.elite || BOSS(m.t))) k *= 1.3; if (specOn(2, 0) && now - dodgeAt20 < 4000) k *= 1.4; }
  return k;
};
{
  const _cast = cast;
  cast = function (i) { const mp = me.mp, r = _cast.apply(this, arguments); if (me.mp < mp) { castAt20 = performance.now(); afterCast = 3; } return r; };
  const _atk = attack;
  attack = function (now) {
    const sw = me.swing; const r = _atk.apply(this, arguments); if (me.swing === sw) return r;
    const c = me.cls, near = nearestMonster(1.7); if (!near || procBusy) return r;
    hitN20++; procBusy = true;
    try {
      if (c === 'krieger' && specOn(2, 0) && hitN20 % 4 === 0) { effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '255,200,120' }); shake(4, 120); for (const m of viewMonsters()) if (!m.dead && Math.hypot(m.x - me.x, m.y - me.y) < 2.6) dealDamage(m, .8, { noCrit: true, col: '#ffd9a0' }); }
      if (c === 'krieger' && specOn(2, 1) && me.hp < ST.maxHp * .35) me.hp = Math.min(ST.maxHp, me.hp + ST.maxHp * .01);
      if (c === 'magier' && specOn(0, 1)) me.mp = Math.min(ST.maxMp, me.mp + 2);
      if (c === 'magier' && specOn(1, 1) && now - castAt20 < 4000 && afterCast === 3) { afterCast = 0; effects.push({ k: 'pillar', x: near.x, y: near.y, t: now, col: '197,138,245' }); for (const m of viewMonsters()) if (!m.dead && Math.hypot(m.x - near.x, m.y - near.y) < 2.4) dealDamage(m, 1.1, { spell: true, noCrit: true, col: '#c58af5' }); }
      if (c === 'jaeger' && specOn(1, 1)) { near.poison20 = now + 3000; }
      legProc(near, now);
    } finally { procBusy = false; }
    return r;
  };
  V20.tick.push(now => { if (me.cls !== 'jaeger' || !specOn(1, 1)) return; for (const m of viewMonsters()) if (!m.dead && m.poison20 && now < m.poison20) _dealDamage20(m, .14, { noCrit: true, col: '#9aff7a' }); });
  let inv0 = 0; V20.tick.push(now => { if (now < me.invulnUntil && me.invulnUntil !== inv0) { inv0 = me.invulnUntil; dodgeAt20 = now; } });
  window.mercBoost = () => (me.cls === 'jaeger' && specOn(2, 1)) ? 1.4 : 1;
}
{
  const _rt = renderTal;
  renderTal = function (body) {
    _rt.apply(this, arguments);
    try {
      const c = me.cls, card = card20('Meisterschaft', c ? 'Drei Entscheidungen prägen deinen Kampfstil. Umlernen kostet 500 Gold pro Wahl.' : 'Wähle zuerst eine Klasse (ab Stufe 5, Reiter „Klasse“), dann schaltest du hier mit Stufe 12, 22 und 32 je eine Meisterschaft frei.');
      if (c && SPEC[c]) { me.v20.spec[c] = me.v20.spec[c] || []; SPEC[c].forEach(([lv, a, b], tier) => { card.append(el('div', 'muted', `Ab Stufe ${lv}`)); const g = el('div', 'tal20'); [a, b].forEach((o, k) => { const cur = me.v20.spec[c][tier], bt = el('button', cur === k ? 'on' : ''); bt.append(el('b', null, o[0]), el('span', null, o[1])); bt.disabled = ST.lvl < lv; bt.addEventListener('click', () => { if (cur === k) return; if (cur != null) { if (me.gold < 500) { toast('Umlernen kostet 500 Gold.'); return; } me.gold -= 500; } me.v20.spec[c][tier] = k; const r = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(r * ST.maxHp)); sfx.ach(); dirty(); renderSheet(); }); g.append(bt); }); card.append(g); }); }
      body.append(card);
    } catch (e) { console.error(e); }
  };
}

// ---------- Zwischensequenzen ----------
let cutQ = [], cutOn = null;
function cutscene(id, o) { if (id && me.v20.cut[id]) return; if (id) me.v20.cut[id] = 1; cutQ.push(o); if (!cutOn) cutNext(); }
function cutNext() {
  const o = cutQ.shift(); if (!o) { cutOn = null; return; }
  const box = el('div', 'cut20'), cvs = document.createElement('canvas'), W2 = 390, H2 = 180; cvs.width = W2; cvs.height = H2; const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
  const ttl = el('div', 'ttl', o.title || ''), cap = el('div', 'cap', ''), skip = el('button', 'btn small skip', 'Überspringen');
  box.append(cvs, ttl, cap, skip); $('game').append(box);
  const t0 = performance.now(), per = 2600, total = o.lines.length * per + 900, col = o.col || '120,160,255', stars = [...Array(40)].map((_, i) => [hash(i * 3 + 1) * W2, hash(i * 7 + 2) * H2, hash(i + 9)]);
  const end = () => { if (cutOn !== box) return; box.remove(); cutOn = null; me.invulnUntil = Math.max(me.invulnUntil, performance.now() + 1200); if (o.done) try { o.done(); } catch (e) {} cutNext(); };
  cutOn = box; skip.addEventListener('click', end);
  (sfx.quest || sfx.ach)();
  const frame = () => {
    if (cutOn !== box) return; const now = performance.now(), t = now - t0; me.invulnUntil = Math.max(me.invulnUntil, now + 500);
    const gd = g.createLinearGradient(0, 0, 0, H2); gd.addColorStop(0, '#05060c'); gd.addColorStop(1, `rgba(${col},.55)`); g.fillStyle = '#05060c'; g.fillRect(0, 0, W2, H2); g.fillStyle = gd; g.fillRect(0, 0, W2, H2);
    for (const [x, y, s] of stars) { g.fillStyle = `rgba(255,255,255,${.2 + .5 * Math.abs(Math.sin(t / 700 + s * 9))})`; g.fillRect((x + t * .004 * (1 + s * 3)) % W2, y * .7, 1, 1); }
    g.fillStyle = `rgba(${col},.35)`; for (let k = 0; k < 6; k++) { const hx = (k * 80 - (t * .01) % 80), hh = 30 + hash(k + 5) * 30; g.beginPath(); g.moveTo(hx - 50, H2); g.lineTo(hx, H2 - hh); g.lineTo(hx + 50, H2); g.fill(); }
    if (o.sprite) { const sp = o.sprite, k = Math.min(3.6, 110 / sp.height), w = sp.width * k, h = sp.height * k, bob = Math.sin(t / 500) * 3; g.save(); if (o.fall) { g.globalAlpha = Math.max(0, 1 - t / total * 1.1); g.translate(W2 / 2, H2 - 22); g.rotate(Math.min(1.2, t / total * 1.6)); g.drawImage(sp, -w / 2, -h, w, h); } else { g.globalAlpha = Math.min(1, t / 800); g.drawImage(glowSprite(col, .4), W2 / 2 - w, H2 - 30 - h * 1.2, w * 2, h * 1.6); g.drawImage(sp, W2 / 2 - w / 2, H2 - 22 - h + bob, w, h); } g.restore(); }
    for (let k = 0; k < 14; k++) { const px = (hash(k * 11) * W2 + t * .02 * (k % 3 + 1)) % W2, py = H2 - ((t * .03 * (1 + hash(k)) + hash(k * 5) * H2) % H2); g.fillStyle = `rgba(${col},.8)`; g.fillRect(px, py, 2, 2); }
    const li = Math.min(o.lines.length - 1, Math.floor(t / per)), lt = (t - li * per) / per; cap.textContent = o.lines[li]; cap.style.opacity = String(Math.min(1, lt * 5, (1 - lt) * 5 + (li === o.lines.length - 1 ? 1 : 0)));
    if (t > total) return end();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
const sprOf = t => (t >= T2 && L2S[t - T2]) ? L2S[t - T2].c : null;
const LAND_CUT = { 6: ['Die Frostlande', 'Hier endet jeder Sommer.', 'Unter dem Eis schläft etwas Altes.'], 7: ['Der Smaragddschungel', 'Der Wald atmet. Und er beobachtet dich.'], 8: ['Die Kristallöde', 'Jeder Schritt klingt wie zerbrechendes Glas.'], 9: ['Der Goldhain', 'Hier fällt das Laub seit tausend Jahren.', 'Und irgendwo zwischen den Stämmen wacht ein alter Hirsch.'], 10: ['Das Nebelmoor', 'Folge keinem Licht, das du nicht selbst entzündet hast.'], 11: ['Die Aschelande', 'Die Erde selbst brennt hier.', 'Am Ende dieses Weges wartet Ignar.'], 12: ['Das Dünenmeer', 'Sand bis zum Horizont.', 'Der Sonnenkönig duldet keine Schatten.'] };
const LAND_COL = { 6: '150,210,255', 7: '90,220,130', 8: '200,140,255', 9: '255,170,70', 10: '120,190,170', 11: '255,100,50', 12: '255,215,130' };
let zone20 = me.zones;
V20.tick.push(() => { if (me.zones !== zone20) { for (let b = 6; b <= 12; b++) if ((me.zones & (1 << b)) && !(zone20 & (1 << b)) && LAND_CUT[b]) cutscene('land' + b, { title: LAND_CUT[b][0], lines: LAND_CUT[b].slice(1), col: LAND_COL[b] }); zone20 = me.zones; } });
const BOSS_END = { [T4 + 12]: 'Der Alte Hirsch neigt sein Geweih. Der Goldhain gehört wieder allen.', [T4 + 13]: 'Die Laterne erlischt. Zum ersten Mal lichtet sich der Nebel.', [T4 + 14]: 'Die Krone des Sonnenkönigs versinkt im Sand.', [T4 + 15]: 'Das Feuer, das die Welt verschlingen sollte, ist erloschen.', [T2 + 9]: 'Der Dschungel schweigt. Dann singen die Vögel wieder.', [T2 + 10]: 'Der Koloss zerfällt zu tausend Splittern.', [T2 + 11]: 'Skadis letzter Atem wird zu Schnee.', 6: 'Der Aschedrache stürzt. Glimmerholm ist frei.' };
V20.kill.push((msg, m, mine) => {
  if (!mine || !BOSS(msg.t)) return;
  bossPunch();
  const first = (me.v20.kills[msg.t] || 0) <= 1, line = BOSS_END[msg.t];
  if (first && (line || msg.t >= T2)) setTimeout(() => cutscene('boss' + msg.t, { title: `${MT[msg.t].name} ist besiegt`, lines: [line || 'Ein mächtiger Gegner weniger auf dieser Welt.', `Die Kunde von ${me.nick} verbreitet sich in allen Städten.`], sprite: sprOf(msg.t), fall: true, col: '255,210,120' }), 1600);
});

// ---------- Mehr Wucht ----------
let slowUntil = 0, flashA = 0, zoomKick = 0;
function bossPunch() { slowUntil = performance.now() + 900; flashA = .7; shake(12, 500); zoomKick = 1; }
{
  const _st = step;
  step = function (dt, now) { if (performance.now() < slowUntil) dt *= .3; return _st.call(this, dt, now); };
  const _dd = dealDamage;
  dealDamage = function (m, mult, opts) { const crit = _dd.apply(this, arguments); if (crit) { flashA = Math.max(flashA, .16); zoomKick = Math.max(zoomKick, .45); } if (m && (m.hp <= 0 || m.dead) && m.elite) { zoomKick = 1; flashA = Math.max(flashA, .3); } return crit; };
  const _d = draw;
  draw = function (now) {
    const r = _d.apply(this, arguments);
    if (flashA > .01) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,250,235,${flashA})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); flashA *= .82; }
    if (zoomKick > .01) { const k = 1 + zoomKick * .035; cv.style.transform = `scale(${k})`; zoomKick *= .85; } else if (cv.style.transform) cv.style.transform = '';
    return r;
  };
}

// ---------- Musik für neue Länder, Blutmond, Arena ----------
Object.assign(MUSIC_THEMES, {
  6: { root: 59, sc: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 6], mel: .4, wave: 'sine', arp: 'triangle' }, 7: { root: 62, sc: [0, 2, 4, 7, 9], prog: [0, 2, 4, 1], mel: .6, wave: 'triangle', arp: 'square' }, 8: { root: 61, sc: [0, 2, 4, 6, 8, 10], prog: [0, 2, 4, 2], mel: .5, wave: 'sine', arp: 'sine' },
  9: { root: 62, sc: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 5, 4], mel: .55, wave: 'triangle', arp: 'triangle' }, 10: { root: 53, sc: [0, 1, 3, 5, 6, 8, 10], prog: [0, 4, 1, 0], mel: .28, wave: 'sine', arp: 'sine' },
  11: { root: 50, sc: [0, 1, 4, 5, 7, 8, 10], prog: [0, 1, 4, 1], mel: .5, wave: 'sawtooth', arp: 'square', drive: true }, 12: { root: 62, sc: [0, 1, 4, 5, 7, 8, 11], prog: [0, 1, 3, 0], mel: .6, wave: 'square', arp: 'triangle' },
  blood: { root: 49, sc: [0, 1, 3, 6, 7, 8, 11], prog: [0, 1, 0, 5], mel: .55, wave: 'sawtooth', arp: 'square', drive: true }, arena: { root: 55, sc: [0, 2, 3, 5, 7, 8, 11], prog: [0, 3, 5, 4], mel: .7, wave: 'square', arp: 'sawtooth', drive: true },
});
{
  const _tk = themeKey;
  themeKey = function () {
    if (ARENA) return 'arena';
    if (scene === 'world') { if ([...M.values()].some(m => !m.dead && BOSS(m.t) && m.target && Math.hypot(m.x - me.x, m.y - me.y) < 12)) return 'boss'; if (bmWas) return 'blood'; }
    return _tk.apply(this, arguments);
  };
}

// ---------- Geheimnisse: verwitterte Schreine mit Segen ----------
const BLESS = { kraft: ['Segen der Kraft', '+12 % Schaden', () => { X20.dmg += 12; }], leben: ['Segen des Lebens', '+18 % Leben', () => { ST.maxHp = Math.round(ST.maxHp * 1.18); }], glueck: ['Segen des Glücks', '+30 % Fundglück, +20 % Gold', () => { X20.mf += 30; X20.gold += 20; }], weisheit: ['Segen der Weisheit', '+20 % Erfahrung', () => { X20.xp += 20; }], blut: ['Segen des Blutes', '+4 % Lebensraub', () => { X20.ls += 4; }] };
const blessNow = () => me.v20.bless && me.v20.bless.until > Date.now() && BLESS[me.v20.bless.id] ? me.v20.bless : null;
V20.recalc.push(() => { const b = blessNow(); if (b) BLESS[b.id][2](); });
const HSHRINES = [];
(function () {
  const R = wrng(4711);
  for (let t = 0; t < 6000 && HSHRINES.length < 16; t++) {
    const x = 6 + Math.floor(R() * (W - 12)), y = 6 + Math.floor(R() * (H - 12)), i = y * W + x;
    if (GBLOCK.has(ground[i]) || obj[i] !== O.NONE || ground[i] === G.PATH || ground[i] === G.PLAZA || biome[i] === BI.SEA) continue;
    if (CAMPS.some(c => Math.hypot(c.x - x, c.y - y) < 14) || DUNGEONS.some(d => Math.hypot(d.x - x, d.y - y) < 8) || Math.hypot(x - CX, y - CY) < 20 || HSHRINES.some(s => Math.hypot(s.x - x, s.y - y) < 40)) continue;
    HSHRINES.push({ x, y, i: HSHRINES.length });
  }
})();
const HS_SPR = mk(24, 34, g => { ell(g, 12, 31, 10, 3, 'rgba(0,0,0,.25)'); g.fillStyle = '#6f7a78'; g.fillRect(5, 24, 14, 6); g.fillStyle = '#8f9a96'; g.fillRect(7, 8, 10, 17); g.fillRect(9, 4, 6, 4); g.fillStyle = '#b4beba'; g.fillRect(7, 8, 3, 17); g.fillStyle = '#4e5654'; g.fillRect(15, 8, 2, 17); g.fillStyle = '#7fffe0'; g.fillRect(10, 12, 4, 6); g.fillStyle = '#ffffff'; g.fillRect(11, 13, 2, 2); g.fillStyle = '#5a8a40'; g.fillRect(5, 22, 4, 2); g.fillRect(14, 26, 5, 2); g.fillRect(8, 6, 2, 2); });
let caveOpen = null;
const CAVE_SPR = mk(32, 30, g => { ell(g, 16, 27, 14, 3.5, 'rgba(0,0,0,.3)'); g.fillStyle = '#5d6664'; g.beginPath(); g.moveTo(2, 28); g.lineTo(5, 10); g.lineTo(12, 3); g.lineTo(21, 3); g.lineTo(28, 11); g.lineTo(30, 28); g.fill(); g.fillStyle = '#7f8a86'; g.fillRect(6, 10, 4, 6); g.fillRect(12, 4, 6, 2); g.fillStyle = '#0b0807'; g.beginPath(); g.moveTo(9, 28); g.lineTo(10, 16); g.lineTo(16, 11); g.lineTo(22, 16); g.lineTo(23, 28); g.fill(); g.fillStyle = '#c08aff'; g.fillRect(13, 20, 2, 2); g.fillRect(18, 22, 2, 2); });
{
  const _ee = window.extraEnts;
  window.extraEnts = function (list, x0, y0, x1, y1, world) {
    if (_ee) _ee.apply(this, arguments); if (!world) return;
    for (const s of HSHRINES) if (s.x >= x0 - 1 && s.x <= x1 + 1 && s.y >= y0 - 1 && s.y <= y1 + 2) list.push({ y: s.y + 1, k: 'x', draw(sc, cam, z, now) { const X = (s.x + .5) * sc - cam.cx, Y = (s.y + 1) * sc - cam.cy; ctx.save(); ctx.globalAlpha = .5 + .2 * Math.sin(now / 500); ctx.drawImage(glowSprite('127,255,224', .3), X - 26 * z, Y - 44 * z, 52 * z, 52 * z); ctx.restore(); ctx.drawImage(HS_SPR, X - 12 * z, Y - 33 * z, 24 * z, 34 * z); return null; } });
    const c = caveOpen; if (c && c.x >= x0 - 1 && c.x <= x1 + 1 && c.y >= y0 - 1 && c.y <= y1 + 2) list.push({ y: c.y + .9, k: 'x', draw(sc, cam, z, now) { const X = (c.x + .5) * sc - cam.cx, Y = (c.y + 1) * sc - cam.cy; ctx.drawImage(CAVE_SPR, X - 16 * z, Y - 29 * z, 32 * z, 30 * z); return { X, Y: Y + 20 * z, label: 'Verborgene Höhle', sign: true, z }; } });
  };
  const _int = interactables;
  interactables = function () {
    const out = _int.apply(this, arguments); if (scene !== 'world') return out;
    for (const s of HSHRINES) if (Math.hypot(s.x + .5 - me.x, s.y + .5 - me.y) < 2) out.push({ kind: 'hshrine', ref: s, x: s.x + .5, y: s.y + .3, label: 'Verwitterter Schrein' });
    if (caveOpen && Math.hypot(caveOpen.x + .5 - me.x, caveOpen.y + .5 - me.y) < 2) out.push({ kind: 'hcave', x: caveOpen.x + .5, y: caveOpen.y + .4, label: 'Höhle betreten' });
    return out;
  };
  const _do = doInteract;
  doInteract = function (it) {
    if (it && it.kind === 'hshrine') { modal = 'hshrine'; window.__hs = it.ref; return renderModal(); }
    if (it && it.kind === 'hcave') return enterCave();
    return _do.apply(this, arguments);
  };
  const _rm = renderModal;
  renderModal = function () {
    if (modal !== 'hshrine' && modal !== 'tpuz') return _rm.apply(this, arguments);
    if (modal === 'tpuz') return renderPuzzle();
    const s = window.__hs, body = modalFrame('Verwitterter Schrein'), first = !me.v20.shr.includes(s.i), used = (me.v20.sb.shrDay || {})[s.i] === V20.day(), b = blessNow();
    if (first) { me.v20.shr.push(s.i); const xp = 300 + ST.lvl * 80; gainXp(xp); addSys(`Du hast einen verwitterten Schrein entdeckt (${me.v20.shr.length} von ${HSHRINES.length}).`); dirty(); }
    body.append(el('p', 'muted', '„Wähle, Wanderer.“ Ein Segen hält 30 Minuten. Du kannst nur einen Segen gleichzeitig tragen, jeder Schrein spendet einmal am Tag.'));
    if (b) body.append(el('p', 'up', `Aktiv: ${BLESS[b.id][0]} (${BLESS[b.id][1]}), noch ${fmtT(b.until - Date.now())}.`));
    const R = wrng(s.i * 31 + Math.floor(Date.now() / 86400000)), ids = Object.keys(BLESS).sort(() => R() - .5).slice(0, 3), g = el('div', 'shop-grid');
    for (const id of ids) { const bt = el('button', 'shop-item'); bt.append(el('b', null, BLESS[id][0]), el('span', null, BLESS[id][1])); bt.disabled = used; bt.addEventListener('click', () => { me.v20.bless = { id, until: Date.now() + 30 * 60000 }; me.v20.sb.shrDay = me.v20.sb.shrDay || {}; me.v20.sb.shrDay[s.i] = V20.day(); const r = me.hp / ST.maxHp; recalc(); me.hp = Math.round(r * ST.maxHp); effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '127,255,224' }); sfx.ach(); toast(`${BLESS[id][0]}: ${BLESS[id][1]} für 30 Minuten.`); closeModal(); dirty(); }); g.append(bt); }
    body.append(g); if (used) body.append(el('p', 'muted', 'Dieser Schrein hat heute schon gesegnet.'));
  };
  let blessWas = false; V20.tick.push(() => { const on = !!blessNow(); if (on !== blessWas) { blessWas = on; recalc(); if (!on) addSys('Dein Segen ist verblasst.'); } });
}
// ---------- Geheimnisse: verborgene Höhlen und der Baumgeist (beim Fällen und Zerschlagen) ----------
function enterCave() {
  const c = caveOpen; if (!c) return; caveOpen = null;
  const boss = Math.random() < .3 && ST.lvl >= 12, keep = { x: c.x + .5, y: c.y + 1.5 };
  if (!me.v20.caves.includes(c.y * W + c.x)) me.v20.caves.push(c.y * W + c.x);
  const pool = arenaTypes();
  enterDungeon({ id: 3, hidden: true, name: 'Verborgene Höhle', sub: boss ? 'Etwas Namenloses haust hier' : 'Niemand war je hier', lvl: 1, x: c.x, y: c.y, theme: pick(['cave', 'crypt']), mobs: [pick(pool), pick(pool), pick(pool)], boss: boss ? T4 + 22 : T4 + 23, tier: clamp(Math.floor(ST.lvl / 6) + 1, 1, 6) });
  worldReturn = keep;
  toast(boss ? 'Eine verborgene Höhle. Tief drinnen regt sich etwas …' : 'Eine verborgene Höhle! Besiege den Schatzwächter und plündere die Truhe.');
}
{
  const _dc = dungeonCleared;
  dungeonCleared = function () { const was = dungeon && dungeon.cleared, r = _dc.apply(this, arguments); if (dungeon && dungeon.cleared && !was && dungeon.def.hidden) { const now = performance.now(); for (let k = 0; k < 5; k++) drops.push({ k: 'g', v: rint(60, 140) * (dungeon.def.tier || 1), x: me.x + rnd(-1.2, 1.2), y: me.y + rnd(-1, 1), born: now }); const it = rollAffixes({ s: pick(ITEM_KINDS), t: dungeon.def.tier, r: Math.random() < .3 ? 4 : 3, q: .9 }); drops.push({ k: 'i', it, x: me.x, y: me.y + .6, born: now }); addRune(randRune(.12), me.x, me.y); me.v20.marks += 5; addSys(`Verborgene Höhle geplündert (${me.v20.caves.length} gefunden).`); } return r; };
  const _fa = fellAt;
  fellAt = function (x, y, now) {
    const o = inB(x, y) ? obj[y * W + x] : 0, r = _fa.apply(this, arguments);
    if (r && FELL[o] && obj[y * W + x] !== o) {
      const big = FELL[o].kind === 'holz' || FELL[o].kind === 'stein';
      if (big && !caveOpen && (h2(x, y, 555) < .02 || Math.random() < .012)) { caveOpen = { x, y, until: now + 300000 }; obj[y * W + x] = O.NONE; floatText(x + .5, y - 1.2, 'Dahinter war ein Höhleneingang!', '#c08aff', true); effects.push({ k: 'pillar', x: x + .5, y: y + .5, t: now, col: '192,138,255' }); sfx.ach(); }
      else if (FELL[o].kind === 'holz' && ST.lvl >= 8 && Math.random() < .008 && ![...M.values()].some(m => m.t === T4 + 25 && !m.dead)) { const [bx, by] = freeNear(x + .5, y + 2, 2); tmpSpawn(bx, by, T4 + 25, { hpM: 1.3 }); toast('Der Wald erwacht! Ein Uralter Baumgeist erhebt sich.'); sfx.roar && sfx.roar(); shake(7, 400); }
    }
    return r;
  };
  V20.tick.push(now => { if (caveOpen && now > caveOpen.until && Math.hypot(caveOpen.x - me.x, caveOpen.y - me.y) > 6) caveOpen = null; });
}

// ---------- Schatzkarten: vergrabene Truhen mit kleinem Rätsel ----------
window.giveTmap = (x, y) => { if (typeof addTreasureMap === 'function' && me.isle) { addTreasureMap('unter den Wurzeln'); } };
let PUZ = null;
const PSYM = ['☀', '☾', '★', '❖'];
{
  const _dig = digAt;
  digAt = function (k) {
    const m = me.isle.maps[k]; if (!m) return;
    const len = 3 + Math.min(2, Math.floor((m.t || 1) / 2)); PUZ = { k, seq: [...Array(len)].map(() => rint(0, 3)), inp: [], show: true, tries: 0 };
    if (typeof closeSheet === 'function') closeSheet(); modal = 'tpuz'; renderModal();
    setTimeout(() => { if (PUZ) { PUZ.show = false; if (modal === 'tpuz') renderModal(); } }, 1400 + len * 500);
  };
  window.__dig0 = _dig;
}
function renderPuzzle() {
  const P = PUZ, body = modalFrame('Die Truhe ist versiegelt'); if (!P) return;
  body.append(el('p', 'muted', P.show ? 'Präge dir die Zeichen auf dem Deckel ein!' : `Tippe die ${P.seq.length} Zeichen in der richtigen Reihenfolge. Beim ersten Versuch gibt es Bonusbeute.`));
  const row = el('div', 'puz20'); row.style.gridTemplateColumns = `repeat(${P.seq.length}, 54px)`;
  P.seq.forEach((s, i) => { const b = el('button', i < P.inp.length ? 'on' : '', P.show ? PSYM[s] : i < P.inp.length ? PSYM[P.inp[i]] : '?'); b.disabled = true; row.append(b); }); body.append(row);
  if (!P.show) { const pad = el('div', 'puz20'); PSYM.forEach((s, i) => { const b = el('button', null, s); b.addEventListener('click', () => {
    if (P.seq[P.inp.length] !== i) { P.tries++; P.inp = []; P.show = true; toast('Falsch. Schau noch einmal genau hin.'); renderModal(); setTimeout(() => { if (PUZ === P) { P.show = false; if (modal === 'tpuz') renderModal(); } }, 1400 + P.seq.length * 500); return; }
    P.inp.push(i); (sfx.tap || sfx.coin)();
    if (P.inp.length === P.seq.length) { const first = P.tries === 0; PUZ = null; closeModal(); window.__dig0(P.k); if (first) { addRune(randRune(.1), me.x, me.y); me.v20.marks += 4; addSys('Siegel beim ersten Versuch gelöst: Bonus-Rune und 4 Elitemarken.'); } wkProg('chest', 1); } else renderModal();
  }); pad.append(b); }); body.append(pad); }
}

// ---------- Legendäre Waffen mit eigener Questreihe ----------
Object.assign(UNIQUES, {
  aurelion: { s: 'w', name: 'Aurelion, die Sonnenklinge', b: { atk: 40, crit: 8, hp: 120 } },
  nachtfang: { s: 'w', name: 'Nachtfang', b: { atk: 34, crit: 12, spd: 8 } },
  sturmruf: { s: 'w', name: 'Sturmruf', b: { atk: 36, spell: 30, mp: 120 } },
});
const LEGS = {
  aurelion: { fx: 'Jeder 5. Hieb entfesselt einen Sonnenstoß, der alle Gegner um dich trifft.', steps: [['kill', 80, 'Besiege 80 Gegner bei Tageslicht'], ['mat', { sonnen: 12, gold: 8 }, 'Bringe 12 Sonnensteine (Dünenmeer) und 8 Goldklumpen'], ['boss', 4, 'Besiege 4 Bosse'], ['arena', 10, 'Erreiche Welle 10 in der Arena']] },
  nachtfang: { fx: 'Nachts +25 % Schaden. Jeder besiegte Gegner heilt dich um 5 % Leben.', steps: [['night', 60, 'Besiege 60 Gegner bei Nacht'], ['mat', { moorherz: 12, knochen: 10 }, 'Bringe 12 Moorherzen (Nebelmoor) und 10 Knochenstaub'], ['elite', 15, 'Besiege 15 Champions'], ['schnitter', 1, 'Besiege den Blutmond-Schnitter']] },
  sturmruf: { fx: 'Hiebe springen als Kettenblitz auf bis zu zwei weitere Gegner über.', steps: [['cast', 120, 'Wirke 120 Zauber'], ['mat', { magma: 12, prisma: 10 }, 'Bringe 12 Magmakerne (Aschelande) und 10 Prismasplitter'], ['dungeon', 5, 'Schließe 5 Dungeons ab'], ['abyss', 12, 'Erreiche Etage 12 im Abgrund']] },
};
function legProg(kind, n = 1) { for (const [id, L] of Object.entries(LEGS)) { const S = me.v20.leg[id]; if (!S || S.done) continue; const st = L.steps[S.s]; if (st && st[0] === kind) { S.c = Math.min(st[1], (S.c || 0) + n); if (S.c >= st[1] && !S.told) { S.told = 1; toast(`Legende „${UNIQUES[id].name}“: Schritt geschafft! Chronik → Legenden.`); sfx.ach(); } } } }
V20.kill.push((msg, m, mine) => { if (!mine) return; legProg(DI.night && scene === 'world' ? 'night' : 'kill'); if (!DI.night || scene !== 'world') legProg('kill', 0); if (msg.e) legProg('elite'); if (BOSS(msg.t)) legProg('boss'); if (msg.t === T4 + 21) legProg('schnitter');
  if (me.eq.w && me.eq.w.u === 'nachtfang') me.hp = Math.min(ST.maxHp, me.hp + ST.maxHp * .05); });
{ const _wp2 = window.wkProg; window.wkProg = function (k, n) { if (k === 'dungeon') legProg('dungeon'); return _wp2.apply(this, arguments); };
  const _c2 = cast; cast = function (i) { const mp = me.mp, r = _c2.apply(this, arguments); if (me.mp < mp) legProg('cast'); return r; };
  V20.tick.push(() => { for (const [id, L] of Object.entries(LEGS)) { const S = me.v20.leg[id]; if (!S || S.done) continue; const st = L.steps[S.s]; if (st[0] === 'arena') S.c = Math.min(st[1], me.v20.rec.arena); if (st[0] === 'abyss') S.c = Math.min(st[1], me.abyss); } });
  const _dv = window.dmgVs; window.dmgVs = function (m, o) { let k = _dv(m, o); if (me.eq.w && me.eq.w.u === 'nachtfang' && DI.night) k *= 1.25; return k; }; }
let legHit = 0;
function legProc(near, now) {
  const u = me.eq.w && me.eq.w.u; if (!u || !LEGS[u]) return;
  if (u === 'aurelion' && ++legHit % 5 === 0) { effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '255,220,120' }); flashA = Math.max(flashA, .2); shake(5, 150); for (const m of viewMonsters()) if (!m.dead && Math.hypot(m.x - me.x, m.y - me.y) < 3.2) dealDamage(m, 1.2, { noCrit: true, col: '#ffe27a' }); }
  if (u === 'sturmruf') { let n = 0; for (const m of viewMonsters()) { if (m === near || m.dead || Math.hypot(m.x - near.x, m.y - near.y) > 4) continue; effects.push({ k: 'spark', x: m.x, y: m.y - .5, t: now }); effects.push({ k: 'pillar', x: m.x, y: m.y, t: now, col: '150,210,255' }); dealDamage(m, .6, { spell: true, noCrit: true, col: '#9fd0ff' }); if (++n >= 2) break; } }
}
CHRON.push({ id: 'leg', name: 'Legenden', render(body) {
  body.append(el('p', 'muted', 'Drei legendäre Waffen warten auf einen würdigen Träger. Jede hat eine eigene Aufgabenreihe und einen einzigartigen Effekt. Du kannst alle drei gleichzeitig verfolgen.'));
  for (const [id, L] of Object.entries(LEGS)) {
    const S = me.v20.leg[id], c = card20(UNIQUES[id].name, L.fx);
    if (!S) c.append(btn20('Aufgabenreihe beginnen', () => { if (ST.lvl < 15) { toast('Die Legenden rufen erst ab Stufe 15.'); return; } me.v20.leg[id] = { s: 0, c: 0 }; dirty(); renderSheet(); }, 'gold'));
    else if (S.done) c.append(el('p', 'up', 'Vollendet. Die Waffe gehört dir.'));
    else L.steps.forEach((st, i) => {
      const row = el('div', 'wkq' + (i < S.s ? ' up' : '')); row.append(el('span', null, `${i < S.s ? '✔' : i === S.s ? '➤' : '○'} ${st[2]}`));
      if (i === S.s) {
        if (st[0] === 'mat') { const ok = Object.entries(st[1]).every(([k, n]) => (me.mat[k] || 0) >= n); row.append(el('span', 'muted', Object.entries(st[1]).map(([k, n]) => `${me.mat[k] || 0}/${n} ${MATS[k][0]}`).join(', '))); if (ok) row.append(btn20('Abgeben', () => { for (const [k, n] of Object.entries(st[1])) me.mat[k] -= n; legNext(id); }, 'gold')); }
        else { row.append(bar20(S.c || 0, st[1])); if ((S.c || 0) >= st[1]) row.append(btn20('Weiter', () => legNext(id), 'gold')); }
      }
      c.append(row);
    });
    body.append(c);
  }
} });
function legNext(id) {
  const S = me.v20.leg[id], L = LEGS[id]; S.s++; S.c = 0; S.told = 0;
  if (S.s >= L.steps.length) {
    S.done = 1; const it = { s: 'w', t: 6, r: 4, q: 1, u: id, so: 2, ru: [] };
    if (me.inv.length < INV_MAX) me.inv.push(it); else drops.push({ k: 'i', it, x: me.x, y: me.y + .5, born: performance.now() });
    seeItem(it); closeSheet();
    cutscene('leg' + id, { title: UNIQUES[id].name, lines: ['Stahl, Feuer und dein Wille werden eins.', L.fx, 'Eine Legende ist geboren.'], col: id === 'aurelion' ? '255,215,120' : id === 'nachtfang' ? '170,110,255' : '130,200,255' });
  } else { sfx.ach(); renderSheet(); }
  dirty();
}

// ---------- Bosse der vier neuen Länder und Sondergegner: Phasen und eigene Angriffsmuster ----------
{
  const SAY4 = { 12: ['Der Alte Hirsch stampft, Wurzeln brechen aus der Erde!', 'Das Geweih des Hirsches glüht golden!'], 13: ['Die Nebelmutter ruft ihre Irrlichter!', 'Der Nebel wird undurchdringlich!'], 14: ['Anhur hebt sein Zepter zur Sonne!', 'Die Sonne selbst gehorcht dem König!'], 15: ['Ignar reißt die Erde auf!', 'Der Weltenbrand ist entfesselt!'],
    16: ['Ysera lässt die Gruft erzittern!', 'Yseras Wurzeln greifen nach allem, was lebt!'], 17: ['Abt Mortan läutet die versunkene Glocke!', 'Die Toten der Abtei erheben sich!'], 18: ['Sethos erweckt die Grabwächter!', 'Der Fluch des Sonnenkönigs trifft dich!'], 19: ['Vulkar schlägt auf den Amboss, Funken regnen!', 'Vulkar taucht seinen Hammer in die Glut!'],
    21: ['Der Schnitter holt weit aus!', 'Die Sense singt!'], 22: ['Der Namenlose flüstert deinen Namen.', 'Der Namenlose hat kein Gesicht mehr.'], 24: ['Krag: „Jetzt wird es ernst!“', 'Krag wirft seinen Schild weg!'], 25: ['Der Baumgeist schlägt Wurzeln!', 'Der Wald selbst greift dich an!'] };
  const ADDS4 = { 16: T4 + 1, 17: T4 + 3, 18: T4 + 6, 19: T4 + 9 };
  const _simOneB4 = simOne;
  simOne = function (m, players, dt, now) {
    const k = m.t - T4;
    if (SAY4[k] && m.target && !m.dead && !(m.frozenUntil && now < m.frozenUntil)) {
      const tgt = players.find(p => p.peer === m.target), def = MT[m.t];
      if (tgt) {
        const pct = m.hp / m.max; m.ph = m.ph || 0; const D2 = Math.round(def.dmg * (m.pw || 1) * 1.25), T = (x, y, r, ms) => addTele(x, y, r, ms, D2, m.t, true);
        const ring = (cx, cy, R2, n, ms, r = 1.05) => { for (let q = 0; q < n; q++) { const a = q / n * 6.28; T(cx + Math.cos(a) * R2, cy + Math.sin(a) * R2 * .8, r, ms); } };
        if ((m.ph === 0 && pct < .66) || (m.ph === 1 && pct < .33)) {
          m.ph++; if (tgt.peer === myPeer) toast(SAY4[k][m.ph - 1]); (sfx.roar || sfx.hurt)(); shake(7, 350);
          if (scene === 'dungeon' && ADDS4[k] && typeof summon === 'function') try { summon(m, ADDS4[k], m.ph + 1); } catch (e) {}
          ring(m.x, m.y, 3.2, 10, 1300, 1.1);
        }
        if (now > (m.sk4 || 0)) {
          if (!m.sk4) m.sk4 = now + 3500;
          else {
            const fast = m.ph >= 2 ? .65 : m.ph === 1 ? .82 : 1; m.sk4 = now + rnd(5200, 6800) * fast;
            const dx = tgt.x - m.x, dy = tgt.y - m.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
            const line = (n, st, ms0) => { for (let q = 1; q <= n; q++) T(m.x + ux * q * st, m.y + uy * q * st, 1.25, ms0 + q * 110); };
            const scatter = (n, sx, sy, r, ms, step = 0) => { for (let q = 0; q < n; q++) T(tgt.x + rnd(-sx, sx), tgt.y + rnd(-sy, sy), r, ms + q * step); };
            if (k === 12) { line(7, 1.5, 700); if (m.ph) ring(tgt.x, tgt.y, 2.4, 8, 1500); }
            else if (k === 13) { scatter(9 + m.ph * 3, 4.2, 3.2, 1.0, 1100, 80); if (m.ph >= 2) ring(m.x, m.y, 2.4, 9, 1700); }
            else if (k === 14) { for (const [R2, ms] of [[2.2, 1000], [4.2, 1600], [6.2, 2200]].slice(0, 2 + (m.ph ? 1 : 0))) ring(m.x, m.y, R2, Math.round(R2 * 4.5), ms); if (m.ph >= 2) line(6, 1.5, 2400); }
            else if (k === 15) { scatter(8 + m.ph * 4, 4.5, 3.4, 1.3, 1200, 100); line(6, 1.6, 900); }
            else if (k === 16) { for (let q = 0; q < 3 + m.ph; q++) T(tgt.x + rnd(-1.2, 1.2), tgt.y + rnd(-1, 1), 1.35, 800 + q * 420); }
            else if (k === 17) { for (let q = -4; q <= 4; q++) { if (!q) continue; T(m.x + q * 1.4, m.y, 1.0, 1100); T(m.x, m.y + q * 1.2, 1.0, 1100); } if (m.ph) scatter(4, 3, 2.4, 1.2, 1700); }
            else if (k === 18) { line(7, 1.4, 800); ring(tgt.x, tgt.y, 2.6, 7 + m.ph * 2, 1600); }
            else if (k === 19) { ring(m.x, m.y, 2.4, 10, 1000); if (m.ph) ring(m.x, m.y, 4.6, 16, 1700); scatter(3 + m.ph, 2.5, 2, 1.2, 1300, 200); }
            else if (k === 21) { for (let q = -3; q <= 3; q++) T(tgt.x - uy * q * 1.3, tgt.y + ux * q * 1.3, 1.15, 900 + Math.abs(q) * 90); if (m.ph) line(5, 1.5, 1500); }
            else if (k === 22) { ring(tgt.x, tgt.y, 2.8, 9, 1300); T(tgt.x, tgt.y, 1.3, 2000); if (m.ph) scatter(5, 4, 3, 1.1, 1600, 120); }
            else if (k === 24) { ring(m.x, m.y, 2.6, 10, 1000); for (let q = 0; q < 2 + m.ph; q++) T(tgt.x + rnd(-1, 1), tgt.y + rnd(-.8, .8), 1.3, 1500 + q * 400); }
            else if (k === 25) { for (let q = 0; q < 4 + m.ph; q++) T(tgt.x + rnd(-1.8, 1.8), tgt.y + rnd(-1.4, 1.4), 1.25, 900 + q * 350); }
          }
        }
      }
    }
    return _simOneB4.apply(this, arguments);
  };
}
// Rudelführer wirkt auch auf Kreaturen
{ const _msm = window.monStatMod; window.monStatMod = (c, r) => { const o = _msm ? _msm(c, r) : r; if (window.mercBoost && window.mercBoost() > 1) o.atk = Math.round(o.atk * 1.4); return o; }; }
// Obergrenzen, damit sich Boni nicht ins Absurde stapeln
V20.recalc.push(() => { X20.ls = Math.min(X20.ls, 8); X20.thorn = Math.min(X20.thorn, 100); X20.xp = Math.min(X20.xp, 60); X20.gold = Math.min(X20.gold, 80); X20.mf = Math.min(X20.mf, 80); X20.dmg = Math.min(X20.dmg, 60); });
// ---------- Einmaliges Neuigkeiten-Fenster ----------
setTimeout(() => {
  try {
    if (me.v20.news >= 20 || !$('title').hidden) { const w = setInterval(() => { if ($('title').hidden) { clearInterval(w); news20(); } }, 1500); return; } news20();
  } catch (e) {}
}, 3000);
function news20() {
  if (me.v20.news >= 20 || lvlInfo(me.xp).l < 3) { me.v20.news = 20; return; }
  me.v20.news = 20; dirty();
  addSys('Neu in 1.0.20: Die Welt ist wieder gewachsen (Goldhain, Nebelmoor, Aschelande, Dünenmeer). Bäume und Felsen kannst du jetzt zerschlagen. Alles Langfristige findest du unter Menü → Chronik.');
}
