'use strict';
// ================= Echtes Online (App-Ausbau 3) =================
// Kleiner MQTT-3.1.1-Client über WebSocket und eine "room"-Schicht mit derselben Schnittstelle,
// die das Spiel im Artifact benutzt hat (emit/on/presence/peers/onPeers/onConnection).
// Mitspieler, Monster-Host, Chat, Emotes und Treffer laufen damit wieder über echte Geräte.
(function () {
  const NET = window.GLIMMER_NET = {
    // Öffentlicher, kostenloser Server ohne Account. Alle Apps nehmen denselben, sonst sehen sie sich nicht.
    url: 'wss://broker.hivemq.com:8884/mqtt',
    user: '', pass: '',
    base: 'glimmerholm-nb2812/v1/',
    state: 'aus', // aus | verbinde | online | getrennt
    // Online ist fertig vorbereitet, aber noch ausgeschaltet (kommt in einem späteren Update).
    available: false,
  };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem('glimmer2-' + k)); } catch (e) { return null; } };
  { const u = lsGet('neturl'); if (typeof u === 'string' && /^wss?:\/\//.test(u)) NET.url = u; }
  NET.enabled = () => NET.available && lsGet('netoff') !== true;
  NET.world = () => { const w = lsGet('world'); return [1, 2, 3].includes(w) ? w : 1; };

  const enc = new TextEncoder(), dec = new TextDecoder();
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const remLen = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; };
  const packet = (head, body) => new Uint8Array([head, ...remLen(body.length), ...body]);

  function Mqtt(opts) {
    let ws = null, buf = new Uint8Array(0), pingT = 0, alive = false, pid = 1, closedByUs = false;
    const self = { onMessage: null, onUp: null, onDown: null, connected: () => alive };
    function open() {
      closedByUs = false;
      try { ws = new WebSocket(opts.url, 'mqtt'); } catch (e) { setTimeout(() => self.onDown && self.onDown(), 0); return; }
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => {
        let flags = 0x02; const pl = [...str(opts.clientId)];
        if (opts.will) { flags |= 0x04 | 0x20; pl.push(...str(opts.will.topic), ...str(opts.will.payload)); }
        if (opts.user) { flags |= 0x80; pl.push(...str(opts.user)); }
        if (opts.pass) { flags |= 0x40; pl.push(...str(opts.pass)); }
        ws.send(packet(0x10, [...str('MQTT'), 4, flags, 0, 30, ...pl]));
      };
      ws.onmessage = e => { const d = new Uint8Array(e.data), n = new Uint8Array(buf.length + d.length); n.set(buf); n.set(d, buf.length); buf = n; parse(); };
      ws.onclose = ws.onerror = () => { const was = alive; alive = false; clearInterval(pingT); buf = new Uint8Array(0); if (ws) { ws.onclose = ws.onerror = ws.onmessage = null; } ws = null; if (!closedByUs && self.onDown) self.onDown(was); };
    }
    function parse() {
      for (;;) {
        if (buf.length < 2) return;
        let mul = 1, len = 0, i = 1, b;
        do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128);
        if (buf.length < i + len) return;
        const type = buf[0] >> 4, flags = buf[0] & 15, body = buf.subarray(i, i + len);
        buf = buf.slice(i + len);
        if (type === 2) { if (body[1] === 0) { alive = true; clearInterval(pingT); pingT = setInterval(() => raw([0xc0, 0]), 20000); self.onUp && self.onUp(); } else { closedByUs = true; ws && ws.close(); self.onDown && self.onDown(false, 'abgelehnt'); } }
        else if (type === 3) {
          const tl = (body[0] << 8) | body[1], topic = dec.decode(body.subarray(2, 2 + tl));
          let off = 2 + tl; if ((flags >> 1) & 3) off += 2;
          if (self.onMessage) { try { self.onMessage(topic, dec.decode(body.subarray(off)), !!(flags & 1)); } catch (e) {} }
        }
      }
    }
    function raw(bytes) { if (ws && ws.readyState === 1) { try { ws.send(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)); return true; } catch (e) {} } return false; }
    self.open = open;
    self.close = () => { closedByUs = true; alive = false; clearInterval(pingT); if (ws) { raw([0xe0, 0]); try { ws.close(); } catch (e) {} } };
    self.subscribe = topic => { pid = (pid % 60000) + 1; raw(packet(0x82, [pid >> 8, pid & 255, ...str(topic), 0])); };
    self.publish = (topic, payload, retain) => alive && raw(packet(0x30 | (retain ? 1 : 0), [...str(topic), ...enc.encode(payload)]));
    return self;
  }

  function makeRoom() {
    const me = 'p' + Math.random().toString(36).slice(2, 10);
    const base = NET.base + 'w' + NET.world() + '/';
    const handlers = new Map(), peerCbs = [], connCbs = [];
    const peers = new Map(); // peer -> {peer, kind, sameTab, presence, updatedAt}
    const self = { peer: me, kind: 'viewer', sameTab: true, presence: {}, updatedAt: Date.now() };
    peers.set(me, self);
    let pubT = 0, lastPub = 0, dirtyP = false, backoff = 1500;
    const client = Mqtt({ url: NET.url, user: NET.user, pass: NET.pass, clientId: 'gh-' + me, will: { topic: base + 'p/' + me, payload: '' } });
    const fire = ch => { for (const cb of peerCbs) { try { cb(ch); } catch (e) {} } };
    const setConn = on => { NET.state = on ? 'online' : 'getrennt'; for (const [f] of connCbs) { try { f(on); } catch (e) {} } };
    function publishPresence() {
      clearTimeout(pubT); pubT = 0; dirtyP = false; lastPub = Date.now();
      client.publish(base + 'p/' + me, JSON.stringify(self.presence), true);
    }
    function schedule() {
      dirtyP = true; if (pubT) return;
      const wait = Math.max(0, 100 - (Date.now() - lastPub));
      pubT = setTimeout(publishPresence, wait);
    }
    client.onUp = () => { backoff = 1500; client.subscribe(base + '#'); publishPresence(); setConn(true); };
    client.onDown = () => {
      if (NET.state === 'online') setConn(false); else NET.state = 'getrennt';
      const gone = [...peers.values()].filter(p => p !== self); for (const p of gone) peers.delete(p.peer);
      if (gone.length) fire({ joined: [], updated: [], left: gone });
      setTimeout(() => { if (NET.enabled()) { NET.state = 'verbinde'; client.open(); } }, backoff); backoff = Math.min(30000, backoff * 1.7);
    };
    client.onMessage = (topic, payload, retained) => {
      const rest = topic.slice(base.length);
      if (rest.startsWith('p/')) {
        const id = rest.slice(2); if (!id || id === me) return;
        const old = peers.get(id);
        if (!payload) { if (old) { peers.delete(id); fire({ joined: [], updated: [], left: [old] }); } return; }
        let pr; try { pr = JSON.parse(payload); } catch (e) { return; }
        if (!pr || typeof pr !== 'object') return;
        const now = Date.now(), upd = retained ? now - 2000 : now;
        if (old) { old.presence = pr; old.updatedAt = upd; fire({ joined: [], updated: [old], left: [] }); }
        else { const p = { peer: id, kind: 'viewer', sameTab: false, presence: pr, updatedAt: upd }; peers.set(id, p); fire({ joined: [p], updated: [], left: [] }); }
      } else if (rest === 'e') {
        let m; try { m = JSON.parse(payload); } catch (e) { return; }
        if (!m || typeof m.t !== 'string' || typeof m.f !== 'string') return;
        const list = handlers.get(m.t); if (!list) return;
        const msg = { peer: m.f, data: m.d, sameTab: m.f === me, at: Date.now() };
        for (const h of list) { try { h(msg); } catch (e) {} }
      }
    };
    // Abgelaufene Mitspieler aufräumen, eigene Anwesenheit regelmäßig auffrischen
    setInterval(() => {
      const now = Date.now(), gone = [];
      for (const p of peers.values()) if (p !== self && now - p.updatedAt > 9000) { peers.delete(p.peer); gone.push(p); }
      if (gone.length) fire({ joined: [], updated: [], left: gone });
      if (client.connected() && now - lastPub > 2500) publishPresence();
    }, 1000);
    window.addEventListener('pagehide', () => { try { client.publish(base + 'p/' + me, '', true); } catch (e) {} });

    const room = {
      emit(topic, data) { client.publish(base + 'e', JSON.stringify({ f: me, t: topic, d: data })); return Promise.resolve(); },
      on(topic, fn) { if (!handlers.has(topic)) handlers.set(topic, []); handlers.get(topic).push(fn); return () => { const l = handlers.get(topic); const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); }; },
      presence(patch) {
        if (patch && typeof patch === 'object') for (const [k, v] of Object.entries(patch)) { if (v === null || v === undefined) delete self.presence[k]; else self.presence[k] = v; }
        self.updatedAt = Date.now(); schedule(); return Promise.resolve();
      },
      peers() { return [...peers.values()]; },
      onPeers(cb) { peerCbs.push(cb); try { cb({ joined: [...peers.values()], updated: [], left: [] }); } catch (e) {} return () => {}; },
      onConnection(onChange, onClose) { connCbs.push([onChange, onClose]); try { onChange(client.connected()); } catch (e) {} return () => {}; },
      net: NET,
    };
    NET.state = 'verbinde'; client.open();
    NET.room = room; NET.close = () => client.close();
    return room;
  }

  if (!window.claude) {
    window.claude = { use: name => Promise.resolve(name === 'room' && NET.enabled() ? makeRoom() : null) };
  }
})();
