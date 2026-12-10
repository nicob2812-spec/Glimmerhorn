'use strict';
// ================= Spielstände, Backup, Tutorial, Einstellungen (App) =================

// ---------- Drei Speicherplätze ----------
const curSlot = () => clamp(Number(local.get('slot')) || 1, 1, 3);
function slotData(n) { return n === curSlot() ? saveData() : local.get('slot' + n); }
function switchSlot(n) {
  if (n === curSlot()) return;
  local.set('slot' + curSlot(), saveData());
  const d = local.get('slot' + n);
  try { if (d) localStorage.setItem('glimmer2-save', JSON.stringify(d)); else localStorage.removeItem('glimmer2-save'); } catch (e) {}
  local.set('slot', n); local.set('tut', 1);
  lastSaved = '__switch'; clearTimeout(saveTimer); saveSuspended = true;
  location.reload();
}
let saveSuspended = false;
const _save = save;
save = function () { if (saveSuspended) return; local.set('slot' + curSlot(), saveData()); return _save.apply(this, arguments); };
(function slotPicker() {
  const row = el('div', 'slots'); row.setAttribute('aria-label', 'Spielstand');
  for (let n = 1; n <= 3; n++) {
    const d = slotData(n), b = el('button', 'slot-btn' + (n === curSlot() ? ' on' : ''));
    const lvl = d && Number.isFinite(d.xp) ? lvlInfo(d.xp).l : 0;
    b.append(el('b', null, `Platz ${n}`), el('small', null, d && d.xp > 0 ? `${String(d.nick || 'Ritter').slice(0, 16)} · St. ${lvl}` : 'Leer'));
    b.addEventListener('click', () => switchSlot(n));
    row.append(b);
  }
  $('tStart').insertAdjacentElement('beforebegin', row);
})();

