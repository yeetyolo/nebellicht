/* ============ HOST: tablet game flow, board logic, rendering ============ */
const ITEMS = {
  leiter: { name: 'Leiter', price: 6, desc: '+3 Stockwerke Kletterhöhe beim Sprühen.', icon: '🪜' },
  scooter: { name: 'E-Scooter', price: 5, desc: '+3 Schritte auf deinen Wurf. Parken egal.', icon: '🛴' },
  navi: { name: 'Navi-App', price: 9, desc: 'Wähle deine Augenzahl (1–10).', icon: '📍' },
  doppel: { name: 'Doppel-Caps', price: 9, desc: 'Diesen Zug darfst du zwei Bilder sprühen.', icon: '🎨' },
  tausch: { name: 'Farbtausch', price: 12, desc: 'Geheim, im Zug eines anderen: Sein nächstes Bild wird in deiner Farbe gesprüht.', icon: '🔄', secret: true },
  tauben: { name: 'Taubenfutter', price: 7, desc: 'Geheim, im Zug eines anderen: Tauben ruinieren sein nächstes Bild.', icon: '🐦', secret: true },
  eimer: { name: 'Farbeimer', price: 9, desc: 'Jederzeit: Ein Eimer auf dem Tramdach färbt 5 Straßenecken in deiner Farbe.', icon: '🪣', secret: true },
  ball: { name: 'Farbball', price: 8, desc: 'Jederzeit: Ein Schuss, und der Bolzplatz leuchtet in deiner Farbe.', icon: '⚽', secret: true }
};
const CARDS = ITEMS;
const TEAMS = ['FC Kiez 04', 'SV Hafen 07'];
const NODE_INFO = {
  street: { name: 'Straße', icon: '•', hint: 'Nur ein Tag auf dem Asphalt (+1✦).' }, start: { name: 'Späti', icon: '🏪', hint: 'Späti am Eck: Dose aufs Haus.' },
  dose: { name: 'Dosenversteck', icon: '🥫', hint: 'Dosenversteck: +2 Dosen.' }, kohle: { name: 'Kohle', icon: '€', hint: 'Hier liegt Geld rum.' },
  item: { name: 'Hinterhof', icon: '🧥', hint: 'Hinterhof-Deal: ein Item.' }, shop: { name: 'Hitmarkt', icon: '🛒', hint: 'Hitmarkt: Dosen und Items kaufen.' },
  event: { name: 'Hit-Radio', icon: '📻', hint: 'Irgendwas passiert. Radio an.' }, cops: { name: 'Polizei', icon: '🚓', hint: 'Polizeistreife. Meistens harmlos.' },
  duel: { name: 'Beef', icon: '⚔️', hint: 'Beef: Duell um Dosen und Kohle.' }, tram: { name: 'Tram', icon: '🚋', hint: 'Tramhalt: fahr quer durch die Stadt.' }
};
const CLOUT_PRICE = 20;
const WEATHERS = ['klar', 'klar', 'regen', 'nebel', 'smog', 'klar', 'gewitter', 'regen'];
const W_NAME = { klar: 'Klar', regen: 'Nieselregen', nebel: 'Nebel', smog: 'Smog-Alarm', gewitter: 'Gewitter' };
const TOD_NAME = ['Nachmittag', 'Feierabend', 'Nacht', 'Tiefe Nacht', 'Morgengrauen'];
const TOD_CLOCK = [15 * 60 + 30, 19 * 60 + 30, 23 * 60, 26 * 60 + 30, 29 * 60 + 40];
const TRIVIA = [
  'In Hit gibt es mehr Spätis als Ampeln. Die Ampeln sind trotzdem öfter rot.', 'Tauben können bis zu 1.000 Gesichter unterscheiden. Sie merken sich vor allem, wer Pommes hat.',
  'Waschbären waschen ihr Essen nicht. Sie fühlen es nur sehr gründlich ab. Wie Menschen beim Gemüse im Supermarkt.', 'Ratten lachen, wenn man sie kitzelt. Im Ultraschallbereich. Also lachen sie dich vermutlich gerade aus.',
  'Tausendfüßler haben selten 1.000 Füße. Die Rekordhalterin hat 1.306. Sie kauft Socken im Großhandel.', 'Der Mops war mal ein Statussymbol chinesischer Kaiser. Heute: Statussymbol von Instagram.',
  'Kröten sind Umgangssprache für Geld, weil … niemand weiß es genau. Wie bei den meisten Finanzprodukten.', 'Füchse leben inzwischen in fast jeder Großstadt. Sie zahlen keine Miete. Respekt.',
  'LUMEN AG wurde 1998 gegründet und hat seitdem genau 0 Glühbirnen selbst gewechselt.', 'Hit-Radio sendet auf 66,6 MHz. Das ist keine echte Frequenz. Genau wie die Nachrichten.',
  'Der erste Döner in Hit wurde 1983 verkauft. Die Soße von damals wird angeblich immer noch verwendet.', 'Hit hat 14 Brücken, 3 Flüsse und 0 funktionierende Rolltreppen.',
  'Laut Statistik ist jede dritte Parkbank in Hit „nur kurz besetzt“. Seit 2009.', 'Die Hitmarkt-Kette verkauft 40 Sorten Chips und genau eine Sorte Gemüse: Chips-Gemüse.',
  'Pfandflaschen sind die stabilste Währung der Stadt. Der Kurs: 25 Cent. Seit Jahrzehnten.', 'Katzen schlafen etwa 15 Stunden am Tag. Die restlichen 9 Stunden urteilen sie über dich.'
];
const NEWS = [
  'LUMEN AG erhöht Lichtpreise um 12 %. Begründung: „Es ist dunkel.“', 'Bürgermeister Hahn kräht wieder um 5 Uhr. Anwohner fordern Schalldämpfer.', 'Taube klaut Croissant aus Café. Polizei: „Keine Spur. Nur Krümel.“',
  'Studie: 87 % der Ratten würden lieber in einer anderen Stadt wohnen. Die restlichen 13 % sind Immobilienmakler.', 'Neue Buslinie 66 fährt ab sofort pünktlich. Behauptet sie.', 'Waschbärbande eröffnet Second-Hand-Laden. Ware aus „verschiedenen Mülltonnen“.',
  'Wetter: Nachts dunkel. Tagsüber auch irgendwie.', 'Hitmarkt startet Sonderangebot: Zwei kaufen, zwei bezahlen.', 'Mops gewinnt Schönheitswettbewerb. Jury „konnte nicht anders“.',
  'Späti am Eck feiert 30 Jahre Öffnungszeit. Hat noch nie zugemacht.', 'Fuchs zieht in Penthouse. Nachbarn bemerken es erst am fehlenden Hühnchen.', 'Kröte wird Finanzberaterin: „Ich hab Kröten, du hast Kröten.“'
];
// table seats: 0 = bottom edge (default), 1 = right, 2 = top, 3 = left. Maps a direction as the player sees it to tablet space.
function seatRot(seat, x, y) { return seat === 1 ? [y, -x] : seat === 2 ? [-x, -y] : seat === 3 ? [-y, x] : [x, y]; }
const SEAT_ANG = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
function vib(p, pat) { if (p && !p.bot && HOST.net) HOST.net.send(p.cid, { t: 'vib', p: pat }); }
const wait = s => new Promise(r => setTimeout(r, s * 1000 / (HOST.fast || 1)));
const MO = { 'idle': 'idle' };

