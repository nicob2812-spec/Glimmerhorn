// Anpassungen nur für die Android-App (wird nach ui.js geladen).
(function () {
  // Kein Online-Modus in der App: Chat und gemeinsame Rangliste raus.
  for (const k of ['chat', 'rank']) { const i = TABS.findIndex(t => t[0] === k); if (i >= 0) TABS.splice(i, 1); }

  // Optionen ohne Vollbild-Knopf (App ist schon Vollbild) und ohne PC-Tastenhilfe.
  const baseOpts = renderOpts;
  renderOpts = function (body) {
    baseOpts(body);
    for (const b of body.querySelectorAll('button')) if (b.textContent === 'Vollbild') b.remove();
    for (const p of body.querySelectorAll('p.muted')) if (p.textContent.startsWith('Steuerung am PC')) p.remove();
  };

  const hint = document.getElementById('tHint');
  if (hint) hint.textContent = 'Links auf den Bildschirm tippen und ziehen zum Laufen. Rechts schlagen, zaubern, ausweichen und Tränke trinken.';

  // Kampfknöpfe passend zur Bildschirmhöhe skalieren.
  function fit() {
    const h = window.innerHeight, w = window.innerWidth;
    const s = Math.max(.85, Math.min(1.25, Math.min(h / 330, w / 640)));
    document.documentElement.style.setProperty('--as', s.toFixed(3));
  }
  addEventListener('resize', fit); fit();

  // Kurzes Vibrieren beim Drücken und bei Treffern.
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
  document.querySelectorAll('.act').forEach(b => b.addEventListener('pointerdown', () => buzz(12)));
  if (typeof sfx === 'object' && sfx.hurt) { const h = sfx.hurt; sfx.hurt = function () { buzz(35); return h.apply(this, arguments); }; }

  // Zurück-Taste von Android: erst Fenster schließen, sonst App in den Hintergrund.
  window.__appBack = function () {
    if (!document.getElementById('chatbar').hidden) { closeChat(); return true; }
    if (modal) { closeModal(); return true; }
    if (sheet) { closeSheet(); return true; }
    return false;
  };
  window.__appSave = function () { try { save(); } catch (e) {} };
  window.__appInsets = function (l, t, r, b) {
    const s = document.documentElement.style;
    s.setProperty('--sl', l + 'px'); s.setProperty('--st', t + 'px'); s.setProperty('--sr', r + 'px'); s.setProperty('--sb', b + 'px');
    fit();
  };
})();
