'use strict';
// ================= Haus zum Reinlaufen =================
// Das Haus ist ein eigener kleiner Raum (läuft über das Dungeon-System). Möbel stehen wirklich im Raum,
// man läuft hin und benutzt sie. Eingerichtet wird weiter im bekannten Fenster (Bauplan neben der Tür).
Object.assign(FURN, {
  lampe:   { name: 'Stehlampe', w: 1, h: 1, price: 180, c: 2, light: 1, use: 'Macht den Raum heller.' },
  kerzen:  { name: 'Kerzenleuchter', w: 1, h: 1, price: 140, c: 2, light: 1, use: 'Warmes Licht.' },
  sofa:    { name: 'Sofa', w: 2, h: 1, price: 420, c: 4 },
  uhr:     { name: 'Standuhr', w: 1, h: 1, price: 380, c: 3 },
  bild:    { name: 'Gemälde', w: 1, h: 1, price: 260, c: 3 },
  ruest:   { name: 'Rüstungsständer', w: 1, h: 1, price: 520, c: 3, use: 'Zeigt deine Rüstung.' },
  waffen:  { name: 'Waffenständer', w: 2, h: 1, price: 480, c: 3 },
  fass:    { name: 'Fass', w: 1, h: 1, price: 90, c: 1 },
  zuber:   { name: 'Badezuber', w: 2, h: 1, price: 560, c: 4 },
  vase:    { name: 'Blumenvase', w: 1, h: 1, price: 110, c: 2 },
  fell:    { name: 'Bärenfell', w: 2, h: 2, price: 650, c: 4, floor: true },
  korb:    { name: 'Körbchen', w: 1, h: 1, price: 200, c: 2, use: 'Ein Schlafplatz für deinen Begleiter.' },
  kristall: { name: 'Kristalllampe', w: 1, h: 1, price: 900, c: 5, light: 2, use: 'Kühles Licht aus dem Kristallland.' },
});
if (FURN.teppich) FURN.teppich.floor = true;
{
  const _df = drawFurn;
  drawFurn = function (g, id, x, y, S) {
    const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * S / 16, y + b * S / 16, w * S / 16, h * S / 16); };
    switch (id) {
      case 'lampe': r(7, 5, 2, 9, '#5a3a22'); r(5, 14, 6, 2, '#3a2414'); r(4, 1, 8, 5, '#ffd98a'); r(5, 0, 6, 1, '#e8b860'); r(6, 3, 4, 2, '#fff3c8'); break;
      case 'kerzen': r(7, 8, 2, 6, '#b8a060'); r(4, 14, 8, 2, '#8a7440'); r(3, 7, 10, 1, '#b8a060'); for (const cx of [3, 7, 11]) { r(cx, 3, 2, 4, '#f4ecd8'); r(cx, 1, 2, 2, '#ffb02a'); r(cx, 0, 1, 1, '#fff3a0'); } break;
      case 'sofa': r(1, 3, 30, 6, '#8f2e3a'); r(1, 8, 30, 5, '#b8404a'); r(0, 6, 3, 8, '#7a2430'); r(29, 6, 3, 8, '#7a2430'); r(4, 9, 11, 3, '#d05a62'); r(17, 9, 11, 3, '#d05a62'); r(2, 13, 2, 3, '#3a2414'); r(28, 13, 2, 3, '#3a2414'); break;
      case 'uhr': r(4, 0, 8, 16, '#5a3a22'); r(5, 1, 6, 6, '#f4ecd8'); r(7, 2, 1, 3, '#2a1a10'); r(7, 4, 3, 1, '#2a1a10'); r(6, 8, 4, 6, '#2a1a10'); { const sw = Math.round(Math.sin(Date.now() / 500) * 1.4); r(7 + sw, 11, 2, 2, '#ffd23a'); } break;
      case 'bild': r(2, 2, 12, 10, '#b8903a'); r(3, 3, 10, 8, '#7ab8e0'); r(3, 8, 10, 3, '#4fa04a'); r(9, 5, 3, 3, '#ffe27a'); r(4, 6, 4, 3, '#6a8a9a'); break;
      case 'ruest': {
        r(7, 9, 2, 6, '#5a3a22'); r(4, 14, 8, 2, '#3a2414');
        const col = me.eq && me.eq.a ? RCOL[me.eq.a.r] : '#9aa0a8';
        r(4, 3, 8, 7, col); r(3, 3, 2, 4, col); r(11, 3, 2, 4, col); r(6, 0, 4, 3, col); r(6, 5, 4, 1, 'rgba(0,0,0,.25)'); r(5, 4, 6, 1, 'rgba(255,255,255,.3)'); break;
      }
      case 'waffen': r(1, 12, 30, 3, '#5a3a22'); r(2, 2, 2, 12, '#3a2414'); r(28, 2, 2, 12, '#3a2414'); r(2, 4, 28, 1, '#5a3a22'); r(7, 1, 2, 11, '#c8d0d8'); r(6, 10, 4, 1, '#8a6a2a'); r(14, 2, 2, 10, '#8a5a30'); r(12, 1, 6, 3, '#9aa0a8'); r(21, 3, 1, 9, '#8a5a30'); r(19, 1, 5, 3, '#c8d0d8'); break;
      case 'fass': r(3, 3, 10, 12, '#8a5a30'); r(4, 2, 8, 1, '#a8743e'); r(3, 5, 10, 1, '#4a4a52'); r(3, 11, 10, 1, '#4a4a52'); r(5, 3, 1, 12, 'rgba(0,0,0,.18)'); r(10, 3, 1, 12, 'rgba(0,0,0,.18)'); break;
      case 'zuber': r(2, 6, 28, 9, '#8a5a30'); r(2, 8, 28, 1, '#4a4a52'); r(2, 13, 28, 1, '#4a4a52'); r(4, 5, 24, 2, '#9fd8ff'); r(6, 4, 3, 1, '#ffffff'); r(15, 3, 4, 2, '#ffffff'); r(22, 4, 3, 1, '#ffffff'); break;
      case 'vase': r(5, 9, 6, 6, '#3a6ab8'); r(6, 8, 4, 1, '#5a8ad8'); r(7, 4, 1, 4, '#3f8a3a'); r(5, 2, 3, 3, '#ff7a9a'); r(9, 3, 3, 3, '#ffd23a'); r(7, 0, 3, 3, '#c58af5'); break;
      case 'fell': r(4, 4, 24, 24, '#7a5236'); r(1, 2, 6, 6, '#7a5236'); r(25, 2, 6, 6, '#7a5236'); r(1, 24, 6, 6, '#7a5236'); r(25, 24, 6, 6, '#7a5236'); r(8, 8, 16, 16, '#8f6444'); r(12, 0, 8, 6, '#6a4630'); r(13, 2, 2, 2, '#1a1010'); r(17, 2, 2, 2, '#1a1010'); break;
      case 'korb': r(2, 9, 12, 6, '#a8743e'); r(2, 9, 12, 1, '#c89a5a'); r(4, 8, 8, 3, '#e8d8c0'); r(3, 11, 1, 3, '#8a5a30'); r(7, 11, 1, 3, '#8a5a30'); r(11, 11, 1, 3, '#8a5a30'); break;
      case 'kristall': r(5, 13, 6, 3, '#4a4a52'); r(6, 4, 4, 9, '#9fd8ff'); r(7, 1, 2, 3, '#d8f4ff'); r(4, 8, 2, 5, '#7ab8f0'); r(10, 7, 2, 6, '#7ab8f0'); r(7, 5, 1, 6, '#ffffff'); break;
      default: return _df.apply(this, arguments);
    }
  };
}

