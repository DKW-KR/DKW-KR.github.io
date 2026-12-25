// 걷기, 카메라, 부딪힘, 화면 그리기
import * as T from '/preview/shared/vendor/three.js';
import { loadAssets, buildWorld, SITES, NODES, EDGES, BOUND, START, door, deck } from './world.js';
import { makePlayer } from './player.js';
import { textJobs } from './kit.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PI2 = Math.PI * 2, RAD = .8;
const turn = (a, b) => { let d = (b - a) % PI2; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; return d; };

export async function startVillage({ at: at0, canvas, places, ads, calm, onNear, onPick, onFrame, onLost }) {
  const phone = matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = /^(localhost|127)/.test(location.hostname) && /[?&]debug/.test(location.search); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const T0 = performance.now(), tex = await loadAssets(ads), T1 = performance.now(), world = await buildWorld(tex, places, ads), { scene, boxes, rounds } = world;
  world.sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize, phone ? 2048 : 4096)); renderer.shadowMap.needsUpdate = true;
  const T2 = performance.now(), cam = new T.PerspectiveCamera(50, 1, .3, 420), sj = makePlayer(tex['sj-front'], tex['sj-back']); sj.group.scale.setScalar(.92); scene.add(sj.group);

  /* 먹선: 깊이가 갑자기 달라지는 곳에 밤색 선을 그어 수채화 그림책처럼 보이게 한다 */
  const rt = new T.WebGLRenderTarget(4, 4, { samples: 4, type: T.HalfFloatType }); rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const pm = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: rt.texture }, d: { value: rt.depthTexture }, px: { value: new T.Vector2() }, n: { value: cam.near }, f: { value: cam.far }, w: { value: 1 }, line: { value: 1 } },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D t, d; uniform vec2 px; uniform float n, f, w, line;
      float z(vec2 o) { float q = texture2D(d, v + o * px * w).x; return n * f / (f - q * (f - n)); }
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
      float ns(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q); return mix(mix(h(i), h(i + vec2(1, 0)), q.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), q.x), q.y); }
      void main() { vec3 c = texture2D(t, v).rgb; float a = z(vec2(0)), k = 0.;
        float l = abs(z(vec2(1, 0)) + z(vec2(-1, 0)) - 2. * a) + abs(z(vec2(0, 1)) + z(vec2(0, -1)) - 2. * a);
        k = smoothstep(.028, .11, l / a) * (1. - smoothstep(34., 95., a)) * line;
        vec2 p = gl_FragCoord.xy; float g = ns(p * .11) * .5 + ns(p * .37) * .3 + h(p) * .2;
        c = mix(c, vec3(.075, .035, .014), k * (.72 + .28 * ns(p * .06))); c *= .965 + g * .07;
        gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` });
  const post = new T.Scene(), postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); post.add(new T.Mesh(new T.PlaneGeometry(2, 2), pm)); post.children[0].frustumCulled = false;

  let W = 0, H = 0, W0 = 0, ratio = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75);
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); const w = Math.round(W * ratio), h = Math.round(H * ratio); rt.setSize(w, h); pm.uniforms.px.value.set(1 / w, 1 / h); pm.uniforms.w.value = clamp(ratio * .8, 1, 1.7);
    cam.aspect = W / H; if (!W0) look.dist = look.d = W < H ? 12 : 9.4; W0 = W; cam.fov = W < H ? 62 : W / H < 1.4 ? 55 : 48; cam.updateProjectionMatrix(); dirty = true;
  }

  /* 부딪힘 */
  function push(p, r = RAD) {
    for (const o of rounds) { const dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz), m = o.r + r; if (l < m && l > 1e-4) { p.x = o.x + dx / l * m; p.z = o.z + dz / l * m; } }
    for (const o of boxes) {
      const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = p.x - o.x, dz = p.z - o.z, x = dx * c - dz * s, z = dx * s + dz * c, qx = clamp(x, -o.w, o.w), qz = clamp(z, -o.d, o.d); let ex = x - qx, ez = z - qz, l = Math.hypot(ex, ez);
      if (l >= r) continue; let nx, nz;
      if (l > 1e-4) { nx = qx + ex / l * r; nz = qz + ez / l * r; } else { const a = o.w - Math.abs(x), b = o.d - Math.abs(z); nx = x; nz = z; a < b ? nx = Math.sign(x || 1) * (o.w + r) : nz = Math.sign(z || 1) * (o.d + r); }
      p.x = o.x + nx * c + nz * s; p.z = o.z - nx * s + nz * c;
    }
    p.x = clamp(p.x, BOUND.x1, BOUND.x2); p.z = clamp(p.z, BOUND.z1, BOUND.z2); return p;
  }
  const inBox = (x, y, z, m) => boxes.some(o => { if (y > o.h) return false; const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c - dz * s) < o.w + m && Math.abs(dx * s + dz * c) < o.d + m; });
  const clear = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / .5); for (let i = 1; i <= n; i++) { const p = { x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n }, q = push({ ...p }, RAD * .92); if (Math.hypot(p.x - q.x, p.z - q.z) > .05) return false; } return true; };

  /* 길 찾기: 곧장 갈 수 있으면 곧장, 아니면 길을 따라간다 */
  const nodes = Object.entries(NODES).map(([k, [x, z]]) => ({ k, x, z })), at = k => nodes.find(n => n.k === k);
  function route(to) {
    const from = { x: me.x, z: me.z }; if (clear(from, to)) return [to];
    const near = p => { const s = [...nodes].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); return s.find(n => clear(p, n)) ?? s[0]; };
    const a = near(from), b = near(to), seen = { [a.k]: null }, q = [a.k];
    while (q.length) { const k = q.shift(); if (k === b.k) break; for (const e of EDGES) if (e.includes(k)) { const o = e.replace(k, ''); if (!(o in seen)) { seen[o] = k; q.push(o); } } }
    let path = [to]; for (let k = b.k; k; k = seen[k]) path.unshift(at(k));
    const out = []; let c = from; while (path.length) { let i = path.length - 1; while (i > 0 && !clear(c, path[i])) i--; c = path[i]; out.push(c); path = path.slice(i + 1); } return out;
  }

  /* 상태 */
  const me = { x: START.x, z: START.z, ry: 0, v: 0 }, look = { yaw: 0, pitch: .2, dist: 9.4, d: 9.4 }, eye = new T.Vector3();
  let path = [], done = null, wantYaw = null, near = null, dirty = true, stuck = 0, bump = 0, held = 0;
  const keys = new Set(), stick = { x: 0, y: 0 };
  const place = id => { const s = SITES[id], d = push(door(s)); me.x = d.x; me.z = d.z; me.ry = s.ry; look.yaw = s.ry; path = []; wantYaw = null; dirty = true; };
  const stop = () => { path = []; done = null; };
  function go(to, cb, face) {
    to = push({ ...to }); if (calm.matches) { me.x = to.x; me.z = to.z; if (face != null) { me.ry = face + Math.PI; look.yaw = face; } path = []; dirty = true; cb?.(); return; }
    path = route(to); const len = path.reduce((s, p, i) => { const q = i ? path[i - 1] : me; return s + Math.hypot(p.x - q.x, p.z - q.z); }, 0);
    me.cruise = clamp(len / 6, 6.4, 15); done = { cb, face }; stuck = 0; wantYaw = null;
  }
  const goHouse = (id, cb) => go(door(SITES[id]), cb, SITES[id].ry), goAd = (id, cb) => { const a = world.adSites.find(a => a.ad.id === id); go(a, cb, Math.atan2(a.x - a.sx, a.z - a.sz)); };

  /* 자판 */
  const map = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 'run', ShiftRight: 'run', KeyQ: 'tl', KeyE: 'tr' };
  const mine = () => { const a = document.activeElement; return active && (!a || a === document.body || a === canvas || a.closest?.('.hud')) && !document.querySelector('dialog[open]'); };
  addEventListener('keydown', e => { const k = map[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey || !mine()) return; if (e.code.startsWith('Arrow')) e.preventDefault(); keys.add(k); if (k !== 'run') { if (!k.startsWith('t')) stop(); wantYaw = null; } });
  addEventListener('keyup', e => { const k = map[e.code]; if (k) keys.delete(k); }); addEventListener('blur', () => keys.clear());

  /* 끌어서 둘러보기, 눌러서 걸어가기 */
  const ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), mark = new T.Mesh(new T.TorusGeometry(.62, .07, 6, 30), new T.MeshBasicMaterial({ color: '#A93522', transparent: true })); mark.rotation.x = Math.PI / 2; mark.visible = false; scene.add(mark);
  const ptr = new Map(); let moved = 0, pinch = 0;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 1) moved = 0; pinch = 0; });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], l = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) look.dist = clamp(look.dist * pinch / l, 4.5, 16); pinch = l; moved = 99; return; }
    if (moved > 8) { look.yaw -= dx * .0052; look.pitch = clamp(look.pitch + dy * .0036, -.02, 1.05); wantYaw = null; held = 1.6; canvas.classList.add('drag'); }
  });
  const up = e => { if (!ptr.delete(e.pointerId)) return; canvas.classList.remove('drag'); if (e.type === 'pointerup' && moved <= 8 && !ptr.size) tap(e); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  function hit(e) { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray.intersectObjects(world.pick, true)[0]; }
  function tap(e) {
    const h = hit(e), g = ray.ray.intersectPlane(floor, new T.Vector3()), far = h ? h.distance : 1e9;
    if (h && (!g || far < g.distanceTo(cam.position))) { const { id, ad } = h.object.userData; return onPick(id ? { id } : { ad }); }
    if (!g || g.distanceTo(cam.position) > 90) return; go({ x: g.x, z: g.z }); const p = path.at(-1); if (p) { mark.position.set(p.x, .1, p.z); mark.visible = true; }
  }
  if (!phone) { let last = 0; canvas.addEventListener('pointermove', e => { if (ptr.size || e.timeStamp - last < 90) return; last = e.timeStamp; canvas.style.cursor = hit(e) ? 'pointer' : ''; }); }

  /* 한 장면씩 */
  function step(dt) {
    held = Math.max(0, held - dt); let ix = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick.x, iy = (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0) + stick.y; const il = Math.hypot(ix, iy); let dir = null, want = 0;
    look.yaw += ((keys.has('tl') ? 1 : 0) - (keys.has('tr') ? 1 : 0)) * dt * 1.9;
    if (il > .12) { if (path.length) stop(); dir = look.yaw + Math.atan2(ix, -iy); want = Math.min(1, il) * (keys.has('run') ? 11.5 : 6.6); if (!held) look.yaw -= ix * dt * 1.15 * (iy < -.3 ? -.25 : 1); }
    else if (path.length) { const p = path[0], dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz); if (l < (path.length > 1 ? 1.4 : .3)) { path.shift(); if (!path.length) arrive(); } else { dir = Math.atan2(dx, dz); want = Math.min(me.cruise, path.length > 1 ? 99 : 1.6 + l * 3.2); if (!held) look.yaw += turn(look.yaw, dir + Math.PI) * Math.min(1, dt * 1.7); } }
    me.v += (want - me.v) * Math.min(1, dt * (want > me.v ? 7 : 11)); if (me.v < .05) me.v = 0;
    if (dir != null) me.ry += turn(me.ry, dir) * Math.min(1, dt * 11);
    if (me.v) { const ox = me.x, oz = me.z, n = Math.ceil(me.v * dt / .3), a = dir ?? me.ry; for (let i = 0; i < n; i++) { me.x += Math.sin(a) * me.v * dt / n; me.z += Math.cos(a) * me.v * dt / n; push(me); }
      if (path.length) { stuck = Math.hypot(me.x - ox, me.z - oz) < me.v * dt * .25 ? stuck + dt : 0; if (stuck > .7) { path = []; arrive(); } } }
    if (wantYaw != null) { const d = turn(look.yaw, wantYaw); look.yaw += d * Math.min(1, dt * 3.4); if (Math.abs(d) < .01) wantYaw = null; }
    if (!path.length) mark.visible = false; else { mark.scale.setScalar(1 + Math.sin(performance.now() / 180) * .1); }
    me.y = (me.y ?? 0) + (deck(me.x, me.z) - (me.y ?? 0)) * Math.min(1, dt * 14); sj.group.position.set(me.x, me.y, me.z); sj.group.rotation.y = me.ry; sj.update(dt, me.v);
    // 카메라: 벽이 가리면 앞으로 당긴다
    const cp = Math.cos(look.pitch), sx = Math.sin(look.yaw) * cp, sy = Math.sin(look.pitch), sz = Math.cos(look.yaw) * cp, head = 2.25; let d = look.dist;
    for (let k = 1; k <= look.dist; k += .35) if (inBox(me.x + sx * k, head + sy * k, me.z + sz * k, .35)) { d = Math.max(2.6, k - .5); break; }
    look.d += (d - look.d) * Math.min(1, dt * (d < look.d ? 12 : 3)); if (me.z + sz * look.d > 51.4) look.d = Math.max(2.6, (51.4 - me.z) / sz); /* 대문 안쪽에 머문다 */ eye.set(me.x + sx * look.d, Math.max(.7, head + sy * look.d), me.z + sz * look.d); cam.position.copy(eye); cam.lookAt(me.x, head + .35, me.z);
    findNear();
  }
  function arrive() { const f = done; done = null; if (f?.face != null) { wantYaw = f.face; me.ry = f.face + Math.PI; } f?.cb?.(); }
  function findNear() {
    if (path.length && done?.cb) { if (near !== '') { near = ''; onNear(null); } return; }   // 다른 건물로 가는 동안에는 떠나온 건물의 단추를 보이지 않는다
    let b = null, m = 7.2; for (const [id, s] of Object.entries(SITES)) { const d = door(s), l = Math.hypot(d.x - me.x, d.z - me.z); if (l < m) { m = l; b = { id }; } }
    if (!b) { m = 4.6; for (const a of world.adSites) { const l = Math.hypot(a.x - me.x, a.z - me.z); if (l < m) { m = l; b = { ad: a.ad.id }; } } }
    const k = b ? (b.id ?? 'ad:' + b.ad) : ''; if (k !== near) { near = k; onNear(b); }
  }
  /* 건물 이름표를 놓을 화면 자리. 간판이 또렷하게 읽히는 건물은 이름표를 달지 않고, 그 간판을 가리지 않도록 자리를 알려 준다 */
  const v = new T.Vector3(), fwd = new T.Vector3(), readable = {};
  function hidden(p) { // 카메라와 간판 사이를 다른 건물이나 나무가 막는지
    const o = cam.position, dx = p.x - o.x, dy = p.y - o.y, dz = p.z - o.z, l = Math.hypot(dx, dy, dz);
    for (const c of world.crowns) { const t = clamp(((c.x - o.x) * dx + (c.y - o.y) * dy + (c.z - o.z) * dz) / (l * l), 0, 1); if (t < .97 && Math.hypot(o.x + dx * t - c.x, o.y + dy * t - c.y, o.z + dz * t - c.z) < c.r) return true; }
    for (const b of boxes) { // 선분이 상자를 지나는 구간을 구해 그 높이에서 막히는지 본다
      const c = Math.cos(b.ry), s = Math.sin(b.ry), loc = (x, z) => [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c], A = loc(o.x, o.z), P = loc(p.x, p.z); if (Math.abs(P[0]) < b.w + .4 && Math.abs(P[1]) < b.d + .4) continue;
      let t0 = 0, t1 = 1; for (const [a, e, m] of [[A[0], P[0] - A[0], b.w], [A[1], P[1] - A[1], b.d]]) { if (Math.abs(e) < 1e-6) { if (Math.abs(a) > m) t1 = -1; continue; } const u = (-m - a) / e, w = (m - a) / e; t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w)); }
      if (t0 < t1 && Math.min(o.y + dy * t0, o.y + dy * t1) < b.h) return true;
    }
    return false;
  }
  function labels() {
    cam.updateMatrixWorld(); cam.getWorldDirection(fwd); const tags = [], signs = [];
    for (const [id, s] of Object.entries(SITES)) {
      const g = world.signs[id], ax = g.at.x - cam.position.x, az = g.at.z - cam.position.z; let show = false, over = null;
      if (ax * fwd.x + az * fwd.z > 2) {
        const q = g.corners.map(c => { v.copy(c).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }), xs = q.map(p => p[0]), ys = q.map(p => p[1]), x1 = Math.min(...xs), x2 = Math.max(...xs), y1 = Math.min(...ys), y2 = Math.max(...ys);
        const front = q[1][0] > q[0][0], cut = (Math.min(W, x2) - Math.max(0, x1)) / (x2 - x1), need = readable[id] ? .88 : 1, tall = Math.abs(q[0][1] - q[3][1] + q[1][1] - q[2][1]) / 2;
        const seen = front && cut > .3 && y1 > -4 ? [g.at, ...[[0, 3], [1, 2]].map(([a, b]) => g.corners[a].clone().lerp(g.corners[b], .5).lerp(g.at, .16))].filter(p => !hidden(p)).length : 0;
        if (seen) { if (seen === 3 && cut > .62 && tall * g.letter > 13 * need && x2 - x1 > tall * 2.2) { show = true; signs.push([x1 - 6, y1 - 6, x2 + 6, y2 + 6]); } else over = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 }; }
      }
      if (readable[id] !== show) { readable[id] = show; g.mesh.layers.set(show ? 0 : 1); dirty = true; } if (show) continue; // 이름표를 다는 동안에는 작은 간판 글씨를 지워 이름이 두 번 보이지 않게 한다
      v.set(s.x, world.heights[id] + .3, s.z); const back = !over && hidden(v), dx = v.x - cam.position.x, dz = v.z - cam.position.z, l = Math.hypot(dx, dz); if (dx * fwd.x + dz * fwd.z < 4 || l < 7 || l > 125) continue;
      v.project(cam); if (Math.abs(v.x) > 1 || v.y < -1) continue; tags.push({ id, x: over?.x ?? (v.x + 1) / 2 * W, y: Math.max(0, over?.y ?? (1 - v.y) / 2 * H), over: !!over, back, l });
    }
    return { tags: tags.sort((a, b) => a.l - b.l), signs };
  }

  let active = true, hold = false, last = 0, slow = 0, frames = 0, idle = 0, tier = 0;
  function draw() { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(post, postCam); }
  function loop(now) {
    requestAnimationFrame(loop); const raw = (now - last) / 1000; if (!active || document.hidden || !W) { last = now; return; }
    const still = !me.v && !path.length && !keys.size && !ptr.size && wantYaw == null && !stick.x && !stick.y; idle = still ? idle + raw : 0; if (idle > 3 && raw < .045 && !dirty) return;
    last = now; if (calm.matches && idle > .5 && !dirty) return; step(Math.min(.05, raw)); draw(); dirty = false; onFrame(me, look, labels());
    // 느린 기기에서는 선명도를 낮추고 움직임을 지킨다
    if (raw < .5 && idle < 2) { slow += raw; if (++frames === 50) { const fps = 50 / slow; if (fps < 32 && tier < 3) { tier++; ratio = Math.max(.75, ratio * .78); resize(); } frames = 0; slow = 0; } }
  }
  new ResizeObserver(resize).observe(canvas.parentElement); new IntersectionObserver(e => { active = e[0].isIntersecting && !hold; last = performance.now(); }).observe(canvas);
  // 그래픽 기능이 끊기면 되살아나기를 기다리고, 돌아오지 않으면 목록으로 안내한다
  let gone = 0; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); hold = true; active = false; onNear(null); gone = setTimeout(onLost, 5000); });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(gone); hold = false; active = true; renderer.shadowMap.needsUpdate = true; resize(); });
  // 간판 글씨는 소장님과 가까운 것부터 한 장면에 하나씩 그린다
  const spot = SITES[at0] ? door(SITES[at0]) : START, far = j => { const m = j.meshes[0]; if (!m) return 1e9; m.updateWorldMatrix(true, false); const e = m.matrixWorld.elements; return Math.hypot(e[12] - spot.x, e[14] - spot.z); };
  const jobs = textJobs.splice(0).map(j => [far(j), j]).sort((a, b) => a[0] - b[0]).map(j => j[1]); jobs.splice(0, 8).forEach(j => j.run());
  const settled = (async () => { while (jobs.length) { await new Promise(r => setTimeout(r, 24)); jobs.shift().run(); dirty = true; } })();
  resize(); step(.016); renderer.setRenderTarget(rt); await renderer.compileAsync(scene, cam); renderer.setRenderTarget(null); await renderer.compileAsync(post, postCam); draw(); const T3 = performance.now(); requestAnimationFrame(loop);
  return { settled, relabel(n = 1) { step(0); while (n--) onFrame(me, look, labels()); dirty = true; }, labels, signs: world.signs, names: Object.fromEntries(Object.entries(SITES).map(([k, s]) => [k, s.sign])), me, look, stick, go, goHouse, goAd, place, stop, wave: () => sj.wave(), mask: world.mask, renderer, cam, scene, draw, clear, push, get info() { return { load: Math.round(T1 - T0), build: Math.round(T2 - T1), first: Math.round(T3 - T2), tier, ratio, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }, set paused(p) { active = !p; hold = p; }, showPlayer(v) { sj.group.visible = v; },
    setSize(w, h, r) { ratio = r; renderer.setPixelRatio(r); renderer.setSize(w, h, false); rt.setSize(w * r, h * r); pm.uniforms.px.value.set(1 / (w * r), 1 / (h * r)); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
}
