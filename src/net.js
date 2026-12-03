/* ============ Networking: PeerJS (WebRTC) + BroadcastChannel fallback ============ */
const NET = (() => {
  const qs = new URLSearchParams(location.search);
  function peerOpts() {
    const sig = qs.get('signal'); // e.g. ?signal=localhost:9000 for self-hosted signaling
    const o = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } };
    if (sig) { const [h, p] = sig.split(':'); Object.assign(o, { host: h, port: +(p || 9000), path: '/', secure: location.protocol === 'https:' && h !== 'localhost' }); }
    return o;
  }
  const hasPeer = () => typeof Peer !== 'undefined' && !qs.has('nopeer') && !window.NL_PREVIEW;
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const mkCode = () => Array.from({ length: 4 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join('');

  class Host {
    constructor(handlers) {
      this.h = handlers; this.clients = new Map(); // cid -> {send, last, kind}
      this.code = store.get('hostcode', null) || mkCode();
      this.status = 'starting'; this.bc = null; this.peer = null;
      this.startBC(); this.startPeer();
      setInterval(() => this.heartbeat(), 2000);
    }
    startBC() {
      try {
        this.bc && this.bc.close(); this.bc = new BroadcastChannel('nl-' + this.code);
        this.bc.onmessage = e => {
          const m = e.data; if (!m || m.to !== 'host') return;
          if (m.d && m.d.t === 'ping') { this.bc.postMessage({ to: m.from, d: { t: 'pong' } }); return; }
          let c = this.clients.get(m.from);
          if (!c || c.kind !== 'bc') { c = { kind: 'bc', cid: m.from, send: d => this.bc.postMessage({ to: m.from, d }) }; this.clients.set(m.from, c); }
          c.last = now(); this.h.onMsg(m.from, m.d);
        };
      } catch (e) { }
    }
    startPeer(tries = 0) {
      if (!hasPeer()) { this.status = 'offline'; return; }
      try {
        this.peer && this.peer.destroy();
        const p = this.peer = new Peer('nebellicht-' + this.code, peerOpts());
        p.on('open', () => { this.status = 'online'; store.set('hostcode', this.code); this.h.onStatus && this.h.onStatus(); });
        p.on('error', err => {
          if (err.type === 'unavailable-id') { this.code = mkCode(); store.set('hostcode', null); this.startBC(); setTimeout(() => this.startPeer(tries + 1), 300); }
          else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(err.type)) { this.status = 'reconnecting'; this.h.onStatus && this.h.onStatus(); setTimeout(() => this.brokerRetry(tries + 1), Math.min(10000, 1500 * (tries + 1))); }
        });
        p.on('disconnected', () => { this.status = 'reconnecting'; this.h.onStatus && this.h.onStatus(); setTimeout(() => this.brokerRetry(1), 1500); });
        p.on('connection', conn => {
          conn.on('open', () => { });
          conn.on('data', d => {
            if (typeof d === 'string') try { d = JSON.parse(d); } catch (e) { return; }
            if (d.t === 'hello') {
              const prev = this.clients.get(d.cid); if (prev && prev.conn && prev.conn !== conn) try { prev.conn.close(); } catch (e) { }
              conn._cid = d.cid; this.clients.set(d.cid, { kind: 'peer', cid: d.cid, conn, send: x => { try { conn.open && conn.send(JSON.stringify(x)); } catch (e) { } }, last: now() });
            }
            const cid = conn._cid; if (!cid) return; const c = this.clients.get(cid); if (c) c.last = now();
            this.h.onMsg(cid, d);
          });
          conn.on('close', () => { if (conn._cid) { const c = this.clients.get(conn._cid); if (c && c.conn === conn) { this.clients.delete(conn._cid); this.h.onLeave(conn._cid); } } });
        });
      } catch (e) { this.status = 'offline'; }
    }
    // Only the signalling socket is lost: keep the peer (and every open phone connection) alive and just reconnect the socket.
    brokerRetry(tries) {
      const p = this.peer; if (!p) return this.startPeer(tries);
      if (p.open) { this.status = 'online'; this.h.onStatus && this.h.onStatus(); return; }
      if (!p.destroyed) { try { p.reconnect(); } catch (e) { } setTimeout(() => { if (this.peer === p && !p.open) this.brokerRetry(tries + 1); }, Math.min(15000, 2000 * tries)); return; }
      this.startPeer(tries);
    }
    heartbeat() {
      const t = now();
      for (const [cid, c] of this.clients) {
        c.send({ t: 'ping' });
        if (t - (c.last || t) > 25) { this.clients.delete(cid); this.h.onLeave(cid); }
      }
    }
    send(cid, d) { const c = this.clients.get(cid); if (c) c.send(d); }
    joinUrl() { return location.origin + location.pathname + '#join-' + this.code; }
    newCode() { this.code = mkCode(); store.set('hostcode', null); this.startBC(); this.startPeer(); }
  }

  class Client {
    constructor(code, handlers) {
      this.code = code.toUpperCase(); this.h = handlers; let tc = null; try { tc = sessionStorage.getItem('nl_tabcid'); if (!tc) { tc = uid(); sessionStorage.setItem('nl_tabcid', tc); } } catch (e) { tc = uid(); } this.cid = tc; // per tab: two tabs on one phone must not fight over one connection
      this.dev = store.get('dev', null) || uid(); store.set('dev', this.dev); this.dead = false;
      this.mode = null; this.conn = null; this.last = now(); this.connected = false; this.queue = [];
      this.tryBC();
      document.addEventListener('visibilitychange', () => { if (!document.hidden && this.mode && now() - this.last > 4) { this.connected = false; this.h.onStatus(false); this.reconnect(); } });
      setInterval(() => { if (!this.dead && this.connected && now() - this.last > 12) { this.connected = false; this.h.onStatus(false); this.reconnect(); } }, 1500);
    }
    tryBC() {
      let answered = false;
      try {
        this.bc = new BroadcastChannel('nl-' + this.code);
        this.bc.onmessage = e => {
          const m = e.data; if (!m || m.to !== this.cid) return;
          if (m.d.t === 'pong') { if (!answered) { answered = true; this.mode = 'bc'; this.opened(); } return; }
          this.recv(m.d);
        };
        this.bc.postMessage({ to: 'host', from: this.cid, d: { t: 'ping' } });
      } catch (e) { }
      setTimeout(() => { if (!answered) { try { this.bc && this.bc.close(); } catch (e) { } this.bc = null; this.connectPeer(); } }, 1200);
    }
    connectPeer(tries = 0) {
      if (!hasPeer()) { this.h.onError('Suche Tablet im selben Browser …'); setTimeout(() => this.tryBC(), 800); return; }
      this.mode = 'peer';
      const go = () => {
        const c = this.conn = this.peer.connect('nebellicht-' + this.code, { reliable: true, serialization: 'raw' });
        let ok = false;
        const to = setTimeout(() => { if (!ok) { try { c.close(); } catch (e) { } this.h.onError('Tablet antwortet nicht. Code prüfen? Neuer Versuch …'); setTimeout(() => go(), 2500); } }, 9000);
        c.on('open', () => { ok = true; clearTimeout(to); this.opened(); });
        c.on('data', d => { if (typeof d === 'string') try { d = JSON.parse(d); } catch (e) { return; } this.recv(d); });
        c.on('close', () => { if (this.conn === c) { this.connected = false; this.h.onStatus(false); setTimeout(() => this.reconnect(), 1000); } });
        c.on('error', () => { });
      };
      if (this.peer && !this.peer.destroyed && this.peer.open) { go(); return; }
      try { this.peer && this.peer.destroy(); } catch (e) { }
      this.peer = new Peer(undefined, peerOpts());
      this.peer.on('open', go);
      this.peer.on('disconnected', () => { const pp = this.peer; setTimeout(() => { try { if (pp && !pp.destroyed && !pp.open) pp.reconnect(); } catch (e) { } }, 1500); });
      this.peer.on('error', err => {
        if (err.type === 'peer-unavailable') { this.h.onError('Kein Spiel mit Code ' + this.code + ' gefunden. Läuft das Tablet?'); setTimeout(() => this.reconnect(), 3000); }
        else if (['network', 'server-error', 'socket-error', 'socket-closed', 'disconnected'].includes(err.type)) { if (this.connected) return; /* broker hiccup, data channel still fine */ this.h.onError('Netzwerkproblem, verbinde neu …'); setTimeout(() => this.connectPeer(tries + 1), 2500); }
      });
    }
    reconnect() { if (this.dead) return; if (this.mode === 'bc') { this.send({ t: 'hello', cid: this.cid, dev: this.dev, ...this.h.helloData() }); } else this.connectPeer(); }
    opened() { this.connected = true; this.last = now(); this.h.onStatus(true); this.send({ t: 'hello', cid: this.cid, dev: this.dev, ...this.h.helloData() }); }
    recv(d) { this.last = now(); if (d.t === 'dup') { this.dead = true; this.connected = false; try { this.conn && this.conn.close(); } catch (e) { } } if (d.t === 'ping') { this.send({ t: 'pong' }); return; } this.h.onMsg(d); }
    send(d) {
      if (this.mode === 'bc' && this.bc) this.bc.postMessage({ to: 'host', from: this.cid, d });
      else if (this.conn && this.conn.open) try { this.conn.send(JSON.stringify(d)); } catch (e) { }
    }
  }
  return { Host, Client, mkCode, qs };
})();
