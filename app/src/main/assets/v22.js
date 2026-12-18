'use strict';
// ================= 1.0.22: Ansicht-Schalter, Truhen, Besser-Pfeil, Auftragsmarker, Beute-Begleiter, Tagesserie, neue Gerichte =================
function x22() { const sb = me.v20.sb; if (!sb.x22 || typeof sb.x22 !== 'object') sb.x22 = { dsN: 0, dsDay: '', dsGot: '', petTip: 0 }; return sb.x22; }

// ---------- Ansicht: Third Person oder von oben ----------
{
  const _rs = renderSheet;
  renderSheet = function () {
    const r = _rs.apply(this, arguments);
    try {
      if (sheet !== 'opts') return r;
      const body = $('sheet'); if (!body || body.querySelector('.tp-btn')) return r;
      const gfx = [...body.querySelectorAll('button')].find(b => /^Grafik:/.test(b.textContent)); if (!gfx) return r;
      const b = el('button', 'btn tp-btn', `Ansicht: ${TP.on ? 'Third Person' : 'Von oben'}`);
      b.title = 'Third Person: 3D mit drehbarer Kamera (rechts wischen). Von oben: die alte Ansicht.';
      b.addEventListener('click', () => { TP.set(!TP.on); renderSheet(); });
      gfx.before(b);
    } catch (e) {}
    return r;
  };
  setTimeout(() => { try { if (!local.get('news24') && lvlInfo(me.xp).l >= 2) addSys('Neu in 1.0.24: Figuren, Bäume und Felsen sind jetzt echte 3D-Körper, das Land hat Hügel und es gibt Himmel und Schatten. Wische rechts zum Drehen, hoch und runter zum Neigen der Kamera. Umschalten unter Menü → Optionen → Ansicht.'); local.set('news24', 1); } catch (e) {} }, 6000);
}

// ---------- Pfeil nach oben an Teilen, die besser sind als das Angelegte ----------
function isUpgrade22(it) {
  if (!it || typeof it !== 'object' || !it.s || !SLOT_NAMES[it.s]) return false;
  for (const k of EQ_SLOTS) if (me.eq[k] === it) return false;
  const cur = me.eq[targetSlot(it)];
  return !cur || itemScore(it) > itemScore(cur) * 1.005 + .5;
}
{
  const _sb = slotBtn;
  slotBtn = function (it, selected, label) {
    const b = _sb.apply(this, arguments);
    try { if (isUpgrade22(it)) { b.classList.add('isup22'); b.append(el('i', 'up22', '▲')); b.setAttribute('aria-label', (b.getAttribute('aria-label') || '') + ', besser als angelegt'); } } catch (e) {}
    return b;
  };
}

