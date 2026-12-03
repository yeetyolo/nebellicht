/* ============ The living archipelago: islands, sea, weather, animals, day/night ============ */
const WORLD = (() => {
  const W = 2400, H = 1500;
  const ISLANDS = [
    { id: 'hafen', name: 'Hafeninsel Lumen', x: 1200, y: 1180, rx: 290, ry: 175, kind: 'harbor' },
    { id: 'palmen', name: 'Palmenriff', x: 430, y: 980, rx: 250, ry: 200, kind: 'palm' },
    { id: 'vulkan', name: 'Glutkegel', x: 470, y: 380, rx: 240, ry: 190, kind: 'volcano' },
    { id: 'leucht', name: 'Leuchtturmfels', x: 1200, y: 250, rx: 220, ry: 150, kind: 'light' },
    { id: 'pilz', name: 'Glimmwald', x: 1950, y: 390, rx: 250, ry: 195, kind: 'mushroom' },
    { id: 'koralle', name: 'Korallenbucht', x: 1990, y: 1010, rx: 235, ry: 185, kind: 'coral' },
    { id: 'ommo', name: 'Ommo, die Schildkröte', x: 1200, y: 700, rx: 210, ry: 150, kind: 'turtle' }
  ];
  const inIsland = (x, y, pad = 0) => ISLANDS.some(i => ((x - i.x) / (i.rx + pad)) ** 2 + ((y - i.y) / (i.ry + pad)) ** 2 < 1);
  const islandAt = (x, y) => ISLANDS.find(i => ((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2 < 1);

  /* ---------- board graph ---------- */
  const SEGS = [
    { from: 'H', to: 'L', name: 'Westroute', pts: [[1200, 1135], [1010, 1170], [840, 1120], [650, 1050], [480, 1060], [330, 1010], [300, 880], [420, 800], [500, 690], [420, 560], [330, 430], [430, 300], [600, 270], [760, 320], [900, 300], [1040, 260], [1150, 250]] },
    { from: 'H', to: 'L', name: 'Ommo-Pfad', short: true, pts: [[1200, 1135], [1270, 1030], [1240, 920], [1170, 820], [1140, 720], [1240, 640], [1260, 540], [1200, 440], [1150, 340], [1150, 250]] },
    { from: 'L', to: 'P', pts: [[1150, 250], [1290, 230], [1440, 200], [1600, 230], [1750, 300], [1830, 400]] },
    { from: 'P', to: 'K', name: 'Waldweg', pts: [[1830, 400], [1960, 330], [2090, 360], [2150, 480], [2120, 620], [2180, 760], [2150, 890], [2060, 960]] },
    { from: 'P', to: 'K', name: 'Nebelbucht', sea: true, pts: [[1830, 400], [1820, 520], [1720, 640], [1680, 790], [1760, 900], [1900, 980], [2060, 960]] },
    { from: 'K', to: 'H', pts: [[2060, 960], [2100, 1080], [1960, 1130], [1780, 1150], [1620, 1210], [1460, 1200], [1330, 1180], [1200, 1135]] }
  ];
  function catmull(pts, n) {
    const out = []; for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
    } out.push(pts[pts.length - 1]); return out;
  }
  function resample(poly, spacing) {
    const out = [poly[0]]; let acc = 0; for (let i = 1; i < poly.length; i++) {
      let [x0, y0] = poly[i - 1]; const [x1, y1] = poly[i]; let d = dist(x0, y0, x1, y1);
      while (acc + d >= spacing) { const t = (spacing - acc) / d; x0 = lerp(x0, x1, t); y0 = lerp(y0, y1, t); out.push([x0, y0]); d = dist(x0, y0, x1, y1); acc = 0; }
      acc += d;
    } return out;
  }
  function buildBoard() {
    const nodes = []; const J = {};
    const mk = (x, y, extra = {}) => { const n = { id: nodes.length, x, y, next: [], type: 'plus', ...extra }; nodes.push(n); return n; };
    J.H = mk(1200, 1135, { type: 'start', jn: 'H', label: 'Hafen' });
    J.L = mk(1150, 250, { type: 'plus', jn: 'L' });
    J.P = mk(1830, 400, { type: 'plus', jn: 'P' });
    J.K = mk(2060, 960, { type: 'plus', jn: 'K' });
    const paths = [];
    for (const s of SEGS) {
      const sm = catmull(s.pts, 12); const rs = resample(sm, 74);
      // drop first and last (junctions), fix last spacing
      const inner = rs.slice(1, rs.length - (dist(...rs[rs.length - 1], ...s.pts[s.pts.length - 1]) < 40 ? 1 : 0));
      if (inner.length && dist(...inner[inner.length - 1], ...s.pts[s.pts.length - 1]) < 40) inner.pop();
      let prev = J[s.from]; const segNodes = [];
      for (const [x, y] of inner) { const n = mk(x, y, { seg: s.name || '', sea: !inIsland(x, y, -10) }); prev.next.push(n.id); prev = n; segNodes.push(n); }
      prev.next.push(J[s.to].id);
      paths.push({ seg: s, poly: sm, nodes: segNodes });
    }
    // assign space types
    const pattern = ['plus', 'plus', 'event', 'plus', 'minus', 'plus', 'card', 'plus', 'event', 'minus', 'plus', 'duel', 'plus', 'card', 'plus', 'minus', 'event', 'plus'];
    let k = irnd(0, 5);
    for (const n of nodes) { if (n.jn) continue; n.type = pattern[k++ % pattern.length]; }
    // special fixed spaces
    const byDist = (x, y) => nodes.filter(n => !n.jn).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0];
    byDist(1460, 1200).type = 'shop'; byDist(560, 290).type = 'shop';
    byDist(1700, 780).type = 'whirl'; byDist(300, 900).type = 'whirl';
    byDist(1190, 790).type = 'boost'; // Ommo's back: whale ride / shell bonus
    byDist(2140, 620).type = 'storm'; byDist(470, 650).type = 'storm';
    J.L.type = 'event'; J.P.type = 'card'; J.K.type = 'plus';
    return { nodes, J, paths };
  }

  /* ---------- prerendered textures ---------- */
  let seaTex = null, islandCache = {};
  function makeSeaTex() {
    const s = 256, c = mkCanvas(s, s), x = c.getContext('2d'); const img = x.createImageData(s, s);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      // tileable caustic-ish pattern
      const u = i / s * TAU, v = j / s * TAU;
      let val = Math.sin(u * 2 + Math.sin(v * 3) * 1.5) + Math.sin(v * 2 + Math.sin(u * 3) * 1.5) + Math.sin((u + v) * 3) * .5;
      val = Math.pow(Math.max(0, 1 - Math.abs(val) * .9), 3);
      const o = (j * s + i) * 4; img.data[o] = 255; img.data[o + 1] = 255; img.data[o + 2] = 255; img.data[o + 3] = val * 160;
    }
    x.putImageData(img, 0, 0); seaTex = c;
  }
  function renderIsland(isl) {
    const pad = Math.max(isl.rx, isl.ry) * .45 + 30, w = Math.ceil(isl.rx * 2 + pad * 2), h = Math.ceil(isl.ry * 2 + pad * 2);
    const c = mkCanvas(w, h), x = c.getContext('2d'); const cx = w / 2, cy = h / 2;
    const shape = (scale, wob = 1, seed = 0) => {
      x.beginPath(); const N = 90; for (let i = 0; i <= N; i++) {
        const a = i / N * TAU; const n = Noise.fbm(Math.cos(a) * 2 + isl.x * .01 + seed, Math.sin(a) * 2 + isl.y * .01, 3);
        const r = scale * (0.86 + n * .28 * wob); x.lineTo(cx + Math.cos(a) * isl.rx * r, cy + Math.sin(a) * isl.ry * r);
      } x.closePath();
    };
    // shallow water
    x.save(); x.filter = 'blur(14px)'; shape(1.22, 1.2); x.fillStyle = 'rgba(120,235,225,.55)'; x.fill(); x.restore();
    shape(1.1, 1.1); x.fillStyle = 'rgba(150,245,230,.45)'; x.fill();
    const palette = {
      harbor: ['#f3dfa2', '#7fcf62', '#4fa344'], palm: ['#f6e3a8', '#86d460', '#57a83c'], volcano: ['#5a4a46', '#6f5d55', '#4b3d39'],
      light: ['#c9c3b5', '#93b07a', '#6c8c58'], mushroom: ['#d9c9a0', '#5e9c7a', '#3d7a62'], coral: ['#f7d8b8', '#9fd38a', '#6eb46a'], turtle: ['#8bb17d', '#6f9a62', '#557d4b']
    }[isl.kind];
    // sand / rock
    shape(1.0); const gs = x.createRadialGradient(cx - 30, cy - 30, 20, cx, cy, Math.max(isl.rx, isl.ry)); gs.addColorStop(0, palette[0]); gs.addColorStop(1, shade(palette[0], -18)); x.fillStyle = gs; x.fill();
    x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.45)'; x.stroke();
    if (isl.kind === 'turtle') {
      // turtle shell with plates
      shape(.92, .3); x.fillStyle = '#6f8f4f'; x.fill();
      x.save(); x.clip(); x.strokeStyle = 'rgba(40,60,30,.45)'; x.lineWidth = 6;
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; x.beginPath(); hexPath(x, cx + Math.cos(a) * isl.rx * .55, cy + Math.sin(a) * isl.ry * .55, 48); x.stroke(); }
      x.beginPath(); hexPath(x, cx, cy, 55); x.stroke(); x.restore();
    }
    // grass / top layer
    shape(.8, 1.4, 3); const gg = x.createRadialGradient(cx - isl.rx * .3, cy - isl.ry * .35, 10, cx, cy, Math.max(isl.rx, isl.ry) * .9); gg.addColorStop(0, shade(palette[1], 14)); gg.addColorStop(1, palette[2]); x.fillStyle = gg; x.fill();
    // texture speckles
    x.save(); x.clip();
    for (let i = 0; i < 900; i++) { const px = rnd(w), py = rnd(h); const n = Noise.fbm(px * .02, py * .02); x.fillStyle = n > .5 ? 'rgba(255,255,220,.06)' : 'rgba(0,40,0,.07)'; x.beginPath(); x.arc(px, py, rnd(2, 7), 0, TAU); x.fill(); }
    if (isl.kind === 'volcano') { const gl = x.createRadialGradient(cx, cy - 10, 5, cx, cy - 10, 90); gl.addColorStop(0, '#3b2723'); gl.addColorStop(1, 'rgba(60,40,35,0)'); x.fillStyle = gl; x.beginPath(); x.arc(cx, cy - 10, 90, 0, TAU); x.fill(); for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(255,110,30,.65)'; x.lineWidth = rnd(3, 6); x.beginPath(); let px = cx, py = cy - 10; x.moveTo(px, py); const a = rnd(TAU); for (let k = 0; k < 8; k++) { px += Math.cos(a + rnd(-.6, .6)) * 16; py += Math.sin(a + rnd(-.6, .6)) * 12; x.lineTo(px, py); } x.stroke(); } }
    x.restore();
    // grass tufts & flowers
    for (let i = 0; i < 70; i++) {
      const a = rnd(TAU), rr = Math.sqrt(rnd()) * .72; const px = cx + Math.cos(a) * isl.rx * rr, py = cy + Math.sin(a) * isl.ry * rr;
      if (isl.kind === 'volcano') { x.fillStyle = 'rgba(40,30,30,.5)'; x.beginPath(); x.ellipse(px, py, rnd(4, 10), rnd(3, 6), 0, 0, TAU); x.fill(); continue; }
      if (rnd() < .3) { x.fillStyle = pick(['#ff7aa8', '#ffe066', '#ffffff', '#ff9a4a', '#b38cff']); x.beginPath(); x.arc(px, py, 3, 0, TAU); x.fill(); }
      else { x.strokeStyle = shade(palette[2], -15); x.lineWidth = 2; x.beginPath(); x.moveTo(px - 4, py); x.lineTo(px - 2, py - 7); x.moveTo(px, py); x.lineTo(px + 1, py - 9); x.moveTo(px + 4, py); x.lineTo(px + 4, py - 6); x.stroke(); }
    }
    // rocks on beach
    for (let i = 0; i < 9; i++) { const a = rnd(TAU); const px = cx + Math.cos(a) * isl.rx * .9, py = cy + Math.sin(a) * isl.ry * .9; const r = rnd(6, 14); x.fillStyle = '#8f8a86'; x.beginPath(); x.ellipse(px, py, r, r * .7, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(px - r * .3, py - r * .25, r * .4, r * .25, 0, 0, TAU); x.fill(); }
    return { c, ox: cx, oy: cy };
  }
  function hexPath(x, cx, cy, r) { for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + Math.PI / 6; i ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .75) : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .75); } }
  function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); let r = (n >> 16) + amt, g = (n >> 8 & 255) + amt, b = (n & 255) + amt; return `rgb(${clamp(r, 0, 255)},${clamp(g, 0, 255)},${clamp(b, 0, 255)})`; }

  /* ---------- decorations (live, animated) ---------- */
  const deco = [];
  function seedDeco() {
    deco.length = 0;
    const pathPts = []; for (const sg of SEGS) for (const q of catmull(sg.pts, 6)) pathPts.push(q);
    const nearPath = (x, y, r) => pathPts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < r * r);
    const add = (o) => { if (o.k === 'palm' || o.k === 'shroom' || o.k === 'hut') { for (let k = 0; k < 12 && nearPath(o.x, o.y, o.k === 'hut' ? 75 : 48); k++) { const isl = islandAt(o.x, o.y) || ISLANDS[0]; const a = rnd(TAU), rr = rnd(.3, .8); o.x = isl.x + Math.cos(a) * isl.rx * rr; o.y = isl.y + Math.sin(a) * isl.ry * rr; } if (nearPath(o.x, o.y, 40)) return; } deco.push(o); };
    for (const isl of ISLANDS) {
      const n = { harbor: 5, palm: 11, volcano: 2, light: 3, mushroom: 0, coral: 6, turtle: 3 }[isl.kind];
      for (let i = 0; i < n; i++) { const a = rnd(TAU), rr = rnd(.35, .82); add({ k: 'palm', x: isl.x + Math.cos(a) * isl.rx * rr, y: isl.y + Math.sin(a) * isl.ry * rr, s: rnd(.8, 1.25), ph: rnd(TAU) }); }
      if (isl.kind === 'mushroom') for (let i = 0; i < 12; i++) { const a = rnd(TAU), rr = rnd(.2, .8); add({ k: 'shroom', x: isl.x + Math.cos(a) * isl.rx * rr, y: isl.y + Math.sin(a) * isl.ry * rr, s: rnd(.7, 1.6), hue: pick([190, 280, 320, 160]), ph: rnd(TAU) }); }
      if (isl.kind === 'coral') for (let i = 0; i < 14; i++) { const a = rnd(TAU); add({ k: 'coral', x: isl.x + Math.cos(a) * isl.rx * rnd(1.02, 1.18), y: isl.y + Math.sin(a) * isl.ry * rnd(1.02, 1.18), s: rnd(.6, 1.1), hue: pick([350, 15, 300, 40]), ph: rnd(TAU) }); }
      if (isl.kind === 'harbor') { add({ k: 'hut', x: isl.x - 170, y: isl.y - 40, s: 1.1, hue: 10 }); add({ k: 'hut', x: isl.x + 160, y: isl.y - 60, s: 1, hue: 200 }); add({ k: 'hut', x: isl.x - 60, y: isl.y + 70, s: .9, hue: 45 }); add({ k: 'pier', x: isl.x + 40, y: isl.y + 150 }); add({ k: 'market', x: isl.x + 250, y: isl.y + 20 }); }
      if (isl.kind === 'volcano') add({ k: 'crater', x: isl.x, y: isl.y - 10 });
      if (isl.kind === 'light') add({ k: 'lighthouse', x: isl.x + 10, y: isl.y - 40 });
      if (isl.kind === 'turtle') add({ k: 'turtlehead', x: isl.x, y: isl.y - isl.ry - 20 });
      if (isl.kind === 'palm') add({ k: 'hut', x: isl.x + 120, y: isl.y + 90, s: .9, hue: 90 });
    }
    deco.sort((a, b) => a.y - b.y);
  }

  /* ---------- fauna & ambient particles ---------- */
  const fauna = { gulls: [], crabs: [], fish: [], whale: null, boats: [], clouds: [], rain: [], ripples: [], smoke: [], flies: [], waves: [], leaves: [] };
  function seedFauna() {
    for (let i = 0; i < 9; i++) fauna.gulls.push({ x: rnd(W), y: rnd(H), a: rnd(TAU), v: rnd(60, 110), ph: rnd(TAU), turn: rnd(-.3, .3), h: rnd(80, 160) });
    for (const isl of ISLANDS) if (isl.kind !== 'volcano') for (let i = 0; i < 2; i++) { const a = rnd(TAU); fauna.crabs.push({ isl, a, dir: pick([-1, 1]), v: rnd(.05, .12), ph: rnd(TAU), pause: 0 }); }
    for (let i = 0; i < 5; i++) fauna.boats.push({ x: rnd(W), y: rnd(H), a: rnd(TAU), v: rnd(14, 26), hue: pick([0, 30, 200, 120, 280]), ph: rnd(TAU) });
    for (let i = 0; i < 9; i++) fauna.clouds.push({ x: rnd(-300, W), y: rnd(-100, H), s: rnd(.8, 1.8), v: rnd(10, 22), seed: rnd(100) });
    for (let i = 0; i < 260; i++) { let x, y; do { x = rnd(W); y = rnd(H); } while (inIsland(x, y, 30)); fauna.waves.push({ x, y, ph: rnd(TAU), s: rnd(.6, 1.3) }); }
    for (let i = 0; i < 40; i++) { const isl = ISLANDS[4]; fauna.flies.push({ x: isl.x + rnd(-isl.rx, isl.rx), y: isl.y + rnd(-isl.ry, isl.ry), ph: rnd(TAU), hue: pick([60, 160, 190]) }); }
  }
  let cloudCanvas = null;
  function makeCloud() {
    const c = mkCanvas(360, 220), x = c.getContext('2d');
    for (let i = 0; i < 14; i++) { const g = x.createRadialGradient(0, 0, 4, 0, 0, 70); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.translate(80 + rnd(200), 70 + rnd(80)); x.scale(rnd(.8, 1.4), rnd(.6, 1)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 70, 0, TAU); x.fill(); x.restore(); }
    cloudCanvas = c;
  }

  /* ---------- state ---------- */
  const S = { t: 0, tod: .1, todTarget: .1, weather: 'sonnig', wInt: 0, flash: 0, nextBolt: 5, whaleT: 8, fishT: 2, lightOn: 0, lightColor: 50, shake: 0 };
  function init() { makeSeaTex(); makeCloud(); for (const i of ISLANDS) islandCache[i.id] = renderIsland(i); seedDeco(); seedFauna(); }
  function setWeather(w) { S.weather = w; }
  // time of day: 0 morning, .25 noon, .5 evening, .75 night
  function light() {
    const t = S.tod % 1;
    // returns {tint rgb multiply, dark 0..1}
    const keys = [[0, [255, 214, 190], .12], [.12, [255, 250, 240], 0], [.35, [255, 248, 235], 0], [.5, [255, 170, 120], .25], [.6, [140, 120, 200], .5], [.75, [80, 100, 180], .62], [.9, [120, 110, 190], .5], [1, [255, 214, 190], .12]];
    let a = keys[0], b = keys[1]; for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
    const u = (t - a[0]) / (b[0] - a[0] || 1);
    const rgb = a[1].map((v, i) => Math.round(lerp(v, b[1][i], u)));
    let dark = lerp(a[2], b[2], u);
    const wd = { sonnig: 0, wolkig: .08, regen: .22, sturm: .38, nebel: .15 }[S.weather] * S.wInt;
    dark = clamp(dark + wd, 0, .85);
    return { rgb, dark };
  }
  function update(dt) {
    S.t += dt; S.tod = lerp(S.tod, S.todTarget, Math.min(1, dt * .6));
    const target = S.weather === 'sonnig' ? 0 : 1; S.wInt = lerp(S.wInt, target, dt * .5);
    S.flash = Math.max(0, S.flash - dt * 2.5);
    if (S.weather === 'sturm') { S.nextBolt -= dt; if (S.nextBolt < 0) { S.flash = 1; S.nextBolt = rnd(5, 12); S.bolt = { x: rnd(200, W - 200), y: rnd(200, H - 200), seed: rnd(1000) }; setTimeout(() => Audio.sfx.thunder(), rnd(150, 900)); } }
    // gulls
    for (const g of fauna.gulls) { g.a += g.turn * dt; if (rnd() < dt * .3) g.turn = rnd(-.5, .5); g.x += Math.cos(g.a) * g.v * dt; g.y += Math.sin(g.a) * g.v * dt; if (g.x < -100) g.x = W + 90; if (g.x > W + 100) g.x = -90; if (g.y < -100) g.y = H + 90; if (g.y > H + 100) g.y = -90; }
    for (const c of fauna.crabs) { if (c.pause > 0) { c.pause -= dt; continue; } c.a += c.v * c.dir * dt; if (rnd() < dt * .2) { c.pause = rnd(1, 3); if (rnd() < .4) c.dir *= -1; } }
    for (const b of fauna.boats) { b.a += Math.sin(S.t * .1 + b.ph) * .1 * dt; let nx = b.x + Math.cos(b.a) * b.v * dt, ny = b.y + Math.sin(b.a) * b.v * dt; if (inIsland(nx, ny, 40)) { b.a += Math.PI * .7; } else { b.x = nx; b.y = ny; } if (b.x < -60) b.x = W + 50; if (b.x > W + 60) b.x = -50; if (b.y < -60) b.y = H + 50; if (b.y > H + 60) b.y = -50; }
    const wind = S.weather === 'sturm' ? 3 : 1;
    for (const c of fauna.clouds) { c.x += c.v * dt * wind; if (c.x > W + 300) { c.x = -500; c.y = rnd(-100, H); } }
    // whale
    S.whaleT -= dt; if (S.whaleT < 0 && !fauna.whale) { let x, y; do { x = rnd(150, W - 150); y = rnd(150, H - 150); } while (inIsland(x, y, 120)); fauna.whale = { x, y, t: 0, a: rnd(TAU) }; S.whaleT = rnd(18, 35); }
    if (fauna.whale) { fauna.whale.t += dt; if (fauna.whale.t > 7) fauna.whale = null; else if (fauna.whale.t > 2.2 && !fauna.whale.sp) { fauna.whale.sp = 1; Audio.sfx.whale(); } }
    S.fishT -= dt; if (S.fishT < 0) { let x, y; do { x = rnd(W); y = rnd(H); } while (inIsland(x, y, 50)); fauna.fish.push({ x, y, t: 0, a: rnd(TAU), hue: pick([30, 190, 330, 50]) }); S.fishT = rnd(1, 3); }
    fauna.fish = fauna.fish.filter(f => (f.t += dt) < 1.4);
    // rain
    const rainy = S.weather === 'regen' || S.weather === 'sturm';
    if (rainy) { const n = S.weather === 'sturm' ? 9 : 5; for (let i = 0; i < n; i++) fauna.rain.push({ x: rnd(-200, W), y: rnd(-100, H), z: 1, v: rnd(.9, 1.2) }); }
    fauna.rain = fauna.rain.filter(r => { r.z -= dt * 2.2 * r.v; if (r.z <= 0) { if (fauna.ripples.length < 150) fauna.ripples.push({ x: r.x, y: r.y, t: 0 }); return false; } return true; });
    fauna.ripples = fauna.ripples.filter(r => (r.t += dt) < .6);
    // volcano smoke
    if (rnd() < dt * 6) { const v = ISLANDS[2]; fauna.smoke.push({ x: v.x + rnd(-8, 8), y: v.y - 70, t: 0, vx: rnd(8, 20) * wind, s: rnd(.6, 1.1) }); }
    fauna.smoke = fauna.smoke.filter(s => { s.t += dt; s.x += s.vx * dt; s.y -= 20 * dt; return s.t < 6; });
    if (S.weather !== 'sonnig' || rnd() < dt * .4) if (rnd() < dt * 3 * wind) fauna.leaves.push({ x: rnd(-50, W), y: rnd(H), t: 0, r: rnd(TAU), hue: pick([95, 120, 40, 15]) });
    fauna.leaves = fauna.leaves.filter(l => { l.t += dt; l.x += 60 * wind * dt; l.y += Math.sin(l.t * 3) * 20 * dt; l.r += dt * 3; return l.t < 8; });
    S.shake = Math.max(0, S.shake - dt * 3);
  }

  /* ---------- drawing ---------- */
  function drawSea(c, cam) {
    const L = light(); const d = L.dark;
    const top = `rgb(${lerp(40, 10, d) | 0},${lerp(170, 50, d) | 0},${lerp(200, 110, d) | 0})`;
    const bot = `rgb(${lerp(20, 8, d) | 0},${lerp(110, 30, d) | 0},${lerp(170, 80, d) | 0})`;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
    c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
    // deep-water noise blotches
    c.save(); c.globalAlpha = .22 * (1 - d * .5);
    const off = (S.t * 12) % 256;
    c.translate(off, off * .5); c.fillStyle = c.createPattern(seaTex, 'repeat'); c.fillRect(-400 - off, -400, W + 1000, H + 1000);
    c.restore();
    c.save(); c.globalAlpha = .12; c.translate(-off * .7, off * .3); c.scale(1.7, 1.7); c.fillStyle = c.createPattern(seaTex, 'repeat'); c.fillRect(-400, -400, W, H); c.restore();
    // wave crests
    const storm = S.weather === 'sturm' ? 1.8 : 1;
    c.strokeStyle = `rgba(255,255,255,${.45 - d * .2})`; c.lineCap = 'round';
    for (const w of fauna.waves) {
      const p = (Math.sin(S.t * 1.2 * storm + w.ph) + 1) / 2; if (p < .3) continue;
      c.lineWidth = 2.2 * w.s; c.globalAlpha = (p - .3) * 1.4;
      c.beginPath(); c.arc(w.x + Math.sin(S.t * .5 + w.ph) * 6, w.y, 10 * w.s * storm, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    }
    c.globalAlpha = 1;
    // night star reflections
    if (d > .4) { c.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { const x = (i * 197.3) % W, y = (i * 311.7) % H; if (inIsland(x, y, 40)) continue; const tw = (Math.sin(S.t * 2 + i) + 1) / 2; c.globalAlpha = (d - .4) * tw; c.fillRect(x, y, 2, 2); } c.globalAlpha = 1; }
    // ripples
    c.strokeStyle = 'rgba(220,240,255,.5)'; c.lineWidth = 1.2;
    for (const r of fauna.ripples) { c.globalAlpha = 1 - r.t / .6; c.beginPath(); c.ellipse(r.x, r.y, 3 + r.t * 16, (3 + r.t * 16) * .5, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
  }
  function drawIslands(c) {
    for (const isl of ISLANDS) {
      const ic = islandCache[isl.id]; let dx = 0, dy = 0;
      if (isl.kind === 'turtle') { dy = Math.sin(S.t * .5) * 3; }
      // foam ring
      c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.setLineDash([18, 14]); c.lineDashOffset = -S.t * 12;
      const fs = 1.04 + Math.sin(S.t * 1.3 + isl.x) * .015;
      c.beginPath(); c.ellipse(isl.x, isl.y + dy, isl.rx * fs * 1.02, isl.ry * fs * 1.02, 0, 0, TAU); c.stroke(); c.restore();
      c.drawImage(ic.c, isl.x - ic.ox + dx, isl.y - ic.oy + dy);
      if (isl.kind === 'turtle') { // flippers
        c.fillStyle = '#7da36a';
        for (const [sx, sy, ph] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]]) { c.save(); c.translate(isl.x + sx * isl.rx * .88, isl.y + sy * isl.ry * .7 + dy); c.rotate(sx * sy * .6 + Math.sin(S.t * 1.2 + ph) * .25); c.beginPath(); c.ellipse(0, 0, 60, 24, 0, 0, TAU); c.fill(); c.restore(); }
      }
    }
  }
  function drawPaths(c, board) {
    for (const p of board.paths) {
      const poly = p.poly;
      // rope bridge / sand path
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(0,30,40,.25)'; c.lineWidth = 30; c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x + 4, y + 6) : c.moveTo(x + 4, y + 6)); c.stroke();
      c.strokeStyle = p.seg.sea ? 'rgba(160,230,255,.35)' : '#e9d3a0'; c.lineWidth = 22; c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      // planks over water
      for (let i = 1; i < poly.length; i += 2) {
        const [x0, y0] = poly[i - 1], [x1, y1] = poly[i]; if (inIsland(x1, y1, -15) || p.seg.sea) continue;
        const a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.translate(x1, y1); c.rotate(a);
        c.fillStyle = '#a66d3d'; c.fillRect(-3, -15, 7, 30); c.fillStyle = '#c98e52'; c.fillRect(-3, -15, 7, 4); c.restore();
      }
      if (p.seg.sea) { // buoys
        for (let i = 6; i < poly.length; i += 12) { const [x, y] = poly[i]; const b = Math.sin(S.t * 2 + i) * 2; c.fillStyle = '#e44'; c.beginPath(); c.arc(x + 22, y + b, 6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + 16, y + b - 1, 12, 3); }
      }
    }
  }
  const SPACE = {
    start: { hue: 48, col: '#ffd23f', ring: '#fff6cc', icon: '⚓' }, plus: { hue: 205, col: '#2fa7ff', ring: '#bfe6ff', icon: '+' }, minus: { hue: 355, col: '#ff4d5e', ring: '#ffc7cd', icon: '−' },
    card: { hue: 40, col: '#ffb81c', ring: '#fff0c2', icon: '🂠' }, event: { hue: 140, col: '#33c46b', ring: '#c8f5d8', icon: '?' }, duel: { hue: 265, col: '#9a5cff', ring: '#e2d2ff', icon: '⚔' },
    shop: { hue: 25, col: '#ff8a3d', ring: '#ffe0c8', icon: '⛺' }, whirl: { hue: 185, col: '#1bb6c9', ring: '#c4f4fa', icon: '@' }, boost: { hue: 100, col: '#7bd14a', ring: '#e2f8d2', icon: '🐢' }, storm: { hue: 235, col: '#4a4f78', ring: '#c9cbe8', icon: 'ϟ' }
  };
  function drawSpaces(c, board, hi) {
    for (const n of board.nodes) {
      const sp = SPACE[n.type] || SPACE.plus; const r = n.jn ? 26 : 21; const pulse = hi && hi.has(n.id) ? (Math.sin(S.t * 8) + 1) * 4 : 0;
      c.fillStyle = 'rgba(0,20,30,.35)'; c.beginPath(); c.ellipse(n.x + 2, n.y + 6, r + 3, (r + 3) * .62, 0, 0, TAU); c.fill();
      c.fillStyle = shade(sp.col.length === 7 ? sp.col : '#888888', -45); c.beginPath(); c.ellipse(n.x, n.y + 4, r + 2, (r + 2) * .62, 0, 0, TAU); c.fill();
      c.fillStyle = sp.ring; c.beginPath(); c.ellipse(n.x, n.y, r + 2 + pulse, (r + 2 + pulse) * .62, 0, 0, TAU); c.fill();
      const g = c.createRadialGradient(n.x - 5, n.y - 5, 2, n.x, n.y, r); g.addColorStop(0, shade(sp.col, 40)); g.addColorStop(1, sp.col);
      c.fillStyle = g; c.beginPath(); c.ellipse(n.x, n.y, r - 2, (r - 2) * .62, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)'; c.font = `900 ${n.type === 'card' || n.type === 'boost' || n.type === 'shop' ? 15 : 19}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(sp.icon, n.x, n.y + 1);
    }
    // branch arrows at junctions with multiple exits
    for (const n of board.nodes) if (n.next.length > 1) { for (const nid of n.next) { const m = board.nodes[nid]; const a = Math.atan2(m.y - n.y, m.x - n.x); c.save(); c.translate(n.x + Math.cos(a) * 40, n.y + Math.sin(a) * 26); c.rotate(a); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -8); c.lineTo(-6, 8); c.fill(); c.restore(); } }
  }
  function drawPalm(c, d, sway) {
    const s = d.s; const bend = Math.sin(S.t * 1.4 + d.ph) * 6 * sway;
    c.fillStyle = 'rgba(0,30,10,.25)'; c.beginPath(); c.ellipse(d.x + 24 * s, d.y + 4, 34 * s, 12 * s, 0, 0, TAU); c.fill();
    c.strokeStyle = '#8b5a2b'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo(d.x + 6 * s, d.y - 35 * s, d.x + 10 * s + bend, d.y - 70 * s); c.stroke();
    c.strokeStyle = 'rgba(60,30,10,.4)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { const y = d.y - i * 12 * s; c.beginPath(); c.moveTo(d.x - 3 * s + i * 1.6 * s, y); c.lineTo(d.x + 4 * s + i * 1.8 * s, y - 2); c.stroke(); }
    const tx = d.x + 10 * s + bend, ty = d.y - 70 * s;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU + Math.sin(S.t * 1.7 + d.ph + i) * .08 * sway; const L = 42 * s;
      c.fillStyle = i % 2 ? '#3f9a3c' : '#56b84a'; c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a - .3) * L * .6, ty + Math.sin(a - .3) * L * .45 - 10 * s, tx + Math.cos(a) * L, ty + Math.sin(a) * L * .6 + 8 * s);
      c.quadraticCurveTo(tx + Math.cos(a + .3) * L * .6, ty + Math.sin(a + .3) * L * .45 - 4 * s, tx, ty); c.fill();
    }
    c.fillStyle = '#6b4220'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(tx - 5 + i * 5, ty + 5, 4.5 * s, 0, TAU); c.fill(); }
  }
  function drawDeco(c, L) {
    const sway = S.weather === 'sturm' ? 3 : S.weather === 'regen' ? 1.6 : 1;
    for (const d of deco) {
      switch (d.k) {
        case 'palm': drawPalm(c, d, sway); break;
        case 'shroom': {
          const s = d.s, glow = .4 + L.dark * .9; const bob = Math.sin(S.t * 1.2 + d.ph) * 1.5;
          c.fillStyle = '#efe6cf'; c.fillRect(d.x - 5 * s, d.y - 26 * s, 10 * s, 26 * s);
          c.fillStyle = hsl(d.hue, 70, 55); c.beginPath(); c.ellipse(d.x, d.y - 26 * s + bob, 24 * s, 14 * s, 0, Math.PI, TAU); c.fill();
          c.fillStyle = hsl(d.hue, 90, 85, .9); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(d.x - 12 * s + i * 8 * s, d.y - 32 * s + bob + (i % 2) * 4, 2.5 * s, 0, TAU); c.fill(); }
          d.glow = glow; break;
        }
        case 'coral': { c.strokeStyle = hsl(d.hue, 75, 60, .85); c.lineWidth = 4 * d.s; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * .45 + Math.sin(S.t + d.ph + i) * .1; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + Math.cos(a) * 18 * d.s, d.y + Math.sin(a) * 18 * d.s); c.stroke(); } break; }
        case 'hut': {
          const s = d.s; c.fillStyle = 'rgba(0,20,0,.25)'; c.beginPath(); c.ellipse(d.x + 10, d.y + 4, 46 * s, 14 * s, 0, 0, TAU); c.fill();
          c.fillStyle = '#c48a55'; c.fillRect(d.x - 30 * s, d.y - 36 * s, 60 * s, 36 * s); c.fillStyle = '#7a4a28'; c.fillRect(d.x - 8 * s, d.y - 22 * s, 16 * s, 22 * s);
          c.fillStyle = L.dark > .35 ? `rgba(255,210,120,${.4 + L.dark * .6})` : '#5ca8d8'; c.fillRect(d.x + 14 * s, d.y - 28 * s, 10 * s, 10 * s); c.fillRect(d.x - 24 * s, d.y - 28 * s, 10 * s, 10 * s);
          c.fillStyle = hsl(d.hue, 60, 45); c.beginPath(); c.moveTo(d.x - 40 * s, d.y - 34 * s); c.lineTo(d.x, d.y - 70 * s); c.lineTo(d.x + 40 * s, d.y - 34 * s); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.moveTo(d.x - 40 * s, d.y - 34 * s); c.lineTo(d.x, d.y - 70 * s); c.lineTo(d.x - 6 * s, d.y - 34 * s); c.fill(); break;
        }
        case 'pier': { c.fillStyle = '#9a6337'; c.fillRect(d.x - 14, d.y - 10, 28, 110); c.fillStyle = '#6b4220'; for (let i = 0; i < 6; i++) c.fillRect(d.x - 18, d.y + i * 20, 4, 14), c.fillRect(d.x + 14, d.y + i * 20, 4, 14);
          // moored boat
          const b = Math.sin(S.t * 1.6) * 2; c.save(); c.translate(d.x + 50, d.y + 70 + b); boat(c, 1.2, 20, S.t); c.restore(); break; }
        case 'market': { c.fillStyle = '#7a4a28'; c.fillRect(d.x - 34, d.y - 30, 4, 34); c.fillRect(d.x + 30, d.y - 30, 4, 34); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff7a3d'; c.beginPath(); c.moveTo(d.x - 38 + i * 12.6, d.y - 30); c.lineTo(d.x - 38 + (i + 1) * 12.6, d.y - 30); c.lineTo(d.x - 38 + (i + .5) * 12.6, d.y - 18); c.fill(); } c.fillStyle = '#c98e52'; c.fillRect(d.x - 36, d.y - 8, 72, 12); c.font = '15px serif'; c.textAlign = 'center'; c.fillText('🐟🍍🐚', d.x, d.y - 10); break; }
        case 'crater': {
          const p = (Math.sin(S.t * 2) + 1) / 2; const g = c.createRadialGradient(d.x, d.y, 4, d.x, d.y, 60); g.addColorStop(0, `rgba(255,${150 + p * 60 | 0},40,1)`); g.addColorStop(.5, 'rgba(255,80,20,.6)'); g.addColorStop(1, 'rgba(255,60,0,0)');
          c.fillStyle = '#3a2a26'; c.beginPath(); c.ellipse(d.x, d.y, 70, 44, 0, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(d.x, d.y, 50, 30, 0, 0, TAU); c.fill(); break;
        }
        case 'lighthouse': drawLighthouse(c, d, L); break;
        case 'turtlehead': {
          const tw = Math.sin(S.t * .7) * 8; const x = d.x + tw, y = d.y + 10 + Math.sin(S.t * .5) * 3;
          c.fillStyle = '#86ad73'; c.beginPath(); c.ellipse(x, y, 46, 36, 0, 0, TAU); c.fill();
          c.fillStyle = '#9cc489'; c.beginPath(); c.ellipse(x - 8, y - 10, 22, 14, 0, 0, TAU); c.fill();
          const bl = (S.t % 5) < .15; c.fillStyle = '#1b1530'; if (bl) { c.fillRect(x - 24, y - 6, 12, 3); c.fillRect(x + 12, y - 6, 12, 3); } else { c.beginPath(); c.arc(x - 18, y - 5, 5, 0, TAU); c.arc(x + 18, y - 5, 5, 0, TAU); c.fill(); }
          c.strokeStyle = '#1b1530'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 6, 12, .2 * Math.PI, .8 * Math.PI); c.stroke(); break;
        }
      }
    }
  }
  function boat(c, s, hue, t) {
    c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(4, 6, 26, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#8b5a2b'; c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(0, 14, 24, 0); c.lineTo(20, -6); c.lineTo(-20, -6); c.closePath(); c.fill();
    c.fillStyle = '#6b4220'; c.fillRect(-1.5, -40, 3, 36);
    c.fillStyle = hsl(hue, 70, 92); c.beginPath(); c.moveTo(2, -40); c.quadraticCurveTo(20 + Math.sin(t * 2) * 3, -24, 2, -8); c.fill();
    c.fillStyle = hsl(hue, 70, 55); c.fillRect(2, -40, 8, 4);
  }
  function drawLighthouse(c, d, L) {
    const x = d.x, y = d.y;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 30, y + 6, 50, 14, 0, 0, TAU); c.fill();
    c.fillStyle = '#8f8a86'; c.beginPath(); c.ellipse(x, y, 36, 14, 0, 0, TAU); c.fill();
    // tower
    c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x - 17, y - 150); c.lineTo(x + 17, y - 150); c.lineTo(x + 26, y); c.closePath();
    const g = c.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#d9d4cc'); g.addColorStop(.6, '#fffdf7'); g.addColorStop(1, '#b9b2a8'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.fillStyle = '#d6453a'; for (let i = 0; i < 3; i++) c.fillRect(x - 40, y - 30 - i * 45, 80, 18); c.restore();
    c.fillStyle = '#2b2d42'; c.fillRect(x - 22, y - 158, 44, 8);
    const on = S.lightOn; c.fillStyle = on > 0 ? hsl(S.lightColor, 100, 75) : '#4a5568'; c.fillRect(x - 14, y - 184, 28, 26);
    c.fillStyle = '#2b2d42'; c.beginPath(); c.moveTo(x - 20, y - 184); c.lineTo(x, y - 206); c.lineTo(x + 20, y - 184); c.fill();
    d.lampY = y - 171;
  }
  function drawFauna(c, L) {
    // crabs
    for (const cr of fauna.crabs) {
      const i = cr.isl; const x = i.x + Math.cos(cr.a) * i.rx * .97, y = i.y + Math.sin(cr.a) * i.ry * .97; const wl = cr.pause > 0 ? 0 : Math.sin(S.t * 20 + cr.ph) * 2;
      c.fillStyle = '#e0533a'; c.beginPath(); c.ellipse(x, y, 9, 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#b8402c'; c.lineWidth = 2;
      for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + s * 6, y + k * 2 - 2); c.lineTo(x + s * 13, y + k * 3 + wl * (k % 2 ? 1 : -1)); c.stroke(); } c.beginPath(); c.arc(x + s * 11, y - 7, 3.5, 0, TAU); c.fillStyle = '#e0533a'; c.fill(); }
      c.fillStyle = '#fff'; c.fillRect(x - 4, y - 7, 3, 3); c.fillRect(x + 1, y - 7, 3, 3);
    }
    // boats
    for (const b of fauna.boats) { c.save(); c.translate(b.x, b.y + Math.sin(S.t * 1.5 + b.ph) * 2); c.rotate(Math.sin(S.t + b.ph) * .05); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-28, 4); c.lineTo(-60, 10); c.moveTo(-28, -2); c.lineTo(-60, -8); c.stroke(); c.scale(Math.cos(b.a) < 0 ? -1 : 1, 1); boat(c, .9, b.hue, S.t + b.ph); c.restore(); }
    // fish
    for (const f of fauna.fish) {
      const p = f.t / 1.4; const x = f.x + Math.cos(f.a) * p * 60, y = f.y + Math.sin(f.a) * p * 30 - Math.sin(p * Math.PI) * 40;
      if (p < .08 || p > .92) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(p < .5 ? f.x : f.x + Math.cos(f.a) * 60, p < .5 ? f.y : f.y + Math.sin(f.a) * 30, 10, 0, TAU); c.stroke(); }
      c.save(); c.translate(x, y); c.rotate(f.a + (p - .5) * 2.5 * (Math.cos(f.a) > 0 ? 1 : -1)); c.fillStyle = hsl(f.hue, 80, 60); c.beginPath(); c.ellipse(0, 0, 11, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-17, -6); c.lineTo(-17, 6); c.fill(); c.restore();
    }
    // whale
    const wh = fauna.whale; if (wh) {
      const p = wh.t / 7; const up = Math.sin(clamp(p, 0, 1) * Math.PI);
      c.save(); c.translate(wh.x + Math.cos(wh.a) * p * 120, wh.y + Math.sin(wh.a) * p * 60); c.rotate(wh.a);
      c.globalAlpha = .25 + up * .75; const k = .7 + up * .3; c.scale(k, k);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(0, 0, 110, 40, 0, 0, TAU); c.fill();
      c.fillStyle = '#35609a'; c.beginPath(); c.moveTo(80, 0); c.bezierCurveTo(80, -34, 0, -38, -60, -14); c.quadraticCurveTo(-90, -4, -110, 0); c.quadraticCurveTo(-90, 4, -60, 14); c.bezierCurveTo(0, 38, 80, 34, 80, 0); c.fill();
      c.save(); c.translate(-108, 0); c.rotate(Math.sin(S.t * 2) * .3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-20, -30, -40, -32); c.quadraticCurveTo(-24, -6, -14, 0); c.quadraticCurveTo(-24, 6, -40, 32); c.quadraticCurveTo(-20, 30, 0, 0); c.fill(); c.restore();
      c.fillStyle = '#4f7fbf'; c.beginPath(); c.ellipse(20, -10, 50, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#1b1530'; c.beginPath(); c.arc(54, -12, 3.5, 0, TAU); c.arc(54, 12, 3.5, 0, TAU); c.fill(); c.globalAlpha = 1; c.restore();
      if (wh.t > 2.2 && wh.t < 4.5) { const sp = (wh.t - 2.2) / 2.3; c.fillStyle = `rgba(255,255,255,${.8 - sp * .8})`; for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 6) * .12; c.beginPath(); c.arc(wh.x + Math.cos(a) * sp * 70, wh.y + Math.sin(a) * sp * 90, 5 * (1 - sp) + 2, 0, TAU); c.fill(); } }
    }
    // smoke
    for (const s of fauna.smoke) { const a = Math.min(1, s.t) * (1 - s.t / 6); c.fillStyle = `rgba(${90 + s.t * 20},${85 + s.t * 20},${85 + s.t * 20},${a * .45})`; c.beginPath(); c.arc(s.x, s.y, (14 + s.t * 14) * s.s, 0, TAU); c.fill(); }
  }
  function drawSky(c, L) {
    // gull shadows + gulls
    for (const g of fauna.gulls) { c.fillStyle = 'rgba(0,30,50,.18)'; c.beginPath(); c.ellipse(g.x + g.h * .4, g.y + g.h * .5, 10, 4, g.a, 0, TAU); c.fill(); }
    for (const g of fauna.gulls) {
      const f = Math.sin(S.t * 8 + g.ph); c.save(); c.translate(g.x, g.y); c.rotate(g.a + Math.PI / 2);
      c.strokeStyle = L.dark > .5 ? '#c8d0e8' : '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, f * 6); c.quadraticCurveTo(-8, -4, 0, 0); c.quadraticCurveTo(8, -4, 16, f * 6); c.stroke();
      c.fillStyle = '#ffb02e'; c.fillRect(-1.5, -5, 3, 4); c.restore();
    }
    // leaves
    for (const l of fauna.leaves) { c.save(); c.translate(l.x, l.y); c.rotate(l.r); c.fillStyle = hsl(l.hue, 60, 45, .9); c.beginPath(); c.ellipse(0, 0, 7, 3, 0, 0, TAU); c.fill(); c.restore(); }
    // cloud shadows and clouds
    const cover = { sonnig: .35, wolkig: .75, regen: 1, sturm: 1, nebel: .5 }[S.weather] * (S.weather === 'sonnig' ? 1 : S.wInt) + .25;
    const n = Math.round(fauna.clouds.length * Math.min(1, cover));
    for (let i = 0; i < n; i++) { const cl = fauna.clouds[i]; c.globalAlpha = .13; c.filter = 'none'; c.drawImage(cloudCanvas, cl.x + 160, cl.y + 220, 360 * cl.s, 220 * cl.s); }
    for (let i = 0; i < n; i++) { const cl = fauna.clouds[i]; const grey = S.weather === 'sturm' || S.weather === 'regen'; c.globalAlpha = grey ? .55 : .42; if (grey) { c.save(); c.filter = 'brightness(0.55)'; c.drawImage(cloudCanvas, cl.x, cl.y, 360 * cl.s, 220 * cl.s); c.restore(); } else c.drawImage(cloudCanvas, cl.x, cl.y, 360 * cl.s, 220 * cl.s); }
    c.globalAlpha = 1;
    // fog
    if (S.weather === 'nebel') { c.globalAlpha = .35 * S.wInt; for (let i = 0; i < 8; i++) { const fx = ((S.t * 25 + i * 400) % (W + 800)) - 400; c.drawImage(cloudCanvas, fx, (i * 211) % H - 100, 900, 500); } c.globalAlpha = 1; }
  }
  function drawRain(c) {
    if (!fauna.rain.length) return; c.strokeStyle = 'rgba(200,220,255,.55)'; c.lineWidth = 1.5; c.beginPath();
    for (const r of fauna.rain) { const x = r.x + r.z * 80, y = r.y - r.z * 140; c.moveTo(x, y); c.lineTo(x - 6, y + 22); } c.stroke();
  }
  /** Lighting pass: multiply tint + additive lights (in world coords) */
  function drawLighting(c, lights, L) {
    const [r, g, b] = L.rgb; const d = L.dark;
    c.save(); c.globalCompositeOperation = 'multiply';
    c.fillStyle = `rgb(${Math.round(r * (1 - d * .55))},${Math.round(g * (1 - d * .5))},${Math.round(b * (1 - d * .35))})`; c.fillRect(-400, -400, W + 800, H + 800); c.restore();
    if (d > .15 || S.lightOn) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const k = clamp((d - .15) * 1.6, 0, 1);
      for (const l of lights) { const gg = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r); gg.addColorStop(0, `hsla(${l.h},${l.s ?? 90}%,${l.l ?? 65}%,${(l.a ?? .5) * (l.always ? 1 : k)})`); gg.addColorStop(1, `hsla(${l.h},90%,60%,0)`); c.fillStyle = gg; c.beginPath(); c.arc(l.x, l.y, l.r, 0, TAU); c.fill(); }
      // fireflies on Glimmwald
      for (const f of fauna.flies) { const x = f.x + Math.sin(S.t * .7 + f.ph) * 30, y = f.y + Math.cos(S.t * .9 + f.ph) * 20; const a = (Math.sin(S.t * 3 + f.ph) + 1) / 2 * k; c.fillStyle = `hsla(${f.hue},100%,70%,${a})`; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); const g2 = c.createRadialGradient(x, y, 0, x, y, 16); g2.addColorStop(0, `hsla(${f.hue},100%,70%,${a * .4})`); g2.addColorStop(1, 'hsla(0,0%,0%,0)'); c.fillStyle = g2; c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fill(); }
      // lighthouse beam
      const lh = deco.find(q => q.k === 'lighthouse');
      if (lh && S.lightOn > 0) { const a = S.t * .9; c.save(); c.translate(lh.x, lh.lampY || lh.y - 170); c.rotate(a); const bg = c.createLinearGradient(0, 0, 900, 0); bg.addColorStop(0, hsl(S.lightColor, 100, 80, .55 * S.lightOn)); bg.addColorStop(1, hsl(S.lightColor, 100, 70, 0)); c.fillStyle = bg; c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -120); c.lineTo(900, 120); c.closePath(); c.fill(); c.rotate(Math.PI); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -120); c.lineTo(900, 120); c.closePath(); c.fill(); c.restore(); }
      c.restore();
    }
    // lightning flash
    if (S.flash > 0) {
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(200,210,255,${S.flash * .5})`; c.fillRect(-400, -400, W + 800, H + 800);
      if (S.bolt && S.flash > .6) { c.strokeStyle = `rgba(255,255,255,${S.flash})`; c.lineWidth = 4; c.beginPath(); let x = S.bolt.x, y = S.bolt.y - 600; c.moveTo(x, y); while (y < S.bolt.y) { x += rnd(-40, 40); y += rnd(30, 60); c.lineTo(x, y); } c.stroke(); }
      c.restore();
    }
  }
  function baseLights() {
    const L = []; for (const d of deco) { if (d.k === 'hut') L.push({ x: d.x, y: d.y - 25, r: 90, h: 38, a: .55 }); if (d.k === 'shroom') L.push({ x: d.x, y: d.y - 26 * d.s, r: 50 * d.s, h: d.hue, a: .38 }); if (d.k === 'crater') L.push({ x: d.x, y: d.y, r: 160, h: 20, a: .55, always: true }); }
    return L;
  }
  return { W, H, ISLANDS, SEGS, buildBoard, init, update, drawSea, drawIslands, drawPaths, drawSpaces, drawDeco, drawFauna, drawSky, drawRain, drawLighting, baseLights, light, S, SPACE, inIsland, islandAt, setWeather, boat, drawPalm, shade, fauna };
})();
