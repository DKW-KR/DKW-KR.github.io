// 한옥을 짓는 도구. 길이 단위는 1m이고, 건물의 앞은 +z 쪽이다.
import * as T from '/preview/shared/vendor/three.js';

export const C = {
  tile: '#46577A', tileDark: '#374763', cream: '#F1DFB8', wood: '#C98A4B', woodDark: '#8A5528', plaster: '#F3E6C8', red: '#A8432F',
  stone: '#CDB896', gold: '#E9B23C', navy: '#2A4672', ink: '#2B1D12', green: '#5F8A4E', white: '#FBF6E9',
};
export const rnd = (seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; })(20261223);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;

/* 점을 돌려주는 함수로 곡면을 만든다. fn(u, v) → [x, y, z]. 숫자 배열만 담은 가벼운 모양을 돌려준다. */
export function grid(nu, nv, fn, uvs = 1) {
  const w = nu + 1, N = w * (nv + 1), p = new Float32Array(N * 3), n = new Float32Array(N * 3), u = new Float32Array(N * 2), i = new Uint32Array(nu * nv * 6); let k = 0;
  for (let y = 0; y <= nv; y++) for (let x = 0; x <= nu; x++, k++) { const q = fn(x / nu, y / nv); p[k * 3] = q[0]; p[k * 3 + 1] = q[1]; p[k * 3 + 2] = q[2]; u[k * 2] = x / nu * uvs; u[k * 2 + 1] = y / nv * uvs; }
  k = 0; for (let y = 0; y < nv; y++) for (let x = 0; x < nu; x++) { const a = y * w + x, d = a + w + 1; i[k++] = a; i[k++] = a + 1; i[k++] = d; i[k++] = a; i[k++] = d; i[k++] = a + w; }
  for (k = 0; k < i.length; k += 3) { const a = i[k] * 3, b = i[k + 1] * 3, c = i[k + 2] * 3, x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[c] - p[a], y2 = p[c + 1] - p[a + 1], z2 = p[c + 2] - p[a + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; for (const o of [a, b, c]) { n[o] += nx; n[o + 1] += ny; n[o + 2] += nz; } }
  for (k = 0; k < n.length; k += 3) { const l = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1; n[k] /= l; n[k + 1] /= l; n[k + 2] /= l; }
  return { p, n, u, i, userData: {} };
}
/* 여러 모양을 하나로 잇는다 */
export function join(list) {
  let v = 0, t = 0; for (const g of list) { v += g.p.length / 3; t += g.i.length; }
  const o = { p: new Float32Array(v * 3), n: new Float32Array(v * 3), u: new Float32Array(v * 2), i: new Uint32Array(t), userData: {} }; if (list[0]?.c) o.c = new Float32Array(v * 3);
  v = t = 0; for (const g of list) { o.p.set(g.p, v * 3); o.n.set(g.n, v * 3); o.u.set(g.u, v * 2); if (o.c) o.c.set(g.c, v * 3); for (let k = 0; k < g.i.length; k++) o.i[t + k] = g.i[k] + v; v += g.p.length / 3; t += g.i.length; } return o;
}
/* 결이 긴 쪽을 따라가도록 무늬 좌표를 맞춘 상자 */
export function boxGeo(w, h, d, s = 1.6, fit) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
  if (!fit) [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, b], f) => {
    const o = (f * .37 + w * .13 + d * .29) % 1;
    for (let k = f * 4; k < f * 4 + 4; k++) { const x = uv.getX(k) * a / s, y = uv.getY(k) * b / s; a > b ? uv.setXY(k, y + o, x + o) : uv.setXY(k, x + o, y + o); }
  });
  return g;
}

