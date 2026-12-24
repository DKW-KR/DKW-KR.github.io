// 건물이 무엇을 하는 곳인지 멀리서도 알 수 있게 세우는 큰 상징물과 마을 소품
import * as T from '/preview/shared/vendor/three.js';
import { C, rnd, boxGeo, grid, beam, roof, textTexture, fitText, panelMesh } from './kit.js';

const paper = (g, W, H, col = '#FFFBEF') => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
const mid = g => { g.textAlign = 'center'; g.textBaseline = 'middle'; };
/* 앞뒤에 같은 그림이 붙은 판 */
export function face(B, w, h, x, y, z, draw, { px = 512, back = true, gap = .06, rx = 0, rz = 0, circle } = {}) {
  const t = textTexture(px, Math.round(px * h / w), draw);
  for (const s of back ? [1, -1] : [1]) { const p = panelMesh(w, h, t); if (circle) { p.geometry.dispose(); p.geometry = new T.CircleGeometry(w / 2, 32); } p.rotation.set(0, s > 0 ? 0 : Math.PI, 0); p.position.set(0, 0, s * gap); const o = new T.Group(); o.add(p); o.position.set(x, y, z); o.rotation.x = rx; o.rotation.z = rz; o.updateMatrix(); p.updateMatrix(); p.applyMatrix4(o.matrix); p.applyMatrix4(B.m); p.matrixAutoUpdate = false; p.updateMatrix(); B.extra.push(p); }
}
const pedestal = (B, w = 2.8, d = 1.8) => { B.box(w, .32, d, 0, 0, 0, '#FFF3DC', 'stone'); B.block(w, d, 0, 0, 1.5); };
function coin(B, r, x, y, z, th = .16, rx = Math.PI / 2, ry = 0, color = C.gold) { const g = new T.CylinderGeometry(r, r, th, 28); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); B.add(g, 'paint', color); if (r > .3) for (const s of [1, -1]) { const t = new T.TorusGeometry(r * .82, r * .06, 5, 28); if (rx === 0) t.rotateX(Math.PI / 2); t.rotateY(ry); const n = new T.Vector3(0, 0, s * th / 2); if (rx === 0) n.set(0, s * th / 2, 0); n.applyAxisAngle(new T.Vector3(0, 1, 0), ry); t.translate(x + n.x, y + n.y, z + n.z); B.add(t, 'paint', '#C98A24'); } }
function pile(B, x, z, n, r = .42, y = .32) { for (let i = 0; i < n; i++) coin(B, r, x + (rnd() - .5) * .07, y + .09 + i * .17, z + (rnd() - .5) * .07, .15, 0); }
export function yeop(B, r, x, y, z, ry = 0, rx = 0, color = '#D9A441') { // 네모 구멍 엽전
  const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); const h = new T.Path(), k = r * .24; h.moveTo(-k, -k); h.lineTo(-k, k); h.lineTo(k, k); h.lineTo(k, -k); h.closePath(); s.holes.push(h);
  const g = new T.ExtrudeGeometry(s, { depth: r * .16, bevelEnabled: true, bevelSize: r * .03, bevelThickness: r * .03, bevelSegments: 1, curveSegments: 18 }); g.translate(0, 0, -r * .08);
  const o = [g]; for (const q of [1, -1]) for (const [R, w] of [[.88, .05], [.4, .05]]) { const t = new T.TorusGeometry(r * R, r * w, 4, R > .5 ? 28 : 4); if (R < .5) t.rotateZ(Math.PI / 4); t.translate(0, 0, q * r * .11); o.push(t); }
  o.forEach((m, i) => { m.rotateX(rx); m.rotateY(ry); m.translate(x, y, z); B.add(m, 'paint', i ? '#B97F22' : color); });
}

