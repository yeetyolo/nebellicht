/* ============ Arcade minigames (3D) ============ */

/* ---------- Parkdeck-Derby (destruction derby) ---------- */
MG.reg({
  id: 'derby', name: 'Parkdeck-Derby', icon: '💥', tag: 'Action · Autos kaputt machen', minP: 2, ctrl: 'drive', gest: ['drive'],
  story: 'Oberstes Deck vom Parkhaus Hit-Mitte. Die Schranke ist kaputt, die Versicherung auch. Wer am Ende noch fährt, hat gewonnen. Wer runterfällt, hat ein anderes Problem.',
  howto: 'Links lenken, rechts GAS geben (unten: Rückwärts). Ramm die anderen, besonders von der Seite. Kaputt oder vom Deck gefallen = raus. 60 Sekunden.',
  create(players) {
    const DW = 560, DD = 360, DUR = 60; const cars = players.map((p, i) => { const a = i / players.length * TAU; return { p, x: Math.cos(a) * 300, z: Math.sin(a) * 200, vx: 0, vz: 0, a: Math.atan2(-Math.cos(a), -Math.sin(a)), hp: 100, out: false, outT: 0, fall: 0, y: 0, dealt: 0, last: null, smoke: 0, type: i % 3 }; });
    const pillars = [[-280, -170], [280, -170], [-280, 170], [280, 170], [0, 0]]; const rails = [[-DW, -DD, -DW, -60], [DW, 60, DW, DD], [-200, DD, 200, DD]];
    const puffs = []; let elapsed = 0, outOrder = 0;
    const I = {
      t: 0, done: false,
      ui(p) { const c = cars.find(c => c.p === p); return MG.padUI('drive', { label: c.out ? 'Schrott. Zuschauen.' : `HP ${Math.ceil(c.hp)}`, out: c.out, hp: c.hp, btnA: 'GAS', btnB: 'ZURÜCK' }); },
      input(p, d) { },
      botTick(p, dt) {
        const c = cars.find(c => c.p === p); if (c.out) return; const alive = cars.filter(o => o !== c && !o.out); if (!alive.length) return;
        if (!c.tg || c.tg.out || Math.random() < dt * .3) c.tg = alive.sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
        let tx = c.tg.x, tz = c.tg.z; if (Math.abs(c.x) > DW - 90 || Math.abs(c.z) > DD - 70) { tx = 0; tz = 0; }
        const want = Math.atan2(tx - c.x, tz - c.z); const d = angDiff(c.a, want); p.ax = { x: clamp(-d * 2, -1, 1), y: 0, f: Math.abs(d) < 1.6 ? 1 : 0, b: Math.abs(d) >= 1.6 ? 1 : 0 };
      },
      update(dt) {
        I.t += dt; elapsed += dt;
        for (const c of cars) {
          if (c.out) { if (c.fall) { c.fall += dt; c.y -= dt * (200 + c.fall * 600); c.x += c.vx * dt; c.z += c.vz * dt; } continue; }
          const ax = c.p.ax || { x: 0, f: 0, b: 0 }; const fx = Math.sin(c.a), fz = Math.cos(c.a);
          let fwd = c.vx * fx + c.vz * fz, side = c.vx * fz - c.vz * fx;
          const acc = ax.f ? 640 : ax.b ? -380 : 0; fwd += acc * dt; fwd *= Math.pow(.55, dt); side *= Math.pow(.02, dt);
          c.a -= clamp(ax.x, -1, 1) * 2.8 * dt * clamp(fwd / 220, -1, 1);
          const nfx = Math.sin(c.a), nfz = Math.cos(c.a); c.vx = nfx * fwd + nfz * side; c.vz = nfz * fwd - nfx * side;
          c.x += c.vx * dt; c.z += c.vz * dt;
          // rails & pillars
          for (const [x0, z0, x1, z1] of rails) { const px = clamp(c.x, Math.min(x0, x1), Math.max(x0, x1)), pz = clamp(c.z, Math.min(z0, z1), Math.max(z0, z1)); const o = { x: px, z: pz, vx: 0, vz: 0 }; const hit = MG.collide(o, c, 4, 40, 1.2); c.x = o.x === px ? c.x : c.x; if (hit > 160) { c.hp -= hit * .03; Audio.sfx.crash(); HOST.shake(.15); } }
          for (const [px, pz] of pillars) { const o = { x: px, z: pz, vx: 0, vz: 0 }; const before = [c.x, c.z]; const hit = MG.collide(o, c, 26, 40, 1.3); c.x += (c.x - before[0]); c.z += (c.z - before[1]); if (hit > 120) { c.hp -= hit * .04; Audio.sfx.crash(); } }
          if (Math.abs(c.x) > DW + 10 || Math.abs(c.z) > DD + 10) { c.out = true; c.fall = .01; c.outT = ++outOrder; Audio.sfx.fall(); vib(c.p, [300]); HOST.notify && 0; if (c.last) c.last.dealt += 40; }
          if (c.hp <= 0 && !c.out) { c.out = true; c.hp = 0; c.outT = ++outOrder; Audio.sfx.boom(); HOST.shake(.4); vib(c.p, [400]); for (let k = 0; k < 14; k++) puffs.push({ x: c.x, y: 20, z: c.z, vx: rnd(-80, 80), vy: rnd(60, 160), vz: rnd(-80, 80), t: 0, l: rnd(.8, 1.6), s: rnd(10, 22), fire: true }); if (c.last) c.last.dealt += 40; }
          c.smoke -= dt; if (c.hp < 50 && c.smoke < 0) { c.smoke = .12 + c.hp / 300; puffs.push({ x: c.x, y: 25, z: c.z, vx: rnd(-10, 10), vy: 60, vz: rnd(-10, 10), t: 0, l: 1.2, s: rnd(6, 12) }); }
        }
        for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
          const a = cars[i], b = cars[j]; if (a.out || b.out) continue; const va = [a.vx, a.vz], vb = [b.vx, b.vz];
          const hit = MG.collide(a, b, 42, 42, 1.5); if (hit > 90) {
            const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; const ra = (va[0] * dx + va[1] * dz) / d, rb = -(vb[0] * dx + vb[1] * dz) / d; // who rammed
            const total = hit * .085; const shareA = clamp(.5 - (ra - rb) / (Math.abs(ra) + Math.abs(rb) + 1) * .4, .1, .9);
            a.hp -= total * shareA; b.hp -= total * (1 - shareA); b.dealt += total * shareA; a.dealt += total * (1 - shareA); a.last = b; b.last = a;
            Audio.sfx.crash(); HOST.shake(clamp(hit / 900, .1, .5)); vib(a.p, [60]); vib(b.p, [60]);
            for (let k = 0; k < 6; k++) puffs.push({ x: (a.x + b.x) / 2, y: 16, z: (a.z + b.z) / 2, vx: rnd(-160, 160), vy: rnd(80, 200), vz: rnd(-160, 160), t: 0, l: .4, s: 4, spark: true });
          }
        }
        for (const f of puffs) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.spark) f.vy -= 500 * dt; }
        for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].t > puffs[i].l) puffs.splice(i, 1);
        if (elapsed > DUR || cars.filter(c => !c.out).length <= 1) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const c = cars.find(c => c.p === p); return (c.out ? c.outT * 1000 : 100000 + c.hp * 10) + c.dealt * .01; }); const scores = {}; cars.forEach(c => scores[c.p.id] = c.out ? (c.fall ? 'vom Deck gefallen' : 'Totalschaden') : `${Math.ceil(c.hp)} HP übrig`); return { order, scores }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 30], yaw: 0, pitch: .98, size: 470 }); const L = [];
        MG.skyline(7, 1300, -900, 30);
        MG.box(0, -60, 0, DW * 2, 60, DD * 2, { t: .5 }); MG.box(0, -400, 0, DW * 2 - 40, 340, DD * 2 - 40, { t: .4 });
        for (let x = -DW + 70; x < DW; x += 110) for (const s of [-1, 1]) MG.box(x, .5, s * (DD - 70), 4, .6, 110, { t: 1, noCast: true });
        MG.box(0, .5, 0, DW * 1.6, .6, 4, { t: 1, noCast: true });
        for (const [px, pz] of pillars) { MG.box(px, 0, pz, 40, 70, 40, { t: .8 }); MG.box(px, 70, pz, 50, 8, 50, { t: .95 }); }
        for (const [x0, z0, x1, z1] of rails) { const l = Math.hypot(x1 - x0, z1 - z0); MG.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x0 === x1 ? 8 : l, 22, x0 === x1 ? l : 8, { t: .85 }); }
        for (const [x, z] of [[-DW + 20, -DD + 20], [DW - 20, -DD + 20], [-DW + 20, DD - 20], [DW - 20, DD - 20]]) { MG.cyl(x, 0, z, 3, 120, { t: .6 }); MG.ball(x, 124, z, 7, { t: 1, emis: [1, .95, .8] }); L.push({ x, y: 130, z, r: 380, c: [1, .95, .85], i: .9 }); }
        for (const c of cars) {
          const tint = c.out && !c.fall ? [.18, .18, .2, 1] : MG.pastel(c.p, .65); const m = MG.m(c.x, c.y, c.z, c.a, 2.3, 2.3, 2.3, c.fall ? Math.min(1.2, c.fall * 2) : 0, c.fall ? c.fall : 0);
          R3.draw(PROPS.M.car[c.type], m, { tint }); if (!c.out) { R3.draw(PROPS.M.carGlow, m, {}); R3.draw(PROPS.M.carTail, m, {}); MG.disc(c.x, 1, c.z, 80, MG.colA(c.p, .5)); L.push({ x: c.x, y: 60, z: c.z, r: 170, c: MG.col(c.p), i: 1.2 }); }
        }
        for (const f of puffs) { const k = f.t / f.l; if (f.spark) R3.glow(PROPS.M.sphere, MG.m(f.x, f.y, f.z, 0, f.s), { tint: [1, .8, .4, 1 - k] }); else if (f.fire) { R3.glow(PROPS.M.sphere, MG.m(f.x, f.y, f.z, 0, f.s * (1 + k)), { tint: [1, .5, .15, (1 - k) * .8] }); } else MG.ball(f.x, f.y, f.z, f.s * (1 + k * 1.5), { t: .25 + k * .4, noCast: true }); }
        return MG.env(cam, L);
      },
      hud(c) {
        MG.chips(c, players, p => { const k = cars.find(k => k.p === p); return k.out ? 'RAUS' : Math.ceil(k.hp) + ' HP'; }, { out: p => cars.find(k => k.p === p).out });
        MG.timer(c, DUR - elapsed, DUR);
        for (const k of cars) { if (k.out) continue; const [x, y] = R3.project(k.x, 60, k.z); const s = LW / R3.cw; MG.label(c, k.p, x * s, y * s - 30); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x * s - 30, y * s - 8, 60, 6); c.fillStyle = k.hp > 40 ? '#f2efe8' : '#ff5a6a'; c.fillRect(x * s - 30, y * s - 8, 60 * k.hp / 100, 6); }
      }
    };
    return I;
  }
});

