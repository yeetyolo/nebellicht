/* ============ Sense games: touchpad, microphone (pitch + blowing) ============ */

/* ---------- Rampenlicht (touchpad: finger = position, stay in the shrinking spotlight) ---------- */
MG.reg({
  id: 'spot', name: 'Rampenlicht', icon: '🔦', tag: 'Finger = Figur · Bleib im Licht', minP: 2, ctrl: 'touch', gest: ['touch'],
  story: 'Ein Polizeihubschrauber kreist über dem Hitplatz und sucht „irgendwen“. Ihr wollt alle gefunden werden. Endlich Aufmerksamkeit.',
  howto: 'Lege den Finger aufs Handy und bewege ihn: Dein Finger ist deine Figur auf dem Platz. Bleib im Lichtkegel, er wandert und wird immer kleiner. Andere kannst du rausschubsen. Jede Sekunde im Licht zählt.',
  create(players) {
    const DUR = 40, W = 1400, D = 780; const n = players.length;
    const P = players.map((p, i) => ({ p, x: (i - (n - 1) / 2) * 160, z: 280, vx: 0, vz: 0, tx: null, tz: null, down: false, sec: 0, inL: false }));
    let el = 0; const S = { x: 0, z: 0, r: 300, tx: 0, tz: 0, rt: 0 };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'touch', k: 'spot', label: o.inL ? '🔦 IM LICHT!' : 'Ab ins Licht!', hint: 'Finger drauf und bewegen' }; },
      input(p, d) { if (d.a !== 'pos') return; const o = P.find(o => o.p === p); o.down = !!d.down; if (d.down) { o.tx = (d.x - .5) * W; o.tz = (d.y - .5) * D; } },
      botTick(p, dt) { const o = P.find(o => o.p === p); o.bl = (o.bl || 0) - dt; if (o.bl <= 0) { o.bl = rnd(.15, .5); o.down = true; o.tx = S.x + rnd(-1, 1) * S.r * .6; o.tz = S.z + rnd(-1, 1) * S.r * .6; } },
      update(dt) {
        I.t += dt; el += dt; const k = el / DUR;
        S.r = lerp(320, 85, clamp(k, 0, 1)); S.rt -= dt; if (S.rt <= 0) { S.rt = rnd(1.2, 2.6); S.tx = rnd(-W / 2 + S.r, W / 2 - S.r); S.tz = rnd(-D / 2 + S.r * .6, D / 2 - S.r * .6); }
        const sp = 140 + k * 220; const dx = S.tx - S.x, dz = S.tz - S.z, dd = Math.hypot(dx, dz); if (dd > 1) { const m = Math.min(dd, sp * dt); S.x += dx / dd * m; S.z += dz / dd * m; }
        for (const o of P) {
          if (o.tx != null) { const ax = o.tx - o.x, az = o.tz - o.z; const a = Math.hypot(ax, az); const vmax = 820; const want = Math.min(vmax, a * 9); o.vx = lerp(o.vx, a > 1 ? ax / a * want : 0, Math.min(1, dt * 12)); o.vz = lerp(o.vz, a > 1 ? az / a * want : 0, Math.min(1, dt * 12)); }
          else { o.vx *= .9; o.vz *= .9; }
          o.x = clamp(o.x + o.vx * dt, -W / 2, W / 2); o.z = clamp(o.z + o.vz * dt, -D / 2, D / 2);
        }
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (MG.collide(P[i], P[j], 34, 34, 1.6) > 300) { Audio.sfx.bump(); vib(P[i].p, [40]); vib(P[j].p, [40]); }
        for (const o of P) { const inL = Math.hypot(o.x - S.x, o.z - S.z) < S.r; if (inL) o.sec += dt; if (inL !== o.inL) { o.inL = inL; HOST.pushUI(o.p); if (inL) vib(o.p, [25]); } }
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => Math.round(P.find(o => o.p === p).sec * 10)); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.sec.toFixed(1)} s im Licht`); const best = P.slice().sort((a, b) => b.sec - a.sec)[0]; return { order, scores, records: [{ key: 'spot', label: 'Rampenlicht (s)', v: +best.sec.toFixed(1), p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 20], yaw: 0, pitch: .95, size: 480 }); const L = [];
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
        const s = LW / R3.cw; for (const o of P) { const [x, y] = R3.project(o.x, 120, o.z); MG.label(c, o.p, x * s, y * s, o.down || o.p.bot ? '' : 'Finger drauf!'); }
      }
    };
    return I;
  }
});

/* ---------- Ton halten (microphone pitch) ---------- */
MG.reg({
  id: 'sing', name: 'Ton halten', icon: '🎤', tag: 'Hören · Summen · Treffen', minP: 2, ctrl: 'mic', gest: ['sing'],
  story: 'Die Hit-Radio-Castingshow „Stimmt so“. Die Jury ist ein Stimmgerät aus dem Pfandautomaten. Es ist streng, aber es hört dir wenigstens zu.',
  howto: 'Erst „Mikro einschalten“ drücken. Dann spielen Tablet und Handy einen Ton. Danach summst oder singst du genau diesen Ton ins Handy, so lange der Balken läuft. Die Oktave ist egal. Drei Töne.',
  create(players) {
    const ROUNDS = 3, LISTEN = 2.2, SING = 4.2; const TONES = [[196, 'G'], [220, 'A'], [247, 'H'], [262, 'C'], [294, 'D'], [330, 'E']];
    const P = players.map(p => ({ p, round: 0, tot: 0, cur: 0, n: 0, hz: 0, acc: 0, last: [] })); let r = 0, phase = 'pre', pt = 0, tone = null, toneId = 0;
    const fold = hz => { const c = 1200 * Math.log2(hz / tone[0]); return ((c % 1200) + 1800) % 1200 - 600; };
    const nextRound = () => { r++; tone = pick(TONES.filter(t => !tone || t[0] !== tone[0])); toneId++; phase = 'listen'; pt = 0; P.forEach(o => { o.cur = 0; o.n = 0; o.hz = 0; o.acc = 0; }); Audio.sfx.ref(tone[0], LISTEN - .3); players.forEach(p => HOST.pushUI(p)); };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'mic', k: 'sing' + r + phase, kick: `Ton ${Math.max(1, r)} von ${ROUNDS}`, label: phase === 'listen' ? `Hör zu: ein ${tone[1]} …` : phase === 'sing' ? `Jetzt summen! ${tone[1]} halten` : phase === 'post' ? `Treffer: ${Math.round(o.cur)} %` : 'Gleich geht es los', tone: tone ? tone[0] : 0, toneId: phase === 'listen' ? toneId : -1, toneDur: LISTEN - .3, locked: phase !== 'sing', sub: 'Die Oktave ist egal. Hauptsache, der Ton stimmt.' }; },
      input(p, d) { if (d.a !== 'mic' || phase !== 'sing') return; const o = P.find(o => o.p === p); o.hz = +d.hz || 0; },
      botTick(p, dt) { const o = P.find(o => o.p === p); if (phase !== 'sing') return; o.bj = o.bj ?? rnd(-.06, .06); o.hz = Math.random() < .12 ? 0 : tone[0] * (1 + o.bj + rnd(-.015, .015)) * (Math.random() < .3 ? 2 : 1); },
      start() { nextRound(); },
      update(dt) {
        I.t += dt; pt += dt;
        if (phase === 'listen' && pt > LISTEN) { phase = 'sing'; pt = 0; Audio.sfx.go(); players.forEach(p => { HOST.pushUI(p); vib(p, [60]); }); }
        else if (phase === 'sing') {
          for (const o of P) { o.n += dt; if (o.hz > 50) { const e = Math.abs(fold(o.hz)); o.acc = clamp(1 - e / 250, 0, 1); o.cur += o.acc * dt; } else o.acc = 0; o.last.push(o.hz > 50 ? fold(o.hz) : null); if (o.last.length > 90) o.last.shift(); }
          if (pt > SING) { phase = 'post'; pt = 0; P.forEach(o => { o.cur = o.cur / SING * 100; o.tot += o.cur; vib(o.p, o.cur > 60 ? [60, 40, 60] : [160]); }); players.forEach(p => HOST.pushUI(p)); Audio.sfx[P.some(o => o.cur > 60) ? 'star' : 'bad'](); }
        } else if (phase === 'post' && pt > 2.6) { if (r >= ROUNDS) I.done = true; else nextRound(); }
      },
      result() { const order = MG.rankBy(players, p => Math.round(P.find(o => o.p === p).tot)); const scores = {}; P.forEach(o => scores[o.p.id] = `${Math.round(o.tot / ROUNDS)} % Treffer`); const best = P.slice().sort((a, b) => b.tot - a.tot)[0]; return { order, scores, records: [{ key: 'sing', label: 'Ton halten (%)', v: Math.round(best.tot / ROUNDS), p: best.p }] }; },
      scene() { return studio(I, players, p => { const o = P.find(o => o.p === p); return phase === 'sing' ? (o.acc > .5 ? 'cheer' : 'phone') : phase === 'post' ? (o.cur > 60 ? 'cheer' : 'sad') : 'idle'; }, { screen: phase === 'sing' ? [.35, .3, .2] : [.2, .2, .24] }); },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${Math.round(o.tot)} P` + (phase === 'sing' ? ` · ${Math.round(o.acc * 100)} %` : ''); });
        const big = phase === 'listen' ? `HÖRT ZU: ${tone[1]}` : phase === 'sing' ? `SUMMEN! ${tone[1]} HALTEN` : phase === 'post' ? 'AUSWERTUNG' : '';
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

