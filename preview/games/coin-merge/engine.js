// 동전 합치기 규칙과 물리. 화면과 분리했고 수치는 원본(MONEY DROP)과 같다.
export const VIEW = { x: 16.2, w: 689, bottom: 1310 };   // 공방 그림이 차지하는 세계 좌표. 기둥 안쪽이 L.left·L.right, 마루가 L.bottom 과 맞는다
export const L = { left: 36, right: 684, top: 300, deadline: 396, bottom: 1252, dropY: 244 };
export const STEP = 1 / 120, GRAVITY = 2650, GRACE = 2.5, COOLDOWN = .34, MAX = 10;
export const R = [24, 31, 39, 47, 57, 68, 80, 94, 108, 123, 141];
export const POINTS = [0, 20, 40, 90, 180, 360, 720, 1500, 3000, 6000, 12000];
export const SPAWN = [34, 26, 20, 13, 7];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function createGame(random = Math.random, on = () => {}) {
  const rand = (a, b) => a + random() * (b - a);
  const pick = () => { let x = random() * 100; for (let i = 0; i < SPAWN.length; i++) { x -= SPAWN[i]; if (x <= 0) return i; } return 0; };
  const g = { bodies: [], score: 0, combo: 0, lastMerge: -99, top: 0, held: pick(), next: pick(), aimX: 360, cooldown: 0, over: 0, ended: false, time: 0, drops: 0, merges: 0 };
  let uid = 1, queue = [];
  const body = (x, y, tier, vx = 0, vy = 0) => ({ id: uid++, x, y, vx, vy, tier, r: R[tier], mass: R[tier] ** 2 * .0016, rot: rand(-.25, .25), rotV: rand(-1.2, 1.2), dead: false, overT: 0, age: 0, pop: 1 });
  g.aim = x => { const r = g.held == null ? 0 : R[g.held]; g.aimX = clamp(x, L.left + r, L.right - r); };
  g.add = (x, y, tier, vx, vy) => { const b = body(x, y, tier, vx, vy); g.bodies.push(b); return b; };
  g.drop = () => {
    if (g.ended || g.cooldown > 0 || g.held == null) return false;
    const tier = g.held, r = R[tier], b = g.add(clamp(g.aimX + rand(-2.5, 2.5), L.left + r + 1, L.right - r - 1), L.dropY, tier, rand(-22, 22), 190);
    b.rotV = rand(-1.4, 1.4); g.held = null; g.cooldown = COOLDOWN; g.drops++; on('drop', tier); return true;
  };
  function merge(a, b) {
    a.dead = b.dead = true; const t = a.tier + 1, m = body((a.x + b.x) / 2, (a.y + b.y) / 2, t, (a.vx + b.vx) / 2, (a.vy + b.vy) / 2 - 40);
    m.pop = 1.55; queue.push(m);
    g.combo = g.time - g.lastMerge < 1 ? g.combo + 1 : 1; g.lastMerge = g.time; g.merges++;
    const pts = Math.round(POINTS[t] * Math.min(3, 1 + .25 * (g.combo - 1)));
    g.score += pts; g.top = Math.max(g.top, t); on('merge', { m, pts, combo: g.combo });
  }
  function pair(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y; let d = Math.sqrt(dx * dx + dy * dy); const min = a.r + b.r;
    if (d >= min) return;
    if (d < .0001) { a.x -= .5; b.x += .5; d = .0001; }
    if (a.tier === b.tier && a.tier < MAX) return merge(a, b);
    const nx = dx / d, ny = dy / d, ma = a.mass, mb = b.mass, tot = ma + mb, c = (min - d) * .82;
    a.x -= nx * c * mb / tot; a.y -= ny * c * mb / tot; b.x += nx * c * ma / tot; b.y += ny * c * ma / tot;
    const rx = b.vx - a.vx, ry = b.vy - a.vy, vn = rx * nx + ry * ny; if (vn > 0) return;
    const im = 1 / ma + 1 / mb, j = -1.05 * vn / im, tx = -ny, ty = nx, vt = rx * tx + ry * ty, jt = -vt * .16 / im;
    a.vx -= (j * nx + jt * tx) / ma; a.vy -= (j * ny + jt * ty) / ma; b.vx += (j * nx + jt * tx) / mb; b.vy += (j * ny + jt * ty) / mb;
    a.rotV -= vt * .0006 / a.r; b.rotV += vt * .0006 / b.r;
  }
  function walls(b) {
    if (b.x - b.r < L.left) { b.x = L.left + b.r; if (b.vx < 0) { b.vx *= -.1; b.vy *= .84; } b.rotV += b.vy * .008 / b.r; }
    if (b.x + b.r > L.right) { b.x = L.right - b.r; if (b.vx > 0) { b.vx *= -.1; b.vy *= .84; } b.rotV -= b.vy * .008 / b.r; }
    if (b.y + b.r > L.bottom) { b.y = L.bottom - b.r; if (b.vy > 0) { b.vy *= -.1; b.vx *= .744; b.rotV += b.vx * .0128 / b.r; } }
    if (b.y - b.r < -400) { b.y = -400 + b.r; if (b.vy < 0) b.vy = 0; }
  }
  g.step = (dt = STEP) => {
    if (g.ended) return;
    g.time += dt;
    for (const b of g.bodies) {
      b.age += dt; b.vy += GRAVITY * dt; const s = Math.hypot(b.vx, b.vy); if (s > 3400) { b.vx *= 3400 / s; b.vy *= 3400 / s; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.rotV * dt; b.vx *= .9995; b.vy *= .9995; if (b.pop > 1) b.pop = Math.max(1, b.pop - dt * 3.2);
    }
    const B = g.bodies;
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < B.length; i++) { const a = B[i]; if (a.dead) continue;
        for (let j = i + 1; j < B.length; j++) { const b = B[j]; if (b.dead) continue; const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r; if (dx * dx + dy * dy <= m * m) { pair(a, b); if (a.dead) break; } } }
      for (const b of B) if (!b.dead) walls(b);
    }
    if (queue.length) { g.bodies = B.filter(b => !b.dead).concat(queue); queue = []; }
    g.over = 0;
    for (const b of g.bodies) { b.overT = b.y - b.r < L.deadline && Math.hypot(b.vx, b.vy) < 45 && b.age > .35 ? b.overT + dt : Math.max(0, b.overT - dt * 1.8); g.over = Math.max(g.over, b.overT); }
    if (g.over >= GRACE) { g.ended = true; on('end'); return; }
    if (g.cooldown > 0) { g.cooldown = Math.max(0, g.cooldown - dt); if (!g.cooldown) { g.held = g.next; g.next = pick(); g.aim(g.aimX); on('next'); } }
  };
  return g;
}