const tints = {}, tint = c => tints[c] ??= new T.Color(c);
function moveGeo(g, e) { // 자리와 방향을 옮긴다. 크기는 모든 방향으로 같게만 바꾼다.
  const { p, n } = g, s = 1 / Math.hypot(e[0], e[1], e[2]);
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], a = n[i], b = n[i + 1], c = n[i + 2]; p[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; n[i] = (e[0] * a + e[4] * b + e[8] * c) * s; n[i + 1] = (e[1] * a + e[5] * b + e[9] * c) * s; n[i + 2] = (e[2] * a + e[6] * b + e[10] * c) * s; }
}
/* 재질별로 모아 한 번에 그린다. 그리는 횟수를 줄여야 휴대전화에서도 부드럽다. */
export class Builder {
  constructor() { this.parts = {}; this.stack = [new T.Matrix4()]; this.boxes = []; this.rounds = []; this.extra = []; }
  get m() { return this.stack[this.stack.length - 1]; }
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry || 0, rz)), new T.Vector3(s, s, s));
    this.stack.push(this.m.clone().multiply(m)); fn(this); this.stack.pop(); return this;
  }
  add(geo, mat = 'paint', color = '#fff', jitter = .03) {
    if (geo.attributes) { const t = geo.attributes, N = t.position.count; geo = { p: t.position.array, n: t.normal.array, u: t.uv.array, i: geo.index ? geo.index.array : Uint32Array.from({ length: N }, (_, k) => k), userData: geo.userData }; }
    const c = tint(color), k = 1 + (rnd() - .5) * 2 * jitter, N = geo.p.length / 3, a = geo.c = new Float32Array(N * 3), f = geo.userData.shade;
    for (let i = 0; i < N; i++) { const q = f ? k * f(i, geo) : k; a[i * 3] = c.r * q; a[i * 3 + 1] = c.g * q; a[i * 3 + 2] = c.b * q; }
    moveGeo(geo, this.m.elements); (this.parts[mat] ??= []).push(geo); return this;
  }
  /* 한 번 만들어 둔 모양을 다른 자리에 복사한다 */
  stamp(proto, x, z, ry, s) { this.at(x, 0, z, ry, () => { for (const [mat, g] of Object.entries(proto)) { const q = { p: g.p.slice(), n: g.n.slice(), u: g.u, c: g.c, i: g.i, userData: {} }; moveGeo(q, this.m.elements); (this.parts[mat] ??= []).push(q); } }, 0, 0, s); return this; }
  proto(fn) { const keep = [this.parts, this.stack, this.rounds, this.boxes]; this.parts = {}; this.stack = [new T.Matrix4()]; this.rounds = []; this.boxes = []; fn(); const o = Object.fromEntries(Object.entries(this.parts).map(([k, l]) => [k, join(l)])); [this.parts, this.stack, this.rounds, this.boxes] = keep; return o; }
  box(w, h, d, x, y, z, color = C.wood, mat = 'wood', ry = 0, rz = 0, rx = 0) {
    const g = boxGeo(w, h, d, mat === 'stone' ? 2.6 : 1.6); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y + (rz || rx ? 0 : h / 2), z); return this.add(g, mat, color);
  }
  cyl(r1, r2, h, x, y, z, color = C.wood, mat = 'wood', seg = 10, rx = 0, rz = 0) { const g = new T.CylinderGeometry(r1, r2, h, seg); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y + (rx || rz ? 0 : h / 2), z); return this.add(g, mat, color); }
  ball(r, x, y, z, color, sx = 1, sy = 1, sz = 1, seg = 12) { const g = new T.SphereGeometry(r, seg, Math.max(6, seg * .7 | 0)); g.scale(sx, sy, sz); g.translate(x, y, z); return this.add(g, 'paint', color); }
  /* 길을 막는 자리. 지금 좌표계 기준 사각형 */
  block(w, d, x = 0, z = 0, h = 6) { const p = new T.Vector3(x, 0, z).applyMatrix4(this.m), e = new T.Euler().setFromRotationMatrix(this.m, 'YXZ'); this.boxes.push({ x: p.x, z: p.z, w: w / 2, d: d / 2, ry: e.y, h }); return this; }
  round(r, x = 0, z = 0, h = 2) { const p = new T.Vector3(x, 0, z).applyMatrix4(this.m); this.rounds.push({ x: p.x, z: p.z, r, h }); return this; }
  mesh(mats, into, data) {
    for (const [k, list] of Object.entries(this.parts)) {
      const q = join(list), geo = new T.BufferGeometry(); for (const [name, arr, d] of [['position', q.p, 3], ['normal', q.n, 3], ['uv', q.u, 2], ['color', q.c, 3]]) geo.setAttribute(name, new T.BufferAttribute(arr, d)); geo.setIndex(new T.BufferAttribute(q.i, 1)); const m = new T.Mesh(geo, mats[k]); m.castShadow = k !== 'glow'; m.receiveShadow = true; m.matrixAutoUpdate = false; if (data) m.userData = data; into.add(m);
    }
    for (const o of this.extra) { if (data) o.traverse(c => { c.userData = { ...c.userData, ...data }; }); into.add(o); }
    this.parts = {}; this.extra = []; return this;
  }
}

