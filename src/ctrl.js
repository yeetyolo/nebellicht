/* ============ PHONE CONTROLLER: "HitOS" ============ */
const CTRL = {
  ui: null, me: null, net: null, av: null, ax: { x: 0, y: 0, f: 0, b: 0 }, mot: { ok: false, asked: false, ax: 0, ay: 0, az: 0, mag: 0 }, gl: false, glReady: null,
  init(code) {
    document.body.classList.add('phone'); this.root = document.getElementById('phone'); this.root.hidden = false;
    const saved = store.get('myav', null); this.av = saved ? AV.sanitize(saved) : AV.sanitize(AV.random());
    document.addEventListener('pointerdown', () => { this.askMotion(); Audio.init(); }, { once: false, passive: true });
    let rz = null; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const u = this.ui; if (u && ['pad', 'point', 'tilt', 'touch', 'aim'].includes(u.type)) this.render(null); }, 250); });
    this.glReady = this.initGL();
    if (!code) { this.showJoin(); return; }
    this.connect(code);
  },
  async initGL() {
    try { const cv = document.getElementById('gl'); if (!R3.init(cv, { low: true })) return false; const at = await ATLAS.build(); R3.uploadAtlas(at); AV.build(); PROPS.build(); DICE.build(); this.gl = true; this.tray = this.mkTray(); return true; } catch (e) { console.error(e); return false; }
  },
  mkTray() { const g = new GB(); g.gray(.32); g.box(0, -.5, 0, 6.4, .5, 9.4); g.gray(.5); for (const [x, z, w, d] of [[-3.35, 0, .3, 9.4], [3.35, 0, .3, 9.4], [0, -4.85, 7, .3], [0, 4.85, 7, .3]]) g.box(x, -.5, z, w, 1.6, d); g.gray(.42); for (let i = -4; i <= 4; i += 2) g.box(0, .01, i, 6.2, .02, .06, { faces: 't' }); return R3.mesh(g); },
  showJoin(err) {
    this.root.innerHTML = `<div class="ph-join"><div class="kick">HitOS · Gast-Zugang</div><h1>HIT THE<br>TOWN</h1><p>Code vom Tablet eingeben</p><input id="jcode" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" value="${esc(store.get('lastcode', ''))}"><button id="jgo" class="bigbtn">Rein da</button>${err ? `<p class="err">${esc(err)}</p>` : ''}</div>`;
    const go = () => { const v = document.getElementById('jcode').value.trim().toUpperCase(); if (v.length === 4) { location.hash = 'join-' + v; this.connect(v); } };
    document.getElementById('jgo').onclick = go; document.getElementById('jcode').onkeydown = e => { if (e.key === 'Enter') go(); };
  },
  connect(code) {
    store.set('lastcode', code); this.code = code;
    this.root.innerHTML = `<div class="ph-join"><div class="spinner"></div><p>Verbinde mit Tablet <b>${esc(code)}</b> …</p><p class="kick" id="cerr"></p></div>`;
    this.net = new NET.Client(code, { helloData: () => ({ av: this.av, v: BUILD, ua: navigator.userAgent.slice(0, 120), seat: store.get('seat', 0) }), onMsg: d => this.onMsg(d), onStatus: ok => { document.body.classList.toggle('offline', !ok); clearTimeout(this._recoT); let b = document.getElementById('reco'); if (ok) { if (b) b.remove(); return; } this._recoT = setTimeout(() => { if (!document.body.classList.contains('offline') || document.getElementById('reco')) return; b = document.createElement('button'); b.id = 'reco'; b.className = 'bigbtn'; b.textContent = '↻ Neu verbinden'; b.onclick = () => location.reload(); document.body.appendChild(b); }, 4000); }, onError: m => { const e = document.getElementById('cerr'); if (e) e.textContent = m; } });
    setInterval(() => this.tickAx(), 50); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake(); });
    this.last = performance.now(); requestAnimationFrame(t => this.frame(t));
  },
  wake() { try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } },
  vib(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } },
  send(a, extra = {}) { const k = this.ui && this.ui.k; this.net.send({ t: 'in', a, k, ...extra }); this.vib(8); },
  onMsg(d) { if (d.t === 'vib') { this.vib(d.p); return; } if (d.t === 'reload') { let done = ''; try { done = sessionStorage.getItem('nl_reload') || ''; sessionStorage.setItem('nl_reload', d.v); } catch (e) { } if (done !== d.v) { location.replace(location.pathname + '?v=' + d.v + location.hash); return; } } if (d.t === 'ui') { const prev = this.ui; this.ui = d.ui; if (d.ui.me) this.me = d.ui.me; this.render(prev); } },
  /* ---------- motion ---------- */
  async askMotion(force) {
    const M = this.mot; if (M.asked && !(force && !M.gOk)) return; if (M.listening && !force) return; M.asked = true;
    try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') return; } } catch (e) { return; }
    try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) { }
    if (!M.rosTried) { M.rosTried = true; try { if (typeof RelativeOrientationSensor !== 'undefined') { const S = new RelativeOrientationSensor({ frequency: 60, referenceFrame: 'device' }); S.addEventListener('reading', () => { const q = S.quaternion; if (!q) return; const [x, y, z, w] = q; const vx = 2 * (x * y - w * z), vy = 1 - 2 * (x * x + z * z), vz = 2 * (y * z + w * x); M.oa = Math.atan2(-vx, vy) * 180 / Math.PI; M.ob = Math.asin(clamp(vz, -1, 1)) * 180 / Math.PI; M.oOk = true; M.ot = performance.now(); M.src = 'gyro-fusion'; M.rosT = M.ot; }); S.addEventListener('error', () => { M.rosT = 0; }); S.start(); } } catch (e) { } }
    if (!M.oriOn) { M.oriOn = true; window.addEventListener('deviceorientation', e => { if (e.alpha == null && e.beta == null) return; M.tb = e.beta || 0; M.tg = e.gamma || 0; M.tt = performance.now(); if (M.rosT && performance.now() - M.rosT < 300) return; M.src = e.absolute ? 'orientation-abs' : 'orientation'; M.oOk = true; M.oa = e.alpha || 0; M.ob = e.beta || 0; M.og = e.gamma || 0; M.ot = performance.now(); }); }
    if (M.listening) return; M.listening = true;
    window.addEventListener('devicemotion', e => { const a = e.acceleration && e.acceleration.x != null ? e.acceleration : null; const g = e.accelerationIncludingGravity; if (!a && !g) return; M.ok = true; if (g && g.x != null) { M.gOk = true; M.gx = g.x; M.gy = g.y; M.gz = g.z; } const v = a || { x: (g.x || 0) * .3, y: (g.y || 0) * .3, z: ((g.z || 0) - 9.8) * .3 }; M.ax = v.x || 0; M.ay = v.y || 0; M.az = v.z || 0; M.mag = Math.hypot(M.ax, M.ay, M.az); const rr = e.rotationRate; if (rr) { M.rb = rr.beta || 0; M.rg = rr.gamma || 0; M.ra = rr.alpha || 0; } this.onShake(M); });
    this.wake();
  },
  onShake(M) {
    const u = this.ui; if (!u) return; const t = performance.now();
    if (u.type === 'roll' && this.dice && !this.dice.sent && M.mag > 7) { const b = this.dice.b; const k = Math.min(1, M.mag / 25); DICE.kick(b, [-M.ax * .5 * k, Math.abs(M.az) * .2 + 2 * k, M.ay * .5 * k], [rnd(-25, 25) * k, rnd(-25, 25) * k, rnd(-25, 25) * k]); this.dice.thrown = true; this.dice.shook = (this.dice.shook || 0) + 1; if (t - (this.lastShake || 0) > 300) { this.lastShake = t; this.net.send({ t: 'in', a: 'shake' }); } }
    if ((u.type === 'point' || u.type === 'tilt') && u.flick && !u.locked && t - (this.lastShake || 0) > 350 && (M.mag > 13 || Math.abs(M.ra || 0) > 260)) { this.lastShake = t; this.net.send({ t: 'in', a: 'btn', b: 'A', k: u.k, flick: 1 }); this.vib(25); }
    if (u.type === 'tap' && u.shake && M.mag > 14 && t - (this.lastShake || 0) > 160 && !u.locked) { this.lastShake = t; this.send('shake'); this.flashBtn(); }
  },
  /* ---------- continuous axis ---------- */
  tickAx() { const u = this.ui; if (!u || u.type !== 'pad' || u.out) return; if (u.mode === 'drive' && this.steer() === 'tilt') { this.ax.x = this.tiltVal(); const w = document.getElementById('wheel'); if (w) w.style.transform = `rotate(${this.ax.x * 90}deg)`; }
    else if (this.steer() === 'tilt') { const M = this.mot; if (M.tt && performance.now() - M.tt < 600) { if (!this.padZero) this.padZero = { b: M.tb, g: M.tg }; let x = clamp((M.tg - this.padZero.g) / 25, -1, 1), y = clamp((M.tb - this.padZero.b) / 22, -1, 1); if (store.get('steerflip', false)) y = -y; if (Math.hypot(x, y) < .12) { x = 0; y = 0; } this.ax.x = x; this.ax.y = y; const w = document.getElementById('wheel'); if (w) w.style.transform = `translate(${x * 40}px,${y * 40}px)`; } } this.net.send({ t: 'ax', x: +this.ax.x.toFixed(2), y: +this.ax.y.toFixed(2), f: this.ax.f, b: this.ax.b }); },
  /* ---------- status bar ---------- */
  bar() {
    const m = this.me; const tm = new Date(); const clock = String(tm.getHours()).padStart(2, '0') + ':' + String(tm.getMinutes()).padStart(2, '0'); const col = m ? pRGBs(m.col) : '#fff';
    return `<div class="sbar" style="--pc:${col}"><span class="os">HitOS</span><span class="me"><i></i>${esc(m ? m.name : this.av.name)}</span><span class="st">${m && m.round ? `<span>✦ <b>${m.clout}</b></span><span>🥫<b>${m.dosen ?? 0}</b></span><span>€ <b>${m.kohle}</b></span>` : ''}<span>${clock}</span></span></div>`;
  },
  wallet(cards, usable) { if (!cards || !cards.length) return '<p class="kick center">Wallet leer. Hinterhof-Deals oder Hitmarkt helfen.</p>'; return `<div class="wallet">${cards.map((c, i) => `<button class="wcard ${usable && c.usable !== false && !c.passive ? '' : 'off'}" data-card="${i}"><span class="ic">${c.icon}</span><b>${esc(c.name)}</b><em>${c.secret && c.passive ? 'GEHEIM' : c.passive ? 'PASSIV' : usable ? 'EINSETZEN' : ''}</em><small>${esc(c.desc)}</small></button>`).join('')}</div>`; },
  /* ---------- render ---------- */
  render(prev) {
    const u = this.ui; if (!u) return; const same = prev && prev.type === u.type && prev.k === u.k;
    if (same && ['pad', 'aim', 'roll', 'point', 'tilt', 'ar'].includes(u.type) && this.root.querySelector('.ph-body')) { this.update(u, prev); return; }
    if (same && u.type === 'creator' && this.root.querySelector('.creator')) { this.updCreator(); return; }
    this.teardown(); const col = this.me ? pRGBs(this.me.col) : '#f2efe8'; this.root.style.setProperty('--pc', col);
    let h = '';
    switch (u.type) {
      case 'creator': h = this.creatorHtml(); break;
      case 'msg': h = `<div class="sheet center"><p class="big">${esc(u.text)}</p></div>`; break;
      case 'wait': h = `<div class="kick">${esc(u.sub || 'Hit the Town')}</div><h1>${esc(u.text)}</h1>${(u.feed || []).slice().reverse().map(f => `<div class="notif"><span class="ic">📻</span><div><small>HIT-RADIO · gerade eben</small>${esc(f)}</div></div>`).join('')}${u.emotes ? `<div class="emotes">${['😂', '😱', '🖕', '🔥', '💸', '🐀'].map(e => `<button data-emote="${e}">${e}</button>`).join('')}</div>` : ''}${u.secrets && u.secrets.length ? `<div class="kick">Geheim-Items · jetzt einsetzbar</div><div class="wallet">${u.secrets.map(c => `<button class="wcard ${c.usable ? '' : 'off'}" data-secret="${c.id}"><span class="ic">${c.icon}</span><b>${esc(c.name)}</b><em>${c.usable ? 'EINSETZEN' : 'GERADE NICHT'}</em><small>${esc(c.desc)}</small></button>`).join('')}</div>` : ''}${this.me && this.me.cards.some(c => !c.secret) ? `<div class="kick">Deine Wallet</div>${this.wallet(this.me.cards.filter(c => !c.secret), false)}` : ''}`; break;
      case 'list': h = `<div class="kick">${esc(u.kick || '')}</div><h1>${esc(u.title)}</h1>${u.text ? `<p>${esc(u.text)}</p>` : ''}<div class="list">${u.options.map(o => `<button class="opt ${u.sel === o.i ? 'picked' : ''}" data-li="${o.i}" ${o.off ? 'disabled' : ''} ${o.col != null ? `style="--pc:${pRGBs(o.col)}"` : ''}><span class="ic">${o.icon || '•'}</span><b>${esc(o.label)}</b><em>${esc(o.tag || '')}</em><small>${esc(o.sub || '')}</small></button>`).join('')}</div>${u.confirm ? `<button class="bigbtn" data-act="lgo">${esc(u.confirm)}</button>` : ''}${u.skip ? `<button class="bigbtn dark" data-act="lskip">${esc(u.skip)}</button>` : ''}`; break;
      case 'turn': h = `<div class="kick">Runde ${this.me ? this.me.round : ''} · Platz ${this.me ? this.me.rank : ''}</div><h1>Du bist dran.</h1>${u.anchor ? '<div class="notif"><span class="ic">🔒</span><div><small>ORDNUNGSAMT</small>Parkkralle! Du würfelst nur 1 bis 3.</div></div>' : ''}<div class="kick">Wallet · Karte antippen zum Einsetzen</div>${this.wallet(u.cards, true)}<button class="bigbtn" data-act="roll">Würfeln</button>`; break;
      case 'roll': h = `<div class="kick">${esc(u.label || 'Würfeln')}${u.anchor ? ' · Parkkralle (1–3)' : ''}</div><div class="tray" id="tray"><div class="val" id="dval"></div><div class="hint" id="dhint">Handy schütteln oder Würfel wegschnippen</div></div>`; break;
      case 'path': h = `<div class="kick">Navi · noch ${u.steps} Felder</div><h1>Wohin?</h1><div class="list">${u.options.map(o => `<button class="opt" data-path="${o.i}"><span class="ic">${{ Norden: '↑', Süden: '↓', Osten: '→', Westen: '←' }[o.dir] || '↗'}</span><b>${esc(o.label)}</b><em>${esc(o.dir)}</em><small>${esc(o.hint || 'Kein Rampenlicht in Sicht')}</small></button>`).join('')}</div>`; break;
      case 'target': h = `<div class="kick">Kontakte</div><h1>${esc(u.title)}</h1><div class="list">${u.options.map(o => `<button class="opt" style="--pc:${pRGBs(o.col)}" data-target="${o.id}"><span class="ic">${['🐀', '🐦', '🐈', '🦝', '🐶', '🦊', '🐛', '🐸'][o.av.sp] || '👤'}</span><b>${esc(o.name)}</b><em>✦${o.clout} €${o.kohle}</em><small>${esc(AV.speciesName(o.av))}</small></button>`).join('')}</div>`; break;
      case 'shop': h = `<div class="kick">Hitmarkt Lieferdienst · ${esc(u.deal || '')}</div><h1>Was darf’s sein?</h1><div class="list">${u.items.map(it => `<button class="opt" data-buy="${it.id}" ${!u.canBuy || it.price > (this.me ? this.me.kohle : 0) ? 'disabled' : ''}><span class="ic">${it.icon}</span><b>${esc(it.name)}</b><em>${it.price} €</em><small>${esc(it.desc)}</small></button>`).join('')}</div><button class="bigbtn dark" data-act="leave">Fertig</button>`; break;
      case 'yesno': h = `<div class="sheet"><div class="kick">Angebot</div><h2>${esc(u.title)}</h2><p>${esc(u.text)}</p></div><button class="bigbtn" data-act="yes">${esc(u.yes || 'Ja')}</button><button class="bigbtn dark" data-act="no">${esc(u.no || 'Nein')}</button>`; break;
      case 'number10': h = `<div class="kick">Navi-App</div><h1>${esc(u.title)}</h1><div class="grid10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button data-num="${n}">${n}</button>`).join('')}</div>`; break;
      case 'mgintro': h = `<div class="kick">${u.duel ? 'BEEF' : 'MINISPIEL'}${u.part ? '' : ' · nur zuschauen'}</div><h1>${esc(u.name)}</h1><canvas class="gest" id="gest" width="340" height="340"></canvas><p class="center">${esc(GES.label(u.gest[0] || u.ctrl))}</p><p class="kick">${esc(u.howto)}</p>${u.part ? `<button class="bigbtn ${u.ready ? 'dark' : ''}" data-act="mgready" ${u.ready ? 'disabled' : ''}>${u.ready ? 'Bereit. Warte …' : 'Bereit'}</button>` : ''}`; break;
      case 'result': h = `<div class="kick">Ergebnis</div><div class="place">${u.place || '–'}.</div><p class="center big">${u.place === 1 ? 'Gewonnen. Erzähl es allen.' : u.place === u.n ? 'Letzter. Immerhin konstant.' : 'Solide. Wie ein Döner um 3 Uhr.'}</p>${u.gain ? `<h2 class="center">+${u.gain} Kohle${u.dosen ? ` · +${u.dosen} 🥫` : ''}</h2>` : ''}`; break;
      case 'pad': h = this.padHtml(u); break;
      case 'point': h = this.pointHtml(u); break;
      case 'ar': h = this.arHtml(u); break;
      case 'tilt': h = this.tiltHtml(u); break;
      case 'report': h = `<div class="kick">${esc(u.kick || 'Bericht')}</div><h2>${esc(u.title || '')}</h2><pre class="report" id="rep">${esc(u.text || '')}</pre><button class="bigbtn" id="repcp">📋 Bericht kopieren</button><p class="kick center">Kopieren und Claude in den Chat einfügen.</p>`; break;
      case 'touch': h = `<p class="lbl" id="lbl">${esc(u.label)}</p><div class="tray tpad" id="tpad"><canvas id="tpc"></canvas><div class="hint">${esc(u.hint || 'Finger drauflassen und bewegen')}</div></div>`; break;
      case 'mic': h = `<p class="kick">${esc(u.kick || 'Mikrofon')}</p><h2 id="lbl">${esc(u.label)}</h2><div class="tray micz" id="micz"><canvas id="micc"></canvas></div>${u.tap ? '<button class="tapbtn" id="tapb" style="width:min(50vw,180px)">' + esc(u.tap) + '</button>' : ''}<button class="bigbtn dark" id="micon" ${this.mic ? 'hidden' : ''}>🎙️ Mikro einschalten</button><p class="kick center" id="micst">${esc(u.sub || '')}</p>`; break;
      case 'tap': h = `<p class="lbl" id="lbl">${esc(u.label)}</p><button class="tapbtn ${u.cls ?? (u.red ? 'red' : (u.label === 'JETZT!' || /^GRÜN/.test(u.label || '')) ? 'go' : '')}" id="tapb" ${u.locked ? 'disabled' : ''}>${esc(u.btn || (u.red ? 'STOPP' : 'TAP'))}</button>${u.sub ? `<p class="kick center">${esc(u.sub)}</p>` : ''}${u.shake ? '<p class="kick center">oder Handy schütteln</p>' : ''}`; break;
      case 'aim': h = `<p class="lbl" id="lbl">${esc(u.label)}</p><div class="aimz" id="aimz"><canvas id="aimc"></canvas></div><p class="kick center">Wind ${u.wind ? (u.wind[0] > 0 ? '→' : '←') + ' ' + Math.round(Math.hypot(...u.wind)) : ''}${u.foot ? ' · ' + esc(u.foot) : u.hp != null ? ' · Dein Dach: ' + u.hp + ' HP' : ''}</p>`; break;
      case 'abcd': h = `<p class="kick">${esc(u.label)}</p><h2>${esc(u.q)}</h2><div class="list">${u.answers.map((a, i) => `<button class="ans ${u.picked === i ? 'picked' : ''} ${u.reveal === i ? 'right' : ''} ${u.reveal >= 0 && u.reveal !== i ? 'dim' : ''}" data-ans="${i}" ${u.locked ? 'disabled' : ''}><b>${'ABCD'[i]}</b>${esc(a)}</button>`).join('')}</div>`; break;
      case 'number': h = `<p class="kick">${esc(u.label)}</p><h2>${esc(u.q)}</h2><div class="disp" id="disp">${u.locked ? '✓' : '0'}</div>${u.locked ? '' : `<div class="numpad">${[7, 8, 9, 4, 5, 6, 1, 2, 3, '⌫', 0, 'OK'].map(n => `<button data-np="${n}" class="${n === 'OK' ? 'go' : ''}">${n}</button>`).join('')}</div>`}${u.unit ? `<p class="kick center">Einheit: ${esc(u.unit)}</p>` : ''}`; break;
      case 'text': h = `<p class="kick">Der Hit-Bote · ${esc(u.label)}</p><div class="sheet"><h2>${esc(u.prompt).replace('___', '<u>&nbsp;?&nbsp;</u>')}</h2></div>${u.locked ? '<p class="center">Abgeschickt. Die Redaktion prüft. Nicht.</p>' : `<input class="tinput" id="tin" maxlength="${u.max || 40}" placeholder="Lücke füllen …" autocomplete="off"><button class="bigbtn" data-act="text">Drucken</button>`}`; break;
      case 'vote': h = `<p class="kick">${esc(u.label)}</p><h2>${esc(u.prompt).replace('___', '…')}</h2><div class="list">${u.options.map(o => `<button class="ans ${u.picked === o.id ? 'picked' : ''}" data-vote="${o.id}" ${u.locked ? 'disabled' : ''}>${esc(u.prompt.replace('___', o.text))}</button>`).join('')}</div>`; break;
      case 'deal': h = `<p class="kick">${esc(u.label)}</p><h1>Der Koffer.</h1><p>Teilen oder abzocken? Niemand sieht, was du wählst. Bis gleich.</p><div class="deal"><button data-deal="share" class="${u.picked === 'share' ? 'picked' : ''}" ${u.locked ? 'disabled' : ''}>Teilen</button><button data-deal="steal" class="steal ${u.picked === 'steal' ? 'picked' : ''}" ${u.locked ? 'disabled' : ''}>Abzocken</button></div>`; break;
      default: h = `<div class="sheet center"><p class="big">Dein Handy hat eine ältere Version des Spiels.</p><button class="bigbtn" onclick="location.replace(location.pathname + '?v=' + Date.now() + location.hash)">Neu laden</button></div>`;
    }
    if (u.cdHint) h = `<div class="cdhint">Gleich geht’s los · Finger bereit</div>` + h;
    this.root.innerHTML = this.bar() + `<div class="ph-body">${h}</div>`;
    this.bind(u);
  },
  teardown() { if (typeof CAMT !== 'undefined' && !(this.ui && (this.ui.type === 'point' || this.ui.type === 'ar'))) CAMT.stop(); this.dice = null; this.preview = false; this.gestOn = false; const cv = document.getElementById('gl'); if (cv && cv.parentElement !== document.body) { cv.style.display = 'none'; document.body.appendChild(cv); } this.ax = { x: 0, y: 0, f: 0, b: 0 }; },
  bind(u) {
    const R = this.root; const on = (sel, fn) => R.querySelectorAll(sel).forEach(el => el.addEventListener('click', e => { e.preventDefault(); fn(el); }));
    on('[data-act="roll"]', () => this.send('roll_req'));
    on('[data-card]', el => { if (u.type === 'turn' && !el.classList.contains('off')) this.send('card', { i: +el.dataset.card }); });
    on('[data-path]', el => this.send('path', { i: +el.dataset.path })); on('[data-target]', el => this.send('target', { id: +el.dataset.target }));
    on('[data-buy]', el => this.send('buy', { id: el.dataset.buy })); on('[data-act="leave"]', () => this.send('leave'));
    on('[data-act="yes"]', () => this.send('yes')); on('[data-act="no"]', () => this.send('no')); on('[data-num]', el => this.send('num', { v: +el.dataset.num }));
    on('[data-act="mgready"]', () => this.send('mgready')); on('[data-emote]', el => this.send('emote', { k: el.dataset.emote }));
    on('[data-ans]', el => this.send('ans', { i: +el.dataset.ans })); on('[data-vote]', el => this.send('vote', { id: +el.dataset.vote })); on('[data-deal]', el => this.send('deal', { v: el.dataset.deal }));
    on('[data-secret]', el => { if (!el.classList.contains('off')) this.net.send({ t: 'in', a: 'secret', id: el.dataset.secret }); });
    if (u.type === 'touch') this.bindTouch(u);
    if (u.type === 'mic') this.bindMic(u);
    if (u.type === 'list') { let sel = u.sel ?? (u.confirm ? 0 : -1); on('[data-li]', el => { const i = +el.dataset.li; if (u.confirm) { sel = i; R.querySelectorAll('[data-li]').forEach(b => b.classList.toggle('picked', +b.dataset.li === i)); this.net.send({ t: 'in', a: 'preview', i, k: u.k }); } else this.send('pick', { i }); }); on('[data-act="lgo"]', () => this.send('pick', { i: sel })); on('[data-act="lskip"]', () => this.send('pick', { i: -1 })); }
    on('[data-act="text"]', () => { const v = (document.getElementById('tin') || {}).value || ''; if (v.trim()) this.send('text', { v }); });
    if (u.type === 'number' && !u.locked) { let v = ''; on('[data-np]', el => { const n = el.dataset.np; if (n === '⌫') v = v.slice(0, -1); else if (n === 'OK') { if (v) this.send('num', { v: +v }); return; } else if (v.length < 9) v += n; document.getElementById('disp').textContent = v ? (+v).toLocaleString('de-DE') : '0'; }); }
    if (u.type === 'creator') this.bindCreator();
    if (u.type === 'roll') this.startDice(u);
    if (u.type === 'pad') this.bindPad(u);
    if (u.type === 'tap') { const b = document.getElementById('tapb'); b.addEventListener('pointerdown', e => { e.preventDefault(); if (this.ui.locked) return; this.send('tap'); this.flashBtn(); }); }
    if (u.type === 'aim') this.bindAim(u);
    if (u.type === 'point') this.bindPoint(u);
    if (u.type === 'ar') this.bindAR(u);
    if (u.type === 'tilt') this.bindTilt(u);
    if (u.type === 'report') { const b = document.getElementById('repcp'); b.onclick = async () => { const tx = u.text || ''; try { await navigator.clipboard.writeText(tx); b.textContent = '✓ Kopiert'; } catch (e) { const r = document.createRange(); r.selectNodeContents(document.getElementById('rep')); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); b.textContent = 'Markiert – jetzt kopieren'; } }; }
    if (u.type === 'mgintro') { this.gestOn = true; this.gestT = 0; }
  },
  flashBtn() { const b = document.getElementById('tapb'); if (!b) return; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 90); },
  update(u, prev) {
    const l = document.getElementById('lbl'); if (l) l.textContent = u.label || '';
    if (u.type === 'pad') { const it = document.getElementById('itemb'); if (it) { it.disabled = !u.item; it.textContent = u.item ? ({ espresso: '☕ Espresso', pfand: '🍾 Pfandflasche', taube: '🐦 Taube' }[u.item] || u.item) : '★ leer'; } }
    if (u.type === 'aim') this.aimLocked = u.locked;
    if (u.type === 'point') { const b = document.getElementById('ptA'); if (b) { b.disabled = !!u.locked; b.textContent = u.btn || 'A'; } const c = document.getElementById('ptcal'); if (c) c.textContent = u.calMsg || ''; }
    if (u.type === 'tilt') { const b = document.getElementById('tlA'); if (b) b.disabled = !!u.locked; }
    if (u.type === 'ar' || u.type === 'point') { this.arItems = u.items || []; const sb = document.getElementById('arsub'); if (sb && u.sub) sb.textContent = u.sub; }
  },
  /* ---------- pointer: aim the phone at the tablet screen like a remote ---------- */
  // pointer mapping: tablet offset from centre = M · (yaw, pitch) offset. Default depends on the seat; 3-point calibration solves M exactly.
  ptCal() { const C = Object.assign({ a0: 0, b0: 0, set: false }, store.get('ptcal', {})); if (!C.M || C.seat !== store.get('seat', 0)) { const s = store.get('seat', 0), kx = -1 / 40, ky = -1 / 24; const R = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]][s]; C.M = [R[0] * kx, R[1] * ky, R[2] * kx, R[3] * ky]; if (C.seat !== s) { C.seat = s; C.cal = false; } } return C; },
  ptMode() { return store.get('ptmode', 'gyro'); },
  wrap(d) { return ((d + 540) % 360) - 180; },
  pointHtml(u) {
    const m = this.ptMode(), cam = m === 'cam', touch = m === 'touch';
    return `<p class="lbl" id="lbl">${esc(u.label || '')}</p><div class="tray ptz ${cam ? 'camz' : ''}" id="ptz">${cam ? '<video id="ptv" playsinline muted autoplay></video>' : ''}<canvas id="ptc"></canvas><div class="hint" id="pthint">${cam ? 'Kamera auf das Tablet richten, alle 4 farbigen Ecken ins Bild' : touch ? 'Finger = Zeiger auf dem Tablet' : 'Handy wie eine Fernbedienung auf das Tablet richten'}</div></div>
      <p class="kick center" id="ptcal">${esc(u.calMsg || '')}</p>
      <div class="ptrow"><button class="tapbtn" id="ptA" ${u.locked ? 'disabled' : ''}>${esc(u.btn || 'A')}</button></div>
      <div class="steersw"><button data-ptm="cam" class="${cam ? 'on' : ''}">📷 KAMERA</button><button data-ptm="gyro" class="${m === 'gyro' ? 'on' : ''}">ZEIGEN</button><button data-ptm="touch" class="${touch ? 'on' : ''}">TOUCH</button>${m === 'gyro' ? '<button data-ptm="center">⌖ MITTE</button>' : ''}</div>
      <p class="kick center">${cam ? 'Am genauesten: Die Kamera sieht die Ecken-Marker und weiß, wohin du zielst. Das Fadenkreuz ist die Bildmitte.' : touch ? 'Ohne Sensor: das Feld ist der Bildschirm.' : 'Auf die Bildschirmmitte zeigen und ⌖ MITTE tippen, falls der Zeiger daneben liegt.'}</p>`;
  },
  bindPoint(u) {
    const z = document.getElementById('ptz'), cv = document.getElementById('ptc'); const r = z.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); c.scale(2, 2);
    const M = this.mot; const mode = this.ptMode(), touch = mode === 'touch', cam = mode === 'cam'; if (mode === 'gyro') this.askMotion(true);
    const P = this.pt = { x: .5, y: .5, sx: .5, sy: .5, on: false, hold: false, touchPos: null, lastSend: 0, lastRaw: null, cam };
    if (cam) CAMT.start(document.getElementById('ptv')).then(ok => { if (!ok) { const h = document.getElementById('pthint'); if (h) h.textContent = 'Kamera nicht erlaubt → ZEIGEN oder TOUCH'; } });
    this.root.querySelectorAll('[data-ptm]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); const v = b.dataset.ptm; if (v === 'center') { this.ptCenter(); this.vib([20, 30, 20]); return; } store.set('ptmode', v); CAMT.stop(); if (v === 'gyro') this.askMotion(true); this.vib(10); this.render(null); }));
    const A = document.getElementById('ptA');
    const dn = e => { e.preventDefault(); if (this.ui.locked) return; P.hold = true; A.classList.add('on'); if (this.ui.cal && mode === 'gyro') this.ptCalStep(this.ui.cal); this.net.send({ t: 'in', a: 'btn', b: 'A', k: this.ui.k, x: P.sx, y: P.sy }); this.vib(12); if (cam) P.flash = performance.now(); };
    const up = () => { if (!P.hold) return; P.hold = false; A.classList.remove('on'); this.net.send({ t: 'in', a: 'btnup', b: 'A', k: this.ui.k }); };
    A.addEventListener('pointerdown', dn); A.addEventListener('pointerup', up); A.addEventListener('pointercancel', up); A.addEventListener('pointerleave', up);
    if (cam) z.addEventListener('pointerdown', dn);
    if (touch) {
      const set = e => { const b = z.getBoundingClientRect(); P.touchPos = { x: clamp((e.clientX - b.left) / b.width, 0, 1), y: clamp((e.clientY - b.top) / b.height, 0, 1) }; };
      z.addEventListener('pointerdown', e => { z.setPointerCapture(e.pointerId); set(e); }); z.addEventListener('pointermove', e => { if (P.touchPos) set(e); });
      const u2 = () => { P.touchPos = null; }; z.addEventListener('pointerup', u2); z.addEventListener('pointercancel', u2);
    }
    const loop = () => {
      if (!document.body.contains(cv) || this.pt !== P) { if (cam && !(this.pt && this.pt.cam && this.pt !== P)) CAMT.stop(); return; } const now = performance.now(); let raw = null;
      if (touch) { if (P.touchPos) { raw = P.touchPos; P.on = true; } else P.on = false; }
      else if (cam) { const T = CAMT.track(); if (T && T.aim) { raw = T.aim; P.on = true; } else P.on = false; }
      else if (M.oOk && now - (M.ot || 0) < 500) { const C = this.ptCal(); if (!C.set) { this.ptCenter(); } const K = this.ptCal(); const du = this.wrap(M.oa - K.a0), db = M.ob - K.b0; raw = { x: .5 + K.M[0] * du + K.M[1] * db, y: .5 + K.M[2] * du + K.M[3] * db }; P.on = true; }
      else P.on = false;
      if (raw) { if (touch) { P.sx = lerp(P.sx, raw.x, .6); P.sy = lerp(P.sy, raw.y, .6); } else { const dt = Math.max(.004, (now - (P.ft || now - 16)) / 1000); P.ft = now; P.sx = this.euro(P.fx || (P.fx = {}), raw.x, dt, cam ? 1.5 : .9); P.sy = this.euro(P.fy || (P.fy = {}), raw.y, dt, cam ? 1.5 : .9); } P.lastRaw = raw; }
      if (now - P.lastSend > 33) { P.lastSend = now; this.net.send({ t: 'pt', x: +P.sx.toFixed(4), y: +P.sy.toFixed(4), on: P.on, m: mode, hold: P.hold, src: cam ? 'cam' : touch ? 'touch' : (M.src || '?') }); }
      const w = r.width, h = r.height; c.clearRect(0, 0, w, h);
      if (cam) { CAMT.drawOverlay(c, w, h, this.ui && this.ui.items, this.me); if (P.flash && now - P.flash < 120) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, 0, w, h); } }
      else {
        const sw = Math.min(w - 20, (h - 20) * 16 / 9), sh = sw * 9 / 16, ox = (w - sw) / 2, oy = (h - sh) / 2;
        c.strokeStyle = 'rgba(28,27,26,.5)'; c.lineWidth = 2; c.strokeRect(ox, oy, sw, sh); c.setLineDash([3, 5]); c.beginPath(); c.moveTo(ox + sw / 2, oy); c.lineTo(ox + sw / 2, oy + sh); c.moveTo(ox, oy + sh / 2); c.lineTo(ox + sw, oy + sh / 2); c.stroke(); c.setLineDash([]);
        const col = this.me ? pRGBs(this.me.col, 50) : '#1c1b1a'; const px = ox + clamp(P.sx, -.05, 1.05) * sw, py = oy + clamp(P.sy, -.05, 1.05) * sh;
        c.fillStyle = P.on ? col : 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(px, py, P.hold ? 14 : 10, 0, TAU); c.fill(); c.strokeStyle = '#1c1b1a'; c.lineWidth = 2; c.stroke();
        if (!P.on) G.t(c, touch ? 'Finger aufs Feld' : (M.oOk ? 'Sensor schläft …' : 'Kein Bewegungssensor? → KAMERA oder TOUCH'), w / 2, h - 14, 13, '#6b6862', 'center');
      }
      requestAnimationFrame(loop);
    };
    loop();
  },
  /* ---------- AR: look at the tablet through the camera, see things only your phone shows ---------- */
  arHtml(u) { const touch = store.get('armode', 'cam') === 'touch'; return `<p class="lbl" id="lbl">${esc(u.label || '')}</p><div class="tray ${touch ? '' : 'camz'} arz" id="arz">${touch ? '' : '<video id="arv" playsinline muted autoplay></video>'}<canvas id="arc"></canvas><div class="hint" id="arhint">${touch ? 'Finger auf die Karte: zielen · loslassen: einsammeln' : 'Kamera auf das Tablet richten'}</div>${touch ? '' : '<button class="bigbtn" id="arstart" hidden style="position:absolute;left:10%;right:10%;top:40%;z-index:3">📷 Kamera starten</button>'}</div><div class="steersw"><button data-arm="cam" class="${touch ? '' : 'on'}">📷 KAMERA</button><button data-arm="touch" class="${touch ? 'on' : ''}">✋ OHNE KAMERA</button></div><p class="kick center" id="arsub">${esc(touch ? 'Ohne Kamera siehst du die Geister auf einer Karte vom Tablet.' : (u.sub || 'Fadenkreuz drauf und irgendwo aufs Bild tippen'))}</p>`; },
  bindAR(u) {
    const z = document.getElementById('arz'), cv = document.getElementById('arc'); const r = z.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); c.scale(2, 2);
    const touch = store.get('armode', 'cam') === 'touch'; const P = this.pt = { sx: .5, sy: .5, on: false, lastSend: 0, ar: true, cam: !touch }; this.arItems = u.items || [];
    this.root.querySelectorAll('[data-arm]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); store.set('armode', b.dataset.arm); CAMT.stop(); this.render(null); }));
    const box = () => { const w = r.width, h = r.height; const sw = Math.min(w - 16, (h - 16) * 16 / 9), sh = sw * 9 / 16; return { ox: (w - sw) / 2, oy: (h - sh) / 2, sw, sh }; };
    if (!touch) {
      const sb = document.getElementById('arstart'); const go = () => CAMT.start(document.getElementById('arv')).then(ok => { const h = document.getElementById('arhint'); if (ok) { sb.hidden = true; if (h) h.textContent = 'Kamera auf das Tablet richten'; } else { sb.hidden = false; if (h) h.textContent = 'Kamera blockiert? Erlauben oder ✋ OHNE KAMERA'; } });
      go(); setTimeout(() => { const v = document.getElementById('arv'); if (v && (!v.videoWidth || v.paused)) sb.hidden = false; }, 2500); sb.addEventListener('click', e => { e.stopPropagation(); go(); });
      z.addEventListener('pointerdown', e => { if (e.target.id === 'arstart') return; e.preventDefault(); if (this.ui.locked) return; this.net.send({ t: 'in', a: 'btn', b: 'A', k: this.ui.k, x: P.sx, y: P.sy, on: P.on }); P.flash = performance.now(); this.vib(15); });
    } else {
      const set = e => { const b = z.getBoundingClientRect(), B = box(); P.sx = clamp((e.clientX - b.left - B.ox) / B.sw, 0, 1); P.sy = clamp((e.clientY - b.top - B.oy) / B.sh, 0, 1); P.on = true; P.lastSend = 0; };
      z.addEventListener('pointerdown', e => { e.preventDefault(); z.setPointerCapture(e.pointerId); set(e); });
      z.addEventListener('pointermove', e => { if (P.on) set(e); });
      z.addEventListener('pointerup', e => { if (!P.on) return; this.net.send({ t: 'pt', x: +P.sx.toFixed(4), y: +P.sy.toFixed(4), on: true, m: 'touch', src: 'touch' }); this.net.send({ t: 'in', a: 'btn', b: 'A', k: this.ui.k }); P.flash = performance.now(); this.vib(15); setTimeout(() => { P.on = false; }, 60); });
    }
    const loop = () => {
      if (!document.body.contains(cv) || this.pt !== P) { if (!(this.pt && this.pt.cam && this.pt !== P)) CAMT.stop(); return; } const now = performance.now();
      if (!touch) { const T = CAMT.track(); if (T && T.aim) { const dt = Math.max(.004, (now - (P.ft || now - 16)) / 1000); P.ft = now; P.sx = this.euro(P.fx || (P.fx = {}), T.aim.x, dt, 1.5); P.sy = this.euro(P.fy || (P.fy = {}), T.aim.y, dt, 1.5); P.on = true; } else P.on = false; }
      if (now - P.lastSend > 33) { P.lastSend = now; this.net.send({ t: 'pt', x: +P.sx.toFixed(4), y: +P.sy.toFixed(4), on: P.on, m: touch ? 'touch' : 'cam', src: touch ? 'touch' : 'cam' }); }
      c.clearRect(0, 0, r.width, r.height);
      if (!touch) CAMT.drawOverlay(c, r.width, r.height, this.arItems, this.me, true);
      else { const B = box(); c.fillStyle = '#e9e5dc'; c.fillRect(B.ox, B.oy, B.sw, B.sh); c.strokeStyle = '#1c1b1a'; c.lineWidth = 2; c.strokeRect(B.ox, B.oy, B.sw, B.sh); c.font = `${B.sw * .05}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const it of this.arItems || []) c.fillText(it.e || '✨', B.ox + it.x * B.sw, B.oy + it.y * B.sh); if (P.on) { c.strokeStyle = this.me ? pRGBs(this.me.col, 45) : '#1c1b1a'; c.lineWidth = 3; c.beginPath(); c.arc(B.ox + P.sx * B.sw, B.oy + P.sy * B.sh, 18, 0, TAU); c.stroke(); } }
      if (P.flash && now - P.flash < 110) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 0, r.width, r.height); }
      requestAnimationFrame(loop);
    };
    loop();
  },
  // One-Euro filter: strong smoothing when the pointer rests, little lag when it moves fast
  euro(F, x, dt, minC = .9, beta = 6, dC = 1.2) {
    const al = c => { const r = 2 * Math.PI * c * dt; return r / (r + 1); };
    if (F.x == null) { F.x = x; F.dx = 0; return x; }
    const dx = (x - F.x) / dt; F.dx = F.dx + al(dC) * (dx - F.dx); const c = minC + beta * Math.abs(F.dx); F.x = F.x + al(c) * (x - F.x); return F.x;
  },
  ptCenter() { const M = this.mot; if (!M.oOk) return; const C = this.ptCal(); C.a0 = M.oa; C.b0 = M.ob; C.set = true; store.set('ptcal', C); if (this.pt) { this.pt.sx = .5; this.pt.sy = .5; } },
  // calibration (lab): centre, then 4 corner targets; least-squares fit of the 2x2 map (works from any seat, any tilt)
  ptCalStep(step) {
    const M = this.mot; if (!M.oOk || this.ptMode() === 'touch') return; this.ptRaw = this.ptRaw || {}; this.ptRaw[step] = { a: M.oa, b: M.ob };
    const R = this.ptRaw, T = this.ui.calPts || {}; if (step === 'c') { this.ptRaw = { c: R.c }; this.ptCenter(); return; }
    if (!this.ui.calLast || !R.c) return;
    let a00 = 0, a01 = 0, a11 = 0, b00 = 0, b01 = 0, b10 = 0, b11 = 0, n = 0;
    for (const k of Object.keys(T)) { if (k === 'c' || !R[k]) continue; const u = [this.wrap(R[k].a - R.c.a), R[k].b - R.c.b], t = [T[k][0] - .5, T[k][1] - .5]; a00 += u[0] * u[0]; a01 += u[0] * u[1]; a11 += u[1] * u[1]; b00 += t[0] * u[0]; b01 += t[0] * u[1]; b10 += t[1] * u[0]; b11 += t[1] * u[1]; n++; }
    const det = a00 * a11 - a01 * a01; if (n < 2 || Math.abs(det) < 20) { this.net.send({ t: 'in', a: 'caldone', k: this.ui.k, fail: 1 }); return; }
    const i00 = a11 / det, i01 = -a01 / det, i11 = a00 / det; const C = this.ptCal();
    C.M = [b00 * i00 + b01 * i01, b00 * i01 + b01 * i11, b10 * i00 + b11 * i01, b10 * i01 + b11 * i11]; C.a0 = R.c.a; C.b0 = R.c.b; C.set = true; C.cal = true; C.seat = store.get('seat', 0); store.set('ptcal', C);
    let err = 0; for (const k of Object.keys(T)) { if (k === 'c' || !R[k]) continue; const u = [this.wrap(R[k].a - R.c.a), R[k].b - R.c.b]; err += Math.hypot(C.M[0] * u[0] + C.M[1] * u[1] - (T[k][0] - .5), C.M[2] * u[0] + C.M[3] * u[1] - (T[k][1] - .5)); }
    const span = (a, b) => Math.hypot(a, b); this.net.send({ t: 'in', a: 'caldone', k: this.ui.k, fov: [+(1 / Math.max(1e-3, span(C.M[0], C.M[2]))).toFixed(1), +(1 / Math.max(1e-3, span(C.M[1], C.M[3]))).toFixed(1)], err: +(err / n).toFixed(3) });
  },
  /* ---------- tilt: phone as a flight stick (pitch + roll), neutral pose = how you hold it at the start ---------- */
  tiltHtml(u) { return `<p class="lbl" id="lbl">${esc(u.label || '')}</p><div class="tray ptz" id="tlz"><canvas id="tlc"></canvas><div class="hint">${esc(u.hint || 'Handy flach halten und kippen')}</div></div><div class="ptrow">${u.btnA ? `<button class="tapbtn" id="tlA" ${u.locked ? 'disabled' : ''}>${esc(u.btnA)}</button>` : ''}</div><div class="steersw"><button data-tl="zero">⌖ NEUTRAL</button><button data-tl="flip" class="${store.get('tiltflip', false) ? 'on' : ''}">⇅ VOR/ZURÜCK TAUSCHEN</button><button data-tl="seat">${['▼', '▶', '▲', '◀'][store.get('seat', 0)]} PLATZ</button></div><p class="kick center">Kein Sensor? Finger auf das Feld legen und ziehen.</p>`; },
  bindTilt(u) {
    const z = document.getElementById('tlz'), cv = document.getElementById('tlc'); const r = z.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); c.scale(2, 2);
    const M = this.mot; this.askMotion(true); const T = this.tl = { zero: null, touch: null, x: 0, y: 0, last: 0 };
    this.root.querySelectorAll('[data-tl]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); if (b.dataset.tl === 'seat') { const ns = (store.get('seat', 0) + 1) % 4; store.set('seat', ns); this.net.send({ t: 'in', a: 'seat', seat: ns }); b.textContent = ['▼', '▶', '▲', '◀'][ns] + ' PLATZ'; this.vib(10); return; } if (b.dataset.tl === 'zero') { T.zero = null; this.vib([20, 30, 20]); } else { store.set('tiltflip', !store.get('tiltflip', false)); b.classList.toggle('on'); this.vib(10); } }));
    const A = document.getElementById('tlA'); if (A) { A.addEventListener('pointerdown', e => { e.preventDefault(); if (this.ui.locked) return; T.f = 1; A.classList.add('on'); this.net.send({ t: 'in', a: 'btn', b: 'A', k: this.ui.k }); this.vib(10); }); const up = () => { T.f = 0; A.classList.remove('on'); }; A.addEventListener('pointerup', up); A.addEventListener('pointercancel', up); }
    const set = e => { const b = z.getBoundingClientRect(); T.touch = { x: clamp(((e.clientX - b.left) / b.width - .5) * 2.4, -1, 1), y: clamp(((e.clientY - b.top) / b.height - .5) * 2.4, -1, 1) }; };
    z.addEventListener('pointerdown', e => { z.setPointerCapture(e.pointerId); set(e); }); z.addEventListener('pointermove', e => { if (T.touch) set(e); }); const u2 = () => { T.touch = null; }; z.addEventListener('pointerup', u2); z.addEventListener('pointercancel', u2);
    const loop = () => {
      if (!document.body.contains(cv) || this.tl !== T) return; const now = performance.now(); let x = 0, y = 0;
      if (T.touch) { x = T.touch.x; y = T.touch.y; }
      else if (M.tt && now - M.tt < 500) { if (!T.zero) T.zero = { b: M.tb, g: M.tg }; const db = M.tb - T.zero.b, dg = M.tg - T.zero.g; x = clamp(dg / 28, -1, 1); y = clamp(db / 24, -1, 1) * (store.get('tiltflip', false) ? -1 : 1); if (Math.abs(x) < .05) x = 0; if (Math.abs(y) < .05) y = 0; }
      T.x = lerp(T.x, x, .5); T.y = lerp(T.y, y, .5);
      if (now - T.last > 40) { T.last = now; this.net.send({ t: 'ax', x: +T.x.toFixed(3), y: +T.y.toFixed(3), f: T.f ? 1 : 0, b: 0 }); }
      const w = r.width, h = r.height, R = Math.min(w, h) * .42; c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(28,27,26,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h / 2, R, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(w / 2 - R, h / 2); c.lineTo(w / 2 + R, h / 2); c.moveTo(w / 2, h / 2 - R); c.lineTo(w / 2, h / 2 + R); c.stroke();
      G.t(c, '▲ von dir weg', w / 2, h / 2 - R - 8, 12, '#6b6862', 'center'); G.t(c, '▼ zu dir', w / 2, h / 2 + R + 16, 12, '#6b6862', 'center');
      c.fillStyle = this.me ? pRGBs(this.me.col, 50) : '#1c1b1a'; c.beginPath(); c.arc(w / 2 + T.x * R, h / 2 + T.y * R, 18, 0, TAU); c.fill(); c.strokeStyle = '#1c1b1a'; c.stroke();
      requestAnimationFrame(loop);
    };
    loop();
  },
  /* ---------- creator ---------- */
  creatorHtml() {
    const rows = Object.keys(AV.OPTS).map(k => `<div class="optrow"><span>${{ sp: 'Tier', fur: 'Fell', top: 'Oberteil', shade: 'Farbe', hat: 'Kopf', acc: 'Extra' }[k]}</span><button data-o="${k}" data-d="-1">‹</button><em id="o_${k}">${esc(AV.OPTS[k][this.av[k]])}</em><button data-o="${k}" data-d="1">›</button></div>`).join('');
    return `<div class="creator"><div class="kick">Profil anlegen · ${this.ui.ready ? 'bereit' : 'nicht bereit'}</div><div id="avbox" style="position:relative"><canvas class="avprev" id="av2d"></canvas></div><input class="tinput" id="avname" maxlength="14" value="${esc(this.av.name)}"><div class="presets">${AV.PRESETS.map((p, i) => `<button data-pre="${i}">${esc(p.name)}</button>`).join('')}<button data-pre="r">🎲 Zufall</button></div><div class="opts">${rows}</div><div class="kick">Wo sitzt du am Tablet? (Tablet liegt flach)</div><div class="seats">${['▼ unten', '▶ rechts', '▲ oben', '◀ links'].map((l, i) => `<button data-seat="${i}" class="${store.get('seat', 0) === i ? 'on' : ''}">${l}</button>`).join('')}</div><button class="bigbtn ${this.ui.ready ? 'dark' : ''}" id="avready">${this.ui.ready ? 'Bereit ✓ (ändern)' : 'Bereit'}</button></div>`;
  },
  bindCreator() {
    const R = this.root; const upd = (ready) => { store.set('myav', this.av); this.net.send({ t: 'in', a: 'av', av: this.av, ready: ready ?? (this.ui && this.ui.ready) }); this.updCreator(); };
    R.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = b.dataset.o, n = AV.OPTS[k].length; this.av[k] = (this.av[k] + +b.dataset.d + n) % n; this.vib(6); upd(false); });
    R.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const p = b.dataset.pre === 'r' ? AV.random() : AV.PRESETS[+b.dataset.pre]; const nm = this.av.name; this.av = AV.sanitize(p); if (b.dataset.pre === 'r' || nm === 'Gast') this.av.name = this.av.name; else this.av.name = p.name; document.getElementById('avname').value = this.av.name; upd(false); });
    document.getElementById('avname').oninput = e => { this.av.name = e.target.value.replace(/[<>]/g, '').slice(0, 14) || 'Gast'; clearTimeout(this._nt); this._nt = setTimeout(() => upd(false), 300); };
    document.getElementById('avready').onclick = () => upd(!(this.ui && this.ui.ready));
    R.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => { const v = +b.dataset.seat; store.set('seat', v); R.querySelectorAll('[data-seat]').forEach(x => x.classList.toggle('on', x === b)); this.net.send({ t: 'in', a: 'seat', seat: v }); this.vib(8); });
    this.preview = true; this.glReady.then(ok => { if (!ok || !this.preview) return; const box = document.getElementById('avbox'); const cv = document.getElementById('gl'); box.appendChild(cv); cv.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%'; document.getElementById('av2d').style.visibility = 'hidden'; const r = box.getBoundingClientRect(); R3.resize(r.width, r.height); });
    upd();
  },
  updCreator() { for (const k of Object.keys(AV.OPTS)) { const e = document.getElementById('o_' + k); if (e) e.textContent = AV.OPTS[k][this.av[k]]; } const r = document.getElementById('avready'); if (r && this.ui) { r.textContent = this.ui.ready ? 'Bereit ✓ (ändern)' : 'Bereit'; r.classList.toggle('dark', !!this.ui.ready); } },
  /* ---------- dice ---------- */
  startDice(u) {
    this.dice = { b: null, thrown: false, sent: false, t: 0, n: u.n };
    this.glReady.then(ok => {
      if (!this.dice) return; const tray = document.getElementById('tray');
      if (!ok) { tray.innerHTML = '<button class="bigbtn" id="dfall" style="margin:auto;position:absolute;inset:30% 10%">Würfeln</button>'; document.getElementById('dfall').onclick = () => { this.send('roll', { v: irnd(1, 10) }); }; return; }
      const cv = document.getElementById('gl'); tray.appendChild(cv); cv.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%'; const r = tray.getBoundingClientRect(); R3.resize(r.width, r.height);
      this.dice.b = DICE.body(3, 8, 4.5, .9); this.dice.b.p = [0, 1.2, 0];
      let st = null; tray.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, t: performance.now() }; tray.setPointerCapture(e.pointerId); });
      tray.addEventListener('pointerup', e => { if (!st || !this.dice || this.dice.sent) return; const dt = Math.max(30, performance.now() - st.t); const vx = (e.clientX - st.x) / dt, vy = (e.clientY - st.y) / dt; const sp = Math.hypot(vx, vy); const k = clamp(sp, .4, 4); DICE.kick(this.dice.b, [vx * 6, 6 + k * 3, vy * 6], [rnd(-20, 20) * k, rnd(-20, 20) * k, rnd(-20, 20) * k]); this.dice.thrown = true; this.net.send({ t: 'in', a: 'shake' }); this.vib(15); st = null; });
    });
  },
  stepDice(dt) {
    const D = this.dice; if (!D || !D.b) return; const b = D.b; let left = dt; while (left > 0) { const h = Math.min(1 / 120, left); const hit = DICE.step(b, h); if (hit > 3 && D.thrown) { this.vib(Math.min(30, hit * 2)); if (performance.now() - (this._clk || 0) > 60) { this._clk = performance.now(); Audio.sfx.dice(); } } left -= h; }
    if (D.thrown && b.settled && !D.sent) { const f = DICE.topFace(b.q); if (f.d < .8) { DICE.kick(b, [0, 4, 0], [rnd(-6, 6), 0, rnd(-6, 6)]); return; } D.sent = true; D.v = f.v; const shown = this.ui && this.ui.anchor ? Math.ceil(f.v / 10 * 3) : f.v; const dv = document.getElementById('dval'); if (dv) dv.textContent = shown; const hh = document.getElementById('dhint'); if (hh) hh.textContent = 'Läuft …'; this.vib([40, 40, 80]); setTimeout(() => this.send('roll', { v: f.v }), 500); }
    // render
    const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.28, size: 5.2, dist: 60, keep: true });
    R3.draw(this.tray, null, {}); R3.draw(DICE.mesh, Q.mat(b.q, b.p, b.s), { tint: [1, 1, 1, 1] });
    R3.frame({ cam, lights: [{ x: 0, y: 6, z: 2, r: 14, c: AV.rgb(this.me ? this.me.col : 0), i: .7 }], sky: [.7, .7, .7], gnd: [.4, .39, .38], sunCol: [.6, .58, .54], sunDir: [-.4, -1, -.5], bg: [.9, .88, .84], exposure: 1, shadowCenter: [0, 0, 0], shadowR: 8, bloom: .2, ink: .6, inkCol: [.3, .28, .27], edgeUnits: 1 });
  },
  /* ---------- pads ---------- */
  padHtml(u) {
    const drive = u.mode === 'drive'; const tilt = this.steer() === 'tilt';
    let right = '';
    if (drive) right = `${u.itemBtn ? `<button class="pbtn item" id="itemb" ${u.item ? '' : 'disabled'}>★ leer</button>` : ''}<div class="pedals"><button class="pbtn pedal brk" data-hold="b">${esc(u.btnB || 'ZURÜCK')}</button><button class="pbtn pedal gas" data-hold="f">${esc(u.btnA || 'GAS')}</button></div>`;
    else if (u.mode === 'shoot') right = `<button class="pbtn pedal gas" data-hold="f" style="width:min(36vw,150px);height:min(36vw,150px)">${esc(u.btnA || 'FEUER')}<small>GEDRÜCKT HALTEN</small></button>`;
    else if (u.mode === 'brawl') right = `<div class="face"><button class="pbtn fA" data-press="A">A<small>${esc(u.btnA || 'SCHLAG')}</small></button><button class="pbtn alt fB" data-press="B">B<small>${esc(u.btnB || 'SPRUNG')}</small></button></div>`;
    else right = `<div class="face"><button class="pbtn fA big" data-press="X">${esc(u.btnA || '!')}</button></div>`;
    const left = tilt ? `<div class="zl">HANDY NEIGEN</div><div class="wheel" id="wheel"><i></i></div>` : `<div class="zl">${drive ? 'LENKEN' : 'LAUFEN'}</div><div class="base"></div><div class="knob" id="knob"></div>`;
    const sw = `<div class="steersw"><button data-steer="stick" class="${tilt ? '' : 'on'}">STICK</button><button data-steer="tilt" class="${tilt ? 'on' : ''}">NEIGEN</button>${tilt ? '<button data-steer="flip">⇄</button>' : ''}${drive ? '' : `<button data-steer="seat" title="Sitzplatz">${['▼', '▶', '▲', '◀'][store.get('seat', 0)]} PLATZ</button>`}</div>`;
    return `<p class="lbl" id="lbl">${esc(u.label || '')}</p><div class="pad"><div class="zone" id="stick">${left}${sw}</div><div class="btns">${right}</div></div><p class="kick center">${tilt ? 'Handy wie ein Lenkrad drehen. Falsche Richtung? ⇄ antippen.' : 'Am besten quer halten wie ein Gamepad'}</p>`;
  },
  steer() { return store.get('steer', 'stick'); },
  // steering by tilt: gravity projected onto the screen's x axis, works in portrait and landscape
  tiltVal() {
    const M = this.mot; if (!M.gOk) return 0; const ang = (screen.orientation && screen.orientation.angle) ?? (window.orientation || 0);
    let up; if (ang === 90) up = -M.gy; else if (ang === 270 || ang === -90) up = M.gy; else up = M.gx;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let v = (ios ? up : -up) / 9.8; if (store.get('steerflip', false)) v = -v; v = clamp(v / .55, -1, 1); return Math.abs(v) < .06 ? 0 : v;
  },
  // try to get a real landscape gamepad (Android: fullscreen + orientation lock; iOS ignores it, layout still works side by side)
  padLandscape() { if (this._lsTried) return; this._lsTried = true; try { const d = document.documentElement; const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : null; if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (e) { } },
  bindPad(u) {
    this.root.querySelector('.pad').addEventListener('pointerdown', () => this.padLandscape(), { once: true });
    const z = document.getElementById('stick'), kn = document.getElementById('knob'); let id = null, cx = 0, cy = 0;
    this.root.querySelectorAll('[data-steer]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const v = b.dataset.steer; if (v === 'flip') store.set('steerflip', !store.get('steerflip', false)); else if (v === 'seat') { const ns = (store.get('seat', 0) + 1) % 4; store.set('seat', ns); this.net.send({ t: 'in', a: 'seat', seat: ns }); } else { store.set('steer', v); this.padZero = null; if (v === 'tilt') this.askMotion(true); } this.vib(10); this.ax.x = 0; this.render(null); }));
    this.root.querySelectorAll('[data-steer]').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));
    if (kn) {
      const set = (x, y) => { const R = 60; let dx = x - cx, dy = y - cy; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } kn.style.left = `calc(50% + ${dx}px)`; kn.style.top = `calc(50% + ${dy}px)`; this.ax.x = dx / R; this.ax.y = u.mode === 'drive' ? 0 : dy / R; };
      z.addEventListener('pointerdown', e => { id = e.pointerId; z.setPointerCapture(id); const r = z.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX, e.clientY); });
      z.addEventListener('pointermove', e => { if (e.pointerId === id) set(e.clientX, e.clientY); });
      const end = e => { if (e.pointerId !== id) return; id = null; kn.style.left = '50%'; kn.style.top = '50%'; this.ax.x = 0; this.ax.y = 0; }; z.addEventListener('pointerup', end); z.addEventListener('pointercancel', end);
    } else { this.askMotion(true); }
    this.root.querySelectorAll('[data-hold]').forEach(b => { const k = b.dataset.hold; const dn = e => { e.preventDefault(); this.ax[k] = 1; b.classList.add('on'); this.vib(6); }, up = () => { this.ax[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); });
    this.root.querySelectorAll('[data-press]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); this.net.send({ t: 'in', a: 'btn', b: b.dataset.press }); b.classList.add('on'); this.vib(10); setTimeout(() => b.classList.remove('on'), 110); }));
    const it = document.getElementById('itemb'); if (it) it.addEventListener('pointerdown', e => { e.preventDefault(); this.net.send({ t: 'in', a: 'btn', b: 'item' }); this.vib([20, 20, 20]); });
    this.update(u);
  },
  /* ---------- touchpad: finger = position ---------- */
  bindTouch(u) {
    const z = document.getElementById('tpad'), cv = document.getElementById('tpc'); const r = z.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); c.scale(2, 2);
    let pos = null, last = 0; const trail = [];
    const send = (force) => { const t = performance.now(); if (!force && t - last < 50) return; last = t; this.net.send({ t: 'in', a: 'pos', k: this.ui.k, x: pos ? +pos.x.toFixed(3) : -1, y: pos ? +pos.y.toFixed(3) : -1, down: !!pos }); };
    const set = e => { const b = z.getBoundingClientRect(); pos = { x: clamp((e.clientX - b.left) / b.width, 0, 1), y: clamp((e.clientY - b.top) / b.height, 0, 1) }; trail.push({ ...pos, t: performance.now() }); if (trail.length > 30) trail.shift(); send(); };
    z.addEventListener('pointerdown', e => { if (u.locked) return; z.setPointerCapture(e.pointerId); set(e); this.vib(10); });
    z.addEventListener('pointermove', e => { if (pos) set(e); });
    const up = () => { pos = null; send(true); }; z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
    const draw = () => { if (!document.body.contains(cv)) return; c.clearRect(0, 0, r.width, r.height); const now = performance.now(); c.strokeStyle = 'rgba(28,27,26,.12)'; c.lineWidth = 1; for (let x = 0; x < r.width; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, r.height); c.stroke(); } for (let y = 0; y < r.height; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(r.width, y); c.stroke(); }
      const col = this.me ? pRGBs(this.me.col, 50) : '#1c1b1a'; c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); trail.filter(p => now - p.t < 400).forEach((p, i) => i ? c.lineTo(p.x * r.width, p.y * r.height) : c.moveTo(p.x * r.width, p.y * r.height)); c.stroke();
      if (pos) { c.fillStyle = col; c.beginPath(); c.arc(pos.x * r.width, pos.y * r.height, 26, 0, TAU); c.fill(); } if (pos) send(); requestAnimationFrame(draw); };
    draw();
  },
  /* ---------- microphone: loudness + pitch ---------- */
  async micStart() {
    if (this.mic) return true;
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const AC = window.AudioContext || window.webkitAudioContext; const ac = this.mac || (this.mac = new AC()); if (ac.state === 'suspended') await ac.resume();
      const src = ac.createMediaStreamSource(st); const an = ac.createAnalyser(); an.fftSize = 2048; src.connect(an); this.mic = { st, ac, an, buf: new Float32Array(2048) }; return true;
    } catch (e) { const el = document.getElementById('micst'); if (el) el.textContent = 'Kein Mikro erlaubt. Du kannst stattdessen tippen.'; return false; }
  },
  micRead() {
    const M = this.mic; if (!M) return { lvl: 0, hz: 0 }; M.an.getFloatTimeDomainData(M.buf); const b = M.buf, N = b.length; let rms = 0; for (let i = 0; i < N; i++) rms += b[i] * b[i]; rms = Math.sqrt(rms / N);
    let hz = 0; if (rms > .01) { const sr = M.ac.sampleRate; const minL = Math.floor(sr / 1000), maxL = Math.floor(sr / 70); let best = 0, bl = -1; for (let L = minL; L <= maxL; L++) { let s = 0; for (let i = 0; i < N - L; i += 2) s += b[i] * b[i + L]; if (s > best) { best = s; bl = L; } } let s0 = 0; for (let i = 0; i < N; i += 2) s0 += b[i] * b[i]; if (bl > 0 && best / s0 > .55) hz = sr / bl; }
    return { lvl: Math.min(1, rms * 6), hz };
  },
  playTone(hz, dur = 1.6) { try { const AC = window.AudioContext || window.webkitAudioContext; const ac = this.mac || (this.mac = new AC()); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .05); g.gain.setValueAtTime(.35, t + dur - .2); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .05); } catch (e) { } },
  bindMic(u) {
    const z = document.getElementById('micz'), cv = document.getElementById('micc'); const r = z.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); c.scale(2, 2);
    const btn = document.getElementById('micon'); if (btn) btn.onclick = async () => { if (await this.micStart()) { btn.hidden = true; const el = document.getElementById('micst'); if (el) el.textContent = u.sub || ''; } };
    const tb = document.getElementById('tapb'); if (tb) tb.addEventListener('pointerdown', e => { e.preventDefault(); this.tapLvl = 1; this.net.send({ t: 'in', a: 'tap', k: this.ui.k }); this.vib(10); });
    if (u.tone && u.toneId !== this._toneId) { this._toneId = u.toneId; this.playTone(u.tone, u.toneDur || 1.6); }
    if (u.auto && !this.mic) this.micStart().then(ok => { if (ok && btn) btn.hidden = true; });
    let last = 0; const hist = [];
    const loop = () => {
      if (!document.body.contains(cv)) return; const m = this.micRead(); this.tapLvl = Math.max(0, (this.tapLvl || 0) - .05); const lvl = Math.max(m.lvl, this.tapLvl * .7); hist.push({ lvl, hz: m.hz }); if (hist.length > 120) hist.shift();
      const t = performance.now(); if (t - last > 66 && !u.locked) { last = t; this.net.send({ t: 'in', a: 'mic', k: this.ui.k, lvl: +lvl.toFixed(3), hz: Math.round(m.hz) }); }
      c.clearRect(0, 0, r.width, r.height); const col = this.me ? pRGBs(this.me.col, 50) : '#1c1b1a';
      if (u.tone) { const ty = r.height / 2; c.strokeStyle = 'rgba(28,27,26,.35)'; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, ty); c.lineTo(r.width, ty); c.stroke(); c.setLineDash([]); G.m(c, 'Zielton', 8, ty - 8, 12, '#6b6862'); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); let on = false; hist.forEach((h, i) => { const x = i / 120 * r.width; if (!h.hz) { on = false; return; } const cents = 1200 * Math.log2(h.hz / u.tone); const cc = ((cents % 1200) + 1800) % 1200 - 600; const y = ty - clamp(cc, -600, 600) / 600 * (r.height / 2 - 10); on ? c.lineTo(x, y) : c.moveTo(x, y); on = true; }); c.stroke(); }
      else { c.fillStyle = col; hist.forEach((h, i) => { const x = i / 120 * r.width, hh = h.lvl * r.height; c.fillRect(x, r.height - hh, r.width / 120 + .5, hh); }); }
      requestAnimationFrame(loop);
    };
    loop();
  },
  /* ---------- aim (slingshot) ---------- */
  bindAim(u) {
    const z = document.getElementById('aimz'), cv = document.getElementById('aimc'); const r = z.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); c.scale(2, 2); this.aimLocked = u.locked;
    let drag = null, vec = { x: 0, y: 0 }; const R = Math.min(r.width, r.height) * .46; const ox = r.width / 2, oy = r.height / 2; let lastSend = 0;
    const draw = () => { c.clearRect(0, 0, r.width, r.height); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.arc(ox, oy, R, 0, TAU); c.stroke(); c.setLineDash([]); const px = ox + vec.x * R, py = oy + vec.y * R; c.strokeStyle = this.aimLocked ? '#aaa' : '#1c1b1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(ox, oy); c.lineTo(px, py); c.stroke(); c.fillStyle = this.aimLocked ? '#666' : (this.me ? pRGBs(this.me.col) : '#fff'); c.beginPath(); c.arc(px, py, 18, 0, TAU); c.fill(); c.fillStyle = '#1c1b1a'; c.beginPath(); c.arc(ox, oy, 6, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox - vec.x * R * 1.6, oy - vec.y * R * 1.6); c.stroke(); G.m(c, this.aimLocked ? 'lädt …' : Math.round(Math.min(1, Math.hypot(vec.x, vec.y)) * 100) + ' % Kraft', 12, 20, 15, '#1c1b1a'); if (!drag && !this.aimLocked && Math.hypot(vec.x, vec.y) < .05) G.t(c, 'Vom Punkt wegziehen, loslassen = Feuer', ox, oy + 40, 14, '#6b6862', 'center'); const pw = Math.min(1, Math.hypot(vec.x, vec.y)); c.fillStyle = 'rgba(28,27,26,.12)'; c.fillRect(12, r.height - 22, r.width - 24, 10); c.fillStyle = this.me ? pRGBs(this.me.col, 45) : '#1c1b1a'; c.fillRect(12, r.height - 22, (r.width - 24) * pw, 10); };
    const set = e => { const b = z.getBoundingClientRect(); let x = (e.clientX - b.left - ox) / R, y = (e.clientY - b.top - oy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } vec = { x, y }; draw(); const t = performance.now(); if (t - lastSend > 80) { lastSend = t; this.net.send({ t: 'in', a: 'aim', k: this.ui.k, x: +x.toFixed(3), y: +y.toFixed(3) }); } };
    z.addEventListener('pointerdown', e => { if (this.aimLocked) return; drag = e.pointerId; z.setPointerCapture(drag); set(e); });
    z.addEventListener('pointermove', e => { if (e.pointerId === drag) set(e); });
    z.addEventListener('pointerup', e => { if (e.pointerId !== drag) return; drag = null; if (Math.hypot(vec.x, vec.y) > .12) { this.send('fire', { x: vec.x, y: vec.y }); this.vib([30, 30, 60]); this.aimLocked = true; if (u.rapid) { const z0 = z; setTimeout(() => { if (document.getElementById('aimz') === z0 && !u.locked) { this.aimLocked = false; draw(); this.vib(15); } }, u.reload || 1000); } } draw(); });
    draw();
  },
  /* ---------- frame loop ---------- */
  frame(ts) {
    const dt = Math.min(.05, (ts - this.last) / 1000); this.last = ts;
    try {
      if (this.dice && this.dice.b && this.gl) this.stepDice(dt);
      else if (this.preview && this.gl) { const cam = R3.orthoCam({ keep: true, target: [0, 30, 0], yaw: 0, pitch: .18, size: 54, dist: 400 }); const t = ts / 1000; R3.draw(PROPS.M.glowDisc, M4.trs(new Float32Array(16), 0, .2, 0, 0, 0, 0, 30), { tint: [.3, .3, .32, 1] }); AV.draw(this.av, 0, 0, 0, 1, { t, ry: Math.sin(t * .6) * .9, mood: (this.ui && this.ui.ready) ? 'dance' : 'idle', col: this.me ? this.me.col : 0 }); R3.frame({ cam, lights: [{ x: 0, y: 60, z: 40, r: 140, c: this.me ? AV.rgb(this.me.col) : [1, 1, 1], i: .9 }], sky: [.72, .71, .7], gnd: [.4, .39, .38], sunCol: [.6, .58, .54], sunDir: [-.5, -.7, -.6], bg: [.93, .91, .87], exposure: 1, shadowCenter: [0, 0, 0], shadowR: 80, bloom: .2, ink: .6, inkCol: [.3, .28, .27], edgeUnits: 4 }); }
      if (this.gestOn) { this.gestT += dt; const g = document.getElementById('gest'); if (g) { const c = g.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 340, 340); GES.draw(c, (this.ui.gest && this.ui.gest[0]) || this.ui.ctrl, this.gestT, 170, 175, .95, 'phone'); } }
    } catch (e) { console.error(e); }
    requestAnimationFrame(t => this.frame(t));
  }
};