const INK2 = '#1c1b1a';
const HOST = {
  players: [], scene: 'boot', board: null, cam: { x: 1200, z: 750, zoom: .5 }, camT: { x: 1200, z: 750, zoom: .5 }, banners: [], seq: 1,
  round: 0, rounds: 10, mode: 30, cloutNode: null, mg: null, mgState: null, trans: 0, transDir: 0, shakeAmt: 0, fast: 1, ready: false, ticker: [], tickX: 0, clock: 0,
  async init() {
    this.glc = document.getElementById('gl'); this.cv = document.getElementById('cv'); this.c = this.cv.getContext('2d'); this.initTouch();
    if (NET.qs.has('fast')) this.fast = +NET.qs.get('fast') || 4; if (NET.qs.has('teams')) this.teams = true;
    window.addEventListener('resize', () => this.resize()); this.resize();
    Audio.onDj = (txt, st) => { if (this.ticker) { this.ticker.push('📻 ' + txt); if (this.ticker.length > 14) this.ticker.shift(); } }; this.net = new NET.Host({ onMsg: (cid, d) => this.onMsg(cid, d), onLeave: cid => this.onLeave(cid), onStatus: () => LOBBY.render() });
    this.scene = 'boot'; this.last = performance.now(); requestAnimationFrame(t => this.loop(t));
    if (!R3.init(this.glc, { low: NET.qs.has('low') })) { this.fatal = 'Dein Browser kann kein WebGL2. Bitte Chrome, Edge oder Safari (aktuell) verwenden.'; return; }
    const at = await ATLAS.build(); R3.uploadAtlas(at); AV.build(); PROPS.build(); LIFE.build(); DICE.build();
    this.board = CITY.init(); this.ready = true; this.overview(true);
    this.ticker = shuffle(NEWS).slice(0, 6); CITY.onStory(t => { if (this.scene === 'board') this.news(t); }); this.scene = 'title'; LOBBY.render(); if (this.onReady) this.onReady();
  },
  resize() { const d = Math.min(window.devicePixelRatio || 1, 2); this.dpr = d; this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.cv.style.width = innerWidth + 'px'; this.cv.style.height = innerHeight + 'px'; if (R3.ok) R3.resize(innerWidth, innerHeight); },
  get cw() { return innerWidth; }, get ch() { return innerHeight; },
  initTouch() {
    const cv = this.cv, P = new Map(); let g = null; let lastTap = 0;
    const ok = () => this.scene === 'board' || this.scene === 'final';
    const start = () => { const c = this.userCam || { x: this.cam.x, z: this.cam.z, zoom: this.cam.zoom }; const pts = [...P.values()]; const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length; const d = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0; g = { cx, cy, d, x: c.x, z: c.z, zoom: c.zoom }; this.userCam = { x: c.x, z: c.z, zoom: c.zoom, t: now(), down: true }; };
    const clampU = u => { const o = this.overviewZ(); u.zoom = clamp(u.zoom, o * .85, o * 4); u.x = clamp(u.x, 0, CITY.W); u.z = clamp(u.z, 0, CITY.H); };
    cv.addEventListener('pointerdown', e => { if (!ok()) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (er) { } start(); const t = now(); if (P.size === 1 && t - lastTap < .3) { this.userCam = null; g = null; } lastTap = t; });
    cv.addEventListener('pointermove', e => { if (!P.has(e.pointerId) || !g || !this.userCam) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); const pts = [...P.values()]; const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length; const U = this.userCam;
      if (pts.length > 1 && g.d > 10) { const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y); U.zoom = g.zoom * d / g.d; }
      U.x = g.x - (cx - g.cx) / U.zoom; U.z = g.z - (cy - g.cy) / U.zoom; clampU(U); U.t = now(); });
    const end = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (this.userCam) { this.userCam.t = now(); this.userCam.down = P.size > 0; } if (P.size) start(); else g = null; if (this.userCam && P.size) this.userCam.down = true; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', e => { if (!ok()) return; e.preventDefault(); const c = this.userCam || { x: this.cam.x, z: this.cam.z, zoom: this.cam.zoom }; const U = this.userCam = { ...c, t: now(), down: false }; U.zoom *= Math.exp(-e.deltaY * .0015); clampU(U); }, { passive: false });
  },
  // adaptive render resolution: keep ~30-60 fps on tablets with big high-dpi screens
  autoQuality(raw) {
    if (!R3.ok || NET.qs.has('noauto')) return; const Q = this.q || (this.q = { avg: 16, t: 0, cap: 1 });
    if (raw > 0 && raw < .5) Q.avg = Q.avg * .93 + raw * 1000 * .07; Q.t += raw;
    const px = (R3.cw * R3.dpr) * (R3.ch * R3.dpr); Q.cap = Math.min(1, Math.sqrt(2.4e6 / Math.max(1, px)));
    if (!Q.init) { Q.init = 1; R3.setScale(Q.cap); }
    if (Q.t < 1.5) return; Q.t = 0; let s = R3.scale;
    if (Q.avg > 26 && s > .5) s = Math.max(.5, s * .87); else if (Q.avg < 15 && s < Q.cap) s = Math.min(Q.cap, s * 1.08); else return;
    if (Math.abs(s - R3.scale) > .01) R3.setScale(s);
  },
  overviewZ() { return Math.min(this.cw / 2500, (this.ch - 40) / 1560); },
  focus(x, z, zk = 2.6) { this.camT = { x, z: z - 20, zoom: this.overviewZ() * zk }; },
  overview(snap) { this.camT = { x: CITY.W / 2, z: CITY.H / 2 - 10, zoom: this.overviewZ() }; if (snap) this.cam = { ...this.camT }; },
  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a); },
  pickCloutNodeOld(exclude) { const cands = this.board.nodes.filter(n => ['plus', 'event', 'minus', 'card'].includes(n.type) && n.id !== exclude && !this.players.some(p => p.node === n.id) && n.next.length === 1); return pick(cands).id; },
  news(s) { this.ticker.push(s); if (this.ticker.length > 14) this.ticker.shift(); this.toastQ = this.toastQ || []; this.toastQ.push(s); if (this.toastQ.length > 3) this.toastQ.shift(); },
  /* ---------- networking ---------- */
  onMsg(cid, d) {
    let p = this.players.find(p => p.cid === cid);
    if (d.t === 'hello') {
      if (d.v !== BUILD && BUILD.indexOf('BUILD') < 0) { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Neue Version vom Spiel! Bitte die Seite neu laden (oben nach unten ziehen oder ⟳ tippen). Dein Name und deine Figur bleiben.' } }); this.net.send(cid, { t: 'reload', v: BUILD }); return; }
      // same phone, new tab: hand the player over, retire the old tab
      if (!p && d.dev) { const q = this.players.find(q => q.dev === d.dev && q.cid); if (q) { const old = q.cid; this.net.send(old, { t: 'ui', ui: { type: 'msg', text: 'Das Spiel läuft jetzt in einem anderen Tab. Diesen Tab kannst du schließen.' } }); this.net.send(old, { t: 'dup' }); q.cid = cid; p = q; } }
      if (!p) {
        if (this.scene === 'lobby' || this.scene === 'title' || this.scene === 'boot') {
          if (this.players.length >= 8) { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Voll. 8 Leute sind genug für eine Stadt.' } }); return; }
          p = this.addPlayer({ cid, av: d.av ? AV.sanitize(d.av) : null }); p.dev = d.dev || null; Audio.sfx.pop();
        } else { this.offerClaim(cid, d); return; }
      }
      if (d.ua) p.ua = String(d.ua).slice(0, 120); if (d.seat != null) p.seat = (d.seat | 0) & 3; p.connected = true; p.uiStr = null; this.pushUI(p); LOBBY.render(); return;
    }
    if (!p && d.t === 'in' && d.a === 'pick' && this.claims && this.claims[cid]) { const lost = this.claims[cid]; const q = lost[d.i]; delete this.claims[cid]; if (q && !q.connected) { q.cid = cid; q.connected = true; q.uiStr = null; if (this.claims[cid + '_dev']) q.dev = this.claims[cid + '_dev']; this.pushUI(q); FX.float && FX.float(LW / 2, 160, `${q.name} ist wieder da`, '#1c1b1a', 34); MENU.render(); } else this.offerClaim(cid, {}); return; }
    if (!p) return;
    if (d.t === 'pong') return;
    if (d.t === 'ax') { let x = +d.x || 0, y = +d.y || 0; const ct = this.mg && this.mg.def && this.mg.def.ctrl; if (p.seat && ['stick', 'paint', 'shoot', 'brawl', 'tilt'].includes(ct)) { const r = seatRot(p.seat, x, y); x = r[0]; y = r[1]; } p.ax = { x, y, f: d.f ? 1 : 0, b: d.b ? 1 : 0 }; return; }
    if (d.t === 'pt') { p.pt = { x: clamp(+d.x || 0, -.3, 1.3), y: clamp(+d.y || 0, -.3, 1.3), on: !!d.on, m: d.m === 'touch' ? 'touch' : 'gyro', src: String(d.src || '').slice(0, 20), t: performance.now() }; if (d.hold != null) p.ptHold = !!d.hold; return; }
    if (d.t !== 'in') return;
    if (d.a === 'seat') { p.seat = (d.seat | 0) & 3; LOBBY.render(); this.pushUI(p); return; }
    if (d.a === 'av' && (this.scene === 'lobby' || this.scene === 'title')) { p.av = AV.sanitize(d.av); p.name = p.av.name; p.ready = !!d.ready; LOBBY.render(); this.pushUI(p); return; }
    if (d.a === 'preview' && this.route && this.route.p === p && !this.route.go) { this.route.sel = clamp(d.i | 0, 0, this.route.opts.length - 1); return; }
    if (d.a === 'secret') { this.useSecret(p, String(d.id)); return; }
    if (d.a === 'emote') { p.emote = { k: String(d.k || '').slice(0, 4), t: 0 }; return; }
    if (d.a === 'mgready' && this.mgState) { this.mgState.ready.add(p.id); this.pushUI(p); return; }
    if (d.a === 'shake' && this.dice && this.dice.p === p) { this.dice.shake = Math.min(1, (this.dice.shake || 0) + .4); if (!this.dice.rat || performance.now() - this.dice.rat > 900) { this.dice.rat = performance.now(); Audio.sfx.rattle(); } return; }
    if (this.scene === 'mg' && this.mg && this.mg.inst && this.mgState && this.mgState.phase === 'play' && this.mg.players.includes(p)) { this.mg.inst.input(p, d); return; }
    if (p.pending && (d.k == null || d.k === p.pending.k)) { const r = p.pending.resolve; p.pending = null; r(d); }
  },
  offerClaim(cid, d) {
    const lost = this.players.filter(q => !q.bot && !q.connected);
    if (!lost.length) { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Hier läuft schon eine Runde und alle sind verbunden. Hol dir ein Getränk und schau aufs Tablet.' } }); return; }
    this.claims = this.claims || {}; this.claims[cid] = lost; if (d.dev) this.claims[cid + '_dev'] = d.dev;
    this.net.send(cid, { t: 'ui', ui: { type: 'list', k: 'claim', kick: 'Wieder rein', title: 'Wer bist du?', text: 'Diese Spieler haben gerade keine Verbindung. Tipp auf dich, dann geht es weiter.', options: lost.map((q, i) => ({ i, icon: '↩', label: q.name, tag: 'getrennt', col: q.col })) } });
  },
  onLeave(cid) { const p = this.players.find(p => p.cid === cid); if (p) { p.connected = false; LOBBY.render(); } },
  addPlayer({ cid = null, bot = false, av = null }) {
    const used = new Set(this.players.map(p => p.av && p.av.name)); const preset = AV.PRESETS.find(pr => !used.has(pr.name)) || AV.PRESETS[0];
    const cols = new Set(this.players.map(p => p.col)); let col = 0; while (cols.has(col)) col++;
    const a = av || AV.sanitize(preset); const st = this.board ? this.board.start : { x: 1500, z: 1200, id: 0 };
    const p = { id: this.players.length, cid, bot, connected: !bot, av: a, name: a.name, col, ready: bot, kohle: 10, clout: 0, cards: [], node: st.id, pos: { x: st.x, z: st.z, hop: 0 }, mgWins: 0, maxKohle: 10, red: 0, anchor: false, ax: { x: 0, y: 0, f: 0 }, ui: null, pending: null, seed: rnd(10), ry: 0 };
    this.players.push(p); return p;
  },
  removePlayer(p) { this.players = this.players.filter(q => q !== p); this.players.forEach((q, i) => q.id = i); if (p.cid) this.net.send(p.cid, { t: 'ui', ui: { type: 'msg', text: 'Du wurdest aus der Lobby geworfen. Kein Drama.' } }); LOBBY.render(); },
  me(p) { return { name: p.name, av: p.av, col: this.running && this.teamMode ? this.paintCol(p.id) : p.col, kohle: p.kohle, clout: p.clout, dosen: p.dosen || 0, cards: p.cards.filter(c => ITEMS[c]).map(c => ({ id: c, ...ITEMS[c] })), rank: this.rankOf(p), round: this.round, rounds: this.rounds, n: this.players.length }; },
  rankOf(p) { return this.standings().findIndex(q => q === p) + 1; },
  standings() { return this.players.slice().sort((a, b) => this.score(b) - this.score(a) || (b.dosen || 0) - (a.dosen || 0) || b.kohle - a.kohle); },
  uiFor(p) {
    if (p.pending) return p.pending.ui;
    if (this.scene === 'lobby' || this.scene === 'title' || this.scene === 'boot') return { type: 'creator', ready: p.ready };
    if (this.scene === 'mg' && this.mgState) {
      const ms = this.mgState, part = this.mg.players.includes(p);
      if (ms.phase === 'count' && part && this.mg.inst) { const u = this.mg.inst.ui(p); return Object.assign({}, u, { k: 'cd' + (u.k ?? ''), cdHint: true }); }
      if (ms.phase === 'intro' || ms.phase === 'count') return { type: 'mgintro', name: this.mg.def.name, howto: this.mg.def.howto, ctrl: this.mg.def.ctrl, gest: this.mg.def.gest || [], ready: ms.ready.has(p.id), part, duel: !!this.mg.opt.duel };
      if (ms.phase === 'play' && part && this.mg.inst) return this.mg.inst.ui(p);
      if (ms.phase === 'result' && ms.res) { const g = ms.res.gain[p.id]; return { type: 'result', place: ms.res.place[p.id], gain: g, dosen: (ms.res.dz || {})[p.id] || 0, part, n: this.mg.players.length }; }
      return { type: 'wait', text: part ? 'Gleich geht’s los …' : 'Zuschauen. Anfeuern. Lästern.', sub: this.mg.def.name };
    }
    if (this.scene === 'final') return { type: 'wait', text: 'Siegerehrung läuft …', sub: 'Schau aufs Tablet.' };
    const cur = this.curPlayer; const secrets = this.running && this.scene === 'board' ? p.cards.filter(c => ITEMS[c] && ITEMS[c].secret).map(c => ({ id: c, ...ITEMS[c], usable: this.secretOK(p, c) })) : []; return { type: 'wait', text: cur && cur !== p ? cur.name + ' ist dran' : 'Schau aufs Tablet', sub: this.round ? `Runde ${this.round} von ${this.rounds}` + (this.teamMode ? ' · ' + TEAMS[p.team] : '') : '', feed: this.feed.slice(-4), emotes: true, secrets };
  },
  feed: [],
  pushUI(p, force) { if (!p || p.bot || !p.cid) return; const ui = this.uiFor(p); ui.me = this.me(p); const s = JSON.stringify(ui); if (!force && s === p.uiStr) return; p.uiStr = s; this.net.send(p.cid, { t: 'ui', ui }); },
  pushAll() { this.players.forEach(p => this.pushUI(p)); },
  notify(s) { this.feed.push(s); if (this.feed.length > 8) this.feed.shift(); this.pushAll(); },
  ask(p, ui, botFn, timeout = 45) {
    const k = this.seq++; ui.k = k;
    return new Promise(res => {
      let done = false; const fin = v => { if (done) return; done = true; p.pending = null; this.pushUI(p); res(v); };
      p.pending = { k, ui, resolve: fin }; this.pushUI(p);
      if (p.bot || !p.connected) setTimeout(() => fin(botFn()), (p.bot ? rnd(700, 1500) : 400) / this.fast);
      else setTimeout(() => fin(botFn()), timeout * 1000);
    });
  },
  banner(title, sub = '', dur = 2.2, col = '#fff', kind = '') { this.banners.push({ title, sub, t: 0, dur: dur / this.fast, col, kind }); return wait(dur); },
  radio(text, dur = 3) { return this.banner('HIT-RADIO 66,6', text, dur, '#fff', 'radio'); },
  /* ---------- game flow ---------- */
  async startGame(arcadeId) {
    if (this.running || !this.ready) return; this.running = true; Audio.init(); FX.clear(); LOBBY.hide();
    const n = this.players.length;
    this.rounds = Math.max(3, Math.round(this.mode * 60 / (n * 38 + 85)));
    if (NET.qs.has('rounds')) this.rounds = +NET.qs.get('rounds');
    const st = this.board.start; this.players.forEach(p => { Object.assign(p, { kohle: 8, clout: 0, dosen: 4, bonus: 0, cards: ['leiter'], node: st.id, pos: { x: st.x + rnd(-10, 10), z: st.z + rnd(-10, 10), hop: 0 }, mgWins: 0, maxKohle: 8, red: 0, overs: 0, bestPiece: 0, team: -1 }); });
    for (const s of this.board.spots) { s.owner = -1; s.cov = 0; s.pts = 0; s.under = null; } for (const nd of this.board.nodes) nd.owner = -1;
    this.teamMode = this.teams && n >= 4 && !arcadeId;
    if (this.teamMode) { shuffle(this.players).forEach((p, i) => p.team = i % 2); this.teamCol = [0, 1].map(t => this.players.find(p => p.team === t).col); }
    this.feed = []; this.stats = { mgPlayed: [] }; this.recount();
    if (arcadeId) { await this.arcade(arcadeId); this.running = false; return; }
    this.scene = 'board'; this.pushAll(); Audio.music('chill');
    await this.storyIntro();
    this.order = shuffle(this.players);
    if (this.teamMode) await this.banner('Zwei Crews, zwei Vereine', TEAMS.map((t, i) => `${t}: ${this.players.filter(p => p.team === i).map(p => p.name).join(' & ')}`).join('   ·   '), 3.6);
    await this.banner('Reihenfolge', this.order.map(p => p.name).join('  →  '), 3);
    for (this.round = 1; this.round <= this.rounds; this.round++) {
      await this.roundStart();
      for (const p of this.order) { this.curPlayer = p; this.pushAll(); await this.turn(p); }
      this.curPlayer = null; this.pushAll();
      CITY.S.blackout = 0;
      await this.minigameRound();
    }
    await this.finale();
    this.running = false;
  },
  async storyIntro() {
    const st = this.story = { i: 0, t: 0 }; const names = this.players.map(p => p.name).join(', ');
    const pages = [
      { t: 'Willkommen in HIT.', s: 'Hier ist Hit-Radio auf 66,6. Guten Abend, Hit! Die Stadt, in der die Laternen einem Konzern gehören und die Ratten eine Gewerkschaft haben.', f: [1200, 1250, 2.2] },
      { t: 'GRAU IN GRAU', s: 'LUMEN AG hat die Farbe verboten. Zu teuer, sagen sie. Die Stadt ist so grau wie ein Montag. Aber eure Dosen leuchten im Dunkeln.', f: [1200, 750, 2.6] },
      { t: 'Euer „Plan“', s: `${names}. Würfeln, laufen, klettern, sprühen. Je höher ihr kommt, desto mehr leuchtet eure Fassade. Übermalt euch gegenseitig. Wer nach ${this.rounds} Runden am meisten Glow hat, bekommt den LUMEN-Turm.`, f: null }
    ];
    for (let i = 0; i < pages.length; i++) {
      st.i = i; st.t = 0; st.page = pages[i];
      if (pages[i].f) this.focus(pages[i].f[0], pages[i].f[1], pages[i].f[2]); else { const n = this.board.start; this.focus(n.x, n.z, 2.6); }
      const t0 = now(); st.skip = false; while (now() - t0 < 8 / this.fast && !st.skip) await wait(.1);
    }
    this.story = null; this.overview(); await wait(1);
  },
  async roundStart() {
    const S = CITY.S; const finale = this.round > this.rounds - 2 && this.rounds >= 4;
    const tod = (this.round - 1) % 5; this.tod = tod; S.tod = Math.floor((this.round - 1) / 5) * 5 + tod; if (this.round === 1) S.todT = S.tod; this.clock = TOD_CLOCK[tod];
    const w = this.round === 1 ? 'klar' : finale && Math.random() < .5 ? 'gewitter' : pick(WEATHERS); CITY.setWeather(w); this.weather = w;
    Audio.music(tod === 3 ? 'night' : tod === 0 ? 'day' : 'chill'); Audio.amb(w === 'regen' || w === 'gewitter' ? .8 : .45);
    this.overview();
    await this.banner(`Runde ${this.round} / ${this.rounds}`, `${TOD_NAME[tod]} · ${this.clockStr()} · ${W_NAME[w]}${tod >= 2 && tod <= 3 ? ' · Nachtschicht: Dosenverstecke geben doppelt' : ''}`, 2.6);
    if (finale && !this.finaleAnnounced) {
      this.finaleAnnounced = true; Audio.music('tense');
      await this.banner('LAST CALL', 'Die letzten 2 Runden. Der LUMEN-Turm ist offen zum Besprühen (12 Glow). Jede Landung gibt eine Extra-Dose.', 3.6, '#ff5a6a');
      const last = this.standings().slice(-1)[0]; last.dosen += 3; this.giveItem(last, pick(['tausch', 'eimer', 'leiter']));
      this.focus(last.pos.x, last.pos.z, 2.6); await this.radio(`Mitleidspaket für ${last.name}: 3 Dosen und ein Item. Nicht weinen, sprühen.`, 3.2);
    }
  },
  clockStr() { const m = Math.floor(this.clock) % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  mult() { return (this.tod === 2 || this.tod === 3 ? 2 : 1); },
  giveItem(p, c) { if (p.cards.length >= 4) { p.dosen += 1; FX.float(...this.scr(p), 'Taschen voll: +1 Dose', '#fff', 30); return false; } p.cards.push(c); return true; },
  scr(p, y = 70) { return R3.project(p.pos.x, y, p.pos.z, [p.pos.x, p.pos.z]); },
  /* ---------- graffiti scoring ---------- */
  key(p) { return this.teamMode ? 't' + p.team : 'p' + p.id; },
  ownerKey(id) { const q = this.players[id]; return q ? this.key(q) : ''; },
  paintCol(id) { const q = this.players[id]; if (!q) return 0; return this.teamMode ? this.teamCol[q.team] : q.col; },
  recount() {
    const B = this.board; for (const p of this.players) p.clout = p.bonus || 0;
    for (const s of B.spots) { if (s.owner >= 0 && this.players[s.owner]) this.players[s.owner].clout += s.pts; if (s.under && this.players[s.under.owner] && s.owner >= 0) this.players[s.under.owner].clout += s.under.pts; }
    for (const n of B.nodes) if (n.owner >= 0 && this.players[n.owner]) this.players[n.owner].clout += 1;
    if (this.teamMode) { this.teamGlow = [0, 0]; for (const p of this.players) this.teamGlow[p.team] += p.clout; }
  },
  score(p) { return this.teamMode ? this.teamGlow[p.team] * 1000 + p.clout : p.clout; },
  leaderKey() { const st = this.standings(); if (st.length < 2 || this.score(st[0]) === this.score(st[1]) && !this.teamMode) return null; if (this.teamMode && this.teamGlow[0] === this.teamGlow[1]) return null; return this.key(st[0]); },
  reach(climb, mod) { return 2 + climb * 2 + (mod && mod.leiter ? 3 : 0); },
  spotCost(s, p) { let c = s.land ? 3 : s.v <= 3 ? 1 : s.v <= 7 ? 2 : 3; if (s.owner >= 0 && this.ownerKey(s.owner) !== this.key(p) && this.ownerKey(s.owner) !== this.leaderKey()) c += 1; return c; },
  spotPts(s, reach) { const cov = Math.min(s.st, reach); return { cov, pts: Math.max(1, Math.round(s.v * cov / s.st)) }; },
  paintOpts(p, n, climb, mod) {
    const B = this.board; const ids = new Set(n.spots || []); for (const m of n.next) for (const id of (B.nodes[m].spots || [])) ids.add(id);
    const out = []; const R = this.reach(climb, mod);
    for (const id of ids) { const s = B.spots[id]; if (s.name === 'LUMEN-Turm' && !this.finaleAnnounced) continue; const { cov, pts } = this.spotPts(s, R); const mine = s.owner >= 0 && this.ownerKey(s.owner) === this.key(p); const cost = this.spotCost(s, p);
      const lead = s.owner >= 0 && this.ownerKey(s.owner) === this.leaderKey(); const beats = s.owner < 0 || (!mine && (pts > s.pts || (pts === s.pts && lead))) || (mine && pts > s.pts); out.push({ s, cov, pts, cost, mine, ok: beats && cost <= p.dosen, beats, gain: mine ? pts - s.pts : pts }); }
    return out.sort((a, b) => b.ok - a.ok || b.gain - a.gain);
  },
  nodeScore(p, n, climb, mod) {
    const best = this.paintOpts(p, n, climb, mod).filter(o => o.ok)[0]; let sc = best ? best.gain + (best.s.owner >= 0 && !best.mine ? best.s.pts * .6 : 0) : 0;
    sc += { dose: 3.2, kohle: 1.5, item: 2.2, tram: 1.8, shop: p.kohle >= 6 ? 1.6 : 0, event: 1, cops: -.6, duel: .5, start: 1, street: 0 }[n.type] || 0;
    if (n.owner < 0 || this.ownerKey(n.owner) !== this.key(p)) sc += .7; if (!best && p.dosen < 2 && n.type === 'dose') sc += 3;
    return { sc, best };
  },
  routes(p, R, mod) {
    const N = this.board.nodes; const s0 = N[p.node]; const dist = new Map([[s0.id, 0]]), par = new Map(), first = new Map(); const q = [s0.id];
    while (q.length) { const c = q.shift(); const d = dist.get(c); if (d >= R) continue; for (const m of shuffle(N[c].next.slice())) { if (dist.has(m)) continue; dist.set(m, d + 1); par.set(m, c); first.set(m, c === s0.id ? m : first.get(c)); q.push(m); } }
    const cands = []; for (const [id, d] of dist) { if (!d) continue; const climb = R - d; const { sc, best } = this.nodeScore(p, N[id], climb, mod); cands.push({ id, d, climb, sc: sc + d * .02, best, first: first.get(id) }); }
    cands.sort((a, b) => b.sc - a.sc); const opts = []; const usedF = new Set(); const far = (a, b) => Math.hypot(N[a.id].x - N[b.id].x, N[a.id].z - N[b.id].z) > 110;
    for (const c of cands) { if (opts.length >= 4) break; if (usedF.has(c.first)) continue; usedF.add(c.first); opts.push(c); }
    const maxD = Math.max(...cands.map(c => c.d)); const fr = cands.find(c => c.d === maxD && opts.every(o => far(o, c))); if (fr) opts.push(fr);
    for (const c of cands) { if (opts.length >= 5) break; if (!opts.includes(c) && opts.every(o => far(o, c))) opts.push(c); }
    for (const o of opts) { const path = [o.id]; let c = o.id; while (par.has(c)) { c = par.get(c); path.unshift(c); } o.path = path; }
    const ang = o => Math.atan2(N[o.id].z - s0.z, N[o.id].x - s0.x); opts.sort((a, b) => ang(a) - ang(b));
    return opts;
  },
  /* ---------- turn ---------- */
  async turn(p) {
    const B = this.board, N = B.nodes; this.focus(p.pos.x, p.pos.z, 2.6); Audio.sfx.ding(); vib(p, [80, 60, 80]); this.turnMods = {};
    await this.banner(`${p.name} ist dran`, (this.teamMode ? TEAMS[p.team] + ' · ' : '') + (p.bot ? `${AV.speciesName(p.av)} · Computer` : `${AV.speciesName(p.av)} · Schau aufs Handy`), 1.5, pRGBs(this.paintCol(p.id)));
    const mod = { dice: 1, plus: 0, exact: 0, leiter: false, doppel: false }; this.curMod = mod; let used = false;
    while (true) {
      const usable = p.cards.map((c, i) => ({ i, id: c, ...ITEMS[c], usable: !used && (!ITEMS[c].secret || c === 'eimer' || c === 'ball'), passive: ITEMS[c].secret && c !== 'eimer' && c !== 'ball' }));
      const r = await this.ask(p, { type: 'turn', cards: usable }, () => this.botItem(p, used));
      if (r && r.a === 'card' && !used) { const ci = r.i | 0, id = p.cards[ci]; if (!id) continue; const I = ITEMS[id]; if (I.secret && id !== 'eimer' && id !== 'ball') continue; p.cards.splice(ci, 1); used = true; Audio.sfx.card(); await this.useItem(p, id, mod); continue; }
      break;
    }
    let total; const dice = [];
    if (mod.exact) dice.push(mod.exact);
    else {
      this.dice = { p, v: 0, rolling: true, t: 0, q: Q.norm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 1]), w: [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], shake: .6 }; Audio.sfx.rattle();
      const r = await this.ask(p, { type: 'roll', label: 'Würfeln · Weite oder Höhe', n: 0 }, () => ({ a: 'roll', v: irnd(1, 10) }), 40);
      let v = clamp((r && r.v) | 0, 1, 10); if (!r || !r.v) v = irnd(1, 10);
      this.dice.rolling = false; this.dice.v = v; this.dice.land = { t: 0, from: this.dice.q.slice(), to: DICE.quatFor(v, rnd(TAU)) }; Audio.sfx.diceStop(); vib(p, [60]);
      dice.push(v); await wait(1.1);
    }
    total = dice[0] + mod.plus; this.dice = null;
    if (mod.plus) await this.banner(`${total} Schritte`, `${dice[0]} + ${mod.plus}`, 1.1);
    // route choice with live preview on the tablet
    const opts = this.routes(p, total, mod);
    const T = { p, opts, sel: 0, total }; this.route = T; this.fitRoute(T);
    const ui = () => ({ type: 'list', kick: `Wurf ${total} · Weit laufen oder hoch klettern`, title: 'Wohin?', confirm: 'Los, hier lang!', sel: T.sel, options: opts.map((o, i) => this.routeOpt(p, o, i)) });
    const r = await this.ask(p, ui(), () => { let bi = 0; opts.forEach((o, i) => { if (o.sc > opts[bi].sc) bi = i; }); T.sel = bi; return { a: 'pick', i: bi }; }, 60);
    const ch = opts[clamp((r && r.i >= 0 ? r.i : T.sel) | 0, 0, opts.length - 1)]; T.sel = opts.indexOf(ch); T.go = true; await wait(.5);
    // walk
    this.steps = ch.path.length - 1; this.focus(p.pos.x, p.pos.z, 2.4);
    for (let i = 1; i < ch.path.length; i++) { await this.hop(p, ch.path[i]); this.steps--; T.walked = i; }
    this.route = null; this.steps = 0;
    await this.land(p, ch.climb, mod);
    p.maxKohle = Math.max(p.maxKohle, p.kohle); this.clock += irnd(8, 25); this.recount(); this.pushAll(); await wait(.5);
  },
  fitRoute(T) { const N = this.board.nodes; const xs = [T.p.pos.x], zs = [T.p.pos.z]; for (const o of T.opts) { xs.push(N[o.id].x); zs.push(N[o.id].z); } const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); const zk = Math.min(this.cw / (x1 - x0 + 360), (this.ch - 220) / (z1 - z0 + 300)); this.camT = { x: (x0 + x1) / 2, z: (z0 + z1) / 2 - 10, zoom: clamp(zk, this.overviewZ(), this.overviewZ() * 3) }; },
  routeOpt(p, o, i) {
    const N = this.board.nodes, n = N[o.id], s0 = N[o.path[0]]; const dir = this.dirName(s0, n); const R = this.reach(o.climb, this.curMod);
    const icon = o.best ? '🎨' : NODE_INFO[n.type].icon; let sub;
    if (o.best) sub = `${o.best.s.name}: Stock ${o.best.cov}/${o.best.s.st} · +${o.best.pts}✦ · ${o.best.cost} 🥫${o.best.s.owner >= 0 && !o.best.mine ? ' · übermalt ' + this.players[o.best.s.owner].name : ''}`;
    else sub = NODE_INFO[n.type].hint;
    return { i, icon, label: `${'①②③④⑤⑥'[i]} ${dir} · ${o.d} Schritte`, tag: `Klettern ${o.climb}`, sub: (o.best && n.type !== 'street' ? NODE_INFO[n.type].name + ' · ' : '') + sub };
  },
  dirName(a, b) { const dx = b.x - a.x, dz = b.z - a.z; const ang = Math.atan2(dz, dx); const names = ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten']; return names[(Math.round(ang / (Math.PI / 4)) + 8) % 8]; },
  botItem(p, used) { if (used) return { a: 'roll' }; for (let i = 0; i < p.cards.length; i++) { const c = p.cards[i]; if (ITEMS[c].secret && c !== 'eimer' && c !== 'ball') continue; if (Math.random() < .5) return { a: 'card', i }; } return { a: 'roll' }; },
  async pickTarget(p, title) {
    const others = this.players.filter(q => q !== p && (!this.teamMode || q.team !== p.team)); if (!others.length) return this.players.find(q => q !== p);
    const r = await this.ask(p, { type: 'target', title, options: others.map(q => ({ id: q.id, name: q.name, av: q.av, col: q.col, kohle: q.kohle, clout: q.clout })) }, () => ({ a: 'target', id: this.standings().find(q => others.includes(q)).id }));
    return this.players[r.id] && others.includes(this.players[r.id]) ? this.players[r.id] : others[0];
  },
  async useItem(p, id, mod) {
    const C = ITEMS[id]; await this.banner(`${C.icon}  ${C.name}`, `${p.name}: ${C.desc}`, 1.7);
    if (id === 'scooter') mod.plus += 3; if (id === 'leiter') mod.leiter = true; if (id === 'doppel') mod.doppel = true;
    if (id === 'navi') { const r = await this.ask(p, { type: 'number10', title: 'Wie viele Schritte?' }, () => ({ a: 'num', v: irnd(3, 10) })); mod.exact = clamp(r.v | 0, 1, 10); }
    if (id === 'eimer') this.bucket(p); if (id === 'ball') this.ballShot(p);
    this.curMod = mod; this.focus(p.pos.x, p.pos.z, 2.6); this.pushAll();
  },
  // secret items, usable from the wait screen during other players' turns
  secretOK(p, id) { const cur = this.curPlayer; if (!this.running || this.scene !== 'board' || !ITEMS[id] || !ITEMS[id].secret) return false; if (id === 'tausch' || id === 'tauben') return !!(cur && cur !== p && this.turnMods && !this.turnMods[id] && (!this.teamMode || cur.team !== p.team)); return true; },
  useSecret(p, id) {
    const i = p.cards.indexOf(id); if (i < 0 || !this.secretOK(p, id)) return; p.cards.splice(i, 1); vib(p, [40, 30, 40]);
    if (id === 'tausch') { this.turnMods.tausch = p; this.news('Irgendwer hat gerade heimlich Farbe getauscht. Hit-Radio weiß nichts. Offiziell.'); }
    if (id === 'tauben') { this.turnMods.tauben = p; Audio.sfx.flap(); this.news('Ungewöhnlich viele Tauben sammeln sich. Die Stadt hält den Atem an.'); }
    if (id === 'eimer') this.bucket(p); if (id === 'ball') this.ballShot(p);
    this.recount(); this.pushAll();
  },
  bucket(p) { const N = this.board.nodes; const k = this.key(p); const tl = N.filter(n => n.tramLine && (n.owner < 0 || this.ownerKey(n.owner) !== k)); const pool = tl.length >= 4 ? tl : N.filter(n => n.owner < 0); shuffle(pool).slice(0, 5).forEach(n => { n.owner = p.id; n.fresh = 1; }); Audio.sfx.tram(); this.news(`Ein Farbeimer auf dem Tramdach der HitVG. Fünf Haltestellen leuchten jetzt in ${p.name}s Farbe. Die HitVG: „Sieht doch gut aus.“`); this.recount(); },
  ballShot(p) { const s = this.board.spots.find(s => s.name === 'Bolzplatz'); if (!s) return; s.owner = p.id; s.cov = s.st; s.pts = s.v; s.fresh = 1; Audio.sfx.bump(); this.news(`Farbball! ${p.name} drischt einen Ball voller Farbe auf den Bolzplatz. ${pick(TEAMS)} spricht von Vandalismus und Kunst gleichzeitig.`); this.recount(); },
  async hop(p, nid) {
    const n = this.board.nodes[nid]; const T = .26 / this.fast; p.ry = Math.atan2(n.x - p.pos.x, n.z - p.pos.z); p.node = nid;
    p.anim = { fx: p.pos.x, fz: p.pos.z, tx: n.x, tz: n.z, t0: now(), T }; Audio.sfx.hop();
    await new Promise(res => setTimeout(res, T * 1000 + 10));
    p.anim = null; p.pos.x = n.x; p.pos.z = n.z; p.pos.hop = 0;
  },
  async shop(p) {
    const items = [{ id: 'dosen3', name: '3 Dosen', price: 6, desc: 'Leuchtfarbe, garantiert nicht genehmigt.', icon: '🥫' }].concat(Object.entries(ITEMS).map(([id, c]) => ({ id, name: c.name, price: c.price, desc: c.desc, icon: c.icon })));
    this.focus(p.pos.x, p.pos.z, 3);
    const deal = pick(['Heute: 0 % Rabatt auf alles!', 'Neu: Dosen mit Dosengeschmack.', 'Kassiererin Krähe sagt: „Na?“', 'Pfandannahme defekt seit 2014.']);
    if (p.bot) { for (let k = 0; k < 2; k++) { const want = p.dosen < 4 && p.kohle >= 6 ? items[0] : pick(items.filter(i => i.id !== 'dosen3' && i.price <= p.kohle - 2 && p.cards.length < 4)); if (!want || Math.random() < .25) break; p.kohle -= want.price; if (want.id === 'dosen3') p.dosen += 3; else p.cards.push(want.id); Audio.sfx.coin(); await this.banner('🛒  Hitmarkt', `${p.name} kauft ${want.icon} ${want.name}. ${deal}`, 1.6); } return; }
    await this.banner('🛒  Hitmarkt', deal, 1.2);
    for (let k = 0; k < 3; k++) {
      const r = await this.ask(p, { type: 'shop', items, canBuy: true, title: 'Hitmarkt', deal }, () => ({ a: 'leave' }), 40);
      if (r.a !== 'buy') return; const it = items.find(i => i.id === r.id); if (!it || it.price > p.kohle) return; if (it.id !== 'dosen3' && p.cards.length >= 4) continue;
      p.kohle -= it.price; if (it.id === 'dosen3') p.dosen += 3; else p.cards.push(it.id); Audio.sfx.coin(); FX.float(...this.scr(p), `${it.icon} ${it.name}`, '#fff', 30); this.pushUI(p, true);
    }
  },
  tagNode(p, n) { if (n.owner >= 0 && this.ownerKey(n.owner) === this.key(p)) return; n.owner = p.id; n.fresh = 1; Audio.sfx.spray(); },
  async land(p, climb, mod) {
    let n = this.board.nodes[p.node]; const m = this.mult(); const [sx, sy] = this.scr(p); this.focus(p.pos.x, p.pos.z, 2.8); this.landNode = n; setTimeout(() => { if (this.landNode === n) this.landNode = null; }, 2600 / this.fast);
    const cash = v => { vib(p, v >= 0 ? [30, 30, 30] : [220]); p.kohle = Math.max(0, p.kohle + v); FX.float(sx, sy - 30, (v >= 0 ? '+' : '−') + Math.abs(v) + ' €', v >= 0 ? '#bfffc8' : '#ff8a8a', 46); if (v > 0) { Audio.sfx.coin(); vib(p, [40]); } else if (v < 0) { Audio.sfx.bad(); vib(p, [250]); } };
    const cans = v => { p.dosen = Math.max(0, p.dosen + v); FX.float(sx, sy - 60, (v >= 0 ? '+' : '−') + Math.abs(v) + ' 🥫', v >= 0 ? '#bfffc8' : '#ff8a8a', 40); if (v > 0) { Audio.sfx.spray(); vib(p, [40]); } };
    this.tagNode(p, n);
    if (this.finaleAnnounced) cans(1);
    switch (n.type) {
      case 'dose': await this.banner('Dosenversteck', pick(['Hinter dem Stromkasten. Wie immer.', 'Im Blumenkübel vom Ordnungsamt. Ironisch.', 'Unter einer Bank, neben einem Kaugummi von 2009.', 'Die Ratte vom Kanal 3 hat sie aufbewahrt. Sie will nichts dafür. Noch.']), 1.6); cans(2 * m); break;
      case 'kohle': { const v = irnd(4, 7); await this.banner(pick(['Pfandautomat', 'Gully-Fund', 'Trinkgeld']), pick(['Er funktioniert! Ein Wunder.', 'Ein Zehner im Gully. Ein bisschen nass.', 'Ein Tourist hält dich für Kunst und zahlt.']), 1.5); cash(v); break; }
      case 'start': await this.banner('Späti am Eck', 'Der Besitzer kennt dich. Eine Dose aufs Haus, weil er dich mag. Oder Mitleid.', 1.6); cans(1); cash(2); break;
      case 'item': { const c = pick(['leiter', 'scooter', 'navi', 'doppel', 'tausch', 'tauben', 'eimer', 'ball']); Audio.sfx.card(); if (this.giveItem(p, c)) await this.banner(`Hinterhof-Deal: ${ITEMS[c].icon} ${ITEMS[c].name}`, `Ein Typ im Trenchcoat steckt ${p.name} etwas zu.${ITEMS[c].secret ? ' Geheim. Nicht rumzeigen.' : ' ' + ITEMS[c].desc}`, 2.2); break; }
      case 'shop': await this.shop(p); break;
      case 'cops': await this.cops(p, cans, cash); break;
      case 'duel': await this.duel(p); break;
      case 'event': await this.event(p, cash, cans); break;
      case 'tram': { const nn = await this.tram(p); if (nn) { n = nn; this.tagNode(p, n); } break; }
    }
    this.recount(); this.pushAll();
    await this.paint(p, n, climb, mod);
    if (mod.doppel && p.dosen > 0) await this.paint(p, n, climb, mod, true);
  },
  async paint(p, n, climb, mod, second) {
    const opts = this.paintOpts(p, n, climb, mod).slice(0, 6); if (!opts.length) return;
    if (!opts.some(o => o.ok)) { if (!second) await this.banner('Nichts zu holen', p.dosen < 1 ? `${p.name} hat keine Dosen mehr. Hitmarkt, Dosenverstecke oder Minispiele helfen.` : 'Hier kommt man nicht hoch genug, um was zu übermalen.', 1.8); return; }
    this.paintSel = { p, opts, sel: 0 }; const fo = opts[0].s; this.focus(fo.cx, fo.cz, 2.6);
    const ui = { type: 'list', kick: `Kletterhöhe ${this.reach(climb, mod)} Stockwerke · ${p.dosen} 🥫`, title: second ? 'Noch ein Bild?' : 'Was sprühst du?', confirm: 'Sprühen!', skip: 'Lieber nicht', sel: 0,
      options: opts.map((o, i) => ({ i, off: !o.ok, icon: o.s.land ? '🏛️' : o.s.st >= 6 ? '🏢' : '🧱', col: o.s.owner >= 0 ? this.paintCol(o.s.owner) : null, label: o.s.name, tag: `+${o.pts}✦ · ${o.cost} 🥫`, sub: `Stock ${o.cov} von ${o.s.st}${o.s.owner >= 0 ? (o.mine ? ' · schon deins (' + o.s.pts + '✦)' : ` · gehört ${this.players[o.s.owner].name} (${o.s.pts}✦)${o.beats ? '' : ' · zu hoch für dich'}`) : ' · noch grau'}` })) };
    const r = await this.ask(p, ui, () => { const i = opts.findIndex(o => o.ok); return { a: 'pick', i }; }, 60);
    this.paintSel = null; const o = opts[r && r.i >= 0 ? r.i : -1]; if (!o || !o.ok) return;
    const s = o.s; p.dosen -= o.cost; this.focus(s.cx, s.cz, 2.8);
    if (this.turnMods.tauben) { const t = this.turnMods.tauben; this.turnMods.tauben = null; Audio.sfx.flap(); this.pigeons = { s, t: 0 }; await this.banner('🐦  TAUBENFUTTER!', `${t.name} hat Futter gestreut. 40 Tauben landen auf ${p.name}s Leiter. Das Bild ist ruiniert, die Dosen sind weg.`, 3, '#ffd36b'); this.pigeons = null; this.news(`${t.name} und 40 Tauben sabotieren ${p.name}. Die Tauben bestreiten alles.`); return; }
    let painter = p; if (this.turnMods.tausch) { painter = this.turnMods.tausch; this.turnMods.tausch = null; }
    const prev = s.owner; if (prev >= 0 && this.ownerKey(prev) !== this.key(painter)) s.under = { owner: prev, cov: s.cov, pts: Math.max(1, Math.round(s.pts * .25)) }; else if (prev < 0) s.under = null; s.owner = painter.id; s.cov = o.cov; s.pts = o.pts; s.fresh = 1; s.sprayT = 0; Audio.sfx.spray(); setTimeout(() => Audio.sfx.spray(), 300); vib(p, [30, 30, 30, 30, 120]);
    if (prev >= 0 && this.ownerKey(prev) !== this.key(painter)) painter.overs++; painter.bestPiece = Math.max(painter.bestPiece, o.pts);
    const [sx, sy] = R3.project(s.cx, s.h * .6, s.cz, [s.cx, s.cz]); FX.burst(sx, sy, 40, pRGBs(this.paintCol(painter.id)), 380, 1.1, 9, 300); this.flashCol = AV.rgb(this.paintCol(painter.id)); this.flashT = .5;
    this.recount();
    if (painter !== p) { await this.banner('🔄  FARBTAUSCH!', `${p.name} sprüht ${s.name}, aber die Farbe ist plötzlich die von ${painter.name}. +${o.pts}✦ für ${painter.name}.`, 3, pRGBs(this.paintCol(painter.id))); this.news(`Farbtausch-Skandal: ${p.name} sprüht für ${painter.name}. Ungewollt.`); return; }
    await this.banner(prev >= 0 && this.ownerKey(prev) !== this.key(p) ? `ÜBERMALT: ${s.name}` : s.name, `${p.name} kommt bis Stock ${o.cov} von ${s.st}. +${o.pts} Glow.${prev >= 0 && this.ownerKey(prev) !== this.key(p) ? ` Sorry, ${this.players[prev].name}.` : ''}`, 2.2, pRGBs(this.paintCol(p.id)));
    if (prev >= 0 && this.ownerKey(prev) !== this.key(p)) { vib(this.players[prev], [200]); this.news(`${p.name} übermalt ${this.players[prev].name}s ${s.name}. Kunstkritiker: „Besser.“`); }
    else if (s.land) this.news(`${p.name} hat ${s.name} besprüht. LUMEN prüft rechtliche Schritte und ein Like.`);
  },
  async tram(p) {
    const stops = this.board.tramStops.filter(n => n.id !== p.node); if (!stops.length) return null;
    const r = await this.ask(p, { type: 'list', kick: 'HitVG Linie 6 · Ticket 2 €', title: 'Wohin mit der Tram?', options: stops.map((n, i) => ({ i, icon: '🚋', label: `Halt ${n.seg || CITY.DISTRICTS[n.dist]}`, tag: CITY.DISTRICTS[n.dist], sub: (n.spots || []).length + ' Wände in der Nähe' })), skip: 'Zu Fuß ist auch schön' }, () => ({ a: 'pick', i: irnd(0, stops.length - 1) }));
    if (!r || r.i < 0) return null; const to = stops[clamp(r.i | 0, 0, stops.length - 1)];
    if (p.kohle >= 2) p.kohle -= 2; else if (Math.random() < .5) { await this.banner('Kontrolle!', `${p.name} fährt schwarz. Der Kontrolleur ist eine Krähe und nimmt eine Dose als Pfand.`, 2); p.dosen = Math.max(0, p.dosen - 1); }
    Audio.sfx.tram(); this.whirl = { p, t: 0 }; await this.banner('HitVG Linie 6', `${p.name} fährt bis ${CITY.DISTRICTS[to.dist]}. Bitte nicht an die Türen lehnen. Oder doch.`, 1.8, '#ffd84a');
    p.node = to.id; p.pos = { x: to.x, z: to.z, hop: 0 }; this.whirl = null; this.focus(to.x, to.z, 2.8); await wait(.8); return to;
  },
  async cops(p, cans, cash) {
    Audio.sfx.siren(); const e = irnd(0, 3);
    if (e === 0) { await this.radio(`Zwei Polizisten fragen ${p.name} nach dem Weg zum Revier. ${p.name} zeigt ihn ihnen. Sie bedanken sich und geben 2 € Finderlohn.`, 3); cash(2); }
    if (e === 1) { await this.radio(`Kontrolle! Wachtmeister Dachs beschlagnahmt eine Dose. Er wollte schon immer mal sprühen. Man sieht ihn später an einer Wand.`, 3); cans(-1); }
    if (e === 2) { await this.radio(`Die Polizei hält ${p.name}s Spraydose für ein Deo. „Riecht gut“, sagt sie, und geht.`, 3); }
    if (e === 3) { await this.radio(`Polizeihund Bello ist ${p.name}s größter Fan. Er bringt eine Dose, die er gefunden hat. Gute Hund.`, 3); cans(1); }
  },
  async event(p, cash, cans) {
    const e = pick(['racc', 'viral', 'pfand', 'taxi', 'influ', 'blackout', 'pigeon', 'weather', 'clean', 'derby', 'rain', 'geld', 'geld']); Audio.sfx.radio();
    const o = pick(this.players.filter(q => q !== p)) || p;
    if (e === 'racc') { const v = Math.min(p.dosen, 1); await this.radio(`Waschbär-Überfall! Ein Waschbär mit Sonnenbrille klaut ${p.name} eine Dose und verliert sie bei ${o.name}.`); p.dosen -= v; o.dosen += v; }
    if (e === 'viral') { await this.radio(`${p.name} ist viral! Ein Video, wie ${p.name} an einer Fassade hängt: 2 Millionen Views. +6 Kohle.`); cash(6); }
    if (e === 'pfand') { await this.radio('Pfandflaschen-Regen! Nach einem Festival liegen überall Flaschen. Alle +3 Kohle.'); this.players.forEach(q => { q.kohle += 3; vib(q, [40]); }); Audio.sfx.coin(); }
    if (e === 'taxi') { const tgt = pick(this.board.nodes.filter(n => n.type === 'dose')); await this.radio(`Ein Schwarztaxi bringt ${p.name} zu einem Dosenversteck in ${CITY.DISTRICTS[tgt.dist]}. Kostet nur ein bisschen Würde.`); p.node = tgt.id; p.pos = { x: tgt.x, z: tgt.z, hop: 0 }; this.focus(tgt.x, tgt.z, 2.8); this.tagNode(p, tgt); cans(2); await wait(1); }
    if (e === 'influ') { const c = pick(Object.keys(ITEMS)); await this.radio(`Influencer-Deal! ${p.name} bekommt ${ITEMS[c].icon} ${ITEMS[c].name} von einer Marke, die es nächste Woche nicht mehr gibt.`); this.giveItem(p, c); }
    if (e === 'blackout') { CITY.S.blackout = 1; Audio.sfx.power(); await this.radio('Stromausfall! LUMEN hat die eigene Stromrechnung vergessen. Bis Rundenende leuchten nur noch eure Bilder. Alle +1 Dose.', 3.4); this.players.forEach(q => q.dosen += 1); }
    if (e === 'pigeon') { Audio.sfx.flap(); await this.radio(`Eine Taube hat ${p.name} getroffen. Das bringt Glück, sagt man. Also: +3 Kohle. Und ein Fleck.`); cash(3); }
    if (e === 'weather') { const w = pick(['regen', 'nebel', 'klar', 'gewitter', 'smog'].filter(x => x !== this.weather)); CITY.setWeather(w); this.weather = w; await this.radio(`Wetterumschwung: ${W_NAME[w]}. Unser Meteorologe hat gewürfelt. Alle +2 Kohle.`); this.players.forEach(q => q.kohle += 2); }
    if (e === 'clean') { const lk = this.leaderKey(); const vic = this.board.spots.filter(s => s.owner >= 0 && this.ownerKey(s.owner) === lk).sort((a, b) => b.pts - a.pts)[0];
      if (vic) { const vp = this.players[vic.owner]; vic.owner = -1; vic.pts = 0; vic.cov = 0; vic.under = null; this.focus(vic.cx, vic.cz, 2.6); Audio.sfx.bad(); await this.radio(`Die Stadtreinigung „Krähe & Söhne“ schrubbt ${vp.name}s ${vic.name} grau. Wer vorne liegt, fällt auf.`, 3.2); this.recount(); }
      else { await this.radio('Die Stadtreinigung hat heute frei. Sie streikt für mehr Grau.'); } }
    if (e === 'derby') { await this.radio(`Derby-Tag! ${TEAMS[0]} gegen ${TEAMS[1]}. Die Fans sprühen vor Freude: ${p.name} bekommt 2 Dosen aus der Kurve.`, 3); cans(2); }
    if (e === 'geld' && this.players.length > 1) {
      await this.radio('Hit-Radio Gewinnspiel: „Von wem hättet ihr am liebsten Geld?“ Alle wählen geheim auf dem Handy. Jede Stimme zieht dem Gewählten 2 Kohle ab.', 3.4);
      const picks = await Promise.all(this.players.map(q => { const others = this.players.filter(o => o !== q); return this.ask(q, { type: 'target', title: 'Von wem hättest du am liebsten Geld?', options: others.map(o => ({ id: o.id, name: o.name, av: o.av, col: o.col, kohle: o.kohle, clout: o.clout })) }, () => ({ a: 'target', id: (Math.random() < .6 ? others.slice().sort((x, y) => y.kohle - x.kohle)[0] : pick(others)).id }), 25).then(r => ({ q, id: r && r.id })); }));
      const cnt = new Map(); for (const { q, id } of picks) { const v = this.players.find(o => o.id === id); if (!v || v === q) continue; const take = Math.min(2, v.kohle); v.kohle -= take; q.kohle += take; cnt.set(v, (cnt.get(v) || 0) + 1); vib(v, [200, 60, 200]); }
      const ranked = [...cnt.entries()].sort((a, b) => b[1] - a[1]); Audio.sfx.coin();
      if (ranked.length) { const [top, n] = ranked[0]; await this.banner('DIE STADT HAT GEWÄHLT', ranked.map(([v, c]) => `${v.name} ${c}×`).join(' · ') + ` · ${top.name} ist offenbar ${n > 1 ? 'sehr ' : ''}beliebt. Bei Dieben.`, 3.6, '#ffd77a'); this.news(`${top.name} wurde ${n}× ausgewählt. Hit-Radio dementiert jede Verantwortung.`); }
    }
    if (e === 'rain') { CITY.setWeather('regen'); this.weather = 'regen'; await this.radio(`Regen! Frische Farbe läuft. ${p.name}s Hose auch. Ein Trostpflaster: +2 Kohle.`); cash(2); }
    this.news(pick(NEWS));
  },
  async duel(p) {
    const others = this.players.filter(q => q !== p && (!this.teamMode || q.team !== p.team)); if (!others.length) return;
    await this.banner('BEEF!', `${p.name} sucht Streit. Einsatz: 2 Dosen und 5 Kohle.`, 1.8, '#ff6bd0');
    const o = await this.pickTarget(p, 'Mit wem hast du Beef?');
    const off = store.get('mgoff', []); const dl = MG.list.filter(m => m.duel && !off.includes(m.id)); const id = pick((dl.length ? dl : MG.list.filter(m => m.duel)).map(m => m.id)); const res = await this.playMG(id, [p, o], { duel: true, rounds: 3 });
    const win = res.order[0].length === 1 ? this.players[res.order[0][0]] : null;
    if (win) { const lose = win === p ? o : p; const d = Math.min(2, lose.dosen), v = Math.min(5, lose.kohle); lose.dosen -= d; win.dosen += d; lose.kohle -= v; win.kohle += v; this.news(`${win.name} gewinnt Beef gegen ${lose.name}. Diss-Track folgt.`); await this.banner(`${win.name} gewinnt den Beef`, `+${d} Dosen und +${v} Kohle von ${lose.name}.`, 2.4, pRGBs(win.col)); }
    else await this.banner('Unentschieden', 'Beide gehen nach Hause und posten was Passiv-Aggressives.', 2);
  },
  async minigameRound() {
    const n = this.players.length; this.bag = this.bag && this.bag.length ? this.bag : (() => { const off = store.get('mgoff', []); let l = MG.list.filter(m => n >= m.minP && !m.duelOnly && !m.hidden && !m.lab && !off.includes(m.id)); if (!l.length) l = MG.list.filter(m => n >= m.minP && !m.duelOnly && !m.hidden); return shuffle(l.map(m => m.id)); })();
    const id = this.bag.pop(); this.overview();
    this.roulette = { t: 0, items: shuffle(MG.list.filter(m => !m.duelOnly && !m.lab)), target: MG.get(id), stop: 3.2 / this.fast }; Audio.sfx.dice();
    await wait(4.2); this.roulette = null;
    await this.playMG(id, this.players);
  },
  async arcade(id) { this.scene = 'board'; this.arcadeMode = true; await this.playMG(id, this.players); this.arcadeMode = false; this.scene = 'lobby'; LOBBY.show(); this.pushAll(); Audio.music('chill'); },
  async transition(mid) { this.transDir = 1; this.trans = 0; this.trivia = pick(TRIVIA); Audio.sfx.whoosh(); await wait(.7); mid(); await wait(.9); this.transDir = -1; await wait(.7); this.transDir = 0; this.trans = 0; },
  async playMG(id, players, opt = {}) {
    const def = MG.get(id); FX.clear();
    await this.transition(() => { this.scene = 'mg'; this.mg = { def, players, inst: def.create(players, opt), opt }; this.mgState = { phase: 'intro', t: 0, ready: new Set(), cd: 0 }; players.forEach(p => { p.ax = { x: 0, y: 0, f: 0 }; }); this.pushAll(); });
    Audio.music('party');
    const t0 = now(); while (now() - t0 < 30 / this.fast) { const humans = players.filter(p => !p.bot && p.connected); players.filter(p => p.bot || !p.connected).forEach(p => this.mgState.ready.add(p.id)); this.pushAll(); if (humans.every(p => this.mgState.ready.has(p.id)) && now() - t0 > 3.5 / this.fast) break; await wait(.25); }
    this.mgState.phase = 'count'; this.mgState.cd = ''; this.mgState.t = 0; this.pushAll(); players.forEach(p => vib(p, [40, 40, 40]));
    await wait(2.2);
    for (const s of ['3', '2', '1']) { this.mgState.cd = s; this.mgState.t = 0; Audio.sfx.count(); players.forEach(p => vib(p, [30])); await wait(.9); }
    this.mgState.cd = 'LOS'; Audio.sfx.go(); players.forEach(p => vib(p, [120]));
    this.mgState.phase = 'play'; this.mgState.t = 0; if (this.mg.inst.start) this.mg.inst.start(); this.pushAll();
    await new Promise(res => { this.mgDone = res; });
    this.mgState.phase = 'end'; this.mgState.t = 0; Audio.sfx.fanfare(); await wait(1.6);
    const r = this.mg.inst.result(); const gain = {}, place = {}; const rew = opt.duel ? [0, 0] : [6, 4, 2, 1, 1, 1, 1, 1];
    let pl = 0; r.order.forEach(gr => { gr.forEach(pid => { place[pid] = pl + 1; gain[pid] = r.payout ? r.payout[pid] : (rew[pl] ?? 1); }); pl += gr.length; });
    const dz = {}; if (!this.arcadeMode && !opt.duel) for (const p of players) { dz[p.id] = [3, 2, 1][place[p.id] - 1] || 0; p.dosen = (p.dosen || 0) + dz[p.id]; }
    if (!this.arcadeMode) { for (const p of players) { p.kohle += gain[p.id] || 0; p.maxKohle = Math.max(p.maxKohle, p.kohle); } if (!opt.duel) r.order[0].forEach(pid => this.players[pid].mgWins++); }
    if (r.records) this.saveRecords(r.records);
    this.mgState.phase = 'result'; this.mgState.res = { ...r, gain, place, dz }; this.mgState.t = 0; this.pushAll();
    players.forEach(p => vib(p, place[p.id] === 1 ? [80, 40, 80, 40, 240] : [60]));
    await wait(6.5);
    await this.transition(() => { this.scene = 'board'; this.mg = null; this.mgState = null; FX.clear(); this.pushAll(); });
    Audio.music(this.tod === 3 ? 'night' : 'chill');
    return r;
  },
  async finale() {
    this.scene = 'final'; this.pushAll(); const S = CITY.S; S.tod = Math.floor(S.tod / 5) * 5 + 3; CITY.setWeather('klar'); Audio.music('night');
    this.focus(1200, 750, 2);
    await this.radio('Letzte Sendung heute. Zeit für die Preise, die niemand wollte, aber alle brauchen.', 3.2);
    const awards = [{ name: 'Minispiel-Profi', why: 'die meisten Minispiel-Siege', key: p => p.mgWins }, { name: 'Größtes Werk', why: 'das hellste einzelne Bild', key: p => p.bestPiece }, { name: 'Übermaler', why: 'die meisten übermalten Bilder', key: p => p.overs }];
    for (const a of awards) { const best = Math.max(...this.players.map(a.key)); const ws = this.players.filter(p => a.key(p) === best && best > 0); if (!ws.length) continue; ws.forEach(w => w.bonus += 3); this.recount(); this.focus(ws[0].pos.x, ws[0].pos.z, 2.8); Audio.sfx.star(); ws.forEach(w => vib(w, [80, 40, 160])); await this.banner(a.name, `${ws.map(w => w.name).join(' & ')}: für ${a.why}. +3 Glow`, 3.2); }
    // the whole city lights up: show the map
    this.overview(); await this.banner('So sieht Hit jetzt aus', this.teamMode ? `${TEAMS[0]}: ${this.teamGlow[0]} Glow  ·  ${TEAMS[1]}: ${this.teamGlow[1]} Glow` : this.standings().map(p => `${p.name} ${p.clout}`).join('  ·  '), 4);
    const st = this.standings(); const win = st[0]; this.winner = win; const wcol = this.paintCol(win.id);
    // everyone walks to the plaza
    this.players.forEach((p, i) => { const a = i / this.players.length * TAU; p.pos = { x: 1200 + Math.cos(a) * 120, z: 750 + 190 + Math.sin(a) * 30, hop: 0 }; p.ry = Math.PI; });
    this.focus(1200, 820, 3.4); await wait(1.2); await this.banner(this.teamMode ? 'Den LUMEN-Turm bekommt der Verein …' : 'Den Schlüssel zum LUMEN-Turm bekommt …', '', 2.6);
    S.towerCol = AV.rgb(wcol); const t0 = now(); const lt = setInterval(() => { S.towerOn = clamp((now() - t0) / 2, 0, 1); if (S.towerOn >= 1) clearInterval(lt); }, 50);
    Audio.sfx.fanfare(); FX.confetti(innerWidth / 2, innerHeight / 3, 160); this.players.forEach(p => vib(p, (this.teamMode ? p.team === win.team : p === win) ? [100, 50, 100, 50, 400] : [100]));
    this.focus(1200, 750, 1.6);
    if (this.teamMode) await this.banner(TEAMS[win.team], `${this.players.filter(p => p.team === win.team).map(p => p.name).join(' & ')} · ${this.teamGlow[win.team]} Glow · Hit leuchtet in euren Vereinsfarben.`, 4.5, pRGBs(wcol));
    else await this.banner(`${win.name}`, `${win.clout} Glow · ${win.dosen} Dosen übrig · Hit leuchtet in deiner Farbe.`, 4.5, pRGBs(wcol));
    this.overview(); S.tod = Math.floor(S.tod / 5) * 5 + 4;
    this.saveGame(st); this.podium = { t: 0, st }; this.pushAll(); Audio.music('party');
    await wait(12); this.podium = null; S.towerOn = 0;
    this.scene = 'lobby'; this.round = 0; this.finaleAnnounced = false; this.winner = null; this.players.forEach(p => p.ready = p.bot); LOBBY.show(); this.pushAll();
  },
  saveGame(st) {
    const hof = store.get('hof2', { games: [], records: {}, wins: {} });
    hof.games.unshift({ d: new Date().toISOString().slice(0, 10), mode: this.mode, rounds: this.rounds, res: st.map(p => ({ n: p.name, s: p.clout, m: p.kohle, bot: p.bot, t: this.teamMode ? TEAMS[p.team] : null })) }); hof.games = hof.games.slice(0, 20);
    if (!st[0].bot) hof.wins[st[0].name] = (hof.wins[st[0].name] || 0) + 1; store.set('hof2', hof);
  },
  saveRecords(recs) {
    const hof = store.get('hof2', { games: [], records: {}, wins: {} });
    for (const r of recs) { if (r.p.bot) continue; const cur = hof.records[r.key]; if (!cur || (r.low ? r.v < cur.v : r.v > cur.v)) { hof.records[r.key] = { v: r.v, n: r.p.name, label: r.label, d: new Date().toISOString().slice(0, 10) }; FX.float(innerWidth / 2, innerHeight / 2, `NEUER REKORD: ${r.p.name}`, '#fff', 50); Audio.sfx.star(); } }
    store.set('hof2', hof);
  },
  /* ---------- loop ---------- */
  loop(ts) {
    const raw = (ts - this.last) / 1000; const dt = Math.min(.05, raw) * (this.fast > 1 ? Math.min(this.fast, 3) : 1); this.last = ts;
    this.autoQuality(raw);
    try { this.update(dt); this.draw(); } catch (e) { console.error(e); }
    requestAnimationFrame(t => this.loop(t));
  },
  update(dt) {
    if (this.paused) return;
    if (!this.ready) return;
    FX.update(dt); this.tickX += dt; if (this.toast) { this.toast.t += dt; if (this.toast.t > 7) this.toast = null; } if (!this.toast && this.toastQ && this.toastQ.length) { this.toast = { s: this.toastQ.shift(), t: 0 }; Audio.sfx.radio(); } if (this.scene === 'board' && this.tickX > 45) { this.tickX = 0; this.news(pick(NEWS)); }
    if (this.scene !== 'mg') CITY.update(dt, this.scene === 'board' || this.scene === 'final' ? this.players : []);
    const U = this.userCam, uOn = U && (this.scene === 'board' || this.scene === 'final') && (U.down || now() - U.t < 8);
    if (uOn) { this.camT = { x: U.x, z: U.z, zoom: U.zoom }; } else if (U) this.userCam = null;
    const k = Math.min(1, dt * (uOn && U.down ? 14 : 2.4)); this.cam.x = lerp(this.cam.x, this.camT.x, k); this.cam.z = lerp(this.cam.z, this.camT.z, k); this.cam.zoom = lerp(this.cam.zoom, this.camT.zoom, k);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 1.5); this.flashT = Math.max(0, (this.flashT || 0) - dt);
    this.banners.forEach(b => b.t += dt); this.banners = this.banners.filter(b => b.t < b.dur + .4);
    if (this.transDir) this.trans = clamp(this.trans + dt / .7, 0, 1);
    for (const p of this.players) { if (p.anim) { const a = p.anim, u = clamp((now() - a.t0) / a.T, 0, 1); p.pos.x = lerp(a.fx, a.tx, u); p.pos.z = lerp(a.fz, a.tz, u); p.pos.hop = Math.sin(u * Math.PI) * 16; this.camT.x = p.pos.x; this.camT.z = p.pos.z - 20; } if (p.emote) { p.emote.t += dt; if (p.emote.t > 3) p.emote = null; } }
    if (this.dice) { const D = this.dice; D.t += dt; if (D.rolling) { const sp = 1 + (D.shake || 0) * 3; D.shake = Math.max(0, (D.shake || 0) - dt); const wl = Math.hypot(...D.w); D.q = Q.norm(Q.mul(Q.axis(D.w, wl * dt * sp * .25), D.q)); } else if (D.land) { D.land.t += dt; D.q = Q.slerp(D.land.from, D.land.to, ease.out(clamp(D.land.t / .5, 0, 1))); } }
    for (const o of ['roulette', 'story', 'podium', 'cloutFly']) if (this[o]) this[o].t += dt;
    if (this.scene === 'title' || this.scene === 'lobby' || this.scene === 'boot') { const t = CITY.S.t * .04; this.camT = { x: 1200 + Math.cos(t) * 420, z: 750 + Math.sin(t * 1.3) * 200, zoom: this.overviewZ() * (this.scene === 'lobby' ? 1.25 : 1.6) }; CITY.S.todT = (CITY.S.t * .045 + 1) % 5; CITY.S.tod = CITY.S.todT; }
    if (this.scene === 'mg' && this.mgState) {
      const ms = this.mgState; ms.t += dt; const I = this.mg.inst;
      if (I && I.idle && ms.phase !== 'play') I.idle(dt);
      if (ms.phase === 'play' && I) { const k = ['drive', 'brawl', 'paint', 'stick', 'aim', 'shoot'].includes(this.mg.def.ctrl) ? (NET.qs.has('tempo') ? +NET.qs.get('tempo') : .8) : 1; const gdt = dt * k; for (const p of this.mg.players) if (p.pt) { const q = p.ps || (p.ps = { x: p.pt.x, y: p.pt.y }); const a = Math.min(1, dt * 22); q.x += (p.pt.x - q.x) * a; q.y += (p.pt.y - q.y) * a; } for (const p of this.mg.players) if (p.bot || !p.connected) try { I.botTick(p, gdt); } catch (e) { console.error(e); } I.update(gdt); if (I.done && this.mgDone) { const r = this.mgDone; this.mgDone = null; r(); } }
    }
  },
  playerLights() {
    const L = []; for (const p of this.players) { const cur = this.curPlayer === p; const c = AV.rgb(p.col); L.push({ x: p.pos.x, y: 46, z: p.pos.z + 10, r: cur ? 170 : 110, c, i: (cur ? .55 : .35) * (1 - CITY.atmo().day * .5) }); if (cur) L.push({ x: p.pos.x, y: 300, z: p.pos.z, r: 620, c, i: .28 + Math.sin(CITY.S.t * 2) * .05 }); } return L;
  },
  draw() {
    const c = this.c, d = this.dpr, cw = this.cw, ch = this.ch;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cw, ch);
    if (this.fatal) { c.fillStyle = '#000'; c.fillRect(0, 0, cw, ch); G.wrap(c, this.fatal, cw / 2, ch / 2, cw - 80, 34, 26, INK2); return; }
    if (!this.ready) { this.drawBoot(c, cw, ch); return; }
    if (this.scene === 'mg' && this.mg) this.drawMG(c, cw, ch); else this.drawWorld(c, cw, ch);
    c.setTransform(d, 0, 0, d, 0, 0);
    if (this.scene !== 'mg') FX.draw(c);
    this.drawBanners(c, cw, ch);
    if (this.transDir) this.drawTransition(c, cw, ch);
    if (this.scene === 'title') this.drawTitle(c, cw, ch);
  },
  drawBoot(c, cw, ch) { c.fillStyle = '#060607'; c.fillRect(0, 0, cw, ch); const t = performance.now() / 1000; G.text(c, 'HIT THE TOWN', cw / 2, ch / 2 - 20, Math.min(110, cw / 9), `rgba(255,255,255,${.6 + Math.sin(t * 7) * .2})`, 'center', null); G.t(c, 'Stadt wird gebaut … Laternen werden privatisiert …', cw / 2, ch / 2 + 50, 18, '#6b6862', 'center'); },
  drawWorld(c, cw, ch) {
    const S = CITY.S; const sh = this.shakeAmt * 14;
    const cf = { mode: 'field', x: this.cam.x + rnd(-sh, sh), z: this.cam.z + rnd(-sh, sh), zoom: this.cam.zoom }; const cam = NET.qs.has('escher') ? cf : R3.topCam(cf);
    const showPieces = this.scene === 'board' || this.scene === 'final';
    const extra = showPieces ? this.playerLights() : [];
    // glowing graffiti: owned spots, street tags, route preview
    if (this.scene !== 'title' && this.scene !== 'lobby' && this.running) this.drawGraffiti(extra);
    if (showPieces) { this.drawPieces(); this.drawSpaces(); }
    if (this.scene === 'lobby') this.drawLobbyAvatars();
    if (this.dice && this.dice.p) { const p = this.dice.p, D = this.dice; const y = 95 + Math.sin(D.t * 5) * 4 + (D.rolling ? Math.abs(Math.sin(D.t * 9)) * 10 : 0); R3.draw(DICE.mesh, Q.mat(D.q, [p.pos.x, y, p.pos.z + 6], 13), { anchor: [p.pos.x, p.pos.z], tint: [1, 1, 1, 1] }); extra.push({ x: p.pos.x, y: y + 40, z: p.pos.z + 30, r: 120, c: [1, 1, 1], i: .9 }); }
    const { lights, A } = CITY.draw(cam, extra);
    const fl = this.flashT || 0;
    R3.frame({ cam, time: CITY.S.t, push: this.players.map(p => [p.pos.x, p.pos.z, 34]), field: CITY.FIELD, fieldK: CITY.FK, lights, sky: A.sky, gnd: A.gnd, sunCol: A.sun, sunDir: A.dir, bg: A.bg, exposure: A.exp + fl * .5, bloom: .22, bloomTh: .92, paperCol: A.paper, shadowCenter: [1200, 0, 750], shadowR: 1450, fade: A.paper, fadeA: S.fog * .12, ink: .62, inkCol: [.3, .28, .27], vig: .22, grain: .015, sat: 1.05 });
    // 2D overlay labels
    if (this.scene !== 'title') this.drawMapLabels(c);
    if (showPieces) { this.drawRouteLabels(c); this.drawLabels(c); }
    if (this.scene === 'board' || this.scene === 'final') { this.drawHUD(c, cw, ch); if (this.scene === 'board') this.drawPrompt(c, cw, ch); }
    if (this.story) this.drawStory(c, cw, ch);
    if (this.roulette) this.drawRoulette(c, cw, ch);
    if (this.podium) this.drawPodium(c, cw, ch);
    if (this.scene === 'board' || this.scene === 'final') { this.drawBubbles(c); this.drawToast(c, cw, ch); }
  },
  gmesh() {
    if (this.GM) return this.GM; const mk = f => { const g = new GB(); f(g); return R3.mesh(g); };
    const faceQ = (g, f, uv) => { g.color(1, 1, 1, 1); if (f === 's') g.quad([-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5], [0, 0, 1], uv); if (f === 'n') g.quad([.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5], [0, 0, -1], uv); if (f === 'e') g.quad([.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5], [1, 0, 0], uv); if (f === 'w') g.quad([-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5], [-1, 0, 0], uv); };
    const G = this.GM = { roof: mk(g => { g.color(1, 1, 1, 1); g.decal(0, 0, 0, 1, 1, ATLAS.uv('splat'), 0); }), shell: mk(g => { g.gray(1, 1); g.box(0, 0, 0, 1, 1, 1, { faces: 'nsew' }); }), face: {}, ftag: {}, rtag: [] };
    for (const f of 'snew') G.face[f] = mk(g => faceQ(g, f, ATLAS.uv('splat')));
    G.tagFace = (f, i) => G.ftag[f + i] || (G.ftag[f + i] = mk(g => faceQ(g, f, ATLAS.uv('tag' + i))));
    G.tagRoof = i => G.rtag[i] || (G.rtag[i] = mk(g => { g.color(1, 1, 1, 1); g.decal(0, 0, 0, 1, .44, ATLAS.uv('tag' + i), 0); }));
    return G;
  },
  // ornamental graffiti mesh for one spot: pastel ground, repeated tag lettering on roof + street facade, old paint peeking out underneath
  spotMesh(s) {
    const key = [s.owner, s.cov, s.under ? s.under.owner + ':' + s.under.cov : '-', this.teamMode ? 1 : 0].join('/'); if (s.mk === key && s.mesh) return s.mesh;
    if (s.mesh) for (const m of Object.values(s.mesh)) if (m) R3.free(m);
    const NT = ATLAS.TAGS.length, pas = (c, k) => c.map(v => v + (1 - v) * k);
    const C = AV.rgb(this.paintCol(s.owner)), U = s.under ? AV.rgb(this.paintCol(s.under.owner)) : null;
    const f = s.flat ? null : (s.vis || 's'); const off = 1;
    const fp = (u, y, o) => { const O = off + (o || 0); if (f === 's') return [s.cx + u, y, s.cz + s.d / 2 + O]; if (f === 'n') return [s.cx - u, y, s.cz - s.d / 2 - O]; if (f === 'e') return [s.cx + s.w / 2 + O, y, s.cz - u]; return [s.cx - s.w / 2 - O, y, s.cz + u]; };
    const fn = { s: [0, 0, 1], n: [0, 0, -1], e: [1, 0, 0], w: [-1, 0, 0] }[f || 's']; const along = f === 'e' || f === 'w' ? s.d : s.w;
    const fq = (g, u0, u1, y0, y1, uv, o) => g.quad(fp(u0, y0, o), fp(u1, y0, o), fp(u1, y1, o), fp(u0, y1, o), fn, uv);
    const hOf = cov => s.flat ? 0 : s.h * cov / s.st;
    const bg = new GB(), tg = new GB(), ug = new GB(); const ry = s.h + .5;
    // under layer: old color as a frame around the new piece
    if (U) { bg.color(...pas(U, .35), .3); bg.decal(s.cx, ry, s.cz, s.w * .96, s.d * .96, null, 0); if (f) fq(bg, -along / 2, along / 2, 1, hOf(s.under.cov), null, 0); }
    const ins = U ? .78 : .94; bg.color(...pas(C, .45), .35); bg.decal(s.cx, ry + .15, s.cz, s.w * ins, s.d * ins, null, 0); if (f) fq(bg, -along / 2 * ins, along / 2 * ins, 1, Math.max(4, hOf(s.cov) - (U ? 3 : 0)), null, .15);
    // storey stripes as ornament
    if (f) { bg.color(...C, .5); for (let k = 1; k <= s.cov; k++) { const y = hOf(k) - 2; if (y < 6) continue; fq(bg, -along / 2 * ins, along / 2 * ins, y - 1.1, y + 1.1, null, .3); } }
    // repeated tag lettering
    const ti = (s.owner * 5 + 2) % NT; const uv = ATLAS.uv('tag' + ti); tg.color(1, 1, 1, 0);
    const tw = clamp(Math.min(s.w, s.d) * .5, 16, 42), th = tw * .44; let n = 0;
    for (let z = -s.d / 2 * ins + th * .8, r = 0; z < s.d / 2 * ins - th * .5 && n < 30; z += th * 1.25, r++) for (let x = -s.w / 2 * ins + tw * .55 + (r % 2) * tw * .3; x < s.w / 2 * ins - tw * .45 && n < 30; x += tw * 1.05, n++) tg.decal(s.cx + x, ry + .3, s.cz + z, tw, th, uv, (r % 2 ? .08 : -.08));
    if (f) { const H = hOf(s.cov); const fw = clamp(along * .42, 16, 40), fh = fw * .44; let m = 0; for (let y = 4, r = 0; y + fh < H - 1 && m < 24; y += fh * 1.3, r++) for (let u = -along / 2 * ins + fw * .55 + (r % 2) * fw * .25; u < along / 2 * ins - fw * .45 && m < 24; u += fw * 1.05, m++) fq(tg, u - fw / 2, u + fw / 2, y, y + fh, uv, .45); }
    if (U) { const uv2 = ATLAS.uv('tag' + ((s.under.owner * 5 + 2) % NT)); ug.color(1, 1, 1, 0); const k = s.w * .48, l = s.d * .48; for (const [x, z] of [[-k, -l], [k, l], [-k, l], [k, -l]]) ug.decal(s.cx + x * .82, ry + .25, s.cz + z * .82, Math.min(s.w, s.d) * .32, Math.min(s.w, s.d) * .14, uv2, x * z > 0 ? .5 : -.5); }
    s.mk = key; s.mesh = { bg: R3.mesh(bg), tg: R3.mesh(tg), ug: U ? R3.mesh(ug) : null }; return s.mesh;
  },
  drawGraffiti(extra) {
    const B = this.board, S = CITY.S, t = S.t; const M = () => new Float32Array(16); const A = CITY.atmo(); const night = 1 - A.day * .6; const G2 = this.gmesh();
    const lit = [];
    for (const s of B.spots) {
      if (s.owner < 0) continue; const c = AV.rgb(this.paintCol(s.owner)); const fr = s.fresh || 0; if (fr) s.fresh = Math.max(0, fr - 1 / 120);
      const anc = [s.cx, s.cz]; const ms = this.spotMesh(s); const pulse = .3 + fr * .9 + Math.sin(t * 2 + s.id) * .03;
      R3.draw(ms.bg, null, { anchor: anc, tint: [1, 1, 1, 1], emis: c.map(v => v * fr * .5), noCast: true });
      R3.draw(ms.tg, null, { anchor: anc, tint: [...c, 1], emis: c.map(v => v * pulse), noCast: true });
      if (ms.ug) { const u = AV.rgb(this.paintCol(s.under.owner)); R3.draw(ms.ug, null, { anchor: anc, tint: [...u, 1], emis: u.map(v => v * .25), noCast: true }); }
      lit.push(s);
    }
    const cam = this.cam; const sc = s => s.pts / (1 + Math.hypot(s.cx - cam.x, s.cz - cam.z) / 400); lit.sort((a, b) => sc(b) - sc(a));
    for (const s of lit.slice(0, 8)) extra.push({ x: s.cx, y: Math.max(30, s.h * .7), z: s.cz + s.d / 2 + 30, r: 120 + s.w * .8, c: AV.rgb(this.paintCol(s.owner)), i: (.7 + Math.min(1, s.pts / 8)) * night });
    for (const n of B.nodes) { if (n.owner < 0) continue; const c = AV.rgb(this.paintCol(n.owner)); const fr = n.fresh || 0; if (fr) n.fresh = Math.max(0, fr - 1 / 90); const r = 17 + fr * 14; R3.draw(G2.roof, M4.trs(M(), n.x, 2.2, n.z, n.id * 1.7, 0, 0, r, 1, r), { anchor: [n.x, n.z], tint: [...c, 1], emis: c.map(v => v * ((1 - A.day) * .45 + fr)), noCast: true, lift: 0 }); }
    // route preview: glowing dotted line to the selected destination + numbered endpoints
    const T = this.route; if (T) {
      const N = B.nodes; const pc = AV.rgb(this.paintCol(T.p.id)); const zk = this.overviewZ() / this.cam.zoom;
      T.opts.forEach((o, i) => { const n = N[o.id]; const on = i === T.sel; R3.glow(PROPS.M.ring, M4.trs(M(), n.x, 2.5, n.z, 0, 0, 0, (on ? 34 + Math.sin(t * 6) * 4 : 24) * Math.max(1, zk * .8)), { anchor: [n.x, n.z], tint: [...(on ? pc : [1, 1, 1]), on ? 1 : .6] }); });
      const o = T.opts[T.sel]; if (o) { const pts = o.path.map(id => N[id]); const from = T.walked || 0; let acc = 0; const sp = 16, rr = 8 * Math.max(1, zk);
        void from; void sp; void rr; void acc;
        const e = pts[pts.length - 1]; extra.push({ x: e.x, y: 80, z: e.z, r: 200, c: pc, i: .9 }); }
    }
    if (this.paintSel) this.paintSel.opts.forEach(o => { const s = o.s; R3.glow(PROPS.M.ring, M4.trs(M(), s.cx, s.h + 2, s.cz, 0, 0, 0, Math.max(s.w, s.d) * .6 + Math.sin(t * 5) * 3), { anchor: [s.cx, s.cz], tint: [1, 1, 1, o.ok ? .9 : .3] }); });
  },
  drawRouteLabels(c) {
    const cp = this.curPlayer, N = this.board.nodes;
    if (cp && this.scene === 'board') { const onPath = new Set(this.route && this.route.opts[this.route.sel] ? this.route.opts[this.route.sel].path : []); const zk = this.cam.zoom / this.overviewZ(); const R2 = zk > 2.2 ? 1e12 : 700 * 700;
      for (const n of N) { if (n.type === 'street') continue; const dx = n.x - cp.pos.x, dz = n.z - cp.pos.z; if (dx * dx + dz * dz > R2 && !onPath.has(n.id)) continue; const [x, y] = R3.project(n.x, 2, n.z, [n.x, n.z]); if (x < -20 || y < -20 || x > this.cw + 20 || y > this.ch + 20) continue;
        const big = onPath.has(n.id); const dd = Math.sqrt(dx * dx + dz * dz); const near = big ? 1 : clamp(1.4 - dd / 600, .35, 1); const r = big ? 15 : 7 + 4 * near; c.save(); c.globalAlpha = near; c.shadowColor = 'rgba(40,30,20,.3)'; c.shadowBlur = 5; c.fillStyle = 'rgba(250,248,242,.96)'; c.beginPath(); c.arc(x, y - r - 4, r, 0, TAU); c.fill(); c.restore(); const tc = CITY.TYPE_COL[n.type] || [1, 1, 1]; c.lineWidth = 2.5; c.strokeStyle = `rgb(${tc.map(v => Math.round(v * 200)).join(',')})`; c.stroke(); c.font = `${big ? 16 : Math.round(r * 1.05)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK2; c.fillText(n.type === 'kohle' ? '€' : NODE_INFO[n.type].icon, x, y - r - 3); c.globalAlpha = 1; } }
    const T = this.route; if (!T) return;
    const o = T.opts[T.sel]; if (o) { const pts = o.path.slice(T.walked || 0).map(id => R3.project(N[id].x, 2, N[id].z, [N[id].x, N[id].z])); const pc = pRGBs(this.paintCol(T.p.id));
      if (pts.length > 1) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = 13; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.lineWidth = 7; c.strokeStyle = pc; c.stroke(); c.setLineDash([2, 14]); c.lineDashOffset = -CITY.S.t * 40; c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.restore();
        const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2]; const ang = Math.atan2(ey - py, ex - px); c.save(); c.translate(ex, ey); c.rotate(ang); c.beginPath(); c.moveTo(10, 0); c.lineTo(-10, -10); c.lineTo(-10, 10); c.closePath(); c.fillStyle = pc; c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.fill(); c.restore(); } }
    if (T.go) return;
    T.opts.forEach((o, i) => { const n = N[o.id]; const [x, y] = R3.project(n.x, 30, n.z, [n.x, n.z]); const on = i === T.sel; const r = on ? 19 : 14; c.fillStyle = on ? pRGBs(this.paintCol(T.p.id)) : 'rgba(247,244,237,.95)'; c.beginPath(); c.arc(x, y - 30, r, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = INK2; c.stroke(); G.text(c, String(i + 1), x, y - 29, on ? 24 : 18, INK2, 'center', null);
      if (on) { const lab = o.best ? `${o.best.s.name} · +${o.best.pts}✦` : NODE_INFO[n.type].name; c.font = `700 14px ${FONT_T}`; const w = c.measureText(lab).width + 22; G.rr(c, x - w / 2, y - 76, w, 24, 4); c.fillStyle = 'rgba(247,244,237,.95)'; c.fill(); G.t(c, lab, x, y - 64, 14, INK2, 'center', 700); } });
    if (this.paintSel) this.paintSel.opts.forEach((o, i) => { const s = o.s; const [x, y] = R3.project(s.cx, s.h + 10, s.cz, [s.cx, s.cz]); const lab = `${s.name} · +${o.pts}✦`; c.font = `700 13px ${FONT_T}`; const w = c.measureText(lab).width + 18; G.rr(c, x - w / 2, y - 22, w, 22, 4); c.fillStyle = o.ok ? 'rgba(247,244,237,.95)' : 'rgba(0,0,0,.45)'; c.fill(); G.t(c, lab, x, y - 11, 13, o.ok ? INK2 : '#6b6862', 'center', 700); });
  },
  drawPieces() {
    const groups = {}; this.players.forEach(p => { (groups[p.node] = groups[p.node] || []).push(p); }); const t = CITY.S.t;
    for (const p of this.players) {
      const g = groups[p.node] || [p]; const moving = !!p.anim; let ox = 0, oz = 0;
      if (g.length > 1 && !moving && this.scene !== 'final') { const i = g.indexOf(p); const a = i / g.length * TAU; ox = Math.cos(a) * 24; oz = Math.sin(a) * 18; }
      const cur = this.curPlayer === p; const mood = moving ? 'walk' : (this.scene === 'final' ? (this.winner === p ? 'cheer' : 'idle') : cur ? (this.dice ? 'phone' : 'idle') : p.emote ? 'dance' : 'idle');
      const x = p.pos.x + ox, z = p.pos.z + oz;
      const pcol = AV.rgb(this.running ? this.paintCol(p.id) : p.col); R3.glow(PROPS.M.glowDisc, M4.trs(new Float32Array(16), x, 1.8, z, 0, 0, 0, cur ? 34 : 24), { anchor: [x, z], tint: [...pcol, cur ? .6 : .45] }); R3.draw(PROPS.M.ring, M4.trs(new Float32Array(16), x, 2, z, 0, 0, 0, cur ? 26 : 19), { anchor: [x, z], tint: [...pcol, 1], emis: pcol.map(v => v * .7), noCast: true });
      AV.draw(p.av, x, p.pos.hop, z, cur ? 1.6 : 1.35, { lum: .12, t, ry: moving ? p.ry : (this.scene === 'final' ? Math.PI * 0 : Math.sin(t * .3 + p.seed) * .5), mood, ph: t * 12, seed: p.seed, col: p.col, anchor: [x, z] });
      if (cur) R3.glow(PROPS.M.ring, M4.trs(new Float32Array(16), x, 2.4, z, 0, 0, 0, 30 + Math.sin(t * 5) * 4), { anchor: [x, z], tint: [...AV.rgb(p.col), .7] });
      if (this.whirl && this.whirl.p === p) R3.glow(PROPS.M.beam, M4.trs(new Float32Array(16), x, 0, z, 0, 0, 0, 26, 160, 26), { anchor: [x, z], tint: [.5, .95, 1, .8] });
    }
  },
  drawSpaces() {
    const B = this.board, S = CITY.S; const cp = this.curPlayer;
    // special spots near the active player stay readable; plain streets stay quiet
    if (this.route) for (const o of this.route.opts) { const n = B.nodes[o.id]; if (n.type !== 'street') CITY.space(n, 1, 1); }
    if (this.landNode) CITY.space(this.landNode, 1, 1.25 + Math.sin(S.t * 8) * .08);
  },
  drawMapLabels(c) {
    const A = CITY.atmo(); const day = A.day > .5; const zk = this.cam.zoom / this.overviewZ(); c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const L of CITY.labels) {
      if (L.k === 'g' && zk < 1.7) continue; if (L.k === 's' && zk < 1.15) continue; if (L.k === 'd' && zk > 2.3) continue;
      const [x, y] = R3.project(L.x, 1, L.z, [L.x, L.z]); if (x < -150 || y < -40 || x > this.cw + 150 || y > this.ch + 40) continue;
      const [x2, y2] = R3.project(L.x + L.tx * 40, 1, L.z + L.tz * 40, [L.x, L.z]); let a = Math.atan2(y2 - y, x2 - x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.translate(x, y); c.rotate(L.k === 'd' ? 0 : a);
      if (L.k === 'd') { const sz = Math.max(18, Math.min(46, this.cam.zoom * 70)); c.font = `400 ${sz}px ${FONT_H}`; try { c.letterSpacing = (sz * .35) + 'px'; } catch (e) { } c.fillStyle = 'rgba(40,38,36,.16)'; c.fillText(L.t, 0, 0); }
      else { const sz = L.k === 'm' ? 12 : L.k === 's' ? 11 : 10; c.font = `700 ${sz}px ${FONT_T}`; try { c.letterSpacing = '2.5px'; } catch (e) { } const s = L.t.toUpperCase(); c.lineWidth = 3; c.strokeStyle = 'rgba(247,244,237,.7)'; c.strokeText(s, 0, 0); c.fillStyle = 'rgba(40,38,36,.55)'; c.fillText(s, 0, 0); }
    }
    try { c.letterSpacing = '0px'; } catch (e) { } c.restore(); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  },
  drawLabels(c) {
    const t = CITY.S.t;
    for (const p of this.players) {
      const grp = this.players.filter(q => q.node === p.node && !q.anim); const gi = grp.indexOf(p); const ox = grp.length > 1 && !p.anim ? Math.cos(gi / grp.length * TAU) * 24 : 0, oz = grp.length > 1 && !p.anim ? Math.sin(gi / grp.length * TAU) * 18 : 0;
      const cur = this.curPlayer === p; let [x, y0] = R3.project(p.pos.x + ox, (cur ? 96 : 80) + p.pos.hop, p.pos.z + oz, [p.pos.x, p.pos.z]); if (grp.length > 1 && !p.anim) { const [cx0] = R3.project(p.pos.x, 80, p.pos.z, [p.pos.x, p.pos.z]); x = cx0 + (gi - (grp.length - 1) / 2) * 30; }
      const y = y0 - (cur ? Math.abs(Math.sin(t * 3)) * 5 : 0);
      const pc = pRGBs(this.running ? this.paintCol(p.id) : p.col); const r = cur ? 15 : 11;
      c.save(); c.shadowColor = 'rgba(40,30,20,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillStyle = pc; c.beginPath(); c.arc(x, y - r - 6, r, Math.PI * .8, Math.PI * .2); c.lineTo(x, y); c.closePath(); c.fill(); c.restore();
      c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); G.text(c, p.name[0].toUpperCase(), x, y - r - 5, cur ? 18 : 13, '#fff', 'center', null);
      if (cur || (grp.length < 2 && this.cam.zoom > this.overviewZ() * 1.8)) { c.font = `700 13px ${FONT_T}`; const w = c.measureText(p.name).width + 16; G.rr(c, x - w / 2, y - r * 2 - 32, w, 20, 10); c.fillStyle = pc; c.fill(); G.t(c, p.name, x, y - r * 2 - 22, 13, '#fff', 'center', 700); }
      if (cur && !this.dice && this.steps > 0) G.text(c, String(this.steps), x, y - 58 + Math.sin(t * 6) * 3, 34, INK2, 'center', 'rgba(247,244,237,.95)');
      if (p.emote) { const k = ease.back(clamp(p.emote.t * 3, 0, 1)); c.save(); c.translate(x + 22, y - 44); c.scale(k, k); c.font = '28px system-ui'; c.textAlign = 'center'; c.fillText(p.emote.k, 0, 0); c.restore(); }
    }
    if (this.dice && this.dice.p && !this.dice.rolling && this.dice.v) { const p = this.dice.p; const [x, y] = R3.project(p.pos.x, 150, p.pos.z, [p.pos.x, p.pos.z]); G.text(c, String(this.dice.v), x, y - 20, 54, INK2, 'center', 'rgba(247,244,237,.95)'); }
  },
  promptText() {
    const pend = this.players.filter(q => q.pending && !q.bot); const cp = this.curPlayer;
    if (pend.length > 1) return { who: null, txt: `${pend.length} Leute entscheiden gerade auf dem Handy`, ph: true };
    const q = this.players.find(x => x.pending) || null; if (!q && cp && cp.anim) return { who: cp, txt: this.steps > 0 ? `läuft · noch ${this.steps} Schritte` : 'läuft' };
    if (!q) return null; const u = q.pending.ui; const T = u.title || '';
    const m = { roll: 'würfelt: schütteln oder tippen', turn: 'überlegt, ob ein Item zum Einsatz kommt', shop: 'stöbert im Hitmarkt', number10: 'tippt die Schrittzahl ein', creator: 'baut sich eine Figur', target: 'sucht sich jemanden aus' }[u.type];
    let txt = m; if (u.type === 'list') txt = T === 'Wohin?' ? 'wählt einen Weg · Vorschau auf dem Brett' : /sprüh|Bild/i.test(T) ? 'wählt eine Wand zum Sprühen' : /Tram/.test(T) ? 'wählt einen Tramhalt' : 'entscheidet auf dem Handy';
    if (!txt) return null; return { who: q, txt, ph: !q.bot };
  },
  drawPrompt(c, cw, ch) {
    const P = this.promptText(); if (!P) { this._pk = 0; return; } this._pk = Math.min(1, (this._pk || 0) + 1 / 15); const k = ease.out(this._pk);
    const nm = P.who ? P.who.name.toUpperCase() : ''; const tx = P.txt; const ico = P.ph ? '📱 ' : '';
    c.save(); c.globalAlpha = k; c.font = `400 22px ${FONT_H}`; const wn = nm ? c.measureText(nm).width + 18 : 0; c.font = `600 16px ${FONT_T}`; const wt = c.measureText(ico + tx).width;
    const w = wn + wt + 40, h = 40, x = cw / 2 - w / 2, y = ch - 104 - 18 - h + (1 - k) * 10;
    G.panel(c, x, y, w, h, 20, 'rgba(250,248,242,.97)', 'rgba(28,27,26,.25)');
    if (P.who) { const pc = pRGBs(this.running ? this.paintCol(P.who.id) : P.who.col); G.rr(c, x + 4, y + 4, wn + 14, h - 8, 16); c.fillStyle = pc; c.fill(); G.text(c, nm, x + 11 + wn / 2, y + h / 2 + 1, 22, '#fffdf8', 'center', null); }
    const pulse = P.ph ? .75 + .25 * Math.sin(CITY.S.t * 5) : 1; c.globalAlpha = k * pulse; G.t(c, ico + tx, x + wn + 24, y + h / 2 + 1, 16, INK2, 'left', 600); c.restore();
  },
  drawHUD(c, cw, ch) {
    const st = this.standings(); const n = this.players.length; const w = Math.min(232, (cw - 40) / n - 8); const y = ch - 104; const x0 = cw / 2 - (n * (w + 8) - 8) / 2; const t = CITY.S.t;
    this.players.forEach((p, i) => {
      const x = x0 + i * (w + 8); const cur = this.curPlayer === p; const yy = y - (cur ? 8 : 0); const pc = pRGBs(this.running ? this.paintCol(p.id) : p.col);
      G.panel(c, x, yy, w, 70, 4, cur ? 'rgba(247,244,237,.95)' : 'rgba(247,244,237,.95)', cur ? pc : 'rgba(0,0,0,.1)');
      c.fillStyle = pc; c.fillRect(x, yy, w, 3);
      G.text(c, String(st.indexOf(p) + 1), x + 18, yy + 36, 30, 'rgba(20,20,22,.85)', 'center', null);
      G.text(c, p.name.toUpperCase() + (p.connected || p.bot ? '' : ' ⚠'), x + 36, yy + 20, 18, INK2, 'left', null);
      G.clout(c, x + 46, yy + 49, .75, t); G.m(c, String(p.clout), x + 60, yy + 50, 20, INK2);
      G.t(c, '🥫', x + 104, yy + 50, 15, INK2, 'center'); G.m(c, String(p.dosen || 0), x + 116, yy + 50, 20, '#6b6862');
      G.coin(c, x + 150, yy + 49, .8); G.m(c, String(p.kohle), x + 162, yy + 50, 18, '#6b6862');
      if (p.cards.length) G.m(c, '▮'.repeat(p.cards.length), x + w - 10, yy + 20, 12, 'rgba(20,20,22,.5)', 'right');
    });
    // top bar
    G.panel(c, 16, 14, 330, 54, 4); G.text(c, 'HIT THE TOWN', 30, 41, 26, INK2, 'left', null); G.m(c, this.round ? `R${Math.min(this.round, this.rounds)}/${this.rounds}` : '', 200, 34, 15, '#6b6862'); G.m(c, this.clockStr(), 200, 54, 15, INK2);
    G.t(c, `${TOD_NAME[this.tod || 0]} · ${W_NAME[this.weather || 'klar']}`, 270, 44, 12, '#6b6862', 'left', 600);
    if (this.finaleAnnounced) { G.panel(c, 356, 14, 150, 54, 4, 'rgba(120,10,30,.85)'); G.text(c, 'LAST CALL', 431, 41, 22, INK2, 'center', null); }
    if (this.teamMode && this.teamGlow) { const tw = 420, tx = cw / 2 - tw / 2; G.panel(c, tx, 14, tw, 54, 4); const tot = Math.max(1, this.teamGlow[0] + this.teamGlow[1]); const k = this.teamGlow[0] / tot; c.fillStyle = pRGBs(this.teamCol[0]); c.fillRect(tx + 10, 52, (tw - 20) * k, 8); c.fillStyle = pRGBs(this.teamCol[1]); c.fillRect(tx + 10 + (tw - 20) * k, 52, (tw - 20) * (1 - k), 8);
      G.text(c, `${TEAMS[0]}  ${this.teamGlow[0]}`, tx + 12, 34, 18, INK2, 'left', null); G.text(c, `${this.teamGlow[1]}  ${TEAMS[1]}`, tx + tw - 12, 34, 18, INK2, 'right', null); }
    const onAir = (Math.sin(t * 3) > 0); G.panel(c, cw - 196, 14, 180, 54, 4); c.fillStyle = onAir ? '#ff3a4a' : '#5a1a20'; c.beginPath(); c.arc(cw - 176, 41, 7, 0, TAU); c.fill(); G.text(c, 'ON AIR', cw - 160, 34, 18, INK2, 'left', null); G.m(c, 'HIT-RADIO 66,6', cw - 160, 54, 12, '#6b6862');
  },
  drawBubbles(c) {
    for (const b of CITY.bubbles) { const [x, y] = R3.project(b.x, b.y, b.z, [b.x, b.z]); const k = Math.min(1, b.t / .2) * (1 - clamp((b.t - b.dur + .3) / .3, 0, 1)); if (k <= 0) continue; c.save(); c.globalAlpha = k; c.font = `700 14px ${FONT_T}`; const w = c.measureText(b.text).width + 20; const yy = y - 26 - (1 - k) * 8;
      G.rr(c, x - w / 2, yy - 14, w, 28, 12); c.fillStyle = '#f2efe8'; c.fill(); c.beginPath(); c.moveTo(x - 6, yy + 13); c.lineTo(x + 2, yy + 22); c.lineTo(x + 6, yy + 13); c.fill(); G.t(c, b.text, x, yy + 1, 14, '#111', 'center', 700); c.restore(); }
  },
  drawToast(c, cw, ch) {
    if (this.userCam) { const tx = 'FREIE KAMERA · Doppeltippen = zurück zum Spiel'; c.font = `700 14px ${FONT_T}`; const w = c.measureText(tx).width + 30; G.panel(c, cw / 2 - w / 2, 20, w, 32, 16, 'rgba(247,244,237,.95)', 'rgba(0,0,0,.1)'); G.t(c, tx, cw / 2, 37, 14, INK2, 'center', 700); }
    const T = this.toast; if (!T) return; const k = clamp(T.t / .35, 0, 1) * (1 - clamp((T.t - 6.4) / .6, 0, 1)); if (k <= 0) return;
    const w = Math.min(420, cw * .4), x = cw - 16 - w, y = 76 + (1 - ease.out(Math.min(1, T.t / .35))) * -20;
    c.save(); c.globalAlpha = k; c.font = `500 15px ${FONT_T}`; const words = T.s.split(' '); const lines = []; let ln = '';
    for (const wd of words) { const tt = ln ? ln + ' ' + wd : wd; if (c.measureText(tt).width > w - 28 && ln) { lines.push(ln); ln = wd; } else ln = tt; } if (ln) lines.push(ln);
    const h = 34 + lines.length * 20; G.panel(c, x, y, w, h, 4, 'rgba(247,244,237,.95)', 'rgba(0,0,0,.1)'); c.fillStyle = '#ff3a4a'; c.fillRect(x, y, 4, h);
    G.m(c, 'HIT-RADIO · MELDUNG', x + 16, y + 17, 11, '#c0303c'); lines.forEach((l, i) => G.t(c, l, x + 16, y + 38 + i * 20, 15, INK2, 'left', 500)); c.restore();
  },
  drawBanners(c, cw, ch) {
    const b = this.banners[this.banners.length - 1]; if (!b) return; const inT = clamp(b.t / .3, 0, 1), outT = clamp((b.t - b.dur) / .3, 0, 1); const k = ease.out(inT) * (1 - ease.in(outT));
    c.save(); c.globalAlpha = Math.min(1, inT * 2) * (1 - outT); const y = ch * .24;
    const w = Math.min(cw - 40, 940); const subN = b.sub ? G.lines(c, b.sub, w - 80, 22) : 0; const hh = 90 + subN * 30;
    c.translate(cw / 2 + (1 - k) * -60, y);
    if (b.kind === 'radio') {
      G.panel(c, -w / 2, -40, w, hh, 4, 'rgba(247,244,237,.95)', 'rgba(0,0,0,.1)'); c.fillStyle = '#ff3a4a'; c.fillRect(-w / 2, -40, 6, hh);
      G.text(c, '📻  ' + b.title, -w / 2 + 30, -8, 22, '#ff8a92', 'left', null); G.wrap(c, '„' + b.sub + '“', -w / 2 + 30, 32, w - 70, 30, 22, '#f2efe8', 'left', 500);
    } else {
      G.paper(c, -w / 2, -48, w, hh + 8, -.01);
      G.text(c, b.title.toUpperCase(), 0, -6, Math.min(52, w / 14), b.col === INK2 ? INK : b.col, 'center', b.col === INK2 ? null : 'rgba(247,244,237,.95)');
      if (b.sub) G.wrap(c, b.sub, 0, 40, w - 80, 30, 22, '#2a2a2e', 'center', 500);
    }
    c.restore();
  },
  drawTransition(c, cw, ch) {
    const u = this.transDir > 0 ? ease.inOut(this.trans) : 1 - ease.inOut(this.trans); if (u <= 0) return;
    c.save(); c.fillStyle = '#0a0a0b'; c.beginPath(); const sk = 160; c.moveTo(-sk, 0); c.lineTo(-sk + (cw + sk * 2) * u, 0); c.lineTo(-sk * 2 + (cw + sk * 2) * u, ch); c.lineTo(-sk * 2, ch); c.closePath(); c.fill();
    c.fillStyle = '#f2efe8'; c.beginPath(); c.moveTo(-sk + (cw + sk * 2) * u, 0); c.lineTo(-sk + (cw + sk * 2) * u + 14, 0); c.lineTo(-sk * 2 + (cw + sk * 2) * u + 14, ch); c.lineTo(-sk * 2 + (cw + sk * 2) * u, ch); c.closePath(); c.fill();
    if (u > .9 && this.trivia) { c.globalAlpha = (u - .9) * 10; G.text(c, 'WUSSTEST DU?', cw / 2, ch / 2 - 50, 40, INK2, 'center', null); G.wrap(c, this.trivia, cw / 2, ch / 2 + 4, Math.min(cw - 100, 760), 32, 24, '#6b6862', 'center', 500); }
    c.restore();
  },
  drawMG(c, cw, ch) {
    const ms = this.mgState, def = this.mg.def, I = this.mg.inst;
    const cfg = I && I.scene ? I.scene() : null;
    if (cfg) { if (this.shakeAmt > 0 && cfg.cam.mode === 'ortho') { /* shake via overlay */ } R3.frame(cfg); }
    const s = Math.min(cw / LW, ch / LH); const ox = (cw - LW * s) / 2, oy = (ch - LH * s) / 2; const d = this.dpr;
    const sh = this.shakeAmt * 16; c.setTransform(d * s, 0, 0, d * s, d * (ox + rnd(-sh, sh)), d * (oy + rnd(-sh, sh)));
    if (I && I.hud && ms.phase !== 'result') I.hud(c); FX.draw(c);
    if (I && ms.phase === 'play' && (def.ctrl === 'point' || def.ctrl === 'ar') && (def.ctrl === 'ar' || this.mg.players.some(p => p.pt && p.pt.m === 'cam'))) MG.markers(c);
    if (ms.phase === 'intro') this.drawMGIntro(c, ms, def);
    if (ms.phase === 'count') { G.panel(c, LW / 2 - 330, LH - 150, 660, 84, 6); G.text(c, ms.cd ? 'GLEICH GEHT’S LOS' : 'HANDY IN DIE HAND', LW / 2, LH - 122, 30, INK2, 'center', null); G.t(c, GES.label(def.gest && def.gest[0] || def.ctrl), LW / 2, LH - 86, 20, '#6b6862', 'center', 600); if (ms.cd) G.big(c, ms.cd, ms.t / .9, LW, LH, INK2); }
    if (ms.phase === 'play' && ms.t < 1) G.big(c, 'LOS!', ms.t, LW, LH, INK2);
    if (ms.phase === 'end') { c.fillStyle = `rgba(247,244,237,${Math.min(.55, ms.t)})`; c.fillRect(0, 0, LW, LH); G.big(c, 'ENDE', ms.t, LW, LH, INK2); }
    if (ms.phase === 'result' && ms.res) this.drawResults(c, ms);
    c.setTransform(d, 0, 0, d, 0, 0);
  },
  drawMGIntro(c, ms, def) {
    c.fillStyle = 'rgba(247,244,237,.95)'; c.fillRect(0, 0, LW, LH); const t = ms.t;
    G.paper(c, 150, 110, 1060, 720, -.012);
    G.text(c, (this.mg.opt.duel ? 'BEEF · ' : '') + def.tag.toUpperCase(), 210, 180, 26, '#666', 'left', null);
    G.text(c, def.name.toUpperCase(), 206, 262, 92, INK, 'left', null);
    G.wrap(c, def.story, 210, 350, 940, 38, 28, '#2a2a2e', 'left', 500);
    c.fillStyle = INK; c.fillRect(210, 560, 940, 3); G.text(c, 'SO GEHT’S', 210, 600, 28, INK, 'left', null); G.wrap(c, def.howto, 210, 650, 940, 36, 27, '#111', 'left', 600);
    // gesture demo
    G.panel(c, 1260, 110, 520, 720, 6, 'rgba(12,12,14,.92)', 'rgba(0,0,0,.1)'); GES.draw(c, def.gest && def.gest[0] || def.ctrl, t, 1520, 430, 1.25, 'tablet');
    G.onDark = true; G.t(c, GES.label(def.gest && def.gest[0] || def.ctrl), 1520, 760, 24, '#f2efe8', 'center', 700); G.onDark = false;
    this.mg.players.forEach((p, i) => { const n = this.mg.players.length; const x = LW / 2 + (i - (n - 1) / 2) * Math.min(220, 1700 / n); const r = ms.ready.has(p.id); G.panel(c, x - 95, 900, 190, 72, 4, r ? 'rgba(255,255,255,.95)' : 'rgba(247,244,237,.95)', pRGBs(p.col)); c.fillStyle = pRGBs(p.col); c.fillRect(x - 95, 900, 190, 4); G.text(c, p.name.toUpperCase(), x, 928, 24, r ? INK : INK2, 'center', null); G.t(c, r ? 'BEREIT' : (p.bot ? 'BOT' : 'wartet …'), x, 954, 15, r ? '#333' : '#6b6862', 'center', 700); });
  },
  drawResults(c, ms) {
    c.fillStyle = 'rgba(247,244,237,.95)'; c.fillRect(0, 0, LW, LH);
    G.text(c, this.mg.def.name.toUpperCase(), LW / 2, 110, 70, INK2, 'center', null); G.t(c, 'ERGEBNIS', LW / 2, 165, 20, '#6b6862', 'center', 700);
    const ps = this.mg.players.slice().sort((a, b) => ms.res.place[a.id] - ms.res.place[b.id]); const n = ps.length;
    ps.forEach((p, i) => {
      const pl = ms.res.place[p.id]; const y = 240 + i * Math.min(96, 700 / n); const k = ease.out(clamp(ms.t * 2 - i * .12, 0, 1)); const x = LW / 2 - 520 + (1 - k) * -200; c.globalAlpha = k;
      G.panel(c, x, y, 1040, Math.min(84, 700 / n - 10), 4, pl === 1 ? 'rgba(242,239,232,.96)' : 'rgba(247,244,237,.95)', pRGBs(p.col)); c.fillStyle = pRGBs(p.col); c.fillRect(x, y, 8, Math.min(84, 700 / n - 10));
      const cy = y + Math.min(84, 700 / n - 10) / 2; const ink = pl === 1 ? INK : INK2;
      G.text(c, pl + '.', x + 60, cy, 46, ink, 'center', null); G.text(c, p.name.toUpperCase(), x + 120, cy, 36, ink, 'left', null);
      G.t(c, String((ms.res.scores && ms.res.scores[p.id]) ?? ''), x + 620, cy, 24, pl === 1 ? '#333' : '#6b6862', 'left', 600);
      const g = ms.res.gain[p.id]; if (g && !this.arcadeMode) G.m(c, '+' + g + ' €', x + 1000, cy, 30, pl === 1 ? INK : '#cfc', 'right');
      c.globalAlpha = 1;
    });
    if (ms.t > .6 && ms.t < .7) FX.confetti(LW / 2, 300, 60);
  },
  drawStory(c, cw, ch) {
    const s = this.story; const pg = s.page; if (!pg) return; const k = ease.out(clamp(s.t / .6, 0, 1)), out = clamp((s.t - 7.3 / this.fast) / .6, 0, 1);
    c.save(); c.globalAlpha = k * (1 - out);
    const g = c.createLinearGradient(0, ch * .5, 0, ch); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(247,244,237,.95)'); c.fillStyle = g; c.fillRect(0, ch * .45, cw, ch * .55);
    G.t(c, '📻 HIT-RADIO 66,6', cw / 2, ch * .64, 16, '#ff8a92', 'center', 700);
    G.text(c, pg.t.toUpperCase(), cw / 2, ch * .7, Math.min(64, cw / 16), INK2, 'center', null);
    const shown = pg.s.slice(0, Math.floor(s.t * 55 * this.fast)); G.wrap(c, shown, cw / 2, ch * .7 + 60, Math.min(cw - 80, 1000), 32, Math.min(24, cw / 38), '#6b6862', 'center', 500);
    G.t(c, `${s.i + 1} / 3 · Tippen zum Weiterblättern`, cw - 24, ch - 46, 13, 'rgba(255,255,255,.5)', 'right');
    c.restore();
  },
  drawRoulette(c, cw, ch) {
    const r = this.roulette; const u = clamp(r.t / r.stop, 0, 1); c.fillStyle = 'rgba(247,244,237,.95)'; c.fillRect(0, 0, cw, ch);
    const items = r.items; const ti = items.indexOf(r.target); const total = items.length * 3 + ti; const pos = ease.out(u) * total; const w = 230;
    G.text(c, 'NÄCHSTES MINISPIEL', cw / 2, ch / 2 - 200, 44, INK2, 'center', null);
    for (let k = -3; k <= 3; k++) {
      const idx = Math.floor(pos) + k; const it = items[((idx % items.length) + items.length) % items.length]; const x = cw / 2 + (idx - pos) * w; const center = Math.abs(idx - pos) < .5;
      c.save(); c.translate(x, ch / 2); const sc = center ? 1.12 : .86; c.scale(sc, sc); c.globalAlpha = 1 - Math.min(.75, Math.abs(idx - pos) * .25);
      if (center) G.paper(c, -100, -120, 200, 240, 0); else G.panel(c, -100, -120, 200, 240, 4);
      G.text(c, it.icon, 0, -40, 64, center ? INK : INK2, 'center', null); G.wrap(c, it.name.toUpperCase(), 0, 50, 180, 30, 26, center ? INK : INK2, 'center', 400, FONT_H); c.restore();
    }
    if (Math.floor(pos) !== this._lastTick) { this._lastTick = Math.floor(pos); if (u < 1) Audio.sfx.tick(); }
  },
  drawPodium(c, cw, ch) {
    const P = this.podium; const k = ease.out(clamp(P.t / 1, 0, 1)); c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(247,244,237,.95)'; c.fillRect(0, 0, cw, ch);
    G.text(c, 'ENDSTAND', cw / 2, 70, 58, INK2, 'center', null);
    P.st.forEach((p, i) => { const y = 150 + i * Math.min(78, (ch - 220) / P.st.length); G.panel(c, cw / 2 - 360, y - 30, 720, 60, 4, i === 0 ? 'rgba(242,239,232,.96)' : 'rgba(247,244,237,.95)', pRGBs(p.col)); const ink = i === 0 ? INK : INK2; c.fillStyle = pRGBs(p.col); c.fillRect(cw / 2 - 360, y - 30, 6, 60); G.text(c, (i + 1) + '.', cw / 2 - 320, y, 32, ink, 'center', null); G.text(c, p.name.toUpperCase(), cw / 2 - 280, y, 30, ink, 'left', null); G.t(c, AV.speciesName(p.av), cw / 2 - 40, y, 15, i === 0 ? '#555' : '#6b6862', 'left'); G.clout(c, cw / 2 + 140, y, 1, CITY.S.t); G.m(c, String(p.clout), cw / 2 + 160, y + 1, 26, ink); G.coin(c, cw / 2 + 230, y, 1.2); G.m(c, String(p.kohle), cw / 2 + 250, y + 1, 26, ink); });
    c.restore();
  },
  drawLobbyAvatars() {
    const n = this.players.length; const t = CITY.S.t;
    this.players.forEach((p, i) => { const a = i / Math.max(1, n) * TAU + t * .05; const x = 1200 + Math.cos(a) * 150, z = 750 + Math.sin(a) * 150; AV.draw(p.av, x, 0, z, 1.1, { t, ry: a + Math.PI * 1.5, mood: p.ready ? 'dance' : 'idle', seed: p.seed, col: p.col, anchor: [x, z] }); });
  },
  drawTitle(c, cw, ch) {
    const t = CITY.S.t; const k = ease.out(clamp(t / 1.2, 0, 1));
    const vg = c.createRadialGradient(cw / 2, ch / 2, ch * .2, cw / 2, ch / 2, ch * .9); vg.addColorStop(0, 'rgba(247,244,237,.25)'); vg.addColorStop(1, 'rgba(247,244,237,.95)'); c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
    const size = Math.min(170, cw / 6.2); const flick = Math.sin(t * 37) > .97 ? .35 : 1;
    c.save(); c.globalAlpha = k * flick; c.translate(cw / 2, ch * .38); c.rotate(-.04);
    c.shadowColor = 'rgba(255,255,255,.65)'; c.shadowBlur = 28; G.text(c, 'HIT THE TOWN', 0, 0, size, INK2, 'center', null); c.shadowBlur = 0;
    c.restore();
    { const a = clamp((t - 1) / .8, 0, 1); c.globalAlpha = a; const fs = Math.min(26, cw / 34), y = ch * .38 + size * .62; c.font = `400 ${fs}px ${FONT_H}`; const w = c.measureText('EIN PARTYSPIEL FÜR 2–8 STADTTIERE OHNE PLAN').width + 44;
      c.save(); c.translate(cw / 2, y); c.rotate(-.015); c.fillStyle = '#f2efe8'; c.fillRect(-w / 2 * a, -fs * .75, w * a, fs * 1.5); c.restore();
      G.text(c, 'EIN PARTYSPIEL FÜR 2–8 STADTTIERE OHNE PLAN', cw / 2, y, fs, '#111', 'center', null); }
    const pul = (Math.sin(t * 3) + 1) / 2; const by = ch * .74; c.fillStyle = 'rgba(247,244,237,.95)'; c.fillRect(cw / 2 - 240, by - 30, 480, 84);
    G.t(c, 'Tippen zum Starten', cw / 2, by, Math.min(30, cw / 26), `rgba(28,27,26,${.55 + pul * .45})`, 'center', 700);
    G.t(c, 'Ton an. Licht aus. Handys raus. · Hit-Radio 66,6', cw / 2, by + 36, 16, 'rgba(28,27,26,.6)', 'center', 500);
    c.globalAlpha = 1;
  }
};
const pRGBs = (i, l = 62) => { const c = pRGB(i, l, 90); return `rgb(${c.map(v => Math.round(v * 255)).join(',')})`; };