// ---------- Backup als Datei ----------
function exportSave() {
  save();
  const json = JSON.stringify({ app: 'glimmerholm', v: 1, at: new Date().toISOString(), save: saveData() });
  const name = `glimmerholm-${me.nick.replace(/[^a-z0-9äöüß_-]/gi, '')}-st${ST.lvl}.json`;
  if (window.AndroidApp && AndroidApp.exportSave) { AndroidApp.exportSave(name, json); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click();
}
function importSave() {
  if (window.AndroidApp && AndroidApp.importSave) { AndroidApp.importSave(); return; }
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => { const f = inp.files[0]; if (f) f.text().then(t => window.__appImport(t)); }; inp.click();
}
window.__appImport = function (text) {
  let d = null; try { d = JSON.parse(text); } catch (e) {}
  const s = d && d.save ? d.save : d;
  if (!s || typeof s !== 'object' || !Number.isFinite(s.xp)) { toast('Diese Datei ist kein Glimmerholm-Spielstand.'); return; }
  saveSuspended = true;
  try { localStorage.setItem('glimmer2-save', JSON.stringify(s)); } catch (e) {}
  local.set('slot' + curSlot(), s); local.set('tut', 1);
  toast('Spielstand geladen!'); setTimeout(() => location.reload(), 700);
};
window.__appExported = ok => toast(ok ? 'Spielstand gesichert.' : 'Sichern abgebrochen.');

// ---------- Einstellungen ----------
const _renderOptsM = renderOpts;
renderOpts = function (body) {
  _renderOptsM(body);
  const row = body.querySelector('.row');
  if (row) {
    const vib = el('button', 'btn', local.get('novib') ? 'Vibration: aus' : 'Vibration: an');
    vib.addEventListener('click', () => { local.set('novib', !local.get('novib')); renderSheet(); });
    row.append(vib);
  }
  const zf = el('div', 'field'), zl = el('label', 'muted', 'Zoom (auch mit zwei Fingern)'), zi = el('input'); zi.type = 'range'; zi.min = '60'; zi.max = '180'; zi.value = String(Math.round((window.__zoom || 1) * 100)); zi.id = 'optZoom'; zl.htmlFor = 'optZoom';
  zi.addEventListener('input', () => { window.__zoom = Number(zi.value) / 100; local.set('zoom', window.__zoom); });
  zf.append(zl, zi); body.append(zf);
  body.append(el('h3', null, 'Spielstand'));
  const r2 = el('div', 'row');
  const ex = el('button', 'btn gold', 'Als Datei sichern'); ex.addEventListener('click', exportSave);
  const im = el('button', 'btn', 'Aus Datei laden'); im.addEventListener('click', importSave);
  r2.append(ex, im); body.append(r2, el('p', 'muted', `Du spielst auf Speicherplatz ${curSlot()}. Den Platz wechselst du auf dem Startbildschirm.`));
  const tut = el('button', 'btn', 'Einführung nochmal zeigen'); tut.addEventListener('click', () => { closeSheet(); startTutorial(); });
  body.append(tut);
};

// ---------- Einführung ----------
const TUT = [
  { sel: null, text: 'Willkommen in Glimmerholm! Hier eine kurze Einführung, dauert nur ein paar Sekunden.' },
  { sel: '#joyhint', text: 'Leg den Daumen links auf den Bildschirm und zieh in eine Richtung. So läuft dein Ritter.' },
  { sel: '#bAttack', text: 'Halte das Schwert gedrückt, um zu kämpfen. Tippst du ein Monster an, läufst du automatisch hin.' },
  { sel: '.act.s0', text: 'Zauber kosten Mana (blauer Balken). Weitere Zauber schaltest du mit höheren Stufen frei.' },
  { sel: '#bPotion', text: 'Der Heiltrank rettet dich in Not. Daneben: Ausweichen, um Angriffen zu entgehen.' },
  { sel: '#tracker', text: 'Dein Auftrag. Neue Aufträge gibt dir Hauptmann Brann auf dem Dorfplatz.' },
  { sel: '.iconrow', text: 'Chat, Tasche, Kreaturen und Menü. Im Menü findest du Talente, Zauber, Karte, Rangliste und Einstellungen.' },
  { sel: '.mini', text: 'Die Karte. Mit dem Greifenmeister fliegst du später zwischen den Städten hin und her.' },
  { sel: null, text: 'Alle 15 Minuten erscheint der Sturmtitan. Kämpf zusammen mit den anderen Abenteurern gegen ihn!' },
  { sel: null, text: 'Mit zwei Fingern zoomst du. Viel Spaß, Ritter!' },
];
let tutStep = -1;
function startTutorial() { tutStep = 0; renderTut(); }
function renderTut() {
  let box = $('tut'); if (!box) { box = el('div', 'tut'); box.id = 'tut'; $('game').append(box); }
  if (tutStep < 0 || tutStep >= TUT.length) { box.remove(); tutStep = -1; local.set('tut', 1); return; }
  const s = TUT[tutStep]; box.innerHTML = '';
  const gr = $('game').getBoundingClientRect(), t = s.sel ? document.querySelector(s.sel) : null;
  if (t) { const r = t.getBoundingClientRect(), ring = el('div', 'tut-ring'); Object.assign(ring.style, { left: r.left - gr.left - 6 + 'px', top: r.top - gr.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); box.append(ring); }
  const card = el('div', 'tut-card'); card.append(el('p', null, s.text));
  const row = el('div', 'row');
  const skip = el('button', 'btn small', 'Überspringen'); skip.addEventListener('click', () => { tutStep = -1; renderTut(); });
  const next = el('button', 'btn gold', tutStep === TUT.length - 1 ? 'Los geht’s' : `Weiter (${tutStep + 1}/${TUT.length})`); next.addEventListener('click', () => { tutStep++; renderTut(); });
  row.append(skip, next); card.append(row);
  if (t) { const r = t.getBoundingClientRect(); card.classList.add(r.top + r.height / 2 - gr.top > gr.height / 2 ? 'up' : 'down'); }
  box.append(card);
}
$('tStart').addEventListener('click', () => { if (!local.get('tut') && me.xp === 0) setTimeout(startTutorial, 900); });
const _appBack = window.__appBack;
window.__appBack = function () { if (tutStep >= 0) { tutStep = -1; renderTut(); return true; } return _appBack ? _appBack() : false; };
addEventListener('resize', () => { if (tutStep >= 0) renderTut(); });
