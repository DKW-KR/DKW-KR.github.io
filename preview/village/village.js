// 첫 화면: 대문, 3D 마을 연결, 이름표, 지도, 안내판, 목록 찾기
const $ = id => document.getElementById(id);
const root = document.documentElement;
const { programs, services, ads } = JSON.parse($('programs').textContent);
const places = Object.fromEntries([...programs, ...services].map(p => [p.id, p]));
const view = $('view'), hud = $('hud'), bubble = $('bubble'), panel = $('panel'), mapBox = $('map'), nearBtn = $('near');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)').matches;
let town = null, ready = null;

let sayTimer, sayHold = false;
function say(text, ms) { clearTimeout(sayTimer); bubble.textContent = text; bubble.hidden = !text; sayHold = !!text; setTimeout(() => { sayHold = false; }, 2500); if (ms) sayTimer = setTimeout(() => say(''), ms); }

/* 안내판 */
const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };
let opener = null;
function openPanel(p) {
  const act = el('div', { className: 'panel-act' });
  if (p.url) act.append(el('a', { className: 'btn btn--main', href: p.url, textContent: p.kind === 'game' ? '게임 시작하기' : '계산 시작하기' }));
  for (const l of p.links ?? []) act.append(el('a', { className: 'btn btn--main', href: l.url, target: '_blank', rel: 'noopener', textContent: l.name + ' (새 창)' }));
  if (p.action === 'feedback') act.append(el('p', { textContent: '의견을 보내는 기능은 아직 연결 전입니다.' }));
  const back = el('button', { type: 'button', className: 'btn', textContent: '마을로 돌아가기' }); back.onclick = () => panel.close(); act.append(back);
  $('panel-in').replaceChildren(
    el('div', { className: 'panel-pic' }, el('img', { src: `/preview/assets/village3d/b-${p.id}.webp`, alt: '' })),
    el('div', { className: 'panel-txt' }, el('p', { className: 'panel-place', textContent: p.place }), el('h2', { id: 'p-name', textContent: p.name }), el('p', { textContent: p.summary }), p.purpose ? el('p', { textContent: p.purpose }) : null,
      p.howto ? el('ol', { ariaLabel: '이용 방법' }, ...p.howto.map(t => el('li', { textContent: t }))) : null, act));
  if (!panel.open) panel.showModal();
}
panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });
panel.addEventListener('close', () => { opener?.focus({ preventScroll: true }); opener = null; });

/* 광고판: 게시 기간이 지난 것은 걸지 않는다 */
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const live = ads.filter(a => (!a.from || a.from <= today) && (!a.until || a.until >= today));
const adOf = id => live.find(a => a.id === id);
function useAd(ad) {
  if (ad.place) { opener = view; return town.goHouse(ad.place, () => openPanel(places[ad.place])); }
  if (/^https:/.test(ad.url)) window.open(ad.url, '_blank', 'noopener'); else if (ad.url?.startsWith('/')) location.href = ad.url;
}

/* 건물이나 광고판 가까이에 가면 뜨는 단추 */
let nearNow = null;
function showNear(n) {
  nearNow = n; const p = n?.id ? places[n.id] : null, ad = n?.ad ? adOf(n.ad) : null; nearBtn.hidden = !n; if (!n) return;
  nearBtn.firstElementChild.textContent = p ? p.name : ad.title; nearBtn.lastElementChild.textContent = p ? (p.url ? '들어가기' : '살펴보기') : (ad.sponsored ? '광고 · ' : '') + ad.action;
}
const act = () => { if (!nearNow) return; if (nearNow.id) { opener = view; openPanel(places[nearNow.id]); } else useAd(adOf(nearNow.ad)); };
nearBtn.onclick = act;
view.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && nearNow) { e.preventDefault(); act(); } });

