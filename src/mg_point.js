/* ============ Pointer games: aim the phone at the tablet like a remote ============ */

/* ---------- Ziel-Labor (test bench for the phone pointer: calibration + measurements + copyable report) ---------- */
MG.reg({
  id: 'lab', name: 'Ziel-Labor', icon: '🧪', tag: 'Test · Handy-Zeiger kalibrieren', minP: 1, lab: true, ctrl: 'point', gest: ['point'],
  story: 'Das Hit-Institut für angewandtes Rumgezeige. Hier wird gemessen, wie gut dein Handy auf den Bildschirm zeigt. Wissenschaft!',
  howto: 'Halte das Handy wie eine Fernbedienung, die Oberkante zeigt auf das Tablet. Erst kalibrieren: auf das Kreuz zeigen und A drücken (Mitte, oben links, unten rechts). Dann rote Knöpfe treffen, einem Ziel folgen und still halten. Am Ende kommt ein Bericht aufs Handy zum Kopieren.',
  create(players) {
    const CAL = { c: [.5, .5], tl: [.1, .14], tr: [.9, .14], br: [.9, .86], bl: [.1, .86] }; const CAL_ORDER = ['c', 'tl', 'tr', 'br', 'bl']; const NC = CAL_ORDER.length;
    const SIZES = [95, 75, 60, 48, 38]; let seed = 7; const r01 = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const STATIC = []; for (let i = 0; i < 15; i++) { const corner = i % 5 === 4; const x = corner ? (r01() < .5 ? .07 : .93) : .15 + r01() * .7, y = corner ? (r01() < .5 ? .14 : .9) : .2 + r01() * .62; STATIC.push({ x: x * LW, y: y * LH, r: SIZES[i % 5] }); }
    const EDGES = [[.05, .1], [.5, .07], [.95, .1], [.97, .5], [.95, .93], [.5, .95], [.05, .93], [.03, .5]].map(([x, y]) => ({ x: x * LW, y: y * LH, r: 60 }));
    const P = players.map(p => ({ p, cal: 0, calFov: null, si: 0, st: [], cur: null, ei: 0, eh: 0, track: { n: 0, d: 0, inside: 0 }, hold: { xs: [], ys: [] }, misses: 0, done: false, read: false }));
    let phase = 'cal', pt = 0, el = 0; const PH = { cal: 30, static: 75, track: 10, hold: 5, edges: 30, report: 40 };
    const tPos = t => [LW / 2 + Math.sin(t * .9) * LW * .32 + Math.sin(t * 2.3) * 60, LH / 2 + Math.sin(t * 1.3 + 1) * LH * .26];
    const raw = o => o.p.pt ? [o.p.pt.x * LW, o.p.pt.y * LH] : null;
    const go = ph => { phase = ph; pt = 0; P.forEach(o => { o.done = false; o.cur = null; }); players.forEach(p => HOST.pushUI(p)); Audio.sfx.ding(); };
    const startTarget = o => { const tg = STATIC[o.si]; const q = raw(o) || [LW / 2, LH / 2]; o.cur = { t0: el, path: 0, last: q, d0: Math.hypot(tg.x - q[0], tg.y - q[1]), over: 0, wasIn: false, miss: 0 }; };
    const med = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const avg = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
    function stats(o) {
      const S = o.st; const times = S.map(s => s.t); const eff = S.filter(s => s.path > 0).map(s => s.d0 / s.path);
      const bySize = SIZES.map(r => { const l = S.filter(s => s.r === r); return [r, l.length ? avg(l.map(s => s.t)) : null]; });
      const xs = o.hold.xs, ys = o.hold.ys; const mx = avg(xs), my = avg(ys); const jit = xs.length ? Math.sqrt(avg(xs.map((x, i) => (x - mx) ** 2 + (ys[i] - my) ** 2))) : 0;
      return { n: S.length, tAvg: avg(times), tMed: med(times), bySize, eff: avg(eff), off: avg(S.map(s => s.off)), over: avg(S.map(s => s.over)), miss: o.misses, trackD: o.track.n ? o.track.d / o.track.n : 0, trackIn: o.track.n ? o.track.inside / o.track.n : 0, jit, drift: xs.length ? Math.hypot(mx - LW / 2, my - LH / 2) : 0, edges: o.eh };
    }
    function report(o) {
      const s = stats(o), q = o.p.pt || {}; const L = [];
      L.push(`HitOS Ziel-Labor · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Build ${BUILD}`);
      L.push(`Spieler: ${o.p.name} · Modus: ${q.m === 'touch' ? 'TOUCH' : 'ZEIGEN'} · Sensor: ${q.src || '?'} · Sitz ${['unten', 'rechts', 'oben', 'links'][o.p.seat || 0]}${o.calFov ? ` · Kalibriert: ${o.calFov[0]}° breit, ${o.calFov[1]}° hoch, Restfehler ${o.calErr}` : o.calFail ? ' · Kalibrierung fehlgeschlagen' : ' · nicht kalibriert'}`);
      L.push(`Gerät: ${o.p.ua || '?'} · Tablet ${R3.cw}x${R3.ch}`);
      L.push(`Knöpfe: ${s.n}/${STATIC.length} getroffen · Zeit Ø ${s.tAvg.toFixed(2)} s, Median ${s.tMed.toFixed(2)} s · Fehlklicks ${s.miss}`);
      L.push(`  nach Größe (px Radius → Ø s): ${s.bySize.map(([r, t]) => `${r}→${t == null ? '–' : t.toFixed(2)}`).join(', ')}`);
      L.push(`  Weg-Effizienz ${(s.eff * 100).toFixed(0)} % · Klick-Abstand zur Mitte Ø ${s.off.toFixed(0)} px · Überschießen Ø ${s.over.toFixed(0)} px`);
      L.push(`Verfolgen: Abstand Ø ${s.trackD.toFixed(0)} px · im Ziel ${(s.trackIn * 100).toFixed(0)} %`);
      L.push(`Stillhalten: Zittern ${s.jit.toFixed(1)} px · Versatz zur Mitte ${s.drift.toFixed(0)} px`);
      L.push(`Ränder/Ecken erreicht: ${s.edges}/${EDGES.length}`);
      const tips = [];
      if (s.over > 45) tips.push('überschießt oft → Empfindlichkeit kleiner (größerer Winkel)');
      if (s.eff < .55 && s.n > 3) tips.push('Zeiger fährt Umwege → mehr Glättung oder Sensor-Rauschen');
      if (s.jit > 9) tips.push('zittert → stärker glätten');
      if (s.drift > 120) tips.push('Mitte verschoben → neu kalibrieren / Drift');
      if (s.edges < 6) tips.push('Ränder schwer erreichbar → Empfindlichkeit größer');
      if (s.tMed > 2.2 && s.n > 3) tips.push('Treffen dauert lange → größere Ziele oder Zielhilfe');
      L.push(`Hinweise: ${tips.length ? tips.join('; ') : 'passt so'}`);
      L.push(`Rohdaten: ${JSON.stringify({ t: o.st.map(x => +x.t.toFixed(2)), r: o.st.map(x => x.r), over: o.st.map(x => Math.round(x.over)), fov: o.calFov })}`);
      return L.join('\n');
    }
    const I = {
      t: 0, done: false,
      ui(p) {
        const o = P.find(o => o.p === p);
        if (phase === 'cal') { const st = CAL_ORDER[o.cal]; return MG.ptUI({ k: 'labcal' + o.cal, label: st ? `Kalibrieren ${o.cal + 1}/${NC}: auf das Kreuz zeigen` : 'Kalibriert ✓ Warte …', btn: st ? 'HIER!' : '✓', cal: st || null, calLast: o.cal === NC - 1, calPts: CAL, locked: !st, calMsg: st ? 'Zeigen, still halten, A drücken' : '' }); }
        if (phase === 'report') return { type: 'report', k: 'rep', kick: 'Ziel-Labor', title: 'Dein Messbericht', text: report(o) };
        const lab = { static: 'Rote Knöpfe treffen: zeigen + A', track: 'Dem Ziel folgen (nicht drücken)', hold: 'Auf den Punkt zeigen und STILL halten', edges: 'Ränder und Ecken: zeigen + A' }[phase];
        return MG.ptUI({ k: 'lab' + phase, label: lab, btn: phase === 'track' || phase === 'hold' ? '…' : 'A' });
      },
      input(p, d) {
        const o = P.find(o => o.p === p); if (d.a === 'caldone') { if (d.fail) o.calFail = true; else { o.calFov = d.fov; o.calErr = d.err; } return; }
        if (d.a !== 'btn') return; const q = raw(o);
        if (phase === 'cal') { if (o.cal < NC) { o.cal++; Audio.sfx.click(); HOST.pushUI(p); } return; }
        if (phase === 'report') { o.read = true; return; }
        if (!q) return;
        if (phase === 'static' && o.si < STATIC.length) { const tg = STATIC[o.si]; const dd = Math.hypot(q[0] - tg.x, q[1] - tg.y); if (!o.cur) startTarget(o); if (dd <= tg.r) { o.st.push({ t: el - o.cur.t0, r: tg.r, d0: o.cur.d0, path: o.cur.path, off: dd, over: o.cur.over }); o.si++; o.cur = null; Audio.sfx.pop(); vib(p, [25]); if (o.si < STATIC.length) startTarget(o); else { o.done = true; HOST.pushUI(p); } } else { o.misses++; Audio.sfx.tick(); } }
        if (phase === 'edges' && o.ei < EDGES.length) { const tg = EDGES[o.ei]; if (Math.hypot(q[0] - tg.x, q[1] - tg.y) <= tg.r) { o.eh++; o.ei++; o.et = 0; Audio.sfx.pop(); vib(p, [25]); if (o.ei >= EDGES.length) o.done = true; } }
      },
      botTick(p, dt) {
        const o = P.find(o => o.p === p); let tx = LW / 2, ty = LH / 2;
        if (phase === 'cal') { const st = CAL_ORDER[o.cal]; if (st) { tx = CAL[st][0] * LW; ty = CAL[st][1] * LH; } }
        else if (phase === 'static' && STATIC[o.si]) { tx = STATIC[o.si].x; ty = STATIC[o.si].y; } else if (phase === 'track') [tx, ty] = tPos(I.t); else if (phase === 'edges' && EDGES[o.ei]) { tx = EDGES[o.ei].x; ty = EDGES[o.ei].y; }
        const q = p.pt || (p.pt = { x: .5, y: .5, on: true, m: 'gyro' }); q.on = true; q.x = lerp(q.x, tx / LW + rnd(-.01, .01), Math.min(1, dt * 6)); q.y = lerp(q.y, ty / LH + rnd(-.01, .01), Math.min(1, dt * 6));
        o.bt = (o.bt || 0) - dt; if (o.bt <= 0 && Math.hypot(q.x * LW - tx, q.y * LH - ty) < 30) { o.bt = rnd(.2, .5); I.input(p, { a: 'btn', b: 'A' }); }
      },
      start() { go('cal'); },
      update(dt) {
        I.t += dt; el += dt; pt += dt;
        for (const o of P) {
          const q = raw(o); if (!q) continue;
          if (phase === 'static' && o.si < STATIC.length) { if (!o.cur) startTarget(o); const c = o.cur, tg = STATIC[o.si]; c.path += Math.hypot(q[0] - c.last[0], q[1] - c.last[1]); c.last = q; const dd = Math.hypot(q[0] - tg.x, q[1] - tg.y); if (dd < tg.r) c.wasIn = true; else if (c.wasIn) c.over = Math.max(c.over, dd - tg.r); }
          if (phase === 'track') { const [tx, ty] = tPos(I.t); const dd = Math.hypot(q[0] - tx, q[1] - ty); o.track.n++; o.track.d += dd; if (dd < 70) o.track.inside++; }
          if (phase === 'hold' && pt > 1) { o.hold.xs.push(q[0]); o.hold.ys.push(q[1]); }
          if (phase === 'edges' && o.ei < EDGES.length) { o.et = (o.et || 0) + dt; if (o.et > 6) { o.ei++; o.et = 0; if (o.ei >= EDGES.length) o.done = true; } }
        }
        const all = P.every(o => o.p.bot ? true : (phase === 'cal' ? o.cal >= NC : phase === 'report' ? o.read : o.done));
        if (phase === 'cal' && (all || pt > PH.cal)) go('static');
        else if (phase === 'static' && (P.every(o => o.si >= STATIC.length) || pt > PH.static)) go('track');
        else if (phase === 'track' && pt > PH.track) go('hold');
        else if (phase === 'hold' && pt > PH.hold) go('edges');
        else if (phase === 'edges' && (P.every(o => o.ei >= EDGES.length) || pt > PH.edges)) { go('report'); P.forEach(o => { try { console.log(report(o)); } catch (e) { } }); }
        else if (phase === 'report' && ((all && pt > 4) || pt > PH.report)) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const o = P.find(o => o.p === p); const s = stats(o); return Math.round(s.n * 100 - s.tAvg * 10); }); const scores = {}; P.forEach(o => { const s = stats(o); scores[o.p.id] = `${s.n} Knöpfe · Ø ${s.tAvg.toFixed(2)} s · Zittern ${s.jit.toFixed(0)} px`; }); return { order, scores, records: [] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540 }); MG.box(0, -10, 0, 2600, 10, 1500, { t: .9 });
        return MG.env(cam, [], { ink: .1 });
      },
      hud(c) {
        const title = { cal: 'KALIBRIEREN', static: 'ROTE KNÖPFE', track: 'FOLGEN', hold: 'STILL HALTEN', edges: 'RÄNDER', report: 'BERICHT' }[phase];
        G.panel(c, LW / 2 - 230, 16, 460, 52, 4); G.text(c, title, LW / 2, 44, 30, '#1c1b1a', 'center', null);
        const btn = (x, y, r, col, label, on) => { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, r * .25, r * 1.05, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = on ? '#ff6b6b' : '#d9343f'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-r * .3, -r * .3, r * .3, 0, TAU); c.fill(); if (label) G.t(c, label, 0, 6, Math.max(14, r * .45), '#fff', 'center', 700); c.restore(); };
        if (phase === 'cal') { P.forEach((o, i) => { const st = CAL_ORDER[o.cal]; if (!st) return; const [x, y] = [CAL[st][0] * LW, CAL[st][1] * LH]; c.strokeStyle = pRGBs(o.p.col); c.lineWidth = 6; c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x + 60, y); c.moveTo(x, y - 60); c.lineTo(x, y + 60); c.stroke(); c.beginPath(); c.arc(x, y, 30 + i * 8, 0, TAU); c.stroke(); }); G.t(c, 'Auf das Kreuz zeigen, still halten, A drücken · Mitte, dann die vier Ecken', LW / 2, LH - 40, 22, '#1c1b1a', 'center'); }
        if (phase === 'static') P.forEach(o => { const tg = STATIC[o.si]; if (tg) { const q = raw(o); btn(tg.x, tg.y, tg.r, pRGBs(o.p.col), `${o.si + 1}`, q && Math.hypot(q[0] - tg.x, q[1] - tg.y) < tg.r); } });
        if (phase === 'track') { const [x, y] = tPos(I.t); btn(x, y, 70, '#1c1b1a', '', false); }
        if (phase === 'hold') { c.fillStyle = '#d9343f'; c.beginPath(); c.arc(LW / 2, LH / 2, 14, 0, TAU); c.fill(); c.strokeStyle = 'rgba(28,27,26,.3)'; c.lineWidth = 2; for (const r of [40, 80, 120]) { c.beginPath(); c.arc(LW / 2, LH / 2, r, 0, TAU); c.stroke(); } G.t(c, `${Math.max(0, PH.hold - pt).toFixed(1)} s`, LW / 2, LH / 2 + 160, 30, '#1c1b1a', 'center'); }
        if (phase === 'edges') P.forEach(o => { const tg = EDGES[o.ei]; if (tg) btn(tg.x, tg.y, tg.r, pRGBs(o.p.col), '', false); });
        if (phase === 'report') {
          const n = P.length, w = Math.min(560, (LW - 80) / n - 20); P.forEach((o, i) => { const s = stats(o); const x = LW / 2 - (n * (w + 20) - 20) / 2 + i * (w + 20), y = 110; G.panel(c, x, y, w, 520, 6); c.fillStyle = pRGBs(o.p.col); c.fillRect(x, y, w, 6); G.text(c, o.p.name.toUpperCase(), x + 20, y + 44, 28, '#1c1b1a', 'left', null);
            const rows = [['Knöpfe', `${s.n}/${STATIC.length}`], ['Zeit Ø / Median', `${s.tAvg.toFixed(2)} / ${s.tMed.toFixed(2)} s`], ['Fehlklicks', s.miss], ['Weg-Effizienz', `${(s.eff * 100).toFixed(0)} %`], ['Überschießen Ø', `${s.over.toFixed(0)} px`], ['Verfolgen im Ziel', `${(s.trackIn * 100).toFixed(0)} %`], ['Zittern', `${s.jit.toFixed(1)} px`], ['Versatz Mitte', `${s.drift.toFixed(0)} px`], ['Ränder', `${s.edges}/${EDGES.length}`], ['Kalibrierung', o.calFov ? `${o.calFov[0]}° × ${o.calFov[1]}°` : '–']];
            rows.forEach(([k, v], j) => { G.t(c, k, x + 20, y + 96 + j * 40, 19, '#6b6862'); G.m(c, String(v), x + w - 20, y + 96 + j * 40, 20, '#1c1b1a', 'right'); }); });
          G.t(c, 'Der ganze Bericht ist jetzt auf eurem Handy: „Bericht kopieren“ und an Claude schicken.', LW / 2, LH - 60, 22, '#1c1b1a', 'center');
        }
        if (phase !== 'report') for (const o of P) { const q = MG.ptScreen(o.p); if (q) MG.cursor(c, o.p, q[0], q[1], { fire: o.p.ptHold }); }
      }
    };
    return I;
  }
});