/* 휘어진 각목. 용마루와 추녀마루에 쓴다. */
export function beam(pts, w, h) {
  const n = pts.length - 1, side = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; });
  const cs = [[-1, 0], [-1, .75], [-.55, 1], [.55, 1], [1, .75], [1, 0]];
  const strips = cs.slice(0, -1).map((c, k) => grid(1, n, (u, v) => { const i = Math.round(v * n), q = u ? cs[k + 1] : c, p = pts[i]; return [p[0] + side[i][0] * q[0] * w / 2, p[1] + q[1] * h, p[2] + side[i][1] * q[0] * w / 2]; }));
  for (const e of [0, n]) strips.push(grid(1, 1, (u, v) => { const q = (u ? 1 : -1) * (e ? -1 : 1), p = pts[e]; return [p[0] + side[e][0] * q * w / 2 * (v ? .6 : 1), p[1] + v * h, p[2] + side[e][1] * q * w / 2 * (v ? .6 : 1)]; }));
  return join(strips);
}

/* 팔작지붕. a·b는 처마 끝까지의 반 길이, g는 용마루 반 길이 */
export function roof(B, { a, b, H = 2.3, g = a - 1.9, vg = .52, lift = .55, y = 0, color = C.tile, step = .44, rafters = true, wall }) {
  const L = v => v < vg ? lerp(a, g, v / vg) : g;
  const Y = (v, t) => y + H * (.62 * v + .38 * v * v) + lift * Math.abs(t) ** 3 * (1 - Math.min(1, v / vg)) ** 1.6 + .16 * Math.abs(t) ** 3 * v * v;
  const F = (x, v, s) => [x, Y(v, x / L(v)), b * (1 - v) * s], S = (z, v, s) => [L(v) * s, Y(v, z / (b * (1 - v))), z];
  const shade = i => .93 + .07 * Math.sin(i * 1.7);
  for (const s of [1, -1]) {
    const front = grid(18, 9, (u, v) => F(lerp(-1, 1, s > 0 ? u : 1 - u) * L(v), v, s), 6); front.userData.shade = shade; B.add(front, 'paint', C.tileDark);
    const side = grid(12, 5, (u, v) => S(lerp(1, -1, s > 0 ? u : 1 - u) * b * (1 - v * vg), v * vg, s), 4); side.userData.shade = shade; B.add(side, 'paint', C.tileDark);
    // 처마 밑면과 두께
    B.add(grid(14, 3, (u, v) => { const p = F(lerp(1, -1, s > 0 ? u : 1 - u) * L(v * vg), v * vg, s); p[1] -= .2; return p; }, 4), 'wood', '#A86E3A');
    B.add(grid(10, 3, (u, v) => { const p = S(lerp(-1, 1, s > 0 ? u : 1 - u) * b * (1 - v * vg), v * vg, s); p[1] -= .2; return p; }, 4), 'wood', '#A86E3A');
    B.add(grid(18, 1, (u, v) => { const p = F(lerp(-1, 1, s > 0 ? u : 1 - u) * a, 0, s); p[1] -= .2 * (1 - v); return p; }), 'wood', C.woodDark);
    B.add(grid(12, 1, (u, v) => { const p = S(lerp(1, -1, s > 0 ? u : 1 - u) * b, 0, s); p[1] -= .2 * (1 - v); return p; }), 'wood', C.woodDark);
    // 기와 골
    const tube = (P, ax) => {
      const N = 6, r = .1, cream = P(0), up = P(.02), dy = up[1] - cream[1], out = ax ? Math.abs(cream[0] - up[0]) : Math.abs(cream[2] - up[2]), l = Math.hypot(dy, out) || 1, ny = out / l, no = dy / l;
      const geo = grid(3, N, (u, v) => { const p = P(v), t = Math.PI * u, c = Math.cos(t) * r * (ax ? 1 : -1) * s, k = Math.sin(t) * r * 1.15; ax ? p[2] += c : p[0] += c; p[1] += k * ny; p[ax ? 0 : 2] += k * no * s; return p; });
      B.add(geo, 'paint', color, .07);
      const cap = new T.CircleGeometry(r * 1.18, 10); if (ax) cap.rotateY(s * Math.PI / 2); else if (s < 0) cap.rotateY(Math.PI);
      cap.translate(cream[0] + (ax ? s * .03 : 0), cream[1] + .03, cream[2] + (ax ? 0 : s * .03)); B.add(cap, 'paint', C.cream);
    };
    const n = Math.round((a - .16) / step), k = (a - .16) / n;
    for (let i = -n; i <= n; i++) { const x = i * k, vm = Math.abs(x) <= g ? 1 : vg * (a - Math.abs(x)) / (a - g); if (vm > .05) tube(v => F(x, v * vm * .985, s), 0); }
    const m = Math.round((b - .16) / step), q = (b - .16) / m;
    for (let i = -m; i <= m; i++) { const z = i * q, vm = Math.min(vg, 1 - Math.abs(z) / b); if (vm > .05) tube(v => S(z, v * vm * .985, s), 1); }
    // 합각
    const gx = (g - .18) * s, zz = b * (1 - vg), tri = new T.BufferGeometry(), y0 = Y(vg, 0), y1 = Y(1, 0) - .05;
    tri.setAttribute('position', new T.Float32BufferAttribute([gx, y0, zz * s, gx, y0, -zz * s, gx, y1, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 1, 1], 2)); tri.computeVertexNormals(); B.add(tri, 'wood', '#B98149');
    // 추녀마루와 내림마루
    for (const e of [1, -1]) {
      const hip = [...Array(7)].map((_, i) => { const v = vg * i / 6, p = F(L(v) * s, v, e); return [p[0], p[1] - .02, p[2]]; });
      B.add(beam(hip, .3, .3), 'paint', color); const c = hip[0]; B.ball(.17, c[0] + s * .04, c[1] + .15, c[2] + e * .04, C.cream, 1, 1, 1, 8);
      const down = [...Array(4)].map((_, i) => { const v = lerp(vg, .97, i / 3), p = F(g * s, v, e); return [p[0] - s * .05, p[1] - .02, p[2]]; });
      B.add(beam(down, .26, .28), 'paint', color); const d = down[0]; B.ball(.14, d[0], d[1] + .14, d[2] + e * .05, C.cream, 1, 1, 1, 8);
    }
  }
  const top = [...Array(11)].map((_, i) => { const t = i / 5 - 1; return [t * (g + .12), Y(1, t) - .08, 0]; });
  B.add(beam(top, .36, .44), 'paint', color); B.add(beam(top.map(p => [p[0], p[1] + .4, 0]), .24, .12), 'paint', C.tileDark);
  for (const s of [1, -1]) B.ball(.23, s * (g + .16), Y(1, 1) + .16, 0, C.cream, .7, 1, 1, 10);
  // 서까래
  if (rafters && wall) {
    const raf = (x0, z0, x1, z1, y0, y1) => { const l = Math.hypot(x1 - x0, y1 - y0, z1 - z0), g = new T.CylinderGeometry(.075, .075, l, 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x1 - x0, y1 - y0, z1 - z0).divideScalar(l))); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); B.add(g, 'wood', '#D9A263'); };
    for (const s of [1, -1]) {
      for (let x = -a + .7; x <= a - .69; x += (2 * a - 1.4) / Math.round((2 * a - 1.4) / .56)) { const v = 1 - (wall.d / 2) / b, f = .07, xi = clamp(x, -L(v), L(v)); raf(x, s * b * (1 - f), xi, s * wall.d / 2, F(x * L(f) / a, f, s)[1] - .3, F(xi * .98, v, s)[1] - .3); }
      for (let z = -b + .7; z <= b - .69; z += (2 * b - 1.4) / Math.round((2 * b - 1.4) / .56)) { const v = vg * (a - wall.w / 2) / (a - g), f = .05, zi = clamp(z, -b * (1 - v), b * (1 - v)); raf(s * L(f), z * (1 - f), s * wall.w / 2, zi, S(z * (1 - f), f, s)[1] - .3, S(zi * .98, v, s)[1] - .3); }
    }
  }
  return { Y, L };
}

