'use strict';
// ================= Städte, Greifenflug, Gilden, Auktionshaus, Weltboss (App) =================

function modalFrame(title) {
  const box = $('modal'); box.hidden = false; box.innerHTML = '';
  const p = el('div', 'panel'), head = el('div', 'panel-head'), body = el('div', 'panel-body');
  const t = el('h3', null, title); t.style.flex = '1'; t.style.margin = '0 6px';
  const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', closeModal);
  head.append(t, x); p.append(head, body); box.append(p);
  return body;
}
const _renderModal = renderModal;
renderModal = function () {
  if (!modal) { $('modal').hidden = true; return; }
  if (modal === 'travel') return renderTravel();
  if (modal === 'guild') return renderGuild();
  if (modal === 'auction') return renderAuction();
  return _renderModal();
};
const _closeModal = closeModal;
closeModal = function () { modalNpc = null; _closeModal(); };

// ---------- Städte entdecken ----------
function townIndexAt(x, y) { const c = inCamp(x, y); return c >= 0 && CAMPS[c].town ? TOWNS.indexOf(CAMPS[c].town) : -1; }
function checkTowns() {
  if (scene !== 'world' || me.dead) return;
  const k = townIndexAt(me.x, me.y); if (k < 0 || (me.towns & (1 << k))) return;
  me.towns |= 1 << k; me.gold += 100;
  effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '255,220,120' });
  toast(`Neue Stadt entdeckt: ${TOWNS[k].name}! +100 Gold`); addSys(`Du hast ${TOWNS[k].name} entdeckt. Der Greifenmeister fliegt dich ab jetzt hierher.`);
  sfx.ach(); gainXp(150); dirty();
}

// ---------- Greifenflug ----------
function travelSpots() {
  const out = [{ name: 'Dorf Glimmerholm', sub: 'Die Hauptstadt', x: CX + .5, y: CY + 3.5, known: true }];
  TOWNS.forEach((t, k) => out.push({ name: t.name, sub: t.sub, x: t.x + .5, y: t.y + 2.5, known: !!(me.towns & (1 << k)) }));
  return out;
}
function renderTravel() {
  const body = modalFrame(modalNpc ? modalNpc.name : 'Greifenflug');
  body.append(el('p', 'muted', `„Steig auf, mein Greif kennt jeden Weg.“ Du hast ${me.gold} Gold.`));
  const grid = el('div', 'shop-grid');
  for (const d of travelSpots()) {
    const dist = Math.hypot(d.x - me.x, d.y - me.y), here = dist < 9, cost = Math.round(10 + dist * .8);
    const b = el('button', 'shop-item'); b.append(el('b', null, d.name), el('small', 'muted', d.known ? d.sub : 'Noch nicht entdeckt. Reise erst einmal zu Fuß hin.'), el('span', null, here ? 'Du bist hier' : d.known ? cost + ' Gold' : '???'));
    b.disabled = here || !d.known || me.gold < cost;
    b.addEventListener('click', () => {
      if (b.disabled) return; me.gold -= cost; closeModal(); dismount();
      effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '200,230,255' });
      const fl = el('div', 'flight'); fl.textContent = `Flug nach ${d.name} …`; $('game').append(fl);
      sfx.portal(); path = []; target = null;
      setTimeout(() => { me.x = d.x; me.y = d.y; pet.x = me.x - 1; pet.y = me.y; effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '200,230,255' }); sendPresence(); }, 700);
      setTimeout(() => fl.remove(), 1500); dirty();
    });
    grid.append(b);
  }
  body.append(grid);
}