/* ---------- Kurier-Rallye (top-down kart with items) ---------- */
const TRACK = (() => {
  const P = [[-700, 300], [-760, 60], [-700, -260], [-420, -330], [-160, -200], [60, -330], [420, -340], [720, -220], [760, 80], [620, 320], [300, 330], [100, 150], [-120, 330], [-420, 360]];
  // smooth with Chaikin twice
  let pts = P; for (let k = 0; k < 3; k++) { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } pts = o; }
  const seg = []; let L = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, l, s: L }); L += l; }
  function at(s) { s = ((s % L) + L) % L; for (const g of seg) if (s <= g.s + g.l) { const u = (s - g.s) / g.l; return { x: lerp(g.a[0], g.b[0], u), z: lerp(g.a[1], g.b[1], u), tx: (g.b[0] - g.a[0]) / g.l, tz: (g.b[1] - g.a[1]) / g.l }; } return { x: pts[0][0], z: pts[0][1], tx: 1, tz: 0 }; }
  function near(x, z) { let best = 1e9, bs = 0; for (const g of seg) { const dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1]; const u = clamp(((x - g.a[0]) * dx + (z - g.a[1]) * dz) / (g.l * g.l), 0, 1); const px = g.a[0] + dx * u, pz = g.a[1] + dz * u; const d = Math.hypot(x - px, z - pz); if (d < best) { best = d; bs = g.s + u * g.l; } } return { d: best, s: bs }; }
  let wallMesh = null; const WO = 78 + 12;
  function walls() {
    if (wallMesh) return wallMesh; const g = new GB(); const H = 16, TH = 7;
    seg.forEach((sg, i) => { const nx = -(sg.b[1] - sg.a[1]) / sg.l, nz = (sg.b[0] - sg.a[0]) / sg.l;
      for (const sd of [-1, 1]) { const mx = (sg.a[0] + sg.b[0]) / 2 + nx * sd * WO, mz = (sg.a[1] + sg.b[1]) / 2 + nz * sd * WO; if (near(mx, mz).d < WO - 6) continue;
        const red = (i >> 1) & 1; red ? g.color(.86, .3, .28, 0) : g.color(.96, .95, .92, 0);
        const P = (p, o, y) => [p[0] + nx * sd * (WO + o), y, p[1] + nz * sd * (WO + o)];
        const a0 = P(sg.a, 0, 0), b0 = P(sg.b, 0, 0), a1 = P(sg.a, 0, H), b1 = P(sg.b, 0, H), a2 = P(sg.a, TH, H), b2 = P(sg.b, TH, H), a3 = P(sg.a, TH, 0), b3 = P(sg.b, TH, 0);
        g.quad(a1, b1, b2, a2, [0, 1, 0]); g.quad(a0, b0, b1, a1, [-nx * sd, 0, -nz * sd]); g.quad(b0, a0, a1, b1, [-nx * sd, 0, -nz * sd]); g.quad(a3, b3, b2, a2, [nx * sd, 0, nz * sd]); g.quad(b3, a3, a2, b2, [nx * sd, 0, nz * sd]); } });
    return (wallMesh = R3.mesh(g));
  }
  return { pts, seg, L, at, near, W: 78, WO, walls };
})();
MG.reg({
  id: 'kart', name: 'Kurier-Rallye', icon: '🛵', tag: 'Rennen · Items · Chaos', minP: 2, ctrl: 'drive', gest: ['drive'],
  story: 'Drei Runden um den Block. Die Lieferung ist schon kalt, aber das Trinkgeld ist heiß. Auf der Strecke liegen Fragezeichen-Kisten mit Espresso, Pfandflaschen und Kampftauben.',
  howto: 'Links lenken, rechts GAS. Fahr durch die ?-Kisten und drück den ★-Knopf: Espresso = Turbo, Pfandflasche = Falle nach hinten, Taube = jagt die Person vor dir. 3 Runden.',
  create(players) {
    const LAPS = 3, DUR = 150; const T = TRACK;
    const karts = players.map((p, i) => { const s = -40 - (i >> 1) * 55; const q = T.at(s); const off = (i % 2 ? 1 : -1) * 28; return { p, x: q.x - q.tz * off, z: q.z + q.tx * off, vx: 0, vz: 0, a: Math.atan2(q.tx, q.tz), lap: 0, s: T.L + s, prog: s, half: false, item: null, boost: 0, spin: 0, fin: 0, type: i % 3 }; });
    const boxes = []; [.18, .5, .78].forEach(f => { const q = T.at(f * T.L); for (const o of [-40, 0, 40]) boxes.push({ x: q.x - q.tz * o, z: q.z + q.tx * o, cd: 0 }); });
    const traps = [], birds = []; let elapsed = 0, finN = 0;
    const deco = []; { let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const x = rnd(-1, 1) * 0 + (r() * 2 - 1) * 900, z = (r() * 2 - 1) * 480; if (T.near(x, z).d < T.W + 70) continue; deco.push({ x, z, w: 50 + r() * 70, d: 50 + r() * 70, h: 30 + r() * 110, t: .55 + r() * .35 }); } }
    function useItem(k) {
      if (!k.item || k.fin) return; const it = k.item; k.item = null;
      if (it === 'espresso') { k.boost = 1.6; Audio.sfx.boost(); }
      if (it === 'pfand') { traps.push({ x: k.x - Math.sin(k.a) * 50, z: k.z - Math.cos(k.a) * 50, t: 0 }); Audio.sfx.pop(); }
      if (it === 'taube') { const ahead = karts.filter(o => o !== k && !o.fin && o.prog > k.prog).sort((a, b) => a.prog - b.prog)[0] || karts.filter(o => o !== k && !o.fin).sort((a, b) => b.prog - a.prog)[0]; if (ahead) { birds.push({ x: k.x, z: k.z, y: 40, tg: ahead, t: 0 }); Audio.sfx.flap(); } }
      HOST.pushUI(k.p);
    }
    const I = {
      t: 0, done: false,
      ui(p) { const k = karts.find(k => k.p === p); return MG.padUI('drive', { label: k.fin ? `Ziel! Platz ${k.fin}` : `Runde ${Math.min(LAPS, k.lap + 1)}/${LAPS}`, item: k.item, btnA: 'GAS', btnB: 'BREMSE', itemBtn: true }); },
      input(p, d) { if (d.a === 'btn' && (d.b === 'item' || d.b === 'X')) useItem(karts.find(k => k.p === p)); },
      botTick(p, dt) {
        const k = karts.find(k => k.p === p); if (k.fin) return; const q = T.at(k.s + 150 + k.p.seed % 1 * 30); const want = Math.atan2(q.x - k.x, q.z - k.z); const d = angDiff(k.a, want);
        p.ax = { x: clamp(-d * 2.2 + rnd(-.1, .1), -1, 1), y: 0, f: 1, b: Math.abs(d) > 1.2 ? 1 : 0 }; if (k.item && Math.random() < dt * .6) useItem(k);
      },
      update(dt) {
        I.t += dt; elapsed += dt;
        for (const k of karts) {
          const ax = k.p.ax || { x: 0, f: 0, b: 0 }; const nr = T.near(k.x, k.z); const off = nr.d > T.W;
          if (k.spin > 0) { k.spin -= dt; k.a += dt * 12; k.vx *= Math.pow(.1, dt); k.vz *= Math.pow(.1, dt); }
          else {
            const fx = Math.sin(k.a), fz = Math.cos(k.a); let fwd = k.vx * fx + k.vz * fz, side = k.vx * fz - k.vz * fx;
            const top = (k.boost > 0 ? 560 : 400) * (off ? .45 : 1); const acc = k.fin ? 0 : ax.f ? 700 : ax.b ? -500 : 0; fwd += acc * dt; if (k.boost > 0) fwd += 900 * dt; fwd = clamp(fwd, -150, top); fwd *= Math.pow(k.fin ? .3 : .75, dt); side *= Math.pow(.01, dt);
            k.a -= clamp(ax.x, -1, 1) * 3 * dt * clamp(fwd / 180, -1, 1); const nfx = Math.sin(k.a), nfz = Math.cos(k.a); k.vx = nfx * fwd + nfz * side; k.vz = nfz * fwd - nfx * side;
          }
          k.boost = Math.max(0, k.boost - dt); k.x += k.vx * dt; k.z += k.vz * dt;
          { const w = T.near(k.x, k.z); if (w.d > T.WO - 14) { const c0 = T.at(w.s); const nx = (k.x - c0.x) / (w.d || 1), nz = (k.z - c0.z) / (w.d || 1); k.x = c0.x + nx * (T.WO - 14); k.z = c0.z + nz * (T.WO - 14); const vn = k.vx * nx + k.vz * nz; if (vn > 0) { k.vx -= vn * nx * 1.4; k.vz -= vn * nz * 1.4; k.vx *= .8; k.vz *= .8; if (vn > 140 && !k.wallT) { k.wallT = .3; Audio.sfx.bump(); vib(k.p, [70]); } } } k.wallT = Math.max(0, (k.wallT || 0) - dt); k.x = clamp(k.x, -960, 960); k.z = clamp(k.z, -530, 530); }
          // progress
          let ds = nr.s - (k.s % T.L); if (ds < -T.L / 2) ds += T.L; if (ds > T.L / 2) ds -= T.L; k.s += ds; k.prog = k.s - T.L;
          const lap = Math.floor((k.s) / T.L) - 1; if (lap > k.lap && !k.fin) { k.lap = lap; if (k.lap >= LAPS) { k.fin = ++finN; Audio.sfx.fanfare(); vib(k.p, [100, 50, 200]); FX.float(LW / 2, 400, `${k.p.name}: ZIEL (${k.fin}.)`, '#fff', 50); } else { Audio.sfx.ding(); vib(k.p, [60]); } HOST.pushUI(k.p); }
          for (const b of boxes) if (b.cd <= 0 && Math.hypot(b.x - k.x, b.z - k.z) < 34) { b.cd = 4; if (!k.item) { k.item = pick(['espresso', 'espresso', 'pfand', 'taube']); Audio.sfx.card(); vib(k.p, [40, 30, 40]); HOST.pushUI(k.p); } }
          for (let i = traps.length - 1; i >= 0; i--) { const tr = traps[i]; if (tr.t > .4 && Math.hypot(tr.x - k.x, tr.z - k.z) < 30) { traps.splice(i, 1); k.spin = 1.1; Audio.sfx.glass(); vib(k.p, [200]); } }
        }
        for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) { const h = MG.collide(karts[i], karts[j], 30, 30, 1.2); if (h > 150) { Audio.sfx.bump(); vib(karts[i].p, [50]); vib(karts[j].p, [50]); } }
        for (const b of boxes) b.cd -= dt; for (const t of traps) t.t += dt;
        for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; b.t += dt; const dx = b.tg.x - b.x, dz = b.tg.z - b.z, d = Math.hypot(dx, dz) || 1; const sp = 650; b.x += dx / d * sp * dt; b.z += dz / d * sp * dt; if (d < 30 || b.t > 4) { if (d < 30 && !b.tg.fin) { b.tg.spin = 1.3; Audio.sfx.flap(); Audio.sfx.splat(); vib(b.tg.p, [250]); } birds.splice(i, 1); } }
        if (finN >= karts.length || elapsed > DUR || (finN >= 1 && elapsed > DUR - 20 && karts.filter(k => !k.fin).length <= 1 && finN >= karts.length - 1)) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const k = karts.find(k => k.p === p); return k.fin ? 1e6 - k.fin : k.prog; }); const scores = {}; karts.forEach(k => scores[k.p.id] = k.fin ? `Ziel als ${k.fin}.` : `Runde ${Math.min(LAPS, k.lap + 1)}`); return { order, scores }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 20], yaw: 0, pitch: 1.18, size: 530 }); const L = [];
        MG.box(0, -20, 0, 2000, 20, 1100, { t: .34 });
        for (const g of T.seg) { const cx = (g.a[0] + g.b[0]) / 2, cz = (g.a[1] + g.b[1]) / 2, ry = Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]); const ci = T.seg.indexOf(g) & 1 ? .08 : .95; R3.draw(PROPS.M.cube, MG.m(cx, -.5, cz, ry, T.W * 2 + 24, 1, g.l + 6), { tint: [ci, ci, ci, 1] }); R3.draw(PROPS.M.cube, MG.m(cx, 0, cz, ry, T.W * 2, 1.2, g.l + 4), { tint: [.5, .5, .52, 1] }); }
        for (let i = 0; i < T.seg.length; i += 2) { const g = T.seg[i]; const cx = (g.a[0] + g.b[0]) / 2, cz = (g.a[1] + g.b[1]) / 2, ry = Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]); R3.draw(PROPS.M.cube, MG.m(cx, .8, cz, ry, 3, .4, g.l * .5), { tint: [1, 1, 1, 1], noCast: true }); }
        { const q = T.at(0); for (let k = -5; k < 5; k++) MG.box(q.x - q.tz * (k * 16 + 8), .8, q.z + q.tx * (k * 16 + 8), 16, .5, 16, { t: (k & 1) ? .05 : 1, ry: Math.atan2(q.tx, q.tz), noCast: true }); }
        for (const d of deco) MG.box(d.x, 0, d.z, d.w, d.h, d.d, { t: d.t });
        R3.draw(T.walls(), null, {});
        for (let i = 0; i < 8; i++) { const q = T.at(i / 8 * T.L + 60); const x = q.x - q.tz * (T.W + 30), z = q.z + q.tx * (T.W + 30); R3.draw(PROPS.M.lamp, MG.m(x, 0, z, 0, 1.2), {}); L.push({ x, y: 70, z, r: 260, c: [1, .93, .8], i: .8 }); }
        for (const b of boxes) if (b.cd <= 0) { R3.draw(PROPS.M.cubeC, MG.m(b.x, 18 + Math.sin(I.t * 3 + b.x) * 4, b.z, I.t * 2, 22), { tint: [1, 1, 1, 1], emis: [.6, .6, .55] }); }
        for (const tr of traps) { MG.cyl(tr.x, 0, tr.z, 5, 22, { tint: [.7, .9, .75, 1], emis: [.1, .25, .12] }); }
        for (const b of birds) R3.draw(LIFE.M.birdFly || PROPS.M.sphere, MG.m(b.x, b.y, b.z, Math.atan2(b.tg.x - b.x, b.tg.z - b.z), 2.2), { tint: [.8, .8, .82, 1] });
        for (const k of karts) { const m = MG.m(k.x, 0, k.z, k.a, 1.8); R3.draw(PROPS.M.car[k.type], m, { tint: MG.pastel(k.p, .7) }); R3.draw(PROPS.M.carGlow, m, {}); MG.disc(k.x, 1, k.z, 60, MG.colA(k.p, .55)); if (k.boost > 0) R3.glow(PROPS.M.sphere, MG.m(k.x - Math.sin(k.a) * 34, 10, k.z - Math.cos(k.a) * 34, 0, 10 + Math.random() * 6), { tint: [1, .8, .5, .8] }); L.push({ x: k.x, y: 50, z: k.z, r: 130, c: MG.col(k.p), i: 1.1 }); }
        return MG.env(cam, L.slice(0, 40), { shadowR: 1000 });
      },
      hud(c) {
        const rank = karts.slice().sort((a, b) => (b.fin ? 1e6 - b.fin : b.prog) - (a.fin ? 1e6 - a.fin : a.prog)); MG.chips(c, rank.map(k => k.p), p => { const k = karts.find(k => k.p === p); return k.fin ? 'ZIEL ' + k.fin + '.' : `R ${Math.min(LAPS, k.lap + 1)}/${LAPS}` + (k.item ? '  ★' : ''); });
        MG.timer(c, DUR - elapsed, DUR); const s = LW / R3.cw;
        for (const k of karts) { const [x, y] = R3.project(k.x, 40, k.z); MG.label(c, k.p, x * s, y * s - 26); }
      }
    };
    return I;
  }
});