export const symbol = {
  // 월급봉투와 지폐, 동전
  retirement(B) {
    pedestal(B, 3.6, 1.9);
    B.at(-.35, .32, 0, 0, () => {
      for (const [x, r, c, z] of [[-.55, .12, '#7FA97C', -.08], [.1, -.03, '#D9A94E', 0], [.62, -.15, '#7FA97C', .08]]) { const g = boxGeo(.94, 1.7, .05); g.rotateZ(r); g.translate(x, 2.78, z); B.add(g, 'paint', c); face(B, .86, 1.62, x, 2.78, z, (k, W, H) => { k.fillStyle = c; k.fillRect(0, 0, W, H); k.strokeStyle = '#FFF6DF'; k.lineWidth = 9; k.strokeRect(16, 16, W - 32, H - 32); k.beginPath(); k.arc(W / 2, H * .25, W * .23, 0, 7); k.stroke(); mid(k); k.fillStyle = '#FFF6DF'; k.font = '700 84px Pretendard'; k.fillText('원', W / 2, H * .26); }, { px: 200, gap: .035, rz: r }); }
      B.box(2.3, 2.7, .42, 0, 0, 0, '#E8B95A', 'paint'); face(B, 2.2, 2.6, 0, 1.35, 0, (g, W, H) => { paper(g, W, H, '#F3CB74'); g.strokeStyle = '#8A5A1C'; g.lineWidth = 10; g.strokeRect(16, 16, W - 32, H - 32); mid(g); g.fillStyle = '#3A220C'; fitText(g, '월급봉투', W / 2, H * .3, W * .8, 128); fitText(g, '은퇴 후에도 매달', W / 2, H * .56, W * .8, 60, 'Pretendard', 700); g.beginPath(); g.arc(W / 2, H * .79, 58, 0, 7); g.lineWidth = 9; g.strokeStyle = '#A93522'; g.stroke(); g.fillStyle = '#A93522'; fitText(g, '수령', W / 2, H * .795, 90, 48); }, { gap: .22 });
    }, -.07);
    pile(B, 1.3, .35, 6); pile(B, 1.05, -.45, 9);
  },
  // 고지서와 건강보험 하트
  tax(B) {
    pedestal(B, 3.6, 1.6);
    B.at(-.5, .32, 0, 0, () => { B.box(2.2, 3, .14, 0, 0, 0, '#D8C8A0', 'paint'); face(B, 2.1, 2.9, 0, 1.5, 0, (g, W, H) => { paper(g, W, H); g.fillStyle = '#1F3A5F'; g.fillRect(0, 0, W, H * .2); g.fillStyle = '#fff'; mid(g); fitText(g, '납부 고지서', W / 2, H * .1, W * .84, 84); g.fillStyle = '#22150A'; g.textAlign = 'left'; g.font = '700 50px Pretendard'; ['건강보험료', '소득세', '퇴직금 세금'].forEach((s, i) => { g.fillText(s, 40, H * (.31 + i * .14)); g.fillStyle = '#A93522'; g.textAlign = 'right'; g.fillText('? 원', W - 40, H * (.31 + i * .14)); g.fillStyle = '#22150A'; g.textAlign = 'left'; g.fillRect(40, H * (.375 + i * .14), W - 80, 3); }); mid(g); g.fillStyle = '#F6E7C1'; g.fillRect(40, H * .74, W - 80, H * .18); g.fillStyle = '#A93522'; fitText(g, '얼마 나올까?', W / 2, H * .832, W * .76, 72); }, { gap: .09 }); }, -.08);
    const s = new T.Shape(); s.moveTo(0, -.75); s.bezierCurveTo(-1.25, .1, -.75, 1, 0, .42); s.bezierCurveTo(.75, 1, 1.25, .1, 0, -.75);
    const g = new T.ExtrudeGeometry(s, { depth: .34, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 10 }); g.translate(1.05, 1.35, -.1); B.add(g, 'paint', '#CF4A38');
    B.box(.24, .8, .1, 1.05, 1.05, .36, '#fff', 'paint'); B.box(.8, .24, .1, 1.05, 1.33, .36, '#fff', 'paint'); B.cyl(.09, .09, .6, 1.05, .3, 0, C.woodDark);
  },
  // 통장과 동전이 열리는 나무
  isa(B) {
    pedestal(B, 3.8, 1.8);
    B.at(-.7, .32, 0, 0, () => { B.box(1.9, 2.5, .3, 0, 0, 0, '#2E6B57', 'paint'); B.box(1.8, 2.4, .22, .1, .05, 0, '#F7EFD8', 'paint'); face(B, 1.86, 2.46, 0, 1.25, 0, (g, W, H) => { paper(g, W, H, '#2E6B57'); g.strokeStyle = '#F2D58B'; g.lineWidth = 8; g.strokeRect(22, 22, W - 44, H - 44); mid(g); g.fillStyle = '#FFF3CF'; fitText(g, 'ISA', W / 2, H * .3, W * .8, 210); fitText(g, '통장', W / 2, H * .53, W * .8, 120); g.fillStyle = '#F2D58B'; fitText(g, '배당 · 절세', W / 2, H * .8, W * .7, 66); }, { gap: .16 }); }, -.08);
    B.cyl(.5, .36, .62, 1.15, .32, 0, '#B5653A', 'paint', 14); B.cyl(.07, .11, 1.3, 1.15, .9, 0, '#7A5A34', 'paint', 7);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, h = 1.75 + i * .12, r = .85 - i * .045; const g = new T.SphereGeometry(.2, 7, 5); g.scale(1.3, .5, .8); g.rotateY(-a); g.translate(1.15 + Math.cos(a) * r * .7, h - .06, Math.sin(a) * r * .7); B.add(g, 'paint', '#6E9A55'); coin(B, .2, 1.15 + Math.cos(a) * r, h, Math.sin(a) * r, .06, Math.PI / 2, i); }
  },
  // 쇠사슬이 끊어진 빚 쇠공
  fire(B) {
    pedestal(B, 3.6, 2.4); B.ball(1.12, -.45, 1.42, 0, '#3E434C', 1, 1, 1, 24);
    B.cyl(.72, .72, .3, -.45, 1.45, .98, '#2F333A', 'paint', 28, Math.PI / 2); face(B, 1.3, 1.3, -.45, 1.45, 1.13, (g, W, H) => { g.fillStyle = '#F6EBD0'; g.fillRect(0, 0, W, H); mid(g); g.fillStyle = '#A93522'; g.font = '700 330px Pretendard'; g.fillText('빚', W / 2, H * .53); }, { back: false, gap: .012, circle: true });
    for (let i = 0; i < 5; i++) { const g = new T.TorusGeometry(.21, .065, 6, 12); g.scale(1, 1.35, 1); g.rotateY(i % 2 ? Math.PI / 2 : 0); g.rotateZ(1.2 + i * .1); const k = i > 2 ? .34 : 0; g.translate(.52 + i * .3 + k, 1.95 - i * .28 - (i > 2 ? .1 : 0), .2); B.add(g, 'paint', '#5A606B'); }
  },
  // 세금 돼지저금통
  biztax(B) {
    pedestal(B, 3.4, 2); const p = '#E59A86';
    B.at(0, .32, 0, -.35, () => {
      B.ball(1.1, 0, 1.35, 0, p, 1.25, .95, .95, 22); for (const [x, z] of [[-.7, .5], [.7, .5], [-.7, -.5], [.7, -.5]]) B.cyl(.22, .26, .6, x, 0, z, '#D98872', 'paint', 10);
      B.cyl(.4, .44, .4, 1.42, 1.4, 0, '#D98872', 'paint', 14, 0, Math.PI / 2); for (const z of [.15, -.15]) B.ball(.07, 1.63, 1.42, z, '#7B3B2E', 1, 1, 1, 6);
      for (const z of [.5, -.5]) { B.ball(.09, 1.12, 1.78, z * .8, C.ink, 1, 1, 1, 8); const e = new T.ConeGeometry(.28, .5, 4); e.rotateZ(-.35); e.translate(.62, 2.3, z); B.add(e, 'paint', '#D98872'); }
      B.box(.72, .06, .16, -.1, 2.37, 0, '#6B352A', 'paint'); coin(B, .5, -.1, 2.85, 0, .12, Math.PI / 2, 0); const t = new T.TorusGeometry(.17, .05, 6, 12, 5); t.translate(-1.42, 1.6, 0); B.add(t, 'paint', '#D98872');
      face(B, 1.3, .84, -.1, 1.35, 1.0, (g, W, H) => { paper(g, W, H, '#FFF7E2'); g.strokeStyle = '#A93522'; g.lineWidth = 14; g.strokeRect(12, 12, W - 24, H - 24); mid(g); g.fillStyle = '#A93522'; fitText(g, '세금통장', W / 2, H * .53, W * .84, 150); }, { back: false, gap: .09 });
    });
  },
  // 안전모와 근로계약서
  employer(B) {
    pedestal(B, 3.6, 1.8);
    B.at(-.75, .32, 0, 0, () => { B.box(1.95, 2.7, .16, 0, 0, 0, '#9A6433', 'wood'); B.box(.8, .26, .3, 0, 2.55, 0, '#7D8590', 'paint'); face(B, 1.7, 2.35, 0, 1.28, 0, (g, W, H) => { paper(g, W, H); mid(g); g.fillStyle = '#22150A'; fitText(g, '근로계약서', W / 2, H * .13, W * .86, 92); g.textAlign = 'left'; g.font = '700 46px Pretendard'; ['월급', '4대보험', '퇴직금', '주휴수당'].forEach((s, i) => { const y = H * (.3 + i * .14); g.fillStyle = '#2E6B57'; g.fillText('✓', 34, y); g.fillStyle = '#22150A'; g.fillText(s, 96, y); }); mid(g); g.fillStyle = '#A93522'; fitText(g, '합치면 얼마?', W / 2, H * .89, W * .8, 66); }, { gap: .1 }); }, -.08);
    B.cyl(.5, .6, 1.05, 1.1, .32, 0, '#E9D8B0', 'stone', 12); const g = new T.SphereGeometry(.72, 20, 9, 0, 7, 0, Math.PI / 2); g.scale(1, .95, 1.1); g.translate(1.1, 1.45, 0); B.add(g, 'paint', '#F2B731'); B.cyl(.92, .92, .09, 1.1, 1.38, .06, '#E3A51F', 'paint', 22);
    for (const x of [-.24, 0, .24]) B.at(1.1 + x, 1.46, 0, Math.PI / 2, () => B.add(beam([...Array(7)].map((_, i) => { const a = Math.PI * (i / 6); return [Math.cos(a) * .74, Math.sin(a) * .66, 0]; }), .1, .07), 'paint', '#E3A51F'));
  },
  arrow(B) {
    pedestal(B, 3.8, 1.8); const s = new T.Shape(); [[-.95, -.24], [.15, -.24], [.15, -.62], [1.05, 0], [.15, .62], [.15, .24], [-.95, .24]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
    [['#2F6DB5', 0, -1.05, 1.25], ['#CF4A38', Math.PI / 2, .1, 1.75], ['#E9B23C', Math.PI, 1.2, 1.05]].forEach(([c, r, x, y], i) => { const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }); g.translate(0, 0, -.15); g.rotateZ(r); g.translate(x, y + .3, 0); B.add(g, 'paint', c); B.cyl(.07, .07, y, x, .3, 0, C.woodDark); });
  },
  survival(B) {
    pedestal(B, 4, 1.4); [[.7, 1.2, 0], [1.1, 1.0, 1], [.7, .9, 0], [1.4, 1.3, 0], [1, 2.1, 0]].forEach(([h, y, d], i) => { const x = -1.5 + i * .72, c = d ? '#2F6DB5' : '#CF4A38'; B.box(.46, h, .46, x, y, 0, c, 'paint'); B.box(.09, h + .8, .09, x, y - .4, 0, C.ink, 'paint'); });
    const line = [[-1.7, .75, .42], [-.8, 1.5, .42], [-.1, 1.05, .42], [.8, 2.2, .42], [1.6, 3.25, .42]]; for (let i = 0; i < 4; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = boxGeo(l + .1, .13, .13); g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .42); B.add(g, 'paint', C.gold); }
    const c = new T.ConeGeometry(.28, .55, 4); c.rotateZ(-.65); c.translate(1.72, 3.4, .42); B.add(c, 'paint', C.gold);
  },
  coin(B) {
    pedestal(B, 3.8, 2); yeop(B, 1.35, -.35, 1.72, 0, .15); [[.62, 1.35, .3], [.62, 1.35, .47], [.6, 1.38, .64], [.6, 1.33, .81]].forEach(([r, x, y]) => yeop(B, r, x, y + .1, .15, 0, Math.PI / 2, '#C9923A')); yeop(B, .5, 1.3, 1.55, .15, -.3, 0, '#E9B23C');
  },
  library(B) { pedestal(B, 2.8, 1.8); [['#2F4D78', 0], ['#A8432F', .16], ['#2E6B57', -.1], ['#C08A2E', .08]].forEach(([c, r], i) => { B.box(2 - i * .1, .42, 1.3, 0, .32 + i * .46, 0, c, 'paint', r); B.box(1.92 - i * .1, .32, 1.24, .08, .37 + i * .46, .06, '#F7EFD8', 'paint', r); }); },
  feedback(B) { pedestal(B, 1.7, 1.2); B.cyl(.12, .14, 1, 0, .3, 0, C.woodDark); B.box(1.35, 1, .8, 0, 1.25, 0, '#A93522', 'paint'); B.box(1.5, .12, .95, 0, 2.25, 0, '#7F2517', 'paint'); face(B, 1.2, .85, 0, 1.75, 0, (g, W, H) => { paper(g, W, H, '#A93522'); mid(g); g.fillStyle = '#22150A'; g.fillRect(W * .2, H * .16, W * .6, 34); g.fillStyle = '#FFF3CF'; fitText(g, '의견함', W / 2, H * .62, W * .84, 170); }, { gap: .42 }); },
};

