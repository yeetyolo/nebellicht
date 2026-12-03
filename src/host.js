/* ============ HOST: tablet game flow, board logic, rendering ============ */
const CARDS = {
  dbl: { name: 'Doppelter Espresso', price: 8, desc: 'Zwei Würfel. Herzrasen inklusive.', icon: '☕' },
  wind: { name: 'E-Scooter', price: 4, desc: '+3 auf deinen Wurf. Parken egal.', icon: '🛴' },
  comp: { name: 'Navi-App', price: 12, desc: 'Wähle deine Augenzahl (1–10).', icon: '📍' },
  crab: { name: 'Taschendieb', price: 8, desc: 'Klaue jemandem 5–10 Kohle.', icon: '🫳', target: true, hostile: true },
  anchor: { name: 'Parkkralle', price: 6, desc: 'Gegner würfelt nächstes Mal nur 1–3.', icon: '🔒', target: true, hostile: true },
  swap: { name: 'Falsches Taxi', price: 10, desc: 'Tausche den Platz mit jemandem.', icon: '🚕', target: true, hostile: true },
  bell: { name: 'Fake News', price: 12, desc: 'Das Rampenlicht zieht woanders hin.', icon: '📰' },
  gold: { name: 'Steuertrick', price: 5, desc: 'Dreifache Kohle auf deinem Zielfeld, kein Verlust.', icon: '🧾' },
  mirror: { name: 'Anwalt', price: 7, desc: 'Passiv: schmettert die nächste fiese Karte zurück.', icon: '⚖️', passive: true }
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
function vib(p, pat) { if (p && !p.bot && HOST.net) HOST.net.send(p.cid, { t: 'vib', p: pat }); }
const wait = s => new Promise(r => setTimeout(r, s * 1000 / (HOST.fast || 1)));
const MO = { 'idle': 'idle' };

const HOST = {
  players: [], scene: 'boot', board: null, cam: { x: 1200, z: 750, zoom: .5 }, camT: { x: 1200, z: 750, zoom: .5 }, banners: [], seq: 1,
  round: 0, rounds: 10, mode: 30, cloutNode: null, mg: null, mgState: null, trans: 0, transDir: 0, shakeAmt: 0, fast: 1, ready: false, ticker: [], tickX: 0, clock: 0,
  async init() {
    this.glc = document.getElementById('gl'); this.cv = document.getElementById('cv'); this.c = this.cv.getContext('2d'); this.initTouch();
    if (NET.qs.has('fast')) this.fast = +NET.qs.get('fast') || 4;
    window.addEventListener('resize', () => this.resize()); this.resize();
    this.net = new NET.Host({ onMsg: (cid, d) => this.onMsg(cid, d), onLeave: cid => this.onLeave(cid), onStatus: () => LOBBY.render() });
    this.scene = 'boot'; this.last = performance.now(); requestAnimationFrame(t => this.loop(t));
    if (!R3.init(this.glc, { low: NET.qs.has('low') })) { this.fatal = 'Dein Browser kann kein WebGL2. Bitte Chrome, Edge oder Safari (aktuell) verwenden.'; return; }
    const at = await ATLAS.build(); R3.uploadAtlas(at); AV.build(); PROPS.build(); LIFE.build(); DICE.build();
    this.board = CITY.init(); this.cloutNode = this.pickCloutNode(); this.ready = true; this.overview(true);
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
  pickCloutNode(exclude) { const cands = this.board.nodes.filter(n => ['plus', 'event', 'minus', 'card'].includes(n.type) && n.id !== exclude && !this.players.some(p => p.node === n.id) && n.next.length === 1); return pick(cands).id; },
  news(s) { this.ticker.push(s); if (this.ticker.length > 14) this.ticker.shift(); this.toastQ = this.toastQ || []; this.toastQ.push(s); if (this.toastQ.length > 3) this.toastQ.shift(); },
  /* ---------- networking ---------- */
  onMsg(cid, d) {
    let p = this.players.find(p => p.cid === cid);
    if (d.t === 'hello') {
      // same phone, new tab: hand the player over, retire the old tab
      if (!p && d.dev) { const q = this.players.find(q => q.dev === d.dev && q.cid); if (q) { const old = q.cid; this.net.send(old, { t: 'ui', ui: { type: 'msg', text: 'Das Spiel läuft jetzt in einem anderen Tab. Diesen Tab kannst du schließen.' } }); this.net.send(old, { t: 'dup' }); q.cid = cid; p = q; } }
      if (!p) {
        if (this.scene === 'lobby' || this.scene === 'title' || this.scene === 'boot') {
          if (this.players.length >= 8) { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Voll. 8 Leute sind genug für eine Stadt.' } }); return; }
          p = this.addPlayer({ cid, av: d.av ? AV.sanitize(d.av) : null }); p.dev = d.dev || null; Audio.sfx.pop();
        } else { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Hier läuft schon eine Runde. Hol dir ein Getränk und schau aufs Tablet.' } }); return; }
      }
      p.connected = true; p.uiStr = null; this.pushUI(p); LOBBY.render(); return;
    }
    if (!p) return;
    if (d.t === 'pong') return;
    if (d.t === 'ax') { p.ax = { x: +d.x || 0, y: +d.y || 0, f: d.f ? 1 : 0, b: d.b ? 1 : 0 }; return; }
    if (d.t !== 'in') return;
    if (d.a === 'av' && (this.scene === 'lobby' || this.scene === 'title')) { p.av = AV.sanitize(d.av); p.name = p.av.name; p.ready = !!d.ready; LOBBY.render(); this.pushUI(p); return; }
    if (d.a === 'emote') { p.emote = { k: String(d.k || '').slice(0, 4), t: 0 }; return; }
    if (d.a === 'mgready' && this.mgState) { this.mgState.ready.add(p.id); this.pushUI(p); return; }
    if (d.a === 'shake' && this.dice && this.dice.p === p) { this.dice.shake = Math.min(1, (this.dice.shake || 0) + .4); return; }
    if (this.scene === 'mg' && this.mg && this.mg.inst && this.mgState && this.mgState.phase === 'play' && this.mg.players.includes(p)) { this.mg.inst.input(p, d); return; }
    if (p.pending && (d.k == null || d.k === p.pending.k)) { const r = p.pending.resolve; p.pending = null; r(d); }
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
  me(p) { return { name: p.name, av: p.av, col: p.col, kohle: p.kohle, clout: p.clout, cards: p.cards.map(c => ({ id: c, ...CARDS[c] })), rank: this.rankOf(p), round: this.round, rounds: this.rounds, n: this.players.length }; },
  rankOf(p) { return this.standings().findIndex(q => q === p) + 1; },
  standings() { return this.players.slice().sort((a, b) => b.clout - a.clout || b.kohle - a.kohle); },
  uiFor(p) {
    if (p.pending) return p.pending.ui;
    if (this.scene === 'lobby' || this.scene === 'title' || this.scene === 'boot') return { type: 'creator', ready: p.ready };
    if (this.scene === 'mg' && this.mgState) {
      const ms = this.mgState, part = this.mg.players.includes(p);
      if (ms.phase === 'intro' || ms.phase === 'count') return { type: 'mgintro', name: this.mg.def.name, howto: this.mg.def.howto, ctrl: this.mg.def.ctrl, gest: this.mg.def.gest || [], ready: ms.ready.has(p.id), part, duel: !!this.mg.opt.duel };
      if (ms.phase === 'play' && part && this.mg.inst) return this.mg.inst.ui(p);
      if (ms.phase === 'result' && ms.res) { const g = ms.res.gain[p.id]; return { type: 'result', place: ms.res.place[p.id], gain: g, part, n: this.mg.players.length }; }
      return { type: 'wait', text: part ? 'Gleich geht’s los …' : 'Zuschauen. Anfeuern. Lästern.', sub: this.mg.def.name };
    }
    if (this.scene === 'final') return { type: 'wait', text: 'Siegerehrung läuft …', sub: 'Schau aufs Tablet.' };
    const cur = this.curPlayer; return { type: 'wait', text: cur && cur !== p ? cur.name + ' ist dran' : 'Schau aufs Tablet', sub: this.round ? `Runde ${this.round} von ${this.rounds}` : '', feed: this.feed.slice(-4), emotes: true };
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
    this.rounds = this.mode === 10 ? Math.max(3, Math.round(10 * 60 / (n * 30 + 85))) : Math.round(this.mode * 60 / (n * 30 + 85));
    if (NET.qs.has('rounds')) this.rounds = +NET.qs.get('rounds');
    const st = this.board.start; this.players.forEach(p => { Object.assign(p, { kohle: 10, clout: 0, cards: ['wind'], node: st.id, pos: { x: st.x, z: st.z, hop: 0 }, mgWins: 0, maxKohle: 10, red: 0, anchor: false, mirror: false }); });
    this.feed = []; this.stats = { mgPlayed: [] };
    if (arcadeId) { await this.arcade(arcadeId); this.running = false; return; }
    this.scene = 'board'; this.pushAll(); Audio.music('chill');
    await this.storyIntro();
    this.order = shuffle(this.players);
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
      { t: 'LUMEN AG', s: 'Seit LUMEN das Licht privatisiert hat, leuchtet nur, wer zahlt. Der Rest der Stadt: Schatten, Schnäppchen, Schicksale. Und der Turm da in der Mitte? Gehört natürlich auch LUMEN.', f: [1200, 750, 2.6] },
      { t: 'Euer „Plan“', s: `${names}. Kein Plan, aber Handy. Macht Kohle, kauft euch Clout im Rampenlicht (${CLOUT_PRICE} Kohle) und gewinnt jeden noch so dummen Wettbewerb. Wer nach ${this.rounds} Runden den meisten Clout hat, kriegt den Schlüssel zum LUMEN-Turm und knipst das Licht an. Für alle. Oder nur für sich.`, f: null }
    ];
    for (let i = 0; i < pages.length; i++) {
      st.i = i; st.t = 0; st.page = pages[i];
      if (pages[i].f) this.focus(pages[i].f[0], pages[i].f[1], pages[i].f[2]); else { const n = this.board.nodes[this.cloutNode]; this.focus(n.x, n.z, 2.8); }
      const t0 = now(); st.skip = false; while (now() - t0 < 8 / this.fast && !st.skip) await wait(.1);
    }
    this.story = null; this.overview(); await wait(1);
  },
  async roundStart() {
    const S = CITY.S; const finale = this.round > this.rounds - 3 && this.rounds >= 5;
    const tod = (this.round - 1) % 5; this.tod = tod; S.tod = Math.floor((this.round - 1) / 5) * 5 + tod; if (this.round === 1) S.todT = S.tod; this.clock = TOD_CLOCK[tod];
    const w = this.round === 1 ? 'klar' : finale && Math.random() < .5 ? 'gewitter' : pick(WEATHERS); CITY.setWeather(w); this.weather = w;
    Audio.music(tod === 3 ? 'night' : tod === 0 ? 'day' : 'chill'); Audio.amb(w === 'regen' || w === 'gewitter' ? .8 : .45);
    this.overview();
    await this.banner(`Runde ${this.round} / ${this.rounds}`, `${TOD_NAME[tod]} · ${this.clockStr()} · ${W_NAME[w]}${tod >= 2 && tod <= 3 ? ' · Nachtzuschlag: Kohle-Felder zählen doppelt' : ''}`, 2.6);
    if (finale && !this.finaleAnnounced) {
      this.finaleAnnounced = true; Audio.music('tense');
      await this.banner('LAST CALL', 'Die letzten 3 Runden. Alles zählt doppelt. Wer jetzt noch nüchtern ist, hat verloren.', 3.2, '#ff5a6a');
      const last = this.standings().slice(-1)[0]; last.kohle += 10; this.giveCard(last, pick(['dbl', 'comp', 'crab']));
      this.focus(last.pos.x, last.pos.z, 2.6); await this.radio(`Mitleidspaket für ${last.name}: 10 Kohle und eine Karte. Nicht weinen, nur gewinnen.`, 3.2);
    }
  },
  clockStr() { const m = Math.floor(this.clock) % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  mult() { return (this.tod === 2 || this.tod === 3 ? 2 : 1) * (this.finaleAnnounced ? 2 : 1); },
  giveCard(p, c) { if (p.cards.length >= 3) { p.kohle += 3; FX.float(...this.scr(p), 'Hand voll: +3 €', '#fff', 30); return false; } p.cards.push(c); return true; },
  scr(p, y = 70) { return R3.project(p.pos.x, y, p.pos.z, [p.pos.x, p.pos.z]); },
  async turn(p) {
    const B = this.board; this.focus(p.pos.x, p.pos.z, 2.6); Audio.sfx.ding(); vib(p, [80, 60, 80]);
    await this.banner(`${p.name} ist dran`, p.bot ? `${AV.speciesName(p.av)} · Computer` : `${AV.speciesName(p.av)} · Schau aufs Handy`, 1.5, pRGBs(p.col));
    let mod = { dice: 1, plus: 0, exact: 0, gold: false }; let usedCard = false;
    while (true) {
      const usable = p.cards.map((c, i) => ({ i, id: c, ...CARDS[c], usable: !CARDS[c].passive && !usedCard }));
      const r = await this.ask(p, { type: 'turn', cards: usable, anchor: p.anchor }, () => this.botCard(p, usedCard));
      if (r && r.a === 'card' && !usedCard) { const ci = r.i | 0, cid = p.cards[ci]; if (!cid || CARDS[cid].passive) continue; p.cards.splice(ci, 1); usedCard = true; Audio.sfx.card(); await this.useCard(p, cid, mod); continue; }
      break;
    }
    let total = 0; const dice = mod.exact ? [mod.exact] : [];
    if (!mod.exact) {
      for (let d = 0; d < mod.dice; d++) {
        this.dice = { p, v: 0, rolling: true, t: 0, q: Q.norm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 1]), w: [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], shake: .6 }; Audio.sfx.dice();
        const r = await this.ask(p, { type: 'roll', label: mod.dice > 1 ? `Würfel ${d + 1} von ${mod.dice}` : 'Würfeln', anchor: p.anchor, n: d }, () => ({ a: 'roll', v: irnd(1, 10) }), 40);
        let v = clamp((r && r.v) | 0, 1, 10); if (!r || !r.v) v = irnd(1, 10);
        if (p.anchor) v = Math.ceil(v / 10 * 3);
        this.dice.rolling = false; this.dice.v = v; this.dice.land = { t: 0, from: this.dice.q.slice(), to: DICE.quatFor(p.anchor ? [1, 3, 5][v - 1] || 1 : v, rnd(TAU)) }; Audio.sfx.diceStop(); vib(p, [60]);
        dice.push(v); await wait(1.1);
      }
    }
    p.anchor = false; total = dice.reduce((a, b) => a + b, 0) + mod.plus; this.dice.show = true;
    if (dice.length > 1 || mod.plus) await this.banner(`${total} Felder`, dice.join(' + ') + (mod.plus ? ` + ${mod.plus}` : ''), 1.2);
    this.dice = null; this.steps = total;
    let steps = total;
    while (steps > 0) {
      const n = B.nodes[p.node]; let nextId = n.next[0];
      if (n.next.length > 1) {
        const opts = n.next.map((id, i) => { const nn = B.nodes[id]; return { i, label: nn.seg || 'Weg ' + (i + 1), hint: this.pathHint(id), dir: this.dirName(n, nn) }; });
        this.choice = { p, opts: n.next.map(id => B.nodes[id]) };
        const r = await this.ask(p, { type: 'path', options: opts, steps }, () => ({ a: 'path', i: this.botPath(p, n) }));
        this.choice = null; nextId = n.next[clamp(r.i | 0, 0, n.next.length - 1)];
      }
      await this.hop(p, nextId); steps--; this.steps = steps;
      const nn = B.nodes[nextId];
      if (nextId === this.cloutNode) await this.cloutOffer(p);
      if (nn.type === 'shop' && steps > 0) await this.shop(p, true);
      if (nn.type === 'start' && steps > 0) { p.kohle += 3; FX.float(...this.scr(p), '+3 € Späti-Rabatt', '#fff', 30); Audio.sfx.coin(); }
    }
    this.steps = 0; await this.land(p, mod);
    p.maxKohle = Math.max(p.maxKohle, p.kohle); this.clock += irnd(8, 25); this.pushAll(); await wait(.5);
  },
  dirName(a, b) { const dx = b.x - a.x, dz = b.z - a.z; return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'Osten' : 'Westen') : (dz > 0 ? 'Süden' : 'Norden'); },
  pathHint(id) { let n = this.board.nodes[id], d = 1; const seen = new Set(); while (d < 50 && n && !seen.has(n.id)) { if (n.id === this.cloutNode) return `Rampenlicht in ${d}`; seen.add(n.id); n = this.board.nodes[n.next[0]]; d++; } return ''; },
  botPath(p, n) { let best = 0, bd = 99; n.next.forEach((id, i) => { const h = this.pathHint(id); const d = h ? +h.split(' ').pop() : 60; if (d < bd || (d === bd && Math.random() < .5)) { bd = d; best = i; } }); return Math.random() < .8 ? best : irnd(0, n.next.length - 1); },
  botCard(p, used) { if (used) return { a: 'roll' }; for (let i = 0; i < p.cards.length; i++) { if (p.cards[i] === 'mirror') continue; if (Math.random() < .55) return { a: 'card', i }; } return { a: 'roll' }; },
  async pickTarget(p, title) {
    const others = this.players.filter(q => q !== p);
    const r = await this.ask(p, { type: 'target', title, options: others.map(q => ({ id: q.id, name: q.name, av: q.av, col: q.col, kohle: q.kohle, clout: q.clout })) }, () => ({ a: 'target', id: this.standings().find(q => q !== p).id }));
    return this.players[r.id] && this.players[r.id] !== p ? this.players[r.id] : others[0];
  },
  async useCard(p, cid, mod) {
    const C = CARDS[cid]; await this.banner(`${C.icon}  ${C.name}`, `${p.name}: ${C.desc}`, 1.7);
    if (cid === 'dbl') mod.dice = 2; if (cid === 'wind') mod.plus += 3; if (cid === 'gold') mod.gold = true;
    if (cid === 'comp') { const r = await this.ask(p, { type: 'number10', title: 'Wohin, Chef?' }, () => ({ a: 'num', v: irnd(4, 10) })); mod.exact = clamp(r.v | 0, 1, 10); }
    if (cid === 'bell') await this.moveClout('Fake News! Das Rampenlicht zieht um …');
    if (C.target) {
      let tgt = await this.pickTarget(p, C.name + ': Wen erwischt es?'); let src = p;
      if (tgt.cards.includes('mirror')) { tgt.cards = tgt.cards.filter(c => c !== 'mirror'); this.focus(tgt.pos.x, tgt.pos.z, 2.6); await this.banner('⚖️  Einspruch!', `${tgt.name}s Anwalt schmettert die Karte zurück. Kostenpflichtig.`, 2.2); [src, tgt] = [tgt, p]; }
      if (cid === 'crab') { const amt = Math.min(tgt.kohle, irnd(5, 10)); tgt.kohle -= amt; src.kohle += amt; this.focus(tgt.pos.x, tgt.pos.z, 2.6); Audio.sfx.bad(); vib(tgt, [200]); FX.float(...this.scr(tgt), `−${amt} €`, '#ff7a7a', 40); await wait(1); this.focus(src.pos.x, src.pos.z, 2.6); FX.float(...this.scr(src), `+${amt} €`, '#9f9', 40); Audio.sfx.coin(); this.notify(`${src.name} hat ${tgt.name} ${amt} Kohle abgezogen.`); await wait(1); }
      if (cid === 'anchor') { tgt.anchor = true; vib(tgt, [150]); this.focus(tgt.pos.x, tgt.pos.z, 2.6); await this.banner('🔒  Parkkralle', `${tgt.name} würfelt nächstes Mal nur 1–3.`, 1.8); this.notify(`${tgt.name} hat eine Parkkralle.`); }
      if (cid === 'swap') { const a = src.node, b = tgt.node; Audio.sfx.whoosh(); src.node = b; tgt.node = a; const pa = { ...src.pos }; src.pos = { x: tgt.pos.x, z: tgt.pos.z, hop: 0 }; tgt.pos = { x: pa.x, z: pa.z, hop: 0 }; FX.burst(...this.scr(src), 30, '#fff', 300, .8, 8, 0); FX.burst(...this.scr(tgt), 30, '#fff', 300, .8, 8, 0); this.focus(p.pos.x, p.pos.z, 2.4); await wait(1.2); }
    }
    this.focus(p.pos.x, p.pos.z, 2.6); this.pushAll();
  },
  async hop(p, nid) {
    const n = this.board.nodes[nid]; const T = .3 / this.fast; p.ry = Math.atan2(n.x - p.pos.x, n.z - p.pos.z); p.node = nid;
    p.anim = { fx: p.pos.x, fz: p.pos.z, tx: n.x, tz: n.z, t0: now(), T }; Audio.sfx.hop();
    await new Promise(res => setTimeout(res, T * 1000 + 10));
    p.anim = null; p.pos.x = n.x; p.pos.z = n.z; p.pos.hop = 0;
  },
  async cloutOffer(p) {
    this.focus(p.pos.x, p.pos.z, 3);
    if (p.kohle < CLOUT_PRICE) { await this.banner('Im Rampenlicht', `${p.name} ist pleite (${p.kohle}/${CLOUT_PRICE}). Clout gibt’s nicht auf Pump.`, 2); return; }
    const r = await this.ask(p, { type: 'yesno', title: 'Clout kaufen?', text: `${CLOUT_PRICE} Kohle für 1 Clout. Ruhm ist teuer, aber dafür vergänglich.`, yes: `Kaufen (${CLOUT_PRICE} €)`, no: 'Lieber nicht' }, () => ({ a: 'yes' }));
    if (r.a === 'yes') {
      p.kohle -= CLOUT_PRICE; p.clout++; Audio.sfx.star(); vib(p, [80, 40, 80, 40, 200]); const [sx, sy] = this.scr(p); FX.confetti(sx, sy, 90); FX.burst(sx, sy, 30, '#fff', 400, 1.2, 10, 0, 'star');
      this.flashCol = AV.rgb(p.col); this.flashT = 1; this.news(`${p.name} kauft sich Clout. Fans: „Wer?“`); this.notify(`${p.name} hat jetzt ${p.clout} Clout.`);
      await this.banner('★  CLOUT  ★', `${p.name} hat jetzt ${p.clout}. Die Fans rasten aus (beide).`, 2.4); await this.moveClout('Das Rampenlicht zieht weiter …');
      this.focus(p.pos.x, p.pos.z, 2.6);
    }
  },
  async moveClout(txt) {
    const from = this.board.nodes[this.cloutNode]; this.cloutNode = this.pickCloutNode(this.cloutNode); const to = this.board.nodes[this.cloutNode];
    this.cloutFly = { fx: from.x, fz: from.z, tx: to.x, tz: to.z, t: 0 }; this.overview(); Audio.sfx.whoosh();
    await this.banner(txt, `Neuer Ort: ${CITY.DISTRICTS[to.dist]}, ${to.seg}`, 2.2); this.cloutFly = null;
  },
  async shop(p, passing) {
    const items = Object.entries(CARDS).map(([id, c]) => ({ id, name: c.name, price: c.price, desc: c.desc, icon: c.icon }));
    this.focus(p.pos.x, p.pos.z, 3);
    const deal = pick(['Heute: 0 % Rabatt auf alles!', 'Neu: Chips mit Chipsgeschmack.', 'Kassiererin Krähe sagt: „Na?“', 'Pfandannahme defekt seit 2014.']);
    if (p.bot) { const aff = items.filter(i => i.price <= p.kohle - 6 && p.cards.length < 3); if (aff.length && Math.random() < .7) { const it = pick(aff); p.kohle -= it.price; p.cards.push(it.id); Audio.sfx.coin(); await this.banner('🛒  Hitmarkt', `${p.name} kauft ${it.icon} ${it.name}. ${deal}`, 1.8); } return; }
    await this.banner('🛒  Hitmarkt', deal, 1.2);
    for (let k = 0; k < 2; k++) {
      const r = await this.ask(p, { type: 'shop', items, canBuy: p.cards.length < 3, title: 'Hitmarkt', deal }, () => ({ a: 'leave' }), 40);
      if (r.a !== 'buy') return; const it = CARDS[r.id]; if (!it || it.price > p.kohle || p.cards.length >= 3) return;
      p.kohle -= it.price; p.cards.push(r.id); Audio.sfx.coin(); FX.float(...this.scr(p), `${it.icon} ${it.name}`, '#fff', 30);
    }
  },
  async land(p, mod) {
    const n = this.board.nodes[p.node]; const m = this.mult(); const [sx, sy] = this.scr(p); this.focus(p.pos.x, p.pos.z, 2.8); this.landNode = n; setTimeout(() => { if (this.landNode === n) this.landNode = null; }, 2600 / this.fast);
    const gain = (v) => { const k = mod.gold && v > 0 ? 3 : 1; if (mod.gold && v < 0) v = 0; v *= k; p.kohle = Math.max(0, p.kohle + v); FX.float(sx, sy - 30, (v >= 0 ? '+' : '−') + Math.abs(v) + ' €', v >= 0 ? '#bfffc8' : '#ff8a8a', 46); if (v > 0) { Audio.sfx.coin(); FX.burst(sx, sy, 16, '#fff', 260, .8, 7, 400); vib(p, [40]); } else if (v < 0) { Audio.sfx.bad(); vib(p, [250]); } return v; };
    switch (n.type) {
      case 'plus': gain(3 * m); await wait(1); break;
      case 'start': await this.banner('Späti am Eck', 'Der Besitzer kennt dich. +5 Kohle, weil er dich mag. Oder Mitleid.', 1.6); gain(5 * m); break;
      case 'minus': p.red++; await this.banner('Strafzettel', pick(['Falsch geparkt. Du hast kein Auto. Egal.', 'Zu laut gegessen. −3.', 'Bei Rot über die Straße. Die Ratte hat gepetzt.']), 1.4, '#ff8a8a'); gain(-3 * m); break;
      case 'card': { const c = pick(['dbl', 'wind', 'wind', 'crab', 'anchor', 'swap', 'gold', 'mirror', 'comp', 'bell']); Audio.sfx.card(); if (this.giveCard(p, c)) await this.banner(`Hinterhof-Deal: ${CARDS[c].icon} ${CARDS[c].name}`, `Ein Typ im Trenchcoat steckt ${p.name} eine Karte zu. ${CARDS[c].desc}`, 2.2); break; }
      case 'shop': await this.shop(p, false); break;
      case 'boost': await this.banner('Pfandautomat', 'Er funktioniert! Ein Wunder. +6 Kohle.', 1.8); gain(6); break;
      case 'storm': CITY.S.flash = 1; Audio.sfx.flash(); this.shake(.4); await this.banner('BLITZER', `${p.name} war zu schnell. Zu Fuß. −5 Kohle und ein unvorteilhaftes Foto.`, 2, '#fff36b'); p.red++; gain(-5 * m); break;
      case 'whirl': { Audio.sfx.train(); const other = this.board.whirls.find(w => w.id !== n.id) || n; await this.banner('U-Bahn', `${p.name} steigt in die U6. Nächster Halt: ${CITY.DISTRICTS[other.dist]}.`, 1.8); this.whirl = { p, t: 0 }; await wait(.8); p.node = other.id; p.pos = { x: other.x, z: other.z, hop: 0 }; this.whirl = null; this.focus(p.pos.x, p.pos.z, 2.8); await wait(1); break; }
      case 'duel': await this.duel(p); break;
      case 'event': await this.event(p, gain); break;
    }
    this.pushAll();
  },
  async event(p, gain) {
    const e = pick(['racc', 'viral', 'gentri', 'pfand', 'taxi', 'influ', 'blackout', 'shit', 'pigeon', 'weather', 'tax']); Audio.sfx.radio();
    const o = pick(this.players.filter(q => q !== p)) || p;
    if (e === 'racc') { const v = Math.min(p.kohle, 5); await this.radio(`Waschbär-Überfall! Ein Waschbär mit Sonnenbrille klaut ${p.name} ${v} Kohle und verliert sie bei ${o.name}.`); p.kohle -= v; o.kohle += v; vib(p, [200]); vib(o, [50]); }
    if (e === 'viral') { await this.radio(`${p.name} ist viral! Ein Video, wie ${p.name} gegen eine Laterne läuft: 2 Millionen Views. +8 Kohle.`); gain(8); }
    if (e === 'gentri') { const s = this.players.slice().sort((a, b) => b.kohle - a.kohle); const rich = s[0], poor = s[s.length - 1]; if (rich !== poor) { const v = Math.min(rich.kohle, 6); rich.kohle -= v; poor.kohle += v; await this.radio(`Gentrifizierung, aber rückwärts: ${rich.name} zahlt ${poor.name} ${v} Kohle Mietzuschuss. Freiwillig. Ungefähr.`); } else { await this.radio('Alle gleich arm. Sozialismus erreicht. +5.'); gain(5); } }
    if (e === 'pfand') { await this.radio('Pfandflaschen-Regen! Nach einem Festival liegen überall Flaschen. Alle +4.'); this.players.forEach(q => { q.kohle += 4; vib(q, [40]); }); Audio.sfx.coin(); }
    if (e === 'taxi') { await this.radio(`Ein Schwarztaxi bringt ${p.name} direkt vors Rampenlicht. Kostet nur ein bisschen Würde.`); const tgt = this.board.nodes.find(n => n.next.includes(this.cloutNode)) || this.board.nodes[this.cloutNode]; p.node = tgt.id; p.pos = { x: tgt.x, z: tgt.z, hop: 0 }; this.focus(tgt.x, tgt.z, 2.8); await wait(1); }
    if (e === 'influ') { const c = pick(Object.keys(CARDS)); await this.radio(`Influencer-Deal! ${p.name} bekommt ${CARDS[c].icon} ${CARDS[c].name} von einer Marke, die es nächste Woche nicht mehr gibt.`); this.giveCard(p, c); }
    if (e === 'blackout') { CITY.S.blackout = 1; Audio.sfx.power(); await this.radio('Stromausfall! LUMEN hat vergessen, die eigene Stromrechnung zu zahlen. Bis Rundenende ist es dunkel. Alle +2 Kohle aus der Kaffeekasse.', 3.4); this.players.forEach(q => q.kohle += 2); }
    if (e === 'shit') { await this.radio(`Shitstorm! Jemand hat ${p.name}s alte Posts gefunden. −5 Kohle für die PR-Agentur.`); p.red++; gain(-5); }
    if (e === 'pigeon') { Audio.sfx.flap(); await this.radio(`Eine Taube hat ${p.name} getroffen. Das bringt Glück, sagt man. Also: +3 Kohle. Und ein Fleck.`); gain(3); }
    if (e === 'weather') { const w = pick(['regen', 'nebel', 'klar', 'gewitter', 'smog'].filter(x => x !== this.weather)); CITY.setWeather(w); this.weather = w; await this.radio(`Wetterumschwung: ${W_NAME[w]}. Unser Meteorologe hat gewürfelt. Alle +2.`); this.players.forEach(q => q.kohle += 2); }
    if (e === 'tax') { const v = Math.max(1, Math.round(p.kohle * .1)); await this.radio(`Post vom Finanzamt für ${p.name}. 10 % auf alles, außer auf Tiernahrung. −${v}.`); p.kohle -= v; vib(p, [200]); }
    this.news(pick(NEWS));
  },
  async duel(p) {
    const others = this.players.filter(q => q !== p); if (!others.length) return;
    await this.banner('BEEF!', `${p.name} sucht Streit. Einsatz: 8 Kohle.`, 1.8, '#ff6bd0');
    const o = await this.pickTarget(p, 'Mit wem hast du Beef?');
    const id = pick(MG.list.filter(m => m.duel).map(m => m.id)); const res = await this.playMG(id, [p, o], { duel: true, rounds: 3 });
    const win = res.order[0].length === 1 ? this.players[res.order[0][0]] : null;
    if (win) { const lose = win === p ? o : p; const v = Math.min(8, lose.kohle); lose.kohle -= v; win.kohle += v; this.news(`${win.name} gewinnt Beef gegen ${lose.name}. Diss-Track folgt.`); await this.banner(`${win.name} gewinnt den Beef`, `+${v} Kohle von ${lose.name}.`, 2.4, pRGBs(win.col)); }
    else await this.banner('Unentschieden', 'Beide gehen nach Hause und posten was Passiv-Aggressives.', 2);
  },
  async minigameRound() {
    const n = this.players.length; this.bag = this.bag && this.bag.length ? this.bag : shuffle(MG.list.filter(m => n >= m.minP && !m.duelOnly).map(m => m.id));
    const id = this.bag.pop(); this.overview();
    this.roulette = { t: 0, items: shuffle(MG.list.filter(m => !m.duelOnly)), target: MG.get(id), stop: 3.2 / this.fast }; Audio.sfx.dice();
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
    this.mgState.phase = 'count'; this.mgState.t = 0; this.pushAll();
    for (const s of ['3', '2', '1']) { this.mgState.cd = s; this.mgState.t = 0; Audio.sfx.count(); players.forEach(p => vib(p, [30])); await wait(.8); }
    this.mgState.cd = 'LOS'; Audio.sfx.go(); players.forEach(p => vib(p, [120]));
    this.mgState.phase = 'play'; this.mgState.t = 0; if (this.mg.inst.start) this.mg.inst.start(); this.pushAll();
    await new Promise(res => { this.mgDone = res; });
    this.mgState.phase = 'end'; this.mgState.t = 0; Audio.sfx.fanfare(); await wait(1.6);
    const r = this.mg.inst.result(); const gain = {}, place = {}; const rew = opt.duel ? [0, 0] : [10, 6, 3, 1, 1, 1, 1, 1];
    let pl = 0; r.order.forEach(gr => { gr.forEach(pid => { place[pid] = pl + 1; gain[pid] = r.payout ? r.payout[pid] : (rew[pl] ?? 1); }); pl += gr.length; });
    if (!this.arcadeMode) { for (const p of players) { p.kohle += gain[p.id] || 0; p.maxKohle = Math.max(p.maxKohle, p.kohle); } if (!opt.duel) r.order[0].forEach(pid => this.players[pid].mgWins++); }
    if (r.records) this.saveRecords(r.records);
    this.mgState.phase = 'result'; this.mgState.res = { ...r, gain, place }; this.mgState.t = 0; this.pushAll();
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
    const awards = [{ name: 'Minispiel-Profi', why: 'die meisten Minispiel-Siege', key: p => p.mgWins }, { name: 'Geldsack', why: 'die meiste Kohle auf einmal', key: p => p.maxKohle }, { name: 'Pechvogel', why: 'die meisten Strafzettel und Blitzer', key: p => p.red }];
    for (const a of awards) { const best = Math.max(...this.players.map(a.key)); const ws = this.players.filter(p => a.key(p) === best && best > 0); if (!ws.length) continue; ws.forEach(w => w.clout++); this.focus(ws[0].pos.x, ws[0].pos.z, 2.8); Audio.sfx.star(); ws.forEach(w => vib(w, [80, 40, 160])); await this.banner(a.name, `${ws.map(w => w.name).join(' & ')}: für ${a.why}. +1 Clout`, 3.2); }
    const st = this.standings(); const win = st[0]; this.winner = win;
    // everyone walks to the plaza
    this.players.forEach((p, i) => { const a = i / this.players.length * TAU; p.pos = { x: 1200 + Math.cos(a) * 120, z: 750 + 190 + Math.sin(a) * 30, hop: 0 }; p.ry = Math.PI; });
    this.focus(1200, 820, 3.4); await wait(1.2); await this.banner('Den Schlüssel zum LUMEN-Turm bekommt …', '', 2.6);
    S.towerCol = AV.rgb(win.col); const t0 = now(); const lt = setInterval(() => { S.towerOn = clamp((now() - t0) / 2, 0, 1); if (S.towerOn >= 1) clearInterval(lt); }, 50);
    Audio.sfx.fanfare(); FX.confetti(innerWidth / 2, innerHeight / 3, 160); this.players.forEach(p => vib(p, p === win ? [100, 50, 100, 50, 400] : [100]));
    this.focus(1200, 750, 1.6);
    await this.banner(`${win.name}`, `${win.clout} Clout · ${win.kohle} Kohle · Hit leuchtet in deiner Farbe.`, 4.5, pRGBs(win.col));
    this.overview(); S.tod = Math.floor(S.tod / 5) * 5 + 4;
    this.saveGame(st); this.podium = { t: 0, st }; this.pushAll(); Audio.music('party');
    await wait(12); this.podium = null; S.towerOn = 0;
    this.scene = 'lobby'; this.round = 0; this.finaleAnnounced = false; this.winner = null; this.players.forEach(p => p.ready = p.bot); LOBBY.show(); this.pushAll();
  },
  saveGame(st) {
    const hof = store.get('hof2', { games: [], records: {}, wins: {} });
    hof.games.unshift({ d: new Date().toISOString().slice(0, 10), mode: this.mode, rounds: this.rounds, res: st.map(p => ({ n: p.name, s: p.clout, m: p.kohle, bot: p.bot })) }); hof.games = hof.games.slice(0, 20);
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
      if (ms.phase === 'play' && I) { const k = ['drive', 'brawl', 'paint', 'stick', 'aim'].includes(this.mg.def.ctrl) ? (NET.qs.has('tempo') ? +NET.qs.get('tempo') : .8) : 1; const gdt = dt * k; for (const p of this.mg.players) if (p.bot || !p.connected) try { I.botTick(p, gdt); } catch (e) { console.error(e); } I.update(gdt); if (I.done && this.mgDone) { const r = this.mgDone; this.mgDone = null; r(); } }
    }
  },
  playerLights() {
    const L = []; for (const p of this.players) { const cur = this.curPlayer === p; const c = AV.rgb(p.col); L.push({ x: p.pos.x, y: 46, z: p.pos.z + 10, r: cur ? 220 : 130, c, i: cur ? 1.9 : 1.1 }); if (cur) L.push({ x: p.pos.x, y: 300, z: p.pos.z, r: 620, c, i: .55 + Math.sin(CITY.S.t * 2) * .08 }); } return L;
  },
  draw() {
    const c = this.c, d = this.dpr, cw = this.cw, ch = this.ch;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cw, ch);
    if (this.fatal) { c.fillStyle = '#000'; c.fillRect(0, 0, cw, ch); G.wrap(c, this.fatal, cw / 2, ch / 2, cw - 80, 34, 26, '#fff'); return; }
    if (!this.ready) { this.drawBoot(c, cw, ch); return; }
    if (this.scene === 'mg' && this.mg) this.drawMG(c, cw, ch); else this.drawWorld(c, cw, ch);
    c.setTransform(d, 0, 0, d, 0, 0);
    if (this.scene !== 'mg') FX.draw(c);
    this.drawBanners(c, cw, ch);
    if (this.transDir) this.drawTransition(c, cw, ch);
    if (this.scene === 'title') this.drawTitle(c, cw, ch);
  },
  drawBoot(c, cw, ch) { c.fillStyle = '#060607'; c.fillRect(0, 0, cw, ch); const t = performance.now() / 1000; G.text(c, 'HIT THE TOWN', cw / 2, ch / 2 - 20, Math.min(110, cw / 9), `rgba(255,255,255,${.6 + Math.sin(t * 7) * .2})`, 'center', null); G.t(c, 'Stadt wird gebaut … Laternen werden privatisiert …', cw / 2, ch / 2 + 50, 18, '#999', 'center'); },
  drawWorld(c, cw, ch) {
    const S = CITY.S; const sh = this.shakeAmt * 14;
    const cam = { mode: 'field', x: this.cam.x + rnd(-sh, sh), z: this.cam.z + rnd(-sh, sh), zoom: this.cam.zoom };
    const showPieces = this.scene === 'board' || this.scene === 'final';
    const extra = showPieces ? this.playerLights() : [];
    // clout spotlight
    if (this.scene !== 'title' && this.scene !== 'lobby') {
      const sn = this.board.nodes[this.cloutNode]; let x = sn.x, z = sn.z, y = 34;
      if (this.cloutFly) { const u = ease.inOut(clamp(this.cloutFly.t / 1.6, 0, 1)); x = lerp(this.cloutFly.fx, this.cloutFly.tx, u); z = lerp(this.cloutFly.fz, this.cloutFly.tz, u); y += Math.sin(u * Math.PI) * 140; }
      const t = S.t; R3.draw(PROPS.M.star, M4.trs(new Float32Array(16), x, y + Math.sin(t * 2) * 4, z, t * 1.6, 0, 0, 13), { anchor: [x, z], emis: [.9, .85, .7], tint: [1, 1, 1, 1] });
      R3.glow(PROPS.M.beam, M4.trs(new Float32Array(16), x, 0, z, 0, 0, 0, 40, 320, 40), { anchor: [x, z], tint: [1, .97, .85, .55] });
      R3.glow(PROPS.M.glowDisc, M4.trs(new Float32Array(16), x, 1.2, z, 0, 0, 0, 44), { anchor: [x, z], tint: [1, .97, .9, .5] });
      extra.push({ x, y: 120, z, r: 230, c: [1, .97, .9], i: 2.2 });
      this.cloutPos = [x, y, z];
    }
    if (showPieces) { this.drawPieces(); this.drawSpaces(); }
    if (this.scene === 'lobby') this.drawLobbyAvatars();
    if (this.dice && this.dice.p) { const p = this.dice.p, D = this.dice; const y = 95 + Math.sin(D.t * 5) * 4 + (D.rolling ? Math.abs(Math.sin(D.t * 9)) * 10 : 0); R3.draw(DICE.mesh, Q.mat(D.q, [p.pos.x, y, p.pos.z + 6], 13), { anchor: [p.pos.x, p.pos.z], tint: [1, 1, 1, 1] }); extra.push({ x: p.pos.x, y: y + 40, z: p.pos.z + 30, r: 120, c: [1, 1, 1], i: .9 }); }
    if (this.choice) for (const n of this.choice.opts) { R3.glow(PROPS.M.glowDisc, M4.trs(new Float32Array(16), n.x, 2, n.z, 0, 0, 0, 34 + Math.sin(S.t * 6) * 4), { anchor: [n.x, n.z], tint: [...AV.rgb(this.choice.p.col), .9] }); }
    const { lights, A } = CITY.draw(cam, extra);
    const fl = this.flashT || 0;
    R3.frame({ cam, time: CITY.S.t, push: this.players.map(p => [p.pos.x, p.pos.z, 34]), field: CITY.FIELD, fieldK: CITY.FK, lights, sky: A.sky, gnd: A.gnd, sunCol: A.sun, sunDir: A.dir, bg: A.bg, exposure: A.exp + fl * .5, bloom: .9 - A.day * .55, bloomTh: .75 + A.day * .15, shadowCenter: [1200, 0, 750], shadowR: 1450, fade: [.55, .55, .6], fadeA: S.fog * .28, ink: .75, sat: .9 });
    // 2D overlay labels
    if (this.scene !== 'title') this.drawMapLabels(c);
    if (showPieces) this.drawLabels(c);
    if (this.scene === 'board' || this.scene === 'final') this.drawHUD(c, cw, ch);
    if (this.story) this.drawStory(c, cw, ch);
    if (this.roulette) this.drawRoulette(c, cw, ch);
    if (this.podium) this.drawPodium(c, cw, ch);
    if (this.scene === 'board' || this.scene === 'final') { this.drawBubbles(c); this.drawToast(c, cw, ch); }
  },
  drawPieces() {
    const groups = {}; this.players.forEach(p => { (groups[p.node] = groups[p.node] || []).push(p); }); const t = CITY.S.t;
    for (const p of this.players) {
      const g = groups[p.node] || [p]; const moving = !!p.anim; let ox = 0, oz = 0;
      if (g.length > 1 && !moving && this.scene !== 'final') { const i = g.indexOf(p); const a = i / g.length * TAU; ox = Math.cos(a) * 15; oz = Math.sin(a) * 12; }
      const cur = this.curPlayer === p; const mood = moving ? 'walk' : (this.scene === 'final' ? (this.winner === p ? 'cheer' : 'idle') : cur ? (this.dice ? 'phone' : 'idle') : p.emote ? 'dance' : 'idle');
      const x = p.pos.x + ox, z = p.pos.z + oz;
      AV.draw(p.av, x, p.pos.hop, z, cur ? 1.3 : 1.05, { t, ry: moving ? p.ry : (this.scene === 'final' ? Math.PI * 0 : Math.sin(t * .3 + p.seed) * .5), mood, ph: t * 12, seed: p.seed, col: p.col, anchor: [x, z] });
      if (cur) R3.glow(PROPS.M.glowDisc, M4.trs(new Float32Array(16), x, 2.2, z, 0, 0, 0, 30 + Math.sin(t * 5) * 3), { anchor: [x, z], tint: [...AV.rgb(p.col), .8] });
      if (this.whirl && this.whirl.p === p) R3.glow(PROPS.M.beam, M4.trs(new Float32Array(16), x, 0, z, 0, 0, 0, 26, 160, 26), { anchor: [x, z], tint: [.5, .95, 1, .8] });
    }
  },
  drawSpaces() {
    const B = this.board, S = CITY.S; const seen = new Set();
    for (const p of this.players) { const n = B.nodes[p.node]; if (n && !seen.has(n.id)) { CITY.space(n, .3, .75); seen.add(n.id); } }
    const cp = this.curPlayer; if (cp && !this.landNode) { const moving = this.steps > 0; const k = moving ? this.steps : (!this.dice && !this.choice ? 10 : 0); let n = B.nodes[cp.node]; for (let i = 1; i <= k; i++) { n = B.nodes[n.next[0]]; if (!n || n.next.length > 1 && i < k) { if (n) CITY.space(n, .5, .8); break; } const a = moving ? (i === k ? 1 : .55) : .55 * (1 - i / 11); CITY.space(n, a, moving && i === k ? 1.1 + Math.sin(S.t * 8) * .06 : .8); } }
    if (this.landNode) CITY.space(this.landNode, 1, 1.25 + Math.sin(S.t * 8) * .08);
    if (this.choice) for (const n of this.choice.opts) CITY.space(n, .9, 1);
  },
  drawMapLabels(c) {
    const A = CITY.atmo(); const day = A.day > .5; const zk = this.cam.zoom / this.overviewZ(); c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const L of CITY.labels) {
      if (L.k === 'g' && zk < 1.7) continue; if (L.k === 's' && zk < 1.15) continue; if (L.k === 'd' && zk > 2.3) continue;
      const [x, y] = R3.project(L.x, 1, L.z, [L.x, L.z]); if (x < -150 || y < -40 || x > this.cw + 150 || y > this.ch + 40) continue;
      const [x2, y2] = R3.project(L.x + L.tx * 40, 1, L.z + L.tz * 40, [L.x, L.z]); let a = Math.atan2(y2 - y, x2 - x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.translate(x, y); c.rotate(L.k === 'd' ? 0 : a);
      if (L.k === 'd') { const sz = Math.max(18, Math.min(46, this.cam.zoom * 70)); c.font = `400 ${sz}px ${FONT_H}`; try { c.letterSpacing = (sz * .35) + 'px'; } catch (e) { } c.fillStyle = day ? 'rgba(0,0,0,.32)' : 'rgba(255,255,255,.22)'; c.fillText(L.t, 0, 0); }
      else { const sz = L.k === 'm' ? 12 : L.k === 's' ? 11 : 10; c.font = `700 ${sz}px ${FONT_T}`; try { c.letterSpacing = '2.5px'; } catch (e) { } const s = L.t.toUpperCase(); c.lineWidth = 3; c.strokeStyle = day ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.6)'; c.strokeText(s, 0, 0); c.fillStyle = day ? 'rgba(20,20,22,.75)' : 'rgba(235,232,225,.7)'; c.fillText(s, 0, 0); }
    }
    try { c.letterSpacing = '0px'; } catch (e) { } c.restore(); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  },
  drawLabels(c) {
    const t = CITY.S.t;
    for (const p of this.players) {
      const [x, y] = R3.project(p.pos.x, 78 + p.pos.hop, p.pos.z, [p.pos.x, p.pos.z]); const cur = this.curPlayer === p;
      if (cur || this.cam.zoom > this.overviewZ() * 1.8) { c.font = `700 13px ${FONT_T}`; const w = c.measureText(p.name).width + 26; G.rr(c, x - w / 2, y - 30, w, 20, 3); c.fillStyle = "rgba(0,0,0,.7)"; c.fill(); c.fillStyle = pRGBs(p.col); c.fillRect(x - w / 2 + 7, y - 23, 6, 6); G.t(c, p.name, x + 6, y - 20, 13, "#fff", "center", 700); }
      if (cur && !this.dice && this.steps > 0) G.text(c, String(this.steps), x, y - 58 + Math.sin(t * 6) * 3, 34, '#fff', 'center', 'rgba(0,0,0,.8)');
      if (p.emote) { const k = ease.back(clamp(p.emote.t * 3, 0, 1)); c.save(); c.translate(x + 22, y - 44); c.scale(k, k); c.font = '28px system-ui'; c.textAlign = 'center'; c.fillText(p.emote.k, 0, 0); c.restore(); }
    }
    if (this.dice && this.dice.p && !this.dice.rolling && this.dice.v) { const p = this.dice.p; const [x, y] = R3.project(p.pos.x, 150, p.pos.z, [p.pos.x, p.pos.z]); G.text(c, String(this.dice.v), x, y - 20, 54, '#fff', 'center', 'rgba(0,0,0,.85)'); }
    if (this.choice) { const P = this.choice.p; this.choice.opts.forEach((n, i) => { const [x, y] = R3.project(n.x, 20, n.z, [n.x, n.z]); G.t(c, n.seg, x, y - 26, 14, '#fff', 'center', 700); }); }
  },
  drawHUD(c, cw, ch) {
    const st = this.standings(); const n = this.players.length; const w = Math.min(232, (cw - 40) / n - 8); const y = ch - 104; const x0 = cw / 2 - (n * (w + 8) - 8) / 2; const t = CITY.S.t;
    this.players.forEach((p, i) => {
      const x = x0 + i * (w + 8); const cur = this.curPlayer === p; const yy = y - (cur ? 8 : 0); const pc = pRGBs(p.col);
      G.panel(c, x, yy, w, 70, 4, cur ? 'rgba(18,18,20,.94)' : 'rgba(10,10,12,.8)', cur ? pc : 'rgba(255,255,255,.1)');
      c.fillStyle = pc; c.fillRect(x, yy, w, 3);
      G.text(c, String(st.indexOf(p) + 1), x + 18, yy + 36, 30, 'rgba(255,255,255,.9)', 'center', null);
      G.text(c, p.name.toUpperCase() + (p.connected || p.bot ? '' : ' ⚠'), x + 36, yy + 20, 18, '#fff', 'left', null);
      G.clout(c, x + 46, yy + 49, .75, t); G.m(c, String(p.clout), x + 60, yy + 50, 20, '#fff');
      G.coin(c, x + 104, yy + 49, .9); G.m(c, String(p.kohle), x + 118, yy + 50, 20, '#e8e4da');
      if (p.cards.length) G.m(c, '▮'.repeat(p.cards.length), x + w - 10, yy + 20, 12, 'rgba(255,255,255,.6)', 'right');
      if (p.anchor) G.t(c, 'KRALLE', x + w - 10, yy + 50, 11, '#ff8a8a', 'right', 700);
    });
    // top bar
    G.panel(c, 16, 14, 330, 54, 4); G.text(c, 'HIT THE TOWN', 30, 41, 26, '#fff', 'left', null); G.m(c, this.round ? `R${Math.min(this.round, this.rounds)}/${this.rounds}` : '', 200, 34, 15, '#bbb'); G.m(c, this.clockStr(), 200, 54, 15, '#fff');
    G.t(c, `${TOD_NAME[this.tod || 0]} · ${W_NAME[this.weather || 'klar']}`, 270, 44, 12, '#999', 'left', 600);
    if (this.finaleAnnounced) { G.panel(c, 356, 14, 150, 54, 4, 'rgba(120,10,30,.85)'); G.text(c, 'LAST CALL ×2', 431, 41, 22, '#fff', 'center', null); }
    const onAir = (Math.sin(t * 3) > 0); G.panel(c, cw - 196, 14, 180, 54, 4); c.fillStyle = onAir ? '#ff3a4a' : '#5a1a20'; c.beginPath(); c.arc(cw - 176, 41, 7, 0, TAU); c.fill(); G.text(c, 'ON AIR', cw - 160, 34, 18, '#fff', 'left', null); G.m(c, 'HIT-RADIO 66,6', cw - 160, 54, 12, '#aaa');
  },
  drawBubbles(c) {
    for (const b of CITY.bubbles) { const [x, y] = R3.project(b.x, b.y, b.z, [b.x, b.z]); const k = Math.min(1, b.t / .2) * (1 - clamp((b.t - b.dur + .3) / .3, 0, 1)); if (k <= 0) continue; c.save(); c.globalAlpha = k; c.font = `700 14px ${FONT_T}`; const w = c.measureText(b.text).width + 20; const yy = y - 26 - (1 - k) * 8;
      G.rr(c, x - w / 2, yy - 14, w, 28, 12); c.fillStyle = '#f2efe8'; c.fill(); c.beginPath(); c.moveTo(x - 6, yy + 13); c.lineTo(x + 2, yy + 22); c.lineTo(x + 6, yy + 13); c.fill(); G.t(c, b.text, x, yy + 1, 14, '#111', 'center', 700); c.restore(); }
  },
  drawToast(c, cw, ch) {
    if (this.userCam) { const tx = 'FREIE KAMERA · Doppeltippen = zurück zum Spiel'; c.font = `700 14px ${FONT_T}`; const w = c.measureText(tx).width + 30; G.panel(c, cw / 2 - w / 2, 20, w, 32, 16, 'rgba(10,10,12,.8)', 'rgba(255,255,255,.2)'); G.t(c, tx, cw / 2, 37, 14, '#fff', 'center', 700); }
    const T = this.toast; if (!T) return; const k = clamp(T.t / .35, 0, 1) * (1 - clamp((T.t - 6.4) / .6, 0, 1)); if (k <= 0) return;
    const w = Math.min(420, cw * .4), x = cw - 16 - w, y = 76 + (1 - ease.out(Math.min(1, T.t / .35))) * -20;
    c.save(); c.globalAlpha = k; c.font = `500 15px ${FONT_T}`; const words = T.s.split(' '); const lines = []; let ln = '';
    for (const wd of words) { const tt = ln ? ln + ' ' + wd : wd; if (c.measureText(tt).width > w - 28 && ln) { lines.push(ln); ln = wd; } else ln = tt; } if (ln) lines.push(ln);
    const h = 34 + lines.length * 20; G.panel(c, x, y, w, h, 4, 'rgba(10,10,12,.86)', 'rgba(255,255,255,.12)'); c.fillStyle = '#ff3a4a'; c.fillRect(x, y, 4, h);
    G.m(c, 'HIT-RADIO · MELDUNG', x + 16, y + 17, 11, '#ff8a94'); lines.forEach((l, i) => G.t(c, l, x + 16, y + 38 + i * 20, 15, '#eee', 'left', 500)); c.restore();
  },
  drawBanners(c, cw, ch) {
    const b = this.banners[this.banners.length - 1]; if (!b) return; const inT = clamp(b.t / .3, 0, 1), outT = clamp((b.t - b.dur) / .3, 0, 1); const k = ease.out(inT) * (1 - ease.in(outT));
    c.save(); c.globalAlpha = Math.min(1, inT * 2) * (1 - outT); const y = ch * .24;
    const w = Math.min(cw - 40, 940); const subN = b.sub ? G.lines(c, b.sub, w - 80, 22) : 0; const hh = 90 + subN * 30;
    c.translate(cw / 2 + (1 - k) * -60, y);
    if (b.kind === 'radio') {
      G.panel(c, -w / 2, -40, w, hh, 4, 'rgba(10,10,12,.9)', 'rgba(255,255,255,.2)'); c.fillStyle = '#ff3a4a'; c.fillRect(-w / 2, -40, 6, hh);
      G.text(c, '📻  ' + b.title, -w / 2 + 30, -8, 22, '#ff8a92', 'left', null); G.wrap(c, '„' + b.sub + '“', -w / 2 + 30, 32, w - 70, 30, 22, '#f2efe8', 'left', 500);
    } else {
      G.paper(c, -w / 2, -48, w, hh + 8, -.01);
      G.text(c, b.title.toUpperCase(), 0, -6, Math.min(52, w / 14), b.col === '#fff' ? INK : b.col, 'center', b.col === '#fff' ? null : 'rgba(0,0,0,.85)');
      if (b.sub) G.wrap(c, b.sub, 0, 40, w - 80, 30, 22, '#2a2a2e', 'center', 500);
    }
    c.restore();
  },
  drawTransition(c, cw, ch) {
    const u = this.transDir > 0 ? ease.inOut(this.trans) : 1 - ease.inOut(this.trans); if (u <= 0) return;
    c.save(); c.fillStyle = '#0a0a0b'; c.beginPath(); const sk = 160; c.moveTo(-sk, 0); c.lineTo(-sk + (cw + sk * 2) * u, 0); c.lineTo(-sk * 2 + (cw + sk * 2) * u, ch); c.lineTo(-sk * 2, ch); c.closePath(); c.fill();
    c.fillStyle = '#f2efe8'; c.beginPath(); c.moveTo(-sk + (cw + sk * 2) * u, 0); c.lineTo(-sk + (cw + sk * 2) * u + 14, 0); c.lineTo(-sk * 2 + (cw + sk * 2) * u + 14, ch); c.lineTo(-sk * 2 + (cw + sk * 2) * u, ch); c.closePath(); c.fill();
    if (u > .9 && this.trivia) { c.globalAlpha = (u - .9) * 10; G.text(c, 'WUSSTEST DU?', cw / 2, ch / 2 - 50, 40, '#fff', 'center', null); G.wrap(c, this.trivia, cw / 2, ch / 2 + 4, Math.min(cw - 100, 760), 32, 24, '#bbb', 'center', 500); }
    c.restore();
  },
  drawMG(c, cw, ch) {
    const ms = this.mgState, def = this.mg.def, I = this.mg.inst;
    const cfg = I && I.scene ? I.scene() : null;
    if (cfg) { if (this.shakeAmt > 0 && cfg.cam.mode === 'ortho') { /* shake via overlay */ } R3.frame(cfg); }
    const s = Math.min(cw / LW, ch / LH); const ox = (cw - LW * s) / 2, oy = (ch - LH * s) / 2; const d = this.dpr;
    const sh = this.shakeAmt * 16; c.setTransform(d * s, 0, 0, d * s, d * (ox + rnd(-sh, sh)), d * (oy + rnd(-sh, sh)));
    if (I && I.hud && ms.phase !== 'result') I.hud(c); FX.draw(c);
    if (ms.phase === 'intro' || ms.phase === 'count') this.drawMGIntro(c, ms, def);
    if (ms.phase === 'play' && ms.t < 1) G.big(c, 'LOS!', ms.t, LW, LH, '#fff');
    if (ms.phase === 'end') { c.fillStyle = `rgba(0,0,0,${Math.min(.5, ms.t)})`; c.fillRect(0, 0, LW, LH); G.big(c, 'ENDE', ms.t, LW, LH, '#fff'); }
    if (ms.phase === 'result' && ms.res) this.drawResults(c, ms);
    c.setTransform(d, 0, 0, d, 0, 0);
  },
  drawMGIntro(c, ms, def) {
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, LW, LH); const t = ms.t;
    G.paper(c, 150, 110, 1060, 720, -.012);
    G.text(c, (this.mg.opt.duel ? 'BEEF · ' : '') + def.tag.toUpperCase(), 210, 180, 26, '#666', 'left', null);
    G.text(c, def.name.toUpperCase(), 206, 262, 92, INK, 'left', null);
    G.wrap(c, def.story, 210, 350, 940, 38, 28, '#2a2a2e', 'left', 500);
    c.fillStyle = INK; c.fillRect(210, 560, 940, 3); G.text(c, 'SO GEHT’S', 210, 600, 28, INK, 'left', null); G.wrap(c, def.howto, 210, 650, 940, 36, 27, '#111', 'left', 600);
    // gesture demo
    G.panel(c, 1260, 110, 520, 720, 6, 'rgba(12,12,14,.92)', 'rgba(255,255,255,.18)'); GES.draw(c, def.gest && def.gest[0] || def.ctrl, t, 1520, 430, 1.25, 'tablet');
    G.t(c, GES.label(def.gest && def.gest[0] || def.ctrl), 1520, 760, 24, '#fff', 'center', 700);
    this.mg.players.forEach((p, i) => { const n = this.mg.players.length; const x = LW / 2 + (i - (n - 1) / 2) * Math.min(220, 1700 / n); const r = ms.ready.has(p.id); G.panel(c, x - 95, 900, 190, 72, 4, r ? 'rgba(255,255,255,.95)' : 'rgba(10,10,12,.85)', pRGBs(p.col)); c.fillStyle = pRGBs(p.col); c.fillRect(x - 95, 900, 190, 4); G.text(c, p.name.toUpperCase(), x, 928, 24, r ? INK : '#fff', 'center', null); G.t(c, r ? 'BEREIT' : (p.bot ? 'BOT' : 'wartet …'), x, 954, 15, r ? '#333' : '#999', 'center', 700); });
    if (ms.phase === 'count') G.big(c, ms.cd, ms.t / .8, LW, LH, '#fff');
  },
  drawResults(c, ms) {
    c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(0, 0, LW, LH);
    G.text(c, this.mg.def.name.toUpperCase(), LW / 2, 110, 70, '#fff', 'center', null); G.t(c, 'ERGEBNIS', LW / 2, 165, 20, '#888', 'center', 700);
    const ps = this.mg.players.slice().sort((a, b) => ms.res.place[a.id] - ms.res.place[b.id]); const n = ps.length;
    ps.forEach((p, i) => {
      const pl = ms.res.place[p.id]; const y = 240 + i * Math.min(96, 700 / n); const k = ease.out(clamp(ms.t * 2 - i * .12, 0, 1)); const x = LW / 2 - 520 + (1 - k) * -200; c.globalAlpha = k;
      G.panel(c, x, y, 1040, Math.min(84, 700 / n - 10), 4, pl === 1 ? 'rgba(242,239,232,.96)' : 'rgba(18,18,20,.9)', pRGBs(p.col)); c.fillStyle = pRGBs(p.col); c.fillRect(x, y, 8, Math.min(84, 700 / n - 10));
      const cy = y + Math.min(84, 700 / n - 10) / 2; const ink = pl === 1 ? INK : '#fff';
      G.text(c, pl + '.', x + 60, cy, 46, ink, 'center', null); G.text(c, p.name.toUpperCase(), x + 120, cy, 36, ink, 'left', null);
      G.t(c, String((ms.res.scores && ms.res.scores[p.id]) ?? ''), x + 620, cy, 24, pl === 1 ? '#333' : '#aaa', 'left', 600);
      const g = ms.res.gain[p.id]; if (g && !this.arcadeMode) G.m(c, '+' + g + ' €', x + 1000, cy, 30, pl === 1 ? INK : '#cfc', 'right');
      c.globalAlpha = 1;
    });
    if (ms.t > .6 && ms.t < .7) FX.confetti(LW / 2, 300, 60);
  },
  drawStory(c, cw, ch) {
    const s = this.story; const pg = s.page; if (!pg) return; const k = ease.out(clamp(s.t / .6, 0, 1)), out = clamp((s.t - 7.3 / this.fast) / .6, 0, 1);
    c.save(); c.globalAlpha = k * (1 - out);
    const g = c.createLinearGradient(0, ch * .5, 0, ch); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.92)'); c.fillStyle = g; c.fillRect(0, ch * .45, cw, ch * .55);
    G.t(c, '📻 HIT-RADIO 66,6', cw / 2, ch * .64, 16, '#ff8a92', 'center', 700);
    G.text(c, pg.t.toUpperCase(), cw / 2, ch * .7, Math.min(64, cw / 16), '#fff', 'center', null);
    const shown = pg.s.slice(0, Math.floor(s.t * 55 * this.fast)); G.wrap(c, shown, cw / 2, ch * .7 + 60, Math.min(cw - 80, 1000), 32, Math.min(24, cw / 38), '#e8e4da', 'center', 500);
    G.t(c, `${s.i + 1} / 3 · Tippen zum Weiterblättern`, cw - 24, ch - 46, 13, 'rgba(255,255,255,.5)', 'right');
    c.restore();
  },
  drawRoulette(c, cw, ch) {
    const r = this.roulette; const u = clamp(r.t / r.stop, 0, 1); c.fillStyle = 'rgba(0,0,0,.66)'; c.fillRect(0, 0, cw, ch);
    const items = r.items; const ti = items.indexOf(r.target); const total = items.length * 3 + ti; const pos = ease.out(u) * total; const w = 230;
    G.text(c, 'NÄCHSTES MINISPIEL', cw / 2, ch / 2 - 200, 44, '#fff', 'center', null);
    for (let k = -3; k <= 3; k++) {
      const idx = Math.floor(pos) + k; const it = items[((idx % items.length) + items.length) % items.length]; const x = cw / 2 + (idx - pos) * w; const center = Math.abs(idx - pos) < .5;
      c.save(); c.translate(x, ch / 2); const sc = center ? 1.12 : .86; c.scale(sc, sc); c.globalAlpha = 1 - Math.min(.75, Math.abs(idx - pos) * .25);
      if (center) G.paper(c, -100, -120, 200, 240, 0); else G.panel(c, -100, -120, 200, 240, 4);
      G.text(c, it.icon, 0, -40, 64, center ? INK : '#fff', 'center', null); G.wrap(c, it.name.toUpperCase(), 0, 50, 180, 30, 26, center ? INK : '#fff', 'center', 400, FONT_H); c.restore();
    }
    if (Math.floor(pos) !== this._lastTick) { this._lastTick = Math.floor(pos); if (u < 1) Audio.sfx.tick(); }
  },
  drawPodium(c, cw, ch) {
    const P = this.podium; const k = ease.out(clamp(P.t / 1, 0, 1)); c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(0,0,0,.74)'; c.fillRect(0, 0, cw, ch);
    G.text(c, 'ENDSTAND', cw / 2, 70, 58, '#fff', 'center', null);
    P.st.forEach((p, i) => { const y = 150 + i * Math.min(78, (ch - 220) / P.st.length); G.panel(c, cw / 2 - 360, y - 30, 720, 60, 4, i === 0 ? 'rgba(242,239,232,.96)' : 'rgba(16,16,18,.9)', pRGBs(p.col)); const ink = i === 0 ? INK : '#fff'; c.fillStyle = pRGBs(p.col); c.fillRect(cw / 2 - 360, y - 30, 6, 60); G.text(c, (i + 1) + '.', cw / 2 - 320, y, 32, ink, 'center', null); G.text(c, p.name.toUpperCase(), cw / 2 - 280, y, 30, ink, 'left', null); G.t(c, AV.speciesName(p.av), cw / 2 - 40, y, 15, i === 0 ? '#555' : '#888', 'left'); G.clout(c, cw / 2 + 140, y, 1, CITY.S.t); G.m(c, String(p.clout), cw / 2 + 160, y + 1, 26, ink); G.coin(c, cw / 2 + 230, y, 1.2); G.m(c, String(p.kohle), cw / 2 + 250, y + 1, 26, ink); });
    c.restore();
  },
  drawLobbyAvatars() {
    const n = this.players.length; const t = CITY.S.t;
    this.players.forEach((p, i) => { const a = i / Math.max(1, n) * TAU + t * .05; const x = 1200 + Math.cos(a) * 150, z = 750 + Math.sin(a) * 150; AV.draw(p.av, x, 0, z, 1.1, { t, ry: a + Math.PI * 1.5, mood: p.ready ? 'dance' : 'idle', seed: p.seed, col: p.col, anchor: [x, z] }); });
  },
  drawTitle(c, cw, ch) {
    const t = CITY.S.t; const k = ease.out(clamp(t / 1.2, 0, 1));
    const vg = c.createRadialGradient(cw / 2, ch / 2, ch * .2, cw / 2, ch / 2, ch * .9); vg.addColorStop(0, 'rgba(0,0,0,.1)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
    const size = Math.min(170, cw / 6.2); const flick = Math.sin(t * 37) > .97 ? .35 : 1;
    c.save(); c.globalAlpha = k * flick; c.translate(cw / 2, ch * .38); c.rotate(-.04);
    c.shadowColor = 'rgba(255,255,255,.65)'; c.shadowBlur = 28; G.text(c, 'HIT THE TOWN', 0, 0, size, '#fff', 'center', null); c.shadowBlur = 0;
    c.restore();
    { const a = clamp((t - 1) / .8, 0, 1); c.globalAlpha = a; const fs = Math.min(26, cw / 34), y = ch * .38 + size * .62; c.font = `400 ${fs}px ${FONT_H}`; const w = c.measureText('EIN PARTYSPIEL FÜR 2–8 STADTTIERE OHNE PLAN').width + 44;
      c.save(); c.translate(cw / 2, y); c.rotate(-.015); c.fillStyle = '#f2efe8'; c.fillRect(-w / 2 * a, -fs * .75, w * a, fs * 1.5); c.restore();
      G.text(c, 'EIN PARTYSPIEL FÜR 2–8 STADTTIERE OHNE PLAN', cw / 2, y, fs, '#111', 'center', null); }
    const pul = (Math.sin(t * 3) + 1) / 2; const by = ch * .74; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(cw / 2 - 240, by - 30, 480, 84);
    G.t(c, 'Tippen zum Starten', cw / 2, by, Math.min(30, cw / 26), `rgba(255,255,255,${.55 + pul * .45})`, 'center', 700);
    G.t(c, 'Ton an. Licht aus. Handys raus. · Hit-Radio 66,6', cw / 2, by + 36, 16, 'rgba(255,255,255,.7)', 'center', 500);
    c.globalAlpha = 1;
  }
};
const pRGBs = (i, l = 62) => { const c = pRGB(i, l, 90); return `rgb(${c.map(v => Math.round(v * 255)).join(',')})`; };