/* 간판을 읽을 수 없는 건물의 이름표. 간판과 다른 이름표를 피해 위로 올리고, 옮긴 이름표는 선으로 건물과 잇는다 */
const tags = Object.fromEntries(Object.values(places).map(p => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.kind = p.kind ?? 'service'; b.hidden = true; b.onclick = () => visit(p.id); $('labels').append(b); return [p.id, { b, w: 0, h: 0, up: 0, seen: 0 }]; }));
const hitBox = (r, u) => r[0] < u[2] + 5 && r[2] > u[0] - 5 && r[1] < u[3] + 5 && r[3] > u[1] - 5;
function placeTags({ tags: list, signs }, now = performance.now()) {
  const W = view.clientWidth, mm = $('mini'), shown = new Set(), used = [[mm.offsetLeft, 0, W, mm.offsetTop + mm.offsetHeight], ...signs]; if (!bubble.hidden) used.push([bubble.offsetLeft - (touch && W < 760 ? 0 : bubble.offsetWidth / 2), 0, bubble.offsetLeft + bubble.offsetWidth, bubble.offsetTop + bubble.offsetHeight]);
  for (const t of list) {
    const g = tags[t.id]; if (g.back !== t.back) { g.back = t.back; g.b.classList.toggle('back', t.back); g.w = 0; }   // 앞 건물에 가린 건물은 이름표를 다르게 그려 앞 건물의 이름으로 읽히지 않게 한다
    if (!g.w) { g.b.textContent = SITES[t.id].sign; g.b.hidden = false; g.w = g.b.offsetWidth; g.h = g.b.offsetHeight; }
    const lo = g.w / 2 + 6, hi = W - lo, cx = Math.min(hi, Math.max(lo, t.x)); let best = null;
    if (t.over) t.y += g.h / 2 + 4;   // 간판이 보이면 간판 자리에 겹쳐 놓는다
    // 바로 위가 막혀 있으면 조금씩 올리고, 그래도 안 되면 옆으로 비켜 놓는다
    for (const sx of [0, -.42, .42]) { const x = Math.min(hi, Math.max(lo, cx + sx * g.w)); for (let y = Math.max(t.y - 4, g.h + 6); y >= g.h + 6; y -= 5) { const r = [x - g.w / 2, y - g.h, x + g.w / 2, y]; if (!used.some(u => hitBox(r, u))) { const cost = t.y - y + Math.abs(sx) * 60; if (!best || cost < best.cost) best = { x, y, r, cost }; break; } } }
    if (!best) for (let y = Math.max(t.y, g.h + 6); y < view.clientHeight * .6 && !best; y += 5) for (const sx of [0, -.42, .42]) { const x = Math.min(hi, Math.max(lo, cx + sx * g.w)), r = [x - g.w / 2, y - g.h, x + g.w / 2, y]; if (!used.some(u => hitBox(r, u))) { best = { x, y, r }; break; } }
    if (!best) continue; used.push(best.r); shown.add(t.id);
    const up = t.y - best.y, off = best.x - t.x, fresh = now - g.seen > 250; g.up = fresh ? up : g.up + (up - g.up) * .3; g.off = fresh ? off : g.off + (off - g.off) * .3; g.seen = now;
    const x = t.x + g.off, at = Math.min(g.w - 8, Math.max(8, g.w / 2 - g.off)); g.b.style.transform = `translate(${x.toFixed(1)}px, ${(t.y - g.up).toFixed(1)}px) translate(-50%, -100%)`; const X = x - g.w / 2 + at, top = t.y - g.up; let lead = g.up; for (const u of signs) if (X > u[0] && X < u[2] && u[1] >= top - 6) lead = Math.min(lead, u[1] + 4 - top); // 선이 다른 간판 위를 지나지 않게 한다
    g.b.style.setProperty('--up', (lead > 9 ? lead : 0).toFixed(1) + 'px'); g.b.style.setProperty('--at', at.toFixed(1) + 'px'); g.b.style.zIndex = 100 - Math.round(t.l / 2);
  }
  for (const id in tags) { const h = !shown.has(id); if (tags[id].b.hidden !== h) tags[id].b.hidden = h; }
}
const visit = id => { say(''); opener = view; town.goHouse(id, () => openPanel(places[id])); };

