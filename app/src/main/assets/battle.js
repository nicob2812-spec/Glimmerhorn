'use strict';
// ================= Kreaturenkampf (Runden) =================
window.mbActive = false;
let MB = null;
const mbSleep = ms => new Promise(r => setTimeout(r, ms));
const BG = {
  0: { sky: ['#7cc4f4', '#d8f0ff'], gr: '#6aad4c', gr2: '#5a9a40', far: '#4f8a3a', deco: 'hills' },
  1: { sky: ['#5e9cc0', '#c8e8d8'], gr: '#3f7d3a', gr2: '#356a30', far: '#24502a', deco: 'pines' },
  2: { sky: ['#f0b070', '#fff0c8'], gr: '#e4c98a', gr2: '#d8b878', far: '#c89a5a', deco: 'dunes' },
  3: { sky: ['#6a8a7a', '#c8d8b8'], gr: '#4f6b3a', gr2: '#445e32', far: '#33452a', deco: 'reeds' },
  4: { sky: ['#7a809a', '#d0d0d8'], gr: '#8f8a80', gr2: '#7e7a72', far: '#55535c', deco: 'pillars' },
  5: { sky: ['#4a1a1a', '#c8643a'], gr: '#4a3f3b', gr2: '#3e3431', far: '#22140f', deco: 'spikes' },
  arena: { sky: ['#20160f', '#4a3022'], gr: '#8a7a68', gr2: '#7a6a58', far: '#2e2018', deco: 'arena' },
};
function mbEl() {
  let o = document.getElementById('mb'); if (o) return o;
  o = document.createElement('div'); o.id = 'mb'; o.className = 'mb'; o.hidden = true;
  o.innerHTML = '<canvas class="mb-cv"></canvas><div class="mb-plate foe"><div class="mb-pn"><b class="nm"></b><span class="lv"></span></div><span class="mb-st"></span><div class="mb-bar hp"><i></i></div><div class="mb-dots"></div></div>' +
    '<div class="mb-plate ally"><div class="mb-pn"><b class="nm"></b><span class="lv"></span></div><span class="mb-st"></span><div class="mb-bar hp"><i></i></div><small class="hpn"></small><div class="mb-bar xp"><i></i></div></div>' +
    '<div class="mb-bottom"><div class="mb-log"></div><div class="mb-menu"></div></div>';
  $('game').append(o); return o;
}
const mbQ = sel => mbEl().querySelector(sel);
// ---------- Zustand ----------
function side(c) { return { c, atk: 0, def: 0, st: null, slp: 0, anim: { x: 0, y: 0, flash: 0, alpha: 1, sc: 1, drop: 0, hidden: false, shake: 0 } }; }
function mbStart(o) {
  const teamOk = me.mon.team.findIndex(c => c.hp > 0); if (teamOk < 0) return;
  MB = { o, foes: o.foes, fi: 0, ai: teamOk, part: new Set(), parts: [], busy: true, res: null, t0: performance.now(), crystal: null, ended: false, bg: o.arena ? 'arena' : (zoneAt(me.x, me.y).b ?? 0), night: DI.night && !o.arena };
  MB.F = side(MB.foes[0]); MB.A = side(me.mon.team[teamOk]); MB.part.add(MB.A.c.u);
  for (const f of MB.foes) dexSee(f.s);
  window.mbActive = true; me.moving = false; if (typeof joy !== 'undefined') joy = null; keys && keys.clear && keys.clear();
  const ov = mbEl(); ov.hidden = false; ov.classList.toggle('arena', !!o.arena); ov.classList.add('in');
  closeSheet(); closeModal();
  MB.F.anim.x = 400; MB.A.anim.x = -400; MB.F.anim.hidden = o.kind === 'trainer';
  mbPlates(); mbMenu(null); requestAnimationFrame(mbDraw);
  mbIntro();
}
async function mbIntro() {
  const o = MB.o; sfxBattle();
  if (o.kind === 'trainer') { await mbSay(`${o.name} fordert dich heraus!`, 900); MB.F.anim.hidden = false; await mbSay(`${o.name} schickt ${monName(MB.F.c)} in den Kampf!`, 700); }
  else await mbSay(o.legend ? `Das legendäre ${monName(MB.F.c)} stellt sich dir!` : `Ein wildes ${monName(MB.F.c)} erscheint!${MB.F.c.sh ? ' Es schimmert!' : ''}`, 900);
  await mbSay(`Los, ${monName(MB.A.c)}!`, 600);
  MB.busy = false; mbMenu('main');
}
function sfxBattle() { [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, .12, 'square', .03, i * .07)); }
let sayTimer = 0;
function mbSay(t, ms = 900) { const lg = mbQ('.mb-log'); lg.textContent = t; lg.classList.remove('pop'); void lg.offsetWidth; lg.classList.add('pop'); return mbSleep(ms); }
// ---------- Plaketten ----------
const ST_NAME = { brn: 'BRAND', psn: 'GIFT', frz: 'EIS', stn: 'LÄHM', slp: 'SCHLAF' };
function hpCol(f) { return f > .5 ? 'linear-gradient(#8ff07a,#3fae3a)' : f > .2 ? 'linear-gradient(#ffe47a,#d8a82a)' : 'linear-gradient(#ff8a6a,#c8321f)'; }
function mbPlates() {
  if (!MB) return;
  for (const [sel, s] of [['.foe', MB.F], ['.ally', MB.A]]) {
    const p = mbQ('.mb-plate' + sel), c = s.c, st = monStats(c), f = clamp(c.hp / st.hp, 0, 1);
    p.querySelector('.nm').textContent = monName(c) + (c.sh ? ' ✦' : '');
    p.querySelector('.lv').textContent = 'Lv ' + c.lv;
    const stt = p.querySelector('.mb-st'); stt.textContent = s.st ? ST_NAME[s.st] : ''; stt.className = 'mb-st ' + (s.st || '');
    const hb = p.querySelector('.hp i'); hb.style.width = (f * 100) + '%'; hb.style.background = hpCol(f);
    if (sel === '.ally') { p.querySelector('.hpn').textContent = `${Math.max(0, Math.ceil(c.hp))} / ${st.hp}`; p.querySelector('.xp i').style.width = (c.lv >= 100 ? 100 : c.xp / monXpNeed(c.lv) * 100) + '%'; }
    else { const dots = p.querySelector('.mb-dots'); dots.innerHTML = ''; if (MB.o.kind === 'trainer') MB.foes.forEach((fo, i) => { const d = document.createElement('i'); if (fo.hp <= 0) d.className = 'ko'; else if (i === MB.fi) d.className = 'cur'; dots.append(d); }); else if (me.mon.caught[c.s]) { const d = document.createElement('span'); d.className = 'mb-got'; d.textContent = '◆ gefangen'; dots.append(d); } }
    p.style.setProperty('--elc', ELEM[SP[c.s].el].col);
  }
}
// ---------- Menü ----------
function mbBtn(txt, cls, fn, sub) { const b = document.createElement('button'); b.className = 'mb-btn ' + (cls || ''); b.innerHTML = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); } b.addEventListener('click', () => { if (!MB || MB.busy) return; fn(); }); return b; }
function mbMenu(mode) {
  const m = mbQ('.mb-menu'); m.innerHTML = ''; m.className = 'mb-menu ' + (mode || '');
  if (!MB || !mode) return;
  if (mode === 'main') {
    const mv = document.createElement('div'); mv.className = 'mb-moves';
    for (const id of MB.A.c.mv) { const M2 = MOVES[id], col = M2.el === 'neutral' ? '#9a8a70' : ELEM[M2.el].col, eff = M2.p ? effOf(M2.el, SP[MB.F.c.s].el) : 1;
      const b = mbBtn(M2.n, 'mv' + (eff > 1 ? ' good' : eff < 1 ? ' bad' : ''), () => mbTurn({ t: 'move', id }), M2.p ? `${M2.el === 'neutral' ? 'Normal' : ELEM[M2.el].name} · ${M2.p}${eff > 1 ? ' · stark!' : eff < 1 ? ' · schwach' : ''}` : 'Status'); b.style.setProperty('--mc', col); mv.append(b); }
    const sd = document.createElement('div'); sd.className = 'mb-side';
    const crN = me.mon.cr.b + me.mon.cr.g + me.mon.cr.m;
    const cb = mbBtn('Kristall', 'cr', () => mbMenu('crystal'), `${crN} übrig`); cb.disabled = MB.o.kind === 'trainer' || !crN; sd.append(cb);
    sd.append(mbBtn('Wechseln', '', () => mbMenu('switch')));
    const hb = mbBtn('Trank', '', () => mbTurn({ t: 'heal' }), `${me.mon.it.heal} übrig`); hb.disabled = !me.mon.it.heal || MB.A.c.hp >= monStats(MB.A.c).hp; sd.append(hb);
    const rb = mbBtn('Flucht', 'run', () => mbTurn({ t: 'run' })); rb.disabled = MB.o.kind === 'trainer'; sd.append(rb);
    m.append(mv, sd);
  } else if (mode === 'crystal') {
    const g = document.createElement('div'); g.className = 'mb-list';
    for (const [k, n] of [['b', 'Bannkristall'], ['g', 'Großer Bannkristall'], ['m', 'Meisterkristall']]) { const b = mbBtn(n, 'cr' + k, () => mbTurn({ t: 'catch', k }), `${me.mon.cr[k]} übrig · Chance ${Math.round(catchChance(k) * 100)} %`); b.disabled = !me.mon.cr[k]; g.append(b); }
    g.append(mbBtn('Zurück', 'back', () => mbMenu('main'))); m.append(g);
  } else if (mode === 'switch' || mode === 'force') {
    const g = document.createElement('div'); g.className = 'mb-list team';
    me.mon.team.forEach((c, i) => { const st = monStats(c); const b = mbBtn(`${monName(c)} <em>Lv ${c.lv}</em>`, 'tm' + (c.hp <= 0 ? ' ko' : ''), () => mbTurn({ t: 'switch', i, forced: mode === 'force' }), `${Math.ceil(c.hp)}/${st.hp} · ${ELEM[SP[c.s].el].name}`); b.disabled = c.hp <= 0 || c === MB.A.c; b.prepend(monCanvas(c.s, c.sh, 1)); g.append(b); });
    if (mode === 'switch') g.append(mbBtn('Zurück', 'back', () => mbMenu('main')));
    m.append(g);
  }
}
// ---------- Kampfrechnung ----------
const stg = v => v >= 0 ? 1 + v * .5 : 1 / (1 - v * .5);
function catchChance(k) {
  if (!MB) return 0; if (k === 'm') return 1;
  const c = MB.F.c, M2 = monStats(c).hp, H2 = Math.max(1, c.hp), ball = k === 'g' ? 1.8 : 1, stb = MB.F.st === 'slp' || MB.F.st === 'frz' ? 2 : MB.F.st ? 1.5 : 1;
  const r = SP[c.s].leg ? 12 : SP[c.s].r, low = c.lv < 15 ? 1 + (15 - c.lv) / 20 : 1;
  return clamp((3 * M2 - 2 * H2) * r * ball * stb * low / (3 * M2) / 255, .01, 1);
}
function calcDmg(aS, dS, mv) {
  const a = aS.c, d = dS.c, M2 = MOVES[mv], A = monStats(a).atk * stg(aS.atk) * (aS.st === 'brn' ? .75 : 1), D = monStats(d).def * stg(dS.def);
  const eff = effOf(M2.el, SP[d.s].el), stab = M2.el === SP[a.s].el ? 1.3 : 1, crit = Math.random() < .07 ? 1.5 : 1;
  const dmg = Math.max(1, Math.floor(((2 * a.lv / 5 + 2) * M2.p * A / D / 50 + 2) * eff * stab * crit * rnd(.85, 1)));
  return { dmg, eff, crit: crit > 1 };
}
function aiMove(aS, dS) {
  const mv = aS.c.mv; const smart = MB.o.kind === 'trainer' ? .75 : .35;
  if (Math.random() < smart) { let best = mv[0], bv = -1; for (const id of mv) { const M2 = MOVES[id]; let v = M2.p ? M2.p * effOf(M2.el, SP[dS.c.s].el) * (M2.el === SP[aS.c.s].el ? 1.3 : 1) * M2.acc / 100 : (M2.fx === 'heal' && aS.c.hp < monStats(aS.c).hp * .4 ? 140 : 20); if (v > bv) { bv = v; best = id; } } return best; }
  return pick(mv);
}
// ---------- Ablauf einer Runde ----------
async function mbTurn(act) {
  if (!MB || MB.busy) return; MB.busy = true; mbMenu(null);
  const F = MB.F, A = MB.A;
  try {
    if (act.t === 'run') {
      const ok = Math.random() < (MB.o.legend ? .5 : .65 + (monStats(A.c).spd - monStats(F.c).spd) / 120);
      if (ok) { await mbSay('Du bist entkommen!', 700); return mbEnd('fled'); }
      await mbSay('Flucht gescheitert!', 700); await foeAct();
    } else if (act.t === 'heal') {
      me.mon.it.heal--; A.c.hp = Math.min(monStats(A.c).hp, A.c.hp + 60); if (A.st === 'psn' || A.st === 'brn') A.st = null; mbPlates(); sfx.heal(); mbBurst(false, '#8ff07a', 18);
      await mbSay(`${monName(A.c)} trinkt einen Kräutertrank.`, 800); await foeAct();
    } else if (act.t === 'switch') {
      const c = me.mon.team[act.i]; if (!c || c.hp <= 0) { MB.busy = false; mbMenu('main'); return; }
      if (!act.forced) await mbSay(`Komm zurück, ${monName(A.c)}!`, 500);
      MB.A = side(c); MB.part.add(c.u); MB.A.anim.x = -300; mbPlates(); await mbSay(`Los, ${monName(c)}!`, 650);
      if (!act.forced) await foeAct();
    } else if (act.t === 'catch') {
      if (await throwCrystal(act.k)) return;
      await foeAct();
    } else if (act.t === 'move') {
      const fm = aiMove(F, A), aFirst = monStats(A.c).spd * (A.st === 'stn' ? .5 : 1) >= monStats(F.c).spd * (F.st === 'stn' ? .5 : 1) * rnd(.9, 1.1);
      const order = aFirst ? [[A, F, act.id], [F, A, fm]] : [[F, A, fm], [A, F, act.id]];
      for (const [x, y, id] of order) { if (x.c.hp <= 0 || y.c.hp <= 0) continue; await doMove(x, y, id); if (await checkFaint()) return; }
    }
    if (!MB || MB.ended) return;
    // Rundenende: Zustände
    for (const s of [MB.A, MB.F]) if (s.c.hp > 0 && (s.st === 'brn' || s.st === 'psn')) { const d = Math.max(1, Math.round(monStats(s.c).hp / (s.st === 'brn' ? 14 : 10))); s.c.hp = Math.max(0, s.c.hp - d); mbHit(s === MB.F, s.st === 'brn' ? '#ff8a3a' : '#b07aff'); mbPlates(); await mbSay(`${monName(s.c)} leidet unter ${s.st === 'brn' ? 'Verbrennung' : 'Gift'}.`, 650); if (await checkFaint()) return; }
  } catch (e) { console.error(e); }
  if (MB && !MB.ended) { MB.busy = false; mbMenu('main'); }
}
async function foeAct() { if (!MB || MB.F.c.hp <= 0 || MB.A.c.hp <= 0) return; await doMove(MB.F, MB.A, aiMove(MB.F, MB.A)); await checkFaint(); }
async function doMove(aS, dS, id) {
  const M2 = MOVES[id], foe = aS === MB.F, nm = monName(aS.c);
  if (aS.st === 'frz') { if (Math.random() < .3) { aS.st = null; mbPlates(); await mbSay(`${nm} taut wieder auf!`, 550); } else { await mbSay(`${nm} ist eingefroren!`, 650); return; } }
  if (aS.st === 'slp') { if (--aS.slp <= 0) { aS.st = null; mbPlates(); await mbSay(`${nm} wacht auf!`, 550); } else { await mbSay(`${nm} schläft tief und fest.`, 650); return; } }
  if (aS.st === 'stn' && Math.random() < .25) { await mbSay(`${nm} ist gelähmt und kann sich nicht bewegen!`, 700); return; }
  await mbSay(`${foe ? (MB.o.kind === 'trainer' ? 'Gegnerisches ' : 'Wildes ') : ''}${nm} setzt ${M2.n} ein!`, 420);
  const col = M2.el === 'neutral' ? '#ffffff' : ELEM[M2.el].col;
  if (Math.random() * 100 >= M2.acc) { await lunge(aS); await mbSay('Daneben!', 600); return; }
  if (M2.p > 0) {
    await lunge(aS); await projectile(foe, col, M2.el);
    const r = calcDmg(aS, dS, id); dS.c.hp = Math.max(0, dS.c.hp - r.dmg);
    mbHit(!foe, col, r.eff > 1); mbFloat(!foe, '-' + r.dmg, r.crit ? '#ffd23a' : '#fff'); mbPlates();
    if (r.eff > 1) { sfx.crit(); shake(4, 200); } else sfx.hit();
    if (r.crit) await mbSay('Volltreffer!', 500);
    if (r.eff > 1) await mbSay('Das ist sehr effektiv!', 650); else if (r.eff < 1) await mbSay('Das ist nicht sehr effektiv…', 650);
    if (M2.fx === 'drain' && aS.c.hp > 0) { const h = Math.max(1, Math.round(r.dmg / 2)); aS.c.hp = Math.min(monStats(aS.c).hp, aS.c.hp + h); mbBurst(foe, '#8ff07a', 10); mbPlates(); await mbSay(`${nm} saugt Lebenskraft ab.`, 550); }
    if (M2.fx && M2.ch && dS.c.hp > 0 && !dS.st && Math.random() < M2.ch && !(M2.fx === 'brn' && SP[dS.c.s].el === 'glut') && !(M2.fx === 'frz' && SP[dS.c.s].el === 'frost')) { dS.st = M2.fx; mbPlates(); await mbSay(`${monName(dS.c)} ${{ brn: 'brennt!', psn: 'ist vergiftet!', frz: 'ist eingefroren!', stn: 'ist gelähmt!' }[M2.fx]}`, 650); }
  } else {
    await lunge(aS, true);
    if (M2.fx === 'atkup') { aS.atk = Math.min(4, aS.atk + 1); mbBurst(foe, '#ff8a5a', 14); await mbSay(`${nm}s Angriff steigt!`, 600); }
    else if (M2.fx === 'defup' || M2.fx === 'defup2') { aS.def = Math.min(4, aS.def + (M2.fx === 'defup2' ? 2 : 1)); mbBurst(foe, '#9fd0ff', 14); await mbSay(`${nm}s Abwehr steigt${M2.fx === 'defup2' ? ' stark' : ''}!`, 600); }
    else if (M2.fx === 'atkdown') { dS.atk = Math.max(-4, dS.atk - 1); mbBurst(!foe, '#c8b0ff', 12); await mbSay(`${monName(dS.c)}s Angriff sinkt!`, 600); }
    else if (M2.fx === 'heal') { const h = Math.round(monStats(aS.c).hp * .45); aS.c.hp = Math.min(monStats(aS.c).hp, aS.c.hp + h); mbBurst(foe, '#fff6a0', 20); sfx.heal(); mbPlates(); await mbSay(`${nm} heilt sich!`, 600); }
    else if (M2.fx === 'slp') { if (dS.st) { await mbSay('Es hat keine Wirkung…', 550); } else { dS.st = 'slp'; dS.slp = 2 + (Math.random() * 2 | 0); mbBurst(!foe, '#c8f0a0', 16); mbPlates(); await mbSay(`${monName(dS.c)} schläft ein…`, 650); } }
  }
}
async function checkFaint() {
  if (!MB) return true;
  if (MB.F.c.hp <= 0) {
    MB.F.anim.drop = 1; tone(300, .4, 'square', .04, 0, .3); await mbSay(`${MB.o.kind === 'trainer' ? 'Gegnerisches' : 'Wildes'} ${monName(MB.F.c)} ist besiegt!`, 900);
    await awardXp(MB.F.c);
    if (MB.o.kind === 'trainer' && MB.foes.some(f => f.hp > 0)) {
      MB.fi = MB.foes.findIndex(f => f.hp > 0); MB.F = side(MB.foes[MB.fi]); MB.F.anim.x = 300; dexSee(MB.F.c.s); mbPlates();
      await mbSay(`${MB.o.name} schickt ${monName(MB.F.c)}!`, 800); MB.busy = false; mbMenu('main'); return true;
    }
    if (MB.o.kind === 'trainer') await mbSay(`Du hast ${MB.o.name} besiegt!`, 1000);
    me.mon.wins++; if (window.dqProgress) dqProgress('mwin'); return mbEnd('won');
  }
  if (MB.A.c.hp <= 0) {
    MB.A.anim.drop = 1; tone(220, .5, 'sawtooth', .04, 0, .4); await mbSay(`${monName(MB.A.c)} ist erschöpft!`, 900);
    if (me.mon.team.some(c => c.hp > 0)) { await mbSay('Wen schickst du als Nächstes?', 300); MB.busy = false; mbMenu('force'); return true; }
    const lost = Math.min(300, Math.floor(me.gold * .05)); me.gold -= lost;
    await mbSay(`Alle deine Kreaturen sind erschöpft…${lost ? ` Du verlierst ${lost} Gold.` : ''}`, 1500);
    return mbEnd('lost');
  }
  return false;
}
async function awardXp(foe) {
  const base = SP[foe.s].b.reduce((a, v) => a + v, 0) / 4 * foe.lv / 5 * (MB.o.kind === 'trainer' ? 1.5 : 1) * (SP[foe.s].leg ? 2 : 1);
  const logs = [], log = t => logs.push(t);
  for (const c of me.mon.team) { if (c.hp <= 0 && !MB.part.has(c.u)) continue; const share = MB.part.has(c.u) ? 1 : .4; const before = c.lv; monGainXp(c, base * share, log); if (c === MB.A.c && c.lv > before) { sfx.level(); mbBurst(false, '#ffe27a', 24); } }
  if (MB.A.c.hp > 0) await mbSay(`${monName(MB.A.c)} bekommt ${Math.round(base)} Erfahrung.`, 650);
  mbPlates(); for (const t of logs) await mbSay(t, 800);
}
async function throwCrystal(k) {
  if (!me.mon.cr[k]) return false;
  me.mon.cr[k]--; const p = catchChance(k), F = MB.F;
  await mbSay(`Du wirfst einen ${k === 'm' ? 'Meisterkristall' : k === 'g' ? 'Großen Bannkristall' : 'Bannkristall'}!`, 200);
  MB.crystal = { k, t0: performance.now(), phase: 'fly', wig: 0 }; tone(600, .3, 'triangle', .03, 0, 1.8);
  await mbSleep(600); F.anim.flash = performance.now() + 400; F.anim.shrink = performance.now(); tone(900, .25, 'sine', .04, 0, .4); await mbSleep(500);
  F.anim.hidden = true; MB.crystal.phase = 'sit';
  const each = Math.pow(p, 1 / 3); let ok = true;
  for (let i = 0; i < 3; i++) { await mbSleep(350); MB.crystal.wig = performance.now(); tone(380 + i * 80, .12, 'square', .03); await mbSleep(450); if (Math.random() > each) { ok = false; break; } }
  if (!ok) { MB.crystal.phase = 'burst'; mbBurst(true, '#ffffff', 24); tone(200, .2, 'square', .04, 0, .5); F.anim.hidden = false; F.anim.shrink = 0; await mbSleep(300); MB.crystal = null; await mbSay(pick([`Oh nein! ${monName(F.c)} hat sich befreit!`, 'Fast! Es war so knapp!', `Mist, ${monName(F.c)} ist wieder draußen!`]), 900); return false; }
  MB.crystal.phase = 'done'; mbBurst(true, '#ffe27a', 30); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .25, 'triangle', .05, i * .1));
  const c = F.c; c.u = me.mon.nid++; F.st = null;
  const nw = dexCatch(c.s), where = addMon(c); me.mon.caughtN++; if (c.sh) me.mon.shinyN++;
  await mbSay(`Gefangen! ${monName(c)} gehört jetzt zu dir!`, 1100);
  if (window.dqProgress) dqProgress('mcatch'); const fdm = featuredCaught(c); if (fdm) await mbSay(fdm, 1100);
  if (nw) await mbSay(`${monName(c)} wurde ins Kreaturenbuch eingetragen. (${caughtCount()}/${SPECIES.length})`, 1000);
  if (where === 'box') await mbSay('Dein Team ist voll, es wartet in deiner Box.', 900);
  gainXp(8 + c.lv * 4); await awardXp(c);
  me.mon.wins++; mbEnd('caught'); return true;
}
async function mbEnd(res) {
  if (!MB || MB.ended) return true; MB.ended = true; MB.busy = true; mbMenu(null);
  if (res === 'won' && MB.o.kind === 'wild') { const g = Math.round(MB.F.c.lv * 1.5 + 4); me.gold += g; gainXp(Math.round(MB.F.c.lv * 2.5)); }
  if (evoQueue.length) { await mbSleep(300); while (evoQueue.length) { const c = evoQueue.shift(); if (SP[c.s].evo && c.lv >= SP[c.s].evo[1]) await mbEvolveIn(c); } }
  const o = MB.o; const ov = mbEl(); ov.classList.add('out'); await mbSleep(350);
  ov.hidden = true; ov.classList.remove('out', 'in'); MB = null; window.mbActive = false;
  try { o.onEnd && o.onEnd(res); } catch (e) { console.error(e); }
  dirty(); return true;
}
// ---------- Entwicklung ----------
async function mbEvolve(c) {
  if (MB) { evoQueue.push(c); return; }
  MB = { o: { kind: 'evo' }, evoOnly: true, F: side(c), A: side(c), busy: true, bg: 'evo', foes: [] };
  window.mbActive = true; const ov = mbEl(); ov.hidden = false; ov.classList.add('in', 'evo'); mbMenu(null);
  requestAnimationFrame(mbDraw);
  await mbEvolveIn(c);
  ov.classList.add('out'); await mbSleep(350); ov.hidden = true; ov.classList.remove('out', 'in', 'evo'); MB = null; window.mbActive = false; dirty();
}
async function mbEvolveIn(c) {
  const ov = mbEl(); ov.classList.add('evo'); const old = c.s, nw = SP[c.s].evo[0];
  MB.evo = { c, from: old, to: nw, t0: performance.now(), done: false };
  await mbSay(`Was? ${monName(c)} verändert sich!`, 900);
  for (let i = 0; i < 9; i++) tone(300 + i * 70, .25, 'sine', .03, i * .28);
  await mbSleep(2700);
  const oldName = monName(c); evolveNow(c); MB.evo.done = true; MB.evo.t1 = performance.now(); mbBurst(false, '#ffffff', 40, true);
  [523, 659, 784, 1046, 1319, 1568].forEach((f, i) => tone(f, .3, 'triangle', .05, i * .09));
  await mbSay(`Glückwunsch! ${oldName} hat sich zu ${SP[c.s].n} entwickelt!`, 2000);
  MB.evo = null; ov.classList.remove('evo');
}
// ---------- Animation & Zeichnen ----------
const mbParts = [], mbFloats = [];
function lunge(s, small) { s.anim.lunge = performance.now(); s.anim.lsmall = !!small; return mbSleep(220); }
function geo() { const cv = mbQ('.mb-cv'), r = cv.getBoundingClientRect(), W2 = r.width || 800, H2 = r.height || 360, bot = mbQ('.mb-bottom').offsetHeight || 110, Hs = H2 - bot; return { W2, H2, Hs, fx: W2 * .7, fy: Hs * .5, ax: W2 * .27, ay: Hs * .94, S: Math.max(3, Math.round(Hs / 58)) }; }
function projectile(fromFoe, col, el) {
  const G2 = geo(), [sx, sy, tx, ty] = fromFoe ? [G2.fx, G2.fy - 20, G2.ax, G2.ay - 30] : [G2.ax, G2.ay - 30, G2.fx, G2.fy - 20];
  const n = el === 'neutral' ? 6 : 16, now = performance.now();
  for (let i = 0; i < n; i++) mbParts.push({ x: sx, y: sy, tx: tx + rnd(-14, 14), ty: ty + rnd(-14, 14), t0: now + i * 18, dur: 300, col, size: rnd(3, 7), kind: 'fly', el });
  return mbSleep(300 + n * 18);
}
function mbBurst(onFoe, col, n = 16, big) { const G2 = geo(), [x, y] = onFoe ? [G2.fx, G2.fy - 24] : [G2.ax, G2.ay - 34], now = performance.now(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = rnd(60, big ? 320 : 180); mbParts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t0: now, dur: rnd(400, 800), col, size: rnd(2, 6), kind: 'burst' }); } }
function mbHit(onFoe, col, big) { const s = onFoe ? MB.F : MB.A; s.anim.flash = performance.now() + 300; s.anim.shake = performance.now(); mbBurst(onFoe, col, big ? 22 : 12); }
function mbFloat(onFoe, txt, col) { const G2 = geo(); mbFloats.push({ x: onFoe ? G2.fx : G2.ax, y: (onFoe ? G2.fy : G2.ay) - 70, txt, col, t0: performance.now() }); }
function drawBG(g, G2, now) {
  const bgk = MB.bg === 'evo' ? null : BG[MB.bg] || BG[0];
  if (!bgk) { const gr = g.createRadialGradient(G2.W2 / 2, G2.Hs * .5, 10, G2.W2 / 2, G2.Hs * .5, G2.W2 * .7); gr.addColorStop(0, '#3a2a5a'); gr.addColorStop(1, '#0a0614'); g.fillStyle = gr; g.fillRect(0, 0, G2.W2, G2.H2);
    g.save(); g.translate(G2.W2 / 2, G2.Hs * .5); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = `rgba(255,230,160,${.04 + .03 * Math.sin(now / 300 + i)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(G2.W2, -40); g.lineTo(G2.W2, 40); g.fill(); } g.restore(); return; }
  const hz = G2.Hs * .42, sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, bgk.sky[0]); sky.addColorStop(1, bgk.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, G2.W2, hz + 2);
  if (bgk.deco !== 'arena') { g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) { const x = ((i * 230 + now * .008 * (i + 1)) % (G2.W2 + 200)) - 100, y = 20 + i * 17; g.fillRect(x, y, 60, 8); g.fillRect(x + 12, y - 6, 34, 8); } }
  g.fillStyle = bgk.far; const P = 6;
  if (bgk.deco === 'hills' || bgk.deco === 'dunes') for (let x = 0; x < G2.W2; x += P) { const h = (Math.sin(x * .008) * .5 + Math.sin(x * .021 + 1) * .3 + 1) * (bgk.deco === 'dunes' ? 26 : 36); g.fillRect(x, hz - h, P, h + 2); }
  else if (bgk.deco === 'pines') for (let x = -10; x < G2.W2; x += 38) { const h = 50 + (x * 37 % 30); for (let j = 0; j < h; j += 6) { const w = (h - j) * .45; g.fillRect(x + 19 - w / 2, hz - j - 6, w, 6); } }
  else if (bgk.deco === 'pillars') for (let x = 20; x < G2.W2; x += 120) { const h = 40 + (x % 50); g.fillRect(x, hz - h, 22, h); g.fillRect(x - 6, hz - h - 6, 34, 8); }
  else if (bgk.deco === 'spikes') for (let x = 0; x < G2.W2; x += 30) { const h = 30 + (x * 13 % 40); g.beginPath(); g.moveTo(x, hz); g.lineTo(x + 15, hz - h); g.lineTo(x + 30, hz); g.fill(); }
  else if (bgk.deco === 'reeds') { for (let x = 0; x < G2.W2; x += P) { const h = (Math.sin(x * .01) + 1.4) * 18; g.fillRect(x, hz - h, P, h + 2); } }
  else if (bgk.deco === 'arena') { for (let x = 30; x < G2.W2; x += 140) { g.fillStyle = '#3a2a1e'; g.fillRect(x, 0, 26, hz); g.fillStyle = ['#8c2f2a', '#2f4f9a', '#2f7a3a', '#a8781a'][(x / 140 | 0) % 4]; g.fillRect(x + 34, 10, 30, 60); g.beginPath(); g.moveTo(x + 34, 70); g.lineTo(x + 49, 82); g.lineTo(x + 64, 70); g.fill(); } }
  const gr = g.createLinearGradient(0, hz, 0, G2.H2); gr.addColorStop(0, bgk.gr2); gr.addColorStop(1, bgk.gr); g.fillStyle = gr; g.fillRect(0, hz, G2.W2, G2.H2 - hz);
  g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = hz + 6; y < G2.H2; y += 10) for (let x = ((y / 10) % 2) * 12; x < G2.W2; x += 24) g.fillRect(x, y, 6, 3);
  if (bgk.deco === 'arena') { g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(G2.W2 / 2, (G2.fy + G2.ay) / 2, G2.W2 * .2, (G2.ay - G2.fy) * .3, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(G2.W2 * .5, hz); g.lineTo(G2.W2 * .5, G2.H2); g.stroke(); }
  if (MB.night) { g.fillStyle = 'rgba(10,14,40,.42)'; g.fillRect(0, 0, G2.W2, G2.H2); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { const x = (i * 97) % G2.W2, y = (i * 53) % hz; if (Math.sin(now / 400 + i) > 0) g.fillRect(x, y, 2, 2); } }
  // Plattformen
  for (const [x, y, w] of [[G2.fx, G2.fy, G2.W2 * .16], [G2.ax, G2.ay, G2.W2 * .19]]) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y + 4, w, w * .26, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(x, y, w, w * .24, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; g.stroke(); }
}
function drawMon(g, s, x, y, S, face, now, isFoe) {
  if (!s || s.anim.hidden) return;
  const a = s.anim, c = s.c;
  a.x *= .82; if (Math.abs(a.x) < .5) a.x = 0;
  let ox = a.x, oy = Math.sin(now / 380 + (isFoe ? 1 : 0)) * S * .5;
  if (a.lunge && now - a.lunge < 260) { const k = Math.sin((now - a.lunge) / 260 * Math.PI) * (a.lsmall ? 8 : 26); ox += isFoe ? -k : k; oy -= a.lsmall ? k : k * .3; }
  if (a.shake && now - a.shake < 300) ox += Math.sin((now - a.shake) / 25) * 6;
  let sid = c.s, sil = false, white = false;
  if (MB.evo && MB.evo.c === c) { const t = (now - MB.evo.t0) / 1000; if (!MB.evo.done) { const fr = 1.5 + t * 4; const ph = Math.sin(t * fr * Math.PI) > 0; sid = ph ? MB.evo.to : MB.evo.from; white = true; } }
  const sp = white ? MS.silhouette(sid) : MS.get(sid, c.sh);
  let sc = S; if (a.shrink) { const k = clamp(1 - (now - a.shrink) / 500, 0, 1); sc = S * k; }
  if (a.drop) { a.dropK = Math.min(1, (a.dropK || 0) + .05); }
  g.save(); g.translate(Math.round(x + ox), Math.round(y + oy + (a.dropK || 0) * 40)); g.globalAlpha = 1 - (a.dropK || 0);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 2, sp.c.width * sc * .34, 4 + sc, 0, 0, 7); g.fill();
  if (face < 0) g.scale(-1, 1);
  g.imageSmoothingEnabled = false;
  if (white) { g.filter = 'brightness(0) invert(1)'; }
  g.drawImage(sp.c, -sp.ax * sc, -sp.ay * sc, sp.c.width * sc, sp.c.height * sc);
  g.filter = 'none';
  if (now < a.flash) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * (a.flash - now) / 300; g.drawImage(sp.c, -sp.ax * sc, -sp.ay * sc, sp.c.width * sc, sp.c.height * sc); }
  g.restore();
  if (c.sh && !a.hidden) for (let i = 0; i < 3; i++) { const an = now / 500 + i * 2.1, r = sp.c.width * .5 * sc; g.fillStyle = `rgba(255,240,140,${.5 + .5 * Math.sin(now / 150 + i)})`; const px = x + ox + Math.cos(an) * r, py = y - sp.ay * sc * .5 + Math.sin(an) * r * .4; g.fillRect(px - 2, py - 5, 4, 10); g.fillRect(px - 5, py - 2, 10, 4); }
}
function drawCrystal(g, G2, now) {
  const C = MB.crystal; if (!C) return;
  const t = clamp((now - C.t0) / 600, 0, 1), sx = G2.ax + 20, sy = G2.ay - 60, tx = G2.fx, ty = G2.fy - 12;
  let x = tx, y = ty, rot = 0;
  if (C.phase === 'fly') { x = sx + (tx - sx) * t; y = sy + (ty - sy) * t - Math.sin(t * Math.PI) * 90; rot = t * 12; }
  if (C.phase === 'sit' && now - C.wig < 450) rot = Math.sin((now - C.wig) / 450 * Math.PI * 3) * .5;
  if (C.phase === 'burst') return;
  const col = C.k === 'm' ? ['#d8a0ff', '#7a3ad8'] : C.k === 'g' ? ['#ffd87a', '#c88a1a'] : ['#9fe8ff', '#2a8ac8'];
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = col[1]; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 0); g.lineTo(0, 14); g.lineTo(-10, 0); g.closePath(); g.fill();
  g.fillStyle = col[0]; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 0); g.lineTo(0, 2); g.lineTo(-10, 0); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(-3, -8, 3, 5);
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 0); g.lineTo(0, 14); g.lineTo(-10, 0); g.closePath(); g.stroke();
  if (C.phase === 'done') { g.fillStyle = `rgba(255,240,150,${.5 + .5 * Math.sin(now / 80)})`; g.fillRect(-1, -24, 2, 8); g.fillRect(-1, 16, 2, 8); g.fillRect(-24, -1, 8, 2); g.fillRect(16, -1, 8, 2); }
  g.restore();
}
function mbDraw() {
  if (!MB) return;
  const cv = mbQ('.mb-cv'), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'), now = performance.now(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.scale(dpr, dpr); const G2 = geo();
  drawBG(g, G2, now);
  if (MB.evoOnly || MB.evo) { drawMon(g, MB.evo ? Object.assign(MB.A, { c: MB.evo.c }) : MB.A, G2.W2 / 2, G2.Hs * .78, G2.S + 2, 1, now, false); }
  else { drawMon(g, MB.F, G2.fx, G2.fy, G2.S - 1, -1, now, true); drawMon(g, MB.A, G2.ax, G2.ay, G2.S, 1, now, false); }
  drawCrystal(g, G2, now);
  for (let i = mbParts.length - 1; i >= 0; i--) {
    const p = mbParts[i], t = (now - p.t0) / p.dur; if (t < 0) continue; if (t >= 1) { mbParts.splice(i, 1); continue; }
    let x, y; if (p.kind === 'fly') { x = p.x + (p.tx - p.x) * t; y = p.y + (p.ty - p.y) * t - Math.sin(t * Math.PI) * 20; } else { const s = t * p.dur / 1000; x = p.x + p.vx * s; y = p.y + p.vy * s + 200 * s * s; }
    g.globalAlpha = 1 - t * .7; g.fillStyle = p.col; const sz = p.size * (p.kind === 'fly' ? 1 : 1 - t * .5); g.fillRect(x - sz / 2, y - sz / 2, sz, sz); g.globalAlpha = 1;
  }
  g.font = '700 22px "Pixelify Sans", monospace'; g.textAlign = 'center';
  for (let i = mbFloats.length - 1; i >= 0; i--) { const f = mbFloats[i], t = (now - f.t0) / 900; if (t >= 1) { mbFloats.splice(i, 1); continue; } g.globalAlpha = 1 - t; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 4; g.strokeText(f.txt, f.x, f.y - t * 30); g.fillStyle = f.col; g.fillText(f.txt, f.x, f.y - t * 30); g.globalAlpha = 1; }
  requestAnimationFrame(mbDraw);
}
// Zurück-Taste im Kampf abfangen
const _appBackMon = window.__appBack;
window.__appBack = function () { if (window.mbActive) { if (MB && !MB.busy) { const m = mbQ('.mb-menu'); if (m && !m.classList.contains('main') && !m.classList.contains('force')) mbMenu('main'); } return true; } return _appBackMon ? _appBackMon() : false; };
