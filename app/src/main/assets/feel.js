'use strict';
// ================= Spielgefühl: Treffer-Wucht, Kombo, Sammler-Belohnungen =================
// Kombo: Treffer in kurzer Folge zählen hoch und geben bis zu +25 % Schaden.
const COMBO = { n: 0, last: 0, pop: 0, best: Number(local.get('combobest')) || 0 };
const comboBonus = () => 1 + Math.min(.25, COMBO.n * .0125);
let hitStopUntil = 0;
function hitStop(ms) { hitStopUntil = Math.max(hitStopUntil, performance.now() + ms); }
const _dealDamageF = dealDamage;
dealDamage = function (m, mult, opts = {}) {
  const now = performance.now();
  if (now - COMBO.last > 2600) COMBO.n = 0;
  const crit = _dealDamageF.call(this, m, mult * comboBonus(), opts);
  COMBO.n++; COMBO.last = now; COMBO.pop = now;
  if (COMBO.n > COMBO.best) {
    COMBO.best = COMBO.n; local.set('combobest', COMBO.best);
    if (COMBO.n === 15 || COMBO.n === 30 || COMBO.n === 50 || COMBO.n === 100) addSys(`Neuer Kombo-Rekord: ${COMBO.n} Treffer!`);
  }
  if (crit) { hitStop(55); shake(2.5, 110); if (navigator.vibrate && window.__vib !== false) try { navigator.vibrate(18); } catch (e) {} }
  if (m && (m.dead || m.hp <= 0 || m.hpPct <= 0)) hitStop(70);
  return crit;
};
// Treffer-Stopp: die Welt hält für einen Herzschlag an, das macht Treffer wuchtig
const _stepF = step;
step = function (dt, now) {
  if (now < hitStopUntil) return _stepF.call(this, dt * .08, now);
  return _stepF.apply(this, arguments);
};
// Kombo-Anzeige neben dem Spieler
const _drawF = draw;
draw = function (now) {
  const r = _drawF.apply(this, arguments);
  if (COMBO.n >= 3 && now - COMBO.last < 2600) {
    if (TP.on) TP.at(me.y);
    const cam = camera(), z = cam.zoom, X = me.x * cam.s - cam.cx + 34 * z, Y = me.y * cam.s - cam.cy - 44 * z;
    const pop = 1 + Math.max(0, .35 - (now - COMBO.pop) / 300), fade = Math.min(1, (2600 - (now - COMBO.last)) / 600);
    const col = COMBO.n >= 30 ? '#ff5cf0' : COMBO.n >= 15 ? '#ff8a3a' : '#ffd23a';
    ctx.save(); ctx.globalAlpha = fade; ctx.textAlign = 'left';
    ctx.font = `700 ${Math.round(17 * z * pop)}px "Pixelify Sans", monospace`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(`${COMBO.n}x`, X, Y); ctx.fillStyle = col; ctx.fillText(`${COMBO.n}x`, X, Y);
    ctx.font = `700 ${Math.round(9 * z)}px "Pixelify Sans", monospace`;
    const t = `Kombo +${Math.round((comboBonus() - 1) * 100)} %`; ctx.lineWidth = 3; ctx.strokeText(t, X, Y + 12 * z); ctx.fillStyle = '#fff'; ctx.fillText(t, X, Y + 12 * z);
    // Restzeit-Balken
    const w = 34 * z, k = 1 - (now - COMBO.last) / 2600; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X, Y + 16 * z, w, 3 * z); ctx.fillStyle = col; ctx.fillRect(X, Y + 16 * z, w * k, 3 * z);
    ctx.restore();
  }
  return r;
};

// ---------- Sammler-Belohnungen für das Kreaturenbuch ----------
const DEX_REW = [[10, 1500, 'Kristalle +5'], [25, 4000, 'Kristalle +10'], [40, 9000, 'Supertränke +5'], [55, 20000, 'Kristalle +25']];
function dexCount() { return Object.keys((me.mon && me.mon.caught) || {}).length; }
function dexRewardCheck() {
  if (!me.mon || !me.mon.started) return;
  me.mon.dexR = me.mon.dexR || 0;
  const c = dexCount();
  while (me.mon.dexR < DEX_REW.length && c >= DEX_REW[me.mon.dexR][0]) {
    const [n, g, extra] = DEX_REW[me.mon.dexR]; me.mon.dexR++;
    me.gold += g;
    try { if (/Kristall/.test(extra)) me.mon.cr.b += Number(extra.match(/\d+/)[0]); else me.mon.it.heal += 5; } catch (e) {}
    toast(`Kreaturenbuch: ${n} Arten gefangen! +${g} Gold, ${extra}`);
    addSys(`Sammler-Belohnung für ${n} gefangene Arten: ${g} Gold und ${extra}.`);
    if (typeof sfx !== 'undefined' && sfx.level) try { sfx.level(); } catch (e) {}
    dirty();
  }
}
setInterval(() => { try { if ($('title').hidden) dexRewardCheck(); } catch (e) {} }, 3000);
// Hinweis im Kreaturenbuch
const _renderSheetF = renderSheet;
renderSheet = function () {
  const r = _renderSheetF.apply(this, arguments);
  try {
    const body = $('sheet'); if (!body || body.querySelector('.dexrew') || !me.mon || !me.mon.started) return r;
    const isDex = [...body.querySelectorAll('h2,h3,.tab.on,button.on')].some(e => /Kreaturenbuch|Buch/.test(e.textContent));
    if (!isDex) return r;
    const nx = DEX_REW[me.mon.dexR || 0], c = dexCount();
    const box = el('div', 'card dexrew', nx ? `Sammler-Belohnung: ${c} / ${nx[0]} Arten gefangen. Belohnung: ${nx[1]} Gold und ${nx[2]}.` : `Alle Sammler-Belohnungen geholt (${c} Arten). Stark!`);
    const host = body.querySelector('.panel-body') || body; host.prepend(box);
  } catch (e) {}
  return r;
};
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'combo25', name: 'Wirbelwind', desc: 'Schaffe eine Kombo von 25 Treffern.', ok: () => COMBO.best >= 25, gold: 600 },
  { id: 'combo60', name: 'Unaufhaltsam', desc: 'Schaffe eine Kombo von 60 Treffern.', ok: () => COMBO.best >= 60, gold: 2500 },
);
if (typeof TITLES !== 'undefined') TITLES.push(['kombo', 'Kombokönig', () => COMBO.best >= 60]);
// dexR (schon geholte Sammler-Belohnungen) im Spielstand behalten
const _applyMonF = applyMon;
applyMon = function (m) { const r = _applyMonF.apply(this, arguments); if (m && Number.isFinite(m.dexR)) me.mon.dexR = Math.min(DEX_REW.length, Math.max(0, m.dexR | 0)); return r; };
try { const sv = local.get('save'); if (sv && sv.mon && Number.isFinite(sv.mon.dexR)) me.mon.dexR = Math.min(DEX_REW.length, Math.max(0, sv.mon.dexR | 0)); } catch (e) {}
// Alte Spielstände: schon erreichte Stufen beim ersten Mal ohne Doppel-Auszahlung nachtragen ist gewollt (einmalig)