/* 지도 */
let mapPic = null, SITES = null;
const HOUSE = { calculator: '#1F3A5F', game: '#A93522', service: '#8A5A1C' };
function paintMap() { // 땅 그림을 지도 색으로 옮긴다
  const m = town.mask.canvas, c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const g = c.getContext('2d'); g.drawImage(m, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const k = Math.min(1, Math.max(0, (p[i] - 60) / 90)), n = p[i + 1] / 255; for (const [j, a, b] of [[0, 186 - n * 40, 243], [1, 190 - n * 26, 221], [2, 128 - n * 34, 172]]) p[i + j] = a + (b - a) * k; p[i + 3] = 255; }
  g.putImageData(d, 0, 0); const f = SITES.fire; g.fillStyle = '#7FB4C9'; g.beginPath(); g.arc(town.mask.X(f.x), town.mask.Z(f.z), 9.4 * town.mask.k, 0, 7); g.fill();
  for (const [id, s] of Object.entries(SITES)) { g.save(); g.translate(town.mask.X(s.x), town.mask.Z(s.z)); g.rotate(-s.ry); g.fillStyle = HOUSE[places[id].kind ?? 'service']; g.strokeStyle = '#221A12'; g.lineWidth = 4; const w = (s.w + 2) * town.mask.k, h = (s.d + 2) * town.mask.k; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h); g.restore(); }
  mapPic = c;
}
const mini = $('mini-c').getContext('2d'); let miniTick = 0;
function drawMini(me, look) {
  if (miniTick++ % 4) return; const S = 264, k = town.mask.k, z = S / (52 * k); mini.setTransform(1, 0, 0, 1, 0, 0); mini.fillStyle = '#BABE80'; mini.fillRect(0, 0, S, S); mini.translate(S / 2, S / 2); mini.rotate(look.yaw); mini.scale(z, z); mini.drawImage(mapPic, -town.mask.X(me.x), -town.mask.Z(me.z));
  mini.setTransform(1, 0, 0, 1, S / 2, S / 2); mini.rotate(look.yaw - me.ry + Math.PI); mini.fillStyle = '#E9B23C'; mini.strokeStyle = '#221A12'; mini.lineWidth = 5; mini.beginPath(); mini.moveTo(0, -22); mini.lineTo(15, 16); mini.lineTo(0, 8); mini.lineTo(-15, 16); mini.closePath(); mini.fill(); mini.stroke();
}
function openMap() {
  mapBox.showModal(); const c = $('map-c'), g = c.getContext('2d'), k = town.mask.k, x0 = town.mask.X(-58), z0 = town.mask.Z(-66), s = c.width / (128 * k); g.setTransform(s, 0, 0, s, -x0 * s, -z0 * s); g.drawImage(mapPic, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  const P = (x, z) => [(town.mask.X(x) - x0) * s, (town.mask.Z(z) - z0) * s], font = Math.max(27, Math.round(16 * c.width / (c.clientWidth || c.width))), h = font * 1.45;   // 좁은 화면에서도 글자가 16px 로 보이게 한다
  const spots = Object.entries(SITES).map(([id, q]) => { const [x, y] = P(q.x, q.z), r = Math.max(q.w, q.d) * k * s * .42; return { text: places[id].short, x, y, r, up: id === 'tax' }; }), [mx, my] = P(town.me.x, town.me.z); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${font}px Pretendard`;
  g.strokeStyle = '#221A12'; g.fillStyle = '#E9B23C'; g.lineWidth = 5; g.beginPath(); g.arc(mx, my, 17, 0, 7); g.fill(); g.stroke();
  // 이름표는 건물 바로 아래나 위에 두고, 다른 이름표나 건물과 겹치면 가장 가까운 빈자리로 옮겨 선으로 잇는다
  const used = [...spots.map(q => [q.x - q.r, q.y - q.r, q.x + q.r, q.y + q.r]), [mx - 18, my - 18, mx + 18, my + 18]], free = r => r[0] > 4 && r[1] > 4 && r[2] < c.width - 4 && r[3] < c.height - 4 && !used.some(u => r[0] < u[2] + 3 && r[2] > u[0] - 3 && r[1] < u[3] + 3 && r[3] > u[1] - 3), out = [];
  for (const q of [...spots, { text: '지금 여기', x: mx, y: my, r: 18, me: true }]) {
    const w = g.measureText(q.text).width + font * .8; let best = null;
    for (let d = 0; d < 260; d += 6) for (const [a, b] of q.up ? [[0, -1], [0, 1], [1, 0], [-1, 0], [.7, -1], [-.7, -1], [.7, 1], [-.7, 1]] : [[0, 1], [0, -1], [1, 0], [-1, 0], [.7, 1], [-.7, 1], [.7, -1], [-.7, -1]]) {
      const x = Math.min(c.width - w / 2 - 6, Math.max(w / 2 + 6, q.x + a * (q.r + w / 2 + 6 + d))), y = q.y + b * (q.r + h / 2 + 6 + d), box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; if (!free(box)) continue;
      const gap = Math.hypot(Math.max(box[0] - q.x, 0, q.x - box[2]), Math.max(box[1] - q.y, 0, q.y - box[3])) - q.r + (b ? 0 : 8); if (!best || gap < best.gap - 1) best = { ...q, X: x, Y: y, w, box, gap }; }
    if (!best) continue; used.push(best.box); out.push(best);
  }
  for (const q of out) if (q.gap > 20) { g.strokeStyle = '#221A12'; g.lineWidth = 4; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.X, q.Y); g.stroke(); }
  for (const q of out) { g.fillStyle = q.me ? '#F6D488' : '#FBF8F0'; g.strokeStyle = '#221A12'; g.lineWidth = 2.5; g.fillRect(q.X - q.w / 2, q.Y - h / 2, q.w, h); g.strokeRect(q.X - q.w / 2, q.Y - h / 2, q.w, h); g.fillStyle = '#221A12'; g.fillText(q.text, q.X, q.Y + 2); }
  c.labels = { font: font * c.clientWidth / c.width, names: out.map(q => q.text), boxes: out.map(q => q.box) };
}
$('mini').onclick = openMap; $('map-x').onclick = () => mapBox.close(); mapBox.addEventListener('click', e => { if (e.target === mapBox) mapBox.close(); });
$('map-list').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { mapBox.close(); view.focus({ preventScroll: true }); visit(b.dataset.go); } };

/* 손가락으로 미는 조종판 */
const stick = $('stick'), knob = stick.firstElementChild; let finger = null;
function push(e) { const r = stick.getBoundingClientRect(), R = r.width / 2 - 14; let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } knob.style.transform = `translate(${x}px, ${y}px)`; town.stick.x = x / R; town.stick.y = -y / R; }
stick.addEventListener('pointerdown', e => { finger = e.pointerId; stick.setPointerCapture(finger); say(''); push(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === finger) push(e); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(t, () => { finger = null; knob.style.transform = ''; if (town) town.stick.x = town.stick.y = 0; });

for (const a of document.querySelectorAll('[data-open]')) a.addEventListener('click', e => { e.preventDefault(); opener = a; openPanel(places[a.dataset.open]); });

/* 대문 */
const remember = () => { try { localStorage.setItem('yeongeum.village.visited', '1'); } catch {} };
const greet = () => { if (!town) return; town.wave(); say(touch ? '어서 오세요. 왼쪽 아래를 밀면 걷고, 화면을 끌면 둘러봅니다.' : '어서 오세요. 방향키로 걷고, 마우스를 끌면 둘러봅니다. 건물을 눌러도 갑니다.', 9000); };
function leaveGate(focus) { root.classList.remove('at-gate', 'opening'); remember(); focus?.focus({ preventScroll: focus === view }); }
$('enter').onclick = async () => { const b = $('enter'); b.disabled = true; if (!town) b.textContent = '마을을 짓고 있습니다'; await ready; if (calm.matches || !town) { leaveGate(town ? view : $('list')); return greet(); } root.classList.add('opening'); setTimeout(() => { leaveGate(view); greet(); }, 1680); };
$('gate-skip').onclick = () => leaveGate($('list'));

/* 목록 찾기 */
const items = [...document.querySelectorAll('.item')], q = $('q'); $('find').hidden = false;
$('find').onsubmit = e => e.preventDefault();
q.oninput = () => {
  const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const tight = words.join('');   // 띄어쓰기가 달라도 찾는다: 건강 보험료, 주휴 수당
  items.forEach(i => { const s = i.dataset.text.toLowerCase(); i.hidden = !words.every(w => s.includes(w)) && !s.replace(/\s+/g, '').includes(tight); });
  for (const g of document.querySelectorAll('.group')) { const ul = g.nextElementSibling, none = ![...ul.children].some(i => !i.hidden); g.hidden = ul.hidden = none; }
  const n = items.filter(i => !i.hidden).length;
  $('found').textContent = !words.length ? '' : n ? `${n}개를 찾았습니다.` : '맞는 프로그램이 없습니다. 다른 낱말로 찾거나 의견 남기기로 알려 주세요.';
};

/* 3D 마을 켜기. 3D를 쓸 수 없는 기기에서는 목록만 보여 준다 */
const flat = why => { root.classList.add('no-3d'); $('wait').hidden = false; $('wait').textContent = why + ' 아래 목록에서 골라 주세요. 모든 계산기와 게임을 똑같이 쓰실 수 있습니다.'; };
ready = (async () => {
  try {
    const { startVillage } = await import('/preview/village/3d/play.js'); ({ SITES } = await import('/preview/village/3d/world.js'));
    town = await startVillage({ at: location.hash.slice(1), canvas: view, places, ads: live, calm, onNear: showNear, onLost: () => flat('이 기기의 그래픽 기능이 멈춰 3D 마을을 닫았습니다.'), onPick: h => { if (h.id) visit(h.id); else { const ad = adOf(h.ad); town.goAd(h.ad, () => showNear({ ad: ad.id })); } }, onFrame: (me, look, list) => { placeTags(list); drawMini(me, look); if (me.v > 1 && !bubble.hidden && !sayHold) say(''); } });
    paintMap(); hud.hidden = false; $('wait').hidden = true; root.classList.add('has-3d'); const id = location.hash.slice(1);
    if (SITES[id]) { town.place(id); town.wave(); say('다녀오셨어요?', 3500); } else if (!root.classList.contains('at-gate')) greet();
    window.__village = { town, places, visit };
  } catch (e) { console.error(e); flat('이 기기에서는 3D 마을을 보여 드리지 못합니다.'); }
})();
