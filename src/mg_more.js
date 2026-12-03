/* ============ More minigames: Ballon-Darts, Kugel-Sumo, Böller-Hof (Bomberman), Blaulicht-Flucht, Motocross ============ */

/* ---------- Ballon-Darts (pointer / camera / touch: throw darts at balloons drifting over the table) ---------- */
MG.reg({
  id: 'darts', name: 'Ballon-Darts', icon: '🎈', tag: 'Zielen · Werfen · Platzen lassen', minP: 2, ctrl: 'point', gest: ['point'],
  story: 'Rummel auf dem Hitplatz. Über den Tisch treiben Luftballons. Jeder hat einen Köcher voller Dartpfeile und schlechte Absichten.',
  howto: 'Zielen mit 📷 KAMERA, ZEIGEN oder TOUCH, A = Pfeil werfen. Weiße Ballons +1, Ballons in DEINER Farbe +2, goldene +3. Schwarze Wasserbomben: −2 und du bist kurz nass. Der Pfeil braucht einen Moment, also ein bisschen vorhalten.',
  create(players) {
    const DUR = 45, W = 1800, D = 1000; const n = players.length; let el = 0, id = 0; const balloons = [], darts = [], pops = [];
    const spawn = () => { const r = Math.random(); const k = r < .1 ? 'gold' : r < .22 ? 'bomb' : r < .55 ? 'own' : 'white'; const own = k === 'own' ? pick(players) : null; const a = rnd(TAU); balloons.push({ id: id++, k, own, x: rnd(-W / 2 + 100, W / 2 - 100), z: rnd(-D / 2 + 100, D / 2 - 100), vx: Math.cos(a) * rnd(40, 110), vz: Math.sin(a) * rnd(30, 80), t: 0, ph: rnd(TAU), life: rnd(7, 12), r: k === 'gold' ? 30 : 42 }); };
    for (let k = 0; k < 6 + n * 2; k++) spawn();
    const P = players.map(p => ({ p, pts: 0, cd: 0, wet: 0, hits: 0, throws: 0 }));
    const scr = (x, z, y = 120) => { const [a, b] = R3.project(x, y, z); const tp = MG.toPt(a, b); return [tp.x * LW, tp.y * LH]; };
    function throwDart(o) { if (o.cd > 0 || o.wet > 0) return; const g = MG.ptGround(o.p, 120); if (!g) return; o.cd = .35; o.throws++; darts.push({ o, x: g[0], z: g[2], t: 0 }); Audio.sfx.whoosh(); }
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return MG.ptUI({ k: 'darts' + (o.wet > 0 ? 'w' : ''), label: o.wet > 0 ? '💦 Nass! Kurz warten' : `🎯 ${o.pts} Punkte`, btn: '🎯', locked: o.wet > 0 }); },
      input(p, d) { if (d.a === 'btn') throwDart(P.find(o => o.p === p)); },
      botTick(p, dt) { const o = P.find(o => o.p === p); const g = o.goal && balloons.includes(o.goal) ? o.goal : (o.goal = pick(balloons.filter(b => b.k !== 'bomb'))); if (!g) return; const [sx, sy] = scr(g.x + g.vx * .3, g.z + g.vz * .3); const q = p.pt || (p.pt = { x: .5, y: .5, on: true }); q.on = true; q.x = lerp(q.x, sx / LW, Math.min(1, dt * 3)); q.y = lerp(q.y, sy / LH, Math.min(1, dt * 3)); o.bt = (o.bt || .6) - dt; if (o.bt <= 0) { o.bt = rnd(.5, 1.3); throwDart(o); } },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of P) { o.cd -= dt; if (o.wet > 0) { o.wet -= dt; if (o.wet <= 0) HOST.pushUI(o.p); } }
        for (const b of balloons) { b.t += dt; b.x += b.vx * dt; b.z += b.vz * dt; if (Math.abs(b.x) > W / 2 - 60) b.vx *= -1; if (Math.abs(b.z) > D / 2 - 60) b.vz *= -1; }
        for (let k = balloons.length - 1; k >= 0; k--) if (balloons[k].t > balloons[k].life) { balloons.splice(k, 1); spawn(); }
        for (let k = darts.length - 1; k >= 0; k--) {
          const d = darts[k]; d.t += dt; if (d.t < .28) continue; darts.splice(k, 1);
          const hit = balloons.filter(b => Math.hypot(b.x - d.x, b.z - d.z) < b.r + 18).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0];
          if (!hit) continue; balloons.splice(balloons.indexOf(hit), 1); spawn(); const o = d.o;
          const v = hit.k === 'gold' ? 3 : hit.k === 'bomb' ? -2 : hit.k === 'own' ? (hit.own === o.p ? 2 : 1) : 1; o.pts += v; o.hits++;
          if (hit.k === 'bomb') { o.wet = 1.4; HOST.pushUI(o.p); Audio.sfx.splash(); vib(o.p, [250]); } else { Audio.sfx[v > 1 ? 'star' : 'pop'](); vib(o.p, [30]); }
          const [x, y] = scr(hit.x, hit.z); pops.push({ x, y, v, t: 0, c: hit.k === 'own' ? pRGBs(hit.own.col) : hit.k === 'gold' ? '#d9a400' : hit.k === 'bomb' ? '#1c1b1a' : '#bbb' });
        }
        for (const q of pops) q.t += dt; for (let k = pops.length - 1; k >= 0; k--) if (pops[k].t > 1) pops.splice(k, 1);
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => P.find(o => o.p === p).pts); const scores = {}; P.forEach(o => scores[o.p.id] = `${o.pts} Punkte · ${o.hits}/${o.throws} Treffer`); const best = P.slice().sort((a, b) => b.pts - a.pts)[0]; return { order, scores, records: [{ key: 'darts', label: 'Ballon-Darts (Punkte)', v: best.pts, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540, dist: 3000 }); const L = [];
        MG.box(0, -10, 0, 2600, 10, 1500, { t: .85 }); for (let x = -900; x <= 900; x += 180) MG.box(x, 0, 0, 90, .5, 1400, { t: .8, noCast: true });
        for (const b of balloons) {
          const y = 120 + Math.sin(b.t * 1.4 + b.ph) * 25; const pop = Math.min(1, (b.life - b.t) * 2); const s = b.r / 42 * pop;
          const tint = b.k === 'gold' ? [1, .8, .25, 1] : b.k === 'bomb' ? [.16, .16, .18, 1] : b.k === 'own' ? [...MG.col(b.own), 1] : [.97, .96, .94, 1];
          R3.draw(PROPS.M.sphere, MG.m(b.x, y, b.z, 0, 40 * s, 46 * s, 40 * s), { tint, emis: b.k === 'gold' ? [.4, .3, .05] : null }); MG.box(b.x, y - 52 * s, b.z, 8 * s, 8 * s, 8 * s, { tint, noCast: true }); MG.box(b.x, 0, b.z, 1.5, y - 52 * s, 1.5, { t: .4, noCast: true });
        }
        for (const d of darts) { const u = d.t / .28; MG.box(d.x, 120 + (1 - u) * 400, d.z, 4, 34, 4, { tint: [...MG.col(d.o.p), 1], noCast: true }); }
        return MG.env(cam, L, { sunDir: [-.3, -1, -.3] });
      },
      hud(c) {
        MG.chips(c, players, p => { const o = P.find(o => o.p === p); return `${o.pts} P` + (o.wet > 0 ? ' 💦' : ''); }); MG.timer(c, DUR - el, DUR);
        for (const o of P) { const q = MG.ptScreen(o.p); if (q && o.p.pt && o.p.pt.on) MG.cursor(c, o.p, q[0], q[1], { r: 24, fire: o.cd > .2, hint: false }); }
        for (const q of pops) { c.globalAlpha = 1 - q.t; G.text(c, (q.v > 0 ? '+' : '') + q.v, q.x, q.y - q.t * 60, 40, q.c, 'center', 'rgba(255,255,255,.9)'); c.globalAlpha = 1; }
      }
    };
    return I;
  }
});