/* ---------- Dachschaden (platform brawler, side view) ---------- */
MG.reg({
  id: 'smash', name: 'Dachschaden', icon: '🥊', tag: 'Prügelei von oben · Runterschubsen', minP: 2, duel: true, ctrl: 'brawl', gest: ['brawl'],
  story: 'Dachparty über der Neonmeile. Jemand hat das letzte Bier genommen. Ab jetzt wird diskutiert. Mit Baguettes. Wer drei Mal vom Dach fliegt, geht heim.',
  howto: 'Stick: laufen (so wie du am Tisch sitzt). A: Baguette-Schlag, du drehst dich automatisch zum nächsten Gegner. B: Ausweichsprung, kurz unverwundbar. Der Bogen vor dir zeigt die Reichweite, er leuchtet, wenn du triffst. Je mehr Prozent jemand hat, desto weiter fliegt er. Wer über den Rand fliegt, verliert ein Leben.',
  create(players, opt = {}) {
    const DUR = 90, LIVES = opt.duel ? 2 : 3, R = 440, REACH = 120, ARC = 1.1; const n = players.length;
    const OBS = [[-170, -120, 46], [190, 90, 40], [40, -230, 34], [-60, 210, 30]];
    const F = players.map((p, i) => { const a = i / n * TAU; return { p, x: Math.cos(a) * 220, z: Math.sin(a) * 160, vx: 0, vz: 0, face: a + Math.PI, dmg: 0, lives: LIVES, dead: 0, inv: 0, cd: 0, atk: 0, dash: 0, dcd: 0, hit: 0, kos: 0, ko: 0, last: null, fall: 0 }; });
    let el = 0, freeze = 0; const sparks = [];
    const angTo = (f, o) => Math.atan2(o.x - f.x, o.z - f.z);
    const dAng = (a, b) => ((a - b + Math.PI * 3) % TAU) - Math.PI;
    const inReach = (f, o) => { const d = Math.hypot(o.x - f.x, o.z - f.z); return d < REACH + 26 && Math.abs(dAng(angTo(f, o), f.face)) < ARC / 2 + .25; };
    function punch(f) {
      if (f.dead || f.cd > 0 || f.fall) return; f.cd = .3; f.atk = .2; Audio.sfx.swing();
      const near = F.filter(o => o !== f && !o.dead && o.lives > 0 && !o.fall && Math.hypot(o.x - f.x, o.z - f.z) < REACH + 60).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0]; if (near) f.face = angTo(f, near);
      f.vx += Math.sin(f.face) * 170; f.vz += Math.cos(f.face) * 170;
      for (const o of F) { if (o === f || o.dead || o.inv > 0 || o.dash > 0 || o.fall) continue; if (inReach(f, o)) {
        o.dmg += irnd(8, 13); freeze = .07; const kb = 240 + o.dmg * 6.5; const a = angTo(f, o); o.vx = Math.sin(a) * kb; o.vz = Math.cos(a) * kb; o.hit = .22 + o.dmg / 320; o.last = f; HOST.shake(clamp(o.dmg / 300, .08, .5)); Audio.sfx.punch(); vib(o.p, [80]); vib(f.p, [30]);
        for (let k = 0; k < 8; k++) sparks.push({ x: o.x, z: o.z, y: 40, vx: rnd(-300, 300), vz: rnd(-300, 300), vy: rnd(100, 300), t: 0 });
      } }
    }
    function dash(f) { if (f.dead || f.dcd > 0 || f.fall) return; f.dcd = 1.1; f.dash = .25; const ax = f.p.ax || { x: 0, y: 0 }; const a = Math.hypot(ax.x, ax.y) > .3 ? Math.atan2(ax.x, ax.y) : f.face; f.vx = Math.sin(a) * 700; f.vz = Math.cos(a) * 700; Audio.sfx.whoosh(); }
    const I = {
      t: 0, done: false,
      ui(p) { const f = F.find(f => f.p === p); return MG.padUI('brawl', { label: f.lives > 0 ? `${'♥'.repeat(f.lives)}  ${Math.round(f.dmg)} %` : 'Raus. Bier holen.', out: f.lives <= 0, btnA: 'SCHLAG', btnB: 'AUSWEICHEN' }); },
      input(p, d) { const f = F.find(f => f.p === p); if (d.a !== 'btn') return; if (d.b === 'A') punch(f); if (d.b === 'B') dash(f); },
      botTick(p, dt) {
        const f = F.find(f => f.p === p); if (f.dead || f.lives <= 0) return; const tg = F.filter(o => o !== f && o.lives > 0 && !o.dead).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0];
        let mx = 0, mz = 0; const dc = Math.hypot(f.x, f.z); if (dc > R - 90) { mx = -f.x / dc; mz = -f.z / dc; } else if (tg) { const dx = tg.x - f.x, dz = tg.z - f.z, d = Math.hypot(dx, dz) || 1; if (d > 80) { mx = dx / d; mz = dz / d; } if (d < REACH + 20 && Math.random() < dt * 5) punch(f); if (tg.atk > 0 && d < 140 && Math.random() < dt * 2) dash(f); }
        p.ax = { x: mx, y: mz, f: 0, b: 0 };
      },
      update(dt) {
        I.t += dt; if (freeze > 0) { freeze -= dt; return; } el += dt;
        for (const f of F) {
          if (f.lives <= 0) continue;
          if (f.dead) { f.dead -= dt; if (f.dead <= 0) { f.dead = 0; f.fall = 0; f.x = rnd(-80, 80); f.z = rnd(-60, 60); f.vx = f.vz = 0; f.dmg = 0; f.inv = 2; } continue; }
          if (f.fall) { f.fall += dt; f.x += f.vx * dt; f.z += f.vz * dt; if (f.fall > .7) { f.lives--; f.dead = 1.4; if (f.last && f.last.lives > 0) f.last.kos++; f.ko = el; HOST.pushUI(f.p); } continue; }
          f.inv = Math.max(0, f.inv - dt); f.cd -= dt; f.atk -= dt; f.hit -= dt; f.dash -= dt; f.dcd -= dt;
          const ax = f.p.ax || { x: 0, y: 0 }; const l = Math.hypot(ax.x, ax.y);
          if (f.hit <= 0 && f.dash <= 0) { const k = Math.min(1, dt * 12); f.vx = lerp(f.vx, clamp(ax.x, -1, 1) * 330, k); f.vz = lerp(f.vz, clamp(ax.y, -1, 1) * 330, k); if (l > .25 && f.atk <= 0) f.face = Math.atan2(ax.x, ax.y); }
          else { const k = Math.pow(f.dash > 0 ? .02 : .35, dt); f.vx *= k; f.vz *= k; }
          f.x += f.vx * dt; f.z += f.vz * dt;
          for (const [ox, oz, r] of OBS) { const dx = f.x - ox, dz = f.z - oz, d = Math.hypot(dx, dz), m = r + 26; if (d < m && d > .01) { f.x = ox + dx / d * m; f.z = oz + dz / d * m; } }
          if (Math.hypot(f.x, f.z) > R + 10) { f.fall = .001; HOST.shake(.4); Audio.sfx.ko(); vib(f.p, [400]); FX.float(LW / 2, 300, f.lives > 1 ? `${f.p.name} fliegt vom Dach!` : `${f.p.name} ist raus!`, '#1c1b1a', 50); }
        }
        for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const A = F[i], B = F[j]; if (A.dead || B.dead || A.fall || B.fall || A.lives <= 0 || B.lives <= 0) continue; MG.collide(A, B, 26, 26, .6); }
        for (const s of sparks) { s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt; s.vy -= 900 * dt; } for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].t > .4) sparks.splice(i, 1);
        if (el > DUR || F.filter(f => f.lives > 0).length <= 1) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const f = F.find(f => f.p === p); return f.lives * 10000 + (f.lives > 0 ? 1000 - f.dmg : f.ko) + f.kos * .1; }); const scores = {}; F.forEach(f => scores[f.p.id] = f.lives > 0 ? `${f.lives} Leben, ${Math.round(f.dmg)} %` : `${f.kos} KOs`); return { order, scores }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540, dist: 3000 }); const L = [];
        MG.box(0, -900, 0, 3000, 10, 2000, { t: .55 }); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, d = 760 + (k % 3) * 120; MG.box(Math.cos(a) * d * 1.4, -900, Math.sin(a) * d * .8, 220, 600 + (k % 4) * 120, 200, { t: .7, noCast: true }); }
        R3.draw(PROPS.M.cyl, MG.m(0, -600, 0, 0, R, 600, R), { tint: [.86, .85, .82, 1] }); R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, R + 6, 6, R + 6), { tint: [.8, .79, .76, 1] }); for (let k = -4; k <= 4; k++) MG.box(k * 95, 6, 0, 3, .6, Math.sqrt(Math.max(0, R * R - (k * 95) ** 2)) * 2, { t: .68, noCast: true });
        for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; MG.box(Math.cos(a) * (R - 6), 0, Math.sin(a) * (R - 6), 40, 4, 4, { t: .5, ry: -a + Math.PI / 2, noCast: true }); }
        for (const [ox, oz, r] of OBS) { MG.cyl(ox, 0, oz, r, 40, { t: .8 }); MG.cyl(ox, 40, oz, r * .6, 6, { t: .55 }); }
        for (const f of F) {
          if (f.lives <= 0 || f.dead) continue; const sc = f.fall ? Math.max(.05, 1 - f.fall * 1.3) : 1; const yy = f.fall ? -f.fall * 400 : f.dash > 0 ? 18 : 0;
          const mood = f.hit > 0 ? 'sad' : f.atk > 0 ? 'punch' : Math.hypot(f.vx, f.vz) > 40 ? 'run' : 'idle';
          const blink = f.inv > 0 && Math.floor(I.t * 12) % 2; if (!blink) AV.draw(f.p.av, f.x, yy, f.z, 2.5 * sc, { t: I.t, ry: f.face, mood, ph: I.t * 14, col: f.p.col, seed: f.p.seed });
          if (f.fall) continue;
          MG.disc(f.x, 7, f.z, 34, MG.colA(f.p, .7)); L.push({ x: f.x, y: 90, z: f.z, r: 170, c: MG.col(f.p), i: .8 });
          const sw = f.atk > 0 ? 1 - f.atk / .2 : 0; const wa = f.face + (f.atk > 0 ? lerp(-.9, .7, ease.out(sw)) : -.9); const bl = 70;
          R3.draw(PROPS.M.cubeC, MG.m(f.x + Math.sin(wa) * (22 + bl / 2), 42, f.z + Math.cos(wa) * (22 + bl / 2), wa, 11, 11, bl), { tint: [.93, .78, .5, 1] });
          const hot = F.some(o => o !== f && !o.dead && !o.fall && o.lives > 0 && o.inv <= 0 && inReach(f, o));
          for (let k = 0; k < 9; k++) { const a = f.face - ARC / 2 + k / 8 * ARC; MG.box(f.x + Math.sin(a) * REACH, 8, f.z + Math.cos(a) * REACH, 8, 1.5, 8, { tint: [...MG.col(f.p), 1], emis: hot ? MG.col(f.p).map(v => v * .8) : null, noCast: true }); }
        }
        for (const s of sparks) R3.glow(PROPS.M.sphere, MG.m(s.x, s.y, s.z, 0, 5), { tint: [1, .9, .6, 1 - s.t / .4] });
        return MG.env(cam, L, { sunDir: [-.3, -1, -.35], shadowCenter: [0, 0, 0], shadowR: 900 });
      },
      hud(c) {
        MG.chips(c, players, p => { const f = F.find(f => f.p === p); return f.lives > 0 ? `${'♥'.repeat(f.lives)} ${Math.round(f.dmg)} %` : 'raus'; }, { out: p => F.find(f => f.p === p).lives <= 0 }); MG.timer(c, DUR - el, DUR);
        const s = LW / R3.cw; for (const f of F) { if (f.lives <= 0 || f.dead || f.fall) continue; const [x, y] = R3.project(f.x, 110, f.z); MG.label(c, f.p, x * s, y * s, `${Math.round(f.dmg)} %`); }
      }
    };
    return I;
  }
});