/* 한옥 한 채. bays: 칸마다 door(문), open(트임), wall(벽) */
export function hanok(B, { w = 8, d = 5, h = 2.9, base = .6, bays = ['door', 'door', 'door'], post = C.wood, over = 1.25, H = 2.3, back = true, sides = true, roofColor, steps = true, solid = true }) {
  const n = bays.length, bw = w / n, z0 = d / 2;
  B.box(w + 1.5, base, d + 1.5, 0, 0, 0, C.stone, 'stone');
  if (steps) for (let i = 0; i < 2; i++) B.box(Math.min(3, w * .4), base * (1 - (i + 1) / 3), .42, 0, 0, z0 + .75 + .21 + i * .42, '#DCCBA8', 'stone');
  B.at(0, base, 0, 0, () => {
    B.box(w, .12, d, 0, 0, 0, '#D9A263');
    const posts = []; for (let i = 0; i <= n; i++) posts.push([-w / 2 + i * bw, z0], [-w / 2 + i * bw, -z0]);
    for (const [x, z] of posts) { B.cyl(.26, .32, .22, x, 0, z, '#D8C8A8', 'paint', 8); B.cyl(.16, .18, h - .1, x, .1, z, post); }
    for (const s of [1, -1]) { B.box(w + .5, .28, .24, 0, h - .1, s * z0, '#B97A3E'); B.box(w, .16, .18, 0, h - .62, s * z0, '#C68747'); B.box(.24, .28, d + .5, s * w / 2, h - .1, 0, '#B97A3E'); }
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .5) * bw, k = bays[i];
      if (k === 'open') continue;
      B.box(bw - .3, .34, .08, x, h - .46, z0, C.plaster, 'paint');
      if (k === 'door') { const m = Math.max(2, Math.round(bw / 1.1)), pw = (bw - .34) / m; for (let j = 0; j < m; j++) { const g = boxGeo(pw - .04, h - .82, .07, 1, true); g.translate(x - (bw - .34) / 2 + pw * (j + .5), .16 + (h - .82) / 2, z0); B.add(g, 'door', '#fff'); } }
      else { B.box(bw - .3, .8, .14, x, .1, z0, C.stone, 'stone'); B.box(bw - .3, h - 1.55, .1, x, .9, z0, C.plaster, 'paint'); }
    }
    if (back) { B.box(w - .2, h - .2, .1, 0, .1, -z0, C.plaster, 'paint'); B.box(w - .2, .8, .16, 0, .1, -z0, C.stone, 'stone'); for (let i = 1; i < n; i++) B.box(.14, h, .16, -w / 2 + i * bw, 0, -z0); }
    if (sides) for (const s of [1, -1]) { B.box(.1, h - .2, d - .2, s * w / 2, .1, 0, C.plaster, 'paint'); B.box(.16, .8, d - .2, s * w / 2, .1, 0, C.stone, 'stone'); B.box(.16, h, .14, s * w / 2, 0, 0); B.box(.16, .14, d, s * w / 2, 1.7, 0); }
    roof(B, { a: w / 2 + over, b: d / 2 + over, H, y: h + .18, color: roofColor, wall: { w, d } });
  });
  if (solid) B.block(w + 1.5, d + 1.5, 0, 0, base + h + H);
  return { eave: base + h + .18, front: d / 2 + over };
}