const HOME_OX = 1, HOME_OY = 2, HOME_W = ROOM_W + 2, HOME_H = ROOM_H + 4;
const inHome = () => scene === 'dungeon' && !!dungeon && !!dungeon.def.home;
let homeSig = '';
function homeBuild() {
  // Möbel als Hindernisse in die Karte schreiben, Lichter setzen
  const m = dungeon.map, I = (x, y) => y * HOME_W + x;
  for (let y = 0; y < ROOM_H; y++) for (let x = 0; x < ROOM_W; x++) m.o[I(HOME_OX + x, HOME_OY + y)] = O.NONE;
  m.lights.length = 0;
  m.lights.push({ x: HOME_OX + ROOM_W / 2, y: HOME_OY + ROOM_H / 2, r: 7.5, flick: false, col: '255,220,170' });
  for (const [id, x, y] of me.home.items) {
    const f = FURN[id]; if (!f) continue;
    if (!f.floor) for (const [cx, cy] of cellsOf(id, x, y)) if (cx >= 0 && cy >= 0 && cx < ROOM_W && cy < ROOM_H) m.o[I(HOME_OX + cx, HOME_OY + cy)] = O.HPART;
    if (id === 'kamin' || id === 'herd' || id === 'kuerbis') m.lights.push({ x: HOME_OX + x + f.w / 2, y: HOME_OY + y + .6, r: 4.2, flick: true, col: '255,150,60', fire: true });
    else if (f.light) m.lights.push({ x: HOME_OX + x + .5, y: HOME_OY + y + .4, r: 4.6, flick: id === 'kerzen', col: f.light === 2 ? '150,210,255' : '255,210,130' });
    else if (id === 'baum') m.lights.push({ x: HOME_OX + x + .5, y: HOME_OY + y + .4, r: 2.6, flick: true, col: '255,220,120' });
  }
  // die Tür bleibt immer frei
  m.o[I(HOME_DOOR.x, HOME_DOOR.y)] = O.NONE;
  homeSig = JSON.stringify(me.home.items);
}
const HOME_DOOR = { x: HOME_OX + Math.floor(ROOM_W / 2), y: HOME_OY + ROOM_H - 1 }, HOME_PLAN = { x: HOME_OX + Math.floor(ROOM_W / 2) + 2, y: HOME_OY + ROOM_H - 1 };
function genHome(def) {
  const g = new Uint8Array(HOME_W * HOME_H), o = new Uint8Array(HOME_W * HOME_H), v = new Uint8Array(HOME_W * HOME_H), I = (x, y) => y * HOME_W + x;
  for (let y = 0; y < HOME_H; y++) for (let x = 0; x < HOME_W; x++) {
    const inside = x >= HOME_OX && x < HOME_OX + ROOM_W && y >= HOME_OY && y < HOME_OY + ROOM_H;
    g[I(x, y)] = inside ? G.BRIDGE : G.CWALL; v[I(x, y)] = Math.floor(h2(x, y, 77) * 4);
  }
  return { def, map: { w: HOME_W, h: HOME_H, g, o, v, lights: [] }, rooms: [], start: { cx: HOME_DOOR.x, cy: HOME_DOOR.y - 2, x: 0, y: 0, w: 1, h: 1 }, boss: { cx: HOME_DOOR.x, cy: HOME_OY, x: 0, y: 0, w: 1, h: 1 }, spawns: [], chests: [], bossIdx: -1, cleared: true, npcs: [] };
}
function enterHome() {
  if (!me.home || scene !== 'world') return;
  const t = homeTown(), d = doorOf(t), keep = { x: d.x, y: d.y + .5 };
  const _as = addSys; addSys = function () {};
  try { enterDungeon({ id: 3, home: true, name: 'Dein Haus', sub: `Zuhause in ${t.name}`, lvl: 1, x: Math.floor(d.x), y: Math.floor(d.y), theme: 'cave', mobs: [0], boss: 12, tier: 1, gen: genHome }); } finally { addSys = _as; }
  worldReturn = keep; DM.clear();
  homeBuild();
  me.x = HOME_DOOR.x + .5; me.y = HOME_DOOR.y + .35; me.dir = 0; pet.x = me.x - 1; pet.y = me.y;
  explored.fill(1);
  if (!local.get('home22')) { local.set('home22', 1); toast('Willkommen zu Hause! Lauf zu Bett, Truhe oder Herd und benutze sie. Am Bauplan neben der Tür richtest du ein.'); }
}
{
  const _di = dayInfo;
  dayInfo = function () { if (inHome()) return { p: 0, dk: .24, dusk: 0, label: 'Zuhause', night: false }; return _di.apply(this, arguments); };
  const _za = zoneAt;
  zoneAt = function (x, y) { if (inHome()) return { key: 'dungeon', title: 'Dein Haus', sub: `Gemütlichkeit ${comfort()}`, b: 0 }; return _za.apply(this, arguments); };
  const _ia = interactables;
  interactables = function () {
    if (!inHome()) return _ia.apply(this, arguments);
    const out = [{ kind: 'homeexit', x: HOME_DOOR.x + .5, y: HOME_DOOR.y + .8, label: 'Hinausgehen' }, { kind: 'homeplan', x: HOME_PLAN.x + .5, y: HOME_PLAN.y + .6, label: 'Einrichten' }];
    for (const [id, x, y] of me.home.items) {
      const f = FURN[id]; if (!f) continue;
      const label = id === 'bett' ? 'Schlafen' : id === 'truhe' ? 'Truhe öffnen' : id === 'herd' ? 'Kochen' : id === 'zuber' ? 'Baden' : id === 'sofa' || id === 'stuhl' ? 'Ausruhen' : id === 'aquarium' ? 'Ansehen' : id === 'trophae' ? 'Ansehen' : id === 'uhr' ? 'Ansehen' : id === 'korb' ? 'Streicheln' : null;
      if (label) out.push({ kind: 'furn', ref: id, x: HOME_OX + x + f.w / 2, y: HOME_OY + y + f.h + .15, label });
    }
    return out;
  };
  const _do = doInteract;
  doInteract = function (it) {
    if (it && it.kind === 'house' && me.home && me.home.town === it.ref) { enterHome(); return; }
    if (it && it.kind === 'homeexit') { leaveDungeon(); return; }
    if (it && it.kind === 'homeplan') { homeTab = 'room'; homeSel = null; modal = 'home'; renderModal(); return; }
    if (it && it.kind === 'furn') {
      const id = it.ref;
      if (id === 'bett') return sleep();
      if (id === 'truhe') { modal = 'homechest'; renderModal(); return; }
      if (id === 'herd') return openCook('Kochstelle');
      if (id === 'zuber') { me.hp = ST.maxHp; me.mp = ST.maxMp; sfx.drink(); toast('Ein heißes Bad. Leben und Mana sind wieder voll.'); for (let k = 0; k < 10; k++) parts.push({ k: 'smoke', x: it.x + rnd(-.8, .8), y: it.y - .8, vx: 0, vy: -.5, t0: performance.now(), life: 1.4, seed: Math.random() }); return; }
      if (id === 'sofa' || id === 'stuhl') { me.hp = Math.min(ST.maxHp, me.hp + Math.round(ST.maxHp * .25)); me.mp = ST.maxMp; toast('Kurz die Füße hochgelegt. Das tut gut.'); return; }
      if (id === 'aquarium') { const n = Object.keys(me.fish).filter(k => FISH[k] && !FISH[k].junk).length; toast(n ? `In deinem Aquarium schwimmen ${n} Fischarten aus deinem Vorrat.` : 'Noch leer. Fang ein paar Fische, dann ziehen sie hier ein.'); return; }
      if (id === 'trophae') { const n = (me.wb > 0 ? 1 : 0) + ((me.wbk & 1) ? 1 : 0) + ((me.wbk & 2) ? 1 : 0); toast(`Trophäen von ${n} von 3 Weltbossen.`); return; }
      if (id === 'uhr') { toast(`Es ist ${new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.`); return; }
      if (id === 'korb') { emotes.set('me', { e: '♥', until: performance.now() + 2500 }); toast(me.pet || (window.monFollow && window.monFollow()) ? 'Dein Begleiter rollt sich zufrieden ein.' : 'Ein leeres Körbchen. Ein Begleiter würde sich freuen.'); return; }
      return;
    }
    return _do.apply(this, arguments);
  };
  // Möbel und Raumschmuck als Figuren im Raum
  const furnEnt = { k: 'x' };
  function drawFloorFurn(cam) {
    const s = cam.s;
    for (let y = 0; y < ROOM_H; y++) for (let x = 0; x < ROOM_W; x++) { const X = (HOME_OX + x) * s - cam.cx, Y = (HOME_OY + y) * s - cam.cy; ctx.fillStyle = (x + y) % 2 ? '#a8743e' : '#9a6834'; ctx.fillRect(X, Y, s + .5, s + .5); ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(X, Y + s - 1.5, s + .5, 1.5); ctx.fillRect(X + (y % 2 ? s * .3 : s * .7), Y, 1, s); }
    // Türmatte
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(HOME_DOOR.x * s - cam.cx + s * .1, (HOME_DOOR.y + .55) * s - cam.cy, s * .8, s * .4);
    ctx.fillStyle = '#a8743e'; ctx.fillRect(HOME_DOOR.x * s - cam.cx + s * .16, (HOME_DOOR.y + .6) * s - cam.cy, s * .68, s * .3);
    for (const [id, x, y] of me.home.items) { const f = FURN[id]; if (f && f.floor) drawFurn(ctx, id, (HOME_OX + x) * s - cam.cx, (HOME_OY + y) * s - cam.cy, s); }
  }
  const _ag2 = window.afterGround2;
  window.afterGround2 = function (cam, now) { const r = _ag2 ? _ag2.apply(this, arguments) : undefined; if (inHome()) { try { drawFloorFurn(cam); } catch (e) {} } return r; };
  const _ee = window.extraEnts;
  window.extraEnts = function (list, x0, y0, x1, y1, world) {
    if (_ee) _ee.apply(this, arguments);
    if (!inHome()) return;
    if (JSON.stringify(me.home.items) !== homeSig) homeBuild();
    for (const [id, x, y] of me.home.items) {
      const f = FURN[id]; if (!f || f.floor) continue;
      list.push({ y: HOME_OY + y + f.h - .02, k: 'x', draw: (s, cam, z) => { const X = (HOME_OX + x) * s - cam.cx, Y = (HOME_OY + y) * s - cam.cy; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(X + f.w * s / 2, Y + f.h * s - 1, f.w * s * .46, s * .12, 0, 0, 6.29); ctx.fill(); drawFurn(ctx, id, X, Y, s); } });
    }
    // Fenster und Tür an den Wänden, Bauplan
    const tpOn = typeof TP !== 'undefined' && TP.on;
    list.push({ y: HOME_OY + .005, k: 'x', draw: (s, cam) => {
      for (const wx of [HOME_OX + 1.5, HOME_OX + ROOM_W - 2.5]) {
        const X = wx * s - cam.cx, Y = (HOME_OY - (tpOn ? 1.45 : .8)) * s - cam.cy;
        ctx.fillStyle = '#3a2414'; ctx.fillRect(X, Y, s, s * .7); ctx.fillStyle = DI0night() ? '#1c2a52' : '#9fd8ff'; ctx.fillRect(X + s * .08, Y + s * .08, s * .84, s * .54);
        ctx.fillStyle = '#3a2414'; ctx.fillRect(X + s * .47, Y, s * .06, s * .7); ctx.fillRect(X, Y + s * .32, s, s * .06);
        ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(X + s * .12, Y + s * .12, s * .12, s * .2);
      }
    } });
    list.push({ y: HOME_PLAN.y + .9, k: 'x', draw: (s, cam) => {
      const X = HOME_PLAN.x * s - cam.cx, Y = HOME_PLAN.y * s - cam.cy;
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(X + s * .44, Y + s * .5, s * .12, s * .5); ctx.fillStyle = '#8a5a30'; ctx.fillRect(X + s * .12, Y + s * .05, s * .76, s * .52);
      ctx.fillStyle = '#f4ecd8'; ctx.fillRect(X + s * .18, Y + s * .1, s * .64, s * .42); ctx.fillStyle = '#3a6ab8'; ctx.fillRect(X + s * .24, Y + s * .16, s * .3, s * .22); ctx.fillRect(X + s * .58, Y + s * .16, s * .18, s * .1); ctx.fillRect(X + s * .58, Y + s * .3, s * .18, s * .16);
    } });
  };
  // Dunkle Wände hinter der Tür: unten in der Mauer eine Türöffnung andeuten (nur Ansicht von oben)
}
function DI0night() { try { const p = (Date.now() % DAY_MS) / DAY_MS; return p >= .58 && p < .92; } catch (e) { return false; } }
// Truhe im Haus als eigenes Fenster (nutzt die neue Truhenansicht)
{
  const _rm = renderModal;
  renderModal = function () {
    if (modal === 'homechest' && me.home) { const body = modalFrame('Truhe'); if (window.chestUI) chestUI(body, { store: me.home.store, max: HOME_STORE_MAX, name: 'Truhe' }); return; }
    return _rm.apply(this, arguments);
  };
}
const HOME_STORE_MAX = 72;