// ---------- Truhen: eine gemeinsame, ruhige Ansicht ----------
let chestMode = (() => { try { return localStorage.getItem('glimmer2-chestmode') === 'look' ? 'look' : 'move'; } catch (e) { return 'move'; } })(), chestSel = null;
const SLOT_ORD = ['w', 's', 'h', 'a', 'g', 'l', 'f', 'c', 'n', 'r'];
function sortItems22(list) { list.sort((a, b) => SLOT_ORD.indexOf(a.s) - SLOT_ORD.indexOf(b.s) || b.r - a.r || b.t - a.t || itemScore(b) - itemScore(a)); }
function chestUI(body, o) {
  const S = o.store, max = o.max, name = o.name || 'Truhe';
  const wrap = el('div', 'chest22'); body.append(wrap);
  const scroller = () => wrap.closest('.panel-body') || body;
  const move = (from, i, to, toMax) => { if (to.length >= toMax) { toast('Dort ist kein Platz mehr.'); return false; } to.push(from.splice(i, 1)[0]); (sfx.tap || sfx.coin)(); dirty(); return true; };
  function paint() {
    const sc = scroller(), top = sc.scrollTop;
    wrap.innerHTML = '';
    const bar = el('div', 'row chestbar');
    const mk = (txt, fn, cls) => { const b = el('button', 'btn small' + (cls ? ' ' + cls : ''), txt); b.addEventListener('click', () => { fn(); paint(); }); bar.append(b); return b; };
    mk('Alles einlagern', () => { let n = 0; while (me.inv.length && S.length < max) { S.push(me.inv.shift()); n++; } chestSel = null; if (n) { sfx.coin(); dirty(); } else toast(me.inv.length ? `${name} ist voll.` : 'Deine Tasche ist leer.'); }, 'gold');
    mk('Nur Schlechteres einlagern', () => { let n = 0; for (let i = me.inv.length - 1; i >= 0 && S.length < max; i--) if (!isUpgrade22(me.inv[i])) { S.push(me.inv.splice(i, 1)[0]); n++; } chestSel = null; if (n) { sfx.coin(); dirty(); } else toast('Nichts zum Einlagern gefunden.'); });
    mk('Alles herausnehmen', () => { let n = 0; while (S.length && me.inv.length < INV_MAX) { me.inv.push(S.shift()); n++; } chestSel = null; if (n) { sfx.coin(); dirty(); } else toast(S.length ? 'Deine Tasche ist voll.' : `${name} ist leer.`); });
    mk('Sortieren', () => { sortItems22(S); sortItems22(me.inv); chestSel = null; sel = null; dirty(); });
    mk(chestMode === 'move' ? 'Antippen: verschieben' : 'Antippen: ansehen', () => { chestMode = chestMode === 'move' ? 'look' : 'move'; chestSel = null; try { localStorage.setItem('glimmer2-chestmode', chestMode); } catch (e) {} });
    wrap.append(bar);
    if (chestMode === 'look') {
      const det = el('div', 'chestdet');
      const it = chestSel ? (chestSel.w === 'c' ? S[chestSel.i] : me.inv[chestSel.i]) : null;
      if (!it) det.append(el('span', 'muted', 'Tippe ein Teil an, um seine Werte zu sehen.'));
      else {
        const cur = me.eq[targetSlot(it)], curSt = cur ? itemStats(cur) : {};
        det.append(el('b', 'rt' + it.r, itemName(it)), el('small', 'muted', ` ${RARITY[it.r]} · ${SLOT_NAMES[it.s]} · Stufe ${it.t + 1}`));
        const st = el('div', 'cdstats');
        for (const [n2, v, key, suf] of statLines(it)) { const sp = el('span', null, `${n2} ${v}${suf || ''}`); const diff = v - (curSt[key] || 0); if (diff) sp.append(el('i', diff > 0 ? 'up' : 'down', ` (${diff > 0 ? '+' : ''}${diff})`)); st.append(sp); }
        det.append(st);
        const b = el('button', 'btn small gold', chestSel.w === 'c' ? 'In die Tasche' : `In die ${name}`);
        b.addEventListener('click', () => { if (chestSel.w === 'c') move(S, chestSel.i, me.inv, INV_MAX); else move(me.inv, chestSel.i, S, max); chestSel = null; sel = null; paint(); });
        det.append(b);
      }
      wrap.append(det);
    }
    const cols = el('div', 'chestcols');
    const grid = (title, list, cap, w, to, toMax) => {
      const c = el('div', 'chestcol'); c.append(el('h3', null, `${title} ${list.length} / ${cap}`));
      const g = el('div', 'chestgrid');
      for (let i = 0; i < cap; i++) {
        const it = list[i], b = slotBtn(it, !!(chestSel && chestSel.w === w && chestSel.i === i));
        if (!it) b.disabled = true; else { b.title = itemName(it); b.addEventListener('click', () => { if (chestMode === 'move') { move(list, i, to, toMax); sel = null; } else chestSel = { w, i }; paint(); }); }
        g.append(b);
      }
      c.append(g); cols.append(c);
    };
    grid(name, S, max, 'c', me.inv, INV_MAX); grid('Tasche', me.inv, INV_MAX, 'b', S, max);
    wrap.append(cols);
    sc.scrollTop = top;
  }
  paint();
}
window.chestUI = chestUI;
const STASH_MAX22 = 80;
renderStash = function () { const body = modalFrame('Lagerkiste'); chestUI(body, { store: me.v19.stash, max: STASH_MAX22, name: 'Kiste' }); };
// Haus-Fenster (Einrichten): Scrollstand halten, Truhe-Reiter mit der neuen Ansicht
{
  const _rh = renderHome;
  renderHome = function () {
    const pb = document.querySelector('#modal .panel-body'), top = pb ? pb.scrollTop : 0;
    const r = _rh.apply(this, arguments);
    const nb = document.querySelector('#modal .panel-body'); if (nb && top) nb.scrollTop = top;
    return r;
  };
}