/* ---------- Hitsee-Angeln (pointer = bobber, wait for the bite, strike with A or a flick upwards) ---------- */
MG.reg({
  id: 'fish', name: 'Hitsee-Angeln', icon: '🎣', tag: 'Handy zeigen · Warten · Anschlagen', minP: 2, ctrl: 'point', gest: ['point'],
  story: 'Der Hitsee im Stadtpark. Offiziell fischfrei seit 1987. Inoffiziell schwimmen da Hechte, Goldfische und mindestens ein Stiefel. Petri Heil.',
  howto: 'Zeig mit dem Handy auf den See: Dort landet dein Schwimmer. Halt ihn ruhig, dann kommen Fische. Erst knabbern sie (kleines Zucken), dann ziehen sie den Schwimmer runter: JETZT A drücken oder das Handy ruckartig hochreißen. Zu früh verscheucht den Fisch. Goldfische bringen am meisten.',
  create(players) {
    const DUR = 60, RX = 760, RZ = 380; const n = players.length;
    const TYPES = [{ k: 'Rotauge', p: 1, w: 42, s: 22, c: [.42, .45, .5], win: .8 }, { k: 'Barsch', p: 2, w: 26, s: 26, c: [.36, .42, .34], win: .7 }, { k: 'Hecht', p: 4, w: 12, s: 38, c: [.3, .36, .3], win: .5, fast: 1 }, { k: 'Goldfisch', p: 6, w: 5, s: 20, c: [.95, .62, .15], win: .55, gold: 1 }, { k: 'Stiefel', p: 0, w: 9, s: 24, c: [.25, .22, .2], win: .9, junk: 1 }, { k: 'Pfandflasche', p: 1, w: 6, s: 18, c: [.45, .6, .45], win: .9, junk: 1 }];
    const inPond = (x, z, m = 0) => (x * x) / ((RX - m) ** 2) + (z * z) / ((RZ - m) ** 2) < 1;
    const spawnFish = () => { let tot = TYPES.reduce((s, t) => s + t.w, 0), r = rnd(tot), T = TYPES[0]; for (const t of TYPES) { r -= t.w; if (r <= 0) { T = t; break; } } let x, z; do { x = rnd(-RX, RX); z = rnd(-RZ, RZ); } while (!inPond(x, z, 60)); return { T, x, z, a: rnd(TAU), v: 40, tx: x, tz: z, wt: 0, eng: null, ph: 'swim', pt: 0, nib: 0, gone: 0 }; };
    const F = Array.from({ length: Math.round(7 + n * 1.5) }, spawnFish);
    const SEATA = [Math.PI / 2, 0, -Math.PI / 2, Math.PI]; const bySeat = [0, 1, 2, 3].map(s => players.filter(q => (q.seat || 0) === s));
    const P = players.map((p, i) => { const s = p.seat || 0, grp = bySeat[s], j = grp.indexOf(p), m = grp.length; const a = SEATA[s] + (m > 1 ? (j / (m - 1) - .5) * (s % 2 ? .9 : 1.3) : 0); return { p, i, sx: Math.cos(a) * (RX + 110), sz: Math.sin(a) * (RZ + 110), bx: 0, bz: 0, bv: 0, onW: false, still: 0, fish: null, scare: 0, pts: 0, catches: [], dip: 0, fly: null, last: null }; });
    let el = 0;
    const strike = o => {
      const f = o.fish; if (o.scare > 0) return;
      if (f && f.ph === 'bite') { o.pts += f.T.p; o.catches.push(f.T.k); o.fly = { T: f.T, t: 0, x: o.bx, z: o.bz }; Audio.sfx[f.T.gold ? 'star' : f.T.junk ? 'bad' : 'coin'](); vib(o.p, f.T.gold ? [80, 40, 80, 40, 200] : [60, 30, 90]); FX.float(LW / 2, 200, `${o.p.name}: ${f.T.k}${f.T.p ? ` +${f.T.p}` : ''}`, '#1c1b1a', 34); Object.assign(f, spawnFish()); o.fish = null; HOST.pushUI(o.p); }
      else if (f) { f.eng = null; f.ph = 'flee'; f.pt = 0; o.fish = null; o.scare = .9; Audio.sfx.splash(); vib(o.p, [200]); HOST.pushUI(o.p); }
      else { o.scare = .35; Audio.sfx.splash(); }
    };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); const f = o.fish; return MG.ptUI({ k: 'fish' + (o.scare > 0 ? 's' : '') + (f ? f.ph : ''), flick: true, label: o.scare > 0 ? 'Verscheucht …' : f && f.ph === 'bite' ? '‼ JETZT ANSCHLAGEN ‼' : f ? 'Da knabbert was … warten!' : o.onW ? 'Ruhig halten …' : 'Auf den See zeigen', btn: f && f.ph === 'bite' ? '‼' : '🎣', calMsg: `${o.pts} Punkte · ${o.catches.length} Fänge` }); },
      input(p, d) { if (d.a !== 'btn') return; strike(P.find(o => o.p === p)); },
      botTick(p, dt) {
        const o = P.find(o => o.p === p); o.bg = o.bg || { x: rnd(-RX * .7, RX * .7), z: rnd(-RZ * .7, RZ * .7), t: rnd(4, 9) }; o.bg.t -= dt; if (o.bg.t <= 0) o.bg = null;
        const g = o.bg || { x: o.bx, z: o.bz }; const [sx, sy] = R3.project(g.x, 0, g.z); const tp = MG.toPt(sx, sy); const q = p.pt || (p.pt = { x: .5, y: .5, on: true }); q.on = true; q.x = lerp(q.x, tp.x, Math.min(1, dt * 3)); q.y = lerp(q.y, tp.y, Math.min(1, dt * 3));
        if (o.fish && o.fish.ph === 'bite') { o.rx = (o.rx ?? rnd(.18, .5)) - dt; if (o.rx <= 0) { o.rx = null; strike(o); } } else o.rx = null;
      },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of P) {
          o.scare = Math.max(0, o.scare - dt); o.dip = Math.max(0, o.dip - dt * 3);
          const g = MG.ptGround(o.p, 0); const pr = { x: o.bx, z: o.bz };
          if (g && (o.p.pt && o.p.pt.on)) { const dx = g[0] - o.bx, dz = g[2] - o.bz, dd = Math.hypot(dx, dz); const m = Math.min(dd, 900 * dt); if (dd > .1) { o.bx += dx / dd * m; o.bz += dz / dd * m; } }
          o.bv = lerp(o.bv, Math.hypot(o.bx - pr.x, o.bz - pr.z) / Math.max(dt, 1e-3), Math.min(1, dt * 8)); o.onW = inPond(o.bx, o.bz, 20);
          o.still = o.bv < 70 && o.onW ? o.still + dt : 0;
          if (o.fish && (o.bv > 260 || !o.onW)) { o.fish.eng = null; o.fish.ph = 'flee'; o.fish.pt = 0; o.fish = null; HOST.pushUI(o.p); }
          if (o.fly) { o.fly.t += dt; if (o.fly.t > .9) o.fly = null; }
        }
        for (const f of F) {
          f.pt += dt;
          if (f.ph === 'swim') { f.wt -= dt; if (f.wt <= 0 || Math.hypot(f.tx - f.x, f.tz - f.z) < 20) { f.wt = rnd(2, 5); do { f.tx = f.x + rnd(-300, 300); f.tz = f.z + rnd(-200, 200); } while (!inPond(f.tx, f.tz, 50)); }
            const cand = P.filter(o => o.still > .5 && !o.fish && o.scare <= 0 && Math.hypot(o.bx - f.x, o.bz - f.z) < 260).sort((a, b) => Math.hypot(a.bx - f.x, a.bz - f.z) - Math.hypot(b.bx - f.x, b.bz - f.z))[0];
            if (cand && Math.random() < dt * 1.2) { f.eng = cand; cand.fish = f; f.ph = 'come'; f.pt = 0; } }
          const o = f.eng;
          if (f.ph === 'come' && o) { f.tx = o.bx - Math.sin(f.a) * 26; f.tz = o.bz - Math.cos(f.a) * 26; if (Math.hypot(f.tx - f.x, f.tz - f.z) < 12) { f.ph = f.T.junk ? 'bite' : 'nibble'; f.pt = 0; f.nib = f.T.junk ? 0 : irnd(1, 3); f.nt = rnd(.5, 1.1); HOST.pushUI(o.p); if (f.ph === 'bite') { o.dip = 1; vib(o.p, [220]); Audio.sfx.splash(); } } }
          if (f.ph === 'nibble' && o) { f.nt -= dt; if (f.nt <= 0) { if (f.nib > 0) { f.nib--; f.nt = rnd(.45, 1.2); o.dip = .35; vib(o.p, [35]); Audio.sfx.tick(); } else { f.ph = 'bite'; f.pt = 0; o.dip = 1; vib(o.p, [250]); Audio.sfx.splash(); HOST.pushUI(o.p); } } }
          if (f.ph === 'bite' && o) { o.dip = Math.max(o.dip, .9); if (f.pt > f.T.win) { f.ph = 'flee'; f.pt = 0; f.eng = null; o.fish = null; HOST.pushUI(o.p); FX.float(LW / 2, 230, `${o.p.name}: weg ist er!`, '#1c1b1a', 28); } }
          if (f.ph === 'flee') { if (f.pt < .05) { f.tx = f.x + Math.sin(f.a) * 400; f.tz = f.z + Math.cos(f.a) * 400; } if (f.pt > 1.6 || !inPond(f.x, f.z, 30)) { f.ph = 'swim'; f.wt = 0; if (!inPond(f.x, f.z, 30)) { f.x *= .8; f.z *= .8; } } }
          const sp = f.ph === 'flee' ? 420 : f.ph === 'come' ? 110 : f.ph === 'swim' ? (f.T.fast ? 90 : 55) : 0; const dx = f.tx - f.x, dz = f.tz - f.z, dd = Math.hypot(dx, dz);
          if (dd > 2 && sp > 0) { const ta = Math.atan2(dx, dz); let da = ((ta - f.a + Math.PI * 3) % TAU) - Math.PI; f.a += clamp(da, -dt * 4, dt * 4); f.x += Math.sin(f.a) * sp * dt; f.z += Math.cos(f.a) * sp * dt; }
          if (!inPond(f.x, f.z, 15)) { f.x *= .995; f.z *= .995; }
        }
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => P.find(o => o.p === p).pts); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.pts} Punkte · ${o.catches.length} Fänge`); const best = P.slice().sort((a, b) => b.pts - a.pts)[0]; return { order, scores, records: [{ key: 'fish', label: 'Hitsee-Angeln (Punkte)', v: best.pts, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540 }); const L = [];
        MG.box(0, -40, 0, 2600, 40, 1600, { tint: [.78, .8, .72, 1] });
        R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, RX + 26, 3, RZ + 26), { tint: [.86, .84, .78, 1] });
        R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, RX, 3.5, RZ), { tint: [.36, .48, .55, 1], noCast: true });
        for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + .2; const x = Math.cos(a) * (RX + 230 + (k % 3) * 60), z = Math.sin(a) * (RZ + 200 + (k % 2) * 50); MG.cyl(x, 0, z, 12, 50, { t: .6 }); MG.ball(x, 90, z, 60 + (k % 3) * 12, { tint: [.82, .86, .78, 1] }); }
        for (let k = 0; k < 9; k++) { const a = k * 1.7; const x = Math.cos(a) * RX * .55, z = Math.sin(a * 1.3) * RZ * .55; R3.draw(PROPS.M.cyl, MG.m(x, 11, z, 0, 34, 1, 34), { tint: [.72, .84, .7, 1], noCast: true }); }
        for (const f of F) { const s = f.T.s; const wig = Math.sin(I.t * 9 + f.x) * .25; R3.draw(PROPS.M.sphere, MG.m(f.x, 6, f.z, f.a + wig, s * .45, s * .25, s), { tint: [...f.T.c, 1], emis: f.T.gold ? [.3, .2, 0] : null, noCast: true }); }
        R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, RX, 11, RZ), { tint: [.66, .8, .86, .55], noCast: true });
        for (const o of P) {
          const pc = MG.pastel(o.p, .65); MG.box(o.sx, 0, o.sz, 90, 10, 60, { t: .8 });
          AV.draw(o.p.av, o.sx, 10, o.sz, 1.4, { t: I.t, ry: Math.atan2(o.bx - o.sx, o.bz - o.sz), mood: o.fly ? 'cheer' : o.fish && o.fish.ph === 'bite' ? 'jump' : 'idle', col: o.p.col, seed: o.p.seed });
          const by = 12 - o.dip * 10 + Math.sin(I.t * 3 + o.i) * 1.2; const rx = o.sx, ry = 95, rz = o.sz; const dx = o.bx - rx, dy = by - ry, dz = o.bz - rz, L2 = Math.hypot(dx, dy, dz);
          if (o.onW) { R3.draw(PROPS.M.cube, MG.m(rx + dx / 2, ry + dy / 2, rz + dz / 2, Math.atan2(dx, dz), 1.5, 1.5, L2, -Math.atan2(dy, Math.hypot(dx, dz))), { tint: [.2, .2, .2, 1], noCast: true });
            MG.ball(o.bx, by + 6, o.bz, 10, { tint: pc }); MG.ball(o.bx, by + 14, o.bz, 6, { tint: [.97, .97, .95, 1] }); R3.glow(PROPS.M.ring, MG.m(o.bx, 12, o.bz, 0, 22 + o.dip * 18 + Math.sin(I.t * 4) * 2), { tint: [...MG.col(o.p), .7] }); }
          if (o.fly) { const u = o.fly.t / .9; const x = lerp(o.fly.x, o.sx, u), z = lerp(o.fly.z, o.sz, u), y = 20 + Math.sin(u * Math.PI) * 220; R3.draw(PROPS.M.sphere, MG.m(x, y, z, I.t * 8, o.fly.T.s * .45, o.fly.T.s * .3, o.fly.T.s), { tint: [...o.fly.T.c, 1], emis: o.fly.T.gold ? [.5, .35, 0] : null }); }
        }
        return MG.env(cam, L, { sunDir: [-.35, -1, -.45], shadowCenter: [0, 0, 0], shadowR: 1100 });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.pts} P · ${o.catches.length} 🐟`; }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; for (const o of P) {
          const [x, y] = R3.project(o.bx, 10, o.bz); const bite = o.fish && o.fish.ph === 'bite';
          if (bite) { const k = 1 + Math.sin(I.t * 30) * .1; G.text(c, '!', x * s, y * s - 60 * k, 70 * k, '#d9343f', 'center', 'rgba(255,255,255,.9)'); }
          if (!o.onW) { const q = MG.ptScreen(o.p); if (q) MG.cursor(c, o.p, q[0], q[1], { r: 18 }); }
          const [lx, ly] = R3.project(o.sx, 160, o.sz); MG.label(c, o.p, lx * s, ly * s, o.scare > 0 ? 'verscheucht' : '');
        }
      }
    };
    return I;
  }
});