/* 기와를 얹은 담장 */
export function wallLine(B, x1, z1, x2, z2, h = 1.35) {
  const l = Math.hypot(x2 - x1, z2 - z1), ry = -Math.atan2(z2 - z1, x2 - x1);
  B.at((x1 + x2) / 2, 0, (z1 + z2) / 2, ry, () => {
    B.box(l, h, .5, 0, 0, 0, '#fff', 'stone'); B.block(l, .5, 0, 0, h);
    for (const s of [1, -1]) {
      B.add(grid(1, 1, (u, v) => [lerp(-1, 1, s > 0 ? u : 1 - u) * (l / 2 + .08), h + .02 + v * .34, s * (.5 - v * .46)], 4), 'paint', C.tileDark);
      const n = Math.max(2, Math.round(l / .42));
      for (let i = 0; i < n; i++) { const x = -l / 2 + (i + .5) * l / n; B.add(grid(2, 1, (u, v) => { const t = Math.PI * u; return [x - Math.cos(t) * .09 * s, h + .03 + v * .34 + Math.sin(t) * .09, s * (.53 - v * .46)]; }), 'paint', C.tile, .07); const c = new T.CircleGeometry(.1, 8); if (s < 0) c.rotateY(Math.PI); c.translate(x, h + .06, s * .55); B.add(c, 'paint', C.cream); }
    }
    B.box(l + .16, .16, .24, 0, h + .3, 0, C.tile, 'paint');
  });
}

