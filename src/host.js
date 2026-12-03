/* ============ HOST: tablet game flow, board logic, rendering ============ */
const CARDS = {
  dbl: { name: 'Doppelwürfel', price: 8, desc: 'Wirf zwei Würfel.', icon: '🎲' },
  wind: { name: 'Rückenwind', price: 4, desc: '+3 auf deinen Wurf.', icon: '💨' },
  comp: { name: 'Kompass', price: 12, desc: 'Wähle deine Augenzahl (1–10).', icon: '🧭' },
  crab: { name: 'Taschenkrebs', price: 8, desc: 'Klaue jemandem 5–10 Muscheln.', icon: '🦀', target: true, hostile: true },
  anchor: { name: 'Anker', price: 6, desc: 'Gegner würfelt nächste Runde nur 1–3.', icon: '⚓', target: true, hostile: true },
  swap: { name: 'Strudeltausch', price: 10, desc: 'Tausche den Platz mit jemandem.', icon: '🌀', target: true, hostile: true },
  bell: { name: 'Sturmglocke', price: 12, desc: 'Der Lichtsplitter fliegt an einen neuen Ort.', icon: '🔔' },
  gold: { name: 'Goldmuschel', price: 5, desc: 'Dreifache Muscheln auf deinem Zielfeld, kein Verlust.', icon: '🐚' },
  mirror: { name: 'Spiegelmuschel', price: 7, desc: 'Passiv: wirft die nächste fiese Karte zurück.', icon: '🪞', passive: true }
};
const SHARD_PRICE = 20;
const WEATHERS = ['sonnig', 'sonnig', 'wolkig', 'regen', 'nebel', 'sturm', 'sonnig', 'wolkig'];
const W_ICON = { sonnig: '☀️', wolkig: '⛅', regen: '🌧️', nebel: '🌫️', sturm: '⛈️' };
const TOD_NAME = ['Morgen', 'Mittag', 'Abend', 'Nacht'];

function vib(p, pat) { if (p && !p.bot) HOST.net.send(p.cid, { t: 'vib', p: pat }); }
const wait = s => new Promise(r => setTimeout(r, s * 1000 / (HOST.fast || 1)));

