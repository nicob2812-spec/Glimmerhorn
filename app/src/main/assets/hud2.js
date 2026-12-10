// hud2.js – räumt das Overlay auf: sortiert HUD-Teile um und ordnet die Kampfknöpfe in zwei Bögen an.
(function () {
  const $id = id => document.getElementById(id);

  // Gold neben den Namen statt als eigener Chip
  const nm = $id('hudName'), gold = $id('hudGold');
  if (nm && gold) {
    const row = document.createElement('div'); row.className = 'nmrow'; nm.replaceWith(row);
    const tag = document.createElement('span'); tag.className = 'goldtag';
    const old = gold.parentNode; tag.append(gold); row.append(nm, tag); if (old && old !== tag) old.remove();
  }

  // Gebiet und Uhrzeit klein unter die Karte (statt "Ritter online")
  const tr = document.querySelector('.tr'), zone = $id('hudZone'), time = $id('hudTime');
  if (tr && zone && time) { const zl = document.createElement('div'); zl.className = 'zoneline'; zl.append(zone, time); tr.append(zl); }

  // Chat und Menü als Symbole
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff1c1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const setIcon = (b, d) => { if (!b) return; const keep = [...b.querySelectorAll('.dot')]; b.innerHTML = svg(d); b.append(...keep); };
  setIcon($id('bChat'), '<path d="M4 5h16v11H11l-5 4v-4H4z"/>');
  setIcon($id('bMenu'), '<path d="M4 6h16M4 12h16M4 18h16"/>');

  // Reiten ist eine Aktion: Knopf zu den Kampfknöpfen
  const acts = $id('actions'), horse = $id('bHorse');
  if (acts && horse) { horse.className = 'act small ride' + (horse.classList.contains('on') ? ' on' : ''); acts.append(horse); }

  // Kampfknöpfe: innerer Bogen um den Angriff, äußerer Bogen für den Rest. Nur sichtbare Knöpfe bekommen einen Platz.
  const ATK = 46, INNER = [190, 154, 118, 82].map(a => [a, 90]), OUTER = [188, 169, 150, 131, 112, 93].map(a => [a, 146]);
  const order = ['.act.s0', '.act.s1', '.act.s2', '.act.s3', '#bDodge', '#bPotion', '#bMana', '#bPSkill', '#bCrys', '#bHorse'];
  let lastKey = '';
  function layout() {
    if (!acts) return;
    const vis = order.map(s => acts.querySelector(s)).filter(b => b && !b.hidden && !b.classList.contains('locked'));
    const key = vis.map(b => b.id || b.className).join('|'); if (key === lastKey) return; lastKey = key;
    const slots = INNER.concat(OUTER);
    vis.forEach((b, i) => {
      const sl = slots[i]; if (!sl) return;
      const a = sl[0] * Math.PI / 180, big = b.classList.contains('sk'), sz = big ? 50 : 40;
      // Winkel 180° = genau links vom Angriff, 90° = genau darüber
      const cx = ATK - sl[1] * Math.cos(a), cy = ATK + sl[1] * Math.sin(a);
      b.style.right = Math.round(cx - sz / 2) + 'px'; b.style.bottom = Math.round(Math.max(sz / 2, cy) - sz / 2) + 'px';
      if (b.id === 'bCrys') { const sw = $id('bCrysW'); if (sw) { sw.style.right = Math.round(cx + 8) + 'px'; sw.style.bottom = Math.round(cy + 8) + 'px'; } }
    });
  }
  setInterval(layout, 250); layout();
})();

// Menüs: gewählten Reiter in Sicht schieben (die Leiste ist breiter als der Bildschirm)
(function () {
  if (typeof renderSheet !== 'function') return;
  const base = renderSheet;
  renderSheet = function () {
    const r = base.apply(this, arguments);
    try { const t = document.querySelector('#sheet .tab[aria-selected="true"]'); if (t) t.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    return r;
  };
})();

// Wenig Leben: Bildschirmrand pulsiert rot
(function () {
  const g = document.getElementById('game'); let was = false;
  setInterval(() => {
    let low = false; try { low = !me.dead && document.getElementById('title').hidden && me.hp > 0 && me.hp / ST.maxHp < .28; } catch (e) {}
    if (low !== was) { was = low; g.classList.toggle('lowhp', low); }
  }, 300);
})();
