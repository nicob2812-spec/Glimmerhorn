'use strict';
// ================= v1.0.18: Kampf-Feinschliff, Töne, kleine Effekte =================

// ---------- Neue Töne ----------
sfx.tap = () => tone(880, .03, 'triangle', .012);
sfx.pop = () => { tone(520, .07, 'triangle', .035, 0, .45); tone(260, .09, 'sine', .03, .02, .5); };
sfx.perfect = () => { tone(1175, .09, 'triangle', .04); tone(1760, .14, 'triangle', .04, .06); };
sfx.windup = () => tone(310, .05, 'square', .012, 0, 1.5);
sfx.heart = () => { tone(62, .11, 'sine', .07); tone(56, .13, 'sine', .055, .17); };
sfx.quest = () => [523, 659, 784, 1046, 784, 1046, 1319].forEach((f, i) => tone(f, .16, 'triangle', .045, i * .07));

// Leises Klicken bei Knöpfen, Reitern und Taschenplätzen
document.addEventListener('pointerdown', e => {
  const t = e.target && e.target.closest ? e.target.closest('.btn, .tab, .ibtn, .slot, .close, .slot-btn, .tracker') : null;
  if (t && !t.disabled) sfx.tap();
}, true);

// ---------- Perfektes Ausweichen ----------
// Wer einem Schlag im richtigen Moment ausweicht, bekommt die Rolle sofort zurück, etwas Mana und einen sicheren Krit.
let perfectFor = 0, perfectCrit = 0;
const _takeDamage18 = takeDamage;
takeDamage = function (d, t) {
  const now = performance.now();
  if (!me.dead && now < me.invulnUntil && me.invulnUntil !== perfectFor && !inSafe(me.x, me.y)) {
    perfectFor = me.invulnUntil; dodgeCd = now; perfectCrit = now + 2500;
    me.mp = Math.min(ST.maxMp, me.mp + 6);
    floatText(me.x, me.y - 1.9, 'Perfekt!', '#7df0ff', true);
    effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '125,240,255' });
    sfx.perfect(); me.stats.perfect = (me.stats.perfect || 0) + 1;
    return;
  }
  return _takeDamage18.apply(this, arguments);
};
const _dealDamage18 = dealDamage;
dealDamage = function (m, mult, opts = {}) {
  if (perfectCrit && performance.now() < perfectCrit && !opts.noCrit) {
    perfectCrit = 0; const keep = CB.crit; CB.crit = 1;
    try { return _dealDamage18.call(this, m, mult, opts); } finally { CB.crit = keep; }
  }
  return _dealDamage18.apply(this, arguments);
};

// ---------- Ton beim Ausholen (nur Gegner, die dich meinen) und beim Besiegen ----------
const _simOne18 = simOne;
simOne = function (m, players, dt, now) {
  const before = m.wind || 0;
  const r = _simOne18.apply(this, arguments);
  if (m.wind && !before && m.target === myPeer) sfx.windup();
  return r;
};
const _handleKill18 = handleKill;
handleKill = function (msg) {
  const mine = msg && (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer)));
  const r = _handleKill18.apply(this, arguments);
  if (mine) {
    sfx.pop();
    for (let i = 0; i < (BOSS(msg.t) ? 16 : 6); i++) { const a = Math.random() * 6.28, v = rnd(.5, 1.4); spawnPart('pcoin', msg.x, msg.y - .4, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, life: rnd(.4, .6) }); }
  }
  return r;
};

// Auftrag geschafft: eigene kleine Fanfare statt Truhen-Ton
const _progressQuest18 = progressQuest;
progressQuest = function (t) {
  const before = me.quest.i;
  const r = _progressQuest18.apply(this, arguments);
  if (me.quest.i !== before) sfx.quest();
  return r;
};

// ---------- Herzschlag bei wenig Leben ----------
setInterval(() => {
  try { if (!me.dead && $('title').hidden && me.hp > 0 && me.hp / ST.maxHp < .28 && !sheet) sfx.heart(); } catch (e) {}
}, 1100);
