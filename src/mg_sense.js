/* ============ Sense games: touchpad, microphone (pitch + blowing) ============ */

/* ---------- Rampenlicht (touchpad: finger = position, stay in the shrinking spotlight) ---------- */
MG.reg({
  id: 'spot', name: 'Rampenlicht', icon: '🔦', tag: 'Handy zeigen · Bleib im Licht', minP: 2, ctrl: 'point', gest: ['point'],
  story: 'Ein Polizeihubschrauber kreist über dem Hitplatz und sucht „irgendwen“. Ihr wollt alle gefunden werden. Endlich Aufmerksamkeit.',
  howto: 'Zeig mit dem Handy auf den Platz: Deine Figur läuft dorthin, wo du hinzeigst. Bleib im Lichtkegel, er wandert und wird immer kleiner. A = Rempler: kurzer Sprint, der andere rausschubst. Jede Sekunde im Licht zählt. (Ohne Sensor: TOUCH, dann ist dein Finger die Figur.)',
  create(players) {
    const DUR = 40, W = 1400, D = 780; const n = players.length;
    const P = players.map((p, i) => ({ p, x: (i - (n - 1) / 2) * 160, z: 280, vx: 0, vz: 0, tx: null, tz: null, down: false, sec: 0, inL: false }));
    let el = 0; const S = { x: 0, z: 0, r: 300, tx: 0, tz: 0, rt: 0 };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return MG.ptUI({ k: 'spot', label: o.inL ? '🔦 IM LICHT!' : 'Ab ins Licht!', btn: '💥' }); },
      input(p, d) { const o = P.find(o => o.p === p); if (d.a === 'btn' && (o.dash || 0) <= -1.2 && o.tx != null) { o.dash = .22; const ax = o.tx - o.x, az = o.tz - o.z, a = Math.hypot(ax, az) || 1; o.vx = ax / a * 1500; o.vz = az / a * 1500; Audio.sfx.whoosh(); } },
      botTick(p, dt) { const o = P.find(o => o.p === p); o.bl = (o.bl || 0) - dt; if (o.bl <= 0) { o.bl = rnd(.15, .5); o.down = true; o.tx = S.x + rnd(-1, 1) * S.r * .6; o.tz = S.z + rnd(-1, 1) * S.r * .6; } },
      update(dt) {
        I.t += dt; el += dt; const k = el / DUR;
        S.r = lerp(320, 85, clamp(k, 0, 1)); S.rt -= dt; if (S.rt <= 0) { S.rt = rnd(1.2, 2.6); S.tx = rnd(-W / 2 + S.r, W / 2 - S.r); S.tz = rnd(-D / 2 + S.r * .6, D / 2 - S.r * .6); }
        const sp = 140 + k * 220; const dx = S.tx - S.x, dz = S.tz - S.z, dd = Math.hypot(dx, dz); if (dd > 1) { const m = Math.min(dd, sp * dt); S.x += dx / dd * m; S.z += dz / dd * m; }
        for (const o of P) {
          o.dash = (o.dash ?? -2) - dt; if (!o.p.bot) { const g = o.p.pt && o.p.pt.on ? MG.ptGround(o.p, 0) : null; if (g) { o.down = true; o.tx = clamp(g[0], -W / 2, W / 2); o.tz = clamp(g[2], -D / 2, D / 2); } else o.down = false; }
          if (o.dash > 0) { }
          else if (o.tx != null) { const ax = o.tx - o.x, az = o.tz - o.z; const a = Math.hypot(ax, az); const vmax = 820; const want = Math.min(vmax, a * 9); o.vx = lerp(o.vx, a > 1 ? ax / a * want : 0, Math.min(1, dt * 12)); o.vz = lerp(o.vz, a > 1 ? az / a * want : 0, Math.min(1, dt * 12)); }
          else { o.vx *= .9; o.vz *= .9; }
          o.x = clamp(o.x + o.vx * dt, -W / 2, W / 2); o.z = clamp(o.z + o.vz * dt, -D / 2, D / 2);
        }
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (MG.collide(P[i], P[j], 34, 34, P[i].dash > 0 || P[j].dash > 0 ? 3 : 1.6) > 300) { Audio.sfx.bump(); vib(P[i].p, [40]); vib(P[j].p, [40]); }
        for (const o of P) { const inL = Math.hypot(o.x - S.x, o.z - S.z) < S.r; if (inL) o.sec += dt; if (inL !== o.inL) { o.inL = inL; HOST.pushUI(o.p); if (inL) vib(o.p, [25]); } }
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => Math.round(P.find(o => o.p === p).sec * 10)); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.sec.toFixed(1)} s im Licht`); const best = P.slice().sort((a, b) => b.sec - a.sec)[0]; return { order, scores, records: [{ key: 'spot', label: 'Rampenlicht (s)', v: +best.sec.toFixed(1), p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 470 }); const L = [];
        MG.box(0, -20, 0, 2600, 20, 1700, { t: .42 }); MG.box(0, -1, 0, W + 80, 2, D + 80, { t: .6 });
        for (let x = -W / 2; x <= W / 2; x += 100) MG.box(x, 0, 0, 2, 1.2, D, { t: .5, noCast: true }); for (let z = -D / 2; z <= D / 2; z += 100) MG.box(0, 0, z, W, 1.2, 2, { t: .5, noCast: true });
        for (const [x, z, h] of [[-W / 2 - 160, -200, 260], [-W / 2 - 140, 250, 180], [W / 2 + 150, -260, 300], [W / 2 + 160, 200, 200], [-300, -D / 2 - 160, 240], [320, -D / 2 - 150, 340]]) MG.box(x, 0, z, 160, h, 140, { t: .5 });
        R3.draw(PROPS.M.cyl, MG.m(S.x, 1.5, S.z, 0, S.r, 1, S.r), { tint: [.95, .92, .82, 1], emis: [.12, .11, .08], noCast: true });
        R3.glow(PROPS.M.glowDisc, MG.m(S.x, 2, S.z, 0, S.r * 1.25), { tint: [1, .97, .85, .25] });
        L.push({ x: S.x, y: 260, z: S.z, r: S.r * 2, c: [1, .96, .85], i: 1.1 });
        const hx = S.x + Math.sin(I.t * .7) * 40, hz = S.z - 340; MG.box(hx, 620, hz, 90, 40, 46, { t: .3 }); MG.box(hx - 70, 630, hz, 80, 10, 10, { t: .3 }); R3.draw(PROPS.M.cube, MG.m(hx, 664, hz, I.t * 30, 260, 2, 12), { tint: [.2, .2, .2, 1], noCast: true });
        for (const o of P) { AV.draw(o.p.av, o.x, 0, o.z, 2.3, { t: I.t, ry: Math.atan2(o.vx, o.vz), mood: o.inL ? 'cheer' : Math.hypot(o.vx, o.vz) > 60 ? 'run' : 'idle', ph: I.t * 8, col: o.p.col, seed: o.p.seed }); MG.disc(o.x, 2.5, o.z, 38, MG.colA(o.p, o.inL ? .8 : .4)); }
        return MG.env(cam, L, { exposure: .85, sunCol: [.55, .53, .5], sky: [.6, .6, .62] });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.sec.toFixed(1)} s` + (o.inL ? ' 🔦' : ''); }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; for (const o of P) { const [x, y] = R3.project(o.x, 120, o.z); MG.label(c, o.p, x * s, y * s, o.down || o.p.bot ? '' : 'Handy zeigen!'); if (!o.p.bot) { const q = MG.ptScreen(o.p); if (q && o.p.pt.on) MG.cursor(c, o.p, q[0], q[1], { r: 16, name: false, hint: false }); } }
      }
    };
    return I;
  }
});

