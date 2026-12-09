// Anpassungen nur für die Android-App (wird nach ui.js geladen).
(function () {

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
  const buzz = ms => { try { if (local.get('novib')) return; navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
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

// ================= Pinch-Zoom =================
(function () {
  const cvEl = document.getElementById('cv');
  window.__zoom = clamp(Number(local.get('zoom')) || 1, .6, 1.8);
  const pts = new Map(); let pinch = null;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cvEl.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      // Zweiter Finger: Joystick und Laufziel abbrechen, Zoom starten.
      e.stopImmediatePropagation();
      if (joy) { joy = null; document.getElementById('joy').hidden = true; }
      path = []; target = null; pendingInteract = null;
      pinch = { d: dist(), z: window.__zoom };
    } else if (pts.size > 2) e.stopImmediatePropagation();
  }, true);
  cvEl.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) {
      e.stopImmediatePropagation();
      window.__zoom = clamp(pinch.z * dist() / Math.max(20, pinch.d), .6, 1.8);
    }
  }, true);
  const up = e => {
    if (!pts.delete(e.pointerId)) return;
    if (pinch && pts.size < 2) { pinch = null; local.set('zoom', Math.round(window.__zoom * 100) / 100); if (pts.size === 1) pts.clear(); }
  };
  cvEl.addEventListener('pointerup', up, true); cvEl.addEventListener('pointercancel', up, true);
  // Vignette für mehr Tiefe (über der Welt, unter dem HUD)
  const vg = document.createElement('div'); vg.className = 'vignette'; cvEl.insertAdjacentElement('afterend', vg);
})();