/* ---------- Tag-Revier (graffiti turf painting) ---------- */
MG.reg({
  id: 'paint', name: 'Tag-Revier', icon: '🎨', tag: 'Revier markieren', minP: 2, ctrl: 'paint', gest: ['paint'],
  story: 'Der Hinterhof gehört dem, der ihn zuerst zutaggt. Das Ordnungsamt kommt in 45 Sekunden. Sprüh, was die Dose hergibt.',
  howto: 'Stick bewegen: du sprühst automatisch deine Farbe auf den Boden. Knopf »: kurzer Sprint. Die meisten Felder am Ende gewinnen.',
  create(players) {
    const NX = 22, NZ = 12, TS = 60, DUR = 70; const grid = new Int8Array(NX * NZ).fill(-1); const ox = -NX * TS / 2, oz = -NZ * TS / 2; let elapsed = 0;
    const obs = [[-330, -120], [330, 120], [0, 0], [-330, 150], [330, -150]];
    const R = players.map((p, i) => { const a = i / players.length * TAU; return { p, x: Math.cos(a) * 500, z: Math.sin(a) * 260, vx: 0, vz: 0, sprint: 0, cd: 0, ry: 0, tx: 0, tz: 0 }; });
    const count = id => { let n = 0; for (const v of grid) if (v === id) n++; return n; };
    const I = {
      t: 0, done: false,
      ui(p) { return MG.padUI('paint', { label: `${count(p.id)} Felder`, btnA: '»' }); },
      input(p, d) { const r = R.find(r => r.p === p); if (d.a === 'btn' && r.cd <= 0) { r.sprint = .5; r.cd = 2.5; Audio.sfx.spray(); } },
      botTick(p, dt) { const r = R.find(r => r.p === p); if (!r.tt || Math.random() < dt * .8 || Math.hypot(r.tx - r.x, r.tz - r.z) < 40) { let best = null, bd = 1e9; for (let k = 0; k < 14; k++) { const i = irnd(0, NX - 1), j = irnd(0, NZ - 1); if (grid[j * NX + i] === p.id) continue; const x = ox + (i + .5) * TS, z = oz + (j + .5) * TS; const d = Math.hypot(x - r.x, z - r.z) + rnd(200); if (d < bd) { bd = d; best = [x, z]; } } if (best) { r.tx = best[0]; r.tz = best[1]; r.tt = 1; } } MG.steer(p, r.tx, r.tz, r.x, r.z, .15); if (r.cd <= 0 && Math.random() < dt * .4) I.input(p, { a: 'btn' }); },
      update(dt) {
        I.t += dt; elapsed += dt;
        for (const r of R) {
          const ax = r.p.ax || { x: 0, y: 0 }; const m = Math.min(1, Math.hypot(ax.x, ax.y)); const sp = 280 * (r.sprint > 0 ? 2 : 1);
          r.vx = lerp(r.vx, ax.x * sp, Math.min(1, dt * 10)); r.vz = lerp(r.vz, ax.y * sp, Math.min(1, dt * 10)); r.sprint -= dt; r.cd -= dt;
          r.x = clamp(r.x + r.vx * dt, ox + 15, -ox - 15); r.z = clamp(r.z + r.vz * dt, oz + 15, -oz - 15); if (m > .1) r.ry = Math.atan2(r.vx, r.vz);
          for (const [x, z] of obs) MG.collide({ x, z, vx: 0, vz: 0 }, r, 30, 18, .5);
          for (const [dx, dz] of [[0, 0], [-18, 0], [18, 0], [0, -18], [0, 18]]) { const i = Math.floor((r.x + dx - ox) / TS), j = Math.floor((r.z + dz - oz) / TS); if (i >= 0 && j >= 0 && i < NX && j < NZ) { const k = j * NX + i; if (grid[k] !== r.p.id) { grid[k] = r.p.id; if (!r.p.bot && Math.random() < .2) Audio.sfx.spray(); } } }
        }
        for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) MG.collide(R[i], R[j], 20, 20, 1.6);
        if (Math.floor(I.t * 2) !== I._u) { I._u = Math.floor(I.t * 2); players.forEach(p => HOST.pushUI(p)); }
        if (elapsed > DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => count(p.id)); const scores = {}; players.forEach(p => scores[p.id] = count(p.id) + ' Felder'); return { order, scores }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 20], yaw: 0, pitch: 1.05, size: 450 }); const L = [];
        MG.box(0, -30, 0, NX * TS + 120, 30, NZ * TS + 120, { t: .3 });
        for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const v = grid[j * NX + i]; const x = ox + (i + .5) * TS, z = oz + (j + .5) * TS; const p = v >= 0 ? players.find(q => q.id === v) : null; const tint = p ? MG.pastel(p, .95) : ((i + j) & 1 ? [.5, .5, .5, 1] : [.45, .45, .46, 1]); R3.draw(PROPS.M.cube, MG.m(x, 1, z, 0, TS - 3, 2, TS - 3), { tint, emis: p ? MG.col(p, .18) : null, noCast: true }); }
        MG.box(0, 0, oz - 40, NX * TS + 120, 160, 30, { t: .78 }); MG.box(ox - 45, 0, 0, 30, 120, NZ * TS + 60, { t: .7 }); MG.box(-ox + 45, 0, 0, 30, 120, NZ * TS + 60, { t: .7 });
        for (let k = 0; k < 6; k++) R3.draw(PROPS.M.cube, MG.m(-560 + k * 220, 90, oz - 24, 0, 160, 60, 2), { tint: [.85, .85, .85, 1], texGlow: 0 });
        for (const [x, z] of obs) { R3.draw(PROPS.M.dumpster || PROPS.M.cube, MG.m(x, 0, z, .3, 1.3), { tint: [.7, .72, .7, 1] }); }
        for (const x of [-500, 0, 500]) { R3.draw(PROPS.M.lamp, MG.m(x, 0, oz - 10, 0, 1.4), {}); L.push({ x, y: 90, z: oz + 40, r: 360, c: [1, .93, .8], i: .7 }); }
        for (const r of R) { const moving = Math.hypot(r.vx, r.vz) > 30; AV.draw(r.p.av, r.x, 2, r.z, 1.5, { t: I.t, ry: r.ry, mood: moving ? 'run' : 'idle', ph: I.t * 15, col: r.p.col, seed: r.p.seed }); MG.disc(r.x, 2, r.z, 36, MG.colA(r.p, .7)); if (moving) R3.glow(PROPS.M.sphere, MG.m(r.x - Math.sin(r.ry) * 20 + rnd(-6, 6), 8, r.z - Math.cos(r.ry) * 20, 0, 8 + rnd(4)), { tint: MG.colA(r.p, .6) }); L.push({ x: r.x, y: 70, z: r.z, r: 150, c: MG.col(r.p), i: 1 }); }
        return MG.env(cam, L);
      },
      hud(c) { MG.chips(c, players, p => count(p.id)); MG.timer(c, DUR - elapsed, DUR); const s = LW / R3.cw; for (const r of R) { const [x, y] = R3.project(r.x, 80, r.z); MG.label(c, r.p, x * s, y * s); } }
    };
    return I;
  }
});