/* ---------- Kugel-Sumo (everyone stands on a big rolling ball; push the others off the platform) ---------- */
MG.reg({
  id: 'sumo', name: 'Kugel-Sumo', icon: '🔵', tag: 'Rollen · Rempeln · Runterschubsen', minP: 2, ctrl: 'stick', gest: ['stick'],
  story: 'Jemand hat die Deko-Kugeln vom Hitmarkt aufs Dach gerollt. Jetzt steht ihr drauf. Die Plattform wird kleiner. Gleichgewicht ist was für Feiglinge.',
  howto: 'Stick (oder NEIGEN): in die Richtung rollen, die du willst, aber die Kugel hat Schwung! A = Rempel-Stoß. Wer runterfällt, verliert einen Punkt, wer zuletzt gerempelt hat, bekommt einen. Die Plattform schrumpft.',
  create(players) {
    const DUR = 60, R0 = 470, BR = 40; const n = players.length; let el = 0, Rp = R0;
    const B = players.map((p, i) => { const a = i / n * TAU; return { p, x: Math.cos(a) * 240, z: Math.sin(a) * 160, vx: 0, vz: 0, rx: 0, rz: 0, pts: 0, falls: 0, kos: 0, fall: 0, inv: 0, cd: 0, dash: 0, last: null, lastT: 0 }; });
    const I = {
      t: 0, done: false,
      ui(p) { const b = B.find(b => b.p === p); return MG.padUI('stick', { k: 'sumo' + (b.fall ? 'f' : ''), label: b.fall ? 'Runtergefallen …' : `${b.pts} Punkte`, btnA: 'STOSS' }); },
      input(p, d) { if (d.a !== 'btn') return; const b = B.find(b => b.p === p); if (b.cd > 0 || b.fall) return; b.cd = 1.6; b.dash = .25; const ax = p.ax || { x: 0, y: 0 }; let dx = ax.x, dz = ax.y; const l = Math.hypot(dx, dz); if (l < .2) { dx = b.vx; dz = b.vz; } const L = Math.hypot(dx, dz) || 1; b.vx += dx / L * 520; b.vz += dz / L * 520; Audio.sfx.boost(); vib(p, [40]); },
      botTick(p, dt) { const b = B.find(b => b.p === p); const tg = B.filter(o => o !== b && !o.fall).sort((a, c) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z))[0]; let tx = 0, tz = 0; const dc = Math.hypot(b.x, b.z); if (dc < Rp - 140 && tg) { tx = tg.x - b.x + tg.x * .15; tz = tg.z - b.z + tg.z * .15; } else { tx = -b.x; tz = -b.z; } const l = Math.hypot(tx, tz) || 1; p.ax = { x: tx / l, y: tz / l, f: 0, b: 0 }; if (tg && Math.hypot(tg.x - b.x, tg.z - b.z) < 140 && Math.random() < dt * 2) I.input(p, { a: 'btn' }); },
      update(dt) {
        I.t += dt; el += dt; Rp = lerp(R0, 260, clamp((el - 15) / (DUR - 20), 0, 1));
        for (const b of B) {
          b.cd -= dt; b.dash -= dt; b.inv -= dt;
          if (b.fall) { b.fall += dt; if (b.fall > 1.6) { b.fall = 0; b.x = rnd(-60, 60); b.z = rnd(-60, 60); b.vx = b.vz = 0; b.inv = 1.5; HOST.pushUI(b.p); } continue; }
          const ax = b.p.ax || { x: 0, y: 0 }; b.vx += clamp(ax.x, -1, 1) * 520 * dt; b.vz += clamp(ax.y, -1, 1) * 520 * dt; const f = Math.pow(.55, dt); b.vx *= f; b.vz *= f;
          b.x += b.vx * dt; b.z += b.vz * dt; b.rx += b.vz * dt / BR; b.rz -= b.vx * dt / BR;
          if (Math.hypot(b.x, b.z) > Rp + 8) { b.fall = .001; b.falls++; b.pts--; if (b.last && I.t - b.lastT < 3) { b.last.pts++; b.last.kos++; FX.float(LW / 2, 220, `${b.last.p.name} schubst ${b.p.name} runter!`, '#1c1b1a', 34); } else FX.float(LW / 2, 220, `${b.p.name} rollt runter!`, '#1c1b1a', 34); Audio.sfx.fall(); vib(b.p, [300]); HOST.shake(.3); HOST.pushUI(b.p); }
        }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = B[i], c = B[j]; if (a.fall || c.fall || a.inv > 0 || c.inv > 0) continue; const ka = a.dash > 0 ? 2.4 : 1.4, kc = c.dash > 0 ? 2.4 : 1.4; const imp = MG.collide(a, c, BR, BR, Math.max(ka, kc)); if (imp > 60) { a.last = c; c.last = a; a.lastT = c.lastT = I.t; Audio.sfx.bump(); if (imp > 250) { vib(a.p, [50]); vib(c.p, [50]); } } }
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const b = B.find(b => b.p === p); return b.pts * 10 + b.kos; }); const scores = {}; B.forEach(b => scores[b.p.id] = `${b.pts} Punkte · ${b.kos} geschubst · ${b.falls}× gefallen`); return { order, scores, records: [] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 540, dist: 3000 }); const L = [];
        MG.box(0, -700, 0, 3000, 10, 2000, { t: .5 }); R3.draw(PROPS.M.cyl, MG.m(0, -400, 0, 0, Rp, 400, Rp), { tint: [.84, .82, .78, 1] }); R3.draw(PROPS.M.cyl, MG.m(0, 0, 0, 0, Rp, 2, Rp), { tint: [.93, .92, .89, 1] });
        for (let k = 0; k < 32; k++) { const a = k / 32 * TAU; MG.box(Math.cos(a) * (Rp - 10), 2, Math.sin(a) * (Rp - 10), 30, 2, 10, { tint: k % 2 ? [.9, .3, .3, 1] : [.97, .96, .94, 1], ry: -a + Math.PI / 2, noCast: true }); }
        for (const b of B) {
          const sc = b.fall ? Math.max(0, 1 - b.fall) : 1; const y = b.fall ? -b.fall * 300 : 0; if (sc <= 0) continue; const blink = b.inv > 0 && Math.floor(I.t * 10) % 2;
          R3.draw(PROPS.M.sphere, MG.m(b.x, BR * sc + y, b.z, 0, BR * sc, BR * sc, BR * sc, b.rx, b.rz), { tint: blink ? [1, 1, 1, 1] : MG.pastel(b.p, .8) });
          for (let k = 0; k < 3; k++) R3.draw(PROPS.M.cube, MG.m(b.x, BR * sc + y, b.z, k * 1.05, BR * 2.02 * sc, 5 * sc, 7 * sc, b.rx, b.rz), { tint: [.98, .97, .95, 1], noCast: true });
          AV.draw(b.p.av, b.x, BR * 2 * sc + y, b.z, 1.4 * sc, { t: I.t, ry: Math.atan2(b.vx, b.vz), mood: b.dash > 0 ? 'punch' : Math.hypot(b.vx, b.vz) > 120 ? 'run' : 'idle', ph: I.t * 10, col: b.p.col, seed: b.p.seed });
          L.push({ x: b.x, y: 120, z: b.z, r: 150, c: MG.col(b.p), i: .6 });
        }
        return MG.env(cam, L, { sunDir: [-.3, -1, -.3], shadowR: 900 });
      },
      hud(c) { MG.chips(c, players, p => `${B.find(b => b.p === p).pts} P`); MG.timer(c, DUR - el, DUR); const s = LW / R3.cw; for (const b of B) { if (b.fall) continue; const [x, y] = R3.project(b.x, 150, b.z); MG.label(c, b.p, x * s, y * s); } }
    };
    return I;
  }
});