/* ---------- Geisterdosen (AR: look at the tablet through the phone camera; the cans only exist on your phone) ---------- */
MG.reg({
  id: 'ghost', name: 'Geisterdosen', icon: '👻', tag: 'AR · Durch die Handykamera schauen', minP: 1, ctrl: 'ar', gest: ['ar'],
  story: 'Auf dem Hitplatz spuken Pfanddosen. Man sieht sie nicht. Außer durch eine Handykamera. Die Wissenschaft ist sich uneinig, die Pfandautomaten nicht.',
  howto: 'Richte die Handykamera auf das Tablet, so dass die vier farbigen Ecken im Bild sind. Auf deinem Handy erscheinen Dinge, die auf dem Tablet unsichtbar sind. Fadenkreuz drauf, aufs Handy tippen = einsammeln. Dose +1, goldene Dose +3, Ratte −2. Wer zuerst kommt, sammelt zuerst.',
  create(players) {
    const DUR = 60; const n = players.length; let id = 0, el = 0;
    const KIND = [['can', '🥫', 1, 55], ['can', '🥫', 1, 55], ['can', '🥫', 1, 55], ['gold', '🏆', 3, 45], ['rat', '🐀', -2, 55], ['bottle', '🍾', 2, 50]];
    const items = []; const spawn = () => { const k = pick(KIND); items.push({ id: id++, k: k[0], e: k[1], v: k[2], r: k[3], x: rnd(.14, .86), y: rnd(.18, .84), t: 0, vx: k[0] === 'rat' ? rnd(-.05, .05) : 0, vy: k[0] === 'rat' ? rnd(-.04, .04) : 0 }); };
    for (let k = 0; k < 6 + n; k++) spawn();
    const P = players.map(p => ({ p, pts: 0, got: 0 })); const pops = [];
    let ver = 0, lastPush = 0; const push = () => { ver++; players.forEach(p => HOST.pushUI(p)); };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'ar', k: 'ghost', label: `${o.pts} Punkte`, sub: 'Fadenkreuz auf eine Geisterdose, dann tippen', items: items.map(it => ({ id: it.id, e: it.e, x: +it.x.toFixed(4), y: +it.y.toFixed(4), r: it.r })), v: ver }; },
      input(p, d) {
        if (d.a !== 'btn') return; const o = P.find(o => o.p === p); const q = p.pt; if (!q || !q.on) { Audio.sfx.tick(); return; }
        const hit = items.filter(it => Math.hypot((it.x - q.x) * LW, (it.y - q.y) * LH) < it.r + 30).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
        if (!hit) { Audio.sfx.tick(); return; } items.splice(items.indexOf(hit), 1); spawn(); o.pts += hit.v; o.got++; pops.push({ x: hit.x * LW, y: hit.y * LH, e: hit.e, v: hit.v, p, t: 0 });
        Audio.sfx[hit.v < 0 ? 'bad' : hit.k === 'gold' ? 'star' : 'coin'](); vib(p, hit.v < 0 ? [250] : [40, 30, 60]); push();
      },
      botTick(p, dt) { const o = P.find(o => o.p === p); o.bt = (o.bt || rnd(1, 3)) - dt; const g = o.goal && items.includes(o.goal) ? o.goal : (o.goal = pick(items.filter(it => it.k !== 'rat'))); const q = p.pt || (p.pt = { x: .5, y: .5, on: true, m: 'cam' }); q.on = true; q.x = lerp(q.x, g.x, Math.min(1, dt * 2)); q.y = lerp(q.y, g.y, Math.min(1, dt * 2)); if (o.bt <= 0) { o.bt = rnd(1.2, 3); I.input(p, { a: 'btn' }); } },
      update(dt) {
        I.t += dt; el += dt; let moved = false;
        for (const it of items) { it.t += dt; if (it.vx || it.vy) { it.x += it.vx * dt; it.y += it.vy * dt; if (it.x < .1 || it.x > .9) it.vx *= -1; if (it.y < .15 || it.y > .85) it.vy *= -1; moved = true; } }
        if (moved && I.t - lastPush > .25) { lastPush = I.t; push(); }
        for (const q of pops) q.t += dt; for (let k = pops.length - 1; k >= 0; k--) if (pops[k].t > 1.2) pops.splice(k, 1);
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => P.find(o => o.p === p).pts); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.pts} Punkte · ${o.got} gefangen`); const best = P.slice().sort((a, b) => b.pts - a.pts)[0]; return { order, scores, records: [{ key: 'ghost', label: 'Geisterdosen (Punkte)', v: best.pts, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540, dist: 3000 }); MG.box(0, -10, 0, 2600, 10, 1500, { t: .86 });
        for (let x = -900; x <= 900; x += 150) MG.box(x, 0, 0, 3, .6, 1400, { t: .76, noCast: true }); for (let z = -500; z <= 500; z += 150) MG.box(0, 0, z, 2400, .6, 3, { t: .76, noCast: true });
        R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, 120, 8, 120), { t: .8 }); MG.cyl(0, 8, 0, 18, 60, { t: .7 });
        for (const [x, z] of [[-700, -330], [690, 320], [-640, 340], [720, -300]]) { MG.cyl(x, 0, z, 10, 40, { t: .6 }); MG.ball(x, 70, z, 60, { tint: [.82, .86, .78, 1] }); }
        return MG.env(cam, [], { sunDir: [-.3, -1, -.3] });
      },
      hud(c) {
        MG.chips(c, players, p => `${P.find(o => o.p === p).pts} P`); MG.timer(c, DUR - el, DUR);
        for (const p of players) { const q = MG.ptScreen(p); if (q && p.pt && p.pt.on) MG.cursor(c, p, q[0], q[1], { r: 20, hint: false }); }
        for (const q of pops) { c.globalAlpha = 1 - q.t / 1.2; c.font = '56px serif'; c.textAlign = 'center'; c.fillText(q.e, q.x, q.y - q.t * 80); G.text(c, (q.v > 0 ? '+' : '') + q.v + ' ' + q.p.name, q.x, q.y + 40 - q.t * 80, 26, q.v > 0 ? '#1c1b1a' : '#d9343f', 'center', 'rgba(255,255,255,.9)'); c.globalAlpha = 1; }
        G.t(c, 'Hier ist nichts zu sehen. Schau durch dein Handy. 📷', LW / 2, LH - 36, 22, '#6b6862', 'center');
      }
    };
    return I;
  }
});

/* ---------- Tauben-Safari (Duck-Hunt style: pigeons cross the tablet, aim with camera / pointer, snap a photo) ---------- */
MG.reg({
  id: 'safari', name: 'Tauben-Safari', icon: '📸', tag: 'Zielen · Knipsen · wie Duck Hunt', minP: 2, ctrl: 'point', gest: ['point'],
  story: 'Der Hit-Bote sucht das Taubenfoto des Jahres. Über den Tisch fliegen Tauben, eine goldene und leider auch Möwen. Möwen will keiner sehen.',
  howto: 'Am besten mit 📷 KAMERA: Handy aufs Tablet richten, Fadenkreuz auf eine Taube, A = Foto. Geht auch mit ZEIGEN oder TOUCH. Taube +1, goldene Taube +3, Möwe −1. Nach drei Fotos kurz Film wechseln.',
  create(players) {
    const DUR = 50, W = 1900, D = 1060; const n = players.length; let el = 0, id = 0;
    const birds = []; const spawn = () => { const side = irnd(0, 3); const k = Math.random() < .1 ? 'gold' : Math.random() < .2 ? 'gull' : 'pigeon'; let x, z, a; if (side === 0) { x = -W / 2 - 60; z = rnd(-D / 3, D / 3); a = Math.PI / 2 + rnd(-.5, .5); } else if (side === 1) { x = W / 2 + 60; z = rnd(-D / 3, D / 3); a = -Math.PI / 2 + rnd(-.5, .5); } else if (side === 2) { z = -D / 2 - 60; x = rnd(-W / 3, W / 3); a = rnd(-.5, .5); } else { z = D / 2 + 60; x = rnd(-W / 3, W / 3); a = Math.PI + rnd(-.5, .5); } birds.push({ id: id++, k, x, z, a, sp: k === 'gold' ? 420 : rnd(220, 330), t: rnd(10), wob: rnd(TAU) }); };
    for (let k = 0; k < 4 + n; k++) spawn();
    const P = players.map(p => ({ p, pts: 0, film: 3, rl: 0, flash: 0, shots: 0, hits: 0 })); const pops = [];
    const scr = b => { const [x, y] = R3.project(b.x, 60, b.z); const tp = MG.toPt(x, y); return [tp.x * LW, tp.y * LH]; };
    function snap(o) {
      if (o.rl > 0) return; const q = MG.ptScreen(o.p); if (!q || !(o.p.pt && o.p.pt.on)) return; o.film--; o.shots++; o.flash = .15; Audio.sfx.click(); if (o.film <= 0) { o.rl = .9; HOST.pushUI(o.p); }
      const hit = birds.map(b => ({ b, d: Math.hypot(scr(b)[0] - q[0], scr(b)[1] - q[1]) })).filter(h => h.d < 70).sort((a, b) => a.d - b.d)[0]; if (!hit) return;
      const v = hit.b.k === 'gold' ? 3 : hit.b.k === 'gull' ? -1 : 1; o.pts += v; o.hits++; const [x, y] = scr(hit.b); pops.push({ x, y, v, p: o.p, t: 0 }); birds.splice(birds.indexOf(hit.b), 1); spawn(); Audio.sfx[v < 0 ? 'bad' : v > 1 ? 'star' : 'ding'](); vib(o.p, v < 0 ? [200] : [40, 30, 40]);
    }
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return MG.ptUI({ k: 'saf' + (o.rl > 0 ? 'r' : ''), label: o.rl > 0 ? 'Film wechseln …' : `📸 ${'●'.repeat(o.film)} · ${o.pts} Punkte`, btn: o.rl > 0 ? '…' : '📸', locked: o.rl > 0 }); },
      input(p, d) { if (d.a === 'btn') snap(P.find(o => o.p === p)); },
      botTick(p, dt) { const o = P.find(o => o.p === p); const g = o.goal && birds.includes(o.goal) ? o.goal : (o.goal = pick(birds.filter(b => b.k !== 'gull'))); if (!g) return; const [gx, gy] = scr(g); const q = p.pt || (p.pt = { x: .5, y: .5, on: true }); q.on = true; q.x = lerp(q.x, gx / LW, Math.min(1, dt * 4)); q.y = lerp(q.y, gy / LH, Math.min(1, dt * 4)); o.bt = (o.bt || .8) - dt; if (o.bt <= 0 && Math.hypot(q.x * LW - gx, q.y * LH - gy) < 40) { o.bt = rnd(.4, 1.2); snap(o); } },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of P) { o.flash -= dt; if (o.rl > 0) { o.rl -= dt; if (o.rl <= 0) { o.film = 3; HOST.pushUI(o.p); } } }
        for (const b of birds) { b.t += dt; b.a += Math.sin(b.t * 1.3 + b.wob) * dt * .6; b.x += Math.sin(b.a) * b.sp * dt; b.z += Math.cos(b.a) * b.sp * dt; }
        for (let k = birds.length - 1; k >= 0; k--) { const b = birds[k]; if (Math.abs(b.x) > W / 2 + 200 || Math.abs(b.z) > D / 2 + 200) { birds.splice(k, 1); spawn(); } }
        for (const q of pops) q.t += dt; for (let k = pops.length - 1; k >= 0; k--) if (pops[k].t > 1) pops.splice(k, 1);
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => P.find(o => o.p === p).pts); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.pts} Punkte · ${o.hits}/${o.shots} Fotos`); const best = P.slice().sort((a, b) => b.pts - a.pts)[0]; return { order, scores, records: [{ key: 'safari', label: 'Tauben-Safari (Punkte)', v: best.pts, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540, dist: 3000 }); MG.box(0, -10, 0, 2600, 10, 1500, { tint: [.8, .84, .76, 1] });
        for (let k = 0; k < 12; k++) { const x = ((k * 433) % 1700) - 850, z = ((k * 257) % 900) - 450; MG.cyl(x, 0, z, 10, 50, { t: .6 }); MG.ball(x, 90, z, 70 + (k % 3) * 15, { tint: [.78, .84, .74, 1] }); }
        for (const b of birds) { const fl = Math.sin(b.t * 18) * .7; const tint = b.k === 'gold' ? [1, .8, .25, 1] : b.k === 'gull' ? [.98, .98, .97, 1] : [.62, .64, .7, 1]; const S = b.k === 'gull' ? 1.6 : 1.3; const y = 160;
          R3.draw(PROPS.M.sphere, MG.m(b.x, y, b.z, b.a, 16 * S, 13 * S, 26 * S), { tint, emis: b.k === 'gold' ? [.4, .3, .05] : null }); MG.ball(b.x + Math.sin(b.a) * 24 * S, y + 6, b.z + Math.cos(b.a) * 24 * S, 10 * S, { tint: b.k === 'gull' ? [.98, .98, .97, 1] : [.5, .52, .58, 1] });
          for (const sd of [-1, 1]) R3.draw(PROPS.M.cube, MG.m(b.x + Math.cos(b.a) * sd * 24 * S, y + 4, b.z - Math.sin(b.a) * sd * 24 * S, b.a, 30 * S, 3, 18 * S, 0, sd * fl), { tint: b.k === 'gull' ? [.85, .86, .88, 1] : tint });
          R3.draw(PROPS.M.cyl, MG.m(b.x + 60, 1, b.z + 40, 0, 20 * S, 1, 26 * S), { tint: [.55, .58, .52, 1], noCast: true }); }
        return MG.env(cam, [], { sunDir: [-.3, -1, -.2] });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.pts} P · ${'●'.repeat(Math.max(0, o.film))}`; }); MG.timer(c, DUR - el, DUR);
        for (const o of P) { const q = MG.ptScreen(o.p); if (q && o.p.pt && o.p.pt.on) MG.cursor(c, o.p, q[0], q[1], { r: 30, fire: o.flash > 0, hint: false }); if (o.flash > 0 && q) { c.fillStyle = `rgba(255,255,255,${o.flash * 3})`; c.beginPath(); c.arc(q[0], q[1], 90, 0, TAU); c.fill(); } }
        for (const q of pops) G.text(c, (q.v > 0 ? '+' : '') + q.v, q.x, q.y - q.t * 70, 40, q.v > 0 ? '#1c1b1a' : '#d9343f', 'center', 'rgba(255,255,255,.9)');
      }
    };
    return I;
  }
});
