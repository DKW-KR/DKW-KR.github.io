// 소장님: 두께가 있는 동전 몸통에 팔다리를 달아 걷게 한다. 앞은 +z, 발바닥은 y=0.
import * as T from '/preview/shared/vendor/three.js';

export function makePlayer(front, back) {
  const all = new T.Group(), body = new T.Group(), lam = (color, map) => new T.MeshLambertMaterial({ color, map: map ?? null, emissive: map ? '#ffffff' : color, emissiveMap: map ?? null, emissiveIntensity: .3 });
  const add = (into, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); into.add(m); return m; };
  const gold = lam('#E7B143'), white = lam('#FBF6E9'), foot = lam('#D79C35'), R = .86, H = .19, CY = 1.42;
  // 옆면: 조끼가 닿는 아래쪽은 남색, 위쪽은 금색으로 칠한다
  const rim = new T.CylinderGeometry(R, R, H * 2, 64, 1, true); rim.rotateX(Math.PI / 2);
  const p = rim.attributes.position, c = new Float32Array(p.count * 3), col = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / R; col.set(y < -.92 || y > -.2 ? '#D99C31' : '#2F4F80'); if (y > -.2 && i % 2) col.multiplyScalar(.9); c.set([col.r, col.g, col.b], i * 3); }
  rim.setAttribute('color', new T.BufferAttribute(c, 3)); add(body, rim, new T.MeshLambertMaterial({ vertexColors: true, emissive: '#3a2a10', emissiveIntensity: .4 }));
  add(body, new T.CircleGeometry(R, 64), lam('#ffffff', front), 0, 0, H);
  const b = add(body, new T.CircleGeometry(R, 64), lam('#ffffff', back), 0, 0, -H); b.rotation.y = Math.PI;
  for (const s of [1, -1]) add(body, new T.TorusGeometry(R - .03, .045, 8, 64), gold, 0, 0, s * H);
  const nose = add(body, new T.SphereGeometry(.075, 12, 8), lam('#E8A06A'), .012, -.03, H + .02); nose.scale.set(1.1, .85, .8);
  body.position.y = CY; all.add(body);
  const limb = (x, y, z, parts) => { const g = new T.Group(); g.position.set(x, y, z); parts(g); return g; };
  const arm = s => limb(s * (R - .05), -.26, 0, g => { g.rotation.z = s * .5; add(g, new T.CapsuleGeometry(.125, .3, 4, 10), white, 0, -.2, 0); add(g, new T.CylinderGeometry(.135, .135, .07, 12), white, 0, -.4, 0); const h = add(g, new T.SphereGeometry(.13, 12, 9), gold, 0, -.52, .02); h.scale.set(.95, 1.1, 1); });
  const armR = arm(1), armL = arm(-1); body.add(armR, armL);
  const leg = s => limb(s * .3, .68, 0, g => { add(g, new T.CylinderGeometry(.11, .1, .55, 10), gold, 0, -.28, 0); const f = add(g, new T.SphereGeometry(.17, 12, 8), foot, 0, -.58, .07); f.scale.set(.95, .6, 1.45); });
  const legR = leg(1), legL = leg(-1); all.add(legR, legL);
  // 오른손에 든 계산기
  const calc = new T.Group(); add(calc, new T.BoxGeometry(.3, .42, .06), lam('#6E6A66')); add(calc, new T.BoxGeometry(.22, .09, .07), lam('#B9C9A9'), 0, .12, 0); for (let i = 0; i < 9; i++) add(calc, new T.BoxGeometry(.05, .05, .075), i === 2 ? lam('#D9583E') : white, (i % 3 - 1) * .08, -(Math.floor(i / 3)) * .08 + .01, 0); calc.position.set(0, -.6, .17); calc.rotation.x = -.35; armL.add(calc);
  const g = document.createElement('canvas'); g.width = g.height = 64; const k = g.getContext('2d'), r = k.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(60,38,16,.5)'); r.addColorStop(.6, 'rgba(60,38,16,.28)'); r.addColorStop(1, 'rgba(60,38,16,0)'); k.fillStyle = r; k.fillRect(0, 0, 64, 64);
  const shade = new T.Mesh(new T.PlaneGeometry(2.4, 1.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(g), transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.set(.12, .07, -.12); all.add(shade);
  all.traverse(o => { if (o.isMesh) o.castShadow = false; });
  let phase = 0, amount = 0, t = 0, wave = 0;
  return {
    group: all,
    wave() { wave = 2.2; },
    update(dt, speed) {
      t += dt; const want = Math.min(1, speed / 5); amount += (want - amount) * Math.min(1, dt * 9); phase += dt * (5.2 + speed * .85) * (want > .05 ? 1 : 0); wave = Math.max(0, wave - dt);
      const s = Math.sin(phase), a = amount;
      legR.rotation.x = -s * .95 * a; legL.rotation.x = s * .95 * a; legR.position.y = .68 + Math.max(0, Math.cos(phase)) * .1 * a; legL.position.y = .68 + Math.max(0, -Math.cos(phase)) * .1 * a;
      armR.rotation.x = s * .7 * a; armL.rotation.x = -s * .45 * a - .25;
      armR.rotation.z = wave > 0 ? 2.5 + Math.sin(t * 11) * .3 : .5;
      body.position.y = CY + Math.abs(Math.cos(phase)) * .09 * a + Math.sin(t * 1.9) * .012 * (1 - a); body.rotation.z = s * .07 * a; body.rotation.x = .1 * a; body.rotation.y = s * .06 * a;
    },
  };
}