/* ---------- Böller-Hof (Bomberman) ---------- */
MG.reg({
  id: 'bomb', name: 'Böller-Hof', icon: '💣', tag: 'Böller legen · Kisten sprengen · überleben', minP: 2, ctrl: 'stick', gest: ['stick'],
  story: 'Silvester ist erst in ein paar Wochen, aber im Hinterhof der Neonmeile liegen schon Böller herum. Und sehr viele Pappkisten. Was soll schon passieren.',
  howto: 'Stick: laufen. A: Böller legen. Nach 2 Sekunden knallt es in alle vier Richtungen. Kisten gehen kaputt und lassen manchmal Extras fallen: +1 Böller, mehr Reichweite, Turnschuhe. Wer vom Knall erwischt wird, verliert ein Leben (2 Leben). Wer am Ende noch steht, gewinnt.',
  create(players) {
    const DUR = 120, GX = 17, GZ = 11, CS = 100, W = GX * CS, D = GZ * CS; const n = players.length; let el = 0;
    const cell = new Uint8Array(GX * GZ), pow = new Array(GX * GZ).fill(null); const id = (x, z) => z * GX + x, wx = x => -W / 2 + (x + .5) * CS, wz = z => -D / 2 + (z + .5) * CS, gx = x => Math.floor((x + W / 2) / CS), gz = z => Math.floor((z + D / 2) / CS);
    const START = [[0, 0], [GX - 1, GZ - 1], [GX - 1, 0], [0, GZ - 1], [8, 0], [8, GZ - 1], [0, 5], [GX - 1, 5]];
    for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) { if (x % 2 && z % 2) cell[id(x, z)] = 2; else if (Math.random() < .62) cell[id(x, z)] = 1; }
    for (const [sx, sz] of START) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = sx + a, z = sz + b; if (x >= 0 && z >= 0 && x < GX && z < GZ && cell[id(x, z)] === 1) cell[id(x, z)] = 0; }
    const P = players.map((p, i) => ({ p, x: wx(START[i][0]), z: wz(START[i][1]), lives: 2, inv: 0, max: 1, range: 2, speed: 260, out: false, fx: 0, fz: 1, kills: 0 }));
    const bombs = [], fire = [];
    const solid = (x, z, ignoreBomb) => { const X = gx(x), Z = gz(z); if (X < 0 || Z < 0 || X >= GX || Z >= GZ) return true; if (cell[id(X, Z)]) return true; return !!bombs.find(b => b.X === X && b.Z === Z && !(ignoreBomb && ignoreBomb.includes(b))); };
    const free = (o, x, z) => { const r = 30; const ign = bombs.filter(b => Math.abs(wx(b.X) - o.x) < CS * .8 && Math.abs(wz(b.Z) - o.z) < CS * .8); return !solid(x - r, z - r, ign) && !solid(x + r, z - r, ign) && !solid(x - r, z + r, ign) && !solid(x + r, z + r, ign); };
    function place(o) { if (o.out || o.lives <= 0) return; const X = gx(o.x), Z = gz(o.z); if (bombs.filter(b => b.o === o).length >= o.max || bombs.find(b => b.X === X && b.Z === Z)) return; bombs.push({ o, X, Z, t: 2.2, range: o.range }); Audio.sfx.click(); }
    function blast(b) {
      bombs.splice(bombs.indexOf(b), 1); Audio.sfx.boom(); HOST.shake(.18); const cells = [[b.X, b.Z]];
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= b.range; k++) { const X = b.X + dx * k, Z = b.Z + dz * k; if (X < 0 || Z < 0 || X >= GX || Z >= GZ) break; const c = cell[id(X, Z)]; if (c === 2) break; cells.push([X, Z]); if (c === 1) { cell[id(X, Z)] = 0; if (Math.random() < .3) pow[id(X, Z)] = pick(['bomb', 'range', 'speed']); break; } }
      for (const [X, Z] of cells) { fire.push({ X, Z, t: .5 }); const ob = bombs.find(q => q.X === X && q.Z === Z); if (ob) ob.t = Math.min(ob.t, .05); }
      for (const o of P) { if (o.out || o.inv > 0) continue; if (cells.some(([X, Z]) => X === gx(o.x) && Z === gz(o.z))) { o.lives--; o.inv = 2; vib(o.p, [300]); if (b.o !== o) b.o.kills++; if (o.lives <= 0) { o.out = true; FX.float(LW / 2, 240, `${o.p.name} ist raus!`, '#1c1b1a', 44); } HOST.pushUI(o.p); } }
    }
    const danger = (X, Z) => bombs.some(b => (b.X === X && Math.abs(b.Z - Z) <= b.range) || (b.Z === Z && Math.abs(b.X - X) <= b.range));
    const I = {
      t: 0, done: false,
      ui(p) { const o = P.find(o => o.p === p); return MG.padUI('stick', { k: 'bomb' + (o.out ? 'x' : ''), out: o.out, label: o.out ? 'Raus. Zuschauen und lästern.' : `${'♥'.repeat(o.lives)} · 💣${o.max} · 🔥${o.range}`, btnA: '💣' }); },
      input(p, d) { if (d.a === 'btn') place(P.find(o => o.p === p)); },
      botTick(p, dt) {
        const o = P.find(o => o.p === p); if (o.out) return; const X = gx(o.x), Z = gz(o.z); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => { const x = X + a, z = Z + b; return x >= 0 && z >= 0 && x < GX && z < GZ && !cell[id(x, z)] && !bombs.find(q => q.X === x && q.Z === z); });
        let go = null; if (danger(X, Z)) { go = nb.find(([a, b]) => !danger(X + a, Z + b)) || nb[0]; }
        else { const crate = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cell[id(clamp(X + a, 0, GX - 1), clamp(Z + b, 0, GZ - 1))] === 1); const foe = P.find(q => q !== o && !q.out && Math.abs(gx(q.x) - X) + Math.abs(gz(q.z) - Z) <= 1); if ((crate || foe) && nb.length && Math.random() < dt * 2) place(o); o.wt = (o.wt || 0) - dt; if (o.wt <= 0 || !o.wd) { o.wt = rnd(.5, 1.2); o.wd = pick(nb.filter(([a, b]) => !danger(X + a, Z + b))) || null; } go = o.wd; }
        if (!go) { p.ax = { x: 0, y: 0, f: 0, b: 0 }; return; } const tx = wx(X + go[0]) - o.x, tz = wz(Z + go[1]) - o.z; const l = Math.hypot(tx, tz) || 1; p.ax = { x: tx / l, y: tz / l, f: 0, b: 0 };
      },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of P) {
          if (o.out) continue; o.inv -= dt; const ax = o.p.ax || { x: 0, y: 0 }; let mx = ax.x || 0, mz = ax.y || 0; const l = Math.hypot(mx, mz); if (l < .25) continue; if (Math.abs(mx) > Math.abs(mz)) { mz = 0; mx = Math.sign(mx); } else { mx = 0; mz = Math.sign(mz); } o.fx = mx; o.fz = mz;
          const sp = o.speed * dt; if (mx) { const cz = wz(gz(o.z)); if (Math.abs(cz - o.z) > 2) o.z += Math.sign(cz - o.z) * Math.min(sp, Math.abs(cz - o.z)); if (free(o, o.x + mx * sp, o.z)) o.x += mx * sp; } else { const cx = wx(gx(o.x)); if (Math.abs(cx - o.x) > 2) o.x += Math.sign(cx - o.x) * Math.min(sp, Math.abs(cx - o.x)); if (free(o, o.x, o.z + mz * sp)) o.z += mz * sp; }
          const i = id(gx(o.x), gz(o.z)); if (pow[i]) { const k = pow[i]; pow[i] = null; if (k === 'bomb') o.max++; if (k === 'range') o.range++; if (k === 'speed') o.speed += 50; Audio.sfx.power(); vib(o.p, [30, 20, 30]); HOST.pushUI(o.p); }
        }
        for (const b of bombs.slice()) { b.t -= dt; if (b.t <= 0 && bombs.includes(b)) blast(b); }
        for (const f of fire) f.t -= dt; for (let k = fire.length - 1; k >= 0; k--) if (fire[k].t <= 0) fire.splice(k, 1);
        if (el >= DUR || P.filter(o => !o.out).length <= 1) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const o = P.find(o => o.p === p); return (o.out ? 0 : 1000) + o.lives * 100 + o.kills; }); const scores = {}; P.forEach(o => scores[o.p.id] = o.out ? `raus · ${o.kills} erwischt` : `${o.lives} Leben · ${o.kills} erwischt`); return { order, scores, records: [] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 600, dist: 3000 }); const L = [];
        MG.box(0, -10, 0, W + 400, 10, D + 300, { t: .5 }); MG.box(0, -1, 0, W, 1, D, { t: .82 });
        for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) { const c = cell[id(x, z)]; if (c === 2) MG.box(wx(x), 0, wz(z), CS, 70, CS, { t: .62, cham: true }); else if (c === 1) { MG.box(wx(x), 0, wz(z), CS - 8, 56, CS - 8, { tint: [.86, .76, .58, 1], cham: true }); MG.box(wx(x), 56, wz(z), CS * .7, 1, 10, { tint: [.78, .68, .5, 1], noCast: true }); } else if (pow[id(x, z)]) { const k = pow[id(x, z)]; MG.cyl(wx(x), 0, wz(z), 26, 12 + Math.sin(I.t * 4) * 3, { tint: k === 'bomb' ? [.3, .3, .32, 1] : k === 'range' ? [1, .5, .2, 1] : [.3, .7, 1, 1], emis: [.2, .15, .05] }); } }
        for (const b of bombs) { const s = 1 + Math.sin(I.t * (b.t < .8 ? 30 : 10)) * .08; MG.ball(wx(b.X), 32, wz(b.Z), 30 * s, { tint: [.15, .15, .17, 1] }); MG.box(wx(b.X), 58, wz(b.Z), 4, 14, 4, { tint: [1, .7, .2, 1], emis: [1, .6, .1] }); L.push({ x: wx(b.X), y: 80, z: wz(b.Z), r: 120, c: [1, .6, .2], i: .5 }); }
        for (const f of fire) { MG.box(wx(f.X), 0, wz(f.Z), CS * .9, 30 * f.t + 6, CS * .9, { tint: [1, .7, .25, 1], emis: [1, .55, .1], noCast: true }); L.push({ x: wx(f.X), y: 60, z: wz(f.Z), r: 140, c: [1, .6, .2], i: 1 }); }
        for (const o of P) { if (o.out) continue; if (o.inv > 0 && Math.floor(I.t * 10) % 2) continue; AV.draw(o.p.av, o.x, 0, o.z, 1.6, { t: I.t, ry: Math.atan2(o.fx, o.fz), mood: 'run', ph: I.t * 10, col: o.p.col, seed: o.p.seed }); MG.disc(o.x, 2, o.z, 40, MG.colA(o.p, .8)); }
        return MG.env(cam, L, { sunDir: [-.3, -1, -.35], shadowR: 1100 });
      },
      hud(c) { MG.chips(c, players, p => { const o = P.find(o => o.p === p); return o.out ? 'raus' : '♥'.repeat(o.lives); }, { out: p => P.find(o => o.p === p).out }); MG.timer(c, DUR - el, DUR); const s = LW / R3.cw; for (const o of P) { if (o.out) continue; const [x, y] = R3.project(o.x, 110, o.z); MG.label(c, o.p, x * s, y * s); } }
    };
    return I;
  }
});