/* ---------- Containern (rub the touchpad to dig through the bin; find the golden can) ---------- */
MG.reg({
  id: 'dig', name: 'Containern', icon: '🗑️', tag: 'Rubbeln · Graben · Finden', minP: 2, ctrl: 'touch', gest: ['touch'],
  story: 'Hinter dem Hitmarkt stehen die Container. Irgendwo darin liegt die legendäre goldene Dose. Und eine Ratte, die sie bewacht. Hoffentlich nicht in deinem.',
  howto: 'Rubbel mit dem Finger schnell hin und her über das Handy: So gräbst du dich durch deinen Container. Pass auf die Ratte auf, sie hält dich kurz auf. Wer zuerst die goldene Dose findet, gewinnt. Danach zählt die Tiefe.',
  create(players) {
    const DUR = 40; const n = players.length; const JUNK = ['🍌', '🍕', '🥫', '🧦', '📦', '🥡', '🧃', '🦴', '📰', '🩴'];
    const P = players.map((p, i) => ({ p, i, depth: 0, gold: 60 + rnd(0, 50), rat: rnd(15, 45), ratHit: false, stun: 0, lx: null, ly: null, found: 0, fly: [], dug: 0, rate: 0 }));
    let el = 0, foundN = 0;
    const dig = (o, amt) => {
      if (o.found || o.stun > 0) return; o.depth += amt; o.dug += amt;
      if (o.dug > 3) { o.dug = 0; o.fly.push({ e: pick(JUNK), t: 0, vx: rnd(-160, 160), vy: rnd(260, 420) }); if (o.fly.length > 14) o.fly.shift(); if (Math.random() < .3) Audio.sfx.pop(); }
      if (!o.ratHit && o.depth > o.rat) { o.ratHit = true; o.stun = 1.8; Audio.sfx.bad(); vib(o.p, [300, 80, 300]); HOST.pushUI(o.p); FX.float(LW / 2, 230, `🐀 Ratte bei ${o.p.name}!`, '#1c1b1a', 34); }
      if (o.depth >= o.gold) { o.found = ++foundN; o.time = el; Audio.sfx.star(); vib(o.p, [80, 40, 80, 40, 240]); HOST.pushUI(o.p); FX.float(LW / 2, 260, `${o.p.name} findet die goldene Dose!`, '#1c1b1a', 40); }
    };
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'touch', k: 'dig' + (o.stun > 0 ? 's' : '') + o.found, label: o.found ? `🥫✨ Gefunden! Platz ${o.found}` : o.stun > 0 ? '🐀 RATTE! Kurz warten …' : 'RUBBELN!', hint: 'Schnell hin und her rubbeln', locked: !!o.found }; },
      input(p, d) { if (d.a !== 'pos') return; const o = P.find(o => o.p === p); if (!d.down) { o.lx = null; return; } if (o.lx != null) { const m = Math.hypot(d.x - o.lx, d.y - o.ly); dig(o, Math.min(m, .25) * 2.2); } o.lx = d.x; o.ly = d.y; },
      botTick(p, dt) { const o = P.find(o => o.p === p); dig(o, dt * rnd(1.5, 3.2)); },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of P) { if (o.stun > 0) { o.stun -= dt; if (o.stun <= 0) HOST.pushUI(o.p); } for (const f of o.fly) { f.t += dt; } o.fly = o.fly.filter(f => f.t < 1.4); }
        if (el > DUR || foundN >= Math.max(1, n - 1)) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const o = P.find(o => o.p === p); return o.found ? 1e6 - o.found : Math.round(o.depth * 10); }); const scores = {}; P.forEach(o => scores[o.p.id] = o.found ? `Goldene Dose nach ${o.time.toFixed(1)} s` : `${Math.round(o.depth / o.gold * 100)} % tief`); return { order, scores, records: [] }; },
      scene() {
        const sp = Math.min(330, 1500 / n); const cam = R3.orthoCam({ target: [0, 90, 0], yaw: 0, pitch: .35, size: 380 }); const L = [];
        MG.box(0, -10, 0, 2600, 10, 1400, { t: .62 }); MG.box(0, 0, -260, 2400, 420, 30, { t: .8 }); for (let k = -6; k <= 6; k++) MG.box(k * 180, 0, -243, 4, 420, 4, { t: .7, noCast: true });
        P.forEach((o, i) => {
          const x = (i - (n - 1) / 2) * sp; const pc = MG.pastel(o.p, .55); const sh = o.stun > 0 ? Math.sin(I.t * 40) * 4 : 0;
          MG.box(x + sh, 0, 0, sp * .78, 120, 150, { tint: [.45, .55, .5, 1], cham: true }); MG.box(x + sh, 120, -70, sp * .8, 8, 20, { t: .3 }); R3.draw(PROPS.M.cube, MG.m(x + sh, 126, -80, 0, sp * .8, 4, 150, -1.25), { tint: [.4, .5, .45, 1] });
          MG.box(x, 60, 76, sp * .5, 18, 3, { tint: pc, noCast: true });
          const sink = clamp(o.depth / o.gold, 0, 1); const ay = o.found ? 150 : 110 - sink * 80;
          AV.draw(o.p.av, x, ay, 10, 1.6, { t: I.t, ry: 0, mood: o.found ? 'cheer' : o.stun > 0 ? 'sad' : 'dance', ph: I.t * 9, col: o.p.col, seed: o.p.seed });
          if (o.found) { R3.glow(PROPS.M.sphere, MG.m(x, ay + 120, 10, 0, 30), { tint: [1, .85, .3, .6] }); MG.cyl(x, ay + 100, 10, 10, 26, { tint: [1, .8, .2, 1], emis: [.5, .4, .1] }); }
          if (o.stun > 0) { MG.ball(x + 40, 130, 40, 14, { t: .35 }); MG.ball(x + 54, 134, 46, 7, { t: .35 }); }
        });
        return MG.env(cam, L);
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return o.found ? `GOLD ${o.found}.` : Math.round(clamp(o.depth / o.gold, 0, .99) * 100) + ' %'; }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw, sp = Math.min(330, 1500 / n);
        P.forEach((o, i) => { const x = (i - (n - 1) / 2) * sp; const [px, py] = R3.project(x, 140, 0); for (const f of o.fly) { const fx = px * s + f.vx * f.t, fy = py * s - (f.vy * f.t - 420 * f.t * f.t); c.globalAlpha = 1 - f.t / 1.4; c.font = '34px serif'; c.textAlign = 'center'; c.fillText(f.e, fx, fy); } c.globalAlpha = 1; const [lx, ly] = R3.project(x, 250, 0); MG.label(c, o.p, lx * s, ly * s, o.stun > 0 ? '🐀 RATTE!' : ''); });
      }
    };
    return I;
  }
});

