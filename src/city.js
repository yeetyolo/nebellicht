/* ============ CITY "HIT": Escher board, buildings, street life, atmosphere ============ */
const CITY = (() => {
  const W = 2400, H = 1500, CX = 1200, CZ = 750, K = .78;
  // gravity field: each district is "upright" for a different table side
  const FIELD = [[CX, H + 40, 0, -K], [CX, -40, 0, K], [-40, CZ, K, 0], [W + 40, CZ, -K, 0]];
  const FK = 1 / 260000;
  const shear = (x, z) => R3.shearAt(x, z, FIELD, FK);
  const DISTRICTS = { S: 'Kiez', N: 'Hafen', W: 'Platte', E: 'Neonmeile', C: 'Hitplatz', H: 'Der Hang' };
  function districtAt(x, z) { const dx = (x - CX) / (W / 2), dz = (z - CZ) / (H / 2); if (Math.hypot(x - CX, z - CZ) < 260) return 'C'; if (Math.abs(dx) > Math.abs(dz) * 1.25) return dx < 0 ? 'W' : 'E'; return dz < 0 ? 'N' : 'S'; }
  /* ---------- geometry helpers ---------- */
  function arcPts(cx, cz, r, a0, a1, n) { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; }
  function polyLen(P, closed) { let L = 0; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } return L; }
  function sampleAt(P, d, closed) { // point + tangent at arc length d
    const L = polyLen(P, closed); if (closed) d = ((d % L) + L) % L; else d = clamp(d, 0, L);
    for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === P.length - (closed ? 1 : 2)) { const u = l ? clamp(d / l, 0, 1) : 0; return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), tx: (b[0] - a[0]) / (l || 1), tz: (b[1] - a[1]) / (l || 1) }; } d -= l; }
    return { x: P[0][0], z: P[0][1], tx: 1, tz: 0 };
  }
  function distToPoly(P, x, z, closed) { let best = 1e9; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length]; const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1; const u = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / l2, 0, 1); best = Math.min(best, Math.hypot(x - a[0] - vx * u, z - a[1] - vz * u)); } return best; }
  /* ---------- roads & paths ---------- */
  const WATER_Z0 = 95;
  const R = 160, X0 = 380, X1 = 2020, Z0 = 300, Z1 = 1200;
  const RING = [].concat([[CX, Z1]], [[X0 + R, Z1]], arcPts(X0 + R, Z1 - R, R, Math.PI / 2, Math.PI, 8).slice(1), [[X0, Z0 + R]], arcPts(X0 + R, Z0 + R, R, Math.PI, Math.PI * 1.5, 8).slice(1), [[X1 - R, Z0]], arcPts(X1 - R, Z0 + R, R, -Math.PI / 2, 0, 8).slice(1), [[X1, Z1 - R]], arcPts(X1 - R, Z1 - R, R, 0, Math.PI / 2, 8).slice(1));
  const MAIN_S = [[CX, Z1], [CX, 930]];
  const P_NORTH = [[CX, 930]].concat(arcPts(CX, CZ, 180, Math.PI / 2, Math.PI * 1.5, 10).slice(1), [[CX, 470], [CX, Z0]]);
  const P_EAST = [[CX, 930]].concat(arcPts(CX, CZ, 180, Math.PI / 2, 0, 6).slice(1), [[1480, CZ], [X1, CZ]]);
  const PLATTE = [[X0, 1010], [250, 990], [190, 900], [180, 760], [190, 600], [250, 500], [X0, 470]];
  const KAI = [[1420, Z0], [1480, 200], [1580, 160], [1700, 150], [1820, 165], [1910, 210], [1960, Z0]];
  const SIDE_V = [640, 920, 1480, 1760], SIDE_H = [500, 1000, 1360];
  const ROADS = [{ P: RING, closed: true, w: 84, name: 'Ringstraße' }, { P: MAIN_S, w: 70, name: 'Hauptstraße' }, { P: [[CX, 930], [CX, Z0]], w: 64, name: 'Nordallee' }, { P: [[CX, CZ], [X1, CZ]], w: 64, name: 'Neonmeile' }, { P: PLATTE, w: 46, alley: true, name: 'Plattenweg' }, { P: KAI, w: 46, alley: true, name: 'Kai' }];
  const SIDE_NAMES = ['Pfandgasse', 'Taubenstraße', 'Dönerdamm', 'Spätiallee', 'Rattenweg', 'Mietpreisstraße', 'Clout-Boulevard'];
  SIDE_V.forEach((x, i) => ROADS.push({ P: [[x, WATER_Z0 + 30], [x, 1560]], w: 44, side: true, name: SIDE_NAMES[i] }));
  SIDE_H.forEach((z, i) => ROADS.push({ P: [[-120, z], [2520, z]], w: 44, side: true, name: SIDE_NAMES[4 + i], tram: z === 500 }));
  // alleys: split blocks of the street grid
  { const xs = [0, X0, 640, 920, 1480, 1760, X1, 2400], zs = [300, 500, 1000, Z1, 1360, 1500]; let k = 0; const GN = ['Hinterhofgasse', 'Kippengasse', 'Schattengasse', 'Ratzegasse', 'Katzensteig', 'Müllgasse'];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
      const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1]; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (Math.hypot(mx - CX, mz - CZ) < 330) continue; if ((k++ * 7) % 10 < 4) continue;
      if (mx > 640 && mx < 920 && mz > 500 && mz < 1000) continue; // park
      if (x1 - x0 > z1 - z0) ROADS.push({ P: [[mx, z0], [mx + ((k % 3) - 1) * 14, z1]], w: 20, alley: true, gasse: true, name: GN[k % GN.length] });
      else ROADS.push({ P: [[x0, mz], [x1, mz + ((k % 3) - 1) * 12]], w: 20, alley: true, gasse: true, name: GN[k % GN.length] });
    } }
  const PLAZA_R = 235, WATER_Z = 95;
  // terraced hills ("der Hang"): stacked plateaus, higher toward the map corner
  const TERR = [[0, 95, 250, 455, 22], [0, 95, 150, 360, 44], [0, 95, 70, 250, 66], [2150, 95, 2400, 640, 22], [2250, 95, 2400, 470, 44], [2330, 95, 2400, 320, 66], [0, 1400, 300, 1500, 22], [2120, 1400, 2400, 1500, 22]];
  function groundY(x, z) { let y = 0; for (const t of TERR) if (x >= t[0] && x <= t[2] && z >= t[1] && z <= t[3]) y = Math.max(y, t[4]); return y; }
  const VIA_Z = 1290, VIA_Y = 46; // elevated railway
  const TP0 = 150, TP1 = 2250, TRAM_Z = 500; // tram tunnel portals
  function nearRoad(x, z, m) { for (const r of ROADS) if (distToPoly(r.P, x, z, r.closed) < r.w / 2 + m) return true; return Math.hypot(x - CX, z - CZ) < PLAZA_R + m; }
  /* ---------- board graph ---------- */
  function buildBoard() {
    // undirected street graph: every road is cut at its crossings, then sampled every ~85 units
    const nodes = []; const MERGE = 24;
    const get = (x, z, seg) => { for (const n of nodes) if (Math.abs(n.x - x) < MERGE && Math.abs(n.z - z) < MERGE && Math.hypot(n.x - x, n.z - z) < MERGE) { if (seg && n.seg !== seg && !n.cross) { n.cross = true; } return n; } const n = { id: nodes.length, x, z, type: 'street', next: [], seg }; nodes.push(n); return n; };
    const link = (a, b) => { if (a === b) return; if (!a.next.includes(b.id)) a.next.push(b.id); if (!b.next.includes(a.id)) b.next.push(a.id); };
    const GR = ROADS.filter(r => r.name !== 'Nordallee' && r.name !== 'Neonmeile').map(r => ({ P: r.closed ? r.P.concat([r.P[0]]) : r.P, name: r.name, tram: r.tram }));
    GR.push({ P: P_NORTH, name: 'Nordallee' }, { P: P_EAST, name: 'Neonmeile' });
    const segX = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]]; const den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t >= -.001 && t <= 1.001 && u >= -.001 && u <= 1.001 ? t : null; };
    const proj = (P, x, z) => { let best = 1e9, bd = 0, acc = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; const vx = b[0] - a[0], vz = b[1] - a[1], l = Math.hypot(vx, vz) || 1; const u = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (l * l), 0, 1); const dd = Math.hypot(x - a[0] - vx * u, z - a[1] - vz * u); if (dd < best) { best = dd; bd = acc + u * l; } acc += l; } return [best, bd]; };
    for (const A of GR) {
      const L = polyLen(A.P); const cuts = [0, L];
      for (const B of GR) { if (B === A) continue;
        let acc = 0; for (let i = 0; i < A.P.length - 1; i++) { const l = Math.hypot(A.P[i + 1][0] - A.P[i][0], A.P[i + 1][1] - A.P[i][1]); for (let j = 0; j < B.P.length - 1; j++) { const t = segX(A.P[i], A.P[i + 1], B.P[j], B.P[j + 1]); if (t != null) cuts.push(acc + t * l); } acc += l; }
        for (const e of [B.P[0], B.P[B.P.length - 1]]) { const [dd, d] = proj(A.P, e[0], e[1]); if (dd < 10) cuts.push(d); } }
      cuts.sort((a, b) => a - b); const cs = cuts.filter((c, i) => i === 0 || c - cuts[i - 1] > 8);
      let prev = null;
      for (let k = 0; k < cs.length - 1; k++) { const a = cs[k], b = cs[k + 1]; const n = Math.max(1, Math.round((b - a) / 85));
        for (let i = (k === 0 ? 0 : 1); i <= n; i++) { const s = sampleAt(A.P, a + (b - a) * i / n); const q = get(s.x, s.z, A.name); if (A.tram) q.tramLine = true; if (prev) link(prev, q); prev = q; } }
    }
    // drop nodes outside the playable area (water, off-map, tunnels)
    const inside = n => n.x > 50 && n.x < W - 50 && n.z > WATER_Z0 + 50 && n.z < H - 40 && !(n.tramLine && (n.x < TP0 + 40 || n.x > TP1 - 40));
    const keep = new Set(nodes.filter(inside).map(n => n.id));
    // largest connected component
    let best = null; const seen = new Set();
    for (const id of keep) { if (seen.has(id)) continue; const comp = []; const st = [id]; seen.add(id); while (st.length) { const c = st.pop(); comp.push(c); for (const m of nodes[c].next) if (keep.has(m) && !seen.has(m)) { seen.add(m); st.push(m); } } if (!best || comp.length > best.length) best = comp; }
    const ok = new Set(best); const remap = new Map(); const out = [];
    for (const n of nodes) if (ok.has(n.id)) { remap.set(n.id, out.length); out.push(n); }
    for (const n of out) { n.next = n.next.filter(m => ok.has(m)).map(m => remap.get(m)); n.id = remap.get(n.id); n.dist = districtAt(n.x, n.z); }
    const near = (x, z, f = () => true) => out.filter(f).reduce((b, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(b.x - x, b.z - z) ? q : b, out.find(f) || out[0]);
    // special spots
    const start = near(1560, 1000); start.type = 'start';
    const used = new Set([start.id]); const put = (n, t) => { n.type = t; used.add(n.id); return n; };
    put(near(820, 1330), 'shop'); put(near(X1, 600), 'shop'); put(near(560, 300), 'shop');
    for (const x of [420, 900, 1500, 2000]) put(near(x, TRAM_Z, n => n.tramLine && !used.has(n.id)), 'tram');
    put(near(560, 1000), 'duel'); put(near(1700, 1000), 'duel');
    const free = shuffle(out.filter(n => !used.has(n.id)));
    const quota = [['dose', .14], ['kohle', .1], ['event', .08], ['cops', .04], ['item', .05]]; let fi = 0;
    for (const [t, q] of quota) { const k = Math.round(out.length * q); for (let i = 0; i < k && fi < free.length; i++, fi++) { const n = free[fi]; if (n.next.some(m => out[m].type !== 'street' && out[m].type !== 'dose')) { i--; continue; } n.type = t; } }
    return { nodes: out, start, tramStops: out.filter(n => n.type === 'tram'), whirls: [] };
  }
  // paintable spots: real facades next to the streets, plus landmarks
  function buildSpots() {
    const nodes = board.nodes; const spots = [];
    const NAME = { shack: ['Bude', 'Kiosk', 'Bretterbude', 'Garage'], win_alt: ['Altbau', 'Eckhaus', 'Mietshaus'], win_platte: ['Plattenbau', 'Wohnblock', 'Platte'], win_glass: ['Glasturm', 'Büroturm', 'Bankfassade'], win_hall: ['Lagerhalle', 'Werkhalle', 'Speicher'] };
    for (const L of lots) {
      const sh = L.style === 'shack'; if (!sh && L.w < 30) continue;
      let bn = null, bd = 1e9; for (const n of nodes) { const dx = Math.max(0, Math.abs(n.x - L.cx) - L.w / 2), dz = Math.max(0, Math.abs(n.z - L.cz) - L.d / 2); const d = Math.hypot(dx, dz); if (d < bd) { bd = d; bn = n; } }
      if (!bn || bd > (sh ? 46 : 130)) continue; if (sh && Math.random() < .5) continue;
      const st = clamp(Math.round(L.h / 30), 1, 10); const v = sh ? 1 : clamp(Math.round(L.w / 45 * L.h / 40), 1, 12);
      spots.push({ id: spots.length, cx: L.cx, cz: L.cz, w: L.w, d: L.d, h: L.h, st, v, vis: L.vis, node: bn.id, name: `${pick(NAME[L.style] || ['Haus'])} ${CITY_STREET(bn)}`, owner: -1, cov: 0, pts: 0, tag: irnd(0, 30) });
    }
    // landmarks
    const nearN = (x, z) => nodes.reduce((b, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(b.x - x, b.z - z) ? q : b, nodes[0]);
    spots.push({ id: spots.length, cx: CX, cz: CZ, w: 60, d: 60, h: 170, st: 10, v: 12, node: nearN(CX, 930).id, name: 'LUMEN-Turm', land: true, owner: -1, cov: 0, pts: 0, tag: 0 });
    spots.push({ id: spots.length, cx: BOLZ.x, cz: BOLZ.z, w: BOLZ.w, d: BOLZ.d, h: 3, st: 1, v: 6, node: nearN(BOLZ.x, BOLZ.z - 80).id, name: 'Bolzplatz', land: true, flat: true, owner: -1, cov: 0, pts: 0, tag: 9 });
    spots.push({ id: spots.length, cx: DECK.x, cz: DECK.z, w: 190, d: 130, h: 20, st: 1, v: 5, node: nearN(DECK.x, DECK.z).id, name: 'Parkdeck', land: true, owner: -1, cov: 0, pts: 0, tag: 4 });
    for (const s of spots) { const n = nodes[s.node]; (n.spots = n.spots || []).push(s.id); }
    return spots;
  }
  function CITY_STREET(n) { return n.seg ? `(${n.seg})` : ''; }
  /* ---------- static meshes ---------- */
  let M = {}, lamps = [], board = null, lots = [], traffic = [], neon = [], cranes = [], specials = {}, labels = [];
  const S = { t: 0, tod: 1, todT: 1, weather: 'klar', rain: 0, fog: 0, flash: 0, blackout: 0, towerOn: 0, towerCol: [1, .9, .6], spot: null };
  function clampHeight(cx, cz, w, d, h, s, by = 0) {
    for (let iter = 0; iter < 12; iter++) {
      let hit = false; for (const t of [.35, .7, 1]) { const hh = (h + by) * t; const ox = s[0] * hh, oz = s[1] * hh; if (nearRoad(cx + ox, cz + oz, Math.max(w, d) * .45) || nearRoad(cx + ox - w * .4, cz + oz - d * .4, 6) || nearRoad(cx + ox + w * .4, cz + oz + d * .4, 6) || nearRoad(cx + ox + w * .4, cz + oz - d * .4, 6) || nearRoad(cx + ox - w * .4, cz + oz + d * .4, 6)) { hit = true; break; } }
      if (!hit) return h; h *= .78; if (h < 14) return 14;
    } return h;
  }
  function facadeUV(style, w, h, seed) { const u = Math.min(1, w / 128), v = Math.min(1, h / 128); const ou = ((seed * 0.37) % 1) * (1 - u), ov = ((seed * 0.61) % 1) * (1 - v); return ATLAS.uv(style, [ou, ov, ou + u, ov + v]); }
  function visFace(cx, cz) { const s = shear(cx, cz); const faces = [['s', 0, 1], ['n', 0, -1], ['e', 1, 0], ['w', -1, 0]]; return faces.reduce((b, f) => (f[1] * s[0] + f[2] * s[1]) < (b[1] * s[0] + b[2] * s[1]) ? f : b, faces[0]); }
  function building(g, gl, cx, cz, w, d, h, style, opt = {}) {
    const by = opt.by || 0; const tone = opt.tone ?? rnd(.8, .97); g.anchor(cx, cz); gl.anchor(cx, cz);
    const roof = opt.roof || 'flat'; g.gray(tone * .92); if (roof === 'flat' || roof === 'saw') g.box(cx, by, cz, w, h, d, { faces: 't' });
    const vis = visFace(cx, cz);
    const faces = [['s', 0, 1, w], ['n', 0, -1, w], ['e', 1, 0, d], ['w', -1, 0, d]];
    for (const f of faces) {
      const [fc, nx, nz, fw] = f; const isVis = fc === vis[0]; const ground = opt.shop != null && isVis ? 22 : 0;
      g.gray(tone * (isVis ? 1 : .95)); g.box(cx, by, cz, w, h, d, { faces: fc });
      for (let y = Math.max(ground, 8); y < h - 6; y += 128) {
        const hh = Math.min(128, h - 6 - y); if (hh < 10) break; const uv = facadeUV(style, fw - 8, hh, cx * .013 + cz * .007 + y); const Y = by + y;
        gl.gray(1); const off = .4;
        if (fc === 's') gl.quad([cx - w / 2 + 4, Y, cz + d / 2 + off], [cx + w / 2 - 4, Y, cz + d / 2 + off], [cx + w / 2 - 4, Y + hh, cz + d / 2 + off], [cx - w / 2 + 4, Y + hh, cz + d / 2 + off], [0, 0, 1], uv);
        if (fc === 'n') gl.quad([cx + w / 2 - 4, Y, cz - d / 2 - off], [cx - w / 2 + 4, Y, cz - d / 2 - off], [cx - w / 2 + 4, Y + hh, cz - d / 2 - off], [cx + w / 2 - 4, Y + hh, cz - d / 2 - off], [0, 0, -1], uv);
        if (fc === 'e') gl.quad([cx + w / 2 + off, Y, cz + d / 2 - 4], [cx + w / 2 + off, Y, cz - d / 2 + 4], [cx + w / 2 + off, Y + hh, cz - d / 2 + 4], [cx + w / 2 + off, Y + hh, cz + d / 2 - 4], [1, 0, 0], uv);
        if (fc === 'w') gl.quad([cx - w / 2 - off, Y, cz - d / 2 + 4], [cx - w / 2 - off, Y, cz + d / 2 - 4], [cx - w / 2 - off, Y + hh, cz + d / 2 - 4], [cx - w / 2 - off, Y + hh, cz - d / 2 + 4], [-1, 0, 0], uv);
      }
      if (isVis) {
        const px = cx + nx * (w / 2), pz = cz + nz * (d / 2); const along = fc === 'e' || fc === 'w' ? d : w; const prot = Math.atan2(-nx, nz);
        if (opt.shop != null) { gl.gray(1); gl.panel(px, by + 14, pz, Math.min(along - 10, 70), 13, prot, ATLAS.uv('sign' + opt.shop), .8); g.gray(.08, .0); g.panel(px, by + 1, pz, along - 14, 11, prot, null, .5); gl.color(1, .85, .55, .9); gl.panel(px, by + 2, pz, along * .5, 8, prot, null, .7); }
        if (opt.tag != null) { g.gray(1); g.panel(px + (fc === 'e' || fc === 'w' ? 0 : rnd(-along * .2, along * .2)), by + 3 + (opt.shop != null ? 26 : 0), pz, Math.min(along * .7, 52), 22, prot, ATLAS.uv('tag' + opt.tag), .6); }
        if (opt.ad != null && h > 100) { gl.gray(1); gl.panel(px, by + h - 52, pz, 26, 39, prot, ATLAS.uv('ad' + opt.ad), .7); }
        if (opt.neon != null) { neon.push({ x: px + nx * 2, z: pz + nz * 2, y: by + h * .7, rot: prot, name: opt.neon, anchor: [cx, cz], hue: pick([320, 190, 45, 280, 140]), w: Math.min(along * .8, 60) }); }
        if (opt.balc) { g.gray(tone * .8); for (let y = 14; y < h - 10; y += 16) { if (fc === 's' || fc === 'n') g.box(cx, by + y, cz + nz * (d / 2 + 2.5), w * .8, 2.5, 5); else g.box(cx + nx * (w / 2 + 2.5), by + y, cz, 5, 2.5, d * .8); } }
        if (opt.fire && h > 40) { g.gray(.2); for (let y = 10; y < h - 8; y += 18) { if (fc === 's' || fc === 'n') g.box(cx + w * .25, by + y, cz + nz * (d / 2 + 3), 16, 1.2, 6); else g.box(cx + nx * (w / 2 + 3), by + y, cz + d * .25, 6, 1.2, 16); } }
      }
    }
    // roofs
    const ry = by + h;
    if (roof === 'gable') { g.gray(.42); if (w >= d) g.gable(cx, ry, cz, w + 3, Math.min(18, d * .45), d + 3); else { g.mat(M4.trs(new Float32Array(16), cx, 0, cz, Math.PI / 2)); g.gable(0, ry, 0, d + 3, Math.min(18, w * .45), w + 3); g.mat(null); } g.gray(.3); g.box(cx + w * .25, ry, cz - d * .1, 4, 14, 4); }
    else if (roof === 'mansard') { g.gray(.45); g.cbox(cx, ry, cz, w - 6, 10, d - 6, 3); g.gray(tone * .85); g.box(cx, ry + 10, cz, w - 14, .5, d - 14, { faces: 't' }); }
    else if (roof === 'saw') { g.gray(.6); const n = Math.max(2, Math.floor(w / 22)); const sw = w / n; for (let k = 0; k < n; k++) { const xa = cx - w / 2 + k * sw, xb = xa + sw; g.quad([xa, ry, cz + d / 2], [xb, ry + 9, cz + d / 2], [xb, ry + 9, cz - d / 2], [xa, ry, cz - d / 2]); g.gray(.25); g.quad([xb, ry, cz - d / 2], [xb, ry, cz + d / 2], [xb, ry + 9, cz + d / 2], [xb, ry + 9, cz - d / 2]); g.gray(.6); } }
    else { if (h > 40 && Math.random() < .6) { g.gray(tone * .8); g.box(cx + rnd(-w / 4, w / 4), ry, cz + rnd(-d / 4, d / 4), rnd(8, 16), rnd(5, 10), rnd(8, 16)); } if (Math.random() < .35) { g.gray(.55); g.cyl(cx - w / 4, ry, cz + d / 5, 5, 9, 8); } }
    if (opt.antenna) { g.gray(.5); g.cyl(cx, ry, cz, 1.2, 40, 4); }
    if (roof === 'flat' && w > 34 && d > 30) {
      // rooftop billboard, tilted towards the viewer so it reads from above
      if (opt.ad != null) { const bw = Math.min(w * .8, 90), bh = bw * .62, zb = cz + d * .3, y0 = ry + 10, zt = zb - bh * .55, y1 = y0 + bh * .82; g.gray(.25); for (const sx of [-.4, .4]) { g.box(cx + bw * sx, ry, zb - 2, 2.5, 12, 2.5); g.box(cx + bw * sx, ry, zt + 2, 2.5, y1 - ry - 2, 2.5); }
        g.gray(.18); g.quad([cx + bw / 2, y0 - .6, zb + .4], [cx - bw / 2, y0 - .6, zb + .4], [cx - bw / 2, y1 - .6, zt + .4], [cx + bw / 2, y1 - .6, zt + .4], [0, -.6, -.8]);
        gl.gray(1); gl.quad([cx - bw / 2, y0, zb], [cx + bw / 2, y0, zb], [cx + bw / 2, y1, zt], [cx - bw / 2, y1, zt], [0, .55, .83], ATLAS.uv('ad' + opt.ad));
        const hue = pick([320, 190, 45, 280, 140, 10]); const nc = hslRGB(hue, 95, 62); gl.color(nc[0], nc[1], nc[2], 1); const fr = 1.4;
        gl.box(cx, y0 - fr, zb, bw + fr * 2, fr, fr); gl.box(cx, y1, zt, bw + fr * 2, fr, fr); for (const sx of [-1, 1]) gl.quad([cx + sx * (bw / 2 + fr / 2) - fr / 2, y0, zb], [cx + sx * (bw / 2 + fr / 2) + fr / 2, y0, zb], [cx + sx * (bw / 2 + fr / 2) + fr / 2, y1, zt], [cx + sx * (bw / 2 + fr / 2) - fr / 2, y1, zt], [0, .55, .83]);
        neon.push({ x: cx, z: zb + 30, y: y0 + 4, hue, w: 0, anchor: [cx, cz], roof: true }); }
      else if (Math.random() < .45) { g.gray(1); g.decal(cx + rnd(-w * .12, w * .12), ry + .25, cz + rnd(-d * .12, d * .12), Math.min(w, d * 2) * .62, Math.min(w, d * 2) * .62 * .42, ATLAS.uv('tag' + irnd(0, ATLAS.TAGS.length - 1)), rnd(-.5, .5)); }
      // neon edge tubes on the party mile
      if (opt.neon != null || (opt.dist === 'E' && Math.random() < .5)) { const nc = hslRGB(pick([320, 190, 280, 45]), 95, 60); gl.color(nc[0], nc[1], nc[2], 1); const e = 1.2; gl.box(cx, ry + .2, cz + d / 2 - e, w, e, e); gl.box(cx, ry + .2, cz - d / 2 + e, w, e, e); gl.box(cx - w / 2 + e, ry + .2, cz, e, e, d); gl.box(cx + w / 2 - e, ry + .2, cz, e, e, d); }
    }
    g.anchor(null); gl.anchor(null);
    lots.push({ cx, cz, w, d, h: h + by, vis: vis[0], style });
  }
  // favela-ish stacked shacks
  function shack(g, gl, cx, cz, w, d, by) {
    g.anchor(cx, cz); gl.anchor(cx, cz); const n = irnd(1, 3); let y = by, bw = w, bd = d, ox = 0, oz = 0; const vis = visFace(cx, cz);
    const s = shear(cx, cz); let maxH = 0; for (let k = 0; k < n; k++) maxH += 16; if (nearRoad(cx + s[0] * (by + maxH), cz + s[1] * (by + maxH), Math.max(w, d) * .4)) { g.anchor(null); gl.anchor(null); return false; }
    for (let k = 0; k < n; k++) {
      const h = rnd(11, 17), tone = rnd(.5, .95); g.gray(tone); g.box(cx + ox, y, cz + oz, bw, h, bd, { faces: 'nsew' });
      g.gray(rnd(.28, .5)); g.box(cx + ox, y + h, cz + oz, bw + 5, 1.4, bd + 5);
      if (Math.random() < .7) { gl.color(1, .82, .55, 1); const wx = cx + ox + rnd(-bw / 3, bw / 3), wy = y + 4; if (vis[0] === 's') gl.box(wx, wy, cz + oz + bd / 2 + .3, 5, 6, .3, { faces: 's' }); else if (vis[0] === 'n') gl.box(wx, wy, cz + oz - bd / 2 - .3, 5, 6, .3, { faces: 'n' }); else if (vis[0] === 'e') gl.box(cx + ox + bw / 2 + .3, wy, cz + oz + rnd(-bd / 3, bd / 3), .3, 6, 5, { faces: 'e' }); else gl.box(cx + ox - bw / 2 - .3, wy, cz + oz + rnd(-bd / 3, bd / 3), .3, 6, 5, { faces: 'w' }); }
      if (k === 0 && Math.random() < .5) { g.gray(.3); g.box(cx + ox + (vis[1] ? vis[1] * (bw / 2 + 3) : 0), y, cz + oz + (vis[2] ? vis[2] * (bd / 2 + 3) : 0), vis[1] ? 2 : 10, h + 2, vis[1] ? 10 : 2); }
      y += h + 1.4; ox += rnd(-6, 6); oz += rnd(-6, 6); bw *= rnd(.62, .88); bd *= rnd(.62, .88);
    }
    const r = Math.random(); if (r < .35) { g.gray(.7); g.cyl(cx + ox, y, cz + oz, 4, 7, 8); } else if (r < .55) { g.gray(.5); g.cyl(cx + ox, y, cz + oz, .7, 18, 4); } else if (r < .7) { g.gray(.85); g.mat(M4.trs(new Float32Array(16), cx + ox, y + 4, cz + oz, rnd(TAU), .9, 0)); g.cyl(0, 0, 0, 4, .6, 10); g.mat(null); }
    g.anchor(null); gl.anchor(null); lots.push({ cx, cz, w, d, h: y, vis: vis[0], style: 'shack' }); return true;
  }
  const BOLZ = { x: 520, z: 1100, w: 170, d: 120 }, PARK = { x0: 662, z0: 522, x1: 898, z1: 978 }, DECK = { x: 1620, z: 625 };
  function buildCity() {
    const g = new GB(), gl = new GB(), gg = new GB();
    g.anchor(CX, CZ); g.gray(.55); g.box(CX, -4, CZ, W + 600, 4, H + 600, { faces: 't' });
    g.color(.07, .08, .1); g.box(CX, -3, (WATER_Z - 300) / 2, W + 600, 3.6, WATER_Z + 300, { faces: 't' });
    g.gray(.62); g.box(CX, -3, WATER_Z + 2, W + 600, 3, 6, { faces: 'ts' });
    // terraces with retaining walls + stairs
    for (const t of TERR) {
      const [x0, z0, x1, z1, y] = t; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; g.anchor(cx, cz); g.gray(.58); g.box(cx, 0, cz, x1 - x0, y, z1 - z0, { faces: 't' }); g.gray(.4); g.box(cx, 0, cz, x1 - x0, y, z1 - z0, { faces: 'nsew' });
      for (let yy = 6; yy < y; yy += 7) { g.gray(.34); g.box(cx, yy, cz, x1 - x0 + .6, .5, z1 - z0 + .6, { faces: 'nsew' }); }
      const below = y - 22; const steps = 6, sh = (y - below) / steps;
      const flight = (fx, fz, dx, dz) => { for (let k = 0; k < steps; k++) { g.gray(.62 - k * .02); g.box(fx + dx * (k * 5 + 2.5), below, fz + dz * (k * 5 + 2.5), dx ? 5 : 14, sh * (steps - k), dz ? 5 : 14); } };
      if (x0 === 0) { flight(x1 + 30, cz + 40, -1, 0); flight(x1 + 30, z0 + 40 + (z1 - z0) * .7, -1, 0); }
      else if (x1 === 2400 && z0 < 1000) { flight(x0 - 30, cz - 30, 1, 0); flight(x0 - 30, z1 - 60, 1, 0); }
      else flight(cx, z0 - 30, 0, 1);
    }
    g.anchor(CX, CZ);
    g.gray(.78); g.cyl(CX, -2.6, CZ, PLAZA_R, 2.6, 48); g.gray(.66); for (let r = 60; r < PLAZA_R; r += 44) { g.cyl(CX, -2.5, CZ, r, 2.62, 48); g.gray(r % 88 ? .74 : .7); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = PLAZA_R - 26; g.cyl(CX + Math.cos(a) * r, 0, CZ + Math.sin(a) * r, 5, 1.2, 8); }
    // roads
    for (const rd of ROADS) {
      const P = rd.P, n = P.length - (rd.closed ? 0 : 1), hw = rd.w / 2; const y0 = rd.gasse ? .22 : rd.side ? .26 : .3;
      for (let i = 0; i < n; i++) {
        const a = P[i], b = P[(i + 1) % P.length]; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; const nx = -dz / l, nz = dx / l; const ex = dx / l * 6, ez = dz / l * 6; g.anchor((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        g.gray(rd.gasse ? .42 : rd.alley ? .38 : rd.side ? .27 : .23); g.quad([a[0] - nx * hw - ex, y0, a[1] - nz * hw - ez], [b[0] - nx * hw + ex, y0, b[1] - nz * hw + ez], [b[0] + nx * hw + ex, y0, b[1] + nz * hw + ez], [a[0] + nx * hw - ex, y0, a[1] + nz * hw - ez], [0, 1, 0]);
        if (!rd.gasse) { const base = rd.alley ? .38 : rd.side ? .27 : .23; for (let d = rnd(20, 90); d < l - 20; d += rnd(70, 190)) { const u = d / l, px = lerp(a[0], b[0], u), pz = lerp(a[1], b[1], u), off = rnd(-hw * .6, hw * .6); const r = Math.random(); const ang = Math.atan2(dz, dx);
            if (r < .45) { g.gray(base * rnd(.8, 1.2)); g.decal(px + nx * off, y0 + .05, pz + nz * off, rnd(16, 46), rnd(8, hw * 1.2), null, -ang); }
            else if (r < .75) { g.gray(base * .55); g.cyl(px + nx * off, y0 + .02, pz + nz * off, 4.2, .1, 10); g.gray(base * 1.25); g.cyl(px + nx * off, y0 + .03, pz + nz * off, 3.2, .1, 10); }
            else { g.gray(base * .7); for (let k = 0; k < 4; k++) g.decal(px + nx * (off + k * 3), y0 + .04, pz + nz * (off + k * 3), rnd(10, 30), .8, null, -ang + rnd(-.3, .3)); } }
          g.gray(.72); for (const s of [-1, 1]) { const o = hw + 6; g.quad([a[0] + nx * s * hw - ex, y0 + .2, a[1] + nz * s * hw - ez], [b[0] + nx * s * hw + ex, y0 + .2, b[1] + nz * s * hw + ez], [b[0] + nx * s * o + ex, y0 + .2, b[1] + nz * s * o + ez], [a[0] + nx * s * o - ex, y0 + .2, a[1] + nz * s * o - ez], [0, 1, 0]); } }
        if (!rd.alley) { gl.color(.9, .9, .85, .12); const dw = rd.side ? 1 : 1.3; for (let d = 10; d < l - 10; d += rd.side ? 26 : 34) { if (rd.tram) break; const u0 = d / l, u1 = Math.min(1, (d + 14) / l); const p0 = [lerp(a[0], b[0], u0), lerp(a[1], b[1], u0)], p1 = [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)]; gl.quad([p0[0] - nx * dw, y0 + .4, p0[1] - nz * dw], [p1[0] - nx * dw, y0 + .4, p1[1] - nz * dw], [p1[0] + nx * dw, y0 + .4, p1[1] + nz * dw], [p0[0] + nx * dw, y0 + .4, p0[1] + nz * dw], [0, 1, 0]); } }
        if (rd.tram) { g.gray(.62); for (const o of [-14, -6, 6, 14]) g.quad([a[0] + nx * (o - .8), y0 + .3, a[1] + nz * (o - .8)], [b[0] + nx * (o - .8), y0 + .3, b[1] + nz * (o - .8)], [b[0] + nx * (o + .8), y0 + .3, b[1] + nz * (o + .8)], [a[0] + nx * (o + .8), y0 + .3, a[1] + nz * (o + .8)], [0, 1, 0]); }
        if (rd.gasse) { g.gray(.36); for (let d = 6; d < l; d += 9) { const u = d / l; const px = lerp(a[0], b[0], u), pz = lerp(a[1], b[1], u); g.quad([px - nx * hw, y0 + .1, pz - nz * hw], [px - nx * hw + dx / l, y0 + .1, pz - nz * hw + dz / l], [px + nx * hw + dx / l, y0 + .1, pz + nz * hw + dz / l], [px + nx * hw, y0 + .1, pz + nz * hw], [0, 1, 0]); } }
      }
    }
    g.anchor(null);
    const zebra = (x, z, rot, len = 70) => { g.anchor(x, z); g.gray(.9); for (let i = -3; i <= 3; i++) { const c = Math.cos(rot), s = Math.sin(rot); g.decal(x + c * i * 10, .8, z + s * i * 10, 5, len, null, rot); } };
    zebra(CX - 70, Z1, 0); zebra(CX + 0, 1060, Math.PI / 2, 60); zebra(X1, CZ + 60, Math.PI / 2); zebra(CX, 400, Math.PI / 2, 56);
    for (const x of SIDE_V) { zebra(x, 470, Math.PI / 2, 40); zebra(x, 1030, Math.PI / 2, 40); }
    // ---- zones ----
    const zones = [{ x0: PARK.x0, z0: PARK.z0, x1: PARK.x1, z1: PARK.z1 }, { x0: BOLZ.x - BOLZ.w / 2 - 10, z0: BOLZ.z - BOLZ.d / 2 - 10, x1: BOLZ.x + BOLZ.w / 2 + 10, z1: BOLZ.z + BOLZ.d / 2 + 10 }, { x0: DECK.x - 100, z0: DECK.z - 70, x1: DECK.x + 100, z1: DECK.z + 70 }];
    g.anchor((PARK.x0 + PARK.x1) / 2, (PARK.z0 + PARK.z1) / 2); g.color(.3, .37, .27); g.cbox((PARK.x0 + PARK.x1) / 2, -2, (PARK.z0 + PARK.z1) / 2, PARK.x1 - PARK.x0, 2.4, PARK.z1 - PARK.z0, 1);
    g.color(.1, .14, .18); g.cyl(780, -1.5, 830, 62, 2.2, 24); g.gray(.7); g.cyl(780, -1.6, 830, 68, 1.6, 24);
    g.gray(.62); for (let z = PARK.z0 + 30; z < PARK.z1; z += 6) { const x = 780 + Math.sin(z * .02) * 60; g.decal(x, .3, z, 12, 6.5, null, Math.cos(z * .02) * .6); }
    specials.trees = []; for (let i = 0; i < 26; i++) { const x = rnd(PARK.x0 + 20, PARK.x1 - 20), z = rnd(PARK.z0 + 20, PARK.z1 - 20); if (Math.hypot(x - 780, z - 830) < 85 || Math.abs(x - (780 + Math.sin(z * .02) * 60)) < 18) continue; specials.trees.push([x, z, rnd(.8, 1.4)]); }
    g.anchor(BOLZ.x, BOLZ.z); g.gray(.33); g.box(BOLZ.x, -1.6, BOLZ.z, BOLZ.w + 16, 2, BOLZ.d + 16, { faces: 't' }); g.gray(.85);
    for (const r of [[BOLZ.x, BOLZ.z, 2, BOLZ.d], [BOLZ.x, BOLZ.z - BOLZ.d / 2, BOLZ.w, 2], [BOLZ.x, BOLZ.z + BOLZ.d / 2, BOLZ.w, 2], [BOLZ.x - BOLZ.w / 2, BOLZ.z, 2, BOLZ.d], [BOLZ.x + BOLZ.w / 2, BOLZ.z, 2, BOLZ.d]]) g.box(r[0], -.4, r[1], r[2], .5, r[3], { faces: 't' });
    specials.bolz = BOLZ;
    g.anchor(DECK.x, DECK.z); g.gray(.7); g.box(DECK.x, 0, DECK.z, 190, 20, 130); g.gray(.5); for (let i = 0; i < 6; i++) g.box(DECK.x - 80 + i * 32, 20.1, DECK.z, 2, .3, 110, { faces: 't' }); g.gray(.6); g.box(DECK.x + 95 + 14, 0, DECK.z, 28, 10, 30); g.anchor(null); specials.deck = { x: DECK.x, z: DECK.z, y: 20 };
    specials.containers = []; for (let x = 260; x < 1380; x += 66) for (const z of [150, 182, 214]) { if (Math.random() < .2) continue; const stack = irnd(1, 3); for (let k = 0; k < stack; k++) specials.containers.push([x + rnd(-2, 2), z, k * 26, rnd(.55, .95), Math.random() < .5 ? 0 : Math.PI]); }
    specials.containers = specials.containers.filter(c => { const s = shear(c[0], c[1]); return !nearRoad(c[0] + s[0] * (c[2] + 26), c[1] + s[1] * (c[2] + 26), 14) && !nearRoad(c[0], c[1], 14); });
    cranes = [{ x: 560, z: 60, a: 0 }, { x: 1080, z: 60, a: 1 }];
    // ---- elevated railway ----
    g.anchor(null); for (let x = -260; x < W + 260; x += 90) { g.anchor(x, VIA_Z); g.gray(.5); g.box(x, 0, VIA_Z, 9, VIA_Y - 4, 9); g.gray(.66); g.box(x + 45, VIA_Y - 5, VIA_Z, 90.5, 5, 34); g.gray(.3); g.box(x + 45, VIA_Y, VIA_Z - 7, 90.5, .8, 1.2); g.box(x + 45, VIA_Y, VIA_Z + 7, 90.5, .8, 1.2); g.gray(.75); g.box(x + 45, VIA_Y, VIA_Z - 17, 90.5, 5, 1); g.box(x + 45, VIA_Y, VIA_Z + 17, 90.5, 5, 1); }
    g.anchor(null);
    // ---- lots / buildings ----
    let shopI = 0, tagI = 0, adI = 0; const NEONS = ['neon_bar', 'neon_hearts', 'neon_xxx', 'neon_bet', 'lumen'];
    const free = (cx, cz, w, d, pad) => !lots.some(L => Math.abs(L.cx - cx) < (L.w + w) / 2 + pad && Math.abs(L.cz - cz) < (L.d + d) / 2 + pad);
    const blocked = (cx, cz, w, d) => cz < WATER_Z + 60 || zones.some(q => cx > q.x0 - w / 2 - 8 && cx < q.x1 + w / 2 + 8 && cz > q.z0 - d / 2 - 8 && cz < q.z1 + d / 2 + 8) || (cz < 240 && cx > 230 && cx < 1400) || Math.abs(cz - VIA_Z) < d / 2 + 22 || nearRoad(cx, cz, Math.max(w, d) / 2 + 8);
    const levelOK = (cx, cz, w, d) => { const y = groundY(cx, cz); return [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => groundY(cx + a * (w / 2 + 4), cz + b * (d / 2 + 4)) === y) ? y : -1; };
    for (let x = -50; x < W + 50; x += 60) for (let z = 110; z < H + 50; z += 60) {
      if (Math.random() < .06) continue; const big = Math.random() < .25; const cx = x + rnd(-8, 8) + (big ? 30 : 0), cz = z + rnd(-8, 8); const w = big ? rnd(80, 120) : rnd(36, 58), d = rnd(36, 60);
      if (!free(cx, cz, w, d, 5) || blocked(cx, cz, w, d)) continue; const by = levelOK(cx, cz, w, d); if (by < 0) continue;
      if (by > 0 || (cz > 1395 && (cx < 300 || cx > 2120))) { shack(g, gl, cx, cz, Math.min(w, 44), Math.min(d, 40), by); continue; }
      const dist = districtAt(cx, cz); const s = shear(cx, cz); let style = 'win_alt', h = rnd(50, 110), opt = {}; const edge = Math.min(cx, W - cx, cz, H - cz);
      if (dist === 'S') { style = 'win_alt'; h = rnd(40, 90); opt.roof = pick(['gable', 'mansard', 'flat', 'gable']); opt.fire = Math.random() < .4; if (Math.random() < .55) opt.shop = shopI++ % ATLAS.SIGNS.length; }
      if (dist === 'W') { style = 'win_platte'; h = rnd(90, 190); opt.balc = Math.random() < .7; }
      if (dist === 'E') { style = 'win_glass'; h = edge < 200 ? rnd(220, 380) : rnd(120, 240); if (Math.random() < .3) opt.neon = pick(NEONS); opt.antenna = Math.random() < .3; }
      if (dist === 'N') { style = 'win_hall'; h = rnd(26, 60); opt.roof = Math.random() < .6 ? 'saw' : 'flat'; }
      if (dist === 'C') { style = 'win_glass'; h = rnd(100, 200); }
      if (!big && Math.random() < .15 && dist !== 'E') { style = 'win_alt'; h = rnd(22, 34); opt.roof = 'gable'; }
      if (Math.random() < .35) opt.tag = tagI++ % ATLAS.TAGS.length; if (Math.random() < .4) opt.ad = adI++ % ATLAS.ADS.length; opt.dist = dist;
      h = clampHeight(cx, cz, w, d, h, s); building(g, gl, cx, cz, w, d, h, style, opt);
    }
    // infill: dense shacks / kiosks where space is left
    for (let x = -30; x < W + 30; x += 26) for (let z = 120; z < H + 30; z += 26) {
      const cx = x + rnd(-5, 5), cz = z + rnd(-5, 5), w = rnd(18, 28), d = rnd(18, 26); if (!free(cx, cz, w, d, 3) || blocked(cx, cz, w, d)) continue; const by = levelOK(cx, cz, w, d); if (by < 0) continue;
      if (by > 0 || cz > 1380 || Math.random() < .35) shack(g, gl, cx, cz, w, d, by);
    }
    specials.hitmarkt = { x: 820, z: 1330 };
    // ---- lamps ----
    lamps = [];
    const lampOn = (P, closed, step, side, wHalf, kind = 'led') => { const L = polyLen(P, closed); for (let d = step / 2; d < L; d += step) { const s = sampleAt(P, d, closed); const nx = -s.tz, nz = s.tx; const x = s.x + nx * (wHalf + 10) * side, z = s.z + nz * (wHalf + 10) * side; if (x < -40 || x > W + 40 || z > H + 40) continue; if (lamps.some(l => Math.hypot(l.x - x, l.z - z) < 110)) continue; lamps.push({ x, z, by: groundY(x, z), nx: -nx * side, nz: -nz * side, flick: Math.random() < .12, kind, ph: rnd(0, 1) }); } };
    lampOn(RING, true, 230, -1, 42); lampOn([[CX, Z1], [CX, Z0]], false, 230, 1, 35); lampOn([[CX, CZ], [X1, CZ]], false, 230, -1, 32); lampOn(PLATTE, false, 260, 1, 23, 'sod'); lampOn(KAI, false, 240, -1, 23, 'sod');
    for (const r of ROADS) if (r.side) lampOn(r.P, false, 280, 1, 22, 'sod');
    for (const l of lamps) { const m = M4.trs(new Float32Array(16), l.x, l.by, l.z, Math.atan2(l.nx, l.nz) - Math.PI / 2); g.anchor(l.x, l.z); g.mat(m); g.gray(.35); g.cyl(0, 0, 0, 3, 3, 8); g.cyl(0, 0, 0, 1.6, 92, 8); g.box(5, 90, 0, 12, 2, 2.4); g.gray(.25); g.cbox(11, 84, 0, 10, 6, 8, 1.5); g.mat(null); gl.anchor(l.x, l.z); gl.mat(m); gl.color(1, .9, .7, 1); gl.box(11, 83.2, 0, 7, .6, 5, { faces: 'b' }); gl.mat(null); gg.anchor(l.x, l.z); gg.mat(M4.trs(new Float32Array(16), l.x + l.nx * 11, l.by, l.z + l.nz * 11, 0, 0, 0, 1)); const seg = 14; for (let k = 0; k < seg; k++) { const a0 = k / seg * TAU, a1 = (k + 1) / seg * TAU; const top = [1, .85, .6, .16], bot = [1, .85, .6, 0]; const p0 = gg.vtx(Math.cos(a0) * 3, 82, Math.sin(a0) * 3, 0, 1, 0, -1, -1, top), p1 = gg.vtx(Math.cos(a1) * 3, 82, Math.sin(a1) * 3, 0, 1, 0, -1, -1, top), p2 = gg.vtx(Math.cos(a1) * 42, 0, Math.sin(a1) * 42, 0, 1, 0, -1, -1, bot), p3 = gg.vtx(Math.cos(a0) * 42, 0, Math.sin(a0) * 42, 0, 1, 0, -1, -1, bot); gg.i.push(p0, p1, p2, p0, p2, p3); } gg.mat(null); }
    g.anchor(null); gl.anchor(null); gg.anchor(null);
    traffic = [{ x: CX - 52, z: Z1 + 50, ph: 0 }, { x: CX + 52, z: Z1 - 50, ph: 0 }, { x: X1 + 50, z: CZ - 50, ph: .5 }, { x: CX + 42, z: Z0 + 52, ph: .25 }];
    for (const x of SIDE_V) for (const z of SIDE_H) if (z < 1300) traffic.push({ x: x + 30, z: z + 30, ph: (x * .001 + z * .0007) % 1 });
    for (const t of traffic) { g.anchor(t.x, t.z); g.gray(.3); g.cyl(t.x, 0, t.z, 1.5, 50, 8); g.gray(.18); g.cbox(t.x, 48, t.z, 8, 22, 6, 1.4); }
    g.anchor(null);
    // ---- props ----
    specials.props = [];
    const scatter = (P, closed, step, side, wHalf, kinds) => { const L = polyLen(P, closed); for (let d = rnd(30, step); d < L; d += step * rnd(.7, 1.3)) { const s = sampleAt(P, d, closed); const nx = -s.tz, nz = s.tx; const off = wHalf + rnd(14, 24); const x = s.x + nx * off * side, z = s.z + nz * off * side; if (lamps.some(l => Math.hypot(l.x - x, l.z - z) < 30)) continue; specials.props.push({ k: pick(kinds), x, z, ry: Math.atan2(s.tx, s.tz) + rnd(-.2, .2) }); } };
    scatter(RING, true, 120, 1, 42, ['bin', 'bin', 'bench', 'tree', 'hydrant', 'bollard', 'trashbag', 'bike', 'cone2', 'mattress', 'cart', 'dumpster']);
    scatter(RING, true, 150, -1, 42, ['bin', 'tree', 'bench', 'bollard', 'trashbag', 'bike']);
    scatter([[CX, Z1], [CX, Z0]], false, 110, -1, 35, ['tree', 'bench', 'bin']);
    for (const r of ROADS) if (r.side) { scatter(r.P, false, 140, 1, 22, ['tree', 'bin', 'bike', 'trashbag', 'bollard', 'busstop']); scatter(r.P, false, 170, -1, 22, ['tree', 'cart', 'mattress', 'dumpster', 'bin']); }
    for (const r of ROADS) if (r.gasse) scatter(r.P, false, 50, pick([-1, 1]), 6, ['trashbag', 'dumpster', 'mattress', 'bin', 'cart']);
    specials.props = specials.props.filter(p => !nearRoad(p.x, p.z, 4) && p.z > WATER_Z + 20 && p.x > -40 && p.x < W + 40 && p.z < H + 40 && free(p.x, p.z, 4, 4, 0) && groundY(p.x, p.z) === 0 && Math.abs(p.z - VIA_Z) > 20);
    for (const p of specials.props) { const m = M4.trs(new Float32Array(16), p.x, 0, p.z, p.ry); g.anchor(p.x, p.z); g.mat(m); const c0 = g.c.length; g.merge(PROPS.G[p.k] || PROPS.G.bin); const tk = p.k === 'tree' ? .62 : .85; for (let i = c0; i < g.c.length; i += 4) { g.c[i] *= tk; g.c[i + 1] *= tk; g.c[i + 2] *= tk; } g.mat(null); }
    for (const t of specials.trees) { const m = M4.trs(new Float32Array(16), t[0], 0, t[1], rnd(TAU), 0, 0, t[2]); g.anchor(t[0], t[1]); g.mat(m); const c0 = g.c.length; g.merge(PROPS.G.tree); for (let i = c0; i < g.c.length; i += 4) { const lf = g.c[i] > .5; g.c[i] *= lf ? .5 : .6; g.c[i + 1] *= lf ? .62 : .62; g.c[i + 2] *= lf ? .46 : .6; } g.mat(null); }
    for (const c of specials.containers) { const m = M4.trs(new Float32Array(16), c[0], c[2], c[1], c[4], 0, 0, 1, 1, 1); g.anchor(c[0], c[1]); g.mat(m); g.merge(PROPS.G.containerT(c[3])); g.mat(null); }
    g.anchor(null);
    { const B = BOLZ; for (const [x, z, r, len] of [[B.x, B.z - B.d / 2 - 6, 0, B.w], [B.x, B.z + B.d / 2 + 6, 0, B.w], [B.x - B.w / 2 - 6, B.z, Math.PI / 2, B.d], [B.x + B.w / 2 + 6, B.z, Math.PI / 2, B.d]]) for (let k = -len / 2 + 35; k < len / 2; k += 70) { const ox = r ? 0 : k, oz = r ? k : 0; g.anchor(x + ox, z + oz); g.mat(M4.trs(new Float32Array(16), x + ox, 0, z + oz, r, 0, 0, .7, 1, 1)); g.merge(PROPS.G.fence); g.mat(null); }
      for (const [x, r] of [[B.x - B.w / 2 + 10, 0], [B.x + B.w / 2 - 10, Math.PI]]) { g.anchor(x, B.z); g.mat(M4.trs(new Float32Array(16), x, 0, B.z, r)); g.merge(PROPS.G.goal); g.mat(null); } }
    g.anchor(null);
    for (let x = 0; x < W + 200; x += 200) { g.anchor(x, 118); g.mat(M4.trs(new Float32Array(16), x, 0, 118, 0)); g.merge(PROPS.G.rail); g.mat(null); }
    g.anchor(null);
    // ---- tram: rails + tunnel portals (HitVG) ----
    // (rails are part of the tram street itself)
    for (const px of [TP0, TP1]) { const dir = px < CX ? -1 : 1; const cx = px + dir * 45; g.anchor(cx, TRAM_Z);
      g.color(.015, .015, .02); g.box(cx, -.15, TRAM_Z, 90, .4, 46, { faces: 't' });
      g.gray(.5); g.box(cx, 0, TRAM_Z - 26, 90, 9, 5); g.box(cx, 0, TRAM_Z + 26, 90, 9, 5); g.gray(.42); g.box(px + dir * 88, 0, TRAM_Z, 10, 22, 62); g.gray(.3); g.box(px + dir * 88, 22, TRAM_Z, 14, 3, 66);
      gl.anchor(cx, TRAM_Z); gl.color(1, .82, .25, 1); gl.box(px + dir * 82, 24.5, TRAM_Z, 1.5, 4, 30, { faces: dir < 0 ? 'e' : 'w' }); gl.box(px + dir * 88, 25.2, TRAM_Z, 6, .6, 34, { faces: 't' }); }
    g.anchor(null); gl.anchor(null);
    // ---- grass (wind shader) ----
    { const gg2 = new GB(); const inPark = (x, z) => x > PARK.x0 + 4 && x < PARK.x1 - 4 && z > PARK.z0 + 4 && z < PARK.z1 - 4 && Math.hypot(x - 780, z - 830) > 72 && Math.abs(x - (780 + Math.sin(z * .02) * 60)) > 9;
      const blade = (x, z, h, a, c) => { const ca = Math.cos(a), sa = Math.sin(a), w = 1.3; const b = gg2.p.length / 3; gg2.vtx(x - ca * w, 0, z - sa * w, 0, 1, 0, -1, -1, c); gg2.vtx(x + ca * w, 0, z + sa * w, 0, 1, 0, -1, -1, c); gg2.vtx(x + rnd(-.6, .6), h, z + rnd(-.6, .6), 0, 1, 0, -1, -1, [c[0] * 1.25, c[1] * 1.25, c[2] * 1.2, 0]); gg2.i.push(b, b + 1, b + 2); };
      for (let cx = PARK.x0; cx < PARK.x1; cx += 40) for (let cz = PARK.z0; cz < PARK.z1; cz += 40) { gg2.anchor(cx + 20, cz + 20); for (let k = 0; k < 140; k++) { const x = cx + Math.random() * 40, z = cz + Math.random() * 40; if (!inPark(x, z)) continue; const v = .4 + Math.random() * .14; blade(x, z, rnd(3.5, 8), rnd(TAU), [v * .8, v * 1.02, v * .7, 0]); } }
      for (const r of [[BOLZ.x - BOLZ.w / 2 - 30, BOLZ.z, 22, BOLZ.d + 40], [BOLZ.x + BOLZ.w / 2 + 30, BOLZ.z, 22, BOLZ.d + 40]]) { gg2.anchor(r[0], r[1]); for (let k = 0; k < 500; k++) { const x = r[0] + rnd(-r[2] / 2, r[2] / 2), z = r[1] + rnd(-r[3] / 2, r[3] / 2); const v = .38 + Math.random() * .12; blade(x, z, rnd(3, 6), rnd(TAU), [v * .8, v * 1.02, v * .7, 0]); } }
      gg2.anchor(null); M.grass = R3.mesh(gg2); }
    // ---- spaces: subtle road markings (highlighted dynamically) ----
    for (const n of board.nodes) { g.anchor(n.x, n.z); g.gray(.31); g.cyl(n.x, 0, n.z, 15, .5, 18); gl.anchor(n.x, n.z); gl.color(.85, .85, .8, .06); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gl.decal(n.x + Math.cos(a) * 12, .6, n.z + Math.sin(a) * 12, 3.4, 1.6, null, a + Math.PI / 2); } }
    g.anchor(null); gl.anchor(null);
    M.city = R3.mesh(g); M.lit = R3.mesh(gl); M.glow = R3.mesh(gg);
    M.icon = {}; for (const k of Object.keys(TYPE_COL)) { const ig = new GB(); ig.gray(1); ig.decal(0, 0, 0, 26, 26, ATLAS.uv('ic_' + k)); M.icon[k] = R3.mesh(ig); }
    // tower
    const tw = new GB(); const H0 = 170;
    const quads = [[0, 1, [CX, H + 300]], [0, -1, [CX, -300]], [-1, 0, [-300, CZ]], [1, 0, [W + 300, CZ]]];
    for (const [qx, qz, anc] of quads) { tw.anchor(anc[0], anc[1]); tw.gray(.9); const ox = qx * 15, oz = qz * 15; tw.cbox(CX + ox, 0, CZ + oz, qx ? 30 : 60, H0, qz ? 30 : 60, 3); for (let y = 30; y < H0 - 20; y += 22) { tw.gray(.25); tw.box(CX + ox + qx * 15.3, y, CZ + oz + qz * 15.3, qx ? .6 : 52, 3, qz ? .6 : 52); } }
    tw.anchor(null); tw.gray(.3); tw.cyl(CX, 0, CZ, 58, 26, 24); tw.gray(.85); tw.cyl(CX, 26, CZ, 44, 6, 24);
    M.tower = R3.mesh(tw);
    const tl = new GB(); for (const [qx, qz, anc] of quads) { tl.anchor(anc[0], anc[1]); tl.color(1, 1, 1, 1); tl.box(CX + qx * 15, H0, CZ + qz * 15, qx ? 30 : 60, 14, qz ? 30 : 60); } M.towerTop = R3.mesh(tl);
    const ng = new GB(); for (const n of neon) { if (n.roof) continue; ng.anchor(n.anchor[0], n.anchor[1]); const hc = hslRGB(n.hue, 90, 70); ng.color(hc[0], hc[1], hc[2]); ng.panel(n.x, n.y, n.z, n.w, n.w * .25, n.rot, ATLAS.uv(n.name), .9); } M.neon = R3.mesh(ng);
    // map labels
    labels = [];
    for (const r of ROADS) { if (!r.name) continue; const L = polyLen(r.P, r.closed); const n = r.closed ? 4 : r.gasse ? 1 : Math.max(1, Math.round(L / 700)); for (let k = 0; k < n; k++) { const s = sampleAt(r.P, (k + .5) / n * L + (r.closed ? 130 : 0), r.closed); if (s.x < 30 || s.x > W - 30 || s.z > H - 20 || s.z < WATER_Z + 20) continue; labels.push({ t: r.name, x: s.x, z: s.z, tx: s.tx, tz: s.tz, k: r.gasse ? 'g' : r.side ? 's' : 'm' }); } }
    for (const [t, x, z] of [['KIEZ', 1200, 1440], ['HAFEN', 800, 40], ['PLATTE', 120, 820], ['NEONMEILE', 2240, 900], ['DER HANG', 120, 160], ['DER HANG', 2300, 260], ['HITPLATZ', 1200, 545]]) labels.push({ t, x, z, tx: 1, tz: 0, k: 'd' });
    initLife();
  }
  const TYPE_COL = { street: [.8, .8, .8], dose: [.4, 1, .6], kohle: [1, .9, .4], cops: [.4, .6, 1], item: [1, .5, .9], tram: [1, .85, .2], plus: [.75, .88, 1], minus: [1, .35, .35], card: [1, 1, 1], event: [1, .7, .3], duel: [1, .35, .85], shop: [.5, 1, .65], whirl: [.35, .95, 1], storm: [1, .95, .35], boost: [.6, 1, .8], start: [1, 1, 1] };
  // dynamic space highlight: a = strength 0..1, s = scale
  function space(n, a, s = 1) {
    const tc = TYPE_COL[n.type] || [1, 1, 1]; const anc = [n.x, n.z];
    R3.glow(PROPS.M.ring, M4.trs(new Float32Array(16), n.x, 2, n.z, 0, 0, 0, 22 * s), { anchor: anc, tint: [tc[0], tc[1], tc[2], a] });
    R3.glow(PROPS.M.glowDisc, M4.trs(new Float32Array(16), n.x, 1.6, n.z, 0, 0, 0, 34 * s), { anchor: anc, tint: [tc[0], tc[1], tc[2], a * .45] });
    const k = .25 + a * .75; R3.draw(M.icon[n.type] || M.icon.plus, M4.trs(new Float32Array(16), n.x, 2.4, n.z, 0, 0, 0, s * .9), { anchor: anc, tint: [k, k, k, 1], emis: tc.map(v => v * a * .9), noCast: true });
  }
  /* ---------- street life ---------- */
  let ducks = [], stories = [], bubbles = [];
  let cars = [], peds = [], birds = [], critters = [], train = null, sbahn = null, ball = null, kids = [], trams = [], heli = null, plane = null, clouds = [];
  function initLife() {
    const ringL = polyLen(RING, true);
    cars = []; for (let i = 0; i < 9; i++) cars.push({ path: RING, closed: true, L: ringL, d: rnd(ringL), v: rnd(60, 95), dir: i % 2 ? 1 : -1, lane: 20, type: irnd(0, 2), taxi: Math.random() < .25, police: i === 3, tone: pick([.95, .85, .3, .6, .15]), stop: 0 });
    for (let i = 0; i < 2; i++) cars.push({ path: RING, closed: true, L: ringL, d: i * ringL / 2, v: 55, dir: i ? 1 : -1, lane: 20, bus: true, tone: .9, stop: 0, len: 70 });
    const eL = polyLen([[CX, CZ], [X1, CZ]]); cars.push({ path: [[CX + 200, CZ], [X1 + 300, CZ]], closed: false, L: eL + 300, d: 0, v: 80, dir: 1, lane: 16, type: 1, tone: .9, stop: 0 });
    for (const r of ROADS) if (r.side) { const L = polyLen(r.P); for (let k = 0; k < (r.tram ? 1 : 2); k++) cars.push({ path: r.P, closed: false, L, d: rnd(L), v: rnd(50, 80), dir: Math.random() < .5 ? 1 : -1, lane: 11, type: irnd(0, 2), taxi: Math.random() < .2, tone: pick([.95, .8, .4, .2]), stop: 0, side: true }); }
    cars.push({ path: RING, closed: true, L: ringL, d: rnd(ringL), v: 120, dir: 1, lane: 20, type: 1, tone: .97, stop: 0, amb: true });
    cars.push({ path: RING, closed: true, L: ringL, d: rnd(ringL), v: 100, dir: -1, lane: 20, fire: true, tone: 1, stop: 0, len: 70 });
    trams = [{ x: 300, dir: 1, z: 510, v: 70 }, { x: 1900, dir: -1, z: 490, v: 70 }];
    ducks = []; for (let i = 0; i < 5; i++) ducks.push({ cx: 780, cz: 830, r: rnd(18, 50), a: rnd(TAU), v: rnd(.12, .3) * (Math.random() < .5 ? 1 : -1), swan: i === 0, t: rnd(9) });
    for (let i = 0; i < 4; i++) ducks.push({ cx: rnd(300, 2100), cz: 45, r: rnd(40, 160), a: rnd(TAU), v: rnd(.05, .12), swan: i < 2, flat: true, t: rnd(9) });
    stories = []; S.storyT = 12;
    peds = [];
    for (let i = 0; i < 10; i++) { const a = AV.random(); a.hat = Math.random() < .5 ? 0 : a.hat; a.acc = pick([0, 0, 4, 1, 2, 3]); peds.push({ av: a, path: RING, closed: true, off: 56, d: rnd(ringL), dir: Math.random() < .5 ? 1 : -1, side: Math.random() < .5 ? 1 : -1, v: rnd(16, 26), mood: Math.random() < .2 ? 'phone' : 'walk', seed: rnd(10) }); }
    const sides = ROADS.filter(r => r.side); for (let i = 0; i < 8; i++) { const r = pick(sides); const a = AV.random(); a.acc = pick([0, 4, 2]); peds.push({ av: a, path: r.P, closed: false, off: 30, d: rnd(polyLen(r.P)), dir: Math.random() < .5 ? 1 : -1, side: Math.random() < .5 ? 1 : -1, v: rnd(14, 24), mood: Math.random() < .3 ? 'phone' : 'walk', seed: rnd(10) }); }
    critters = [];
    const groupAt = (x, z, n) => { for (let i = 0; i < n; i++) { const a = AV.random(); a.acc = pick([4, 0, 1]); const ang = i / n * TAU; critters.push({ k: 'npc', av: a, x: x + Math.cos(ang) * 16, z: z + Math.sin(ang) * 16, y: groundY(x, z), ry: ang + Math.PI, mood: pick(['idle', 'idle', 'dance', 'phone']), seed: rnd(10) }); } };
    groupAt(700, 1250, 3); groupAt(2130, 820, 2); groupAt(250, 1140, 3); groupAt(1610, 1040, 2); groupAt(560, 470, 2);
    for (let i = 0; i < 5; i++) critters.push({ k: 'rat', x: rnd(400, 2000), z: pick([Z1 + 60, Z0 - 60, 1030, 470]), vx: 0, t: rnd(5) });
    critters.push({ k: 'cat', x: 1500, z: 1250, t: 0 }, { k: 'cat', x: 300, z: 600, t: 2 }, { k: 'cat', x: 940, z: 1380, t: 4 }, { k: 'dog', x: 780, z: 750, t: 0 }, { k: 'milli', x: 1100, z: 1250, t: 0 }, { k: 'racc', x: 1780, z: 1250, t: 0 }, { k: 'racc', x: 960, z: 1030, t: 3 });
    birds = []; for (let i = 0; i < 9; i++) birds.push({ x: CX + rnd(-120, 120), z: CZ + rnd(120, 200), y: 0, vx: 0, vz: 0, vy: 0, fly: 0, t: rnd(5) });
    kids = []; for (let i = 0; i < 4; i++) { const a = AV.random(); a.top = 2; kids.push({ av: a, x: BOLZ.x + rnd(-50, 50), z: BOLZ.z + rnd(-40, 40), team: i % 2 }); }
    ball = { x: BOLZ.x, z: BOLZ.z, y: 0, vx: 0, vz: 0, vy: 0 };
    train = { x: -400, v: 0, wait: rnd(8, 20) }; sbahn = { x: -600, v: 0, wait: rnd(3, 10), dir: 1 };
    heli = { wait: rnd(15, 40), on: false }; plane = { wait: rnd(10, 30), on: false };
    clouds = []; for (let i = 0; i < 7; i++) { const parts = []; for (let k = 0; k < 5; k++) parts.push([rnd(-70, 70), rnd(-30, 30), rnd(30, 60)]); clouds.push({ x: rnd(-300, W + 300), z: rnd(-100, H + 100), y: rnd(380, 460), parts }); }
  }
  function pedPos(p) { const s = sampleAt(p.path, p.d, p.closed); const nx = -s.tz, nz = s.tx; const off = p.off * p.side; return { x: s.x + nx * off, z: s.z + nz * off, ry: Math.atan2(s.tx * p.dir, s.tz * p.dir) }; }
  function carPos(c) { const s = sampleAt(c.path, c.d, c.closed); const nx = -s.tz, nz = s.tx; const off = c.lane * (c.dir > 0 ? 1 : -1); return { x: s.x + nx * off, z: s.z + nz * off, ry: Math.atan2(s.tx * c.dir, s.tz * c.dir) }; }
  /* ---------- little street stories (play near the camera) ---------- */
  const GRANNY = { name: 'Oma', sp: 2, fur: 0, top: 3, shade: 1, hat: 3, acc: 0 }, MILK = { name: 'Milch', sp: 4, fur: 0, top: 4, shade: 0, hat: 1, acc: 0 }, CROOK = { name: 'Ede', sp: 3, fur: 3, top: 0, shade: 4, hat: 3, acc: 3 }, COP = { name: 'Wachtmeister', sp: 4, fur: 1, top: 1, shade: 3, hat: 1, acc: 4 };
  function startStory() {
    const vw = (S.vw || 1200) * .32, vh = (S.vh || 800) * .32; const cand = lamps.filter(l => Math.abs(l.x - S.camX) < vw && Math.abs(l.z - S.camZ) < vh); if (!cand.length) return false;
    const l = pick(cand); const dx = -l.nz, dz = l.nx; const k = pick(['granny', 'chase', 'crook']); const st = { k, t: 0, x: l.x - l.nx * 8, z: l.z - l.nz * 8, dx, dz, nx: l.nx, nz: l.nz, items: [] };
    if (k === 'crook') st.car = { x: l.x + l.nx * 30, z: l.z + l.nz * 30, ry: Math.atan2(dx, dz) };
    stories.push(st); return true;
  }
  function say(x, z, text, dur = 2.6) { bubbles.push({ x, z, y: 40, text, t: 0, dur }); }
  function storyUpdate(dt) {
    S.storyT -= dt; if (S.storyT < 0 && stories.length < 1 && S.camX != null) S.storyT = startStory() ? rnd(35, 60) : 5;
    for (const b of bubbles) b.t += dt; bubbles = bubbles.filter(b => b.t < b.dur);
    for (const st of stories) {
      st.t += dt; const T = st.t;
      for (const it of st.items) { it.x += it.vx * dt; it.z += it.vz * dt; it.y = Math.max(0, (it.y || 0) + (it.vy || 0) * dt); it.vy = (it.vy || 0) - 300 * dt; const f = Math.pow(.25, dt); it.vx *= f; it.vz *= f; it.r = (it.r || 0) + Math.hypot(it.vx, it.vz) * dt * .2; }
      if (st.k === 'granny' && !st.drop && T > 2.6) { st.drop = true; const gx = st.x + st.dx * 14 * 2.6, gz = st.z + st.dz * 14 * 2.6; for (let i = 0; i < 7; i++) st.items.push({ x: gx, z: gz, y: 10, vy: rnd(40, 90), vx: st.dx * rnd(20, 90) + rnd(-30, 30), vz: st.dz * rnd(20, 90) + rnd(-30, 30), k: 'orange' }); say(gx, gz, pick(['Meine Orangen!', 'Ach du Scheiße.', 'Nicht schon wieder.'])); Audio.sfx.bump(); S.onStory && S.onStory('Kiez-Ticker: Orangen auf der Fahrbahn. Polizei rät, nicht auszurutschen.'); }
      if (st.k === 'chase' && !st.hit) { const dogP = -120 + T * 110; if (dogP > 40) { st.hit = true; const mx = st.x + st.dx * 40, mz = st.z + st.dz * 40; for (let i = 0; i < 4; i++) st.items.push({ x: mx, z: mz, y: 14, vy: rnd(60, 120), vx: rnd(-60, 60), vz: rnd(-60, 60), k: 'bottle' }); say(mx, mz, pick(['Ey!', 'Meine Milch!', 'Nicht schon wieder, Bello!'])); Audio.sfx.glass(); S.onStory && S.onStory('Kiez-Ticker: Katze jagt Hund jagt Milchmann. Milchmann verliert.'); } }
      if (st.k === 'crook' && !st.greet && T > 2.6) { st.greet = true; say(st.x + st.nx * 14, st.z + st.nz * 14, pick(['N’Abend!', 'Schönen Feierabend!', 'Schicker Rucksack!'])); S.onStory && S.onStory('Polizeibericht: Beamter grüßt freundlichen Herrn mit Sack voller Fernseher. Ermittlungen laufen.'); Audio.sfx.honk(); }
    }
    stories = stories.filter(st => st.t < 15);
  }
  function storyDraw(t) {
    for (const st of stories) { const T = st.t, an = [st.x, st.z], ry = Math.atan2(st.dx, st.dz);
      for (const it of st.items) R3.draw(it.k === 'orange' ? PROPS.M.sphere : PROPS.M.cyl, it.k === 'orange' ? M4.trs(new Float32Array(16), it.x, it.y + 2.5, it.z, it.r, 0, 0, 2.6) : M4.trs(new Float32Array(16), it.x, it.y + 1.5, it.z, it.r, Math.PI / 2, 0, 1.4, 5, 1.4), { anchor: an, tint: it.k === 'orange' ? [1, .55, .1, 1] : [.95, .95, .95, 1], emis: it.k === 'orange' ? [.25, .1, 0] : null, noCast: true });
      if (st.k === 'granny') { const walk = T < 2.6 ? T : T < 8 ? 2.6 : 2.6 + (T - 8); const x = st.x + st.dx * 14 * walk, z = st.z + st.dz * 14 * walk; AV.draw(GRANNY, x, 0, z, .55, { t, ry, mood: T < 2.6 || T > 8 ? 'walk' : T < 4.2 ? 'sad' : 'sit', ph: walk * 9, seed: 2, anchor: an, lod: 1 }); }
      if (st.k === 'chase') { const dogP = -120 + T * 110; const dx = st.x + st.dx * dogP, dz = st.z + st.dz * dogP; R3.draw(LIFE.M.dog, M4.trs(new Float32Array(16), dx, Math.abs(Math.sin(T * 14)) * 3, dz, ry), { anchor: an, tint: [.9, .9, .9, 1] }); const cx = dx - st.dx * 34, cz = dz - st.dz * 34; R3.draw(LIFE.M.cat, M4.trs(new Float32Array(16), cx, Math.abs(Math.sin(T * 14 + 1)) * 3, cz, ry), { anchor: an, tint: [.2, .2, .22, 1] }); R3.draw(LIFE.M.catEyes, M4.trs(new Float32Array(16), cx, 0, cz, ry), { anchor: an, emis: [.6, .9, .3] });
        AV.draw(MILK, st.x + st.dx * 40, 0, st.z + st.dz * 40, .55, { t, ry: ry + Math.PI, mood: st.hit ? (T < 6 ? 'sit' : 'sad') : 'idle', seed: 4, anchor: an, lod: 1 }); }
      if (st.k === 'crook') { const c = st.car; PROPS.car(1, c.x, c.z, c.ry, { police: true, tint: .92, anchor: [c.x, c.z], lights: false }); const bp = -220 + T * 85; AV.draw(CROOK, st.x + st.dx * bp, 0, st.z + st.dz * bp, .55, { t, ry, mood: 'run', ph: T * 13, seed: 5, anchor: an, lod: 1 });
        const near = Math.abs(bp) < 70; AV.draw(COP, st.x + st.nx * 12, 0, st.z + st.nz * 12, .58, { t, ry: near ? ry + Math.PI / 2 * (bp < 0 ? -1 : 1) + Math.PI : ry + Math.PI / 2, mood: near ? 'cheer' : 'phone', seed: 6, anchor: an, lod: 1 }); }
    }
    for (const d of ducks) { d.t += 1 / 60; const a = d.a + S.t * d.v; const x = d.cx + Math.cos(a) * d.r, z = d.cz + Math.sin(a) * d.r * (d.flat ? .35 : 1); const ry = Math.atan2(-Math.sin(a) * d.v, Math.cos(a) * d.v * (d.flat ? .35 : 1)) + Math.PI / 2 * 0; const dir = Math.atan2(-Math.sin(a) * Math.sign(d.v), Math.cos(a) * Math.sign(d.v)); const m = M4.trs(new Float32Array(16), x, -1 + Math.sin(S.t * 2 + d.t) * .3, z, dir, 0, 0, d.swan ? 2.6 : 1.8); R3.draw(LIFE.M.duck, m, { anchor: [x, z], tint: d.swan ? [.97, .97, .97, 1] : [.45, .42, .38, 1] }); R3.draw(LIFE.M.beak, m, { anchor: [x, z], tint: [1, .55, .15, 1], noCast: true }); R3.glow(LIFE.M.cone, M4.trs(new Float32Array(16), x, -.5, z, dir + Math.PI, 0, 0, .12 * (d.swan ? 1.6 : 1)), { anchor: [x, z], tint: [.7, .75, .8, .25] }); }
  }
  function update(dt, players) {
    storyUpdate(dt); S.sirT = (S.sirT || 0) - dt;
    S.t += dt; S.flash = Math.max(0, S.flash - dt * 1.8); S.todT = lerp(S.todT, S.tod, Math.min(1, dt * .6));
    const wantRain = S.weather === 'regen' || S.weather === 'gewitter' ? 1 : 0; S.rain = lerp(S.rain, wantRain, Math.min(1, dt * .5)); S.fog = lerp(S.fog, S.weather === 'nebel' ? 1 : S.weather === 'smog' ? .7 : 0, Math.min(1, dt * .5));
    if (S.weather === 'gewitter' && Math.random() < dt * .12) { S.flash = 1; Audio.sfx.thunder(); }
    const ps = (players || []).map(p => p.pos); const CP = cars.map(carPos);
    cars.forEach((c, ci) => {
      const P = CP[ci]; const look = c.bus ? 62 : 46; const ahx = P.x + Math.sin(P.ry) * look, ahz = P.z + Math.cos(P.ry) * look;
      let block = ps.some(q => q && Math.hypot(q.x - ahx, q.z - ahz) < 34); for (let k = 0; k < CP.length; k++) if (k !== ci && Math.hypot(CP[k].x - ahx, CP[k].z - ahz) < 30) block = true;
      for (const t of traffic) if (Math.hypot(t.x - ahx, t.z - ahz) < 55 && lightState(t) === 2 && !c.police) block = true;
      const target = block ? 0 : c.v; c.cur = lerp(c.cur || 0, target, Math.min(1, dt * (block ? 6 : 1.2)));
      if (block && (c.honk = (c.honk || 0) - dt) < 0 && ps.some(q => q && Math.hypot(q.x - ahx, q.z - ahz) < 34)) { c.honk = rnd(4, 9); if (Math.random() < .5) Audio.sfx.honk(); }
      c.d += c.cur * dt * c.dir; if (!c.closed) { if (c.d > c.L) { if (c.side) { c.d = c.L; c.dir = -1; } else c.d = 0; } if (c.d < 0) { c.d = 0; c.dir = 1; } }
    });
    for (const p of peds) { p.d += p.v * dt * p.dir; if (!p.closed) { const L = polyLen(p.path); if (p.d > L - 40 || p.d < 40) p.dir *= -1; p.d = clamp(p.d, 40, L - 40); } }
    for (const tr of trams) { const blockP = ps.some(q => q && Math.abs(q.z - tr.z) < 40 && (q.x - tr.x) * tr.dir > 0 && Math.abs(q.x - tr.x) < 90); tr.cur = lerp(tr.cur || 0, blockP ? 0 : tr.v, Math.min(1, dt * 1.5)); tr.x += tr.cur * tr.dir * dt; if (tr.x > W + 300) tr.x = -300; if (tr.x < -300) tr.x = W + 300; if (blockP && (tr.bell = (tr.bell || 0) - dt) < 0) { tr.bell = 4; Audio.sfx.tram(); } }
    for (const b of birds) {
      b.t += dt; const scare = ps.some(q => q && Math.hypot(q.x - b.x, q.z - b.z) < 70) || S.flash > .5;
      if (scare && !b.fly) { b.fly = 1; b.vx = rnd(-60, 60); b.vz = rnd(-60, 60); b.vy = rnd(80, 120); if (Math.random() < .3) Audio.sfx.flap(); }
      if (b.fly) { b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.vy -= 10 * dt; if (b.y > 140) { b.vy = -40; } if (b.y <= 0 && b.vy < 0) { b.y = 0; b.fly = 0; if (Math.hypot(b.x - CX, b.z - CZ) > 300) { b.x = CX + rnd(-120, 120); b.z = CZ + rnd(120, 200); } } }
      else { if (Math.random() < dt * .8) { b.x += rnd(-6, 6); b.z += rnd(-6, 6); } }
    }
    for (const c of critters) { c.t += dt; if (c.k === 'rat') { if (!c.vx || Math.random() < dt * .3) c.vx = pick([-1, 1]) * rnd(60, 140) * (Math.random() < .4 ? 0 : 1); c.x += c.vx * dt; if (c.x < 300 || c.x > 2100) c.vx = -c.vx; } }
    const B = BOLZ; ball.vy -= 400 * dt; ball.x += ball.vx * dt; ball.z += ball.vz * dt; ball.y = Math.max(0, ball.y + ball.vy * dt); if (ball.y === 0) { ball.vy = Math.abs(ball.vy) > 60 ? -ball.vy * .5 : 0; ball.vx *= .985; ball.vz *= .985; }
    if (ball.x < B.x - B.w / 2 || ball.x > B.x + B.w / 2) ball.vx = -ball.vx; if (ball.z < B.z - B.d / 2 || ball.z > B.z + B.d / 2) ball.vz = -ball.vz; ball.x = clamp(ball.x, B.x - B.w / 2, B.x + B.w / 2); ball.z = clamp(ball.z, B.z - B.d / 2, B.z + B.d / 2);
    for (const k of kids) { const dx = ball.x - k.x, dz = ball.z - k.z, d = Math.hypot(dx, dz); if (d > 10) { k.x += dx / d * 50 * dt; k.z += dz / d * 50 * dt; k.ry = Math.atan2(dx, dz); k.moving = true; } else { const gx = k.team ? B.x - B.w / 2 : B.x + B.w / 2; const a = Math.atan2(B.z - k.z, gx - k.x) + rnd(-.6, .6); ball.vx = Math.cos(a) * rnd(90, 170); ball.vz = Math.sin(a) * rnd(90, 170); ball.vy = rnd(0, 80); k.moving = false; } }
    if (train.wait > 0) { train.wait -= dt; if (train.wait <= 0) { train.x = -500; train.v = 140; Audio.sfx.train(); } } else { train.x += train.v * dt; if (train.x > W + 500) { train.wait = rnd(25, 45); } }
    if (sbahn.wait > 0) { sbahn.wait -= dt; if (sbahn.wait <= 0) { sbahn.dir = -sbahn.dir; sbahn.x = sbahn.dir > 0 ? -500 : W + 500; Audio.sfx.train(); } } else { sbahn.x += 170 * sbahn.dir * dt; if (sbahn.x > W + 600 || sbahn.x < -600) sbahn.wait = rnd(12, 25); }
    if (!heli.on) { heli.wait -= dt; if (heli.wait <= 0) { heli.on = true; const a = rnd(TAU); heli.x = CX + Math.cos(a) * 1700; heli.z = CZ + Math.sin(a) * 1100; const b = a + Math.PI + rnd(-.5, .5); heli.tx = CX + Math.cos(b) * 1700; heli.tz = CZ + Math.sin(b) * 1100; heli.t = 0; Audio.sfx.heli(); } }
    else { heli.t += dt; const dx = heli.tx - heli.x, dz = heli.tz - heli.z, d = Math.hypot(dx, dz); const sp = 160; heli.x += dx / d * sp * dt; heli.z += dz / d * sp * dt; heli.ry = Math.atan2(dx, dz); if (d < 40) { heli.on = false; heli.wait = rnd(50, 110); } }
    if (!plane.on) { plane.wait -= dt; if (plane.wait <= 0) { plane.on = true; plane.x = -900; plane.z = rnd(-200, 1200); plane.dz = rnd(-.3, .3); } } else { plane.x += 260 * dt; plane.z += plane.dz * 260 * dt; if (plane.x > W + 900) { plane.on = false; plane.wait = rnd(30, 70); } }
    for (const c of clouds) { c.x += dt * 9; if (c.x > W + 500) c.x = -500; }
    for (const c of cranes) c.a += dt * .15;
  }
  function lightState(t) { const u = ((S.t * .08 + t.ph) % 1); return u < .45 ? 0 : u < .55 ? 1 : 2; }
  /* ---------- atmosphere: 0 day, 1 dusk, 2 night, 3 deep night, 4 dawn ---------- */
  const TOD = [
    { sky: [.74, .74, .76], gnd: [.5, .49, .48], sun: [.5, .48, .44], dir: [-.45, -.8, -.4], lamp: 0, bg: [.93, .91, .87], paper: [.95, .93, .89], exp: 1, day: 1 },
    { sky: [.68, .63, .68], gnd: [.46, .41, .43], sun: [.46, .36, .32], dir: [.55, -.72, .25], lamp: .3, bg: [.9, .85, .84], paper: [.93, .87, .85], exp: 1, day: .5 },
    { sky: [.46, .48, .6], gnd: [.3, .31, .38], sun: [.22, .24, .34], dir: [-.45, -.8, -.35], lamp: .5, bg: [.74, .77, .86], paper: [.78, .8, .89], exp: 1, day: 0 },
    { sky: [.4, .42, .54], gnd: [.26, .26, .34], sun: [.14, .15, .22], dir: [-.3, -.9, -.3], lamp: .55, bg: [.68, .71, .82], paper: [.72, .75, .85], exp: 1, day: 0 },
    { sky: [.7, .68, .72], gnd: [.46, .44, .46], sun: [.46, .4, .37], dir: [-.55, -.72, .3], lamp: .15, bg: [.93, .89, .86], paper: [.95, .9, .87], exp: 1, day: .6 }];
  function atmo() {
    const u = ((S.todT % 5) + 5) % 5, i0 = Math.floor(u) % 5, i1 = (i0 + 1) % 5, f = u - Math.floor(u); const A = TOD[i0], B = TOD[i1]; const L = (a, b) => a.map((v, k) => lerp(v, b[k], f));
    const bo = S.blackout; const k = 1 - bo * .7 * (1 - A.day);
    return { sky: L(A.sky, B.sky).map(v => v * k), gnd: L(A.gnd, B.gnd).map(v => v * k), sun: L(A.sun, B.sun).map(v => v * k + S.flash * 1.4), dir: L(A.dir, B.dir), lamp: lerp(A.lamp, B.lamp, f) * (1 - bo), bg: L(A.bg, B.bg), paper: L(A.paper, B.paper).map(v => v * (1 - bo * .25)), exp: lerp(A.exp, B.exp, f), day: lerp(A.day, B.day, f) };
  }
  /* ---------- draw ---------- */
  function draw(cam, extraLights, opt = {}) {
    const A = atmo(); const t = S.t; const lights = []; R3.setLift(opt.lift ?? .86);
    R3.draw(M.city, null, { attrAnc: true });
    R3.draw(M.lit, null, { lift: .9, attrAnc: true, texGlow: 1.2 * (A.lamp * .7 + .3) * (1 - A.day * .8), tint: [1, 1, 1, 1], noCast: true });
    R3.draw(M.tower, null, { attrAnc: true });
    const tw = S.towerOn; R3.draw(M.towerTop, null, { attrAnc: true, tint: [.3 + tw * .7, .3 + tw * .7, .3 + tw * .7, 1], emis: S.towerCol.map(v => v * (.15 + tw * 1.4)) });
    { const la = A.lamp * Math.max(0, 1 - A.day * 1.7) * (1 - S.fog * .3); if (la > .03) R3.glow(M.glow, null, { attrAnc: true, tint: [1, 1, 1, la] }); }
    const nf = (Math.sin(t * 23) > .96 ? .2 : 1) * (1 - S.blackout) * (1 - A.day * .6); R3.draw(M.neon, null, { lift: .93, attrAnc: true, texGlow: 2.4 * nf, tint: [1, 1, 1, 1], noCast: true });
    for (const tl of traffic) { const st = lightState(tl); const cols = [[.3, 1, .5], [1, .8, .2], [1, .2, .15]]; for (let k = 0; k < 3; k++) { const on = 2 - k === st || (k === 1 && st === 1); const c = cols[2 - k]; R3.draw(PROPS.M.tlamp, M4.trs(new Float32Array(16), tl.x, 52 + k * 6.4, tl.z, 0), { anchor: [tl.x, tl.z], tint: on ? [c[0], c[1], c[2], 1] : [.15, .15, .15, 1], emis: on ? c.map(v => v * .8) : [0, 0, 0], noCast: true }); } }
    if (cam && cam.mode === 'field') { S.camX = cam.x; S.camZ = cam.z; S.vw = R3.cw / cam.zoom; S.vh = R3.ch / cam.zoom; }
    if (M.grass) R3.draw(M.grass, null, { attrAnc: true, wind: 1 + S.rain * .8, noCast: true });
    storyDraw(t);
    const hl = A.lamp > .2; const carL = [];
    for (const c of cars) { const P = carPos(c); if (P.x < -150 || P.x > W + 150 || P.z > H + 150) continue; if (c.fire) { const m = M4.trs(new Float32Array(16), P.x, 0, P.z, P.ry); R3.draw(LIFE.M.bus, m, { anchor: [P.x, P.z], tint: [.72, .1, .08, 1] }); R3.draw(LIFE.M.ladder, m, { anchor: [P.x, P.z], tint: [.8, .8, .8, 1] }); R3.draw(PROPS.M.siren, M4.mul(m, M4.trs(new Float32Array(16), 0, 10, 28, 0)), { anchor: [P.x, P.z], emis: Math.sin(t * 11) > 0 ? [.1, .3, 1] : [1, .1, .15] }); }
      else if (c.bus) { const m = M4.trs(new Float32Array(16), P.x, 0, P.z, P.ry); R3.draw(LIFE.M.bus, m, { anchor: [P.x, P.z], tint: [.92, .92, .9, 1] }); R3.draw(LIFE.M.busWin, m, { anchor: [P.x, P.z], emis: hl ? [.9, .8, .55] : [0, 0, 0], tint: hl ? [1, .95, .8, 1] : [.2, .2, .22, 1], noCast: true }); }
      else PROPS.car(c.type, P.x, P.z, P.ry, { taxi: c.taxi, police: c.police || c.amb, tint: c.tone, anchor: [P.x, P.z], lights: hl, s: c.amb ? 1.15 : 1 }); if (hl) { const sx = Math.sin(P.ry), sz = Math.cos(P.ry); R3.glow(LIFE.M.cone, M4.trs(new Float32Array(16), P.x + sx * 20, .6, P.z + sz * 20, P.ry, 0, 0, 1), { anchor: [P.x, P.z], tint: [.85, .92, 1, .55 * A.lamp] }); carL.push({ x: P.x + sx * 24, y: 12, z: P.z + sz * 24, r: 230, c: [.85, .92, 1], i: 1.7 * A.lamp, dir: [sx, -.32, sz], cut: .86 }); }
      const sir = (c.police && Math.sin(t * .09 + c.v) > .35) || c.amb || c.fire;
      if (sir && S.camX != null && Math.abs(P.x - S.camX) < S.vw * .6 && Math.abs(P.z - S.camZ) < S.vh * .6 && (S.sirT = (S.sirT || 0)) <= 0) { S.sirT = 18; Audio.sfx.siren(); }
      if (sir) { const bl = Math.sin(t * 11) > 0; carL.push({ x: P.x, y: 40, z: P.z, r: 260, c: bl ? [.15, .35, 1] : [1, .1, .15], i: 2.2 }); } }
    for (const tr of trams) { for (let k = 0; k < 2; k++) { const x = tr.x - tr.dir * k * 64; if (x < TP0 + 20 || x > TP1 - 20) continue; const dip = -Math.max(0, 1 - Math.min(x - TP0 - 20, TP1 - 20 - x) / 70) * 34; const m = M4.trs(new Float32Array(16), x, dip, tr.z, tr.dir > 0 ? Math.PI / 2 : -Math.PI / 2); R3.draw(LIFE.M.tram, m, { anchor: [x, tr.z], tint: [.95, .95, .93, 1] }); R3.draw(LIFE.M.tramBrand, m, { anchor: [x, tr.z], tint: [1, .8, .2, 1], emis: [.12, .08, 0], noCast: true }); R3.draw(LIFE.M.tramWin, m, { anchor: [x, tr.z], emis: hl ? [.9, .85, .6] : [0, 0, 0], tint: hl ? [1, .95, .8, 1] : [.2, .2, .22, 1], noCast: true }); } if (hl) { carL.push({ x: tr.x + tr.dir * 44, y: 14, z: tr.z, r: 260, c: [.9, .94, 1], i: 1.6 * A.lamp, dir: [tr.dir, -.3, 0], cut: .85 }); R3.glow(LIFE.M.cone, M4.trs(new Float32Array(16), tr.x + tr.dir * 36, .6, tr.z, tr.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0, 1.1), { anchor: [tr.x, tr.z], tint: [.9, .95, 1, .5 * A.lamp] }); for (let k = 0; k < 2; k++) { const x = tr.x - tr.dir * k * 64; R3.glow(LIFE.M.spill, M4.trs(new Float32Array(16), x, .7, tr.z, 0), { anchor: [x, tr.z], tint: [1, .82, .55, .5 * A.lamp] }); } carL.push({ x: tr.x - tr.dir * 32, y: 22, z: tr.z, r: 110, c: [1, .8, .5], i: .9 * A.lamp }); } }
    for (const p of peds) { const P = pedPos(p); if (P.x < -50 || P.x > W + 50 || P.z > H + 50) continue; AV.draw(p.av, P.x, 0, P.z, .55, { t, ry: P.ry, mood: p.mood === 'phone' ? 'phone' : 'walk', ph: p.d * .35, seed: p.seed, anchor: [P.x, P.z], lod: 1 }); }
    for (const c of critters) {
      if (c.k === 'npc') AV.draw(c.av, c.x, c.y || 0, c.z, .55, { t, ry: c.ry, mood: c.mood, seed: c.seed, anchor: [c.x, c.z], lod: 1 });
      else if (c.k === 'rat') { const m = M4.trs(new Float32Array(16), c.x, 0, c.z, c.vx > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0, .9); R3.draw(LIFE.M.rat, m, { anchor: [c.x, c.z], tint: [.35, .35, .35, 1] }); }
      else if (c.k === 'cat') { const m = M4.trs(new Float32Array(16), c.x, 0, c.z, Math.sin(c.t * .3) * 1.5, 0, 0, 1); R3.draw(LIFE.M.cat, m, { anchor: [c.x, c.z], tint: [.2, .2, .22, 1] }); R3.draw(LIFE.M.catEyes, m, { anchor: [c.x, c.z], emis: [.6, .9, .3] }); }
      else if (c.k === 'dog') { const a = c.t * .35; const x = c.x + Math.cos(a) * 70, z = c.z + Math.sin(a) * 170; const m = M4.trs(new Float32Array(16), x, Math.abs(Math.sin(c.t * 10)) * 2, z, a + Math.PI, 0, 0, 1); R3.draw(LIFE.M.dog, m, { anchor: [x, z], tint: [.9, .9, .9, 1] }); const ox = x - Math.cos(a + .3) * 28, oz = z - Math.sin(a + .3) * 28; AV.draw(c.av || (c.av = AV.random()), ox, 0, oz, .55, { t, ry: a + Math.PI, mood: 'walk', ph: c.t * 7, anchor: [ox, oz], lod: 1 }); }
      else if (c.k === 'milli') { const m = M4.trs(new Float32Array(16), c.x + Math.sin(c.t * .2) * 60, 0, c.z, Math.cos(c.t * .2) > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0, 1); R3.draw(LIFE.M.milli, m, { anchor: [c.x, c.z], tint: [.25, .25, .25, 1] }); }
      else if (c.k === 'racc') { const pop = Math.max(0, Math.sin(c.t * .7)) * 12; R3.draw(PROPS.M.dumpster, M4.trs(new Float32Array(16), c.x, 0, c.z, 0), { anchor: [c.x, c.z], tint: [.45, .45, .45, 1] }); R3.draw(AV.M.head.raccoon || AV.M.head[4], M4.trs(new Float32Array(16), c.x + 8, 18 + pop, c.z, Math.sin(c.t) * .5, 0, 0, .7), { anchor: [c.x, c.z], tint: [.6, .6, .6, 1] }); }
    }
    for (const b of birds) { const m = M4.trs(new Float32Array(16), b.x, b.y + (b.fly ? 0 : Math.abs(Math.sin(b.t * 6)) * .6), b.z, Math.atan2(b.vx || 1, b.vz || 1), b.fly ? 0 : Math.sin(b.t * 5) * .4, 0, .8); R3.draw(b.fly ? LIFE.M.birdFly : LIFE.M.bird, m, { anchor: [b.x, b.z], tint: [.55, .55, .58, 1], noCast: true }); }
    for (const k of kids) AV.draw(k.av, k.x, 0, k.z, .5, { t, ry: k.ry || 0, mood: k.moving ? 'run' : 'idle', ph: t * 12 + k.team, anchor: [k.x, k.z], lod: 1, col: k.team ? 1 : 0 });
    R3.draw(PROPS.M.ball, M4.trs(new Float32Array(16), ball.x, ball.y + 2.5, ball.z, t * 3), { anchor: [ball.x, ball.z] });
    if (train.wait <= 0) { R3.draw(PROPS.M.loco, M4.trs(new Float32Array(16), train.x, 0, 118, 0), { anchor: [train.x, 118], tint: [.85, .85, .85, 1] }); R3.draw(PROPS.M.locoLight, M4.trs(new Float32Array(16), train.x, 0, 118, 0), { anchor: [train.x, 118], emis: [1, .95, .8] }); for (let k = 1; k < 6; k++) R3.draw(PROPS.M.wagon, M4.trs(new Float32Array(16), train.x - k * 94, 0, 118, 0), { anchor: [train.x - k * 94, 118], tint: [.6 + (k % 2) * .2, .6 + (k % 2) * .2, .6 + (k % 2) * .2, 1] }); }
    if (sbahn.wait <= 0) { for (let k = 0; k < 4; k++) { const x = sbahn.x - sbahn.dir * k * 66; const m = M4.trs(new Float32Array(16), x, VIA_Y, VIA_Z, sbahn.dir > 0 ? Math.PI / 2 : -Math.PI / 2); R3.draw(LIFE.M.tram, m, { anchor: [x, VIA_Z], tint: [.85, .85, .87, 1] }); R3.draw(LIFE.M.tramWin, m, { anchor: [x, VIA_Z], emis: hl ? [.9, .85, .6] : [0, 0, 0], tint: hl ? [1, .95, .8, 1] : [.25, .25, .28, 1], noCast: true }); } }
    for (const c of cranes) { const m = M4.trs(new Float32Array(16), c.x, 0, c.z, Math.sin(c.a) * .6, 0, 0, .55); R3.draw(PROPS.M.crane, m, { anchor: [c.x, c.z], tint: [.85, .85, .85, 1] }); }
    if (heli.on) { const y = 230, m = M4.trs(new Float32Array(16), heli.x, y, heli.z, heli.ry); R3.draw(LIFE.M.heli, m, { anchor: [heli.x, heli.z], tint: [.22, .34, .62, 1], lift: 0 }); R3.draw(LIFE.M.rotor, M4.trs(new Float32Array(16), heli.x, y + 13, heli.z, t * 30), { anchor: [heli.x, heli.z], tint: [.15, .15, .15, 1], noCast: true }); R3.draw(LIFE.M.rotorT, M4.mul(m, M4.trs(new Float32Array(16), 1.5, 9, -30, 0, t * 40, 0)), { anchor: [heli.x, heli.z], tint: [.15, .15, .15, 1], noCast: true }); R3.draw(PROPS.M.sphere, M4.trs(new Float32Array(16), heli.x, y - 4, heli.z, 0, 0, 0, 2), { anchor: [heli.x, heli.z], emis: Math.sin(t * 9) > 0 ? [1, .2, .2] : [0, 0, 0], noCast: true }); if (A.lamp > .3) { R3.glow(PROPS.M.beam, M4.trs(new Float32Array(16), heli.x, 0, heli.z, 0, 0, 0, 60, y, 60), { anchor: [heli.x, heli.z], tint: [1, 1, .95, .18], bend: 0 }); lights.push({ x: heli.x, y: 20, z: heli.z, r: 120, c: [1, 1, .95], i: 1.6 }); } }
    if (plane.on) { const m = M4.trs(new Float32Array(16), plane.x, 640, plane.z, Math.PI / 2 + plane.dz); R3.draw(LIFE.M.plane, m, { anchor: [plane.x, plane.z], tint: [.95, .95, .97, 1], lift: 0 }); R3.draw(PROPS.M.sphere, M4.trs(new Float32Array(16), plane.x, 642, plane.z, 0, 0, 0, 2.4), { anchor: [plane.x, plane.z], emis: (t * 1.5) % 1 < .12 ? [1, 1, 1] : [0, 0, 0], noCast: true }); }
    const ct = .45 + A.day * .3; for (const c of clouds) { const cf = Math.min(clamp((Math.hypot(c.x - (S.camX || 0), c.z - (S.camZ || 0)) - 200) / 500, .12, 1), clamp(((S.vw || 2400) - 900) / 1300, .2, 1)); for (const p of c.parts) R3.draw(PROPS.M.sphere, M4.trs(new Float32Array(16), c.x + p[0], c.y, c.z + p[1], 0, 0, 0, p[2], p[2] * .35, p[2] * .8), { anchor: [c.x, c.z], tint: [1, 1, 1, (.06 + A.day * .04) * cf], emis: [.45, .45, .47], lift: 0, noCast: true }); }
    if (S.rain > .02) { const off = (t * 900) % 300; R3.glow(LIFE.M.rain, M4.trs(new Float32Array(16), 0, 300 - off, 0, 0), { attrAnc: true, tint: [.8, .85, 1, S.rain * .5] }); R3.glow(LIFE.M.rain, M4.trs(new Float32Array(16), 37, 600 - off, 53, 0), { attrAnc: true, tint: [.8, .85, 1, S.rain * .5] }); }
    for (const l of lamps) { const on = clamp((A.lamp - l.ph * .5) * 3, 0, 1); let i = 1.9 * on; if (l.flick) i *= (Math.sin(t * 31 + l.x) > .3 ? 1 : .15); if (i > .02) lights.push({ x: l.x + l.nx * 11, y: l.by + 84, z: l.z + l.nz * 11, r: 175, c: l.kind === 'sod' ? [1, .6, .28] : [.82, .9, 1], i, dir: [0, -1, 0], cut: .62 }); }
    for (const l of carL) lights.push(l);
    const tow = S.towerOn; lights.push({ x: CX, y: 340, z: CZ, r: 420 + tow * 900, c: S.towerCol, i: (.25 + tow * 1.6) * (1 - A.day * .7) });
    for (const n of neon) lights.push({ x: n.x, y: n.y, z: n.z, r: n.roof ? 120 : 150, c: hslRGB(n.hue, 90, 60), i: (n.roof ? .9 : 1.1) * nf });
    // keep the most relevant lights: extra (players) first, then nearest to camera
    let L = lights; if (cam && cam.mode === 'field' && lights.length + (extraLights || []).length > 48) { const vw = R3.cw / cam.zoom, vh = R3.ch / cam.zoom; L = lights.filter(l => Math.abs(l.x - cam.x) < vw * .6 + l.r && Math.abs(l.z - cam.z) < vh * .6 + l.r + 150).sort((a, b) => Math.hypot(a.x - cam.x, a.z - cam.z) - Math.hypot(b.x - cam.x, b.z - cam.z)); }
    R3.setLift(0); return { lights: (extraLights || []).concat(L), A };
  }
  return {
    W, H, CX, CZ, FIELD, FK, S, shear, districtAt, DISTRICTS, TYPE_COL, groundY,
    init() { board = buildBoard(); this.board = board; buildCity(); board.spots = buildSpots(); return board; },
    update, draw, atmo, space, get lamps() { return lamps; }, get labels() { return labels; }, specials: () => specials, get lots() { return lots; },
    setWeather(w) { S.weather = w; }, get bubbles() { return bubbles; }, get stories() { return stories; }, onStory(fn) { S.onStory = fn; },
    nodePos(n) { return { x: n.x, z: n.z }; }
  };
})();