// ---------- Auftragsmarker auf der kleinen und großen Karte ----------
function questSpot22() {
  if (scene !== 'world' || !me.quest) return null;
  let q; try { q = questDef(me.quest.i); } catch (e) { return null; }
  if (!q || typeof q.t !== 'number') return null;
  let best = null, bd = 1e9;
  for (const m of viewMonsters()) { if (m.t !== q.t || m.dead) continue; const d = Math.hypot(m.x - me.x, m.y - me.y); if (d < bd) { bd = d; best = m; } }
  if (!best) for (const s of spawns) { if (s.t !== q.t) continue; const d = Math.hypot(s.x - me.x, s.y - me.y); if (d < bd) { bd = d; best = s; } }
  return best;
}
{
  let qs = null, qsAt = 0;
  const _pm = paintMap;
  paintMap = function (g, big) {
    const r = _pm.apply(this, arguments);
    try {
      if (scene !== 'world') return r;
      const now = Date.now(); if (now - qsAt > 1500) { qsAt = now; qs = questSpot22(); }
      if (!qs) return r;
      const blink = Math.floor(now / 350) % 2 === 0;
      let ox = 0, oy = 0, mw = W, mh = H;
      if (!big && typeof MINI_W !== 'undefined') { ox = clamp(Math.round(me.x - MINI_W / 2), 0, W - MINI_W); oy = clamp(Math.round(me.y - MINI_H / 2), 0, H - MINI_H); mw = MINI_W; mh = MINI_H; }
      let x = Math.round(qs.x) - ox, y = Math.round(qs.y) - oy;
      const out = x < 3 || y < 3 || x > mw - 4 || y > mh - 4;
      x = clamp(x, 3, mw - 4); y = clamp(y, 3, mh - 4);
      const u = big ? 2 : 1;
      g.fillStyle = '#2a1408'; g.fillRect(x - 2 * u - 1, y - 2 * u - 1, 4 * u + 3, 4 * u + 3);
      g.fillStyle = blink || out ? '#ff8a2a' : '#ffd23a'; g.fillRect(x - 2 * u, y - 2 * u, 4 * u + 1, 4 * u + 1);
      g.fillStyle = '#2a1408'; g.fillRect(x, y - u - (u > 1 ? 1 : 0), 1 * u > 1 ? 2 : 1, 2 * u); g.fillRect(x, y + u + (u > 1 ? 1 : 0), u > 1 ? 2 : 1, u > 1 ? 2 : 1);
    } catch (e) {}
    return r;
  };
}

// ---------- Begleiter sammelt Beute ein ----------
function hasHelper22() { try { return !!(me.pet || (window.monFollow && window.monFollow()) || (me.v20.merc && me.v20.merc.on)); } catch (e) { return false; } }
{
  const _pd = pickDrops;
  pickDrops = function (now, dt) {
    if (drops.length && hasHelper22()) {
      let pulled = false;
      for (const d of drops) {
        const dist = Math.hypot(d.x - me.x, d.y - me.y);
        if (dist < 8 && dist > .5 && now - d.born > 700) { const k = Math.min(1, dt * (dist > 3.2 || !me.pet ? 6.5 : 1.5)); d.x += (me.x - d.x) * k; d.y += (me.y - d.y) * k; pulled = pulled || dist > 3.2; }
      }
      if (pulled) { const x = x22(); if (!x.petTip) { x.petTip = 1; addSys('Dein Begleiter sammelt Beute im weiten Umkreis für dich ein.'); } }
    }
    return _pd.apply(this, arguments);
  };
}