const HOST = {
  players: [], scene: 'boot', board: null, cam: { x: 1200, y: 750, z: .5 }, camT: { x: 1200, y: 750, z: .5 }, banners: [], seq: 1,
  round: 0, rounds: 10, mode: 30, shardNode: null, mg: null, mgState: null, trans: 0, transDir: 0, shakeAmt: 0, fast: 1, arcade: false,
  init() {
    this.cv = document.getElementById('cv'); this.c = this.cv.getContext('2d');
    WORLD.init(); this.board = WORLD.buildBoard(); this.shardNode = this.pickShardNode();
    this.net = new NET.Host({ onMsg: (cid, d) => this.onMsg(cid, d), onLeave: cid => this.onLeave(cid), onStatus: () => LOBBY.render() });
    window.addEventListener('resize', () => this.resize()); this.resize();
    this.last = performance.now(); requestAnimationFrame(t => this.loop(t));
    if (NET.qs.has('fast')) this.fast = +NET.qs.get('fast') || 4;
    this.scene = 'title';
  },
  resize() { const d = Math.min(window.devicePixelRatio || 1, 1.6); this.dpr = d; this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.cv.style.width = innerWidth + 'px'; this.cv.style.height = innerHeight + 'px'; },
  overviewZ() { return Math.min(this.cv.width / this.dpr / (WORLD.W * .92), this.cv.height / this.dpr / (WORLD.H * .92)); },
  focus(x, y, zk = 2) { this.camT = { x, y, z: this.overviewZ() * zk }; },
  overview() { this.camT = { x: WORLD.W / 2, y: WORLD.H / 2 - 20, z: this.overviewZ() }; },
  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a); },
  pickShardNode(exclude) { const cands = this.board.nodes.filter(n => !n.jn && ['plus', 'event', 'minus', 'card'].includes(n.type) && n.id !== exclude && !this.players.some(p => p.node === n.id)); return pick(cands).id; },

  /* ---------- networking ---------- */
  onMsg(cid, d) {
    let p = this.players.find(p => p.cid === cid);
    if (d.t === 'hello') {
      if (!p) {
        if (this.scene === 'lobby' || this.scene === 'title') {
          if (this.players.length >= 8) { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Das Spiel ist voll (8 Spieler).' } }); return; }
          p = this.addPlayer({ cid, av: d.av ? AV.sanitize(d.av) : null });
          Audio.sfx.pop(); FX.confetti(innerWidth / 2, innerHeight * .8, 25);
        } else { this.net.send(cid, { t: 'ui', ui: { type: 'msg', text: 'Hier läuft schon ein Spiel. Schau aufs Tablet und feuere an!' } }); return; }
      }
      p.connected = true; p.ui = null; this.pushUI(p); LOBBY.render(); return;
    }
    if (!p) return;
    if (d.t === 'pong') return;
    if (d.t === 'ax') { p.ax = { x: +d.x || 0, y: +d.y || 0, f: d.f ? 1 : 0 }; return; }
    if (d.t !== 'in') return;
    // lobby / creator
    if (d.a === 'av' && (this.scene === 'lobby' || this.scene === 'title')) { p.av = AV.sanitize(d.av); p.name = p.av.name; p.ready = !!d.ready; LOBBY.render(); this.pushUI(p); return; }
    if (d.a === 'ready' && this.scene === 'lobby') { p.ready = true; LOBBY.render(); this.pushUI(p); Audio.sfx.ding(); return; }
    if (d.a === 'mgready' && this.mgState) { this.mgState.ready.add(p.id); this.pushUI(p); return; }
    if (this.scene === 'mg' && this.mg && this.mgState && this.mgState.phase === 'play' && this.mg.players.includes(p)) { this.mg.inst.input(p, d); return; }
    if (p.pending && (d.k == null || d.k === p.pending.k)) { const r = p.pending.resolve; p.pending = null; r(d); }
  },
  onLeave(cid) { const p = this.players.find(p => p.cid === cid); if (p) { p.connected = false; LOBBY.render(); } },
  addPlayer({ cid = null, bot = false, av = null }) {
    const used = new Set(this.players.map(p => p.av && p.av.name)); const preset = AV.PRESETS.find(pr => !used.has(pr.name)) || AV.PRESETS[0];
    const cols = new Set(this.players.map(p => p.col)); let col = 0; while (cols.has(col)) col++;
    const a = av || AV.sanitize(preset);
    const p = { id: this.players.length, cid, bot, connected: !bot, av: a, name: a.name, col, ready: bot, shells: 10, shards: 0, cards: [], node: this.board.J.H.id, pos: null, mgWins: 0, maxShells: 10, red: 0, anchor: false, ax: { x: 0, y: 0, f: 0 }, ui: null, pending: null, seed: rnd(10) };
    p.pos = { x: this.board.J.H.x, y: this.board.J.H.y, hop: 0 }; this.players.push(p); return p;
  },
  removePlayer(p) { this.players = this.players.filter(q => q !== p); this.players.forEach((q, i) => q.id = i); if (p.cid) this.net.send(p.cid, { t: 'ui', ui: { type: 'msg', text: 'Du wurdest aus der Lobby entfernt.' } }); LOBBY.render(); },
  me(p) { const rank = this.rankOf(p); return { name: p.name, av: p.av, col: p.col, shells: p.shells, shards: p.shards, cards: p.cards.map(c => ({ id: c, ...CARDS[c] })), rank }; },
  rankOf(p) { const s = this.standings(); return s.findIndex(q => q === p) + 1; },
  standings() { return this.players.slice().sort((a, b) => b.shards - a.shards || b.shells - a.shells); },
  uiFor(p) {
    if (p.pending) return p.pending.ui;
    if (this.scene === 'lobby' || this.scene === 'title') return { type: 'creator', ready: p.ready, presets: true };
    if (this.scene === 'mg' && this.mgState) {
      const ms = this.mgState, part = this.mg.players.includes(p);
      if (ms.phase === 'intro') return { type: 'mgintro', name: this.mg.def.name, howto: this.mg.def.howto, ctrl: this.mg.def.ctrl, ready: ms.ready.has(p.id), part };
      if (ms.phase === 'play' && part) return this.mg.inst.ui(p);
      if (ms.phase === 'result' && ms.res) { const g = ms.res.gain[p.id]; return { type: 'result', place: ms.res.place[p.id], gain: g, part }; }
      return { type: 'wait', text: part ? 'Gleich geht’s los …' : 'Zuschauen und anfeuern!', sub: this.mg.def.name };
    }
    if (this.scene === 'final') return { type: 'wait', text: 'Die Siegerehrung läuft …', sub: 'Schau aufs Tablet!' };
    const cur = this.curPlayer; return { type: 'wait', text: cur && cur !== p ? cur.name + ' ist am Zug' : 'Schau aufs Tablet', sub: this.round ? `Runde ${this.round} von ${this.rounds}` : '' };
  },
  pushUI(p, force) { if (!p || p.bot || !p.cid) return; const ui = this.uiFor(p); ui.me = this.me(p); const s = JSON.stringify(ui); if (!force && s === p.uiStr) return; p.uiStr = s; this.net.send(p.cid, { t: 'ui', ui }); },
  pushAll() { this.players.forEach(p => this.pushUI(p)); },
  ask(p, ui, botFn, timeout = 45) {
    const k = this.seq++; ui.k = k;
    return new Promise(res => {
      let done = false; const fin = v => { if (done) return; done = true; p.pending = null; this.pushUI(p); res(v); };
      p.pending = { k, ui, resolve: fin }; this.pushUI(p);
      if (p.bot || !p.connected) setTimeout(() => fin(botFn()), (p.bot ? rnd(700, 1500) : 400) / this.fast);
      else setTimeout(() => fin(botFn()), timeout * 1000);
    });
  },
  banner(title, sub = '', dur = 2.2, col = '#ffe14a') { this.banners.push({ title, sub, t: 0, dur: dur / this.fast, col }); return wait(dur); },

  /* ---------- game flow ---------- */
  async startGame(arcadeId) {
    if (this.running) return; this.running = true; Audio.init(); FX.clear();
    LOBBY.hide();
    const n = this.players.length;
    this.rounds = this.mode === 10 ? Math.max(3, Math.round(10 * 60 / (n * 28 + 80))) : this.mode === 30 ? Math.round(30 * 60 / (n * 28 + 80)) : Math.round(60 * 60 / (n * 28 + 80));
    if (NET.qs.has('rounds')) this.rounds = +NET.qs.get('rounds');
    this.players.forEach(p => { p.shells = 10; p.shards = 0; p.cards = ['wind']; p.node = this.board.J.H.id; p.pos = { x: this.board.J.H.x, y: this.board.J.H.y, hop: 0 }; p.mgWins = 0; p.maxShells = 10; p.red = 0; p.anchor = false; p.mirror = false; });
    this.stats = { mgPlayed: [] };
    if (arcadeId) { await this.arcade(arcadeId); this.running = false; return; }
    this.scene = 'board'; this.pushAll(); Audio.music('day');
    await this.storyIntro();
    this.order = shuffle(this.players);
    await this.banner('Reihenfolge ausgelost', this.order.map(p => p.name).join(' → '), 3);
    for (this.round = 1; this.round <= this.rounds; this.round++) {
      await this.roundStart();
      for (const p of this.order) { this.curPlayer = p; this.pushAll(); await this.turn(p); }
      this.curPlayer = null; this.pushAll();
      await this.minigameRound();
    }
    await this.finale();
    this.running = false;
  },
  async storyIntro() {
    const st = this.story = { i: 0, t: 0 };
    const pages = [
      { t: 'Das Archipel im Nebelmeer', s: 'Seit die Ur-Leuchte auf dem Leuchtturmfels erloschen ist, kriecht jede Nacht Nebel über die Inseln. Boote verirren sich, die Glimmpilze verblassen.', f: [1200, 250, 2.4] },
      { t: 'Ommo, die uralte Schildkröte', s: 'Ommo trägt eine ganze Insel auf dem Rücken. Sie hat die letzten Lichtsplitter gehütet und sucht nun die mutigsten Leuchtlinge.', f: [1200, 700, 2.2] },
      { t: 'Euer Auftrag', s: `Sammelt Muscheln, tauscht sie gegen Lichtsplitter (${SHARD_PRICE} 🐚) und gewinnt die Prüfungen der Inseln. Wer nach ${this.rounds} Runden die meisten Splitter hat, entzündet das Leuchtfeuer und wird Hüter·in des Lichts!`, f: null }
    ];
    for (let i = 0; i < pages.length; i++) {
      st.i = i; st.t = 0; st.page = pages[i];
      if (pages[i].f) this.focus(pages[i].f[0], pages[i].f[1], pages[i].f[2]); else { const n = this.board.nodes[this.shardNode]; this.focus(n.x, n.y, 2.4); }
      const t0 = now(); st.skip = false; while (now() - t0 < 6.5 / this.fast && !st.skip) await wait(.1);
    }
    this.story = null; this.overview(); await wait(1);
  },
  async roundStart() {
    const S = WORLD.S; const finale = this.round > this.rounds - 3 && this.rounds >= 5;
    const tod = (this.round - 1) % 4; this.tod = tod;
    S.todTarget = Math.max(S.todTarget, Math.floor((this.round - 1) / 4) + [.05, .25, .5, .75][tod]);
    const w = this.round === 1 ? 'sonnig' : finale && Math.random() < .5 ? 'sturm' : pick(WEATHERS); WORLD.setWeather(w); this.weather = w;
    Audio.music(tod === 3 ? 'night' : 'day'); Audio.amb(w === 'sturm' ? .9 : .45);
    this.overview();
    await this.banner(`Runde ${this.round} / ${this.rounds}`, `${TOD_NAME[tod]} · ${W_ICON[w]} ${w[0].toUpperCase() + w.slice(1)}${tod === 3 ? ' · Nachts zählen blaue und rote Felder doppelt!' : ''}`, 2.6);
    if (finale && !this.finaleAnnounced) {
      this.finaleAnnounced = true; Audio.music('tense');
      await this.banner('STURMFLUT-FINALE!', 'Die letzten 3 Runden: alle Felder zählen doppelt!', 3, '#ff7a5a');
      const last = this.standings().slice(-1)[0]; last.shells += 10; this.giveCard(last, pick(['dbl', 'comp', 'crab']));
      this.focus(last.pos.x, last.pos.y, 2.2); await this.banner('Ommos Trost', `${last.name} liegt hinten und bekommt 10 Muscheln + eine Karte.`, 3);
    }
  },
  mult() { return (this.tod === 3 ? 2 : 1) * (this.finaleAnnounced ? 2 : 1); },
  giveCard(p, c) { if (p.cards.length >= 3) { p.shells += 3; FX.float(...this.scr(p), 'Hand voll: +3 🐚', '#ffe14a', 30); return false; } p.cards.push(c); return true; },
  scr(p) { // world -> screen (css px)
    const z = this.cam.z, cw = this.cv.width / this.dpr, ch = this.cv.height / this.dpr; return [(p.pos.x - this.cam.x) * z + cw / 2, (p.pos.y - 60 - this.cam.y) * z + ch / 2];
  },
  async turn(p) {
    const B = this.board; this.focus(p.pos.x, p.pos.y, 2); Audio.sfx.ding(); vib(p, [80, 60, 80]);
    await this.banner(`${p.name} ist dran!`, p.bot ? 'Computer-Spieler' : 'Schau auf dein Handy', 1.4, pc(p.col, 75, 95));
    let mod = { dice: 1, plus: 0, exact: 0, gold: false };
    // card phase
    let usedCard = false;
    while (true) {
      const usable = p.cards.map((c, i) => ({ i, id: c, ...CARDS[c], usable: !CARDS[c].passive && !usedCard }));
      const r = await this.ask(p, { type: 'turn', cards: usable, anchor: p.anchor }, () => this.botCard(p, usedCard));
      if (r && r.a === 'card' && !usedCard) {
        const ci = r.i | 0, cid = p.cards[ci]; if (!cid || CARDS[cid].passive) continue;
        p.cards.splice(ci, 1); usedCard = true; Audio.sfx.card(); await this.useCard(p, cid, mod); continue;
      }
      break;
    }
    // roll
    let total = 0; const dice = mod.exact ? [mod.exact] : [];
    if (!mod.exact) {
      for (let d = 0; d < mod.dice; d++) {
        this.dice = { p, v: 1, rolling: true, t: 0, n: d, of: mod.dice }; Audio.sfx.dice();
        await this.ask(p, { type: 'roll', label: mod.dice > 1 ? `Würfel ${d + 1} von ${mod.dice}` : 'Würfeln!', anchor: p.anchor }, () => ({ a: 'roll' }), 30);
        const max = p.anchor ? 3 : 10; const v = irnd(1, max); this.dice.rolling = false; this.dice.v = v; Audio.sfx.diceStop(); vib(p, [60]);
        dice.push(v); await wait(.7);
      }
    }
    p.anchor = false; total = dice.reduce((a, b) => a + b, 0) + mod.plus; this.dice = { p, v: total, rolling: false, show: true, t: 0 };
    if (dice.length > 1 || mod.plus) await this.banner(`${total} Felder!`, dice.join(' + ') + (mod.plus ? ` + ${mod.plus}` : ''), 1.2);
    // move
    let steps = total;
    while (steps > 0) {
      const n = B.nodes[p.node]; let nextId = n.next[0];
      if (n.next.length > 1) {
        const opts = n.next.map((id, i) => { const seg = B.nodes[id].seg || ''; return { i, label: seg || 'Weg ' + (i + 1), hint: this.pathHint(id) }; });
        const r = await this.ask(p, { type: 'path', options: opts, steps }, () => ({ a: 'path', i: this.botPath(p, n) }));
        nextId = n.next[clamp(r.i | 0, 0, n.next.length - 1)];
      }
      await this.hop(p, nextId); steps--; this.dice.v = steps;
      const nn = B.nodes[nextId];
      if (nextId === this.shardNode) await this.shardOffer(p);
      if (nn.type === 'shop' && steps > 0) await this.shop(p, true);
      if (nn.type === 'start' && steps > 0) { p.shells += 3; FX.float(...this.scr(p), '+3 Hafengeld', '#ffe14a', 30); Audio.sfx.coin(); }
    }
    this.dice = null;
    await this.land(p, mod);
    p.maxShells = Math.max(p.maxShells, p.shells); this.pushAll(); await wait(.5);
  },
  pathHint(id) { // distance to shard along this path (rough)
    let n = this.board.nodes[id], d = 1; const seen = new Set(); while (d < 40 && n && !seen.has(n.id)) { if (n.id === this.shardNode) return `Splitter in ${d}`; seen.add(n.id); n = this.board.nodes[n.next[0]]; d++; } return '';
  },
  botPath(p, n) { let best = 0, bd = 99; n.next.forEach((id, i) => { const h = this.pathHint(id); const d = h ? +h.split(' ').pop() : 50; if (d < bd || (d === bd && Math.random() < .5)) { bd = d; best = i; } }); return Math.random() < .8 ? best : irnd(0, n.next.length - 1); },
  botCard(p, used) {
    if (used) return { a: 'roll' };
    const lead = this.standings().filter(q => q !== p)[0];
    for (let i = 0; i < p.cards.length; i++) { const c = p.cards[i]; if (c === 'mirror') continue; if (Math.random() < .55) return { a: 'card', i }; }
    return { a: 'roll' };
  },
  async pickTarget(p, title) {
    const others = this.players.filter(q => q !== p);
    const r = await this.ask(p, { type: 'target', title, options: others.map(q => ({ id: q.id, name: q.name, av: q.av, col: q.col, shells: q.shells, shards: q.shards })) }, () => ({ a: 'target', id: this.standings().find(q => q !== p).id }));
    return this.players[r.id] && this.players[r.id] !== p ? this.players[r.id] : others[0];
  },
  async useCard(p, cid, mod) {
    const C = CARDS[cid]; await this.banner(`${C.icon} ${C.name}`, `${p.name}: ${C.desc}`, 1.6, '#ffcf6b');
    if (cid === 'dbl') mod.dice = 2;
    if (cid === 'wind') mod.plus += 3;
    if (cid === 'gold') mod.gold = true;
    if (cid === 'comp') { const r = await this.ask(p, { type: 'number10', title: 'Wie viele Felder?' }, () => ({ a: 'num', v: irnd(4, 10) })); mod.exact = clamp(r.v | 0, 1, 10); }
    if (cid === 'bell') { await this.moveShard('Die Sturmglocke läutet …'); }
    if (C.target) {
      let tgt = await this.pickTarget(p, C.name + ': Wen triffst du?'); let src = p;
      if (tgt.mirror) { tgt.mirror = false; tgt.cards = tgt.cards.filter(c => c !== 'mirror'); this.focus(tgt.pos.x, tgt.pos.y, 2); await this.banner('🪞 Gespiegelt!', `${tgt.name}s Spiegelmuschel wirft die Karte zurück!`, 2); [src, tgt] = [tgt, p]; }
      else if (tgt.cards.includes('mirror')) { tgt.cards = tgt.cards.filter(c => c !== 'mirror'); this.focus(tgt.pos.x, tgt.pos.y, 2); await this.banner('🪞 Gespiegelt!', `${tgt.name}s Spiegelmuschel wirft die Karte zurück!`, 2); [src, tgt] = [tgt, p]; }
      if (cid === 'crab') { const amt = Math.min(tgt.shells, irnd(5, 10)); tgt.shells -= amt; src.shells += amt; this.focus(tgt.pos.x, tgt.pos.y, 2); Audio.sfx.bad(); vib(tgt, [200]); FX.float(...this.scr(tgt), `-${amt} 🐚`, '#ff7a7a', 40); await wait(1); this.focus(src.pos.x, src.pos.y, 2); FX.float(...this.scr(src), `+${amt} 🐚`, '#8f8', 40); Audio.sfx.coin(); await wait(1); }
      if (cid === 'anchor') { tgt.anchor = true; vib(tgt, [150]); this.focus(tgt.pos.x, tgt.pos.y, 2); await this.banner('⚓ Verankert', `${tgt.name} würfelt nächstes Mal nur 1–3.`, 1.8); }
      if (cid === 'swap') { const a = src.node, b = tgt.node; Audio.sfx.whoosh(); src.node = b; tgt.node = a; const pa = { ...src.pos }; src.pos = { x: tgt.pos.x, y: tgt.pos.y, hop: 0 }; tgt.pos = { x: pa.x, y: pa.y, hop: 0 }; FX.burst(...this.scr(src), 30, '#7fe', 300, .8, 8, 0); FX.burst(...this.scr(tgt), 30, '#7fe', 300, .8, 8, 0); this.focus(p.pos.x, p.pos.y, 2); await wait(1.2); }
    }
    this.focus(p.pos.x, p.pos.y, 2); this.pushAll();
  },
  async hop(p, nid) {
    const n = this.board.nodes[nid]; const T = .26 / this.fast; p.face = n.x >= p.pos.x ? 1 : -1; p.node = nid;
    p.anim = { fx: p.pos.x, fy: p.pos.y, tx: n.x, ty: n.y, t0: now(), T }; Audio.sfx.hop();
    await new Promise(res => setTimeout(res, T * 1000 + 10));
    p.anim = null; p.pos.x = n.x; p.pos.y = n.y; p.pos.hop = 0;
  },
  async shardOffer(p) {
    this.focus(p.pos.x, p.pos.y, 2.4);
    if (p.shells < SHARD_PRICE) { await this.banner('Lichtsplitter!', `${p.name} hat nicht genug Muscheln (${p.shells}/${SHARD_PRICE}).`, 1.8, '#ffe9a0'); return; }
    const r = await this.ask(p, { type: 'yesno', title: 'Lichtsplitter kaufen?', text: `Für ${SHARD_PRICE} Muscheln gehört der Splitter dir.`, yes: `Kaufen (${SHARD_PRICE} 🐚)`, no: 'Weiter' }, () => ({ a: 'yes' }));
    if (r.a === 'yes') {
      p.shells -= SHARD_PRICE; p.shards++; Audio.sfx.star(); vib(p, [80, 40, 80, 40, 200]); const [sx, sy] = this.scr(p); FX.confetti(sx, sy, 80); FX.burst(sx, sy, 30, '#ffe66b', 400, 1.2, 10, 0, 'star');
      await this.banner('✨ LICHTSPLITTER! ✨', `${p.name} hat jetzt ${p.shards}`, 2.4, '#fff3a0'); await this.moveShard('Der nächste Splitter erscheint …');
      this.focus(p.pos.x, p.pos.y, 2);
    }
  },
  async moveShard(txt) {
    const from = this.board.nodes[this.shardNode]; this.shardNode = this.pickShardNode(this.shardNode); const to = this.board.nodes[this.shardNode];
    this.shardFly = { fx: from.x, fy: from.y, tx: to.x, ty: to.y, t: 0 }; this.overview(); Audio.sfx.whoosh();
    await this.banner(txt, WORLD.islandAt(to.x, to.y) ? 'Bei ' + WORLD.islandAt(to.x, to.y).name : 'Irgendwo auf dem Meer', 2.2, '#fff3a0'); this.shardFly = null;
  },
  async shop(p, passing) {
    const items = Object.entries(CARDS).map(([id, c]) => ({ id, name: c.name, price: c.price, desc: c.desc, icon: c.icon }));
    this.focus(p.pos.x, p.pos.y, 2.4);
    if (p.bot) { const aff = items.filter(i => i.price <= p.shells - (p.shells > SHARD_PRICE + 4 ? 0 : 0) && p.cards.length < 3 && i.price <= p.shells - 6); if (aff.length && Math.random() < .7) { const it = pick(aff); p.shells -= it.price; p.cards.push(it.id); Audio.sfx.coin(); await this.banner('⛺ Muschelmarkt', `${p.name} kauft ${it.icon} ${it.name}`, 1.6); } return; }
    for (let k = 0; k < 2; k++) {
      const r = await this.ask(p, { type: 'shop', items, canBuy: p.cards.length < 3, title: 'Muschelmarkt' }, () => ({ a: 'leave' }), 40);
      if (r.a !== 'buy') return; const it = CARDS[r.id]; if (!it || it.price > p.shells || p.cards.length >= 3) return;
      p.shells -= it.price; p.cards.push(r.id); Audio.sfx.coin(); FX.float(...this.scr(p), `${it.icon} ${it.name}`, '#ffcf6b', 30);
    }
  },
  async land(p, mod) {
    const n = this.board.nodes[p.node]; const m = this.mult(); const [sx, sy] = this.scr(p); this.focus(p.pos.x, p.pos.y, 2.2);
    const gain = (v, why) => { const k = mod.gold && v > 0 ? 3 : 1; if (mod.gold && v < 0) v = 0; v *= k; p.shells = Math.max(0, p.shells + v); FX.float(sx, sy - 30, (v >= 0 ? '+' : '') + v + ' 🐚', v >= 0 ? '#8fffa0' : '#ff8a8a', 44); if (v > 0) { Audio.sfx.coin(); FX.burst(sx, sy, 16, '#ffe14a', 260, .8, 7, 400); vib(p, [40]); } else if (v < 0) { Audio.sfx.bad(); vib(p, [250]); } return v; };
    switch (n.type) {
      case 'plus': case 'start': gain((n.type === 'start' ? 5 : 3) * m); await wait(1); break;
      case 'minus': p.red++; gain(-3 * m); await wait(1); break;
      case 'card': { const c = pick(['dbl', 'wind', 'wind', 'crab', 'anchor', 'swap', 'gold', 'mirror', 'comp', 'bell']); Audio.sfx.card(); if (this.giveCard(p, c)) await this.banner(`${CARDS[c].icon} ${CARDS[c].name}`, `${p.name} zieht eine Aktionskarte: ${CARDS[c].desc}`, 2, '#ffcf6b'); break; }
      case 'shop': await this.shop(p, false); break;
      case 'boost': await this.banner('🐢 Ommos Segen', 'Die alte Schildkröte schenkt dir 6 Muscheln.', 1.8, '#a8f0a0'); gain(6); break;
      case 'storm': WORLD.setWeather('sturm'); this.weather = 'sturm'; WORLD.S.flash = 1; Audio.sfx.thunder(); this.shake(.6); await this.banner('⛈ Sturmfeld!', 'Ein Blitz schlägt ein: −5 Muscheln. Das Wetter kippt!', 2, '#c9cbff'); p.red++; gain(-5 * m); break;
      case 'whirl': { Audio.sfx.whoosh(); await this.banner('🌀 Strudel!', `${p.name} wird an einen zufälligen Ort gespült …`, 1.6, '#9ff'); this.whirl = { p, t: 0 }; await wait(1); const tgt = pick(this.board.nodes.filter(q => !q.jn && q.id !== p.node)); p.node = tgt.id; p.pos = { x: tgt.x, y: tgt.y, hop: 0 }; this.whirl = null; this.focus(p.pos.x, p.pos.y, 2.2); FX.burst(...this.scr(p), 40, '#9ff', 300, 1, 8, 0); await wait(1); break; }
      case 'duel': await this.duel(p); break;
      case 'event': await this.event(p, gain); break;
    }
    this.pushAll();
  },
  async event(p, gain) {
    const evs = ['gull', 'whale', 'flotsam', 'rain', 'bottle', 'envy', 'weather'];
    const e = pick(evs); Audio.sfx.ding();
    if (e === 'gull') { const v = Math.min(p.shells, 5); const o = pick(this.players.filter(q => q !== p)) || p; Audio.sfx.gull(); await this.banner('🕊 Möwen-Raub!', `Eine Möwe schnappt ${p.name} ${v} Muscheln weg und lässt sie bei ${o.name} fallen!`, 2.6, '#fff'); p.shells -= v; o.shells += v; vib(p, [200]); vib(o, [50]); }
    if (e === 'whale') { Audio.sfx.whale(); await this.banner('🐋 Walfahrt!', `Der Nebelwal trägt ${p.name} direkt vor den Lichtsplitter!`, 2.4, '#bfe8ff'); const tgt = this.board.nodes.find(n => n.next.includes(this.shardNode)) || this.board.nodes[this.shardNode]; p.node = tgt.id; p.pos = { x: tgt.x, y: tgt.y, hop: 0 }; this.focus(tgt.x, tgt.y, 2.2); FX.burst(...this.scr(p), 40, '#bfe8ff', 300, 1, 8, 0); await wait(1); }
    if (e === 'flotsam') { await this.banner('📦 Strandgut!', 'Eine angespülte Kiste voller Muscheln.', 1.6, '#ffe9a0'); gain(8); await wait(.6); }
    if (e === 'rain') { await this.banner('🐚 Muschelregen!', 'Ein Sturm wirbelt Muscheln über alle Inseln: alle +4.', 2.2, '#ffe9a0'); this.players.forEach(q => { q.shells += 4; vib(q, [40]); }); Audio.sfx.coin(); }
    if (e === 'bottle') { const c = pick(Object.keys(CARDS)); await this.banner('🍾 Flaschenpost!', `Darin: ${CARDS[c].icon} ${CARDS[c].name}`, 2, '#ffe9a0'); this.giveCard(p, c); }
    if (e === 'envy') { const s = this.players.slice().sort((a, b) => b.shells - a.shells); const rich = s[0], poor = s[s.length - 1]; if (rich !== poor) { const v = Math.min(rich.shells, 6); rich.shells -= v; poor.shells += v; await this.banner('🦀 Krabbenrat', `Die Krabben verteilen um: ${rich.name} gibt ${poor.name} ${v} Muscheln.`, 2.6, '#ffb4a0'); } else gain(5); }
    if (e === 'weather') { const w = pick(['regen', 'nebel', 'sonnig', 'sturm'].filter(x => x !== this.weather)); WORLD.setWeather(w); this.weather = w; await this.banner(`${W_ICON[w]} Wetterumschwung`, `Ommo ruft das Wetter: ${w}. Alle +2 Muscheln.`, 2.2, '#cfe'); this.players.forEach(q => q.shells += 2); }
  },
  async duel(p) {
    const others = this.players.filter(q => q !== p); if (!others.length) return;
    await this.banner('⚔ Duell!', `${p.name} fordert jemanden heraus. Einsatz: 8 Muscheln`, 1.8, '#d8b4ff');
    const o = await this.pickTarget(p, 'Duell: Wen forderst du heraus?');
    const id = pick(['reflex', 'row', 'quiz']);
    const res = await this.playMG(id, [p, o], { duel: true, rounds: 3 });
    const win = res.order[0].length === 1 ? this.players[res.order[0][0]] : null;
    if (win) { const lose = win === p ? o : p; const v = Math.min(8, lose.shells); lose.shells -= v; win.shells += v; await this.banner(`${win.name} gewinnt das Duell!`, `+${v} Muscheln von ${lose.name}`, 2.4, pc(win.col, 75, 95)); }
    else await this.banner('Unentschieden!', 'Niemand verliert etwas.', 2);
  },
  async minigameRound() {
    const n = this.players.length; this.bag = this.bag && this.bag.length ? this.bag : shuffle(MG.list.filter(m => n >= m.minP).map(m => m.id));
    const id = this.bag.pop(); this.overview();
    this.roulette = { t: 0, items: shuffle(MG.list.map(m => m)), target: MG.get(id), stop: 3.2 / this.fast }; Audio.sfx.dice();
    await wait(4.2); this.roulette = null;
    await this.playMG(id, this.players);
  },
  async arcade(id) { this.scene = 'board'; this.arcadeMode = true; await this.playMG(id, this.players); this.arcadeMode = false; this.scene = 'lobby'; LOBBY.show(); this.pushAll(); Audio.music('day'); },
  async transition(mid) { this.transDir = 1; this.trans = 0; Audio.sfx.whoosh(); await wait(.8); mid(); this.transDir = -1; await wait(.8); this.transDir = 0; this.trans = 0; },
  async playMG(id, players, opt = {}) {
    const def = MG.get(id); FX.clear();
    await this.transition(() => { this.scene = 'mg'; this.mg = { def, players, inst: null, opt }; this.mgState = { phase: 'intro', t: 0, ready: new Set(), cd: 0 }; players.forEach(p => { p.ax = { x: 0, y: 0, f: 0 }; }); this.pushAll(); });
    Audio.music('party');
    // intro: wait for ready
    const t0 = now(); while (now() - t0 < 25 / this.fast) { const humans = players.filter(p => !p.bot && p.connected); players.filter(p => p.bot).forEach(p => this.mgState.ready.add(p.id)); if (humans.every(p => this.mgState.ready.has(p.id)) && now() - t0 > 3 / this.fast) break; await wait(.25); }
    this.mgState.phase = 'count'; this.mgState.t = 0;
    for (const s of ['3', '2', '1']) { this.mgState.cd = s; Audio.sfx.count(); players.forEach(p => vib(p, [30])); await wait(.8); }
    this.mgState.cd = 'LOS!'; Audio.sfx.go(); players.forEach(p => vib(p, [120]));
    this.mg.inst = def.create(players, opt); this.mgState.phase = 'play'; this.pushAll();
    await new Promise(res => { this.mgDone = res; });
    this.mgState.phase = 'end'; this.mgState.t = 0; Audio.sfx.fanfare(); await wait(1.6);
    // results & rewards
    const r = this.mg.inst.result(); const gain = {}, place = {}; const rew = opt.duel ? [0, 0] : [10, 6, 3, 1, 1, 1, 1, 1];
    let pl = 0; r.order.forEach(gr => { gr.forEach(pid => { place[pid] = pl + 1; gain[pid] = r.payout ? r.payout[pid] : (rew[pl] ?? 1); }); pl += gr.length; });
    if (!this.arcadeMode) { for (const p of players) { p.shells += gain[p.id] || 0; p.maxShells = Math.max(p.maxShells, p.shells); } if (!opt.duel) r.order[0].forEach(pid => this.players[pid].mgWins++); }
    if (r.records) this.saveRecords(r.records);
    this.mgState.phase = 'result'; this.mgState.res = { ...r, gain, place }; this.mgState.t = 0; this.pushAll();
    players.forEach(p => vib(p, place[p.id] === 1 ? [80, 40, 80, 40, 240] : [60]));
    await wait(6);
    await this.transition(() => { this.scene = 'board'; this.mg = null; this.mgState = null; FX.clear(); this.pushAll(); });
    Audio.music(this.tod === 3 ? 'night' : 'day');
    return r;
  },
  async finale() {
    this.scene = 'final'; this.pushAll(); const S = WORLD.S; S.todTarget = Math.floor(S.todTarget) + 1.75; WORLD.setWeather('sonnig'); Audio.music('night');
    this.focus(1200, 400, 1.6);
    await this.banner('Die letzte Nacht bricht an', 'Ommo verteilt die Bonus-Splitter …', 3, '#cfe');
    const awards = [
      { name: '🏅 Minispiel-Ass', why: 'die meisten Minispiel-Siege', key: p => p.mgWins },
      { name: '🐚 Muschelmagnat', why: 'die meisten Muscheln auf einmal', key: p => p.maxShells },
      { name: '🌧 Pechvogel', why: 'die meisten Unglücksfelder', key: p => p.red }
    ];
    this.finalAwards = [];
    for (const a of awards) { const best = Math.max(...this.players.map(a.key)); const ws = this.players.filter(p => a.key(p) === best && best > 0); if (!ws.length) continue; ws.forEach(w => { w.shards++; }); this.finalAwards.push({ a, ws }); this.focus(ws[0].pos.x, ws[0].pos.y, 2.2); Audio.sfx.star(); ws.forEach(w => vib(w, [80, 40, 160])); await this.banner(a.name, `${ws.map(w => w.name).join(' & ')} – für ${a.why} (+1 ✨)`, 3.2, '#fff3a0'); }
    const st = this.standings(); const win = st[0]; this.winner = win;
    this.focus(1210, 200, 2.2); await wait(1.5); await this.banner('Und Hüter·in des Lichts wird …', '', 2.5, '#fff');
    S.lightOn = 0; S.lightColor = AV.color(win.av); const t0 = now(); const lt = setInterval(() => { S.lightOn = clamp((now() - t0) / 2, 0, 1); if (S.lightOn >= 1) clearInterval(lt); }, 50);
    Audio.sfx.fanfare(); FX.confetti(innerWidth / 2, innerHeight / 3, 150); this.players.forEach(p => vib(p, p === win ? [100, 50, 100, 50, 400] : [100]));
    await this.banner(`✨ ${win.name} ✨`, `${win.shards} Lichtsplitter · ${win.shells} Muscheln`, 4, pc(win.col, 75, 95));
    this.overview(); S.todTarget = Math.floor(S.todTarget) + 2.05;
    this.saveGame(st);
    this.podium = { t: 0, st }; this.pushAll(); Audio.music('party');
    await wait(12); this.podium = null;
    this.scene = 'lobby'; this.round = 0; this.finaleAnnounced = false; this.players.forEach(p => p.ready = p.bot); LOBBY.show(); this.pushAll();
  },
  saveGame(st) {
    const hof = store.get('hof', { games: [], records: {}, wins: {} });
    hof.games.unshift({ d: new Date().toISOString().slice(0, 10), mode: this.mode, rounds: this.rounds, res: st.map(p => ({ n: p.name, s: p.shards, m: p.shells, bot: p.bot })) }); hof.games = hof.games.slice(0, 20);
    if (!st[0].bot) hof.wins[st[0].name] = (hof.wins[st[0].name] || 0) + 1;
    store.set('hof', hof);
  },
  saveRecords(recs) {
    const hof = store.get('hof', { games: [], records: {}, wins: {} });
    for (const r of recs) { if (r.p.bot) continue; const cur = hof.records[r.key]; if (!cur || (r.low ? r.v < cur.v : r.v > cur.v)) { hof.records[r.key] = { v: r.v, n: r.p.name, label: r.label, d: new Date().toISOString().slice(0, 10) }; FX.float(innerWidth / 2, innerHeight / 2, `NEUER REKORD: ${r.p.name}!`, '#ffe14a', 50); Audio.sfx.star(); } }
    store.set('hof', hof);
  },

  /* ---------- main loop ---------- */
  loop(ts) {
    const dt = Math.min(.05, (ts - this.last) / 1000) * (this.fast > 1 ? Math.min(this.fast, 3) : 1); this.last = ts;
    try { this.update(dt); this.draw(); } catch (e) { console.error(e); }
    requestAnimationFrame(t => this.loop(t));
  },
  update(dt) {
    WORLD.update(dt); FX.update(dt);
    const k = Math.min(1, dt * 2.6); for (const a of ['x', 'y', 'z']) this.cam[a] = lerp(this.cam[a], this.camT[a], k);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 1.5);
    this.banners.forEach(b => b.t += dt); this.banners = this.banners.filter(b => b.t < b.dur + .4);
    if (this.transDir) this.trans = clamp(this.trans + dt / .8, 0, 1);
    for (const p of this.players) if (p.anim) { const a = p.anim, u = clamp((now() - a.t0) / a.T, 0, 1); p.pos.x = lerp(a.fx, a.tx, u); p.pos.y = lerp(a.fy, a.ty, u); p.pos.hop = Math.sin(u * Math.PI) * 26; this.camT.x = p.pos.x; this.camT.y = p.pos.y; }
    if (this.dice) this.dice.t += dt; if (this.roulette) this.roulette.t += dt; if (this.story) this.story.t += dt; if (this.podium) this.podium.t += dt; if (this.shardFly) this.shardFly.t += dt;
    if (this.scene === 'title' || this.scene === 'lobby') { const t = WORLD.S.t * .05; this.camT = { x: WORLD.W / 2 + Math.cos(t) * 350, y: WORLD.H / 2 + Math.sin(t * 1.3) * 160, z: this.overviewZ() * 1.35 }; }
    if (this.scene === 'mg' && this.mgState) {
      const ms = this.mgState; ms.t += dt;
      if (ms.phase === 'play' && this.mg.inst) {
        const I = this.mg.inst; for (const p of this.mg.players) if (p.bot || !p.connected) try { I.botTick(p, dt); } catch (e) { console.error(e); }
        I.update(dt * (this.fast > 1 ? 1 : 1)); if (I.done && this.mgDone) { const r = this.mgDone; this.mgDone = null; r(); }
      }
    }
    // bots in pending asks are handled by timers; idle wander for lobby
  },
  draw() {
    const c = this.c, d = this.dpr, cw = this.cv.width / d, ch = this.cv.height / d;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cw, ch);
    if (this.scene === 'mg' && this.mg) this.drawMG(c, cw, ch); else this.drawWorld(c, cw, ch);
    // screen-space FX
    c.setTransform(d, 0, 0, d, 0, 0);
    if (this.scene !== 'mg') FX.draw(c);
    this.drawBanners(c, cw, ch);
    if (this.transDir) this.drawTransition(c, cw, ch);
    if (this.scene === 'title') this.drawTitle(c, cw, ch);
  },
  drawWorld(c, cw, ch) {
    const z = this.cam.z, sh = this.shakeAmt * 14; c.save(); c.translate(cw / 2 + rnd(-sh, sh), ch / 2 + rnd(-sh, sh)); c.scale(z, z); c.translate(-this.cam.x, -this.cam.y);
    const L = WORLD.light();
    WORLD.drawSea(c); WORLD.drawIslands(c); WORLD.drawPaths(c, this.board);
    const hi = new Set(); if (this.curPlayer) { const n = this.board.nodes[this.curPlayer.node]; if (n.next.length > 1) n.next.forEach(i => hi.add(i)); }
    WORLD.drawSpaces(c, this.board, hi); WORLD.drawFauna(c, L);
    // shard
    const sn = this.board.nodes[this.shardNode]; let shx = sn.x, shy = sn.y;
    if (this.shardFly) { const u = ease.inOut(clamp(this.shardFly.t / 1.6, 0, 1)); shx = lerp(this.shardFly.fx, this.shardFly.tx, u); shy = lerp(this.shardFly.fy, this.shardFly.ty, u) - Math.sin(u * Math.PI) * 300; }
    if (this.scene !== 'title') { G.rays(c, shx, shy - 50, 90, WORLD.S.t, 'rgba(255,240,160,.25)', 10); G.shard(c, shx, shy - 50 + Math.sin(WORLD.S.t * 2) * 6, 1.7, WORLD.S.t); }
    // deco + players depth-sorted
    WORLD.drawDeco(c, L);
    if (this.scene !== 'title' && this.scene !== 'lobby') this.drawPieces(c, L);
    WORLD.drawRain(c); WORLD.drawSky(c, L);
    const lights = WORLD.baseLights(); if (this.scene !== 'title') { for (const n of this.board.nodes) { const sp = WORLD.SPACE[n.type] || WORLD.SPACE.plus; lights.push({ x: n.x, y: n.y, r: 34, h: sp.hue ?? 200, s: 80, l: 60, a: .45 }); } lights.push({ x: shx, y: shy - 50, r: 160, h: 50, a: .7, always: true }); this.players.forEach(p => lights.push({ x: p.pos.x, y: p.pos.y - 30, r: 70, h: AV.color(p.av), a: .5 })); }
    WORLD.drawLighting(c, lights, L);
    if (this.dice && this.dice.p) this.drawDice(c);
    c.restore();
    if (this.scene === 'board' || this.scene === 'final') this.drawHUD(c, cw, ch);
    if (this.story) this.drawStory(c, cw, ch);
    if (this.roulette) this.drawRoulette(c, cw, ch);
    if (this.podium) this.drawPodium(c, cw, ch);
    if (this.scene === 'lobby') this.drawLobbyAvatars(c, cw, ch);
  },
  drawPieces(c, L) {
    const groups = {}; this.players.forEach(p => { (groups[p.node] = groups[p.node] || []).push(p); });
    const list = this.players.slice().sort((a, b) => a.pos.y - b.pos.y);
    for (const p of list) {
      const g = groups[p.node]; const moving = this.curPlayer === p && p.pos.hop > 0; let ox = 0, oy = 0;
      if (g.length > 1 && !moving) { const i = g.indexOf(p); const a = i / g.length * TAU; ox = Math.cos(a) * 22; oy = Math.sin(a) * 12; }
      const mood = this.curPlayer === p ? (p.pos.hop > 0 ? 'walk' : 'happy') : (this.winner === p && this.scene === 'final') ? 'cheer' : 'idle';
      AV.draw(c, p.av, p.pos.x + ox, p.pos.y + oy - p.pos.hop, this.curPlayer === p ? .95 : .8, { t: WORLD.S.t, seed: p.seed, mood, face: p.face || 1, glow: L.dark > .4 ? L.dark : 0 });
      if (this.curPlayer === p) { c.strokeStyle = pc(p.col, 70, 95); c.lineWidth = 4; c.beginPath(); c.ellipse(p.pos.x, p.pos.y + 2, 34, 14, 0, 0, TAU); c.stroke(); G.text(c, '▼', p.pos.x, p.pos.y - 110 - p.pos.hop + Math.sin(WORLD.S.t * 6) * 5, 26, pc(p.col, 70, 95)); }
      if (this.whirl && this.whirl.p === p) { c.strokeStyle = 'rgba(160,255,255,.8)'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(p.pos.x, p.pos.y, 20 + k * 14, WORLD.S.t * 8 + k, WORLD.S.t * 8 + k + 4); c.stroke(); } }
    }
  },
  drawDice(c) {
    const p = this.dice.p, x = p.pos.x, y = p.pos.y - 150 - p.pos.hop; const t = this.dice.t; const v = this.dice.rolling ? irnd(1, p.anchor ? 3 : 10) : this.dice.v; if (!this.dice.rolling && this.dice.show && v <= 0) return;
    c.save(); c.translate(x, y + Math.sin(t * 6) * 6); c.rotate(this.dice.rolling ? Math.sin(t * 20) * .3 : 0);
    c.fillStyle = 'rgba(0,0,0,.25)'; G.rr(c, -34, -30, 72, 72, 16); c.fill();
    const g = c.createLinearGradient(-36, -36, 36, 36); g.addColorStop(0, '#fff'); g.addColorStop(1, '#dde3ff'); c.fillStyle = g; G.rr(c, -36, -36, 72, 72, 16); c.fill(); c.strokeStyle = pc(p.col, 55, 80); c.lineWidth = 5; c.stroke();
    G.text(c, String(v), 0, 2, 44, pc(p.col, 40, 80), 'center', null, 900); c.restore();
  },
  drawHUD(c, cw, ch) {
    const st = this.standings(); const n = this.players.length; const w = Math.min(250, (cw - 40) / n - 10); const y = ch - 92; const x0 = cw / 2 - (n * (w + 10) - 10) / 2;
    this.players.forEach((p, i) => {
      const x = x0 + i * (w + 10); const cur = this.curPlayer === p;
      c.save(); if (cur) { c.shadowColor = pc(p.col, 60, 95); c.shadowBlur = 24; }
      G.panel(c, x, y - (cur ? 10 : 0), w, 80, 22, cur ? 'rgba(30,40,90,.92)' : 'rgba(14,22,52,.8)', pc(p.col, 65, 90, cur ? 1 : .6)); c.restore();
      const yy = y - (cur ? 10 : 0);
      AV.draw(c, p.av, x + 38, yy + 72, .62, { t: WORLD.S.t, seed: p.seed, mood: cur ? 'happy' : 'idle' });
      G.text(c, st.indexOf(p) + 1 + '.', x + 14, yy + 16, 16, '#ffe14a', 'center', null, 900);
      G.text(c, p.name + (p.connected || p.bot ? '' : ' ⚠'), x + 72, yy + 20, 18, '#fff', 'left', null, 800, FONT_B);
      G.shard(c, x + 84, yy + 52, .55, WORLD.S.t); G.text(c, String(p.shards), x + 100, yy + 52, 24, '#fff3a0', 'left', null, 900);
      G.shell(c, x + 144, yy + 52, .9); G.text(c, String(p.shells), x + 160, yy + 52, 24, '#ffe0a0', 'left', null, 900);
      if (p.cards.length) G.text(c, '🂠' + p.cards.length, x + w - 12, yy + 20, 16, '#ffcf6b', 'right', null, 800, FONT_B);
      if (p.anchor) G.text(c, '⚓', x + w - 14, yy + 52, 20, '#fff', 'right', null);
    });
    // top bar
    G.panel(c, cw / 2 - 210, 12, 420, 52, 26); G.text(c, this.round ? `Runde ${Math.min(this.round, this.rounds)} / ${this.rounds}` : 'Nebellicht', cw / 2 - 70, 38, 24, '#fff');
    G.text(c, `${['🌅', '☀️', '🌇', '🌙'][this.tod || 0]} ${W_ICON[this.weather || 'sonnig']}`, cw / 2 + 120, 38, 24, '#fff', 'center', null);
    if (this.finaleAnnounced) G.text(c, 'STURMFLUT-FINALE · ×2', cw / 2, 82, 18, '#ff9a7a');
  },
  drawBanners(c, cw, ch) {
    const b = this.banners[this.banners.length - 1]; if (!b) return; const inT = clamp(b.t / .35, 0, 1), outT = clamp((b.t - b.dur) / .35, 0, 1); const k = ease.back(inT) * (1 - ease.in(outT));
    c.save(); c.globalAlpha = Math.min(1, inT * 2) * (1 - outT); const y = ch * .28; c.translate(cw / 2, y); c.scale(k, k);
    const w = Math.min(cw - 40, 900); G.panel(c, -w / 2, -64, w, b.sub ? 140 : 100, 34, 'rgba(14,20,56,.86)', 'rgba(255,255,255,.3)');
    G.text(c, b.title, 0, b.sub ? -20 : -14, Math.min(54, w / 14), b.col); if (b.sub) G.wrap(c, b.sub, 0, 34, w - 60, 28, 22, '#e6ecff', 'center', 700);
    c.restore();
  },
  drawTransition(c, cw, ch) {
    const u = this.transDir > 0 ? ease.inOut(this.trans) : 1 - ease.inOut(this.trans); const R = Math.hypot(cw, ch) * .6 * (1 - u);
    c.save(); c.fillStyle = '#081430'; c.beginPath(); c.rect(0, 0, cw, ch); c.arc(cw / 2, ch / 2, Math.max(0, R), 0, TAU, true); c.fill('evenodd');
    c.strokeStyle = 'rgba(120,220,255,.6)'; c.lineWidth = 6; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(cw / 2, ch / 2, Math.max(1, R + k * 26), WORLD.S.t * 6 + k, WORLD.S.t * 6 + k + 2.4); c.stroke(); }
    if (u > .85) { G.text(c, '~ Nebellicht ~', cw / 2, ch / 2, 40, 'rgba(200,230,255,.8)'); }
    c.restore();
  },
  drawMG(c, cw, ch) {
    const s = Math.min(cw / LW, ch / LH); const ox = (cw - LW * s) / 2, oy = (ch - LH * s) / 2; c.fillStyle = '#060b1c'; c.fillRect(0, 0, cw, ch);
    const sh = this.shakeAmt * 16; c.save(); c.translate(ox + rnd(-sh, sh), oy + rnd(-sh, sh)); c.scale(s, s); c.beginPath(); c.rect(0, 0, LW, LH); c.clip();
    const ms = this.mgState, def = this.mg.def;
    if (this.mg.inst) { this.mg.inst.draw(c); FX.draw(c); }
    else { // intro card over teaser background
      const g = c.createLinearGradient(0, 0, LW, LH); g.addColorStop(0, '#1d3b7a'); g.addColorStop(1, '#0b1838'); c.fillStyle = g; c.fillRect(0, 0, LW, LH); G.rays(c, LW / 2, LH / 2, 1500, WORLD.S.t, 'rgba(255,255,255,.04)', 20);
    }
    if (ms.phase === 'intro' || ms.phase === 'count') {
      c.fillStyle = 'rgba(5,10,30,.55)'; c.fillRect(0, 0, LW, LH);
      G.panel(c, 260, 120, 1400, 720, 40, 'rgba(18,28,70,.94)', 'rgba(255,255,255,.25)');
      G.text(c, def.icon, 960, 220, 90, '#fff', 'center', null); G.text(c, def.name, 960, 320, 72, '#ffe14a'); G.text(c, def.tag + (this.mg.opt.duel ? ' · DUELL' : ''), 960, 385, 28, '#9fd0ff', 'center', null, 800, FONT_B);
      G.wrap(c, def.story, 960, 455, 1180, 40, 30, '#e6ecff', 'center', 600);
      G.panel(c, 340, 590, 1240, 150, 24, 'rgba(255,255,255,.08)'); G.text(c, '📱 So geht’s', 400, 620, 26, '#ffcf6b', 'left', null); G.wrap(c, def.howto, 960, 665, 1160, 36, 27, '#fff', 'center', 700);
      this.mg.players.forEach((p, i) => { const x = 960 + (i - (this.mg.players.length - 1) / 2) * 170; const r = ms.ready.has(p.id); AV.draw(c, p.av, x, 960, .95, { t: WORLD.S.t, seed: i, mood: r ? 'cheer' : 'idle' }); G.text(c, (r ? '✔ ' : '') + p.name, x, 1000, 24, r ? '#8f8' : '#ccc'); });
      if (ms.phase === 'count') G.big(c, ms.cd, (ms.t % .8) / .8, LW, LH);
    }
    if (ms.phase === 'play' && ms.t < 1) G.big(c, 'LOS!', ms.t, LW, LH, '#8f8');
    if (ms.phase === 'end') { c.fillStyle = `rgba(5,10,30,${Math.min(.5, ms.t)})`; c.fillRect(0, 0, LW, LH); G.big(c, 'ENDE!', ms.t, LW, LH, '#ffe14a'); }
    if (ms.phase === 'result' && ms.res) this.drawResults(c, ms);
    c.restore();
  },
  drawResults(c, ms) {
    c.fillStyle = 'rgba(5,10,30,.8)'; c.fillRect(0, 0, LW, LH); G.rays(c, LW / 2, 560, 1400, WORLD.S.t, 'rgba(255,230,150,.05)');
    G.text(c, this.mg.def.name + ' – Ergebnis', LW / 2, 110, 56, '#ffe14a');
    const ps = this.mg.players.slice().sort((a, b) => ms.res.place[a.id] - ms.res.place[b.id]);
    const heights = [300, 220, 160, 110]; const n = ps.length;
    ps.forEach((p, i) => {
      const pl = ms.res.place[p.id]; const x = LW / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (n > 4 ? 200 : 300); const h = heights[Math.min(pl - 1, 3)] * ease.out(clamp(ms.t * 1.5 - i * .15, 0, 1));
      const base = 900; c.fillStyle = pl === 1 ? '#ffcf3c' : pl === 2 ? '#c9d3e6' : pl === 3 ? '#d99a5b' : '#5a6890'; G.rr(c, x - 85, base - h, 170, h, 14); c.fill();
      G.text(c, pl + '.', x, base - h + 44, 50, '#1d2350', 'center', null, 900);
      AV.draw(c, p.av, x, base - h, 1.05, { t: WORLD.S.t, seed: i, mood: pl === 1 ? 'cheer' : pl === n && n > 2 ? 'sad' : 'happy' });
      G.text(c, p.name, x, base + 36, 28, '#fff'); G.text(c, (ms.res.scores && ms.res.scores[p.id]) || '', x, base + 72, 24, '#9fd0ff', 'center', null, 800, FONT_B);
      const g = ms.res.gain[p.id]; if (g && !this.arcadeMode) G.text(c, '+' + g + ' 🐚', x, base - h - 160, 36, '#8f8');
    });
    if (ms.t > .5 && ms.t < .6) FX.confetti(LW / 2, 400, 60);
  },
  drawStory(c, cw, ch) {
    const s = this.story; const pg = s.page; if (!pg) return; const k = ease.out(clamp(s.t / .6, 0, 1)), out = clamp((s.t - 5.8) / .6, 0, 1);
    c.save(); c.globalAlpha = k * (1 - out);
    const g = c.createLinearGradient(0, ch * .6, 0, ch); g.addColorStop(0, 'rgba(5,10,30,0)'); g.addColorStop(1, 'rgba(5,10,30,.9)'); c.fillStyle = g; c.fillRect(0, ch * .55, cw, ch * .45);
    G.text(c, pg.t, cw / 2, ch * .74, Math.min(54, cw / 18), '#ffe14a'); G.wrap(c, pg.s, cw / 2, ch * .74 + 56, Math.min(cw - 80, 1100), 34, Math.min(27, cw / 34), '#fff', 'center', 600);
    G.text(c, `${s.i + 1} / 3 · Tippen zum Weiterblättern`, cw - 30, ch - 30, 16, 'rgba(255,255,255,.6)', 'right', null);
    c.restore();
  },
  drawRoulette(c, cw, ch) {
    const r = this.roulette; const u = clamp(r.t / r.stop, 0, 1); c.fillStyle = 'rgba(5,10,30,.6)'; c.fillRect(0, 0, cw, ch);
    const items = r.items; const ti = items.indexOf(r.target); const total = items.length * 3 + ti; const pos = ease.out(u) * total; const w = 220;
    G.text(c, 'Minispiel-Roulette!', cw / 2, ch / 2 - 190, 50, '#ffe14a');
    for (let k = -3; k <= 3; k++) {
      const idx = Math.floor(pos) + k; const it = items[((idx % items.length) + items.length) % items.length]; const x = cw / 2 + (idx - pos) * w; const center = Math.abs(idx - pos) < .5;
      c.save(); c.translate(x, ch / 2); const sc = center ? 1.15 : .85; c.scale(sc, sc); c.globalAlpha = 1 - Math.min(.7, Math.abs(idx - pos) * .25);
      G.panel(c, -95, -110, 190, 220, 26, center ? 'rgba(40,60,140,.95)' : 'rgba(20,30,70,.9)', center ? '#ffe14a' : 'rgba(255,255,255,.2)');
      G.text(c, it.icon, 0, -30, 70, '#fff', 'center', null); G.wrap(c, it.name, 0, 55, 170, 26, 22, '#fff', 'center', 800, FONT_D); c.restore();
    }
    if (Math.floor(pos * 1) !== this._lastTick) { this._lastTick = Math.floor(pos); if (u < 1) Audio.sfx.tick(); }
  },
  drawPodium(c, cw, ch) {
    const P = this.podium; const k = ease.out(clamp(P.t / 1, 0, 1)); c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(5,10,30,.72)'; c.fillRect(0, 0, cw, ch);
    G.text(c, 'Endstand', cw / 2, 70, 52, '#ffe14a');
    P.st.forEach((p, i) => { const y = 150 + i * Math.min(78, (ch - 220) / P.st.length); G.panel(c, cw / 2 - 360, y - 32, 720, 64, 20, i === 0 ? 'rgba(80,70,20,.85)' : 'rgba(20,30,70,.85)', pc(p.col, 65, 90)); G.text(c, (i + 1) + '.', cw / 2 - 320, y, 30, '#ffe14a'); AV.draw(c, p.av, cw / 2 - 250, y + 30, .55, { t: WORLD.S.t, mood: i === 0 ? 'cheer' : 'idle', seed: i }); G.text(c, p.name, cw / 2 - 200, y, 28, '#fff', 'left'); G.shard(c, cw / 2 + 120, y, .7, WORLD.S.t); G.text(c, String(p.shards), cw / 2 + 145, y, 28, '#fff3a0', 'left'); G.shell(c, cw / 2 + 220, y, 1.1); G.text(c, String(p.shells), cw / 2 + 240, y, 28, '#ffe0a0', 'left'); G.text(c, `🏅${p.mgWins}`, cw / 2 + 320, y, 20, '#cfe', 'center', null); });
    c.restore();
  },
  drawLobbyAvatars(c, cw, ch) {
    const n = this.players.length; if (!n) return; const y = ch - 40; const sp = Math.min(150, (cw * .55) / Math.max(1, n));
    this.players.forEach((p, i) => { const x = cw * .62 + (i - (n - 1) / 2) * sp; if (x < 0) return; AV.draw(c, p.av, x, y, Math.min(1.1, sp / 120), { t: WORLD.S.t, seed: p.seed, mood: p.ready ? 'cheer' : 'idle' }); G.text(c, p.name, x, y + 18, 18, pc(p.col, 80, 95)); });
  },
  drawTitle(c, cw, ch) {
    const t = WORLD.S.t; c.fillStyle = 'rgba(5,10,35,.35)'; c.fillRect(0, 0, cw, ch);
    const k = ease.out(clamp(t / 1.5, 0, 1)); const letters = 'NEBELLICHT'; const size = Math.min(130, cw / 8.5);
    c.font = `900 ${size}px ${FONT_D}`; const ws = [...letters].map(l => c.measureText(l).width + size * .06); const tw = ws.reduce((a, b) => a + b, 0); let accx = cw / 2 - tw / 2;
    { const vg = c.createRadialGradient(cw / 2, ch / 2, ch * .2, cw / 2, ch / 2, ch * .9); vg.addColorStop(0, 'rgba(5,10,35,0)'); vg.addColorStop(1, 'rgba(5,10,35,.6)'); c.fillStyle = vg; c.fillRect(0, 0, cw, ch); }
    for (let i = 0; i < letters.length; i++) { const lt = clamp((t - .2 - i * .08) / .6, 0, 1); const y = ch * .36 - (1 - ease.bounce(lt)) * 300; const x = accx + ws[i] / 2; accx += ws[i]; c.save(); c.globalAlpha = lt; c.translate(x, y + Math.sin(t * 2 + i * .6) * 6); c.rotate(Math.sin(t + i) * .04); G.text(c, letters[i], 0, 0, size, `hsl(${45 + i * 4},100%,${70 + Math.sin(t * 3 + i) * 8}%)`, 'center', 'rgba(20,10,60,.85)', 900); c.restore(); }
    c.globalAlpha = clamp((t - 1.4) / .8, 0, 1); G.text(c, 'Das Inselfest für 2 – 8 Leuchtlinge', cw / 2, ch * .36 + size * .75, Math.min(34, cw / 26), '#cfe8ff');
    G.shard(c, cw / 2, ch * .36 - size * .95, 2.2, t);
    const pul = (Math.sin(t * 3) + 1) / 2; G.text(c, 'Tippen zum Starten', cw / 2, ch * .72, Math.min(36, cw / 24), `rgba(255,255,255,${.5 + pul * .5})`);
    G.text(c, 'Ton an für das volle Erlebnis 🔊', cw / 2, ch * .72 + 46, 18, 'rgba(255,255,255,.6)', 'center', null, 700, FONT_B);
    c.globalAlpha = 1;
  }
};