/* ---------- Farb-Artillerie (arcade: everyone fires at will, paint the roofscape) ---------- */
MG.reg({
  id: 'cannon', name: 'Farb-Artillerie', icon: '🎯', tag: 'Fadenkreuz · Dauerfeuer · Karte bemalen', minP: 2, ctrl: 'shoot', gest: ['shoot'],
  story: 'Das größte Flachdach von Hit. Jeder hat eine Farbkanone mit Dauerfeuer, niemand hat eine Genehmigung. Wem am Ende die meiste Fläche gehört, der gewinnt.',
  howto: 'Stick: Fadenkreuz bewegen, es ist schnell. FEUER gedrückt halten = Dauerfeuer, die Kugeln sind sofort da. Der Farbtank leert sich beim Schießen und füllt sich von selbst wieder. Farbe übermalt fremde Farbe. Wer eine fremde Kanone trifft, legt sie kurz lahm.',
  create(players) {
    const DUR = 45, MW = 2000, MD = 1120, CS = 40, GX = MW / CS, GZ = MD / CS, RATE = .11, CROSS = 1150; const n = players.length;
    const grid = new Int8Array(GX * GZ).fill(-1); const shade = new Float32Array(GX * GZ).map(() => rnd(.9, 1.06));
    const B = players.map((p, i) => { const a = i / n * TAU + .4; const x = Math.cos(a) * 900, z = Math.sin(a) * 470; return { p, i, x, z, cx: x * .55, cz: z * .55, cd: 0, tank: 1, empty: 0, stun: 0, shots: 0, hits: 0, cells: 0, kick: 0 }; });
    let el = 0; const shells = [], booms = []; let mesh = null, dirty = false, rb = 0;
    const count = () => { B.forEach(b => b.cells = 0); for (const o of grid) if (o >= 0) B[o].cells++; };
    const pct = b => Math.round(b.cells / grid.length * 100);
    function paint(b, x, z, r) { const g0 = Math.max(0, Math.floor((x - r + MW / 2) / CS)), g1 = Math.min(GX - 1, Math.floor((x + r + MW / 2) / CS)), h0 = Math.max(0, Math.floor((z - r + MD / 2) / CS)), h1 = Math.min(GZ - 1, Math.floor((z + r + MD / 2) / CS)); for (let gz = h0; gz <= h1; gz++) for (let gx = g0; gx <= g1; gx++) { const cx = -MW / 2 + (gx + .5) * CS, cz = -MD / 2 + (gz + .5) * CS; if (Math.hypot(cx - x, cz - z) < r * (.85 + Math.random() * .3)) grid[gz * GX + gx] = b.i; } dirty = true; }
    function rebuild() { if (mesh) R3.free(mesh); const g = new GB(); for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) { const o = grid[gz * GX + gx]; if (o < 0) continue; const c = pRGB(B[o].p.col, 56, 80), k = shade[gz * GX + gx]; g.color(c[0] * k, c[1] * k, c[2] * k, 0); const x = -MW / 2 + (gx + .5) * CS, z = -MD / 2 + (gz + .5) * CS; g.box(x, 1, z, CS * 1.02, .8, CS * 1.02, { faces: 't' }); } mesh = R3.mesh(g); dirty = false; rb = .12; count(); }
    function fire(b) {
      if (b.cd > 0 || b.stun > 0 || b.empty > 0) return; b.cd = RATE; b.tank -= .075; b.shots++; b.kick = .06; if (b.tank <= 0) { b.tank = 0; b.empty = .9; }
      const sx = rnd(-22, 22), sz = rnd(-22, 22); const d = Math.hypot(b.cx - b.x, b.cz - b.z); shells.push({ b, x0: b.x, z0: b.z, tx: b.cx + sx, tz: b.cz + sz, t: 0, T: .16 + d / 4200, h: 60 + d * .12 }); if (Math.random() < .5) Audio.sfx.cannon();
    }
    const I = {
      t: 0, done: false,
      ui(p) { const b = B.find(b => b.p === p); return MG.padUI('shoot', { k: 'c' + (b.stun > 0 ? 's' : 'a'), label: b.stun > 0 ? 'Eingesaut! Kanone tropft …' : 'Zielen und draufhalten!', btnA: 'FEUER' }); },
      input() { },
      botTick(p, dt) {
        const b = B.find(b => b.p === p); b.bt = (b.bt || 0) - dt; if (b.bt <= 0 || !b.goal) { b.bt = rnd(.6, 1.6); if (Math.random() < .12) { const o = pick(B.filter(o => o !== b)); b.goal = [o.x, o.z]; } else { let gi = -1; for (let k = 0; k < 20; k++) { const j = irnd(0, grid.length - 1); if (grid[j] !== b.i) { gi = j; break; } } b.goal = gi < 0 ? [rnd(-800, 800), rnd(-450, 450)] : [-MW / 2 + (gi % GX + .5) * CS, -MD / 2 + (Math.floor(gi / GX) + .5) * CS]; } }
        const dx = b.goal[0] - b.cx, dz = b.goal[1] - b.cz, d = Math.hypot(dx, dz) || 1; p.ax = { x: clamp(dx / 120, -1, 1) * (d > 30 ? 1 : 0), y: clamp(dz / 120, -1, 1) * (d > 30 ? 1 : 0), f: d < 140 && b.tank > .15 ? 1 : 0, b: 0 };
      },
      update(dt) {
        I.t += dt; el += dt;
        for (const b of B) {
          b.cd -= dt; b.kick -= dt; if (b.empty > 0) b.empty -= dt; if (b.stun > 0) { b.stun -= dt; if (b.stun <= 0) HOST.pushUI(b.p); }
          const ax = b.p.ax || { x: 0, y: 0, f: 0 }; b.cx = clamp(b.cx + clamp(ax.x, -1, 1) * CROSS * dt, -MW / 2, MW / 2); b.cz = clamp(b.cz + clamp(ax.y, -1, 1) * CROSS * dt, -MD / 2, MD / 2);
          if (ax.f && el < DUR) fire(b); else b.tank = Math.min(1, b.tank + dt * .45);
        }
        for (let i = shells.length - 1; i >= 0; i--) {
          const s = shells[i]; s.t += dt; if (s.t < s.T) continue; shells.splice(i, 1); booms.push({ x: s.tx, z: s.tz, t: 0, c: MG.col(s.b.p) }); if (Math.random() < .35) Audio.sfx.splat();
          paint(s.b, s.tx, s.tz, rnd(52, 70));
          for (const o of B) if (o !== s.b && o.stun <= 0 && Math.hypot(o.x - s.tx, o.z - s.tz) < 70) { o.stun = 1.6; s.b.hits++; vib(o.p, [250, 60, 120]); vib(s.b.p, [40, 30, 40]); HOST.shake(.2); FX.float(LW / 2, 220, `${s.b.p.name} saut ${o.p.name} ein!`, '#1c1b1a', 34); HOST.pushUI(o.p); }
        }
        for (const bm of booms) bm.t += dt; for (let i = booms.length - 1; i >= 0; i--) if (booms[i].t > .45) booms.splice(i, 1);
        rb -= dt; if (dirty && rb <= 0) rebuild();
        if (el >= DUR && !shells.length) { if (dirty) rebuild(); count(); I.done = true; if (mesh) { R3.free(mesh); mesh = null; } }
      },
      result() { count(); const order = MG.rankBy(players, p => { const b = B.find(b => b.p === p); return b.cells * 100 + b.hits; }); const scores = {}; B.forEach(b => scores[b.p.id] = `${pct(b)} % Fläche · ${b.hits} Treffer`); const best = B.slice().sort((a, b) => b.cells - a.cells)[0]; return { order, scores, records: [{ key: 'artillerie', label: 'Farb-Artillerie (% Fläche)', v: pct(best), p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 620 }); const L = [];
        MG.box(0, -30, 0, MW + 600, 30, MD + 500, { t: .55 }); MG.box(0, -2, 0, MW, 3, MD, { t: .86 });
        for (let x = -MW / 2; x <= MW / 2; x += 200) MG.box(x, 0, 0, 2, 1.4, MD, { t: .7, noCast: true }); for (let z = -MD / 2; z <= MD / 2; z += 160) MG.box(0, 0, z, MW, 1.4, 2, { t: .7, noCast: true });
        for (const [x, z] of [[-MW / 2 - 140, -300], [-MW / 2 - 160, 260], [MW / 2 + 150, -200], [MW / 2 + 140, 330], [-500, -MD / 2 - 140], [450, MD / 2 + 150], [0, -MD / 2 - 160]]) MG.box(x, 0, z, 120, 60, 90, { t: .8 });
        if (mesh) R3.draw(mesh, null, { noCast: true });
        for (const b of B) {
          const st = b.stun > 0; MG.cyl(b.x, 0, b.z, 70, 30, { tint: MG.pastel(b.p, .5) });
          const ang = Math.atan2(b.cx - b.x, b.cz - b.z); const kick = b.kick > 0 ? 8 : 0;
          R3.draw(PROPS.M.cyl, MG.m(b.x, 52, b.z, ang, 13, 56 - kick, 13, 1.0 - (st ? .5 : 0)), { tint: st ? [...MG.col(b.p), 1] : [.35, .35, .37, 1] }); MG.ball(b.x, 44, b.z, 24, { t: .5 });
          AV.draw(b.p.av, b.x - Math.sin(ang) * 46, 30, b.z - Math.cos(ang) * 46, 1.15, { t: I.t, ry: ang, mood: st ? 'sad' : 'punch', ph: I.t * 10, col: b.p.col, seed: b.p.seed });
          R3.glow(PROPS.M.ring, MG.m(b.cx, 4, b.cz, I.t * 2, 46), { tint: [...MG.col(b.p), .95] }); R3.glow(PROPS.M.ring, MG.m(b.cx, 4, b.cz, -I.t * 3, 16), { tint: [...MG.col(b.p), .9] });
          L.push({ x: b.cx, y: 80, z: b.cz, r: 160, c: MG.col(b.p), i: .7 });
        }
        for (const s of shells) { const u = s.t / s.T; const x = lerp(s.x0, s.tx, u), z = lerp(s.z0, s.tz, u), y = 60 + Math.sin(u * Math.PI) * s.h; MG.ball(x, y, z, 11, { tint: MG.pastel(s.b.p, .95), noCast: true }); }
        for (const bm of booms) { const k = bm.t / .45; R3.glow(PROPS.M.sphere, MG.m(bm.x, 10, bm.z, 0, 30 + k * 60, 10, 30 + k * 60), { tint: [...bm.c, (1 - k) * .5] }); }
        return MG.env(cam, L, { exposure: .95, sunCol: [.85, .82, .76] });
      },
      hud(c) {
        MG.chips(c, players, p => { const b = B.find(b => b.p === p); return `${pct(b)} % Fläche` + (b.stun > 0 ? ' · 💦' : ''); }); MG.timer(c, DUR - el, DUR);
        const tot = grid.length; let x = LW / 2 - 400; const w = 800; G.panel(c, x - 6, LH - 66, w + 12, 34, 4); const free = tot - B.reduce((s, b) => s + b.cells, 0);
        for (const b of B.slice().sort((a, b) => b.cells - a.cells)) { const ww = w * b.cells / tot; c.fillStyle = pRGBs(b.p.col, 58); c.fillRect(x, LH - 60, ww, 22); x += ww; } c.fillStyle = '#d8d3c8'; c.fillRect(x, LH - 60, w * free / tot, 22);
        const s = LW / R3.cw; for (const b of B) { const [x, y] = R3.project(b.x, 120, b.z); MG.label(c, b.p, x * s, y * s, b.stun > 0 ? 'EINGESAUT' : b.empty > 0 ? 'Tank leer …' : ''); const [qx, qy] = R3.project(b.cx, 4, b.cz); MG.cursor(c, b.p, qx * s, qy * s, { r: 22, fire: (b.p.ax || {}).f && b.empty <= 0, hint: false }); const bw = 90; c.fillStyle = 'rgba(28,27,26,.25)'; c.fillRect(x * s - bw / 2, y * s + 22, bw, 7); c.fillStyle = pRGBs(b.p.col, 45); c.fillRect(x * s - bw / 2, y * s + 22, bw * b.tank, 7); }
      }
    };
    return I;
  }
});