// ---------- Gilden ----------
const GUILDS = [
  { name: 'Glut', desc: 'Feurige Draufgänger. Wer zuerst zuschlägt, gewinnt.' },
  { name: 'Eiche', desc: 'Geduldige Beschützer, die niemanden zurücklassen.' },
  { name: 'Mond', desc: 'Nachtjäger und Geisterbanner aus den Westruinen.' },
  { name: 'Rabe', desc: 'Schatzsucher, Händler und Kartenzeichner.' },
];
function guildMembers(g) { return botState.filter(b => b.guild === g); }
function renderGuild() {
  const body = modalFrame(modalNpc ? modalNpc.name : 'Gilde');
  if (!me.guild) {
    body.append(el('p', 'muted', '„Tritt einer Gilde bei. Mitglieder bekommen 10 % mehr Erfahrung und haben immer jemanden, der hilft.“'));
    const grid = el('div', 'shop-grid');
    for (const g of GUILDS) {
      const n = guildMembers(g.name).length, b = el('button', 'shop-item');
      b.append(el('b', null, `[${g.name}]`), el('small', 'muted', g.desc), el('span', null, `${n + rint(4, 9)} Mitglieder`));
      b.addEventListener('click', () => {
        me.guild = g.name; closeModal(); sfx.ach(); toast(`Willkommen in der Gilde ${g.name}!`); dirty();
        const mem = guildMembers(g.name);
        for (let i = 0; i < Math.min(3, mem.length); i++) setTimeout(() => botSay(mem[i], pick(['Willkommen in der Gilde!', `hey ${me.nick}, willkommen!`, 'Neues Mitglied, yay', 'Willkommen! Frag ruhig, wenn du Hilfe brauchst'])), 1500 + i * 1800);
      });
      grid.append(b);
    }
    body.append(grid); return;
  }
  const g = GUILDS.find(x => x.name === me.guild) || { name: me.guild, desc: '' };
  body.append(el('h3', null, `Gilde [${g.name}]`), el('p', 'muted', g.desc + ' Gildenbonus: +10 % Erfahrung.'));
  const ol = el('ol', 'board');
  const rows = [{ nick: me.nick, lvl: ST.lvl, on: true, me: true }, ...guildMembers(g.name).map(b => ({ nick: b.nick, lvl: b.lvl, on: !b.dead || true, where: b.mode }))].sort((a, b) => b.lvl - a.lvl);
  rows.forEach((r, i) => { const li = el('li'); if (r.me) li.className = 'mine'; li.append(el('span', 'rank', String(i + 1)), el('span', 'name', r.nick), el('span', 'muted', r.me ? 'Du' : r.where === 'hunt' ? 'auf der Jagd' : r.where === 'raid' ? 'beim Weltboss' : r.where === 'town' ? 'in der Stadt' : 'unterwegs'), el('span', 'lv', 'St. ' + r.lvl)); ol.append(li); });
  body.append(ol);
  const leave = el('button', 'btn', 'Gilde verlassen');
  leave.addEventListener('click', () => { me.guild = null; renderModal(); dirty(); });
  body.append(leave);
}
const _gainXpG = gainXp;
gainXp = function (n) { return _gainXpG.call(this, me.guild ? Math.round(n * 1.1) : n); };
// Jede Gilde braucht ein paar Mitglieder
for (const g of GUILDS) { let n = guildMembers(g.name).length; for (const b of botState) { if (n >= 3) break; if (!b.guild) { b.guild = g.name; n++; } } }
let nextGuildChat = performance.now() + 30000;
function guildChatTick(now) {
  if (!me.guild || now < nextGuildChat) return; nextGuildChat = now + rnd(40000, 90000);
  const b = pick(guildMembers(me.guild)); if (!b) return;
  addLog(`[Gilde] ${b.nick}`, pick(['Wer kommt mit zum Sturmtitan?', `${me.nick}, brauchst du Hilfe?`, 'Hab grad was Episches gefunden!', 'Gildentreffen am Brunnen in Glimmerholm!', 'Gute Jagd euch allen', 'Wer verkauft Tränke?', 'Ich geh in die Gruft, jemand dabei?']));
}

