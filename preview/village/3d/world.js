// 마을의 자리 배치와 짓기. 좌표는 m 단위, 입구는 +z(남쪽), 관아는 -z(북쪽)이다.
import * as T from '/preview/shared/vendor/three.js';
import { C, Builder, hanok, roof, wallLine, signBoard, rnd, boxGeo, textTexture, panelMesh, fitText } from './kit.js';
import { symbol, face, yeop, pine, tree, zelkova, lantern, jars, sacks, banner, billboard } from './props.js';

const HALF = 80;               // 땅 무늬를 그린 범위(-80~80)
const CX = 6, CZ = -8;         // 땅 무늬의 가운데
export const BOUND = { x1: -58, x2: 68, z1: -62, z2: 51 };
export const START = { x: 0, z: 43, ry: Math.PI };
const TILT = .92;

/* 건물 자리: x, z, 앞이 보는 방향, 상징물이 서는 쪽(+1은 정면에서 볼 때 오른쪽) */
export const SITES = {
  feedback: { x: -13.5, z: 20, ry: TILT, w: 4.6, d: 3.6, side: 1, sign: '의견 남기기', ask: '불편한 점을 알려 주세요' },
  library: { x: 14, z: 25, ry: -TILT, w: 7, d: 4.4, side: -1, sign: '유료 자료', ask: '더 자세한 자료를 팝니다' },
  isa: { x: -15.5, z: 3, ry: TILT, w: 8, d: 5, side: 1, sign: 'ISA 배당 계산기', ask: 'ISA로 옮기면 얼마나 남을까?' },
  retirement: { x: 16, z: 1, ry: -TILT, w: 9.4, d: 5, side: -1, sign: '은퇴 후 내 월급', ask: '한 달에 얼마나 쓸 수 있을까?' },
  fire: { x: -33, z: -28, ry: 0, w: 5.6, d: 5.6, side: 1, out: 12.4, sign: '조기 은퇴·빚 상환', ask: '빚부터 갚을까, 투자할까?' },
  tax: { x: 0, z: -56, ry: 0, w: 13, d: 6, side: 1, sx: 6.6, sz: 6.4, sign: '세금·건강보험료', ask: '퇴직하면 얼마나 나올까?' },
  biztax: { x: -16, z: -39, ry: TILT, w: 9, d: 5, side: 1, sign: '사업자 세금통장', ask: '세금 낼 돈, 매달 얼마씩?' },
  employer: { x: 16.5, z: -40, ry: -TILT, w: 9, d: 5, side: -1, sign: '직원 총인건비', ask: '한 명 쓰면 얼마가 들까?' },
  arrow: { x: 41, z: -34, ry: 0, w: 8, d: 4.4, side: 1, sign: '게임: 화살표 탈출', ask: '60단계 두뇌 퍼즐' },
  survival: { x: 59, z: -15, ry: -Math.PI / 2, w: 9, d: 4.6, side: 1, sign: '게임: 투자 서바이벌', ask: '5초 안에 고르는 가상 투자' },
  coin: { x: 39, z: 5, ry: Math.PI, w: 7.6, d: 4.6, side: 1, sign: '게임: 엽전 합치기', ask: '같은 동전을 모아 보세요' },
  vacant: { x: -51, z: -14, ry: Math.PI / 2, w: 6, d: 5, side: 1, sign: '빈 터', ask: '필요한 계산을 알려 주세요' },
};
const AD_SITES = { 1: { x: -8.2, z: 36.5, ry: .5 }, 2: { x: 7.8, z: 16.4, ry: -.5 }, 3: { x: -7.4, z: -9.5, ry: .55 }, 4: { x: 21, z: -23.8, ry: -.25 }, 5: { x: -18.5, z: -10.6, ry: Math.PI - .35 } };
/* 길: 걷는 길 안내와 땅 그림에 함께 쓴다 */
export const NODES = { a: [0, 45], b: [0, 26], c: [0, 3], x: [0, -17], n: [0, -38], t: [0, -46], w: [-18, -17], p: [-33, -17], v: [-43, -15], e: [20, -17], q: [40, -16] };
export const EDGES = ['ab', 'bc', 'cx', 'xn', 'nt', 'xw', 'wp', 'pv', 'xe', 'eq'];