/* ---------- Kassen-Sprint (tap race with shopping carts, duel capable) ---------- */
MG.reg({
  id: 'sprint', name: 'Kassen-Sprint', icon: '🛒', tag: 'Tippen bis der Daumen glüht', minP: 2, duel: true, ctrl: 'tap', gest: ['tap'],
  story: 'Hitmarkt, Samstag, 19:58. Durchsage: „Kasse 3 öffnet für Sie.“ Alle hören es gleichzeitig. Alle haben einen Wagen mit einem kaputten Rad.',
  howto: 'Tippe so schnell du kannst auf den großen Knopf (oder schüttle das Handy), um deinen Einkaufswagen zur Kasse zu schieben. Wer zuerst die Ware aufs Band legt, gewinnt.',
  create(players) {
    const LEN = 1500, DUR = 45; const R = players.map((p, i) => ({ p, x: -LEN / 2, v: 0, fin: 0, taps: 0, lane: i, wob: Math.random() * 6 })); let elapsed = 0, finN = 0;
    const tap = r => { if (r.fin) return; r.v += 24; r.taps++; if (r.taps % 9 === 0) Audio.sfx.bump(); };
    const goods = [[.95, .55, .5], [.55, .75, .95], [.98, .85, .45], [.6, .85, .6], [.85, .6, .85], [.95, .95, .9]];
    const I = {
      t: 0, done: false,
      ui(p) { const r = R.find(r => r.p === p); return { type: 'tap', label: r.fin ? `An der Kasse! Platz ${r.fin}` : 'SCHIEBEN!', btn: '🛒', locked: !!r.fin, shake: true }; },
      input(p, d) { if (d.a === 'tap' || d.a === 'btn' || d.a === 'shake') tap(R.find(r => r.p === p)); },
      botTick(p, dt) { const r = R.find(r => r.p === p); r.bacc = (r.bacc || 0) + dt * rnd(5.5, 8.5); while (r.bacc > 1) { r.bacc--; tap(r); } },
      update(dt) {
        I.t += dt; elapsed += dt;
        for (const r of R) { r.v *= Math.pow(.25, dt); r.v = Math.min(r.v, 460); if (!r.fin) { r.x += r.v * dt; if (r.x >= LEN / 2) { r.fin = ++finN; r.time = elapsed; Audio.sfx.ding(); vib(r.p, [100, 50, 200]); HOST.pushUI(r.p); } } }
        if (finN >= R.length || elapsed > DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const r = R.find(r => r.p === p); return r.fin ? 1e6 - r.fin : r.x; }); const scores = {}; R.forEach(r => scores[r.p.id] = r.fin ? `${r.time.toFixed(2)} s` : 'noch im Gang mit den Konserven'); const recs = R.filter(r => r.fin === 1).map(r => ({ key: 'kasse', label: 'Kassen-Sprint', v: +r.time.toFixed(2), p: r.p, low: true })); return { order, scores, records: recs }; },
      scene() {
        const lead = Math.max(...R.map(r => r.x)); const cx = clamp(lead + 60, -LEN / 2 + 250, LEN / 2 - 150);
        const cam = R3.orthoCam({ target: [cx, 0, 0], yaw: -.45, pitch: .5, size: 300 }); const L = []; const n = R.length; const lw = 110; const W = n * lw;
        MG.box(0, -10, 0, LEN + 1400, 10, W + 360, { t: .92 });
        for (let x = -LEN / 2 - 700; x < LEN / 2 + 700; x += 60) MG.box(x, 0, 0, 2, .5, W + 300, { t: .8, noCast: true });
        for (let k = 0; k <= n; k++) MG.box(0, 0, (k - n / 2) * lw, LEN + 1400, .6, 2, { t: .7, noCast: true });
        // shelves behind the lanes, full of products
        for (let x = -LEN / 2 - 600; x < LEN / 2 - 120; x += 170) {
          const z = -W / 2 - 110; MG.box(x, 0, z, 160, 170, 60, { t: .82 });
          const KINDS = ['can', 'bottle', 'cola', 'box', 'milk', 'can', 'doner']; for (let s = 0; s < 3; s++) { MG.box(x, 14 + s * 52, z + 10, 156, 3, 50, { t: .7, noCast: true }); const kd = KINDS[(Math.abs(Math.round(x / 170)) * 2 + s) % KINDS.length]; for (let j = 0; j < 6; j++) MG.prop(kd, x - 62 + j * 25, 17 + s * 52, z + 30, kd === 'box' || kd === 'doner' ? 1 : 1.25, { noCast: true }); }
        }
        // checkouts at the finish
        for (let k = 0; k < n; k++) {
          const z = (k - (n - 1) / 2) * lw; const fx = LEN / 2 + 40;
          MG.box(fx + 60, 0, z - 42, 170, 50, 24, { t: .55 }); MG.box(fx + 60, 50, z - 42, 160, 2, 22, { t: .18, noCast: true });
          MG.box(fx + 130, 50, z - 42, 26, 26, 26, { t: .35 }); MG.cyl(fx - 10, 0, z - 52, 3, 140, { t: .4 }); MG.box(fx - 10, 140, z - 52, 40, 26, 8, { tint: [.98, .9, .55, 1], noCast: true });
        }
        MG.box(LEN / 2 + 60, 230, 0, 30, 40, W * .7, { tint: [.96, .55, .5, 1], noCast: true });
        for (const r of R) {
          const z = (r.lane - (n - 1) / 2) * lw; const moving = r.v > 20; const wob = moving ? Math.sin(I.t * 22 + r.wob) * 2 : 0;
          AV.draw(r.p.av, r.x, 0, z, 1.5, { t: I.t, ry: Math.PI / 2, mood: r.fin ? 'cheer' : moving ? 'run' : 'idle', ph: r.x * .12, col: r.p.col, seed: r.p.seed });
          const cxp = r.x + 52, pc = MG.col(r.p);
          MG.box(cxp, 22 + Math.abs(wob) * .3, z + wob * .2, 58, 30, 44, { t: .88 }); MG.box(cxp, 20, z, 54, 2, 40, { t: .6, noCast: true });
          MG.box(cxp - 32, 46, z, 4, 4, 44, { tint: [...pc, 1], noCast: true }); MG.box(cxp - 30, 20, z - 20, 3, 28, 3, { t: .5, noCast: true }); MG.box(cxp - 30, 20, z + 20, 3, 28, 3, { t: .5, noCast: true });
          for (const [dx, dz] of [[-22, -18], [22, -18], [-22, 18], [22, 18]]) MG.ball(cxp + dx, 5, z + dz + (dx > 0 && dz > 0 ? wob : 0), 5, { t: .25, noCast: true });
          for (let j = 0; j < 4; j++) MG.box(cxp - 16 + j * 11, 38, z - 8 + (j % 2) * 14, 10, 14 + (j % 3) * 4, 10, { tint: [...goods[(j + r.lane) % goods.length], 1], noCast: true });
          MG.disc(r.x + 20, 1.5, z, 34, MG.colA(r.p, .7)); L.push({ x: r.x, y: 60, z, r: 140, c: pc, i: .7 });
        }
        return MG.env(cam, L.slice(0, 40), { shadowCenter: [cx, 0, 0], shadowR: 700 });
      },
      hud(c) { MG.chips(c, players, p => { const r = R.find(r => r.p === p); return r.fin ? `KASSE ${r.fin}.` : Math.round((r.x + LEN / 2) / LEN * 100) + ' %'; }); MG.timer(c, DUR - elapsed, DUR); const s = LW / R3.cw; for (const r of R) { const z = (r.lane - (R.length - 1) / 2) * 110; const [x, y] = R3.project(r.x, 75, z); MG.label(c, r.p, x * s, y * s); } }
    };
    return I;
  }
});