// ---------- Auktionshaus ----------
const AH_WIN = 600000;
function ahOffers() {
  const w = Math.floor(Date.now() / AH_WIN); let st = local.get('ahOffers');
  if (!st || st.w !== w || !Array.isArray(st.list)) {
    const tier = clamp(Math.floor(ST.lvl / 4), 0, 6);
    st = { w, list: Array.from({ length: 8 }, (_, i) => { const it = rollItem(clamp(tier + rint(-1, 1), 0, 6), .12); if (it.r === 0) it.r = 1; return { id: w + '-' + i, it, p: Math.round(itemValue(it) * rnd(1.6, 3.2) / 5) * 5, seller: pick(BOT_NAMES), sold: false }; }) };
    local.set('ahOffers', st);
  }
  return st;
}
function renderAuction() {
  const body = modalFrame(modalNpc ? modalNpc.name : 'Auktionshaus');
  const st = ahOffers(), left = Math.ceil((AH_WIN - Date.now() % AH_WIN) / 60000);
  body.append(el('p', 'muted', `Angebote anderer Abenteurer. Neue Ware in ${left} Min. Du hast ${me.gold} Gold.`));
  const grid = el('div', 'shop-grid');
  for (const o of st.list) {
    const b = el('button', 'shop-item'), im = el('img'); im.src = icon(o.it.s, o.it.t); im.alt = ''; im.style.width = '32px'; im.style.imageRendering = 'pixelated';
    const stats = statLines(o.it).map(l => `${l[0]} ${l[1]}`).join(' · ');
    b.append(im, el('b', 'rt' + o.it.r, itemName(o.it)), el('small', 'muted', `${RARITY[o.it.r]} · ${stats} · von ${o.seller}`), el('span', null, o.sold ? 'Verkauft' : o.p + ' Gold'));
    b.disabled = o.sold || me.gold < o.p || me.inv.length >= INV_MAX;
    b.addEventListener('click', () => { if (b.disabled) return; me.gold -= o.p; o.sold = true; me.inv.push(o.it); newLoot = true; local.set('ahOffers', st); sfx.coin(); toast(`Gekauft: ${itemName(o.it)}`); renderModal(); dirty(); });
    grid.append(b);
  }
  body.append(grid, el('h3', null, 'Deine Auktionen'));
  if (!me.ah.length) body.append(el('p', 'muted', 'Du hast gerade nichts im Angebot.'));
  for (const a of me.ah) { const row = el('div', 'sell-row'), im = el('img'); im.src = icon(a.it.s, a.it.t); im.alt = ''; row.append(im, el('span', 'rt' + a.it.r, `${itemName(a.it)} · ${a.p} Gold`), el('span', 'muted', 'läuft')); body.append(row); }
  body.append(el('h3', null, 'Etwas einstellen'));
  if (!me.inv.length) body.append(el('p', 'muted', 'Deine Tasche ist leer.'));
  else if (me.ah.length >= 6) body.append(el('p', 'muted', 'Du kannst höchstens 6 Sachen gleichzeitig anbieten.'));
  else me.inv.forEach((it, i) => {
    const row = el('div', 'sell-row'), im = el('img'); im.src = icon(it.s, it.t); im.alt = '';
    const v = itemValue(it), btns = el('div', 'row');
    for (const [lab, mul, minS, maxS, chance] of [['Schnell', 1.3, 30, 90, 1], ['Fair', 2, 120, 300, .9], ['Teuer', 3.5, 240, 600, .45]]) {
      const p = Math.round(v * mul), b = el('button', 'btn small', `${lab} ${p}`);
      b.addEventListener('click', () => { me.inv.splice(i, 1); sel = null; me.ah.push({ it, p, at: Date.now() + rint(minS, maxS) * 1000, ok: Math.random() < chance }); sfx.coin(); toast('Eingestellt!'); renderModal(); dirty(); });
      btns.append(b);
    }
    row.append(im, el('span', 'rt' + it.r, `${itemName(it)} · Händlerwert ${v}`), btns); body.append(row);
  });
}
function ahTick() {
  const now = Date.now(); let changed = false;
  me.ah = me.ah.filter(a => {
    if (now < a.at) return true;
    changed = true;
    if (a.ok) { me.gold += a.p; toast(`Auktion verkauft: ${itemName(a.it)} für ${a.p} Gold an ${pick(BOT_NAMES)}`); sfx.coin(); return false; }
    if (me.inv.length < INV_MAX) { me.inv.push(a.it); addSys(`Niemand wollte ${itemName(a.it)} kaufen. Es liegt wieder in deiner Tasche.`); return false; }
    a.at = now + 60000; return true;
  });
  if (changed) { dirty(); if (modal === 'auction') renderModal(); }
}