/* 땅 무늬: 빨강=흙길, 초록=그늘진 풀 */
export function groundMask(size = 640) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), k = size / (HALF * 2), X = x => (x - CX + HALF) * k, Z = z => (z - CZ + HALF) * k;
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 260; i++) { const r = (4 + rnd() * 12) * k, x = rnd() * size, y = rnd() * size, h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, `rgba(0,${60 + rnd() * 90 | 0},0,.5)`); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.lineCap = g.lineJoin = 'round'; g.filter = `blur(${.7 * k}px)`; g.globalCompositeOperation = 'lighten';
  const road = (pts, w) => { g.strokeStyle = '#f00'; g.lineWidth = w * k; g.beginPath(); pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); };
  const spot = (x, z, r) => { g.fillStyle = '#f00'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 2, q = r * (1 + .06 * Math.sin(a * 3 + x) + .04 * Math.sin(a * 5 + z)); g.lineTo(X(x + Math.cos(a) * q), Z(z + Math.sin(a) * q)); } g.fill(); };
  road([[0, 70], [0, 40], [.7, 26], [-.6, 12], [.4, -2], [0, -17], [.5, -30], [0, -44]], 7.4);
  road([[0, -17], [-10, -16.6], [-20, -17.4], [-33, -16.6], [-43, -15]], 6.2); road([[0, -17], [12, -17.4], [24, -16.6], [40, -16]], 6.6);
  spot(0, -17, 7.5); spot(0, -46, 9.5); spot(41, -15, 14.5); spot(0, 41, 6.5); spot(-33, -17, 5.5);
  for (const s of Object.values(SITES)) { const d = door(s, 1.4); let best = null; for (const e of EDGES) { const [a, b] = [NODES[e[0]], NODES[e[1]]], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((d.x - a[0]) * vx + (d.z - a[1]) * vz) / (vx * vx + vz * vz))), x = a[0] + vx * t, z = a[1] + vz * t, l = Math.hypot(d.x - x, d.z - z); if (!best || l < best.l) best = { x, z, l }; } road([[d.x, d.z], [best.x, best.z]], 4.6); spot(d.x, d.z, 4.4); }
  g.filter = 'none'; return { canvas: c, X, Z, k };
}
/* 다리 위에서는 발밑이 높아진다 */
export function deck(x, z) { const f = SITES.fire, dx = Math.abs(x - f.x), t = z - f.z; if (dx > 1.5 || t < 4 || t > 11.4) return 0; return .68 * Math.min(1, (11.4 - t) / 1); }
export function door(s, extra = 0) { const l = (s.out ?? s.d / 2 + 5.6) + extra; return { x: s.x + Math.sin(s.ry) * l, z: s.z + Math.cos(s.ry) * l }; }

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export async function loadAssets(ads) {
  const names = ['wood', 'stone', 'door', 'grass', 'dirt', 'sky', 'sj-front', 'sj-back'], out = {};
  await Promise.all([...names.map(async n => { const t = new T.Texture(await load(`/preview/assets/village3d/${n}.webp`)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (!n.startsWith('sj')) t.wrapS = t.wrapT = n === 'grass' || n === 'dirt' ? T.MirroredRepeatWrapping : T.RepeatWrapping; t.needsUpdate = true; out[n] = t; }),
    ...ads.map(async a => { if (a.image) try { a.img = await load(a.image); } catch { /* 그림이 없으면 글자판으로 보여 준다 */ } }),
    ...['700 48px Pretendard', '400 48px "Nanum Brush Script"'].map(f => document.fonts.load(f, '연금계산소').catch(() => 0))]);
  return out;
}

/* 짓는 동안에도 화면이 멈추지 않도록 한 채씩 쉬어 가며 짓는다 */
const rest = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
export async function buildWorld(tex, places, ads) {
  const scene = new T.Scene(), top = new T.Color('#A4C8E6'); scene.background = top; scene.fog = new T.Fog('#DDD3AE', 75, 260);
  const lam = o => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...o });
  const mats = { paint: lam({}), wood: lam({ map: tex.wood }), stone: lam({ map: tex.stone }), door: lam({ map: tex.door, emissive: '#6b5128', emissiveIntensity: .35 }), glow: lam({ emissive: '#F2A83B', emissiveIntensity: .75 }) };
  scene.add(new T.HemisphereLight('#EAF2FF', '#D9AE74', 2.15));
  const sun = new T.DirectionalLight('#FFE9C2', 2.5); sun.position.set(CX - 46, 78, CZ + 62); sun.target.position.set(CX, 0, CZ); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -84, right: 84, top: 84, bottom: -84, near: 1, far: 230 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; scene.add(sun, sun.target);

  /* 땅 */
  const mask = groundMask(), maskTex = new T.CanvasTexture(mask.canvas); maskTex.colorSpace = T.NoColorSpace; maskTex.flipY = false;
  const gm = new T.MeshLambertMaterial({ map: tex.grass });
  gm.onBeforeCompile = s => {
    s.uniforms.uMask = { value: maskTex }; s.uniforms.uDirt = { value: tex.dirt };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = vec2(position.x, -position.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMask; uniform sampler2D uDirt; varying vec2 vW;')
      .replace('#include <map_fragment>', `vec2 w = vW; vec3 g1 = texture2D(map, w / 7.).rgb, g2 = texture2D(map, w.yx / 23. + .3).rgb;
        vec3 grass = mix(g1, g2, .38); vec2 mu = (w - vec2(${(CX - HALF).toFixed(1)}, ${(CZ - HALF).toFixed(1)})) / ${(HALF * 2).toFixed(1)};
        vec4 m = (mu.x < 0. || mu.y < 0. || mu.x > 1. || mu.y > 1.) ? vec4(0.) : texture2D(uMask, mu);
        grass *= mix(vec3(.8, .98, .82), vec3(.5, .74, .5), m.g * 1.7); float lum = dot(g1, vec3(.33));
        vec3 d1 = texture2D(uDirt, w / 9.).rgb, d2 = texture2D(uDirt, w.yx / 31.).rgb; vec3 dirt = mix(d1, d2, .4) * vec3(.99, 1.0, 1.06);
        float k = smoothstep(.36, .56, m.r + (lum - .42) * -.5), edge = smoothstep(.2, .42, m.r) * (1. - smoothstep(.5, .85, m.r));
        diffuseColor.rgb = mix(grass, dirt, k) * (1. - edge * .13);`);
  };
  const ground = new T.Mesh(new T.PlaneGeometry(620, 620), gm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* 하늘과 먼 산 */
  const sky = new T.Mesh(new T.CylinderGeometry(255, 255, 118, 64, 1, true), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: tex.sky }, c: { value: top } },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D t; uniform vec3 c; varying vec2 v; void main() { gl_FragColor = vec4(mix(texture2D(t, v).rgb, c, smoothstep(.72, .985, v.y)), 1.);\n#include <colorspace_fragment>\n}' }));
  sky.position.y = 118 / 2 - 11.5; sky.rotation.y = 2.2; sky.renderOrder = -1; scene.add(sky);

  const boxes = [], rounds = [], pick = [], B = new Builder(); B.boxes = boxes; B.rounds = rounds;
  const flush = data => { const g = new T.Group(); B.mesh(mats, g, data); scene.add(g); if (data) pick.push(g); return g; };
  const heights = {}, signs = {};
  const house = (id, opt, dress) => {
    const s = SITES[id]; B.at(s.x, 0, s.z, s.ry, () => {
      const r = hanok(B, { w: s.w, d: s.d, ...opt }), game = places[id]?.kind === 'game', sw = opt.sw ?? Math.min(7.4, Math.max(4.9, s.w * .66));
      signs[id] = signBoard(B, s.sign, s.ask, { w: sw, h: sw * .25, y: r.eave + .62, z: r.front + .12, game }); heights[id] = r.eave + (opt.H ?? 2.3) + 1.1; dress?.(s, r);
      if (symbol[id]) B.at(s.side * (s.sx ?? s.w / 2 + 1.9), 0, s.sz ?? s.d / 2 + 2.6, -s.side * .12, () => symbol[id](B), 0, 0, 1.28);
    }); flush({ id });
  };
  const shelf = (w, y, z, n, cols) => { B.box(w, .12, .7, 0, y, z, '#B97A3E'); for (let i = 0; i < n; i++) B.box(w / n * .72, .34 + rnd() * .22, .45, -w / 2 + (i + .5) * w / n, y + .12, z, cols[i % cols.length], 'paint'); };

  await rest(); house('feedback', { bays: ['open'], back: false, sides: false, H: 1.9, base: .4, sw: 4.6 }, () => { // 북
    B.cyl(.12, .12, 2.6, -1, .5, 0, C.woodDark); B.cyl(.12, .12, 2.6, 1, .5, 0, C.woodDark); B.box(2.3, .16, .2, 0, 2.9, 0, C.woodDark);
    B.cyl(.95, .95, 1, 0, 1.75, 0, '#A93522', 'paint', 26, Math.PI / 2); for (const s of [1, -1]) { B.cyl(.93, .93, .06, 0, 1.75, s * .5, '#F3E2BC', 'paint', 26, Math.PI / 2); B.cyl(.36, .36, .07, 0, 1.75, s * .51, '#2F6DB5', 'paint', 20, Math.PI / 2); B.cyl(.2, .2, .08, 0, 1.75, s * .52, '#E9B23C', 'paint', 20, Math.PI / 2); }
  });
  await rest(); house('library', { bays: ['open', 'open', 'open'], H: 2.1, base: .45 }, s => { const c = ['#2F4D78', '#A8432F', '#2E6B57', '#C08A2E', '#F3E6C8']; for (const y of [.7, 1.45, 2.2]) shelf(6.4, y, -s.d / 2 + .5, 14, c); B.box(5.4, .8, .9, 0, .57, s.d / 2 - .55, '#B97A3E'); shelf(5.2, 1.37, s.d / 2 - .55, 9, c); });
  await rest(); house('isa', { bays: ['wall', 'door', 'wall'], h: 3.1, base: .8, H: 2.5 }, s => { sacks(B, -s.w / 2 - 1.2, s.d / 2 + 2.2, .3); });
  await rest(); house('retirement', { bays: ['door', 'open', 'door'], h: 3, base: .8, H: 2.5 }, s => { B.box(s.w * .34, .3, 1.1, 0, 1, s.d / 2 - .7, '#C98A4B'); jars(B, s.w / 2 + 2.7, 1.2); });
  await rest(); house('tax', { bays: ['wall', 'door', 'door', 'door', 'door', 'wall'], h: 3.6, base: 1.1, H: 3.1, over: 1.5, post: '#A8432F', sw: 7.8 }, s => { banner(B, -s.w / 2 - 1.6, s.d / 2 + 3.4, '#2F4D78'); banner(B, -s.w / 2 - 3.6, s.d / 2 + 3.4, '#A8432F'); });
  await rest(); house('biztax', { bays: ['door', 'open', 'open'], H: 2.4 }, s => { B.box(4.6, .85, .9, 1.4, .72, s.d / 2 - .5, '#B97A3E'); for (let i = 0; i < 5; i++) B.box(.6, .3, .6, -.2 + i * .8, 1.57, s.d / 2 - .5, ['#C9A24B', '#A8432F', '#6E9A55', '#E3C083', '#2F4D78'][i], 'paint'); sacks(B, -s.w / 2 - 1.3, s.d / 2 + 2, .4); });
  await rest(); house('employer', { bays: ['door', 'open', 'door'], H: 2.4 }, s => { for (let i = 0; i < 3; i++) { B.cyl(.05, .05, 2.2, 1.7 + i * .28 - 2.2, .75, -s.d / 2 + .5, C.woodDark, 'wood', 6); B.box(.3, .4, .06, 1.7 + i * .28 - 2.2, 2.8, -s.d / 2 + .5, '#7D8590', 'paint'); } sacks(B, s.w / 2 + 1.3, s.d / 2 + 2, -.4); });
  await rest(); house('arrow', { bays: ['wall', 'open', 'wall'], H: 2.1 }, s => { for (const [x1, z1, x2, z2] of [[-5.5, 1, -8.5, 1], [-8.5, 1, -8.5, 5], [-6.6, 3.4, -6.6, 7]]) wallLine(B, x1, z1, x2, z2, 1.5); });
  await rest(); house('survival', { bays: ['open', 'open', 'open'], H: 2.2, roofColor: '#4E6A8F' }, s => {
    for (const [x, c] of [[-3, '#A8432F'], [0, '#C08A2E'], [3, '#2F4D78']]) { B.box(2.4, .85, 1, x, .72, s.d / 2 - .4, '#B97A3E'); for (let i = 0; i < 6; i++) B.ball(.2, x - .85 + i * .34, 1.72, s.d / 2 - .4, ['#CF4A38', '#E9B23C', '#6E9A55'][(i + x + 3) % 3], 1, .9, 1, 8); B.box(2.7, .06, 1.9, x, 3.1, s.d / 2 + 1.5, c, 'paint', 0, 0, .28); }
  });
  await rest(); house('coin', { bays: ['door', 'open', 'wall'], H: 2.1 }, s => { B.cyl(.9, 1.1, 1.1, 0, .72, -.4, '#C46A44', 'stone', 14); B.cyl(.55, .7, .1, 0, 1.82, -.4, '#FFB648', 'paint', 14); (B.parts.glow ??= []).push(B.parts.paint.pop()); for (const [x, r] of [[-3.1, .8], [3.2, .65]]) yeop(B, r, x, 1.75, s.d / 2 + .35, 0); });

  /* 연못과 정자 */
  const f = SITES.fire;
  { const w = new T.Mesh(new T.CircleGeometry(9.4, 48), new T.MeshLambertMaterial({ color: '#7FB4C9', emissive: '#4d8aa3', emissiveIntensity: .35 })); w.rotation.x = -Math.PI / 2; w.position.set(f.x, .06, f.z); w.receiveShadow = true; scene.add(w);
    B.at(f.x, 0, f.z, 0, () => {
      for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < .2) continue; B.ball(.55 + rnd() * .28, Math.cos(a) * 9.5, .1, Math.sin(a) * 9.5, ['#CDB896', '#B9A98F', '#D8C6A2'][i % 3], 1.2, .8, 1, 8); }
      for (const [x, z, r] of [[-6, 3.4, .8], [-6.9, 1.4, .55], [6.4, 3.2, .7], [5.2, 5.6, .5], [-4.4, 6, .6]]) { B.cyl(r, r, .06, x, .08, z, '#6E9A55', 'paint', 14); if (r > .55) B.ball(.26, x + .15, .35, z, '#F2B7BE', 1, 1, 1, 8); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .3; if (Math.abs(a - Math.PI / 2) < .35) continue; B.round(2.1, Math.cos(a) * 8.2, Math.sin(a) * 8.2, .5); }
      B.box(2.6, .18, 6.4, 0, .5, 7.2, '#D9A263'); for (const s of [1, -1]) { B.box(.12, .1, 6.4, s * 1.25, 1.4, 7.2, C.red, 'paint'); for (let i = 0; i < 5; i++) B.box(.12, .95, .12, s * 1.25, .5, 4.4 + i * 1.4, C.red, 'paint'); }
    }); flush(); await rest(); }
  await rest(); house('fire', { bays: ['open'], back: false, sides: false, base: .6, H: 2.6, over: 1.35, post: '#A8432F', steps: false, sw: 5 }, s => { for (const [x, z, w, d] of [[-2.8, 0, .1, 5.6], [2.8, 0, .1, 5.6], [0, -2.8, 5.6, .1]]) { B.box(w, .1, d, x, 1.35, z, C.red, 'paint'); B.box(w, .1, d, x, .95, z, C.red, 'paint'); } });
  /* 빈 터 */
  { const s = SITES.vacant; B.at(s.x, 0, s.z, s.ry, () => { B.box(7, .4, 5.6, 0, 0, 0, C.stone, 'stone'); B.block(7, 5.6, 0, 0, 1); for (const x of [-2.6, 2.6]) for (const z of [-1.9, 1.9]) B.cyl(.17, .19, x < 0 ? 3 : 1.6, x, .4, z, C.wood); B.box(5.8, .24, .22, 0, 3.4, -1.9, C.wood, 'wood', 0, -.12); for (let i = 0; i < 5; i++) B.cyl(.16, .16, 3.4, -.8 + (i % 3) * .35, .56 + (i > 2 ? .3 : 0), .6, C.wood, 'wood', 8, 0, Math.PI / 2); B.box(.16, 2, .16, -2, 0, 4.2); B.box(.16, 2, .16, 2, 0, 4.2); signs.vacant = signBoard(B, s.sign, s.ask, { w: 4.8, h: 1.3, y: 2.1, z: 4.36 }); B.block(5, .5, 0, 4.2, 2); }); heights.vacant = 4.2; flush({ id: 'vacant' }); }

  /* 대문 */
  await rest(); B.at(0, 0, 55, 0, () => {
    for (const s of [1, -1]) { hanokGate(s); wallLine(B, s * 8.6, 0, s * 30, 0, 1.7); }
    roof(B, { a: 5.2, b: 2.8, H: 2, y: 5, wall: { w: 6.6, d: 2.4 } });
    for (const x of [-3, 3]) for (const z of [-1, 1]) B.cyl(.22, .25, 4.9, x, 0, z, C.wood); B.box(7, .4, .4, 0, 4.3, -1, '#B97A3E'); B.box(7, .4, .4, 0, 4.3, 1, '#B97A3E'); for (const s of [1, -1]) B.box(.12, 4, 2.7, s * 2.75, .1, -2.3, '#C98A4B');
    function hanokGate(s) { B.at(s * 5.9, 0, 0, 0, () => { B.box(4.8, 2.6, 2, 0, 0, 0, C.plaster, 'paint'); B.box(4.9, .9, 2.1, 0, 0, 0, C.stone, 'stone'); roof(B, { a: 3, b: 1.7, H: 1.2, g: 1.9, y: 2.7, lift: .3, rafters: false }); B.block(5.4, 2.4, 0, 0, 5); }); }
  }); flush();

  /* 담장과 나무 */
  for (const w of [[-27, 12.3, -10, 12.3], [9.5, 15.5, 27, 15.5], [-27, -7, -14.5, -7], [27, -9.5, 14, -9.5], [-24, -50, -13, -52.5], [13, -52.5, 25, -50], [27, 12, 50, 12], [-27, 12.3, -27, -7]]) wallLine(B, ...w);
  flush();
  zelkova(B, 10.8, -25.6); flush();
  for (const [x, z, a] of [[5.2, 40, 0], [-5.2, 14, Math.PI], [5, -5, 0], [-5.4, -3, Math.PI], [5.2, -11.6, 0], [-5.4, -23, Math.PI], [5.2, -28, 0], [-7.4, -46, Math.PI], [7.4, -46, 0], [27, -11.6, 0], [-25, -12.2, 0], [30, -22, 0], [52, -5, 0]]) lantern(B, x, z, a); flush();
  jars(B, 25, 5); sacks(B, 24, 17.5); flush();
  const autumn = ['#E2A23B', '#D9772F', '#C9543A', '#D9B545', '#8FA54C'];
  for (const [x, z, s, f2] of [[-23, 21, 1, 1], [22, 31, 1.05, 0], [-21, 9.3, .85, 1], [25, -3, 1.1, 0], [-24, -44, 1, 0], [26, -34, 1, 1], [-10, -52, .9, 0], [51, -30, 1, 0], [51, 3, 1, 1], [29, -29, .9, 0], [-46, -24, 1, 0], [-20.5, -30.5, .95, 1]]) tree(B, x, z, s, f2 ? '#8FA54C' : autumn[(Math.abs(x) | 0) % 4], f2); flush();
  for (const [x, z, s] of [[-24, 34, 1], [24, 40, 1], [-26, -3, 1.05], [-45, -33, 1.1], [-24, -35, 1.1], [12, -61, 1.1], [-12, -61, 1.15], [62, -31, 1], [62, 4, 1.05], [-41, -5, .95]]) pine(B, x, z, s); flush();
  // 바깥 숲: 멀리까지 이어져 보이게 여러 묶음으로 나눈다
  const seg = 10; for (let k = 0; k < seg; k++) { for (let i = 0; i < 8; i++) { const a = (k + (i + rnd() * .8) / 8) / seg * Math.PI * 2, r = 1 + rnd() * .5, x = CX + Math.cos(a) * 72 * r, z = CZ + 2 + Math.sin(a) * 67 * r; if (z > 50 && Math.abs(x) < 9) continue; rnd() < .5 ? pine(B, x, z, 1 + rnd() * .6) : tree(B, x, z, 1 + rnd() * .6, autumn[rnd() * 5 | 0]); } flush(); await rest(); }
  // 억새와 돌
  const reed = new T.Shape(); reed.moveTo(-.03, 0); reed.quadraticCurveTo(.02, .7, .3, 1.25); reed.quadraticCurveTo(.05, .75, .04, 0); const blade = new T.ShapeGeometry(reed, 3); blade.computeVertexNormals();
  const N = 900, im = new T.InstancedMesh(blade, new T.MeshLambertMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false }), N), o = new T.Object3D(), pal = ['#A9A34E', '#C9A95A', '#8FA054', '#D9BC72'].map(c => new T.Color(c)), px = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(mask.canvas, 0, 0, 256, 256); return q.getImageData(0, 0, 256, 256).data; })(), rk = 256 / mask.canvas.width;
  let n = 0; for (let t = 0; t < 900 && n < N; t++) { const x = -55 + rnd() * 122, z = -62 + rnd() * 112, r = px[((mask.Z(z) * rk | 0) * 256 + (mask.X(x) * rk | 0)) * 4]; if (r > 12 || Math.hypot(x - f.x, z - f.z) < 10.5 || boxes.some(b => Math.abs(x - b.x) < b.w + 1 && Math.abs(z - b.z) < b.w + 1)) continue; const m = 5 + (rnd() * 4 | 0); for (let i = 0; i < m && n < N; i++) { o.position.set(x + (rnd() - .5) * .5, 0, z + (rnd() - .5) * .5); o.rotation.set(0, rnd() * 6.3, 0); o.scale.setScalar(.5 + rnd() * .6); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n, pal[n % 4]); n++; } }
  im.count = n; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);

  /* 갈림길 안내판 */
  B.at(-5.6, 0, -13.2, .25, () => {
    B.cyl(.13, .17, 4.4, 0, 0, 0, C.woodDark); B.ball(.2, 0, 4.5, 0, C.gold); B.round(.5, 0, 0, 3);
    [['세금 · 사업자', '↑', '#1F3A5F', 3.55, 0], ['게임 마당', '→', '#8F3B2B', 2.7, .35], ['빚 상환 · 연못', '←', '#2E6B57', 1.85, -.35]].forEach(([t, a, c, y, x]) => { B.box(2.9, .68, .1, x, y, .16, c, 'paint'); face(B, 2.8, .6, x, y + .34, .16, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = '#FFF6DF'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, a === '→' ? `${t} ${a}` : `${a} ${t}`, W / 2, H * .54, W * .92, 72); }, { back: false, gap: .07 }); });
  }); flush();

  /* 광고판 */
  const adSites = [];
  for (const ad of ads) { const s = AD_SITES[ad.slot]; if (!s) continue; B.at(s.x, 0, s.z, s.ry, () => billboard(B, ad, ad.img)); flush({ ad: ad.id }); await rest(); adSites.push({ ad, x: s.x + Math.sin(s.ry) * 3.4, z: s.z + Math.cos(s.ry) * 3.4, sx: s.x, sz: s.z }); }

  return { scene, sun, boxes, rounds, pick, mask, heights, signs, crowns: B.crowns, adSites, ground };
}
