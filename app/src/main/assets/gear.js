'use strict';
// ================= Ausrüstung mit 11 Plätzen: Boni, Händler, Rezepte (App-Ausbau 5) =================
// Krit und Tempo von Handschuhen und Schuhen kommen nach den Klassen-Boni dazu
const _recalcGear = recalc;
recalc = function () {
  const r = _recalcGear.apply(this, arguments);
  CB.crit += ST.gcrit || 0;
  CB.spd *= 1 + (ST.gspd || 0);
  return r;
};

// Täglich wechselnde Ware beim Händler: 6 Teile passend zur Stufe
function gearStock() {
  const d = today(), tier = clamp(Math.floor(ST.lvl / 4), 0, 6);
  let st = local.get('gearShop');
  if (!st || st.d !== d || st.tier !== tier || !Array.isArray(st.list)) {
    const kinds = ITEM_KINDS.slice().sort(() => Math.random() - .5).slice(0, 6);
    st = { d, tier, list: kinds.map(k => { const it = { s: k, t: clamp(tier + (Math.random() < .25 ? 1 : 0), 0, 6), r: Math.random() < .3 ? 2 : 1, q: Math.round(rnd(.3, 1) * 100) / 100 }; return { it, p: itemValue(it) * 4, sold: false }; }) };
    local.set('gearShop', st);
  }
  return st;
}
const _renderModalGear = renderModal;
renderModal = function () {
  const r = _renderModalGear.apply(this, arguments);
  if (modal !== 'shop') return r;
  const body = $('modal').querySelector('.panel-body'); if (!body) return r;
  const st = gearStock(), head = el('h3', null, 'Ausrüstung des Tages'), grid = el('div', 'shop-grid');
  st.list.forEach(o => {
    if (o.sold || !validItem(o.it)) return;
    const it = o.it, b = el('button', 'shop-item gear'), im = el('img'); im.src = icon(it.s, it.t); im.alt = '';
    const top = el('b', 'rt' + it.r); top.append(im, document.createTextNode(' ' + NAMES[it.s][it.t]));
    b.append(top, el('small', 'muted', `${SLOT_NAMES[it.s]} · ${RARITY[it.r]} · ${statLines(it).map(l => `${l[0]} ${l[1]}${l[3] || ''}`).join(', ')}`), el('span', null, o.p + ' Gold'));
    b.disabled = me.gold < o.p || me.inv.length >= INV_MAX;
    b.addEventListener('click', () => { if (me.gold < o.p || me.inv.length >= INV_MAX) return; me.gold -= o.p; o.sold = true; local.set('gearShop', st); me.inv.push(it); newLoot = true; sfx.coin(); toast(`${NAMES[it.s][it.t]} gekauft. Anlegen in der Tasche.`); renderModal(); dirty(); });
    grid.append(b);
  });
  if (!grid.children.length) grid.append(el('p', 'muted', 'Heute ist alles verkauft. Morgen gibt es neue Ware.'));
  const sellHead = [...body.querySelectorAll('h3')].find(h => h.textContent === 'Verkaufen');
  if (sellHead) { body.insertBefore(head, sellHead); body.insertBefore(grid, sellHead); } else body.append(head, grid);
  return r;
};

// Neue Rezepte an der Werkbank für die neuen Plätze
if (typeof RECIPES !== 'undefined') {
  RECIPES.push(
    { id: 'helm', name: 'Helm schmieden', desc: 'Ein Helm deiner Stufe, mindestens Selten.', need: { ork: 2, knochen: 3 }, gold: 120, make: () => craftItem('h', 0, 1) },
    { id: 'boots', name: 'Stiefel nähen', desc: 'Stiefel deiner Stufe (mehr Tempo), mindestens Selten.', need: { fell: 4, seide: 1 }, gold: 120, make: () => craftItem('f', 0, 1) },
    { id: 'gloves', name: 'Handschuhe nähen', desc: 'Handschuhe deiner Stufe (mehr Krit), mindestens Selten.', need: { fell: 3, stachel: 2 }, gold: 120, make: () => craftItem('g', 0, 1) },
    { id: 'cape', name: 'Umhang weben', desc: 'Ein Umhang eine Stufe über deiner, mindestens Episch.', need: { seide: 4, schuppe: 1 }, gold: 350, make: () => craftItem('c', 1, 2) },
    { id: 'ring', name: 'Ring fassen', desc: 'Ein Ring eine Stufe über deiner, mindestens Episch.', need: { kristall: 2, glut: 1 }, gold: 400, make: () => craftItem('r', 1, 2) },
    { id: 'amu', name: 'Amulett fassen', desc: 'Ein Amulett (mehr Zauberschaden) eine Stufe über deiner, mindestens Episch.', need: { kristall: 2, ork: 2 }, gold: 450, make: () => craftItem('n', 1, 2) },
  );
}
// Alte Spielstände: Hinweis auf die neuen Plätze, einmalig
setTimeout(function gearHello() {
  if (!$('title').hidden) { setTimeout(gearHello, 1000); return; }
  if (local.get('gearHello')) return; local.set('gearHello', 1);
  setTimeout(() => addSys('Neu: 11 Ausrüstungsplätze! Kopf, Amulett, Umhang, Brust, Hände, Waffe, Schild, Beine, Schuhe und zwei Ringe. Deine alten Teile bleiben angelegt.'), 3500);
}, 1000);