/* ---------- Rot, Gelb, Grün (reaction time, 6 light phases) ---------- */
MG.reg({
  id: 'reflex', name: 'Rot, Gelb, Grün', icon: '🚦', tag: 'Reaktionszeit an der Ampel', minP: 2, duel: true, ctrl: 'tap', gest: ['tap'],
  story: 'Die Kreuzung am Hitplatz. Das Ordnungsamt hat eine Ratte mit Stoppuhr eingestellt. Sie misst, wie schnell du bei Grün losgehst und wie schnell du bei Gelb wieder stehst.',
  howto: 'Bei GRÜN so schnell wie möglich LOS drücken, bei GELB so schnell wie möglich STOPP drücken. Jede schnelle Reaktion bringt dich ein Stück über die Kreuzung. Wer bei Rot noch läuft oder zu früh losgeht, bekommt Fehlpunkte und muss zurück. Sechs Ampelphasen.',
  create(players) {
    const PH = 6, YEL = 1.0, STEP = 1.2, FP = 45; const n = players.length;
    const R = players.map((p, i) => ({ p, walk: false, pts: 0, x: 0, rts: [], fp: 0, last: '', redT: 0, startedThis: false }));
    let light = 'red', lt = 0, ldur = 2.5, phase = 0, started = false, elapsed = 0, flash = 0;
    const ptsFor = ms => Math.round(clamp(100 - (ms - 180) / 7, 8, 100));
    const push = r => HOST.pushUI(r.p);
    const reward = (r, ms, kind) => { const pt = ptsFor(ms); r.rts.push(ms); r.pts += pt; r.last = `${kind} ${Math.round(ms)} ms · +${pt}`; };
    const foul = (r, why) => { r.fp++; r.pts -= FP; r.last = `${why} · Fehlpunkt (−${FP})`; Audio.sfx.siren(); vib(r.p, [300, 80, 300]); };
    const setLight = l => {
      if (light === 'green') R.forEach(r => { if (!r.walk && !r.startedThis) { r.rts.push(1500); r.last = 'Verpennt · +0'; } });
      if (l === 'red') R.forEach(r => { if (r.walk) { r.rts.push(YEL * 1000); foul(r, 'Bei Rot gelaufen'); r.redT = 0; } });
      light = l; lt = 0; flash = .35;
      if (l === 'green') { phase++; ldur = rnd(2.2, 3.6); R.forEach(r => r.startedThis = r.walk); Audio.sfx.go(); }
      else if (l === 'yellow') { ldur = YEL; Audio.sfx.tick(); }
      else { ldur = rnd(1.6, 3.4); Audio.sfx.buzz(); }
      R.forEach(push);
    };
    const I = {
      t: 0, done: false,
      ui(p) {
        const r = R.find(r => r.p === p); const nm = light === 'green' ? 'GRÜN' : light === 'yellow' ? 'GELB' : 'ROT';
        return { type: 'tap', k: light + (r.walk ? 'w' : 's') + r.last + phase, label: `${nm} · Phase ${Math.max(1, phase)}/${PH}`, btn: r.walk ? 'STOPP' : 'LOS', cls: light === 'green' ? 'go' : light === 'yellow' ? 'yel' : 'red', red: light === 'red', locked: !started || I.done, sub: r.last || 'Bei Grün LOS, bei Gelb STOPP.' };
      },
      input(p, d) {
        if (d.a !== 'tap' && d.a !== 'btn') return; const r = R.find(r => r.p === p); if (!started || I.done) return;
        if (!r.walk) {
          r.walk = true;
          if (light === 'green' && !r.startedThis) { r.startedThis = true; reward(r, lt * 1000, 'Los'); vib(p, 40); }
          else if (light === 'red') { foul(r, 'Fehlstart bei Rot'); r.redT = 0; }
          else if (light === 'yellow') { r.last = 'Bei Gelb los? Mutig.'; }
        } else {
          r.walk = false; vib(p, 40);
          if (light === 'yellow') reward(r, lt * 1000, 'Stopp');
          else if (light === 'green') r.last = 'Zu früh gestoppt';
          else r.last = 'Steht wieder';
        }
        push(r);
      },
      botTick(p, dt) {
        const r = R.find(r => r.p === p); if (!started) return;
        if (r.react === undefined || r.rl !== light + phase) { r.rl = light + phase; r.react = rnd(.24, .62) + (Math.random() < .08 ? .7 : 0); }
        const want = light === 'green';
        if (want !== r.walk && lt > r.react) I.input(p, { a: 'tap' });
        if (light === 'red' && !r.walk && lt > ldur - .15 && Math.random() < dt * .4) I.input(p, { a: 'tap' });
      },
      start() { started = true; setLight('red'); ldur = 1.6; },
      update(dt) {
        I.t += dt; elapsed += dt; lt += dt; flash = Math.max(0, flash - dt);
        if (lt > ldur) { if (light === 'red' && phase >= PH) { I.done = true; R.forEach(r => { r.walk = false; push(r); }); } else setLight(light === 'green' ? 'yellow' : light === 'yellow' ? 'red' : 'green'); }
        for (const r of R) {
          if (r.walk && light === 'red') { r.redT += dt; if (r.redT > 1) { r.redT = 0; foul(r, 'Läuft immer noch bei Rot'); push(r); } }
          const tx = Math.max(0, r.pts) * STEP; r.x += (tx - r.x) * Math.min(1, dt * 3);
        }
      },
      result() {
        const avg = r => r.rts.length ? r.rts.reduce((a, b) => a + b, 0) / r.rts.length : 9999;
        const order = MG.rankBy(players, p => { const r = R.find(r => r.p === p); return r.pts * 10000 - avg(r); });
        const scores = {}; R.forEach(r => scores[r.p.id] = `${r.pts} P · Ø ${Math.round(avg(r))} ms · ${r.fp} Fehlpunkt${r.fp === 1 ? '' : 'e'}`);
        const best = R.filter(r => r.fp === 0 && r.rts.length >= PH).sort((a, b) => avg(a) - avg(b))[0];
        return { order, scores, records: best ? [{ key: 'reflex', label: 'Ampel Ø Reaktion (ms)', v: Math.round(avg(best)), p: best.p, low: true }] : [] };
      },
      scene() {
        const LEN = PH * 2 * 100 * STEP, lane = 90, W = n * lane; const lead = Math.max(...R.map(r => r.x)); const cam = R3.orthoCam({ target: [0, 60, clamp(lead + 150, 450, LEN - 250)], yaw: .45, pitch: .5, size: 560 }); const L = [];
        MG.box(0, -10, LEN / 2, 2200, 10, LEN + 700, { t: .55 }); for (let z = 40; z < LEN; z += 70) MG.box(0, 0, z, W + 60, .8, 34, { t: .97, noCast: true });
        MG.box(0, 0, -120, 2200, 14, 200, { t: .8 }); MG.box(0, 0, LEN + 140, 2200, 14, 220, { t: .8 });
        const lx = W / 2 + 90, lz = LEN + 60; MG.cyl(lx, 0, lz, 8, 300, { t: .35 }); MG.box(lx, 250, lz, 70, 180, 50, { t: .25, cham: true }); MG.box(-lx, 0, lz + 40, 220, 60, 90, { t: .8 });
        const ci = light === 'red' ? 0 : light === 'yellow' ? 1 : 2; [[1, .25, .25], [1, .78, .2], [.3, .95, .5]].forEach((c, i) => { const on = i === ci; for (const dz of [-28, 28]) MG.ball(lx, 390 - i * 50, lz + dz, 18, { tint: on ? [...c, 1] : [.3, .3, .3, 1], emis: on ? c : null }); if (on) { R3.glow(PROPS.M.sphere, MG.m(lx, 390 - i * 50, lz + 30, 0, 40 + flash * 60), { tint: [...c, .35] }); L.push({ x: lx, y: 300, z: lz - 160, r: 900, c, i: 1.1 }); } });
        AV.draw({ sp: 0, fur: 2, top: 3, shade: 4, hat: 1, acc: 2 }, lx + 70, 14, lz + 20, 1.3, { t: I.t, ry: Math.PI + Math.sin(I.t * .7) * .4, mood: light === 'red' ? 'phone' : 'idle', col: 7, seed: 3 });
        R.forEach((r, i) => { const x = (i - (n - 1) / 2) * lane; MG.disc(x, 1.5, LEN, 34, MG.colA(r.p, .35)); AV.draw(r.p.av, x, 0, r.x, 2, { t: I.t, ry: 0, mood: I.done ? 'cheer' : r.walk && light === 'red' ? 'sad' : r.walk ? 'run' : 'idle', ph: I.t * 6, col: r.p.col, seed: r.p.seed }); L.push({ x, y: 80, z: r.x + 20, r: 160, c: MG.col(r.p), i: .9 }); });
        return MG.env(cam, L, { shadowR: 1400, shadowCenter: [0, 0, LEN / 2] });
      },
      hud(c) {
        MG.chips(c, players, p => { const r = R.find(r => r.p === p); return `${r.pts} P` + (r.fp ? ` · ${r.fp}×🚨` : ''); });
        G.text(c, `PHASE ${Math.max(1, phase)} / ${PH}`, LW / 2, 150, 30, '#1c1b1a', 'center', 'rgba(255,253,248,.9)');
        const txt = !started ? 'GLEICH GEHT ES LOS' : light === 'green' ? 'GRÜN: LOS!' : light === 'yellow' ? 'GELB: STOPP!' : 'ROT: STEHEN!'; const col = light === 'green' ? '#2f9a52' : light === 'yellow' ? '#c98a00' : '#d0333f';
        G.text(c, txt, LW / 2, LH - 90, 64, col, 'center');
        const s = LW / R3.cw; R.forEach((r, i) => { const [x, y] = R3.project((i - (n - 1) / 2) * 90, 175, r.x); MG.label(c, r.p, x * s, y * s, r.walk && light === 'red' ? 'ERWISCHT!' : /^(Los|Stopp) /.test(r.last) ? r.last.split(' · ')[0] : ''); });
      }
    };
    return I;
  }
});