/* ---------- small animals & misc life meshes ---------- */
const LIFE = {
  M: {},
  build() {
    const M = this.M, mk = f => { const g = new GB(); f(g); return R3.mesh(g); };
    M.rat = mk(g => { g.gray(1); g.sphere(0, 4, 0, 4, 3.6, 7, 8, 6); g.sphere(0, 5, 7, 2.8, 2.6, 3.6, 8, 6); g.sphere(-2, 7.4, 6, 1.6, 1.6, .6, 6, 4); g.sphere(2, 7.4, 6, 1.6, 1.6, .6, 6, 4); g.gray(.8); g.cyl(0, 3, -6, .6, 1, 4); let z = -6, y = 3; for (let i = 0; i < 6; i++) { g.sphere(0, y, z, .6, .6, .6, 4, 3); z -= 2; y += .3; } });
    M.cat = mk(g => { g.gray(1); g.sphere(0, 8, 0, 5, 7, 5, 8, 6); g.sphere(0, 17, 1, 4.4, 4, 4, 8, 6); for (const s of [-1, 1]) { g.mat(M4.trs(new Float32Array(16), s * 2.6, 20, 1, 0, 0, s * .3)); g.cyl(0, 0, 0, 1.8, 4, 4, { r2: 0, smooth: false }); g.mat(null); } let y = 2, z = -4; for (let i = 0; i < 7; i++) { g.sphere(0, y, z, 1.2, 1.2, 1.2, 4, 3); z -= 1.8; y += i < 3 ? .2 : 1.8; } });
    M.catEyes = mk(g => { g.color(1, 1, 1, 1); g.sphere(-1.7, 17.6, 4.8, .9, .7, .4, 6, 4); g.sphere(1.7, 17.6, 4.8, .9, .7, .4, 6, 4); });
    M.dog = mk(g => { g.gray(1); g.sphere(0, 9, 0, 5, 5, 9, 8, 6); g.sphere(0, 15, 9, 4.4, 4.4, 4.6, 8, 6); g.gray(.3); g.sphere(0, 13.6, 12.6, 2.6, 2.4, 2.2, 6, 4); for (const x of [-3, 3]) for (const z of [-6, 6]) { g.gray(1); g.cyl(x, 0, z, 1.4, 7, 5); } g.gray(.3); for (const s of [-1, 1]) g.sphere(s * 4, 16, 8, 1.6, 3.4, 2, 6, 4); });
    M.milli = mk(g => { for (let i = 0; i < 12; i++) { g.gray(i % 2 ? .8 : 1); g.sphere(0, 2.2, -i * 3.2, 2, 1.8, 2, 6, 4); g.gray(.6); g.box(0, .3, -i * 3.2, 8, .6, .6); } g.gray(1); g.cyl(-1, 3, 2, .3, 4, 3); g.cyl(1, 3, 2, .3, 4, 3); });
    M.bird = mk(g => { g.gray(1); g.sphere(0, 3.5, 0, 2.6, 2.6, 4, 8, 6); g.sphere(0, 6.4, 3, 1.8, 1.8, 1.8, 6, 4); g.gray(.85); g.mat(M4.trs(new Float32Array(16), 0, 6.2, 4.4, 0, Math.PI / 2, 0)); g.cyl(0, 0, 0, .6, 1.6, 4, { r2: 0 }); g.mat(null); g.gray(.6); g.box(0, 3, -4.8, 3, .5, 3); });
    M.birdFly = mk(g => { g.gray(1); g.sphere(0, 3.5, 0, 2.4, 2.4, 4, 8, 6); g.sphere(0, 5.4, 3.4, 1.7, 1.7, 1.7, 6, 4); g.gray(.85); g.box(-6, 4.4, 0, 9, .5, 4.4); g.box(6, 4.4, 0, 9, .5, 4.4); });
    // additive ground light shapes: headlight cone (+z forward) and window light spill (both sides along x)
    M.cone = mk(g => { const R = 8, C = 6, Lz = 175; const id = (r, c) => r * (C + 1) + c; for (let r = 0; r <= R; r++) { const u = r / R, hw = 10 + u * 66; for (let c = 0; c <= C; c++) { const v = c / C * 2 - 1; const a = Math.pow(1 - u, 1.6) * (1 - Math.pow(Math.abs(v), 2.5)) * (u < .06 ? u / .06 : 1); g.vtx(v * hw, 0, u * Lz, 0, 1, 0, -1, -1, [1, 1, 1, a * .8]); } }
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) g.i.push(id(r, c), id(r + 1, c), id(r + 1, c + 1), id(r, c), id(r + 1, c + 1), id(r, c + 1)); });
    M.spill = mk(g => { for (const sd of [-1, 1]) for (let w = 0; w < 4; w++) { const x0 = -26 + w * 14, x1 = x0 + 10; const b = g.p.length / 3; const z0 = sd * 14, z1 = sd * 62; g.vtx(x0, 0, z0, 0, 1, 0, -1, -1, [1, 1, 1, .7]); g.vtx(x1, 0, z0, 0, 1, 0, -1, -1, [1, 1, 1, .7]); g.vtx(x1 + 6, 0, z1, 0, 1, 0, -1, -1, [1, 1, 1, 0]); g.vtx(x0 - 6, 0, z1, 0, 1, 0, -1, -1, [1, 1, 1, 0]); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
    M.bus = mk(g => { g.gray(1); g.cbox(0, 3, 0, 22, 24, 72, 2.5); g.gray(.2); for (const z of [-24, 22]) for (const x of [-11.5, 11.5]) g.cyl(x, 0, z, 4.5, 3, 10); });
    M.busWin = mk(g => { g.gray(1); g.box(0, 15, 0, 22.4, 6, 64, { faces: 'ew' }); g.box(0, 15, 36.2, 18, 7, .5, { faces: 's' }); });
    M.duck = mk(g => { g.gray(1); g.sphere(0, 2, 0, 3.4, 2.2, 5, 8, 6); g.sphere(0, 6.5, 3.6, 1.7, 1.8, 1.7, 6, 5); g.box(0, 2.5, -4.6, 3, 2, 2); });
    M.beak = mk(g => { g.gray(1); g.box(0, 6, 5.6, 1.2, .8, 1.8); });
    M.ladder = mk(g => { g.gray(1); g.box(-3, 27.5, -4, 2, 2, 60); g.box(3, 27.5, -4, 2, 2, 60); for (let z = -32; z < 26; z += 6) g.box(0, 28, z, 6, 1, 1); });
    M.tramBrand = mk(g => { g.gray(1); g.box(0, 26.2, 0, 22.6, .6, 6, { faces: 't' }); g.box(11.3, 14, 0, .6, 4, 56, { faces: 'e' }); g.box(-11.3, 14, 0, .6, 4, 56, { faces: 'w' }); });
    M.tram = mk(g => { g.gray(1); g.cbox(0, 4, 0, 22, 22, 60, 3); g.gray(.3); g.box(0, 26, 0, 10, 2, 20); g.gray(.25); g.box(0, 28, 0, 2, 8, 2); g.box(0, 35, 0, 18, 1, 2); });
    M.tramWin = mk(g => { g.gray(1); g.box(0, 14, 0, 22.4, 7, 54, { faces: 'ew' }); });
    M.heli = mk(g => { g.gray(1); g.sphere(0, 0, 0, 9, 8, 14, 10, 8); g.box(0, 2, -26, 3, 3, 26); g.box(0, 2, -38, 1.5, 10, 6); g.gray(.5); for (const s of [-1, 1]) { g.box(s * 7, -12, 0, 1.5, 1.5, 26); g.box(s * 5, -10, 6, 1, 4, 1); g.box(s * 5, -10, -6, 1, 4, 1); } g.box(0, 9, 0, 3, 4, 3); });
    M.rotor = mk(g => { g.gray(1); g.box(0, 0, 0, 70, .6, 3); g.box(0, 0, 0, 3, .6, 70); });
    M.rotorT = mk(g => { g.gray(1); g.box(0, 0, 0, .5, 14, 2); });
    M.plane = mk(g => { g.gray(1); g.cyl(0, 0, 0, 3, 1, 8); g.sphere(0, 0, 0, 4, 4, 30, 8, 6); g.box(0, 0, 2, 54, 1.2, 9); g.box(0, 0, -26, 18, 1, 5); g.box(0, 3, -27, 1, 9, 5); });
    M.rain = mk(g => { for (let i = 0; i < 900; i++) { const x = rnd(-100, 2500), z = rnd(-100, 1600), y = rnd(0, 300); g.anchor(x, z); const c = [1, 1, 1, .9]; const a = g.vtx(x - .5, y, z, 0, 1, 0, -1, -1, c), b = g.vtx(x + .5, y, z, 0, 1, 0, -1, -1, c), cc = g.vtx(x + .5, y + 16, z, 0, 1, 0, -1, -1, [1, 1, 1, 0]), d = g.vtx(x - .5, y + 16, z, 0, 1, 0, -1, -1, [1, 1, 1, 0]); g.i.push(a, b, cc, a, cc, d); } g.anchor(null); });
  }
};