/* ---------- Blaulicht-Flucht (top-down: grab money bags, the police chases whoever carries the most) ---------- */
MG.reg({
  id: 'cops', name: 'Blaulicht-Flucht', icon: '🚓', tag: 'Kohle schnappen · Polizei abhängen', minP: 2, ctrl: 'stick', gest: ['stick'],
  story: 'Der Geldtransporter hat in der Neonmeile ein Loch. Überall Geldsäcke. Die Polizei findet das weniger lustig als ihr.',
  howto: 'Stick: in die Richtung fahren (von deinem Platz aus gesehen). Geldsäcke einsammeln. Die Polizei jagt immer die Reichsten. Erwischt dich ein Streifenwagen, ist die Hälfte weg. A = Donut aus dem Fenster werfen: Polizisten bleiben kurz stehen. Wer am Ende die meiste Kohle hat, gewinnt.',
  create(players) {
    const DUR = 60, W = 1800, D = 1000, BLK = [[-600, -260], [0, -260], [600, -260], [-600, 260], [0, 260], [600, 260]], BW = 340, BD = 300; const n = players.length; let el = 0;
    const inBlock = (x, z, m = 0) => BLK.some(([bx, bz]) => Math.abs(x - bx) < BW / 2 + m && Math.abs(z - bz) < BD / 2 + m);
    const freePos = () => { let x, z; do { x = rnd(-W / 2 + 60, W / 2 - 60); z = rnd(-D / 2 + 60, D / 2 - 60); } while (inBlock(x, z, 40)); return [x, z]; };
    const C = players.map((p, i) => { const [x, z] = [[-850, -470], [850, 470], [850, -470], [-850, 470], [-300, -470], [300, 470], [-850, 0], [850, 0]][i]; return { p, x, z, vx: 0, vz: 0, h: 0, cash: 0, stun: 0, donuts: 0, cd: 0, caught: 0 }; });
    const bags = []; for (let k = 0; k < 6 + n; k++) bags.push({ pos: freePos(), v: Math.random() < .15 ? 5 : 2 });
    const cops = Array.from({ length: Math.max(2, Math.ceil(n / 2)) }, (_, i) => ({ x: i % 2 ? -100 : 100, z: 0, vx: 0, vz: 0, h: 0, stop: 0, cd: 0 }));
    const dn = [];
    const move = (o, tx, tz, acc, max, dt) => { o.vx += tx * acc * dt; o.vz += tz * acc * dt; const f = Math.pow(.25, dt); o.vx *= f; o.vz *= f; const sp = Math.hypot(o.vx, o.vz); if (sp > max) { o.vx *= max / sp; o.vz *= max / sp; } let nx = o.x + o.vx * dt, nz = o.z + o.vz * dt; if (inBlock(nx, o.z, 22)) { o.vx *= -.3; nx = o.x; } if (inBlock(nx, nz, 22)) { o.vz *= -.3; nz = o.z; } o.x = clamp(nx, -W / 2 + 25, W / 2 - 25); o.z = clamp(nz, -D / 2 + 25, D / 2 - 25); if (sp > 20) o.h = Math.atan2(o.vx, o.vz); };
    const I = {
      t: 0, done: false,
      ui(p) { const o = C.find(o => o.p === p); return MG.padUI('stick', { k: 'cops' + (o.stun > 0 ? 's' : ''), label: o.stun > 0 ? '🚓 Erwischt! Hälfte weg …' : `💰 ${o.cash}`, btnA: '🍩' }); },
      input(p, d) { if (d.a !== 'btn') return; const o = C.find(o => o.p === p); if (o.cd > 0 || o.stun > 0) return; o.cd = 4; dn.push({ x: o.x - Math.sin(o.h) * 40, z: o.z - Math.cos(o.h) * 40, t: 6 }); Audio.sfx.pop(); },
      botTick(p, dt) { const o = C.find(o => o.p === p); const b = bags.slice().sort((a, c) => Math.hypot(a.pos[0] - o.x, a.pos[1] - o.z) - Math.hypot(c.pos[0] - o.x, c.pos[1] - o.z))[0]; let tx = b.pos[0] - o.x, tz = b.pos[1] - o.z; const cop = cops.find(c => Math.hypot(c.x - o.x, c.z - o.z) < 200); if (cop) { tx = o.x - cop.x; tz = o.z - cop.z; if (Math.random() < dt) I.input(p, { a: 'btn' }); } if (inBlock(o.x + tx * .1, o.z + tz * .1, 30)) tx += (o.z > 0 ? 1 : -1) * 200; const l = Math.hypot(tx, tz) || 1; p.ax = { x: tx / l, y: tz / l, f: 0, b: 0 }; },
      update(dt) {
        I.t += dt; el += dt;
        for (const o of C) { o.cd -= dt; if (o.stun > 0) { o.stun -= dt; o.vx *= .9; o.vz *= .9; if (o.stun <= 0) HOST.pushUI(o.p); continue; } const ax = o.p.ax || { x: 0, y: 0 }; const l = Math.hypot(ax.x, ax.y); move(o, l > .15 ? ax.x : 0, l > .15 ? ax.y : 0, 1400, 430, dt);
          for (const b of bags) if (Math.hypot(b.pos[0] - o.x, b.pos[1] - o.z) < 45) { o.cash += b.v; b.pos = freePos(); b.v = Math.random() < .15 ? 5 : 2; Audio.sfx.coin(); vib(o.p, [20]); HOST.pushUI(o.p); } }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) MG.collide(C[i], C[j], 26, 26, 1.2);
        const rich = C.filter(o => o.stun <= 0).sort((a, b) => b.cash - a.cash);
        cops.forEach((c, k) => { c.cd -= dt; if (c.stop > 0) { c.stop -= dt; c.vx *= .9; c.vz *= .9; return; } const tg = rich[k % Math.max(1, rich.length)] || rich[0]; if (!tg) return; let tx = tg.x - c.x, tz = tg.z - c.z; if (inBlock(c.x + tx * .15, c.z + tz * .15, 30)) tx += (c.z > 0 ? 1 : -1) * 250; const l = Math.hypot(tx, tz) || 1; move(c, tx / l, tz / l, 1100, 300 + el * 2.5, dt);
          for (const d of dn) if (Math.hypot(d.x - c.x, d.z - c.z) < 50) { c.stop = 2.5; d.t = 0; Audio.sfx.honk(); }
          for (const o of C) if (o.stun <= 0 && c.cd <= 0 && Math.hypot(o.x - c.x, o.z - c.z) < 48) { const lost = Math.ceil(o.cash / 2); o.cash -= lost; o.stun = 1.4; o.caught++; c.cd = 1.5; Audio.sfx.siren(); vib(o.p, [300, 80, 300]); HOST.shake(.25); HOST.pushUI(o.p); FX.float(LW / 2, 220, `Polizei schnappt ${o.p.name}! −${lost}`, '#1c1b1a', 34); for (let k2 = 0; k2 < Math.min(4, lost); k2++) bags.push({ pos: [clamp(o.x + rnd(-120, 120), -W / 2 + 40, W / 2 - 40), clamp(o.z + rnd(-120, 120), -D / 2 + 40, D / 2 - 40)], v: 1 }); } });
        while (bags.length > 14 + n) bags.shift();
        for (const d of dn) d.t -= dt; for (let k = dn.length - 1; k >= 0; k--) if (dn[k].t <= 0) dn.splice(k, 1);
        if (el >= DUR) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => C.find(o => o.p === p).cash); const scores = {}; C.forEach(o => scores[o.p.id] = `${o.cash} € · ${o.caught}× erwischt`); const best = C.slice().sort((a, b) => b.cash - a.cash)[0]; return { order, scores, records: [{ key: 'cops', label: 'Blaulicht-Flucht (€)', v: best.cash, p: best.p }] }; },
      scene() {
        const cam = R3.orthoCam({ target: [0, 0, 0], yaw: 0, pitch: 1.565, size: 560, dist: 3000 }); const L = [];
        MG.box(0, -10, 0, W + 600, 10, D + 400, { t: .5 }); MG.box(0, -1, 0, W, 1, D, { t: .66 });
        for (const x of [-300, 300]) for (let z = -D / 2; z < D / 2; z += 60) MG.box(x, 0, z, 6, .6, 30, { t: .95, noCast: true }); for (let x = -W / 2; x < W / 2; x += 60) MG.box(x, 0, 0, 30, .6, 6, { t: .95, noCast: true });
        BLK.forEach(([bx, bz], k) => { MG.box(bx, 0, bz, BW + 30, 6, BD + 30, { t: .86 }); for (let q = 0; q < 4; q++) MG.box(bx + (q % 2 ? 80 : -80), 6, bz + (q < 2 ? -70 : 70), 140, 60 + ((k * 7 + q * 3) % 5) * 25, 120, { t: .8 + (q % 2) * .06, cham: true }); });
        for (const b of bags) { MG.ball(b.pos[0], 16, b.pos[1], 16, { tint: b.v > 2 ? [1, .8, .25, 1] : [.82, .74, .55, 1], emis: b.v > 2 ? [.3, .2, 0] : null }); MG.box(b.pos[0], 30, b.pos[1], 8, 8, 8, { t: .5, noCast: true }); }
        for (const d of dn) R3.draw(PROPS.M.cyl, MG.m(d.x, 0, d.z, 0, 16, 6, 16), { tint: [.95, .6, .7, 1] });
        for (const o of C) { PROPS.car(0, o.x, o.z, o.h, { tint: MG.col(o.p), s: 1.1 }); if (o.stun > 0) R3.glow(PROPS.M.ring, MG.m(o.x, 30, o.z, I.t * 5, 40), { tint: [1, 1, 1, .8] }); MG.disc(o.x, 2, o.z, 46, MG.colA(o.p, .6)); }
        for (const c of cops) { PROPS.car(0, c.x, c.z, c.h, { police: true, s: 1.15 }); const bl = Math.sin(I.t * 12) > 0; L.push({ x: c.x, y: 50, z: c.z, r: 220, c: bl ? [.2, .4, 1] : [1, .15, .2], i: 1.6 }); }
        return MG.env(cam, L, { sunDir: [-.3, -1, -.3], exposure: .95 });
      },
      hud(c) { MG.chips(c, players, p => { const o = C.find(o => o.p === p); return `${o.cash} €` + (o.stun > 0 ? ' 🚓' : ''); }); MG.timer(c, DUR - el, DUR); const s = LW / R3.cw; for (const o of C) { const [x, y] = R3.project(o.x, 70, o.z); MG.label(c, o.p, x * s, y * s); } }
    };
    return I;
  }
});