/* 소품 */
const molds = {};
export function pine(B, x, z, s = 1) { B.stamp(molds.pine ??= B.proto(() => { B.add(beam([[0, 0, 0], [.25, 1.1, .1], [.05, 2.2, 0], [.45, 3.3, .1], [.4, 4.2, 0]], .42, .36), 'wood', '#B5764A'); B.cyl(.2, .34, 3.6, .15, 0, 0, '#A8683F', 'wood', 7); for (const [a, h, b, r] of [[-1, 2.9, .3, 1.15], [1.3, 3.3, -.3, 1.25], [.2, 4.2, .2, 1.55], [-.5, 3.7, -.8, 1]]) blob(B, a, h, b, r, .42, '#4F7350'); }), x, z, rnd() * 6, s); B.round(.5 * s, x, z); (B.crowns ??= []).push({ x, z, y: 3.7 * s, r: 1.7 * s }); }
function blob(B, x, y, z, r, sy, color) { const g = new T.SphereGeometry(r, 14, 10), q = g.attributes.position.array; for (let i = 0; i < q.length; i += 3) { const a = q[i], b = q[i + 1], c = q[i + 2], n = 1 + .1 * Math.sin(a * 4.1 / r + x) * Math.cos(c * 3.7 / r + z) + .07 * Math.sin(b * 6 / r + a * 3); q[i] = a * n; q[i + 1] = b * n * sy; q[i + 2] = c * n; } g.translate(x, y, z); g.computeVertexNormals(); g.userData.shade = i => .82 + .22 * Math.max(-.4, Math.min(1, (q[i * 3 + 1] - y) / (r * sy))); B.add(g, 'paint', color, .06); }
export function tree(B, x, z, s = 1, color = '#E2A23B', fruit) { B.stamp(molds[color + !!fruit] ??= B.proto(() => { B.cyl(.17, .32, 2.3, 0, 0, 0, '#9A6A43', 'wood', 7); for (const [a, h, b, r] of [[0, 3.5, 0, 1.45], [-.95, 2.9, .3, 1], [.95, 2.95, -.2, 1.05], [.1, 2.8, .95, .9], [-.1, 2.9, -.95, .95]]) blob(B, a, h, b, r, .86, color); if (fruit) for (let i = 0; i < 14; i++) { const t = i * 2.4, h = 2.3 + rnd() * 1.9, r = 1.55 - Math.abs(h - 3.1) * .3; B.ball(.17, Math.cos(t) * r, h, Math.sin(t) * r, '#E8662A', 1, .85, 1, 8); } }), x, z, rnd() * 6, s); B.round(.45 * s, x, z); (B.crowns ??= []).push({ x, z, y: 3.2 * s, r: 1.8 * s }); }
export function zelkova(B, x, z) { B.at(x, 0, z, 0, () => { B.cyl(3, 3.1, .5, 0, 0, 0, '#FFF3DC', 'stone', 22); B.cyl(2.7, 2.7, .1, 0, .5, 0, '#8FA05A', 'paint', 22); B.cyl(.65, 1.15, 3.6, 0, .4, 0, '#9C7350', 'wood', 10); for (let i = 0; i < 5; i++) { const a = i * 1.256; B.add(beam([[0, 3.2, 0], [Math.cos(a) * 1.2, 4.4, Math.sin(a) * 1.2], [Math.cos(a) * 2.4, 5.6, Math.sin(a) * 2.4]], .42, .36), 'wood', '#9C7350'); blob(B, Math.cos(a) * 2.7, 6.2 + (i % 2) * .5, Math.sin(a) * 2.7, 1.95, .8, ['#E0A13A', '#D98A33', '#C9B04A', '#E3B24C', '#CF7A33'][i]); } blob(B, 0, 7.4, 0, 2.5, .8, '#E6B04A'); B.round(3.15, 0, 0, 1); }); (B.crowns ??= []).push({ x, z, y: 6.7, r: 4 }); }
export function lantern(B, x, z, ry = 0) { B.at(x, 0, z, ry, () => { B.cyl(.09, .12, 2.7, 0, 0, 0, C.woodDark); B.box(1.1, .1, .1, .35, 2.6, 0, C.woodDark); B.cyl(.03, .03, .2, .75, 2.4, 0, C.ink, 'paint', 5); B.ball(.3, .75, 2.08, 0, '#FFD98A', .85, 1.15, .85, 12); (B.parts.glow ??= []).push(B.parts.paint.pop()); B.cyl(.17, .17, .07, .75, 2.38, 0, C.red, 'paint', 10); B.cyl(.17, .17, .07, .75, 1.72, 0, C.navy, 'paint', 10); }); B.round(.3, x, z, 1); }
export function jars(B, x, z) { B.at(x, 0, z, 0, () => { B.box(3.6, .25, 2.2, 0, 0, 0, '#fff', 'stone'); [[-1.2, -.4, .55], [0, -.45, .65], [1.15, -.4, .5], [-.65, .5, .42], [.5, .5, .45], [1.35, .55, .33]].forEach(([a, b, r]) => { B.ball(r, a, .25 + r * .95, b, '#7A4630', 1, 1.05, 1, 12); B.cyl(r * .75, r * .62, .1, a, .25 + r * 1.85, b, '#5E3424', 'paint', 12); B.ball(r * .18, a, .4 + r * 1.95, b, '#5E3424', 1, 1, 1, 6); }); B.block(3.6, 2.2, 0, 0, 1.2); }); }
export function sacks(B, x, z, ry = 0) { B.at(x, 0, z, ry, () => { [[-.6, 0, 0], [.55, 0, .1], [0, .72, 0]].forEach(([a, h, b]) => { B.ball(.6, a, .5 + h, b, '#D9BC83', 1, .9, .8, 12); B.ball(.2, a, 1.05 + h, b, '#C6A468', 1, .8, 1, 8); }); B.block(2.2, 1.2, 0, 0, 1.2); }); }
export function banner(B, x, z, color) { B.at(x, 0, z, 0, () => { B.cyl(.06, .08, 4.4, 0, 0, 0, C.woodDark); B.box(.75, 2.5, .05, .42, 1.7, 0, color, 'paint'); B.box(.75, .3, .06, .42, 1.45, 0, C.gold, 'paint'); }); B.round(.25, x, z, 1); }