/* ============ CAMT: camera tracking of the 4 coloured corner markers -> homography camera image -> tablet ============ */
const CAMT = {
  st: null, vid: null, cv: null, ctx: null, W: 240, H: 180, last: null, lastT: 0, busy: false,
  // hue targets of MG.MARK (tl magenta, tr cyan, br yellow, bl lime) and their tablet positions (normalized to LW x LH)
  K: [{ k: 'tl', h: 315, u: 76 / 1920, v: 76 / 1080 }, { k: 'tr', h: 187, u: 1 - 76 / 1920, v: 76 / 1080 }, { k: 'br', h: 54, u: 1 - 76 / 1920, v: 1 - 76 / 1080 }, { k: 'bl', h: 98, u: 76 / 1920, v: 1 - 76 / 1080 }],
  async start(vid) {
    if (!vid) return false; this.vid = vid;
    try { if (!this.st || !this.st.active) this.st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }); vid.srcObject = this.st; await vid.play().catch(() => { }); return true; } catch (e) { return false; }
  },
  stop() { if (this.st) { this.st.getTracks().forEach(t => t.stop()); this.st = null; } this.last = null; },
  hue(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0, mx / 255]; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return [h, d / mx, mx / 255]; },
  track() {
    const v = this.vid; if (!v || !v.videoWidth || v.readyState < 2) return null; const now = performance.now(); if (now - this.lastT < 30) return this.last; this.lastT = now;
    if (!this.cv) { this.cv = document.createElement('canvas'); this.ctx = this.cv.getContext('2d', { willReadFrequently: true }); }
    const W = this.W, H = Math.round(W * v.videoHeight / v.videoWidth); this.H = H; if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    this.ctx.drawImage(v, 0, 0, W, H); const d = this.ctx.getImageData(0, 0, W, H).data; const cls = new Int8Array(W * H).fill(-1);
    for (let i = 0, p = 0; i < W * H; i++, p += 4) { const [h, s, l] = this.hue(d[p], d[p + 1], d[p + 2]); if (s < .34 || l < .26) continue; for (let k = 0; k < 4; k++) { let dh = Math.abs(h - this.K[k].h); if (dh > 180) dh = 360 - dh; if (dh < 26) { cls[i] = k; break; } } }
    // largest connected blob per colour
    const seen = new Uint8Array(W * H), stack = new Int32Array(W * H); const best = [null, null, null, null];
    const V = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const q = (y * W + x) * 4; return Math.max(d[q], d[q + 1], d[q + 2]) / 255; };
    for (let i = 0; i < W * H; i++) { const k = cls[i]; if (k < 0 || seen[i]) continue; let sp = 0, n = 0, sx = 0, sy = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; stack[sp++] = i; seen[i] = 1;
      while (sp) { const j = stack[--sp]; n++; const x = j % W, y = (j / W) | 0; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x > 0 && !seen[j - 1] && cls[j - 1] === k) { seen[j - 1] = 1; stack[sp++] = j - 1; } if (x < W - 1 && !seen[j + 1] && cls[j + 1] === k) { seen[j + 1] = 1; stack[sp++] = j + 1; } if (y > 0 && !seen[j - W] && cls[j - W] === k) { seen[j - W] = 1; stack[sp++] = j - W; } if (y < H - 1 && !seen[j + W] && cls[j + W] === k) { seen[j + W] = 1; stack[sp++] = j + W; } }
      if (n >= 4 && CAMT.dbg) CAMT.dbg.push({ k, n, x0, x1, y0, y1 });
      if (n < 4) continue; const bw = x1 - x0 + 1, bh = y1 - y0 + 1, fill = n / (bw * bh), asp = bw / bh; if (fill < .5 || asp < .4 || asp > 2.5) continue;
      // real markers sit in a black frame: most samples just outside the blob must be dark
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ex = bw * .5 + Math.max(1, bw * .26), ey = bh * .5 + Math.max(1, bh * .26); let dark = 0; for (let a = 0; a < 8; a++) { const an = a / 8 * TAU; if (V(cx + Math.cos(an) * ex, cy + Math.sin(an) * ey) < .5) dark++; } if (CAMT.dbg) CAMT.dbg.push({ k, n, fill: +fill.toFixed(2), dark }); if (dark < 4) continue;
      const sc = n * fill * dark; if (!best[k] || sc > best[k].sc) best[k] = { n, sc, x: sx / n + .5, y: sy / n + .5 }; }
    const found = best.map((b, k) => b ? { ...b, k } : null).filter(Boolean); let Hm = null;
    if (found.length === 4) Hm = this.homog(found.map(f => [f.x, f.y]), found.map(f => [this.K[f.k].u, this.K[f.k].v]));
    else if (found.length === 3) Hm = this.affine(found.map(f => [f.x, f.y]), found.map(f => [this.K[f.k].u, this.K[f.k].v]));
    const res = { found, n: found.length, W, H, Hm, Hi: Hm ? this.inv3(Hm) : null, aim: null };
    if (Hm) { const a = this.apply(Hm, W / 2, H / 2); if (a && a[0] > -.3 && a[0] < 1.3 && a[1] > -.3 && a[1] < 1.3) res.aim = { x: a[0], y: a[1] }; }
    this.last = res; return res;
  },
  apply(Hm, x, y) { const w = Hm[6] * x + Hm[7] * y + Hm[8]; if (Math.abs(w) < 1e-9) return null; return [(Hm[0] * x + Hm[1] * y + Hm[2]) / w, (Hm[3] * x + Hm[4] * y + Hm[5]) / w]; },
  solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; if (Math.abs(A[i][i]) < 1e-12) return null; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; },
  homog(S, D) { const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = S[i], [u, v] = D[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); } const h = this.solve(A, b); return h ? [...h, 1] : null; },
  affine(S, D) { const A = [], b = []; for (let i = 0; i < 3; i++) { const [x, y] = S[i], [u, v] = D[i]; A.push([x, y, 1, 0, 0, 0]); b.push(u); A.push([0, 0, 0, x, y, 1]); b.push(v); } const h = this.solve(A, b); return h ? [...h, 0, 0, 1] : null; },
  inv3(m) { const [a, b, c, d, e, f, g, h, i] = m; const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g; const det = a * A + b * B + c * C; if (Math.abs(det) < 1e-12) return null; const k = 1 / det; return [A * k, -(b * i - c * h) * k, (b * f - c * e) * k, B * k, (a * i - c * g) * k, -(a * f - c * d) * k, C * k, -(a * h - b * g) * k, (a * e - b * d) * k]; },
  // overlay on top of the <video> (object-fit: cover): markers, crosshair, and AR items placed on the tablet plane
  drawOverlay(c, w, h, items, me, ar) {
    const T = this.last, v = this.vid; const col = me ? pRGBs(me.col, 50) : '#fff';
    const map = (x, y) => { if (!v || !v.videoWidth || !T) return [x, y]; const vw = v.videoWidth, vh = v.videoHeight, s = Math.max(w / vw, h / vh); return [x * vw / T.W * s + (w - vw * s) / 2, y * vh / T.H * s + (h - vh * s) / 2]; };
    if (T) for (const f of T.found) { const [x, y] = map(f.x, f.y); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x - 10, y - 10, 20, 20); }
    if (T && T.Hi && items) for (const it of items) {
      const p = this.apply(T.Hi, it.x, it.y), q = this.apply(T.Hi, it.x + (it.r || 50) / 1920, it.y); if (!p || !q) continue; const [x, y] = map(p[0], p[1]), [x2, y2] = map(q[0], q[1]); const rad = Math.max(10, Math.hypot(x2 - x, y2 - y));
      const bob = Math.sin(performance.now() / 300 + it.id) * rad * .15; c.save(); c.globalAlpha = .35; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y + rad * .3, rad * .7, rad * .25, 0, 0, TAU); c.fill(); c.restore();
      c.font = `${rad * 1.6}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.e || '✨', x, y - rad * .6 + bob);
    }
    c.strokeStyle = col; c.lineWidth = 3; const cx = w / 2, cy = h / 2; c.beginPath(); c.arc(cx, cy, 22, 0, TAU); c.moveTo(cx - 34, cy); c.lineTo(cx - 10, cy); c.moveTo(cx + 10, cy); c.lineTo(cx + 34, cy); c.moveTo(cx, cy - 34); c.lineTo(cx, cy - 10); c.moveTo(cx, cy + 10); c.lineTo(cx, cy + 34); c.stroke();
    const n = T ? T.n : 0; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(8, 8, 220, 24); G.t(c, n >= 3 ? `✓ Tablet erkannt (${n}/4)` : `Ecken suchen … ${n}/4`, 16, 25, 13, n >= 3 ? '#9dffb0' : '#fff'); const got = new Set(T ? T.found.map(f => f.k) : []); ['#ff00c8', '#00e5ff', '#ffe600', '#5dff00'].forEach((col, k) => { c.fillStyle = col; c.globalAlpha = got.has(k) ? 1 : .25; c.fillRect(150 + k * 18, 13, 14, 14); }); c.globalAlpha = 1; if (!T || !this.vid || !this.vid.videoWidth) G.t(c, 'Kamera startet …', w / 2, h - 20, 14, '#fff', 'center'); else if (n < 3) G.t(c, 'Weiter weg halten: alle 4 Farb-Ecken ins Bild', w / 2, h - 20, 14, '#fff', 'center');
  }
};

