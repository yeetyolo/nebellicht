/* ============ DICE: real d10 (pentagonal trapezohedron) with rigid-body physics ============ */
const Q = {
  id: () => [0, 0, 0, 1],
  axis(ax, a) { const l = Math.hypot(...ax) || 1, s = Math.sin(a / 2); return [ax[0] / l * s, ax[1] / l * s, ax[2] / l * s, Math.cos(a / 2)]; },
  mul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; },
  norm(q) { const l = Math.hypot(...q) || 1; return q.map(v => v / l); },
  rot(q, v) { const [x, y, z, w] = q; const ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2]; return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; },
  slerp(a, b, t) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map(v => -v); d = -d; } if (d > .9995) return Q.norm(a.map((v, i) => v + (b[i] - v) * t)); const th = Math.acos(d), s = Math.sin(th); return a.map((v, i) => (v * Math.sin((1 - t) * th) + b[i] * Math.sin(t * th)) / s); },
  mat(q, p = [0, 0, 0], s = 1, o = new Float32Array(16)) { const [x, y, z, w] = q; o[0] = (1 - 2 * (y * y + z * z)) * s; o[1] = 2 * (x * y + z * w) * s; o[2] = 2 * (x * z - y * w) * s; o[3] = 0; o[4] = 2 * (x * y - z * w) * s; o[5] = (1 - 2 * (x * x + z * z)) * s; o[6] = 2 * (y * z + x * w) * s; o[7] = 0; o[8] = 2 * (x * z + y * w) * s; o[9] = 2 * (y * z - x * w) * s; o[10] = (1 - 2 * (x * x + y * y)) * s; o[11] = 0; o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1; return o; },
  between(a, b) { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d > .99999) return Q.id(); if (d < -.99999) return Q.axis(Math.abs(a[0]) < .9 ? [1, 0, 0] : [0, 0, 1], Math.PI); const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Q.norm([c[0], c[1], c[2], 1 + d]); }
};
const DICE = {
  verts: null, faces: null, mesh: null,
  geo() {
    if (this.verts) return;
    const h1 = .105; // ring height; solve apex height for planar kites
    const U = i => [Math.cos(i * TAU / 5), h1, Math.sin(i * TAU / 5)], L = i => [Math.cos((i + .5) * TAU / 5), -h1, Math.sin((i + .5) * TAU / 5)];
    const off = ht => { const T = [0, ht, 0], a = U(0), b = U(1), l = L(0); const u = [a[0] - T[0], a[1] - T[1], a[2] - T[2]], v = [b[0] - T[0], b[1] - T[1], b[2] - T[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return n[0] * (l[0] - T[0]) + n[1] * (l[1] - T[1]) + n[2] * (l[2] - T[2]); };
    let lo = .2, hi = 3; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (Math.sign(off(m)) === Math.sign(off(lo))) lo = m; else hi = m; } const ht = (lo + hi) / 2;
    const T = [0, ht, 0], B = [0, -ht, 0]; const V = [T, B]; for (let i = 0; i < 5; i++) V.push(U(i)); for (let i = 0; i < 5; i++) V.push(L(i));
    const F = []; const topVals = [1, 3, 5, 7, 9], botVals = [10, 2, 4, 6, 8];
    for (let i = 0; i < 5; i++) { F.push({ p: [T, U(i), L(i), U(i + 1)].map(p => p), v: topVals[i] }); F.push({ p: [B, L(i), U(i + 1), L(i + 1)], v: botVals[i] }); }
    const sc = 1 / Math.max(ht, 1); this.verts = V.map(p => p.map(q => q * sc)); for (const f of F) { f.p = f.p.map(p => p.map(q => q * sc)); const c = f.p.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]); f.n = norm3(c); }
    this.faces = F;
  },
  build() {
    this.geo(); const g = new GB();
    for (const f of this.faces) {
      const [a, b, c, d] = f.p; const outward = f.n; const uvr = ATLAS.uv('d' + f.v); const U = (x, y) => [lerp(uvr[0], uvr[2], x), lerp(uvr[1], uvr[3], y)];
      // map kite: apex top-center, sides, bottom tip
      const isTop = a[1] > 0; const pts = [a, b, c, d]; const uvs = [U(.5, .02), U(.04, .52), U(.5, .98), U(.96, .52)];
      // ensure CCW from outside
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      let order = [0, 1, 2, 3]; if (n[0] * outward[0] + n[1] * outward[1] + n[2] * outward[2] < 0) order = [0, 3, 2, 1];
      const ids = order.map(k => g.vtx(...pts[k], ...outward, ...uvs[k], [.96, .95, .92, 0]));
      g.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    }
    this.mesh = R3.mesh(g); return this.mesh;
  },
  // orientation that puts face value v on top (+y), with a spin around y
  quatFor(v, spin = 0) { this.geo(); const f = this.faces.find(f => f.v === v) || this.faces[0]; const q = Q.between(f.n, [0, 1, 0]); return Q.mul(Q.axis([0, 1, 0], spin), q); },
  topFace(q, up = [0, 1, 0]) { this.geo(); let best = null, bd = -2; for (const f of this.faces) { const n = Q.rot(q, f.n); const d = n[0] * up[0] + n[1] * up[1] + n[2] * up[2]; if (d > bd) { bd = d; best = f; } } return { v: best.v, d: bd }; },
  // ---- rigid body in a tray (used on the phone). y is up, tray = [-bx,bx] x [0,by] x [-bz,bz]
  body(bx = 3, by = 6, bz = 4.5, s = .9) { this.geo(); return { p: [0, 2, 0], v: [0, 0, 0], q: Q.norm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 1]), w: [0, 0, 0], s, bx, by, bz, rest: 0, settled: false }; },
  step(b, dt, g = [0, -30, 0]) {
    const I = .4 * b.s * b.s; // inertia (sphere-ish), mass 1
    b.v = b.v.map((v, i) => v + g[i] * dt); b.p = b.p.map((p, i) => p + b.v[i] * dt);
    const wl = Math.hypot(...b.w); if (wl > 1e-6) b.q = Q.norm(Q.mul(Q.axis(b.w, wl * dt), b.q));
    const planes = [[[0, 1, 0], 0], [[0, -1, 0], -b.by], [[1, 0, 0], -b.bx], [[-1, 0, 0], -b.bx], [[0, 0, 1], -b.bz], [[0, 0, -1], -b.bz]];
    let hit = 0;
    for (const vv of this.verts) {
      const r = Q.rot(b.q, vv.map(x => x * b.s)); const P = [b.p[0] + r[0], b.p[1] + r[1], b.p[2] + r[2]];
      for (const [n, d] of planes) {
        const pen = d - (P[0] * n[0] + P[1] * n[1] + P[2] * n[2]); if (pen <= 0) continue;
        b.p = b.p.map((p, i) => p + n[i] * pen * .8);
        const vel = [b.v[0] + b.w[1] * r[2] - b.w[2] * r[1], b.v[1] + b.w[2] * r[0] - b.w[0] * r[2], b.v[2] + b.w[0] * r[1] - b.w[1] * r[0]];
        const vn = vel[0] * n[0] + vel[1] * n[1] + vel[2] * n[2]; if (vn >= 0) continue;
        const rxn = [r[1] * n[2] - r[2] * n[1], r[2] * n[0] - r[0] * n[2], r[0] * n[1] - r[1] * n[0]];
        const j = -(1 + .32) * vn / (1 + (rxn[0] ** 2 + rxn[1] ** 2 + rxn[2] ** 2) / I);
        b.v = b.v.map((v, i) => v + n[i] * j); b.w = b.w.map((w, i) => w + rxn[i] * j / I);
        // friction
        const vt = vel.map((v, i) => v - n[i] * vn); const vtl = Math.hypot(...vt); if (vtl > 1e-4) { const tdir = vt.map(v => -v / vtl); const jt = Math.min(vtl / 2.2, .5 * j); const rxt = [r[1] * tdir[2] - r[2] * tdir[1], r[2] * tdir[0] - r[0] * tdir[2], r[0] * tdir[1] - r[1] * tdir[0]]; b.v = b.v.map((v, i) => v + tdir[i] * jt); b.w = b.w.map((w, i) => w + rxt[i] * jt / I); }
        hit = Math.max(hit, -vn);
      }
    }
    b.v = b.v.map(v => v * Math.pow(.6, dt)); b.w = b.w.map(w => w * Math.pow(.35, dt));
    const calm = Math.hypot(...b.v) < .5 && Math.hypot(...b.w) < .6 && b.p[1] < b.s * 1.3; b.rest = calm ? b.rest + dt : 0; b.settled = b.rest > .35;
    return hit;
  },
  kick(b, imp, spin) { b.v = b.v.map((v, i) => v + imp[i]); b.w = b.w.map((w, i) => w + spin[i]); b.rest = 0; b.settled = false; }
};