/* 길가 광고판. 내용은 shared/billboards.json 에서 바꾼다. */
export function billboard(B, ad, img) {
  for (const s of [1, -1]) { B.cyl(.15, .19, 4.3, s * 2.35, 0, 0, C.wood); B.cyl(.3, .36, .34, s * 2.35, 0, 0, '#D8C8A8', 'paint', 8); }
  B.box(4.9, .2, .22, 0, 3.98, 0, '#B97A3E'); B.box(4.7, 2.7, .16, 0, 1.2, 0, C.woodDark, 'paint'); roof(B, { a: 2.95, b: .8, H: .75, g: 2.5, vg: .5, lift: .16, y: 4.25, step: .4, rafters: false }); B.block(5, .6, 0, 0, 4.9);
  face(B, 4.44, 2.46, 0, 2.55, 0, (g, W, H) => {
    if (img) { const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k; g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); }
    else {
      const [bg, fg, pt] = { navy: ['#1F3A5F', '#FFF6DF', '#F2C75C'], red: ['#A93522', '#FFF6DF', '#FFD98A'], green: ['#2E6B57', '#FFF6DF', '#F2D58B'], paper: ['#FBF1D6', '#22150A', '#A93522'] }[ad.color] ?? ['#FBF1D6', '#22150A', '#A93522'];
      g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = pt; g.lineWidth = 8; g.strokeRect(22, 22, W - 44, H - 44); mid(g); g.fillStyle = pt; fitText(g, ad.top, W / 2, H * .23, W * .84, 66); g.fillStyle = fg; fitText(g, ad.title, W / 2, H * .5, W * .88, 140); fitText(g, ad.text, W / 2, H * .77, W * .86, 62);
    }
    if (ad.sponsored) { g.fillStyle = 'rgba(20,14,8,.82)'; g.fillRect(W - 132, 22, 110, 58); g.fillStyle = '#fff'; mid(g); g.font = '700 38px Pretendard'; g.fillText('광고', W - 77, 52); }
  }, { px: 1024, gap: .1 });
}