// ---------- Weltboss: Sturmtitan ----------
const WB_PERIOD = 15 * 60000, WB_ALIVE = 10 * 60000, WB_T = 13;
let wbHandled = -1, wbPhase = 0, wbStrikeAt = 0, wbWarned = -1, wbLive = false;
const wbMon = () => (isHost && scene === 'world') ? M.get(WB_SP) : null;
function wbAlive() { const m = M.get(WB_SP); return !!(m && !m.dead); }
function wbAnnounce(text) { toast(text); addSys(text); }
function wbTick() {
  const now = Date.now(), slot = Math.floor(now / WB_PERIOD), into = now % WB_PERIOD, m = wbMon();
  const untilNext = WB_PERIOD - into;
  if (wbWarned !== slot && untilNext < 120000 && untilNext > 100000) { wbWarned = slot; wbAnnounce('Der Himmel verdunkelt sich: In 2 Minuten erscheint der Sturmtitan auf dem Sturmfeld!'); if (typeof botSay === 'function') setTimeout(() => botSay(pick(botState), pick(['Titan gleich! Alle zum Sturmfeld!', 'wer kommt mit zum Titan?', 'Titan in 2 Min, sammeln!'])), 2000); }
  if (!m) return;
  if (!m.dead && !wbLive) { m.dead = true; m.respawnAt = Infinity; }
  if (m.dead && into < WB_ALIVE && wbHandled !== slot) {
    Object.assign(m, newMonster(WB_SP, spawns[WB_SP], null, false)); m.elite = false; m.hp = m.max = MT[WB_T].hp; m.hpPct = 100;
    MT[WB_T].spd = 1.8; MT[WB_T].cd = 1500; wbPhase = 1; wbHandled = slot; wbLive = true;
    wbAnnounce('Der Sturmtitan ist auf dem Sturmfeld nordöstlich des Dorfes erschienen!'); sfx.roar(); shake(8, 600);
  } else if (!m.dead && into >= WB_ALIVE) {
    m.dead = true; m.respawnAt = Infinity; wbLive = false; wbAnnounce('Der Sturmtitan zieht mit dem Gewitter weiter.');
  } else if (m.dead) { m.respawnAt = Infinity; wbLive = false; }
  if (!m.dead) {
    const r = m.hp / m.max;
    if (wbPhase === 1 && r < .5) { wbPhase = 2; MT[WB_T].spd = 2.7; MT[WB_T].cd = 1000; wbAnnounce('Der Sturmtitan rast vor Wut! Er wird schneller.'); sfx.roar(); shake(10, 700); }
    if (wbPhase === 2 && r < .2) { wbPhase = 3; wbAnnounce('Blitze zucken über das Sturmfeld! Weich den Einschlägen aus.'); }
  }
}
function wbStrikes(now) {
  if (wbPhase !== 3 || !wbAlive() || scene !== 'world' || now < wbStrikeAt) return;
  wbStrikeAt = now + 1800;
  const m = M.get(WB_SP), tg = [];
  if (Math.hypot(me.x - m.x, me.y - m.y) < 12) tg.push({ x: me.x, y: me.y });
  for (const b of botState) if (b.mode === 'raid' && !b.dead) tg.push({ x: b.x, y: b.y });
  for (const t of tg.slice(0, 4)) addTele(t.x + rnd(-1, 1), t.y + rnd(-1, 1), 1.5, 1100, 42, WB_T, true);
}
// Startzustand: Der Titan lebt nur, wenn wbTick ihn geweckt hat
const wbStartInterval = setInterval(() => { const m = M.get(WB_SP); if (!m) return; clearInterval(wbStartInterval); if (!wbLive) { m.dead = true; m.respawnAt = Infinity; } }, 30);
const _handleKillWB = handleKill;
handleKill = function (msg) {
  const r = _handleKillWB.apply(this, arguments);
  if (msg && msg.t === WB_T) {
    const m = M.get(WB_SP); if (m) m.respawnAt = Infinity; wbLive = false;
    wbHandled = Math.floor(Date.now() / WB_PERIOD); wbPhase = 0;
    addSys(`Der Sturmtitan ist gefallen! Letzter Schlag: ${nameOf(msg.by)}.`); shake(12, 800);
    const mine = Array.isArray(msg.h) && msg.h.includes(myPeer);
    if (mine && msg.by !== myPeer) dropLoot(WB_T, msg.x, msg.y, false);
    if (mine) { me.wb++; dirty(); }
  }
  return r;
};
const _drawMonster = drawMonster;
drawMonster = function (m, X, Y, z, now) {
  if (m.t !== WB_T) return _drawMonster(m, X, Y, z, now);
  const d9 = MT[9], keep = { name: d9.name, top: d9.top };
  d9.name = MT[WB_T].name; d9.top = MT[WB_T].top;
  ctx.save(); ctx.filter = 'hue-rotate(185deg) saturate(1.5) brightness(1.1)';
  try { _drawMonster({ ...m, t: 9 }, X, Y, z * 1.15, now); } finally { ctx.restore(); d9.name = keep.name; d9.top = keep.top; }
  if (Math.random() < .04) effects.push({ k: 'spark', x: m.x + rnd(-1, 1), y: m.y - rnd(1, 3), t: now });
};
// HUD-Anzeige für den Weltboss
const wbHud = document.createElement('span'); wbHud.id = 'hudWB'; document.querySelector('.info').append(wbHud);
function wbHudTick() {
  const into = Date.now() % WB_PERIOD;
  if (wbAlive()) { const m = M.get(WB_SP); wbHud.textContent = `⚡ Sturmtitan ${Math.ceil(m.hp / m.max * 100)} %`; wbHud.className = 'wb on'; }
  else { const left = WB_PERIOD - into, mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60; wbHud.textContent = `Titan in ${mm}:${String(ss).padStart(2, '0')}`; wbHud.className = 'wb'; wbHud.hidden = left > 120000; return; }
  wbHud.hidden = false;
}

// ---------- Takt ----------
setInterval(() => { if (!$('title').hidden) return; checkTowns(); wbTick(); ahTick(); wbHudTick(); }, 1000);
(function townFrame(now) { requestAnimationFrame(townFrame); if ($('title').hidden) { wbStrikes(now); guildChatTick(now); } })(performance.now());
