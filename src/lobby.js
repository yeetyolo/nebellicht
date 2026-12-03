/* ============ LOBBY (DOM overlay on tablet) ============ */
const LOBBY = {
  el: null,
  init() {
    this.el = document.getElementById('lobby');
    this.el.addEventListener('click', e => this.click(e));
  },
  show() { HOST.scene = 'lobby'; this.el.hidden = false; this.render(); },
  hide() { this.el.hidden = true; },
  qrSvg(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { return ''; } },
  render() {
    if (!this.el || this.el.hidden) return; const H = HOST; const url = H.net.joinUrl();
    const st = H.net.status; const stTxt = st === 'online' ? '<span class="ok">● Online – Handys können beitreten</span>' : st === 'offline' ? '<span class="bad">● Nur lokal (kein WebRTC). Testhandy-Tabs funktionieren.</span>' : '<span class="warn">● Verbinde mit dem Vermittlungsserver …</span>';
    const hof = store.get('hof2', { games: [], records: {}, wins: {} });
    const openD = [...this.el.querySelectorAll('details')].map(d => d.open); const scr = (this.el.querySelector('.lb-right') || {}).scrollTop || 0;
    this.el.innerHTML = `
    <div class="lb-left">
      ${window.NL_PREVIEW ? `<div class="lb-card paper join"><h2>Vorschau</h2><p class="hint">Dies ist die Vorschau-Version. Handys können hier nicht beitreten, weil die Vorschau keine direkten Verbindungen erlaubt.</p><p class="hint">Füge rechts <b>Computer-Spieler</b> hinzu und starte ein Spiel oder ein einzelnes Minispiel. Die Handy-Version folgt auf GitHub Pages.</p></div>` : ''}
      <div class="lb-card paper join" ${window.NL_PREVIEW ? 'hidden' : ''}>
        <h2>Mitspielen</h2>
        <div class="qr">${this.qrSvg(url)}</div>
        <p class="hint">QR-Code mit der Handykamera scannen<br>oder <b>${esc(location.host + location.pathname)}</b> öffnen und Code eingeben:</p>
        <div class="code">${esc(H.net.code)}</div>
        <p class="status">${stTxt}</p>
        <div class="row"><button data-act="testphone" class="ghost">Testhandy öffnen</button><button data-act="newcode" class="ghost">Neuer Code</button></div>
      </div>
    </div>
    <div class="lb-right">
      <div class="lb-card">
        <h2>Crew <small>${H.players.length}/8</small></h2>
        <ul class="plist">${H.players.map(p => `<li style="--pc:${pRGBs(p.col)}"><span class="dot"></span><b>${esc(p.name)}</b> <em>${p.bot ? 'Bot' : p.connected ? (p.ready ? 'bereit ✔' : 'baut Figur …') : 'getrennt ⚠'}</em><button data-act="kick" data-id="${p.id}" title="Entfernen">✕</button></li>`).join('') || '<li class="empty">Noch niemand da. QR-Code scannen, Handy wird Controller.</li>'}</ul>
        <div class="row"><button data-act="bot" ${H.players.length >= 8 ? 'disabled' : ''}>+ Bot</button></div>
      </div>
      <div class="lb-card">
        <h2>Wie lange?</h2>
        <div class="modes">${[[10, 'Ein Bier', '≈ 10 Min'], [30, 'Feierabend', '≈ 30 Min'], [60, 'Bis zum Morgen', '≈ 60 Min']].map(([m, n, d]) => `<button data-act="mode" data-m="${m}" class="${H.mode === m ? 'on' : ''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
        <div class="modes"><button data-act="teams" data-t="0" class="${H.teams ? '' : 'on'}"><b>Jeder für sich</b><span>Splatter-Chaos</span></button><button data-act="teams" data-t="1" class="${H.teams ? 'on' : ''}" ${H.players.length < 4 ? 'disabled' : ''}><b>Zwei Vereine</b><span>${H.players.length < 4 ? 'ab 4 Leuten' : 'FC Kiez 04 vs SV Hafen 07'}</span></button></div>
        <button data-act="start" class="start" ${H.players.length < 2 ? 'disabled' : ''}>${H.players.length < 2 ? 'Mindestens 2 Spieler' : 'Ab in die Stadt'}</button>
        <details><summary>Minispiel-Arcade</summary><div class="arc">${MG.list.filter(m => !m.hidden).map(m => `<button data-act="arcade" data-id="${m.id}" ${H.players.length < m.minP ? 'disabled' : ''}>${m.icon} ${esc(m.name)}</button>`).join('')}</div></details>
        <details><summary>Minispiel-Auswahl</summary><p class="kick">Tippe an, was im Spiel vorkommen darf.</p><div class="arc">${MG.list.filter(m => !m.hidden && !m.duelOnly && !m.lab).map(m => { const off = store.get('mgoff', []).includes(m.id); return `<button data-act="pool" data-id="${m.id}" class="${off ? 'poff' : 'pon'}">${off ? '○' : '●'} ${m.icon} ${esc(m.name)}</button>`; }).join('')}</div></details>
        <details><summary>Hall of Fame</summary>${this.hofHtml(hof)}</details>
      </div>
      <div class="row tools"><button data-act="fs" class="ghost">Vollbild</button>${[['m', '🎵 Musik'], ['a', '🏙️ Stadt'], ['s', '🔔 Effekte']].map(([k, n]) => `<button data-act="snd" data-k="${k}" class="ghost ${Audio.ch[k] ? 'son' : 'soff'}">${n}</button>`).join('')}<button data-act="rules" class="ghost">Regeln</button></div>
    </div>`;
    this.el.querySelectorAll('details').forEach((d, i) => { if (openD[i]) d.open = true; }); const rr = this.el.querySelector('.lb-right'); if (rr) rr.scrollTop = scr;
  },
  hofHtml(h) {
    const wins = Object.entries(h.wins || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const recs = Object.values(h.records || {});
    return `<div class="hof"><h3>Meiste Siege</h3>${wins.length ? '<ol>' + wins.map(([n, w]) => `<li>${esc(n)} – ${w}</li>`).join('') + '</ol>' : '<p>Noch keine Siege.</p>'}
      <h3>Rekorde</h3>${recs.length ? '<ul>' + recs.map(r => `<li>${esc(r.label)}: <b>${esc(r.v)}</b> von ${esc(r.n)}</li>`).join('') + '</ul>' : '<p>Noch keine Rekorde.</p>'}
      <h3>Letzte Spiele</h3>${(h.games || []).slice(0, 5).map(g => `<p>${esc(g.d)} · ${g.rounds} Runden · Sieg: <b>${esc(g.res[0].n)}</b> (${g.res[0].s} ★)</p>`).join('') || '<p>–</p>'}</div>`;
  },
  click(e) {
    const b = e.target.closest('button'); if (!b) return; Audio.init(); Audio.sfx.click(); const H = HOST;
    switch (b.dataset.act) {
      case 'bot': if (H.players.length < 8) { H.addPlayer({ bot: true }); Audio.sfx.pop(); } break;
      case 'kick': { const p = H.players[+b.dataset.id]; if (p) H.removePlayer(p); break; }
      case 'mode': H.mode = +b.dataset.m; break;
      case 'teams': H.teams = b.dataset.t === '1'; break;
      case 'start': H.startGame(); return;
      case 'arcade': H.startGame(b.dataset.id); return;
      case 'testphone': window.open(location.pathname + location.search + '#join-' + H.net.code, 'nlphone' + Date.now(), 'popup,width=420,height=860'); break;
      case 'newcode': H.net.newCode(); break;
      case 'fs': try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } catch (er) { } break;
      case 'mute': Audio.toggleMute(); break;
      case 'snd': Audio.setCh(b.dataset.k, !Audio.ch[b.dataset.k]); break;
      case 'pool': { const x = new Set(store.get('mgoff', [])); const id = b.dataset.id; x.has(id) ? x.delete(id) : x.add(id); store.set('mgoff', [...x]); H.bag = null; break; }
      case 'rules': document.getElementById('rules').hidden = false; return;
    }
    this.render();
  }
};

/* ============ MENU (tablet): Esc or ☰ — pause, reconnect phones via QR, end minigame, back to main menu ============ */
const MENU = {
  el: null, btn: null, open: false,
  init() {
    this.el = document.createElement('div'); this.el.id = 'menu'; this.el.hidden = true; document.body.appendChild(this.el);
    this.btn = document.createElement('button'); this.btn.id = 'menubtn'; this.btn.textContent = '☰'; this.btn.title = 'Menü (Esc)'; document.body.appendChild(this.btn);
    this.btn.addEventListener('click', e => { e.stopPropagation(); this.toggle(); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('host')) { e.preventDefault(); this.toggle(); } });
    this.el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) { if (e.target === this.el) this.toggle(false); return; } this.act(b.dataset.m); });
    setInterval(() => { if (this.open) this.render(); this.btn.hidden = !document.body.classList.contains('host') || HOST.scene === 'lobby' || HOST.scene === 'boot'; }, 1000);
  },
  toggle(v) { this.open = v ?? !this.open; this.el.hidden = !this.open; HOST.paused = this.open && HOST.scene === 'mg'; this.confirm = false; if (this.open) this.render(); },
  act(k) {
    const H = HOST;
    if (k === 'resume') this.toggle(false);
    if (k === 'endmg' && H.mg && H.mg.inst) { H.mg.inst.done = true; this.toggle(false); }
    if (k === 'home') { if (!this.confirm) { this.confirm = true; this.render(); return; } location.replace(location.pathname + location.search.replace(/[?&](autostart|arcade=[^&]*)/g, '')); }
    if (k === 'full') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } }
    if (k === 'sound') { Audio.toggle && Audio.toggle(); this.render(); }
  },
  render() {
    const H = HOST; const url = H.net.joinUrl(); const inMG = H.scene === 'mg' && H.mg;
    this.el.innerHTML = `<div class="mcard">
      <h2>Pause</h2>
      <div class="mgrid">
        <div class="mjoin"><div class="qr">${LOBBY.qrSvg(url)}</div><div class="code">${esc(H.net.code)}</div><p class="hint">Handy rausgeflogen? QR-Code neu scannen (oder Seite auf dem Handy neu laden). Danach „Wer bist du?“ antippen.</p></div>
        <div class="mside">
          <div class="mplayers">${H.players.map(p => `<div class="mp" style="--pc:${pRGBs(p.col)}"><i></i><b>${esc(p.name)}</b><em class="${p.bot ? '' : p.connected ? 'ok' : 'bad'}">${p.bot ? 'Bot' : p.connected ? 'verbunden' : 'getrennt'}</em></div>`).join('')}</div>
          <button data-m="resume" class="big">▶ Weiter</button>
          ${inMG ? `<button data-m="endmg">⏭ Minispiel beenden (${esc(H.mg.def.name)})</button>` : ''}
          <button data-m="full">⛶ Vollbild an/aus</button>
          <button data-m="home" class="${this.confirm ? 'warn' : ''}">${this.confirm ? 'Wirklich? Das laufende Spiel endet. Nochmal tippen.' : '🏠 Hauptmenü (Spiel beenden)'}</button>
        </div>
      </div></div>`;
  }
};