/* ---------- Stadttaube (tap to flap through the skyline, collect crumbs) ---------- */
MG.reg({
  id: 'pigeon', name: 'Stadttaube', icon: '🐦', tag: 'Flattern · Ausweichen · Krümel', minP: 2, ctrl: 'tap', gest: ['tap'],
  story: 'Du bist eine Stadttaube. Unter dir: Hit. Vor dir: Stromleitungen, Kräne und ein Döner, der aus einem Fenster fällt. Du willst nur Krümel.',
  howto: 'Tippen lässt deine Taube flattern, ohne Tippen sinkt sie. Flieg durch die Lücken zwischen Häusern und Leitungen und sammle Krümel. Wer irgendwo anstößt, verliert drei Krümel und trudelt kurz. Die meisten Krümel gewinnen.',
  create(players) {
    const DUR = 45, SPEED = 260, G = 900, FLAP = 330; const n = players.length;
    const P = players.map((p, i) => ({ p, i, y: 300 + i * 20, vy: 0, crumbs: 0, hit: 0, hits: 0 })); let el = 0, scroll = 0;
    const obs = []; let nextX = 700; const crumbs = [];
    const spawn = () => { while (nextX < scroll + 2200) { const gap = clamp(300 - el * 2.5, 210, 300), gy = rnd(180, 560); obs.push({ x: nextX, gy, gap, kind: Math.random() < .3 ? 'crane' : 'house', h: 0 }); for (let k = 0; k < 3; k++) crumbs.push({ x: nextX + 140 + k * 60, y: gy + rnd(-40, 40), got: {} }); nextX += rnd(380, 520); } };
    spawn();
    const PX = 0;
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return { type: 'tap', k: 'pg' + (o.hit > 0 ? 'h' : ''), label: o.hit > 0 ? 'Autsch! Trudeln …' : 'FLATTERN!', btn: '🐦', locked: false }; },
      input(p, d) { if (d.a !== 'tap' && d.a !== 'btn' && d.a !== 'shake') return; const o = P.find(o => o.p === p); if (o.hit > .8) return; o.vy = FLAP; Audio.sfx.flap(); },
      botTick(p, dt) { const o = P.find(o => o.p === p); const nx = obs.find(b => b.x - scroll + 60 > PX); const ty = nx ? nx.gy : 360; if (o.y < ty - rnd(10, 40) && o.vy < 60 && Math.random() < dt * 12) I.input(p, { a: 'tap' }); },
      update(dt) {
        I.t += dt; el += dt; scroll += SPEED * (1 + el / 90) * dt; spawn();
        for (const o of P) {
          o.hit = Math.max(0, o.hit - dt); o.vy -= G * dt; o.y += o.vy * dt; if (o.y < 30) { o.y = 30; o.vy = 160; } if (o.y > 740) { o.y = 740; o.vy = Math.min(o.vy, 0); }
          for (const b of obs) { const bx = b.x - scroll; if (Math.abs(bx - PX) < 50 && o.hit <= 0 && (o.y < b.gy - b.gap / 2 || o.y > b.gy + b.gap / 2)) { o.hit = 1.2; o.hits++; o.crumbs = Math.max(0, o.crumbs - 3); o.vy = -120; Audio.sfx.bump(); vib(o.p, [200]); HOST.pushUI(o.p); setTimeout(() => HOST.pushUI(o.p), 1300); } }
          for (const c of crumbs) { const cx = c.x - scroll; if (!c.got[o.i] && Math.abs(cx - PX) < 34 && Math.abs(c.y - o.y) < 42) { c.got[o.i] = 1; o.crumbs++; if (!o.p.bot) vib(o.p, [15]); } }
        }
        while (obs.length && obs[0].x - scroll < -900) obs.shift(); while (crumbs.length && crumbs[0].x - scroll < -900) crumbs.shift();
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const o = P.find(o => o.p === p); return o.crumbs * 100 - o.hits; }); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.crumbs} Krümel · ${o.hits}× angestoßen`); const best = P.slice().sort((a, b) => b.crumbs - a.crumbs)[0]; return { order, scores, records: [{ key: 'pigeon', label: 'Stadttaube (Krümel)', v: best.crumbs, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [420, 390, 0], yaw: 0, pitch: .05, size: 390 }); const L = [];
        MG.box(500, -40, 0, 3200, 40, 1200, { t: .6 });
        for (let k = 0; k < 14; k++) { const x = ((k * 260 - scroll * .3) % 3640 + 3640) % 3640 - 1300; const h = 200 + ((k * 7919) % 5) * 70; MG.box(x, 0, -500, 220, h, 120, { t: .82 }); }
        for (const b of obs) {
          const x = b.x - scroll + 0; const top = b.gy + b.gap / 2, bot = b.gy - b.gap / 2;
          if (b.kind === 'house') { MG.box(x, 0, 0, 110, bot, 140, { t: .9, cham: true }); for (let y = 30; y < bot - 20; y += 50) MG.box(x, y, 71, 70, 22, 2, { t: .6, noCast: true }); MG.box(x, top, 0, 110, 900 - top, 140, { t: .78 }); MG.box(x, top, 72, 110, 4, 2, { t: .4, noCast: true }); }
          else { MG.box(x, 0, 0, 30, bot, 30, { tint: [.95, .8, .4, 1] }); MG.box(x, top, 0, 30, 900 - top, 30, { tint: [.95, .8, .4, 1] }); MG.box(x, top, 0, 260, 14, 14, { tint: [.95, .8, .4, 1] }); MG.box(x - 20, bot - 4, 0, 200, 3, 3, { t: .3 }); }
        }
        for (const c of crumbs) { const x = c.x - scroll; if (x < -700 || x > 1800) continue; const any = Object.keys(c.got).length; if (any >= n) continue; MG.ball(x, c.y, 0, 9, { tint: [.92, .78, .45, 1], emis: [.2, .15, .05] }); }
        P.forEach((o, i) => { const z = (i - (n - 1) / 2) * 26; const fl = Math.sin(I.t * 30) * (o.vy > 0 ? .9 : .3); const tilt = clamp(o.vy / 600, -.6, .5); const spin = o.hit > 0 ? I.t * 14 : 0; const pc = MG.pastel(o.p, .6);
          R3.draw(PROPS.M.sphere, MG.m(PX, o.y, z, 0, 26, 22, 20, spin, tilt), { tint: MG.pastel(o.p, .7) }); MG.ball(PX + 22, o.y + 14, z, 13, { t: .55 }); MG.ball(PX + 34, o.y + 13, z, 4, { tint: [.95, .7, .3, 1] }); R3.draw(PROPS.M.cube, MG.m(PX + 14, o.y + 4, z, 0, 8, 10, 22), { tint: pc });
          R3.draw(PROPS.M.cube, MG.m(PX - 4, o.y + 8, z + 18, 0, 26, 3, 30, fl), { tint: [.55, .56, .6, 1] }); R3.draw(PROPS.M.cube, MG.m(PX - 4, o.y + 8, z - 18, 0, 26, 3, 30, -fl), { tint: [.55, .56, .6, 1] }); });
        return MG.env(cam, L, { sunDir: [-.3, -1, -.6] });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.crumbs} 🍞` + (o.hit > 0 ? ' 💫' : ''); }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; P.forEach((o, i) => { const [x, y] = R3.project(PX, o.y + 40, (i - (n - 1) / 2) * 26); MG.label(c, o.p, x * s - 70, y * s - i * 26 + 10); });
      }
    };
    return I;
  }
});
