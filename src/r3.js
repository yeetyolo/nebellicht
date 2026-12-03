/* ============ R3 – tiny WebGL2 renderer: clay / paper look ============
   Two camera modes:
   - 'field' : top-down oblique projection where the "up" direction of every object is bent by a
               vector field (Escher board – each district stands upright for a different table side)
   - 'ortho' : regular orthographic camera (isometric / side views for minigames)
   Pipeline: shadow map (moon) -> MRT scene (color + normal/depth) -> glow pass -> post (bloom, ink edges,
   paper grain, vignette, tone mapping). */
const M4 = {
  id() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  mul(a, b, o = new Float32Array(16)) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; }
    return o;
  },
  ortho(l, r, b, t, n, f) { const o = M4.id(); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); return o; },
  lookAt(e, c, u) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
  },
  // compose T * Ry * Rx * Rz * S into out
  trs(o, x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const cy = Math.cos(ry), sy_ = Math.sin(ry), cx = Math.cos(rx), sx_ = Math.sin(rx), cz = Math.cos(rz), sz_ = Math.sin(rz);
    // R = Ry*Rx*Rz
    const m00 = cy * cz + sy_ * sx_ * sz_, m01 = cx * sz_, m02 = -sy_ * cz + cy * sx_ * sz_;
    const m10 = -cy * sz_ + sy_ * sx_ * cz, m11 = cx * cz, m12 = sy_ * sz_ + cy * sx_ * cz;
    const m20 = sy_ * cx, m21 = -sx_, m22 = cy * cx;
    o[0] = m00 * sx; o[1] = m01 * sx; o[2] = m02 * sx; o[3] = 0;
    o[4] = m10 * sy; o[5] = m11 * sy; o[6] = m12 * sy; o[7] = 0;
    o[8] = m20 * sz; o[9] = m21 * sz; o[10] = m22 * sz; o[11] = 0;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  },
  persp(fovy, aspect, n, f) { const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16); o[0] = t / aspect; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  inv(m) {
    const a = m, o = new Float32Array(16);
    const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
    const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return M4.id(); d = 1 / d;
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  },
  apply(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; },
  applyDir(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z]; },
  normalMat(m, o = new Float32Array(9)) {
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g; const det = a * A + b * B + c * C || 1e-9, k = 1 / det;
    o[0] = A * k; o[1] = B * k; o[2] = C * k;
    o[3] = -(b * i - c * h) * k; o[4] = (a * i - c * g) * k; o[5] = -(a * h - b * g) * k;
    o[6] = (b * f - c * e) * k; o[7] = -(a * f - c * d) * k; o[8] = (a * e - b * d) * k; return o;
  }
};
// matrix stack for hierarchical models (characters, cars)
const MS = {
  st: [M4.id()], top() { return this.st[this.st.length - 1]; },
  reset(m) { this.st.length = 1; this.st[0] = m ? new Float32Array(m) : M4.id(); },
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const l = M4.trs(new Float32Array(16), x, y, z, ry, rx, rz, sx, sy, sz); this.st.push(M4.mul(this.top(), l)); return this.top(); },
  pop() { if (this.st.length > 1) this.st.pop(); },
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const l = M4.trs(new Float32Array(16), x, y, z, ry, rx, rz, sx, sy, sz); return M4.mul(this.top(), l); }
};