/* ---------- Ton halten (microphone pitch) ---------- */
MG.reg({
  id: 'sing', name: 'Ton halten', icon: '🎤', tag: 'Hören · Summen · Treffen', minP: 2, ctrl: 'mic', gest: ['sing'],
  story: 'Die Hit-Radio-Castingshow „Stimmt so“. Die Jury ist ein Stimmgerät aus dem Pfandautomaten. Es ist streng, aber es hört dir wenigstens zu.',
  howto: 'Erst „Mikro einschalten“ drücken. Jedes Handy spielt seinen EIGENEN Ton, die anderen summen etwas anderes. Halt dein Handy ans Ohr, merk dir deinen Ton und summ ihn, solange der Balken läuft. Lass dich nicht von den anderen rausbringen! Die Oktave ist egal. Drei Runden.',
  create(players) {
    const ROUNDS = 3, LISTEN = 2.2, SING = 4.2; const TONES = [[196, 'G'], [220, 'A'], [247, 'H'], [262, 'C'], [294, 'D'], [330, 'E']];
    const P = players.map(p => ({ p, round: 0, tot: 0, cur: 0, n: 0, hz: 0, acc: 0, last: [] })); let r = 0, phase = 'pre', pt = 0, tone = null, toneId = 0;
    const fold = (hz, o) => { const c = 1200 * Math.log2(hz / o.tone[0]); return ((c % 1200) + 1800) % 1200 - 600; };
    const nextRound = () => { r++; const pool = shuffle(TONES.slice()); tone = pool[0]; toneId++; phase = 'listen'; pt = 0; P.forEach((o, i) => { o.tone = pool[i % pool.length]; o.cur = 0; o.n = 0; o.hz = 0; o.acc = 0; }); players.forEach(p => HOST.pushUI(p)); };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'mic', k: 'sing' + r + phase, kick: `Ton ${Math.max(1, r)} von ${ROUNDS}`, label: phase === 'listen' ? `Dein Ton: ${o.tone[1]} – hör genau hin` : phase === 'sing' ? `Jetzt summen! Dein ${o.tone[1]}` : phase === 'post' ? `Treffer: ${Math.round(o.cur)} %` : 'Gleich geht es los', tone: o.tone ? o.tone[0] : 0, toneId: phase === 'listen' ? toneId : -1, toneDur: LISTEN - .3, locked: phase !== 'sing', sub: 'Die Oktave ist egal. Hauptsache, der Ton stimmt.' }; },
      input(p, d) { if (d.a !== 'mic' || phase !== 'sing') return; const o = P.find(o => o.p === p); o.hz = +d.hz || 0; },
      botTick(p, dt) { const o = P.find(o => o.p === p); if (phase !== 'sing') return; o.bj = o.bj ?? rnd(-.06, .06); o.hz = Math.random() < .12 ? 0 : o.tone[0] * (1 + o.bj + rnd(-.015, .015)) * (Math.random() < .3 ? 2 : 1); },
      start() { nextRound(); },
      update(dt) {
        I.t += dt; pt += dt;
        if (phase === 'listen' && pt > LISTEN) { phase = 'sing'; pt = 0; Audio.sfx.go(); players.forEach(p => { HOST.pushUI(p); vib(p, [60]); }); }
        else if (phase === 'sing') {
          for (const o of P) { o.n += dt; if (o.hz > 50) { const e = Math.abs(fold(o.hz, o)); o.acc = clamp(1 - e / 250, 0, 1); o.cur += o.acc * dt; } else o.acc = 0; o.last.push(o.hz > 50 ? fold(o.hz, o) : null); if (o.last.length > 90) o.last.shift(); }
          if (pt > SING) { phase = 'post'; pt = 0; P.forEach(o => { o.cur = o.cur / SING * 100; o.tot += o.cur; vib(o.p, o.cur > 60 ? [60, 40, 60] : [160]); }); players.forEach(p => HOST.pushUI(p)); Audio.sfx[P.some(o => o.cur > 60) ? 'star' : 'bad'](); }
        } else if (phase === 'post' && pt > 2.6) { if (r >= ROUNDS) I.done = true; else nextRound(); }
      },
      result() { const order = MG.rankBy(players, p => Math.round(P.find(o => o.p === p).tot)); const scores = {}; P.forEach(o => scores[o.p.id] = `${Math.round(o.tot / ROUNDS)} % Treffer`); const best = P.slice().sort((a, b) => b.tot - a.tot)[0]; return { order, scores, records: [{ key: 'sing', label: 'Ton halten (%)', v: Math.round(best.tot / ROUNDS), p: best.p }] }; },
      scene() { return studio(I, players, p => { const o = P.find(o => o.p === p); return phase === 'sing' ? (o.acc > .5 ? 'cheer' : 'phone') : phase === 'post' ? (o.cur > 60 ? 'cheer' : 'sad') : 'idle'; }, { screen: phase === 'sing' ? [.35, .3, .2] : [.2, .2, .24] }); },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${Math.round(o.tot)} P` + (phase === 'sing' ? ` · ${Math.round(o.acc * 100)} %` : ''); });
        const big = phase === 'listen' ? 'JEDER HÖRT SEINEN EIGENEN TON' : phase === 'sing' ? 'SUMMEN! JEDER SEINEN TON' : phase === 'post' ? 'AUSWERTUNG' : '';
        G.text(c, big, LW / 2, 170, 54, '#1c1b1a', 'center', 'rgba(255,253,248,.9)');
        if (phase === 'sing') { const w = 900, x0 = LW / 2 - w / 2; G.panel(c, x0 - 6, 210, w + 12, 18, 3); c.fillStyle = '#1c1b1a'; c.fillRect(x0, 214, w * clamp(pt / SING, 0, 1), 10); }
        // pitch lanes
        const n = P.length, lh = Math.min(70, 300 / n), y0 = 250; P.forEach((o, i) => { const y = y0 + i * (lh + 8), x0 = LW / 2 - 450; G.panel(c, x0, y, 900, lh, 4); c.strokeStyle = 'rgba(0,0,0,.25)'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x0, y + lh / 2); c.lineTo(x0 + 900, y + lh / 2); c.stroke(); c.setLineDash([]); c.strokeStyle = pRGBs(o.p.col, 48); c.lineWidth = 4; c.beginPath(); let on = false; o.last.forEach((v, k) => { if (v == null) { on = false; return; } const px = x0 + k / 90 * 900, py = y + lh / 2 - clamp(v, -300, 300) / 300 * (lh / 2 - 4); on ? c.lineTo(px, py) : c.moveTo(px, py); on = true; }); c.stroke(); G.t(c, o.p.name, x0 + 10, y + 16, 14, '#1c1b1a'); });
      }
    };
    return I;
  }
});

/* ---------- Rinnstein-Regatta (blow into the mic, or tap) ---------- */
MG.reg({
  id: 'blow', name: 'Rinnstein-Regatta', icon: '⛵', tag: 'Pusten! (oder tippen)', minP: 2, duel: true, ctrl: 'mic', gest: ['blow'],
  story: 'Nach dem Gewitter rauscht der Rinnstein. Jeder hat ein Papierschiff aus dem Hit-Boten gefaltet. Der Gulli am Ende ist das Ziel. Romantisch.',
  howto: 'Erst „Mikro einschalten“ drücken, dann ins Mikro pusten: Je kräftiger, desto schneller fährt dein Schiff. Ohne Mikro tippst du den Knopf. Wer zuerst am Gulli ist, gewinnt.',
  create(players) {
    const LEN = 1500, DUR = 30; const n = players.length;
    const B = players.map((p, i) => ({ p, x: 0, v: 0, lvl: 0, fin: 0, lane: i, wob: rnd(TAU) })); let el = 0, finN = 0, started = false;
    const I = {
      t: 0, done: false,
      ui(p) { const b = B.find(b => b.p === p); return { type: 'mic', k: 'blow' + (b.fin ? 'f' : ''), kick: 'Rinnstein-Regatta', label: b.fin ? `Im Gulli! Platz ${b.fin}` : 'PUSTEN!', tap: b.fin ? '' : 'TIPPEN', locked: !!b.fin, auto: true, sub: 'Pusten oder tippen' }; },
      input(p, d) { const b = B.find(b => b.p === p); if (!started || b.fin) return; if (d.a === 'mic') b.lvl = clamp(+d.lvl || 0, 0, 1); if (d.a === 'tap') b.v += 9; },
      botTick(p, dt) { const b = B.find(b => b.p === p); b.bp = (b.bp || 0) - dt; if (b.bp <= 0) { b.bp = rnd(.3, 1.2); b.bl = Math.random() < .2 ? rnd(0, .2) : rnd(.45, .85); } b.lvl = b.bl || 0; },
      start() { started = true; },
      update(dt) {
        I.t += dt; if (!started) return; el += dt;
        for (const b of B) { if (b.fin) { b.v *= .9; continue; } const push = b.lvl > .08 ? Math.pow(b.lvl, 1.3) * 260 : 0; b.v += push * dt; b.v *= Math.pow(.4, dt); b.v = Math.min(b.v, 150); b.x += (b.v + 8) * dt; if (b.x >= LEN) { b.x = LEN; b.fin = ++finN; b.time = el; Audio.sfx.splash(); vib(b.p, [100, 50, 200]); HOST.pushUI(b.p); } }
        if (finN >= n || el > DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const b = B.find(b => b.p === p); return b.fin ? 1e6 - b.fin : Math.round(b.x); }); const scores = {}; B.forEach(b => scores[b.p.id] = b.fin ? `${b.time.toFixed(2)} s` : `${Math.round(b.x / LEN * 100)} % geschafft`); const w = B.find(b => b.fin === 1); return { order, scores, records: w ? [{ key: 'blow', label: 'Rinnstein-Regatta', v: +w.time.toFixed(2), p: w.p, low: true }] : [] }; },
      scene() {
        const lw = 120, Wd = n * lw; const lead = Math.max(...B.map(b => b.x)); const cx = clamp(lead - LEN / 2 + 100, -LEN / 2 + 300, LEN / 2 - 200);
        const cam = R3.orthoCam({ target: [cx, 0, 0], yaw: -.4, pitch: .6, size: 270 }); const L = [];
        MG.box(0, -40, 0, LEN + 1600, 26, Wd + 900, { t: .55 });
        for (let k = 0; k < n; k++) { const z = (k - (n - 1) / 2) * lw; MG.box(0, -14, z, LEN + 1400, 4, lw - 22, { tint: [.45, .62, .78, 1] }); MG.box(0, -14, z - lw / 2 + 5, LEN + 1400, 20, 10, { t: .85 }); }
        MG.box(0, -14, Wd / 2 + 5, LEN + 1400, 20, 10, { t: .85 }); MG.box(0, 0, -Wd / 2 - 120, LEN + 1400, 22, 220, { t: .78 }); MG.box(0, 0, Wd / 2 + 110, LEN + 1400, 30, 200, { t: .7 });
        for (let x = -LEN / 2 - 600; x < LEN / 2 + 700; x += 160) for (let k = 0; k < n; k++) { const z = (k - (n - 1) / 2) * lw; MG.box(x + ((I.t * 60 + k * 37) % 160), -9.5, z + Math.sin(x + k) * 20, 30, .5, 3, { t: .92, noCast: true }); }
        const gx = LEN / 2 + 40; MG.box(gx, -9, 0, 70, 2, Wd - 10, { t: .2 }); for (let k = -3; k <= 3; k++) MG.box(gx + k * 10, -7.5, 0, 4, 1, Wd - 10, { t: .45, noCast: true });
        for (let x = -LEN / 2 - 500; x < LEN / 2 + 600; x += 260) { const h = 160 + (Math.sin(x * 7.3) + 1) * 110; MG.box(x, 0, -Wd / 2 - 330, 230, h, 180, { t: .62 + Math.sin(x) * .1 }); }
        for (const b of B) {
          const z = (b.lane - (n - 1) / 2) * lw; const x = b.x - LEN / 2; const bob = Math.sin(I.t * 4 + b.wob) * 1.5; const pc = MG.pastel(b.p, .55); const tilt = clamp(b.v / 300, 0, 1) * .15;
          MG.box(x, -9 + bob, z, 110, 16, 48, { tint: [.97, .96, .92, 1] }); R3.draw(PROPS.M.cube, MG.m(x, 16 + bob, z, 0, 62, 48, 3, 0, -tilt), { tint: pc }); R3.draw(PROPS.M.cube, MG.m(x - 30, 8 + bob, z, 0, 3, 28, 42, 0, .5), { tint: [.95, .94, .9, 1] }); R3.draw(PROPS.M.cube, MG.m(x + 30, 8 + bob, z, 0, 3, 28, 42, 0, -.5), { tint: [.95, .94, .9, 1] });
          AV.draw(b.p.av, x + 4, 6 + bob, z + 14, .85, { t: I.t, ry: Math.PI / 2, mood: b.fin ? 'cheer' : 'idle', col: b.p.col, seed: b.p.seed });
          if (b.lvl > .08 && !b.fin) for (let k = 0; k < 3; k++) { const u = (I.t * 3 + k / 3) % 1; R3.glow(PROPS.M.sphere, MG.m(x - 50 - u * 60, 20 + bob, z + Math.sin(k * 3 + I.t) * 8, 0, 4 + u * 6), { tint: [1, 1, 1, (1 - u) * .7 * b.lvl] }); }
        }
        return MG.env(cam, L, { shadowCenter: [cx, 0, 0], shadowR: 800 });
      },
      hud(c) {
        MG.chips(c, players, p => { const b = B.find(b => b.p === p); return b.fin ? `GULLI ${b.fin}.` : Math.round(b.x / LEN * 100) + ' %'; }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; for (const b of B) { const z = (b.lane - (n - 1) / 2) * 120; const [x, y] = R3.project(b.x - LEN / 2, 60, z); MG.label(c, b.p, x * s, y * s, b.fin ? '' : b.lvl > .08 ? '💨'.repeat(1 + Math.round(b.lvl * 2)) : ''); }
      }
    };
    return I;
  }
});


/* ---------- Containern (dig tunnels through a screen full of trash, find hidden stuff) ---------- */
MG.reg({
  id: 'dig', name: 'Containern', icon: '🗑️', tag: 'Graben · Hämmern · Schätze finden', minP: 2, ctrl: 'stick', gest: ['dig'],
  story: 'Der Wertstoffhof hat geöffnet. Also, eigentlich nicht. Ihr seid trotzdem drin. Irgendwo zwischen Pizzakartons und Sperrmüll liegen Pfanddosen, goldene Dosen und ein paar Ratten.',
  howto: 'Stick: laufen und Richtung wählen. GRABEN so schnell wie möglich hämmern: So frisst du dich durch den Müll vor dir. Im Müll stecken Dosen (+1), goldene Dosen (+5, glitzern manchmal), Turbo-Schaufeln, Böller und Ratten. Gegrabene Tunnel kann jeder benutzen.',
  create(players) {
    const DUR = 50, CS = 40, GX = 44, GZ = 24, W = GX * CS, D = GZ * CS; const n = players.length; const N = GX * GZ;
    const cell = new Uint8Array(N), hp = new Uint8Array(N), own = new Int8Array(N).fill(-1), item = new Array(N).fill(null);
    const id = (gx, gz) => gz * GX + gx, wx = gx => -W / 2 + (gx + .5) * CS, wz = gz => -D / 2 + (gz + .5) * CS, gxOf = x => Math.floor((x + W / 2) / CS), gzOf = z => Math.floor((z + D / 2) / CS);
    const s1 = rnd(10), s2 = rnd(10);
    for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) { const i = id(gx, gz); if (gx === 0 || gz === 0 || gx === GX - 1 || gz === GZ - 1) { cell[i] = 9; continue; } const v = Math.sin(gx * .37 + gz * .21 + s1) * Math.cos(gz * .43 - gx * .13 + s2) + rnd(-.5, .5); cell[i] = v > .6 ? 3 : v > -.1 ? 2 : 1; hp[i] = cell[i]; }
    const STARTS = [[2, 2], [GX - 3, GZ - 3], [GX - 3, 2], [2, GZ - 3], [GX >> 1, 2], [GX >> 1, GZ - 3], [2, GZ >> 1], [GX - 3, GZ >> 1]];
    const P = players.map((p, k) => { const [sx, sz] = STARTS[k]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const i = id(sx + a, sz + b); if (cell[i] !== 9) { cell[i] = 0; own[i] = k; } } return { p, k, x: wx(sx), z: wz(sz), fx: sx < GX / 2 ? 1 : -1, fz: 0, pts: 0, stun: 0, pow: 0, cd: 0, dug: 0, swing: 0, gold: 0 }; });
    const solids = []; for (let i = 0; i < N; i++) if (cell[i] && cell[i] !== 9) solids.push(i);
    const far = i => P.every(o => Math.hypot(wx(i % GX) - o.x, wz(Math.floor(i / GX)) - o.z) > 140);
    const put = (k, cnt) => { for (let c = 0, guard = 0; c < cnt && guard < 3000; guard++) { const i = pick(solids); if (!item[i] && far(i)) { item[i] = k; c++; } } };
    put('can', n * 9 + 6); put('gold', 3 + (n > 4 ? 1 : 0)); put('rat', n + 2); put('shovel', 3); put('boom', 4);
    let el = 0, mesh = null, dirty = true, rb = 0; const debris = [], pops = [];
    const solidAt = (x, z) => { const gx = gxOf(x), gz = gzOf(z); if (gx < 0 || gz < 0 || gx >= GX || gz >= GZ) return true; return cell[id(gx, gz)] !== 0; };
    const free = (x, z, r = 13) => !solidAt(x - r, z - r) && !solidAt(x + r, z - r) && !solidAt(x - r, z + r) && !solidAt(x + r, z + r);
    const proj = (x, z) => { const [a, b] = R3.project(x, 40, z); const s = LW / R3.cw; return [a * s, b * s]; };
    function reveal(o, i) {
      const k = item[i]; item[i] = null; if (!k) return; const [fx, fy] = proj(wx(i % GX), wz(Math.floor(i / GX))); pops.push({ k, x: wx(i % GX), z: wz(Math.floor(i / GX)), t: 0 });
      if (k === 'can') { o.pts += 1; Audio.sfx.coin(); FX.float(fx, fy, '+1 🥫', '#1c1b1a', 26); }
      if (k === 'gold') { o.pts += 5; o.gold++; Audio.sfx.star(); vib(o.p, [60, 30, 60, 30, 160]); FX.float(fx, fy, '+5 GOLD!', '#b07a00', 40); HOST.shake(.15); }
      if (k === 'rat') { o.stun = 1.4; Audio.sfx.bad(); vib(o.p, [250, 60, 250]); FX.float(fx, fy, '🐀 Ratte!', '#1c1b1a', 30); HOST.pushUI(o.p); }
      if (k === 'shovel') { o.pow = 6; Audio.sfx.power(); vib(o.p, [40, 30, 40]); FX.float(fx, fy, 'TURBO-SCHAUFEL', '#1c1b1a', 30); HOST.pushUI(o.p); }
      if (k === 'boom') { Audio.sfx.boom(); HOST.shake(.35); FX.float(fx, fy, 'BÖLLER!', '#d9343f', 40); const gx = i % GX, gz = Math.floor(i / GX); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (a * a + b * b > 5) continue; const j = id(gx + a, gz + b); if (gx + a <= 0 || gz + b <= 0 || gx + a >= GX - 1 || gz + b >= GZ - 1) continue; if (cell[j] && cell[j] !== 9) { cell[j] = 0; own[j] = o.k; burst(j, 3); reveal(o, j); } } for (const q of P) if (q !== o && Math.hypot(q.x - wx(gx), q.z - wz(gz)) < 110) { q.stun = 1; HOST.pushUI(q.p); } }
    }
    function burst(i, m = 1) { const x = wx(i % GX), z = wz(Math.floor(i / GX)); const c = [[.93, .92, .88], [.82, .74, .6], [.66, .68, .7]][Math.max(0, (cell[i] || 1) - 1)] || [.8, .8, .8]; for (let k = 0; k < 4 * m; k++) debris.push({ x, z, y: 20, vx: rnd(-160, 160), vz: rnd(-160, 160), vy: rnd(120, 320), t: 0, c }); if (debris.length > 160) debris.splice(0, debris.length - 160); }
    function dig(o) {
      if (o.stun > 0 || o.cd > 0) return; o.cd = .05; o.swing = .12;
      let i = -1; for (const k of [.6, 1.1]) { const gx = gxOf(o.x + o.fx * CS * k), gz = gzOf(o.z + o.fz * CS * k); if (gx < 0 || gz < 0 || gx >= GX || gz >= GZ) return; const j = id(gx, gz); if (cell[j]) { i = j; break; } }
      if (i < 0 || cell[i] === 9) return; const pw = o.pow > 0 ? 2 : 1; hp[i] = Math.max(0, hp[i] - pw); burst(i, 1); Audio.sfx[hp[i] ? 'tick' : 'pop']();
      if (!hp[i]) { cell[i] = 0; own[i] = o.k; o.dug++; dirty = true; reveal(o, i); if (!o.p.bot) vib(o.p, [12]); }
    }
    function rebuild() {
      if (mesh) R3.free(mesh); const g = new GB();
      for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) {
        const i = id(gx, gz), t = cell[i], x = wx(gx), z = wz(gz), h0 = (((gx * 73856093) ^ (gz * 19349663)) >>> 0) % 7 * 1.3;
        if (t === 9) { g.gray(.62); g.box(x, 0, z, CS, 54, CS, { faces: 'tnsew' }); }
        else if (t) { const H = [0, 22, 30, 40][t] + h0 - (t - hp[i]) * 7; const col = [[.95, .94, .9], [.86, .8, .7], [.72, .74, .76]][t - 1]; g.color(...col, 0); g.box(x, 0, z, CS, H, CS, { faces: 'tnsew' }); if (t === 2) { g.color(col[0] * .9, col[1] * .9, col[2] * .9, 0); g.box(x, H, z, CS * .7, 1, 5, { faces: 't' }); } if (t === 3 && (gx + gz) % 3 === 0) { g.gray(.55); g.box(x + 6, H, z - 4, 14, 6, 10, { faces: 'tnsew' }); } }
        else if (own[i] >= 0) { const c = pRGB(P[own[i]].p.col, 58, 45); g.color(c[0] * .75, c[1] * .75, c[2] * .75, 0); g.box(x, 0, z, CS, .6, CS, { faces: 't' }); }
      }
      mesh = R3.mesh(g); dirty = false;
    }
    const I = {
      t: 0, done: false, _P: P,
      ui(p) { const o = P.find(o => o.p === p); return MG.padUI('stick', { k: 'dig' + (o.stun > 0 ? 's' : '') + (o.pow > 0 ? 'p' : ''), label: o.stun > 0 ? '🐀 Kurz benommen …' : o.pow > 0 ? 'TURBO-SCHAUFEL! Hämmern!' : 'Graben! Hämmern!', btnA: '⛏ GRABEN' }); },
      input(p, d) { if (d.a === 'btn') dig(P.find(o => o.p === p)); },
      botTick(p, dt) {
        const o = P.find(o => o.p === p); if (!o.goal || o.gt <= 0 || !item[o.goal]) { o.gt = rnd(3, 6); let best = null, bd = 1e9; for (let i = 0; i < N; i++) if (item[i] && item[i] !== 'rat') { const d = Math.hypot(wx(i % GX) - o.x, wz(Math.floor(i / GX)) - o.z) + rnd(0, 260); if (d < bd) { bd = d; best = i; } } o.goal = best; }
        o.gt -= dt; if (o.goal == null) { p.ax = { x: 0, y: 0, f: 0, b: 0 }; return; } const dx = wx(o.goal % GX) - o.x, dz = wz(Math.floor(o.goal / GX)) - o.z;
        const ax = Math.abs(dx) > Math.abs(dz) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dz) }; p.ax = { x: ax.x, y: ax.y, f: 0, b: 0 }; o.bm = (o.bm || 0) - dt; if (o.bm <= 0) { o.bm = rnd(.11, .2); dig(o); }
      },
      update(dt) {
        I.t += dt; el += dt; rb -= dt; if (dirty && rb <= 0) { rebuild(); rb = .08; }
        for (const o of P) {
          o.cd -= dt; o.swing -= dt; if (o.pow > 0) { o.pow -= dt; if (o.pow <= 0) HOST.pushUI(o.p); } if (o.stun > 0) { o.stun -= dt; if (o.stun <= 0) HOST.pushUI(o.p); continue; }
          const ax = o.p.ax || { x: 0, y: 0 }; let mx = ax.x || 0, mz = ax.y || 0; const l = Math.hypot(mx, mz); if (l > .3) { if (Math.abs(mx) > Math.abs(mz)) { o.fx = Math.sign(mx); o.fz = 0; } else { o.fx = 0; o.fz = Math.sign(mz); } }
          if (l > 1) { mx /= l; mz /= l; } const sp = 230 * dt; const nx = o.x + mx * sp, nz = o.z + mz * sp;
          if (free(nx, o.z)) o.x = nx; else if (l > .3 && Math.abs(mz) < .4) { const cz = wz(gzOf(o.z)); if (Math.abs(cz - o.z) > 1 && free(nx, o.z + Math.sign(cz - o.z) * Math.min(Math.abs(cz - o.z), sp))) o.z += Math.sign(cz - o.z) * Math.min(Math.abs(cz - o.z), sp); }
          if (free(o.x, nz)) o.z = nz; else if (l > .3 && Math.abs(mx) < .4) { const cx = wx(gxOf(o.x)); if (Math.abs(cx - o.x) > 1 && free(o.x + Math.sign(cx - o.x) * Math.min(Math.abs(cx - o.x), sp), o.z)) o.x += Math.sign(cx - o.x) * Math.min(Math.abs(cx - o.x), sp); }
          o.mv = l > .2;
        }
        for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { const A = P[a], B = P[b]; const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz); if (d < 24 && d > .01) { const k = (24 - d) / 2; if (free(A.x - dx / d * k, A.z - dz / d * k)) { A.x -= dx / d * k; A.z -= dz / d * k; } if (free(B.x + dx / d * k, B.z + dz / d * k)) { B.x += dx / d * k; B.z += dz / d * k; } } }
        for (const d of debris) { d.t += dt; d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt; d.vy -= 900 * dt; if (d.y < 2) { d.y = 2; d.vy *= -.3; d.vx *= .6; d.vz *= .6; } } for (let k = debris.length - 1; k >= 0; k--) if (debris[k].t > .9) debris.splice(k, 1); for (const q of pops) q.t += dt; for (let k = pops.length - 1; k >= 0; k--) if (pops[k].t > .9) pops.splice(k, 1);
        if (el >= DUR) { I.done = true; if (mesh) { R3.free(mesh); mesh = null; } }
      },
      result() { const order = MG.rankBy(players, p => { const o = P.find(o => o.p === p); return o.pts * 100 + o.dug; }); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.pts} Punkte · ${o.gold}× Gold · ${o.dug} Felder`); const best = P.slice().sort((a, b) => b.pts - a.pts)[0]; return { order, scores, records: [{ key: 'dig', label: 'Containern (Punkte)', v: best.pts, p: best.p }] }; },
      scene() {
        if (dirty && !mesh) rebuild(); const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 505 }); const L = [];
        MG.box(0, -30, 0, W + 900, 30, D + 700, { t: .7 }); MG.box(0, -1, 0, W, 1, D, { t: .4 });
        if (mesh) R3.draw(mesh, null, {});
        for (let i = 0; i < N; i++) if (item[i] === 'gold' && Math.sin(I.t * 2.2 + i) > .93) { R3.glow(PROPS.M.star, MG.m(wx(i % GX), 50, wz(Math.floor(i / GX)), I.t * 3, 14), { tint: [1, .85, .3, .9] }); }
        for (const d of debris) MG.box(d.x, d.y, d.z, 6, 4, 6, { tint: [...d.c, 1], noCast: true });
        for (const q of pops) { const y = 30 + Math.sin(q.t / .9 * Math.PI) * 90; const kd = { can: 'can', gold: 'gold', shovel: 'box', boom: 'cola', rat: null }[q.k]; if (kd) MG.prop(kd, q.x, y, q.z, 2, { noCast: true }); else { MG.ball(q.x, y, q.z, 12, { t: .4 }); MG.ball(q.x + 10, y + 4, q.z, 6, { t: .4 }); } }
        for (const o of P) {
          const ry = Math.atan2(o.fx, o.fz); const sh = o.stun > 0 ? Math.sin(I.t * 40) * 3 : 0;
          AV.draw(o.p.av, o.x + sh, 0, o.z, 1.45, { t: I.t, ry, mood: o.stun > 0 ? 'sad' : o.swing > 0 ? 'punch' : o.mv ? 'run' : 'idle', ph: I.t * 12, col: o.p.col, seed: o.p.seed });
          R3.draw(PROPS.M.cube, MG.m(o.x + o.fx * 22, 18 + (o.swing > 0 ? 6 : 0), o.z + o.fz * 22, ry, 4, 4, 26, o.swing > 0 ? -.6 : .3), { tint: o.pow > 0 ? [1, .8, .2, 1] : [.4, .4, .42, 1], emis: o.pow > 0 ? [.4, .3, 0] : null, noCast: true });
          MG.disc(o.x, 1.5, o.z, 30, MG.colA(o.p, .9)); L.push({ x: o.x, y: 70, z: o.z, r: 150, c: MG.col(o.p), i: .6 });
        }
        return MG.env(cam, L, { sunDir: [-.35, -1, -.55], shadowCenter: [0, 0, 0], shadowR: 1100 });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.pts} P` + (o.pow > 0 ? ' ⚡' : '') + (o.stun > 0 ? ' 🐀' : ''); }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; for (const o of P) { const [x, y] = R3.project(o.x, 80, o.z); MG.label(c, o.p, x * s, y * s); }
      }
    };
    return I;
  }
});

/* ---------- Stadttaube (top-down; tilt = turn left/right relative to your bird + climb/dive) ---------- */
MG.reg({
  id: 'pigeon', name: 'Stadttaube', icon: '🐦', tag: 'Kippen = Richtung · HOCH halten = steigen', minP: 2, ctrl: 'tilt', gest: ['fly'],
  story: 'Ihr seid Stadttauben über dem Hitplatz. Oben schweben die Ringe der Hit-Taubenliga, unten liegen Pommes und Krümel. Und irgendwo kreist eine Möwe.',
  howto: 'Halt das Handy flach wie ein Tablett und kipp es in die Richtung, in die deine Taube fliegen soll (von deinem Platz am Tisch aus gesehen). HOCH gedrückt halten = steigen, loslassen = sinken. Ringe gibt es nur hoch oben (Taube groß), Krümel nur unten am Boden. Gold zählt 3. Die Möwe klaut dir Punkte. Ohne Sensor: Finger auf das Feld und ziehen.',
  create(players) {
    const DUR = 50, W = 1800, D = 1000; const n = players.length;
    const P = players.map((p, i) => { const a = i / n * TAU; return { p, i, x: Math.cos(a) * 300, z: Math.sin(a) * 200, h: Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI / 2, alt: .5, va: 0, pts: 0, gold: 0, stun: 0, flap: rnd(TAU), turn: 0 }; });
    const wrap = (v, L) => ((v + L / 2) % L + L) % L - L / 2;
    const items = []; const spawn = (k) => { const gold = k === 'ring' && Math.random() < .2; items.push({ k, gold, x: rnd(-W / 2 + 80, W / 2 - 80), z: rnd(-D / 2 + 80, D / 2 - 80), t: 0 }); };
    for (let k = 0; k < 7; k++) spawn('ring'); for (let k = 0; k < 9; k++) spawn('crumb');
    const gull = { x: 0, z: -D / 2 - 200, h: 0, t: 0, cd: 0 };
    let el = 0;
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'tilt', k: 'pg' + (o.stun > 0 ? 's' : ''), label: o.stun > 0 ? '💫 Die Möwe!' : `${o.pts} Punkte`, hint: 'Kippen = Richtung', btnA: '▲ HOCH' }; },
      input() { },
      botTick(p, dt) {
        const o = P.find(o => o.p === p); if (!o.goal || !items.includes(o.goal)) o.goal = items.slice().sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[irnd(0, 2)];
        const g = o.goal; const dx = g.x - o.x, dz = g.z - o.z, d = Math.hypot(dx, dz) || 1; const ta = g.k === 'ring' ? .9 : .1;
        p.ax = { x: dx / d, y: dz / d, f: o.alt < ta ? 1 : 0, b: 0 };
      },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of P) {
          o.flap += dt * (o.va > .05 ? 26 : 10); const ax = o.p.ax || { x: 0, y: 0 };
          const mag = Math.min(1, Math.hypot(ax.x || 0, ax.y || 0));
          if (o.stun > 0) { o.stun -= dt; o.h += 6 * dt; if (o.stun <= 0) HOST.pushUI(o.p); } else if (mag > .15) { const want = Math.atan2(ax.x, ax.y); const da = ((want - o.h + Math.PI * 3) % TAU) - Math.PI; o.h += clamp(da, -4.5 * dt, 4.5 * dt); }
          o.va = lerp(o.va, o.stun > 0 ? -.6 : ax.f ? 1 : -.75, Math.min(1, dt * 6)); o.alt = clamp(o.alt + o.va * dt, 0, 1);
          const sp = 240 + mag * 200; o.x = wrap(o.x + Math.sin(o.h) * sp * dt, W); o.z = wrap(o.z + Math.cos(o.h) * sp * dt, D);
          for (let k = items.length - 1; k >= 0; k--) { const it = items[k]; const ok = it.k === 'ring' ? o.alt > .7 : o.alt < .3; if (ok && Math.hypot(it.x - o.x, it.z - o.z) < (it.k === 'ring' ? 62 : 46)) { const v = it.gold ? 3 : 1; o.pts += v; if (it.gold) o.gold++; items.splice(k, 1); spawn(it.k); Audio.sfx[it.gold ? 'star' : it.k === 'ring' ? 'ding' : 'coin'](); if (!o.p.bot) vib(o.p, it.gold ? [40, 30, 80] : [25]); HOST.pushUI(o.p); } }
        }
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const A = P[a], B = P[b]; if (Math.abs(A.alt - B.alt) > .25) continue; const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz); if (d < 50 && d > .01) { const k = (50 - d) / 2; A.x -= dx / d * k; A.z -= dz / d * k; B.x += dx / d * k; B.z += dz / d * k; } }
        // gull hunts whoever leads, flies at mid altitude
        gull.t += dt; gull.cd -= dt; if (el > 8) { const lead = P.slice().sort((a, b) => b.pts - a.pts)[0]; const want = Math.atan2(lead.x - gull.x, lead.z - gull.z); const da = ((want - gull.h + Math.PI * 3) % TAU) - Math.PI; gull.h += clamp(da, -1.6 * dt, 1.6 * dt); gull.x += Math.sin(gull.h) * 300 * dt; gull.z += Math.cos(gull.h) * 300 * dt;
          for (const o of P) if (gull.cd <= 0 && o.stun <= 0 && Math.abs(o.alt - .5) < .3 && Math.hypot(o.x - gull.x, o.z - gull.z) < 60) { gull.cd = 2; o.stun = 1.2; o.pts = Math.max(0, o.pts - 2); Audio.sfx.bad(); vib(o.p, [250]); HOST.pushUI(o.p); FX.float(LW / 2, 220, `Möwe klaut ${o.p.name} zwei Punkte!`, '#1c1b1a', 32); } }
        for (const it of items) it.t += dt;
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => P.find(o => o.p === p).pts); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.pts} Punkte · ${o.gold}× Gold`); const best = P.slice().sort((a, b) => b.pts - a.pts)[0]; return { order, scores, records: [{ key: 'pigeon', label: 'Stadttaube (Punkte)', v: best.pts, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540, dist: 3000 }); const L = [];
        MG.box(0, -10, 0, W + 800, 10, D + 600, { t: .78 });
        for (const x of [-W / 2 + 300, 0, W / 2 - 300]) MG.box(x, 0, 0, 70, .6, D + 400, { t: .62, noCast: true }); for (const z of [-D / 4, D / 4]) MG.box(0, 0, z, W + 400, .6, 70, { t: .62, noCast: true });
        for (let k = 0; k < 14; k++) { const x = ((k * 397) % 1600) - 800, z = ((k * 211) % 900) - 450; if (Math.abs(x) < 120 && Math.abs(z) < 120) continue; MG.box(x + 150, 0, z + 120, 140 + (k % 3) * 30, 40 + (k % 4) * 20, 110, { t: .9, cham: true }); }
        R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, 170, 2, 170), { tint: [.8, .86, .78, 1], noCast: true });
        for (const it of items) {
          if (it.k === 'ring') { const y = 230, bob = Math.sin(it.t * 2 + it.x) * 6; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + it.t * .5; R3.draw(PROPS.M.cubeC, MG.m(it.x + Math.cos(a) * 52, y + bob, it.z + Math.sin(a) * 52, -a, 12, 12, 23), { tint: it.gold ? [1, .82, .3, 1] : [.97, .96, .93, 1], emis: it.gold ? [.4, .3, .05] : [.05, .05, .05] }); } }
          else { for (let k = 0; k < 3; k++) MG.box(it.x + Math.cos(k * 2.1) * 12, 1, it.z + Math.sin(k * 2.1) * 12, 16, 5, 6, { tint: [.96, .82, .45, 1], ry: k, noCast: true }); R3.glow(PROPS.M.ring, MG.m(it.x, 2, it.z, 0, 34 + Math.sin(it.t * 4) * 3), { tint: [1, .85, .4, .5] }); }
        }
        const bird = (x, z, h, alt, tint, wingT, fl, sc = 1) => { const y = 20 + alt * 300, S = (1 + alt * .7) * sc; R3.draw(PROPS.M.sphere, MG.m(x, y, z, h, 18 * S, 14 * S, 28 * S), { tint }); MG.ball(x + Math.sin(h) * 24 * S, y + 6 * S, z + Math.cos(h) * 24 * S, 11 * S, { tint: [.6, .62, .66, 1] }); for (const sd of [-1, 1]) R3.draw(PROPS.M.cube, MG.m(x + Math.cos(h) * sd * 26 * S, y + 4, z - Math.sin(h) * sd * 26 * S, h, 34 * S, 3, 20 * S, 0, sd * fl), { tint: wingT }); };
        for (const o of P) { bird(o.x, o.z, o.h, o.alt, MG.pastel(o.p, .75), MG.pastel(o.p, .5), Math.sin(o.flap) * .7); R3.draw(PROPS.M.cyl, MG.m(o.x + o.alt * 90, 1, o.z + o.alt * 60, 0, 16 + o.alt * 8, 1, 16 + o.alt * 8), { tint: [.45, .45, .45, 1], noCast: true }); }
        if (el > 8) bird(gull.x, gull.z, gull.h, .5, [.98, .98, .97, 1], [.75, .76, .78, 1], Math.sin(I.t * 9) * .6, 1.5);
        return MG.env(cam, L, { sunDir: [-.3, -1, -.2], shadowCenter: [0, 0, 0], shadowR: 1100 });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.pts} P · ${o.alt > .7 ? '▲' : o.alt < .3 ? '▼' : '◆'}` + (o.stun > 0 ? ' 💫' : ''); }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; for (const o of P) { const [x, y] = R3.project(o.x, 20 + o.alt * 300 + 50, o.z); MG.label(c, o.p, x * s, y * s); }
      }
    };
    return I;
  }
});