/* 글자를 쓴 판. 글꼴이 준비된 뒤에 불러야 한다. */
export const textJobs = [];
export function textTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = false;
  textJobs.push(t.userData = { meshes: [], run() { draw(c.getContext('2d'), w, h); t.needsUpdate = true; for (const m of this.meshes) m.visible = true; } }); return t;
}
export function fitText(g, text, x, y, max, size, font = 'Pretendard', weight = 700) { const f = n => { g.font = `${weight} ${n}px "${font}"`; }; f(size); const w = g.measureText(text).width; if (w > max) f(size = Math.floor(size * max / w)); g.fillText(text, x, y); return size; }
export function panelMesh(w, h, tex) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .32 })); m.receiveShadow = false; m.visible = false; tex.userData.meshes.push(m); return m; }
/* 건물 간판: 큰 이름 한 줄과 쉬운 질문 한 줄 */
const ruler = document.createElement('canvas').getContext('2d');
export function signBoard(B, name, ask, { w = 5.6, h = 1.5, y, z, game }) {
  B.box(w + .3, h + .3, .16, 0, y - h / 2 - .15, z - .1, game ? '#8F3B2B' : C.woodDark, 'paint');
  for (const s of [1, -1]) B.box(.1, .22, .1, s * w * .36, y + h / 2, z - .1, C.ink, 'paint');
  const t = textTexture(1024, Math.round(1024 * h / w), (g, W, H) => {
    g.fillStyle = game ? '#FFE9B8' : '#FBF1D6'; g.fillRect(0, 0, W, H); g.globalAlpha = .1; g.strokeStyle = '#8A5528'; g.lineWidth = 2;
    for (let i = 0; i < 16; i++) { g.beginPath(); const y0 = (i + .5) * H / 16; g.moveTo(0, y0); g.bezierCurveTo(W * .3, y0 + rnd() * 14 - 7, W * .6, y0 + rnd() * 14 - 7, W, y0); g.stroke(); }
    g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#22150A'; fitText(g, name, W / 2, H * .37, W * .93, 158);
    g.fillStyle = game ? '#8F2F1E' : '#1F3A5F'; fitText(g, ask, W / 2, H * .79, W * .93, 74);
  });
  const p = panelMesh(w, h, t); p.position.set(0, y, z); p.applyMatrix4(B.m); B.extra.push(p);
  ruler.font = '700 158px Pretendard'; const TH = 1024 * h / w; // letter: 이름 글자 높이가 간판 높이에서 차지하는 몫
  return { mesh: p, letter: Math.min(158, 158 * 952 / ruler.measureText(name).width) / TH, at: new T.Vector3(0, y, z).applyMatrix4(B.m), corners: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector3(a * w / 2, y + b * h / 2, z).applyMatrix4(B.m)) };
}