/* ---------- geometry builder ---------- */
class GB {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.a = []; this.i = []; this.m = null; this.col = [1, 1, 1, 0]; this.anc = null; }
  color(r, g, b, e = 0) { if (Array.isArray(r)) { this.col = [r[0], r[1], r[2], r[3] ?? g ?? 0]; } else this.col = [r, g, b, e]; return this; }
  gray(v, e = 0) { this.col = [v, v, v, e]; return this; }
  anchor(x, z) { this.anc = x == null ? null : [x, z]; return this; }
  mat(m) { this.m = m; return this; }
  vtx(x, y, z, nx, ny, nz, u = -1, v = -1, col) {
    let P = [x, y, z], N = [nx, ny, nz];
    if (this.m) { P = M4.apply(this.m, x, y, z); N = M4.applyDir(this.m, nx, ny, nz); const l = Math.hypot(...N) || 1; N = N.map(q => q / l); }
    this.p.push(P[0], P[1], P[2]); this.n.push(N[0], N[1], N[2]); const c = col || this.col; this.c.push(c[0], c[1], c[2], c[3]); this.uv.push(u, v);
    const A = this.anc || [P[0], P[2]]; this.a.push(A[0], A[1]); return this.p.length / 3 - 1;
  }
  quad(a, b, c, d, nrm, uvr, col) { // a,b,c,d CCW, each [x,y,z]
    let n = nrm; if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); }
    const U = uvr ? [[uvr[0], uvr[3]], [uvr[2], uvr[3]], [uvr[2], uvr[1]], [uvr[0], uvr[1]]] : [[-1, -1], [-1, -1], [-1, -1], [-1, -1]];
    const i0 = this.vtx(...a, ...n, ...U[0], col), i1 = this.vtx(...b, ...n, ...U[1], col), i2 = this.vtx(...c, ...n, ...U[2], col), i3 = this.vtx(...d, ...n, ...U[3], col);
    this.i.push(i0, i1, i2, i0, i2, i3); return this;
  }
  tri(a, b, c, col) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); const i0 = this.vtx(...a, ...n, -1, -1, col), i1 = this.vtx(...b, ...n, -1, -1, col), i2 = this.vtx(...c, ...n, -1, -1, col); this.i.push(i0, i1, i2); return this; }
  // axis aligned box: x,y,z = min corner? -> centered x/z, y = bottom
  box(cx, y, cz, w, h, d, opt = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y0 = y, y1 = y + h; const f = opt.faces || 'tbnsew';
    const tc = opt.top || null;
    if (f.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], opt.uvTop, tc);
    if (f.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    if (f.includes('s')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], opt.uvS);
    if (f.includes('n')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], opt.uvN);
    if (f.includes('e')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], opt.uvE);
    if (f.includes('w')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], opt.uvW);
    return this;
  }
  // chamfered box (soft clay edges)
  cbox(cx, y, cz, w, h, d, ch = 2) {
    const c = Math.min(ch, w / 3, h / 3, d / 3);
    this.box(cx, y + c, cz, w, h - 2 * c, d - 2 * c, { faces: 'ew' }); this.box(cx, y + c, cz, w - 2 * c, h - 2 * c, d, { faces: 'ns' }); this.box(cx, y, cz, w - 2 * c, h, d - 2 * c, { faces: 'tb' });
    const X = [cx - w / 2, cx + w / 2], Y = [y, y + h], Z = [cz - d / 2, cz + d / 2];
    // edge bevels along x
    for (const sy of [0, 1]) for (const sz of [0, 1]) { const yy = Y[sy], zz = Z[sz], dy = sy ? -c : c, dz = sz ? -c : c; const a = [X[0] + c, yy, zz + dz], b = [X[1] - c, yy, zz + dz], e = [X[1] - c, yy + dy, zz], f = [X[0] + c, yy + dy, zz]; this.orientQuad(a, b, e, f, [0, sy ? 1 : -1, sz ? 1 : -1]); }
    for (const sy of [0, 1]) for (const sx of [0, 1]) { const yy = Y[sy], xx = X[sx], dy = sy ? -c : c, dx = sx ? -c : c; const a = [xx + dx, yy, Z[0] + c], b = [xx + dx, yy, Z[1] - c], e = [xx, yy + dy, Z[1] - c], f = [xx, yy + dy, Z[0] + c]; this.orientQuad(a, b, e, f, [sx ? 1 : -1, sy ? 1 : -1, 0]); }
    for (const sx of [0, 1]) for (const sz of [0, 1]) { const xx = X[sx], zz = Z[sz], dx = sx ? -c : c, dz = sz ? -c : c; const a = [xx + dx, Y[0] + c, zz], b = [xx + dx, Y[1] - c, zz], e = [xx, Y[1] - c, zz + dz], f = [xx, Y[0] + c, zz + dz]; this.orientQuad(a, b, e, f, [sx ? 1 : -1, 0, sz ? 1 : -1]); }
    // corners
    for (const sx of [0, 1]) for (const sy of [0, 1]) for (const sz of [0, 1]) { const xx = X[sx], yy = Y[sy], zz = Z[sz], dx = sx ? -c : c, dy = sy ? -c : c, dz = sz ? -c : c; const a = [xx + dx, yy, zz + dz], b = [xx, yy + dy, zz + dz], e = [xx + dx, yy + dy, zz]; this.orientTri(a, b, e, [sx ? 1 : -1, sy ? 1 : -1, sz ? 1 : -1]); }
    return this;
  }
  orientQuad(a, b, c, d, want) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) this.quad(d, c, b, a); else this.quad(a, b, c, d); }
  orientTri(a, b, c, want) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) this.tri(a, c, b); else this.tri(a, b, c); }
  // cylinder along y
  cyl(cx, y, cz, r, h, seg = 12, opt = {}) {
    const r2 = opt.r2 ?? r; const smooth = opt.smooth !== false;
    for (let k = 0; k < seg; k++) {
      const a0 = k / seg * TAU, a1 = (k + 1) / seg * TAU; const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p0 = [cx + c0 * r, y, cz + s0 * r], p1 = [cx + c1 * r, y, cz + s1 * r], p2 = [cx + c1 * r2, y + h, cz + s1 * r2], p3 = [cx + c0 * r2, y + h, cz + s0 * r2];
      const sl = (r - r2) / h;
      if (smooth) { const n0 = norm3([c0, sl, s0]), n1 = norm3([c1, sl, s1]); const i0 = this.vtx(...p0, ...n0), i1 = this.vtx(...p1, ...n1), i2 = this.vtx(...p2, ...n1), i3 = this.vtx(...p3, ...n0); this.i.push(i0, i2, i1, i0, i3, i2); }
      else this.quad(p1, p0, p3, p2);
      if (opt.cap !== false && r2 > 0) { const t = [cx, y + h, cz]; this.tri(t, p2, p3); }
      if (opt.bottom) { const b = [cx, y, cz]; this.tri(b, p0, p1); }
    }
    return this;
  }
  // uv-sphere / ellipsoid
  sphere(cx, cy, cz, rx, ry = rx, rz = rx, seg = 12, rings = 8, opt = {}) {
    const base = this.p.length / 3; const hemi = opt.hemi ? .5 : 1;
    for (let j = 0; j <= rings; j++) { const v = j / rings * hemi, th = v * Math.PI; for (let k = 0; k <= seg; k++) { const ph = k / seg * TAU; const nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.sin(ph); this.vtx(cx + nx * rx, cy + ny * ry, cz + nz * rz, ...norm3([nx / rx, ny / ry, nz / rz])); } }
    for (let j = 0; j < rings; j++) for (let k = 0; k < seg; k++) { const a = base + j * (seg + 1) + k, b = a + seg + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
    return this;
  }
  // flat polygon (xz) extruded to height h
  extrude(poly, y, h, opt = {}) {
    const n = poly.length;
    for (let k = 0; k < n; k++) { const a = poly[k], b = poly[(k + 1) % n]; this.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]); }
    if (opt.top !== false) { const t = poly.map(q => [q[0], y + h, q[1]]); for (let k = 1; k < n - 1; k++) this.tri(t[0], t[k + 1], t[k], opt.topCol); }
    return this;
  }
  // prism roof along x (gable)
  gable(cx, y, cz, w, h, d) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, ym = y + h;
    this.quad([x0, y, z1], [x1, y, z1], [x1, ym, cz], [x0, ym, cz]); this.quad([x1, y, z0], [x0, y, z0], [x0, ym, cz], [x1, ym, cz]);
    this.tri([x0, y, z0], [x0, y, z1], [x0, ym, cz]); this.tri([x1, y, z1], [x1, y, z0], [x1, ym, cz]); return this;
  }
  // flat textured quad lying on ground (y) or standing panel
  decal(cx, y, cz, w, d, uvr, rot = 0) { const c = Math.cos(rot), s = Math.sin(rot); const P = (u, v) => [cx + u * c - v * s, y, cz + u * s + v * c]; this.quad(P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2), [0, 1, 0], uvr); return this; }
  panel(cx, y, cz, w, h, rot, uvr, off = .3) { const c = Math.cos(rot), s = Math.sin(rot); const nx = -s, nz = c; const ox = cx + nx * off, oz = cz + nz * off; const a = [ox - c * w / 2, y, oz - s * w / 2], b = [ox + c * w / 2, y, oz + s * w / 2]; this.quad(a, b, [b[0], y + h, b[2]], [a[0], y + h, a[2]], [nx, 0, nz], uvr); return this; }
  merge(g) {
    const off = this.p.length / 3; const m = this.m;
    for (let k = 0; k < g.p.length; k += 3) {
      let P = [g.p[k], g.p[k + 1], g.p[k + 2]], N = [g.n[k], g.n[k + 1], g.n[k + 2]];
      if (m) { P = M4.apply(m, ...P); N = norm3(M4.applyDir(m, ...N)); }
      this.p.push(P[0], P[1], P[2]); this.n.push(N[0], N[1], N[2]); const A = this.anc || [P[0], P[2]]; this.a.push(A[0], A[1]);
    }
    this.c.push(...g.c); this.uv.push(...g.uv); for (const i of g.i) this.i.push(i + off); return this;
  }
}
function norm3(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }

const R3 = (() => {
  let gl = null, cv = null, W = 1, H = 1, scale = 1, ok = false;
  let P = {}, fbo = {}, tex = {}, quadVAO = null, atlasTex = null, shadowSize = 2048;
  const drawQ = [], glowQ = [];
  let frameMs = 16, qualityLvl = 0, lastFrameT = 0, cam = null;
  const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aCol; layout(location=3) in vec2 aUV; layout(location=4) in vec2 aAnc;
uniform mat4 uModel; uniform mat3 uNorM; uniform mat4 uVP; uniform int uMode; uniform vec4 uCam; uniform vec2 uAnchor; uniform float uAttrAnc;
uniform vec4 uField[8]; uniform int uNF; uniform float uFK; uniform mat4 uLightVP; uniform float uBend; uniform float uWind; uniform float uTime; uniform vec4 uPush[4];
out vec3 vW; out vec3 vN; out vec4 vC; out vec2 vUV; out vec4 vLS;
vec2 shearAt(vec2 p){ vec2 s=vec2(0.); float ws=0.; for(int i=0;i<8;i++){ if(i>=uNF) break; vec2 d=p-uField[i].xy; float w=1./(dot(d,d)*uFK+1.); w=w*w*w; s+=uField[i].zw*w; ws+=w; } return ws>0.? s/ws : vec2(0.); }
void main(){
  vec4 w=uModel*vec4(aPos,1.);
  if(uWind>0.){ float h=max(w.y,0.); vec2 wv=vec2(sin(uTime*1.6+w.x*.04+w.z*.017)+.5*sin(uTime*3.1+w.z*.09), cos(uTime*1.2+w.z*.035))*h*uWind*.09; float flat_=0.;
    for(int i=0;i<4;i++){ if(uPush[i].w<=0.) continue; vec2 dp=w.xz-uPush[i].xz; float dd=length(dp); float k=clamp(1.-dd/uPush[i].w,0.,1.); k=k*k; wv+=dp/max(dd,.01)*k*h*.9; flat_=max(flat_,k); }
    w.xz+=wv; w.y*=1.-flat_*.65; }
  vW=w.xyz; vN=normalize(uNorM*aNor); vC=aCol; vUV=aUV; vLS=uLightVP*w;
  if(uMode==1){ vec2 anc = uAttrAnc>.5 ? (uModel*vec4(aAnc.x,0.,aAnc.y,1.)).xz : uAnchor; vec2 sh=shearAt(anc)*uBend; vec2 sp=w.xz+w.y*sh;
    gl_Position=vec4((sp.x-uCam.x)*uCam.z, -(sp.y-uCam.y)*uCam.w, clamp(.3-w.y/3000.,-1.,1.), 1.); }
  else gl_Position=uVP*w;
}`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW; in vec3 vN; in vec4 vC; in vec2 vUV; in vec4 vLS;
uniform vec4 uTint; uniform vec3 uEmis; uniform sampler2D uAtlas; uniform sampler2DShadow uShadow; uniform float uShadowOn; uniform float uShTex;
uniform vec3 uSky; uniform vec3 uGnd; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uPaper; uniform float uAOy; uniform float uLift; uniform vec3 uPaperCol;
uniform int uNL; uniform vec4 uLP[48]; uniform vec4 uLC[48]; uniform vec4 uLD[48];
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNrm;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; if(n.y<-.85) n=-n;
  vec4 base=vec4(vC.rgb,1.)*uTint; float emi=vC.a;
  if(vUV.x>=0.){ vec4 t=texture(uAtlas,vUV); if(t.a<.35) discard; base.rgb=mix(base.rgb,t.rgb*uTint.rgb,t.a); emi=max(emi, t.a*uShTex*dot(t.rgb,vec3(.333))); }
  float fib=vn(vW*.45)*.55+vn(vW*2.1)*.3+vn(vW*7.)*.15; base.rgb*=1.-uPaper*(fib-.5)*.16;
  if(uLift>0.){ float La=dot(base.rgb,vec3(.3,.59,.11)); vec3 clay=uPaperCol*(.62+.38*clamp(La*1.25,0.,1.)); vec3 tinted=clay*mix(vec3(1.),base.rgb/max(La,.05),.32); base.rgb=mix(base.rgb,tinted,uLift); emi*=1.-uLift*.75; }
  float sh=1.;
  if(uShadowOn>.5){ vec3 lp=vLS.xyz/vLS.w*.5+.5; if(lp.x>0.&&lp.x<1.&&lp.y>0.&&lp.y<1.&&lp.z<1.){ float b=.0012; sh=0.; vec2 ts=vec2(1.)/vec2(textureSize(uShadow,0));
    for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) sh+=texture(uShadow,vec3(lp.xy+vec2(float(i),float(j))*ts*1.4,lp.z-b)); sh/=9.; } }
  vec3 lit=mix(uGnd,uSky,n.y*.5+.5) + uSunCol*max(dot(n,-uSunDir),0.)*sh;
  for(int i=0;i<48;i++){ if(i>=uNL) break; vec3 d=uLP[i].xyz-vW; float dl=length(d); float r=uLP[i].w; if(dl>r) continue; vec3 ld=d/max(dl,.001); float a=1.-dl/r; a=a*a*(1.+a); if(uLD[i].w>0.){ a*=smoothstep(uLD[i].w,uLD[i].w+(1.-uLD[i].w)*.45,dot(-ld,uLD[i].xyz)); if(a<=0.) continue; } float nd=max(dot(n,ld),0.)*.85+.15; lit+=uLC[i].rgb*uLC[i].a*a*nd; }
  if(abs(n.y)<.75) lit*=mix(.5,1.,smoothstep(uAOy,uAOy+22.,vW.y));
  vec3 col=base.rgb*lit + base.rgb*emi*1.6 + uEmis;
  oCol=vec4(col,base.a);
  oNrm=vec4(n*.5+.5, gl_FragCoord.z);
}`;
  const VS_SH = `#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uModel; uniform mat4 uLightVP; void main(){ gl_Position=uLightVP*uModel*vec4(aPos,1.); }`;
  const FS_SH = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(1.); }`;
  const FS_GLOW = `#version 300 es
precision highp float; in vec3 vW; in vec3 vN; in vec4 vC; in vec2 vUV; in vec4 vLS; uniform vec4 uTint; uniform sampler2D uAtlas;
layout(location=0) out vec4 oCol; void main(){ float a=vC.a; if(vUV.x>=0.) a*=texture(uAtlas,vUV).a; oCol=vec4(uTint.rgb*vC.rgb*a*uTint.a,1.); }`;
  const VS_Q = `#version 300 es
layout(location=0) in vec2 aP; out vec2 vU; void main(){ vU=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }`;
  const FS_BRIGHT = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uT; uniform float uTh; out vec4 o;
void main(){ vec3 c=texture(uT,vU).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uTh,uTh+.6,l),1.); }`;
  const FS_BLUR = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uT; uniform vec2 uDir; out vec4 o;
void main(){ vec3 s=texture(uT,vU).rgb*.227027; s+=texture(uT,vU+uDir*1.3846153).rgb*.3162162; s+=texture(uT,vU-uDir*1.3846153).rgb*.3162162; s+=texture(uT,vU+uDir*3.2307692).rgb*.0702702; s+=texture(uT,vU-uDir*3.2307692).rgb*.0702702; o=vec4(s,1.); }`;
  const FS_POST = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uC; uniform sampler2D uN; uniform sampler2D uB; uniform sampler2D uB2; uniform sampler2D uD;
uniform vec2 uPx; uniform float uInk; uniform float uDE; uniform float uBloom; uniform float uVig; uniform float uGrain; uniform float uT; uniform float uExp; uniform float uSat; uniform vec3 uFade; uniform float uFadeA; uniform vec3 uInkCol;
out vec4 o;
float hs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec3 c=texture(uC,vU).rgb; vec4 n0=texture(uN,vU); float d0=texture(uD,vU).r;
  float e=0.;
  for(int k=0;k<4;k++){ vec2 o2= k==0?vec2(uPx.x,0.): k==1?vec2(-uPx.x,0.): k==2?vec2(0.,uPx.y):vec2(0.,-uPx.y);
    vec4 n1=texture(uN,vU+o2); float nd=1.-dot(n0.xyz*2.-1.,n1.xyz*2.-1.); float dd=abs(d0-texture(uD,vU+o2).r)*uDE;
    e=max(e, max(smoothstep(.12,.45,nd)*.7, smoothstep(.6,1.6,dd))); }
  float sk=hs(floor(vU/uPx/3.)*.37); float wob=.55+.45*sin(vU.x*173.+vU.y*91.+sk*2.);
  e*=mix(.55,1.,wob);
  float lum=dot(c,vec3(.299,.587,.114));
  c=mix(c, uInkCol*(.55+.45*min(lum*1.6,1.)), e*uInk);
  c+=texture(uB,vU).rgb*uBloom + texture(uB2,vU).rgb*uBloom*.8;
  c*=uExp; c=c/(1.+c*.32)*1.12;
  float l2=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l2),c,uSat);
  vec2 q=vU-.5; c*=1.-dot(q,q)*uVig;
  float g=hs(vU*vec2(1931.,1277.)+fract(uT)*91.)-.5; float paper=hs(floor(vU/uPx/2.)*.013)-.5;
  c+= (g*uGrain + paper*.018);
  c=mix(c,uFade,uFadeA);
  o=vec4(clamp(c,0.,1.),1.);
}`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s), src.slice(0, 200)); throw new Error('shader'); } return s; }
  function prog(vs, fs) {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); throw new Error('link'); }
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(p, i); const nm = inf.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, inf.name); }
    return { p, u };
  }
  function mkTex(w, h, fmt = 'rgba8', filter) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (fmt === 'depth') { gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); filter = gl.LINEAR; }
    else if (fmt === 'depthplain') { gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); filter = gl.NEAREST; }
    else if (fmt === 'hdr') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = filter || gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  let hdr = false;
  function mkTargets() {
    for (const k in fbo) if (k !== 'shadow') gl.deleteFramebuffer(fbo[k]); for (const k in tex) if (k !== 'shadow') gl.deleteTexture(tex[k]);
    const w = Math.max(1, Math.round(W * scale)), h = Math.max(1, Math.round(H * scale)); R3.rw = w; R3.rh = h;
    tex.col = mkTex(w, h, hdr ? 'hdr' : 'rgba8'); tex.nrm = mkTex(w, h, 'rgba8', gl.NEAREST); tex.dep = mkTex(w, h, 'depthplain');
    fbo.scene = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.scene);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.col, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tex.nrm, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex.dep, 0);
    const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2), bw2 = Math.max(1, w >> 3), bh2 = Math.max(1, h >> 3);
    for (const [k, ww, hh] of [['b1', bw, bh], ['b2', bw, bh], ['c1', bw2, bh2], ['c2', bw2, bh2]]) { tex[k] = mkTex(ww, hh, hdr ? 'hdr' : 'rgba8'); fbo[k] = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[k]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[k], 0); tex[k]._w = ww; tex[k]._h = hh; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function init(canvas, o = {}) {
    cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: !!o.preserve, powerPreference: 'high-performance' });
    if (!gl) return false;
    hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    R3.low = !!o.low; scale = o.low ? .8 : 1; shadowSize = o.low ? 1024 : 2048;
    P.main = prog(VS, FS); P.sh = prog(VS_SH, FS_SH); P.glow = prog(VS, FS_GLOW); P.bright = prog(VS_Q, FS_BRIGHT); P.blur = prog(VS_Q, FS_BLUR); P.post = prog(VS_Q, FS_POST);
    quadVAO = gl.createVertexArray(); gl.bindVertexArray(quadVAO); const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    tex.shadow = mkTex(shadowSize, shadowSize, 'depth'); fbo.shadow = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.shadow); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex.shadow, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    atlasTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    R3.whiteMesh = null; ok = true; resize(); return true;
  }
  function resize(w, h) {
    if (!gl) return; const d = Math.min(window.devicePixelRatio || 1, R3.low ? 1.5 : 2);
    const cw = w || cv.clientWidth || innerWidth, ch = h || cv.clientHeight || innerHeight; W = Math.round(cw * d); H = Math.round(ch * d);
    cv.width = W; cv.height = H; R3.dpr = d; R3.cw = cw; R3.ch = ch; mkTargets();
  }
  function uploadAtlas(canvas) { gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
  function mesh(g) {
    if (!g.i.length) return null;
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const put = (loc, data, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b; };
    const bufs = [put(0, g.p, 3), put(1, g.n, 3), put(2, g.c, 4), put(3, g.uv, 2), put(4, g.a, 2)];
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const big = g.p.length / 3 > 65535; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(g.i) : new Uint16Array(g.i), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let k = 0; k < g.p.length; k += 3) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], g.p[k + a]); mx[a] = Math.max(mx[a], g.p[k + a]); }
    return { vao, n: g.i.length, type: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, bufs, ib, mn, mx };
  }
  function free(m) { if (!m) return; gl.deleteVertexArray(m.vao); m.bufs.forEach(b => gl.deleteBuffer(b)); gl.deleteBuffer(m.ib); }
  // queue a draw.  o: {tint:[r,g,b,a], emis:[r,g,b], anchor:[x,z], attrAnc:bool, noShadow, noCast}
  const ID = M4.id();
  let curLift = 0;
  function draw(m, mat, o) { if (!m) return; o = o || {}; if (curLift && o.lift == null) o = Object.assign({ lift: curLift }, o); drawQ.push({ m, mat: mat || ID, o }); }
  function glow(m, mat, o) { if (!m) return; o = o || {}; if (curLift && o.tint) o = Object.assign({}, o, { tint: [o.tint[0], o.tint[1], o.tint[2], o.tint[3] * (1 - curLift * .8)] }); glowQ.push({ m, mat: mat || ID, o }); }
  const nm = new Float32Array(9);
  function setDrawU(pr, d, sc) {
    gl.uniformMatrix4fv(pr.u.uModel, false, d.mat);
    if (pr.u.uNorM) { M4.normalMat(d.mat, nm); gl.uniformMatrix3fv(pr.u.uNorM, false, nm); }
    const o = d.o; if (pr.u.uTint) gl.uniform4fv(pr.u.uTint, o.tint || [1, 1, 1, 1]);
    if (pr.u.uEmis) gl.uniform3fv(pr.u.uEmis, o.emis || [0, 0, 0]);
    if (pr.u.uAttrAnc != null) { gl.uniform1f(pr.u.uAttrAnc, o.attrAnc ? 1 : 0); gl.uniform2f(pr.u.uAnchor, o.anchor ? o.anchor[0] : d.mat[12], o.anchor ? o.anchor[1] : d.mat[14]); }
    if (pr.u.uShTex) gl.uniform1f(pr.u.uShTex, o.texGlow || 0);
    if (pr.u.uBend) gl.uniform1f(pr.u.uBend, o.bend ?? 1);
    if (pr.u.uWind) gl.uniform1f(pr.u.uWind, o.wind || 0);
    if (pr.u.uLift) gl.uniform1f(pr.u.uLift, o.lift || 0);
  }
  const pushArr = new Float32Array(16);
  function camU(pr, sc) {
    const c = sc.cam; gl.uniform1i(pr.u.uMode, c.mode === 'field' ? 1 : 0);
    if (pr.u.uTime) gl.uniform1f(pr.u.uTime, sc.time || performance.now() / 1000);
    if (pr.u.uPush) { pushArr.fill(0); (sc.push || []).slice(0, 4).forEach((q, i) => pushArr.set([q[0], 0, q[1], q[2] || 30], i * 4)); gl.uniform4fv(pr.u.uPush, pushArr); }
    if (c.mode === 'field') { gl.uniform4f(pr.u.uCam, c.x, c.z, 2 * c.zoom / R3.cw, 2 * c.zoom / R3.ch); const F = sc.field || []; const arr = new Float32Array(32); F.slice(0, 8).forEach((f, i) => arr.set(f, i * 4)); gl.uniform4fv(pr.u.uField, arr); gl.uniform1i(pr.u.uNF, Math.min(8, F.length)); gl.uniform1f(pr.u.uFK, sc.fieldK || 1e-5); }
    else gl.uniformMatrix4fv(pr.u.uVP, false, c.vp);
    if (pr.u.uLightVP) gl.uniformMatrix4fv(pr.u.uLightVP, false, sc._lvp || ID);
  }
  // camera helpers
  // scenes are laid out for 16:9; narrower screens (iPad 4:3) zoom out instead of cutting off the sides (o.keep = exact size)
  function orthoCam(o) { // {target:[x,y,z], yaw, pitch, size(half-height), dist}
    const t = o.target, d = o.dist || 3000, yaw = o.yaw ?? .785, pitch = o.pitch ?? .615;
    const e = [t[0] + Math.sin(yaw) * Math.cos(pitch) * d, t[1] + Math.sin(pitch) * d, t[2] + Math.cos(yaw) * Math.cos(pitch) * d];
    const aspect = R3.cw / R3.ch; const hh = o.keep ? o.size : Math.max(o.size, o.size * (16 / 9) / aspect), hw = hh * aspect; const v = M4.lookAt(e, t, [0, 1, 0]); const p = M4.ortho(-hw, hw, -hh, hh, 10, d * 2);
    return { mode: 'ortho', vp: M4.mul(p, v), eye: e, near: 10, far: d * 2, size: hh, t, yaw, pitch };
  }
  // perspective camera (chase cams). Uses the same matrix path as 'ortho'.
  function perspCam(o) { // {eye:[x,y,z], target:[x,y,z], fov(rad), near, far}
    const n = o.near || 10, f = o.far || 6000; const v = M4.lookAt(o.eye, o.target, o.up || [0, 1, 0]); const p = M4.persp(o.fov || .9, R3.cw / R3.ch, n, f);
    return { mode: 'ortho', persp: true, vp: M4.mul(p, v), eye: o.eye, near: n, far: f, t: o.target };
  }
  // GTA-2 style: camera straight above, vanishing point in the screen centre. Same x/z/zoom (px per unit on the ground) as the old field camera.
  function topCam(o) { const fov = o.fov || .95; const H = R3.ch / (2 * o.zoom * Math.tan(fov / 2)); const c = perspCam({ eye: [o.x, H, o.z + .001], target: [o.x, 0, o.z], up: [0, 0, -1], fov, near: Math.max(40, H * .2), far: H + 400 }); return Object.assign(c, { x: o.x, z: o.z, zoom: o.zoom, top: true, H }); }
  // screen (css px of the canvas) -> point on the horizontal plane y=py, for pointer aiming
  function unproject(sx, sy, py = 0) {
    const c = cam || R3.lastCam; if (!c || c.mode === 'field') return null; const iv = c._iv || (c._iv = M4.inv(c.vp));
    const nx = sx / R3.cw * 2 - 1, ny = 1 - sy / R3.ch * 2; const P = (z) => { const x = iv[0] * nx + iv[4] * ny + iv[8] * z + iv[12], y = iv[1] * nx + iv[5] * ny + iv[9] * z + iv[13], zz = iv[2] * nx + iv[6] * ny + iv[10] * z + iv[14], w = iv[3] * nx + iv[7] * ny + iv[11] * z + iv[15]; return [x / w, y / w, zz / w]; };
    const a = P(-1), b = P(1); const dy = b[1] - a[1]; if (Math.abs(dy) < 1e-6) return null; const k = (py - a[1]) / dy; return [a[0] + (b[0] - a[0]) * k, py, a[2] + (b[2] - a[2]) * k];
  }
  function frame(sc) {
    if (!ok) return; const t0 = performance.now(); cam = sc.cam; R3.scene = sc;
    // light matrix
    const sd = norm3(sc.sunDir || [-.4, -1, -.3]); const C = sc.shadowCenter || [1200, 0, 750], R = sc.shadowR || 1500;
    const le = [C[0] - sd[0] * 3000, C[1] - sd[1] * 3000, C[2] - sd[2] * 3000]; const lv = M4.lookAt(le, C, Math.abs(sd[1]) > .99 ? [0, 0, 1] : [0, 1, 0]); sc._lvp = M4.mul(M4.ortho(-R, R, -R, R, 100, 6500), lv);
    const shadowOn = sc.shadows !== false && (sc.sunCol || [0, 0, 0]).some(v => v > .02);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    if (shadowOn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.shadow); gl.viewport(0, 0, shadowSize, shadowSize); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.sh.p); gl.uniformMatrix4fv(P.sh.u.uLightVP, false, sc._lvp);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
      for (const d of drawQ) { if (d.o.noCast) continue; gl.uniformMatrix4fv(P.sh.u.uModel, false, d.mat); gl.bindVertexArray(d.m.vao); gl.drawElements(gl.TRIANGLES, d.m.n, d.m.type, 0); }
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    // scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.scene); gl.viewport(0, 0, R3.rw, R3.rh); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    const bg = sc.bg || [0, 0, 0]; gl.clearBufferfv(gl.COLOR, 0, [bg[0], bg[1], bg[2], 1]); gl.clearBufferfv(gl.COLOR, 1, [.5, 1, .5, 1]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
    const pr = P.main; gl.useProgram(pr.p); camU(pr, sc);
    gl.uniform3fv(pr.u.uSky, sc.sky || [.2, .2, .25]); gl.uniform3fv(pr.u.uGnd, sc.gnd || [.08, .08, .1]); gl.uniform3fv(pr.u.uSunDir, sd); gl.uniform3fv(pr.u.uSunCol, sc.sunCol || [0, 0, 0]); gl.uniform1f(pr.u.uPaper, sc.paper ?? 1); if (pr.u.uPaperCol) gl.uniform3fv(pr.u.uPaperCol, sc.paperCol || [.93, .91, .87]); gl.uniform1f(pr.u.uAOy, sc.aoY ?? 0);
    gl.uniform1f(pr.u.uShadowOn, shadowOn ? 1 : 0);
    const L = (sc.lights || []).slice(0, 48); const lp = new Float32Array(192), lc = new Float32Array(192), ld = new Float32Array(192);
    L.forEach((l, i) => { lp.set([l.x, l.y, l.z, l.r], i * 4); lc.set([l.c[0], l.c[1], l.c[2], l.i ?? 1], i * 4); if (l.dir) { const q = Math.hypot(...l.dir) || 1; ld.set([l.dir[0] / q, l.dir[1] / q, l.dir[2] / q, l.cut ?? .7], i * 4); } });
    gl.uniform1i(pr.u.uNL, L.length); gl.uniform4fv(pr.u.uLP, lp); gl.uniform4fv(pr.u.uLC, lc); gl.uniform4fv(pr.u.uLD, ld);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.uniform1i(pr.u.uAtlas, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.shadow); gl.uniform1i(pr.u.uShadow, 1);
    const trans = [];
    for (const d of drawQ) { if (d.o.tint && d.o.tint[3] < .999) { trans.push(d); continue; } setDrawU(pr, d, sc); gl.bindVertexArray(d.m.vao); gl.drawElements(gl.TRIANGLES, d.m.n, d.m.type, 0); }
    if (trans.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); for (const d of trans) { setDrawU(pr, d, sc); gl.bindVertexArray(d.m.vao); gl.drawElements(gl.TRIANGLES, d.m.n, d.m.type, 0); } gl.depthMask(true); gl.disable(gl.BLEND); }
    // glow (additive, no depth write, only color attachment)
    if (glowQ.length) {
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      const pg = P.glow; gl.useProgram(pg.p); camU(pg, sc); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.uniform1i(pg.u.uAtlas, 0);
      for (const d of glowQ) { setDrawU(pg, d, sc); gl.bindVertexArray(d.m.vao); gl.drawElements(gl.TRIANGLES, d.m.n, d.m.type, 0); }
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null); drawQ.length = 0; glowQ.length = 0;
    // post
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quadVAO);
    const pass = (pp, target, w, h, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, w, h); gl.useProgram(pp.p); set(pp.u); gl.drawArrays(gl.TRIANGLES, 0, 6); };
    const bindT = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
    const bloom = sc.bloom ?? .9;
    pass(P.bright, fbo.b1, tex.b1._w, tex.b1._h, u => { bindT(0, tex.col, u.uT); gl.uniform1f(u.uTh, sc.bloomTh ?? .75); });
    for (let k = 0; k < 2; k++) { pass(P.blur, fbo.b2, tex.b2._w, tex.b2._h, u => { bindT(0, tex.b1, u.uT); gl.uniform2f(u.uDir, 1.6 / tex.b1._w, 0); }); pass(P.blur, fbo.b1, tex.b1._w, tex.b1._h, u => { bindT(0, tex.b2, u.uT); gl.uniform2f(u.uDir, 0, 1.6 / tex.b1._h); }); }
    pass(P.blur, fbo.c1, tex.c1._w, tex.c1._h, u => { bindT(0, tex.b1, u.uT); gl.uniform2f(u.uDir, 2 / tex.b1._w, 0); });
    pass(P.blur, fbo.c2, tex.c2._w, tex.c2._h, u => { bindT(0, tex.c1, u.uT); gl.uniform2f(u.uDir, 0, 2 / tex.c1._h); });
    pass(P.blur, fbo.c1, tex.c1._w, tex.c1._h, u => { bindT(0, tex.c2, u.uT); gl.uniform2f(u.uDir, 3 / tex.c2._w, 0); });
    pass(P.blur, fbo.c2, tex.c2._w, tex.c2._h, u => { bindT(0, tex.c1, u.uT); gl.uniform2f(u.uDir, 0, 3 / tex.c1._h); });
    pass(P.post, null, W, H, u => {
      bindT(0, tex.col, u.uC); bindT(1, tex.nrm, u.uN); bindT(2, tex.b1, u.uB); bindT(3, tex.c2, u.uB2); bindT(4, tex.dep, u.uD);
      gl.uniform2f(u.uPx, 1 / R3.rw * (sc.inkW || 1), 1 / R3.rh * (sc.inkW || 1)); gl.uniform1f(u.uInk, sc.ink ?? .8); gl.uniform1f(u.uBloom, bloom); gl.uniform1f(u.uVig, sc.vig ?? 1.1);
      gl.uniform1f(u.uGrain, sc.grain ?? .045); gl.uniform1f(u.uT, performance.now() / 1000); gl.uniform1f(u.uExp, sc.exposure ?? 1); gl.uniform1f(u.uSat, sc.sat ?? 1);
      gl.uniform3fv(u.uFade, sc.fade || [0, 0, 0]); gl.uniform1f(u.uFadeA, sc.fadeA || 0); gl.uniform3fv(u.uInkCol, sc.inkCol || [.05, .05, .07]);
      // depth-edge sensitivity: depth buffer spans the camera range; convert to ~world units
      const range = cam.mode === 'field' ? 6000 : (cam.far - cam.near); gl.uniform1f(u.uDE, range / (sc.edgeUnits || 14));
    });
    gl.bindVertexArray(null);
    const dt = performance.now() - t0; frameMs = frameMs * .95 + dt * .05;
  }
  // world -> css px for current camera (for 2D overlay labels)
  function project(x, y, z, anchor) {
    const c = cam || R3.lastCam; if (!c) return [0, 0];
    if (c.mode === 'field') {
      const sc = R3.scene || {}; const a = anchor || [x, z]; const s = shearAt(a[0], a[1], sc.field || [], sc.fieldK || 1e-5);
      const sx = x + y * s[0], sz = z + y * s[1]; return [(sx - c.x) * c.zoom + R3.cw / 2, (sz - c.z) * c.zoom + R3.ch / 2];
    }
    const m = c.vp; const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Wc = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(X / Wc * .5 + .5) * R3.cw, (1 - (Y / Wc * .5 + .5)) * R3.ch];
  }
  function shearAt(x, z, F, K) { let sx = 0, sz = 0, ws = 0; for (const f of F.slice(0, 8)) { const dx = x - f[0], dz = z - f[1]; let w = 1 / ((dx * dx + dz * dz) * K + 1); w = w * w * w; sx += f[2] * w; sz += f[3] * w; ws += w; } return ws > 0 ? [sx / ws, sz / ws] : [0, 0]; }
  return { init, resize, mesh, free, draw, glow, frame, project, orthoCam, perspCam, topCam, unproject, uploadAtlas, shearAt, get ok() { return ok; }, get gl() { return gl; }, get frameMs() { return frameMs; }, setScale(s) { scale = s; mkTargets(); }, setLift(v) { curLift = v; }, get scale() { return scale; } };
})();