// ---------- Tagesaufträge: vierter Auftrag und Serie mit wachsender Belohnung ----------
{
  const _dm = dqMake;
  dqMake = function () {
    const d = _dm.apply(this, arguments);
    try {
      const pool = [{ k: 'gather', n: 6, c: 0, text: 'Sammle 6-mal an Sammelstellen' }, { k: 'cook', n: 1, c: 0, text: 'Koche ein Gericht' }];
      if (me.rod) pool.push({ k: 'fish', n: 3, c: 0, text: 'Fange 3 Fische' });
      if (me.hof && Object.keys(me.hof).length) pool.push({ k: 'harvest', n: 3, c: 0, text: 'Ernte 3-mal auf dem Glimmerhof' });
      d.list.push(pick(pool));
    } catch (e) {}
    return d;
  };
  const dayBefore = () => { const d = new Date(Date.now() - 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  window.dsInfo22 = () => { const x = x22(), t = today(); const alive = x.dsDay === t || x.dsDay === dayBefore(); return { n: alive ? x.dsN : 0, today: x.dsDay === t }; };
  const dsReward = n => ({ gold: (120 + ST.lvl * 18) * Math.min(n, 7), pots: Math.min(1 + n, 6), mats: n % 3 === 0 ? 6 : 0, item: n % 7 === 0 });
  const _dp = window.dqProgress;
  window.dqProgress = function (k, t) {
    const r = _dp.apply(this, arguments);
    try {
      if (me.dq && me.dq.list.every(q => q.done)) {
        const x = x22(), td = today();
        if (x.dsDay !== td) {
          x.dsN = x.dsDay === dayBefore() ? x.dsN + 1 : 1; x.dsDay = td;
          const w = dsReward(x.dsN); me.gold += w.gold; me.potions = Math.min(99, me.potions + w.pots);
          let extra = '';
          if (w.mats) { const mat = pick(Object.keys(MATS).slice(0, 6)); addMat(mat, w.mats); extra += `, ${w.mats}× ${MATS[mat][0]}`; }
          if (w.item && me.inv.length < INV_MAX) { const it = rollItem(clamp(Math.floor(ST.lvl / 8) + 1, 0, 6), 3); it.r = Math.max(it.r, 2); me.inv.push(it); extra += `, ${itemName(it)}`; }
          addSys(`Tagesserie: Tag ${x.dsN}! +${w.gold} Gold, +${w.pots} Heiltränke${extra}. Morgen gibt es mehr.`); sfx.ach(); dirty();
        }
      }
    } catch (e) {}
    return r;
  };
  const _rd = renderDaily;
  renderDaily = function (body) {
    const r = _rd.apply(this, arguments);
    try {
      const c = body.lastElementChild, s = window.dsInfo22(), nx = dsReward(s.today ? s.n + 1 : Math.max(1, s.n + 1));
      const p = c.querySelector('p.muted'); if (p) p.textContent = 'Jeden Tag neu. Alle geschafft: 3 Heiltränke extra und ein Tag mehr in der Serie.';
      const d = el('div', 'ds22'); d.append(el('b', null, `Serie: ${s.n} ${s.n === 1 ? 'Tag' : 'Tage'}`), el('span', 'muted', s.today ? ` · heute erledigt. Morgen: ${nx.gold} Gold, ${nx.pots} Tränke${nx.mats ? ', Materialien' : ''}${nx.item ? ', ein episches Teil' : ''}` : ` · heute alle schaffen bringt ${nx.gold} Gold, ${nx.pots} Tränke${nx.mats ? ', Materialien' : ''}${nx.item ? ', ein episches Teil' : ''}`));
      const dots = el('div', 'ds22dots'); for (let i = 1; i <= 7; i++) dots.append(el('i', i <= ((s.n - 1) % 7) + 1 && s.n > 0 ? 'on' : null, i === 7 ? '★' : String(i))); d.append(dots);
      c.append(d);
    } catch (e) {}
    return r;
  };
}

// ---------- Neue Gerichte aus den Fischen der neuen Länder ----------
Object.assign(FOODS, {
  honigk: { name: 'Ahornbarsch in Honigkruste', need: { ahorn: 1 }, desc: '+30 % Gold, +10 % Erfahrung', gold: .3, xp: .1 },
  raal:   { name: 'Geräucherter Nebelaal', need: { aal: 1 }, desc: '+25 % Mana, +8 % kritische Treffer', mp: .25, crit: .08 },
  glutf:  { name: 'Scharfer Glutfisch', need: { glut: 1 }, desc: '+18 % Angriff, +12 % Leben', atk: .18, hp: .12 },
  oasek:  { name: 'Oasenkarpfen vom Rost', need: { oase: 1 }, desc: '+18 % Leben, regeneriert 1 % Leben pro Sekunde', hp: .18, regen: .01 },
  krake:  { name: 'Krakensalat', need: { krake: 1 }, desc: '+15 % Angriff, +15 % kritische Treffer, +20 % Erfahrung', atk: .15, crit: .15, xp: .2 },
});

// ---------- Das Spielfeld darf nie seitlich wegrutschen (passierte beim Öffnen hinterer Menü-Reiter) ----------
{
  const g = $('game'), fix = () => { if (g.scrollLeft || g.scrollTop) { g.scrollLeft = 0; g.scrollTop = 0; } };
  g.addEventListener('scroll', fix, { passive: true });
  const _rs = renderSheet; renderSheet = function () { const r = _rs.apply(this, arguments); fix(); return r; };
}