/* ---------- Motocross (side view on purpose: gas, lean, jump the hills) ---------- */
MG.reg({
  id: 'moto', name: 'Motocross', icon: '🏍️', tag: 'Gas · Lehnen · über die Hügel', minP: 2, ctrl: 'drive', gest: ['drive'],
  story: 'Die Baustelle hinter dem Bahndamm hat am Wochenende Pause. Die Erdhügel nicht. Wer zuerst am anderen Ende ist, darf die Baggerschaufel behalten.',
  howto: 'Rechts GAS halten. Stick links/rechts (oder Handy neigen) = nach hinten/vorne lehnen. In der Luft lehnst du dich so, dass du parallel zum Boden landest, sonst legst du dich hin. Wer zuerst im Ziel ist, gewinnt.',
  create(players) {
    const LEN = 9000, GR = 1400; const n = players.length; let el = 0, fin = 0;
    const h = x => 60 * Math.sin(x / 260) + 38 * Math.sin(x / 97 + 2) + 120 * Math.pow(Math.max(0, Math.sin(x / 700 - 1)), 6) - (x < 400 ? 0 : 0);
    const dh = x => (h(x + 2) - h(x - 2)) / 4;
    const B = players.map((p, i) => ({ p, i, x: 0, y: h(0), s: 0, vx: 0, vy: 0, ang: 0, air: false, crash: 0, fin: 0, time: 0, wh: 0, flips: 0 }));
    const I = {
      t: 0, done: false,
      ui(p) { const b = B.find(b => b.p === p); return MG.padUI('drive', { k: 'moto' + (b.fin ? 'f' : ''), label: b.fin ? `Im Ziel! Platz ${b.fin}` : b.crash > 0 ? '💥 Hingelegt!' : `${Math.round(b.x / LEN * 100)} %`, btnA: 'GAS', btnB: 'BREMSE', out: !!b.fin }); },
      input() { },
      botTick(p, dt) { const b = B.find(b => b.p === p); const want = b.air ? Math.atan(dh(b.x + b.vx * .2)) : 0; p.ax = { x: b.air ? clamp((b.ang - want) * -2, -1, 1) : 0, y: 0, f: Math.random() < .96 ? 1 : 0, b: 0 }; },
      update(dt) {
        I.t += dt; el += dt;
        for (const b of B) {
          if (b.fin) { b.s *= .97; b.x += b.s * dt; b.y = h(b.x); continue; } const ax = b.p.ax || { x: 0, f: 0, b: 0 }; b.wh += b.s * dt / 18;
          if (b.crash > 0) { b.crash -= dt; if (b.crash <= 0) { b.air = false; b.y = h(b.x); b.ang = Math.atan(dh(b.x)); b.s = 0; } continue; }
          if (!b.air) {
            const sl = Math.atan(dh(b.x)); b.ang = lerp(b.ang, sl, Math.min(1, dt * 14));
            b.s += ((ax.f ? 780 : 0) - (ax.b ? 900 : 0) - GR * Math.sin(sl) * .9) * dt; b.s *= Math.pow(.7, dt); b.s = clamp(b.s, -120, 1100);
            const vx = b.s * Math.cos(sl), vy = b.s * Math.sin(sl); const nx = b.x + vx * dt; const ny = b.y + vy * dt;
            // takeoff: terrain drops away faster than the bike can follow
            if (h(nx) < ny - 4 && b.s > 380) { b.air = true; b.vx = vx; b.vy = vy; b.x = nx; b.y = ny; } else { b.x = nx; b.y = h(nx); }
            b.ang += clamp(ax.x, -1, 1) * .15 * dt * 10 * 0;
          } else {
            b.vy -= GR * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.ang += -clamp(ax.x, -1, 1) * 3.6 * dt;
            if (b.y <= h(b.x)) { const sl = Math.atan(dh(b.x)); let d = ((b.ang - sl + Math.PI * 3) % TAU) - Math.PI; if (Math.abs(d) < .6) { b.air = false; b.y = h(b.x); b.s = Math.max(0, b.vx * Math.cos(sl) + b.vy * Math.sin(sl)); Audio.sfx.bump(); if (!b.p.bot) vib(b.p, [40]); } else { b.crash = 1.3; b.y = h(b.x); b.s = 0; Audio.sfx.crash(); vib(b.p, [300]); HOST.pushUI(b.p); setTimeout(() => HOST.pushUI(b.p), 1400); } }
          }
          if (b.x >= LEN) { b.fin = ++fin; b.time = el; Audio.sfx.fanfare(); vib(b.p, [80, 40, 200]); HOST.pushUI(b.p); }
        }
        if (fin >= n || el > 90) I.done = true;
      },
      result() { const order = MG.rankBy(players, p => { const b = B.find(b => b.p === p); return b.fin ? 1e6 - b.fin : Math.round(b.x); }); const scores = {}; B.forEach(b => scores[b.p.id] = b.fin ? `${b.time.toFixed(1)} s` : `${Math.round(b.x / LEN * 100)} %`); const w = B.find(b => b.fin === 1); return { order, scores, records: w ? [{ key: 'moto', label: 'Motocross (s)', v: +w.time.toFixed(1), p: w.p, low: true }] : [] }; },
      scene() {
        const lead = Math.max(...B.map(b => b.x)), tail = Math.min(...B.map(b => b.x)); const cx = clamp((lead + Math.max(tail, lead - 1400)) / 2 + 200, 600, LEN - 400);
        const cam = R3.orthoCam({ target: [cx, 120, 0], yaw: 0, pitch: .12, size: 430, dist: 3000 }); const L = [];
        const lanes = n * 46 + 60; const x0 = Math.floor((cx - 1100) / 24) * 24;
        for (let x = x0; x < cx + 1100; x += 24) { const y = h(x + 12); MG.box(x + 12, -400, 0, 25, y + 400, lanes, { tint: [.72 + Math.sin(x * .05) * .02, .64, .52, 1], noCast: true }); }
        for (let x = Math.floor((cx - 1300) / 400) * 400; x < cx + 1300; x += 400) { const hh = 160 + ((x / 400) % 3) * 90; MG.box(x, -100, -lanes / 2 - 260, 260, hh + 300, 120, { t: .82 }); }
        MG.box(LEN, h(LEN), 0, 12, 260, lanes + 40, { tint: [.95, .95, .93, 1] }); for (let k = 0; k < 8; k++) MG.box(LEN, h(LEN) + 230, -lanes / 2 + k * lanes / 7, 14, 30, lanes / 14, { tint: k % 2 ? [.1, .1, .1, 1] : [1, 1, 1, 1], noCast: true });
        for (const b of B) {
          const z = (b.i - (n - 1) / 2) * 46; const a = b.crash > 0 ? b.ang + b.crash * 6 : b.ang; const ca = Math.cos(a), sa = Math.sin(a); const px = b.x, py = b.y;
          const wheel = (dx) => R3.draw(PROPS.M.cyl, MG.m(px + dx * ca, py + 14 + dx * sa, z, 0, 14, 8, 14, Math.PI / 2, b.wh), { tint: [.15, .15, .16, 1] });
          wheel(-24); wheel(24); R3.draw(PROPS.M.cube, MG.m(px, py + 30 + 0, z, 0, 54, 12, 10, 0, a), { tint: [...MG.col(b.p), 1] });
          AV.draw(b.p.av, px - sa * 30, py + 28 + ca * 6, z + 4, .9, { t: I.t, ry: Math.PI / 2, mood: b.crash > 0 ? 'sad' : b.air ? 'jump' : 'idle', col: b.p.col, seed: b.p.seed });
        }
        return MG.env(cam, L, { sunDir: [-.4, -1, -.6], shadowCenter: [cx, 0, 0], shadowR: 1200, ink: .2 });
      },
      hud(c) {
        MG.chips(c, players, p => { const b = B.find(b => b.p === p); return b.fin ? `ZIEL ${b.fin}.` : Math.round(b.x / LEN * 100) + ' %'; });
        const w = 900, x0 = LW / 2 - w / 2, y = LH - 50; G.panel(c, x0 - 10, y - 18, w + 20, 36, 4); for (const b of B) { const x = x0 + clamp(b.x / LEN, 0, 1) * w; c.fillStyle = pRGBs(b.p.col); c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); } G.t(c, '🏁', x0 + w + 26, y + 6, 22, '#1c1b1a', 'center');
        const s = LW / R3.cw; for (const b of B) { const [x, yy] = R3.project(b.x, b.y + 90, (b.i - (B.length - 1) / 2) * 46); MG.label(c, b.p, x * s, yy * s, b.crash > 0 ? '💥' : ''); }
      }
    };
    return I;
  }
});
