/* ============ PHONE CONTROLLER ============ */
const CTRL = {
  ui: null, me: null, net: null, av: null, motion: { ok: false, asked: false, a: 0, b: 0, g: 0, a0: null, b0: 0, g0: 0, acc: 0 }, ax: { x: 0, y: 0, f: 0 }, stickMode: false, lastStroke: 0, side: 1, goSeq: -1, goAt: 0,
  init(code) {
    document.body.classList.add('phone'); this.root = document.getElementById('phone'); this.root.hidden = false;
    const saved = store.get('myav', null); this.av = saved ? AV.sanitize(saved) : null;
    if (!code) { this.showJoin(); return; }
    this.connect(code);
  },
  showJoin(err) {
    this.root.innerHTML = `<div class="ph-join"><h1>NEBELLICHT</h1><p>Gib den Code vom Tablet ein:</p><input id="jcode" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" value="${esc(store.get('lastcode', ''))}"><button id="jgo" class="big">Beitreten</button>${err ? `<p class="err">${esc(err)}</p>` : ''}</div>`;
    const go = () => { const v = document.getElementById('jcode').value.trim().toUpperCase(); if (v.length === 4) { location.hash = 'join-' + v; this.connect(v); } };
    document.getElementById('jgo').onclick = go; document.getElementById('jcode').onkeydown = e => { if (e.key === 'Enter') go(); };
  },
  connect(code) {
    store.set('lastcode', code); this.code = code;
    this.root.innerHTML = `<div class="ph-wait"><div class="spinner"></div><p>Verbinde mit Tablet <b>${esc(code)}</b> …</p><p class="small" id="cerr"></p></div>`;
    this.net = new NET.Client(code, {
      helloData: () => ({ av: this.av }),
      onMsg: d => this.onMsg(d),
      onStatus: ok => { document.body.classList.toggle('offline', !ok); },
      onError: m => { const e = document.getElementById('cerr'); if (e) e.textContent = m; }
    });
    setInterval(() => this.tickAx(), 50);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake(); });
    this.animate();
  },
  wake() { try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } },
  vib(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } },
  send(a, extra = {}) { const k = this.ui && this.ui.k; this.net.send({ t: 'in', a, k, ...extra }); this.vib(8); },
  onMsg(d) {
    if (d.t === 'vib') { this.vib(d.p); return; }
    if (d.t === 'ui') { const prev = this.ui; this.ui = d.ui; if (d.ui.me) { this.me = d.ui.me; } this.render(prev); }
  },
  /* -------- motion -------- */
  async askMotion() {
    const M = this.motion; if (M.asked && M.ok) return true; M.asked = true;
    try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return false; } } catch (e) { }
    try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) { await DeviceMotionEvent.requestPermission(); } } catch (e) { }
    if (!M.listening) {
      M.listening = true;
      window.addEventListener('deviceorientation', e => { if (e.beta == null) return; M.ok = true; M.a = e.alpha || 0; M.b = e.beta; M.g = e.gamma; if (M.a0 == null) this.calib(); });
      window.addEventListener('devicemotion', e => { const a = e.acceleration && e.acceleration.x != null ? e.acceleration : null; let mag; if (a) mag = Math.hypot(a.x, a.y, a.z); else if (e.accelerationIncludingGravity) { const g = e.accelerationIncludingGravity; mag = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81); } else return; M.acc = mag; this.onShake(mag); });
    }
    this.wake(); return true;
  },
  calib() { const M = this.motion; M.a0 = M.a; M.b0 = M.b; M.g0 = M.g; },
  orient() { // returns tilt x,y accounting for screen rotation
    const M = this.motion; const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    let gx = M.g - (this.ui && this.ui.type === 'tilt' ? 0 : M.g0), by = M.b - M.b0;
    if (ang === 90) return { x: by, y: -M.g }; if (ang === -90 || ang === 270) return { x: -by, y: M.g };
    return { x: gx, y: by };
  },
  onShake(mag) {
    if (!this.ui) return; const t = performance.now();
    if (this.ui.type === 'row' && !this.ui.fin && mag > 13 && t - this.lastStroke > 140) { this.lastStroke = t; this.side = -this.side; this.net.send({ t: 'in', a: 'stroke', side: this.side }); this.flash(); }
    if (this.ui.type === 'roll' && mag > 16 && t - (this.rolledAt || 0) > 1500) { this.rolledAt = t; this.send('roll'); }
  },
  tickAx() {
    const u = this.ui; if (!u || !['tilt', 'aim', 'stick'].includes(u.type)) return; const M = this.motion;
    if (u.type === 'tilt' && M.ok && !this.stickMode) { const o = this.orient(); this.ax.x = clamp(o.x / 22, -1, 1); this.ax.y = clamp((o.y - (M.b0 > 10 && M.b0 < 80 ? 0 : 0)) / 22, -1, 1); }
    if (u.type === 'aim' && M.ok && !this.stickMode) { let dA = angDiff(M.a0 * Math.PI / 180, M.a * Math.PI / 180) * 180 / Math.PI; const dB = M.b - M.b0; this.ax.x = clamp(-dA / 24, -1, 1); this.ax.y = clamp(-dB / 16, -1, 1); }
    this.net.send({ t: 'ax', x: +this.ax.x.toFixed(3), y: +this.ax.y.toFixed(3), f: this.ax.f ? 1 : 0 });
    const ind = document.getElementById('ind'); if (ind) ind.style.transform = `translate(${this.ax.x * 60}px,${this.ax.y * 60}px)`;
  },
  flash() { const r = document.getElementById('rowfx'); if (r) { r.classList.remove('hit'); void r.offsetWidth; r.classList.add('hit'); } },
  /* -------- rendering -------- */
  head() {
    const m = this.me; if (!m) return '';
    return `<div class="ph-head" style="--pc:${pc(m.col, 60, 85)}"><canvas class="av" width="96" height="96" data-av="me"></canvas><div class="who"><b>${esc(m.name)}</b><span>${m.rank ? m.rank + '. Platz' : ''}</span></div><div class="stat"><span>✨ ${m.shards}</span><span>🐚 ${m.shells}</span></div></div>`;
  },
  render(prev) {
    const u = this.ui; if (!u) return; const same = prev && prev.type === u.type && prev.k === u.k && JSON.stringify(prev) === JSON.stringify(u);
    if (same) return;
    // keep creator alive while editing
    if (u.type === 'creator' && prev && prev.type === 'creator' && this.root.querySelector('.ph-creator')) { this.updCreatorReady(u); return; }
    if (['tilt', 'aim', 'stick', 'sling', 'row'].includes(u.type) && prev && prev.type === u.type && this.root.querySelector('.ctl-' + u.type)) { this.updCtl(u); return; }
    if (u.type === 'buzzer' && prev && prev.type === 'buzzer' && this.root.querySelector('.ctl-buzzer')) { this.updBuzzer(u); return; }
    const h = this.head(); let body = '';
    const t = u.type;
    if (t === 'msg') body = `<div class="ph-msg"><p>${esc(u.text)}</p></div>`;
    else if (t === 'creator') { this.renderCreator(u); return; }
    else if (t === 'wait') body = `<div class="ph-msg"><p class="big">${esc(u.text)}</p><p>${esc(u.sub || '')}</p>${this.cardsHtml(false)}</div>`;
    else if (t === 'turn') body = `<div class="ph-turn"><h2>Du bist dran!</h2>${u.anchor ? '<p class="warn">⚓ Verankert: nur 1–3 diesmal</p>' : ''}<p>Erst eine Karte spielen? (max. 1)</p>${this.cardsHtml(true, u.cards)}<button class="big go" data-a="roll">🎲 Zum Würfeln</button></div>`;
    else if (t === 'roll') body = `<div class="ph-roll"><h2>${esc(u.label)}</h2><button class="dice" data-a="roll"><span>🎲</span>Schütteln oder tippen!</button></div>`;
    else if (t === 'target') body = `<div class="ph-list"><h2>${esc(u.title)}</h2>${u.options.map(o => `<button class="opt" data-a="target" data-id="${o.id}" style="--pc:${pc(o.col, 60, 85)}"><canvas class="av" width="80" height="80" data-avj='${esc(JSON.stringify(o.av))}'></canvas><b>${esc(o.name)}</b><span>✨${o.shards} 🐚${o.shells}</span></button>`).join('')}</div>`;
    else if (t === 'path') body = `<div class="ph-list"><h2>Welcher Weg?</h2><p>Noch ${u.steps} Felder</p>${u.options.map(o => `<button class="opt" data-a="path" data-i="${o.i}"><b>${esc(o.label)}</b><span>${esc(o.hint || '')}</span></button>`).join('')}</div>`;
    else if (t === 'yesno') body = `<div class="ph-list"><h2>${esc(u.title)}</h2><p>${esc(u.text)}</p><button class="big go" data-a="yes">${esc(u.yes)}</button><button class="big ghost" data-a="no">${esc(u.no)}</button></div>`;
    else if (t === 'shop') body = `<div class="ph-list"><h2>⛺ ${esc(u.title)}</h2><p>Du hast 🐚 ${this.me.shells} · Karten ${this.me.cards.length}/3</p>${u.items.map(it => `<button class="opt shopit" data-a="buy" data-id="${it.id}" ${!u.canBuy || it.price > this.me.shells ? 'disabled' : ''}><b>${it.icon} ${esc(it.name)}</b><span>${esc(it.desc)}</span><em>${it.price} 🐚</em></button>`).join('')}<button class="big ghost" data-a="leave">Weiter</button></div>`;
    else if (t === 'number10') body = `<div class="ph-list"><h2>${esc(u.title)}</h2><div class="grid10">${Array.from({ length: 10 }, (_, i) => `<button data-a="num" data-v="${i + 1}">${i + 1}</button>`).join('')}</div></div>`;
    else if (t === 'mgintro') body = `<div class="ph-mgi"><h2>${esc(u.name)}</h2><p>${esc(u.howto)}</p>${u.part ? (u.ready ? '<p class="ok big">✔ Bereit! Warte auf die anderen …</p>' : `<button class="big go" data-a="mgready">Bereit!</button>`) : '<p>Du schaust diesmal zu.</p>'}${['tilt', 'aim', 'row'].includes(u.ctrl) && u.part ? '<p class="small">Tipp: „Bereit“ fragt nach dem Bewegungssensor. Bitte erlauben!</p>' : ''}</div>`;
    else if (t === 'result') body = `<div class="ph-msg"><p class="huge">${u.place ? u.place + '.' : ''}</p><p class="big">${u.place === 1 ? 'Sieg! 🎉' : u.place ? 'Platz ' + u.place : ''}</p>${u.gain ? `<p class="ok big">+${u.gain} 🐚</p>` : ''}</div>`;
    else if (t === 'tilt') body = this.ctlTilt(u); else if (t === 'aim') body = this.ctlAim(u); else if (t === 'stick') body = this.ctlStick(u); else if (t === 'sling') body = this.ctlSling(u); else if (t === 'row') body = this.ctlRow(u);
    else if (t === 'abcd') body = `<div class="ctl-abcd"><p class="q">${esc(u.q)}</p>${u.answers.map((a, i) => `<button class="ans a${i} ${u.picked === i ? 'picked' : ''} ${u.reveal === i ? 'right' : ''} ${u.reveal >= 0 && u.reveal !== i ? 'dim' : ''}" data-a="pick" data-i="${i}" ${u.locked ? 'disabled' : ''}><b>${'ABCD'[i]}</b>${esc(a)}</button>`).join('')}<p class="lbl">${esc(u.label || '')}</p></div>`;
    else if (t === 'number') body = `<div class="ctl-num"><p class="q">${esc(u.q)}</p><div class="disp"><span id="nd">${u.locked ? '✔' : '0'}</span> <small>${esc(u.unit)}</small></div>${u.locked ? `<p class="lbl big">${esc(u.label)}</p>` : `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button data-k="${k}" class="${k === 'OK' ? 'go' : ''}">${k}</button>`).join('')}</div>`}</div>`;
    else if (t === 'buzzer') body = `<div class="ctl-buzzer"><p class="lbl">Runde ${u.round}/${u.N}</p><button id="buzz" class="buzz" data-a="buzz"></button><p class="lbl big" id="bres"></p></div>`;
    else if (t === 'choice2') body = `<div class="ctl-c2"><h2>Truhe: ${u.pot} 🐚</h2><p class="lbl">${esc(u.label)}</p><button class="big share ${u.picked === 0 ? 'picked' : ''}" data-a="pick" data-i="0" ${u.locked ? 'disabled' : ''}>🤝 Teilen</button><button class="big steal ${u.picked === 1 ? 'picked' : ''}" data-a="pick" data-i="1" ${u.locked ? 'disabled' : ''}>🗡 Stehlen</button><p class="small">Deine Wahl ist geheim, bis Ommo die Truhe öffnet.</p></div>`;
    else if (t === 'watch') body = `<div class="ph-msg"><p>Schau aufs Tablet!</p></div>`;
    const gameCtl = ['tilt', 'aim', 'stick', 'sling', 'row', 'buzzer', 'abcd', 'number', 'choice2'].includes(t);
    this.root.innerHTML = (gameCtl ? '' : h) + `<div class="ph-body">${body}</div>`;
    this.bind(); if (t === 'buzzer') this.updBuzzer(u); if (gameCtl) this.updCtl(u);
    if (['turn', 'roll', 'mgintro', 'path', 'target'].includes(t) && (!prev || prev.type !== t)) this.vib(30);
  },
  cardsHtml(usable, list) {
    const cards = list || (this.me ? this.me.cards : []); if (!cards.length) return '<p class="small">Keine Aktionskarten.</p>';
    return `<div class="cards">${cards.map((c, i) => `<button class="card ${usable && c.usable ? '' : 'off'}" ${usable && c.usable ? `data-a="card" data-i="${c.i ?? i}"` : 'disabled'}><span>${c.icon}</span><b>${esc(c.name)}</b><small>${esc(c.desc)}</small></button>`).join('')}</div>`;
  },
  bind() {
    this.root.querySelectorAll('[data-a]').forEach(b => {
      const a = b.dataset.a;
      if (a === 'buzz') { b.addEventListener('pointerdown', e => { e.preventDefault(); this.buzz(); }); return; }
      b.onclick = async () => {
        if (b.disabled) return;
        if (a === 'mgready') { const ctl = this.ui.ctrl; if (['tilt', 'aim', 'row'].includes(ctl)) await this.askMotion(); this.calib(); this.send('mgready'); return; }
        if (a === 'roll') { this.send('roll'); return; }
        const ex = {}; if (b.dataset.i != null) ex.i = +b.dataset.i; if (b.dataset.id != null) ex.id = isNaN(+b.dataset.id) ? b.dataset.id : +b.dataset.id; if (b.dataset.v != null) ex.v = +b.dataset.v;
        this.send(a, ex);
        if (a === 'pick') { b.classList.add('picked'); this.root.querySelectorAll('[data-a="pick"]').forEach(x => x.disabled = true); }
      };
    });
    const pad = this.root.querySelector('.pad'); if (pad) { let v = ''; const nd = document.getElementById('nd'); pad.onclick = e => { const k = e.target.dataset.k; if (k == null) return; this.vib(8); if (k === '⌫') v = v.slice(0, -1); else if (k === 'OK') { if (v) this.send('num', { v: +v }); return; } else if (v.length < 9) v = (v === '0' ? '' : v) + k; nd.textContent = v ? Number(v).toLocaleString('de-DE') : '0'; }; }
    if (this.ui.type === 'turn' || this.ui.type === 'roll') this.askMotion();
  },
  buzz() { const u = this.ui; if (!u || u.type !== 'buzzer' || u.state === 'done') return; const ms = u.state === 'go' ? Math.round(performance.now() - this.goAt) : 0; this.send('buzz', { ms }); const b = document.getElementById('buzz'); if (b) b.className = 'buzz done'; },
  updBuzzer(u) {
    const b = document.getElementById('buzz'); if (!b) return; if (u.state === 'go' && u.go !== this.goSeq) { this.goSeq = u.go; this.goAt = performance.now(); }
    b.className = 'buzz ' + u.state; b.textContent = u.state === 'go' ? 'JETZT!' : u.state === 'fake' ? 'NICHT!' : u.state === 'wait' ? 'Warten …' : '✔';
    const r = document.getElementById('bres'); if (r) r.textContent = u.result || '';
  },
  /* -------- motion controls -------- */
  motionToggle(u) { return `<div class="mtog">${this.motion.ok ? `<button data-x="mode">${this.stickMode ? '🎮 Joystick aktiv · zu Gyro wechseln' : '📱 Gyro aktiv · zu Touch wechseln'}</button><button data-x="cal">🎯 Zentrieren</button>` : `<button data-x="motion">📱 Bewegungssensor aktivieren</button>`}</div>`; },
  ctlTilt(u) { return `<div class="ctl-tilt"><p class="lbl">${esc(u.label)}</p><div class="pad-area" id="stickpad"><div class="ring"></div><div class="ind" id="ind"></div></div>${u.dash ? `<button class="act" id="act">DASH</button>` : ''}${this.motionToggle(u)}</div>`; },
  ctlStick(u) { return `<div class="ctl-tilt ctl-stick"><p class="lbl">${esc(u.label)}</p><div class="pad-area" id="stickpad"><div class="ring"></div><div class="ind" id="ind"></div></div><button class="act" id="act">${esc(u.action || 'AKTION')}</button></div>`; },
  ctlAim(u) { return `<div class="ctl-aim"><p class="lbl">${esc(u.label)}</p><div class="aimpad" id="aimpad"><div class="cross" id="cross"></div><span>${this.motion.ok && !this.stickMode ? 'Handy auf das Tablet richten' : 'Hier wischen = zielen & feuern'}</span></div><div class="row2"><button class="act fire" id="fire">FEUER</button><button class="act bomb" id="bomb">BOMBE</button></div>${this.motionToggle(u)}</div>`; },
  ctlSling(u) { return `<div class="ctl-sling"><p class="lbl" id="slbl">${esc(u.label)}</p><p class="small">Wind: ${u.wind > 0 ? '→' : u.wind < 0 ? '←' : '·'} ${Math.abs(u.wind)} · Salve ${u.volley}</p><canvas id="sling" width="600" height="600"></canvas></div>`; },
  ctlRow(u) { return `<div class="ctl-row"><p class="lbl">${esc(u.label)}</p><div id="rowfx" class="rowfx">🚣</div><div class="row2"><button class="act" id="rl">◀ LINKS</button><button class="act" id="rr">RECHTS ▶</button></div><p class="small">${this.motion.ok ? 'Schütteln funktioniert!' : 'Tippen oder Bewegungssensor aktivieren'}</p>${this.motion.ok ? '' : '<div class="mtog"><button data-x="motion">📱 Schütteln aktivieren</button></div>'}</div>`; },
  updCtl(u) {
    const lbl = this.root.querySelector('.lbl'); if (lbl && u.label != null && !['abcd', 'number', 'buzzer'].includes(u.type)) lbl.textContent = u.label;
    const act = document.getElementById('act'); if (act) { act.disabled = u.out || u.actionReady === false; }
    const bomb = document.getElementById('bomb'); if (bomb) bomb.disabled = !u.bombReady;
    if (u.type === 'sling') { this.slingLocked = u.locked || u.out; const l = document.getElementById('slbl'); if (l) l.textContent = u.label; this.drawSling(); }
    if (this.bound === this.root.firstChild) return; this.bound = this.root.firstChild;
    // generic toggles
    this.root.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { const x = b.dataset.x; if (x === 'motion') { await this.askMotion(); setTimeout(() => this.render(null), 400); } if (x === 'mode') { this.stickMode = !this.stickMode; this.render(null); } if (x === 'cal') { this.calib(); this.vib(20); } });
    const sp = document.getElementById('stickpad'); if (sp) this.bindStick(sp);
    if (act) { const fire = e => { e.preventDefault(); if (!act.disabled) { this.send(u.type === 'tilt' ? 'dash' : 'act'); act.classList.add('hit'); setTimeout(() => act.classList.remove('hit'), 150); } }; act.addEventListener('pointerdown', fire); }
    const ap = document.getElementById('aimpad'); if (ap) this.bindAim(ap);
    const fb = document.getElementById('fire'); if (fb) { fb.addEventListener('pointerdown', e => { e.preventDefault(); this.ax.f = 1; fb.classList.add('hit'); }); const up = () => { this.ax.f = 0; fb.classList.remove('hit'); }; fb.addEventListener('pointerup', up); fb.addEventListener('pointercancel', up); fb.addEventListener('pointerleave', up); }
    if (bomb) bomb.addEventListener('pointerdown', e => { e.preventDefault(); if (!bomb.disabled) { this.send('bomb'); this.vib(60); } });
    const sl = document.getElementById('sling'); if (sl) this.bindSling(sl);
    const rl = document.getElementById('rl'), rr = document.getElementById('rr');
    if (rl) [[rl, -1], [rr, 1]].forEach(([b, s]) => b.addEventListener('pointerdown', e => { e.preventDefault(); if (this.ui.fin) return; this.net.send({ t: 'in', a: 'stroke', side: s }); this.vib(10); this.flash(); }));
  },
  bindStick(el) {
    const ind = el.querySelector('.ind'); let id = null; const R = () => el.getBoundingClientRect();
    const mv = e => { if (e.pointerId !== id) return; const r = R(); const x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y), k = l > 1 ? 1 / l : 1; this.ax.x = x * k; this.ax.y = y * k; };
    el.addEventListener('pointerdown', e => { if (this.motion.ok && !this.stickMode && this.ui.type === 'tilt') return; id = e.pointerId; el.setPointerCapture(id); mv(e); });
    el.addEventListener('pointermove', mv); const end = e => { if (e.pointerId === id) { id = null; this.ax.x = 0; this.ax.y = 0; } }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  },
  bindAim(el) {
    let id = null; const mv = e => { if (e.pointerId !== id) return; const r = el.getBoundingClientRect(); this.ax.x = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); this.ax.y = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); const c = document.getElementById('cross'); if (c) { c.style.left = (e.clientX - r.left) + 'px'; c.style.top = (e.clientY - r.top) + 'px'; } };
    el.addEventListener('pointerdown', e => { if (this.motion.ok && !this.stickMode) return; id = e.pointerId; el.setPointerCapture(id); this.ax.f = 1; mv(e); });
    el.addEventListener('pointermove', mv); const end = e => { if (e.pointerId === id) { id = null; this.ax.f = 0; } }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  },
  bindSling(cv) {
    let id = null, sx = 0, sy = 0; this.sling = { ang: -Math.PI / 4, pow: .5, drag: null };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 600]; };
    let lastSend = 0;
    cv.addEventListener('pointerdown', e => { if (this.slingLocked) return; id = e.pointerId; cv.setPointerCapture(id); [sx, sy] = pos(e); this.sling.drag = [sx, sy, sx, sy]; this.drawSling(); });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const [x, y] = pos(e); this.sling.drag[2] = x; this.sling.drag[3] = y; const dx = x - sx, dy = y - sy; let ang = Math.atan2(-dy, -dx); if (ang > 0) ang = ang > Math.PI / 2 ? -Math.PI : 0; this.sling.ang = ang; this.sling.pow = clamp(Math.hypot(dx, dy) / 260, .15, 1); this.drawSling(); const t = performance.now(); if (t - lastSend > 60) { lastSend = t; this.net.send({ t: 'in', a: 'aim', ang: this.sling.ang, pow: this.sling.pow }); } });
    const end = e => { if (e.pointerId !== id) return; id = null; this.net.send({ t: 'in', a: 'aim', ang: this.sling.ang, pow: this.sling.pow }); if (Math.hypot(this.sling.drag[2] - sx, this.sling.drag[3] - sy) > 30) { this.send('lock'); this.vib(50); } this.sling.drag = null; this.drawSling(); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    this.drawSling();
  },
  drawSling() {
    const cv = document.getElementById('sling'); if (!cv || !this.sling) return; const c = cv.getContext('2d'); const s = this.sling; c.clearRect(0, 0, 600, 600);
    c.fillStyle = this.slingLocked ? 'rgba(60,200,120,.15)' : 'rgba(255,255,255,.06)'; c.beginPath(); c.arc(300, 360, 280, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 2; for (let r = 80; r <= 260; r += 60) { c.beginPath(); c.arc(300, 360, r, Math.PI, TAU); c.stroke(); }
    const ox = 300, oy = 360; const L = 60 + s.pow * 200; c.strokeStyle = this.slingLocked ? '#5fd38f' : '#ffe14a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(s.ang) * L, oy + Math.sin(s.ang) * L); c.stroke();
    c.fillStyle = c.strokeStyle; c.beginPath(); const tx = ox + Math.cos(s.ang) * (L + 26), ty = oy + Math.sin(s.ang) * (L + 26); c.moveTo(tx, ty); c.lineTo(ox + Math.cos(s.ang + .25) * L, oy + Math.sin(s.ang + .25) * L); c.lineTo(ox + Math.cos(s.ang - .25) * L, oy + Math.sin(s.ang - .25) * L); c.fill();
    if (s.drag) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(s.drag[0], s.drag[1]); c.lineTo(s.drag[2], s.drag[3]); c.stroke(); c.setLineDash([]); }
    c.fillStyle = '#fff'; c.font = '800 34px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText(this.slingLocked ? 'Gesperrt ✔' : `Kraft ${Math.round(s.pow * 100)} %`, 300, 450); c.font = '600 24px Nunito, sans-serif'; c.fillText(this.slingLocked ? '' : 'Irgendwo drücken, zurückziehen, loslassen', 300, 500);
  },
  /* -------- character creator -------- */
  renderCreator(u) {
    if (!this.av) { this.av = this.me && this.me.av ? AV.sanitize(this.me.av) : AV.sanitize(AV.PRESETS[Math.floor(Math.random() * 8)]); }
    const rows = [['body', 'Körper'], ['hue', 'Farbe'], ['eyes', 'Augen'], ['mouth', 'Mund'], ['hat', 'Kopf'], ['acc', 'Extra'], ['pat', 'Muster']];
    this.root.innerHTML = `<div class="ph-creator"><h2>Dein Leuchtling</h2><canvas id="bigav" width="360" height="300"></canvas>
      <input id="avname" maxlength="14" value="${esc(this.av.name)}" placeholder="Name">
      <div class="presets">${AV.PRESETS.map((p, i) => `<button data-pre="${i}"><canvas width="90" height="90" data-avj='${esc(JSON.stringify(AV.sanitize(p)))}'></canvas><b>${esc(p.name)}</b></button>`).join('')}</div>
      <div class="opts">${rows.map(([k, n]) => `<div class="optrow"><span>${n}</span><button data-o="${k}" data-d="-1">◀</button><em id="ov-${k}">${k === 'hue' ? '<i class="sw"></i>' : esc(AV.OPTS[k][this.av[k]])}</em><button data-o="${k}" data-d="1">▶</button></div>`).join('')}</div>
      <div class="row2"><button id="avrand" class="ghost">🎲 Zufall</button><button id="avdone" class="go">${u.ready ? '✔ Bereit' : 'Fertig!'}</button></div>
      <p class="small">Dein Leuchtling erscheint sofort auf dem Tablet.</p></div>`;
    const upd = () => { rows.forEach(([k]) => { const e = document.getElementById('ov-' + k); if (e) e.innerHTML = k === 'hue' ? `<i class="sw" style="background:${hsl(AV.OPTS.hue[this.av.hue], 75, 55)}"></i>` : esc(AV.OPTS[k][this.av[k]]); }); store.set('myav', this.av); clearTimeout(this._avT); this._avT = setTimeout(() => this.net.send({ t: 'in', a: 'av', av: this.av, ready: this.ui && this.ui.ready }), 120); };
    this.root.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = b.dataset.o, n = AV.OPTS[k].length; this.av[k] = (this.av[k] + +b.dataset.d + n) % n; this.vib(8); Audio.init(); Audio.sfx.pop(); upd(); });
    this.root.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const p = AV.PRESETS[+b.dataset.pre]; this.av = AV.sanitize(p); document.getElementById('avname').value = this.av.name; this.vib(15); Audio.init(); Audio.sfx.ding(); upd(); });
    document.getElementById('avname').oninput = e => { this.av.name = e.target.value.replace(/[<>]/g, '').slice(0, 14) || 'Leuchtling'; upd(); };
    document.getElementById('avrand').onclick = () => { const r = AV.random(); r.name = this.av.name; this.av = AV.sanitize(r); this.vib(15); upd(); };
    document.getElementById('avdone').onclick = () => { this.net.send({ t: 'in', a: 'av', av: this.av, ready: true }); this.vib([30, 30, 60]); this.askMotion(); };
    upd();
  },
  updCreatorReady(u) { const b = document.getElementById('avdone'); if (b) b.textContent = u.ready ? '✔ Bereit' : 'Fertig!'; },
  animate() {
    const t = performance.now() / 1000;
    const big = document.getElementById('bigav'); if (big && this.av) { const c = big.getContext('2d'); c.clearRect(0, 0, 360, 300); const g = c.createRadialGradient(180, 200, 10, 180, 200, 170); g.addColorStop(0, 'rgba(255,240,180,.35)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, 360, 300); AV.draw(c, this.av, 180, 270, 2.6, { t, mood: Math.sin(t * .7) > .85 ? 'cheer' : 'idle' }); }
    this.root.querySelectorAll('canvas[data-av],canvas[data-avj]').forEach(cv => { const a = cv.dataset.avj ? (cv._a || (cv._a = JSON.parse(cv.dataset.avj))) : this.me && this.me.av; if (!a) return; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); AV.draw(c, a, cv.width / 2, cv.height - 6, cv.width / 115, { t, seed: cv.width }); });
    requestAnimationFrame(() => this.animate());
  }
};
